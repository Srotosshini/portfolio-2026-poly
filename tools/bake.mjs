// Works out how light falls in a box, once, so the site never has to:
//
//   node tools/bake.mjs about shelf     those scenes (or none, for all of them)
//   node tools/bake.mjs about --quick   a rough one, while building
//   node tools/bake.mjs trips/beijing-1 the picture on a polaroid (see tools/trips)
//
// It builds the same model as the site does (src/poly/kit.js), sends rays from
// every corner of it out into the scene, lets them bounce, and adds up what they
// find. The result goes to public/lit/<scene>.bin; src/poly/lit.js reads it.
// Run it again whenever a scene in src/poly changes.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { gzipSync } from 'node:zlib'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SETS, day, pack, skyLight } from '../src/poly/lit.js'

const BOUNCES = 5
const OFF = 0.0016 // how far off a surface rays start

if (isMainThread) await main()
else work()

async function main() {
  const { Model, Atlas, apply } = await import('../src/poly/kit.js')
  const args = process.argv.slice(2)
  const quick = args.includes('--quick')
  const dir = fileURLToPath(new URL('../src/poly/scenes/', import.meta.url))
  let names = args.filter((a) => !a.startsWith('--'))
  if (!names.length) names = readdirSync(dir).map((f) => f.replace('.js', ''))
  mkdirSync(new URL('../public/lit/', import.meta.url), { recursive: true })

  for (const name of names) {
    const t0 = performance.now()
    const trip = name.startsWith('trips/') // (only to have its picture taken: its light stays here)
    const scene = await import(trip ? `./${name}.js` : `../src/poly/scenes/${name}.js`)
    if (!scene.build) continue
    const m = new Model({ seed: scene.seed ?? 11, atlas: new Atlas(scene.atlas ?? 2048) })
    scene.build(m)
    // things around it that only throw shade, or light (a floor in front, say)
    const around = new Model()
    scene.around?.(around)

    // every triangle that can be in the way, and every spot that wants light
    const tri = [], alb = [], at = [], to = [], more = []
    const add = (geo, { shade = true, spots = true } = {}) => {
      const f = geo.finish({ points: true })
      const M = geo.rest
      const p = new Float64Array(f.count * 3)
      for (let i = 0; i < f.count; i++) p.set(apply(M, f.pos[i * 3], f.pos[i * 3 + 1], f.pos[i * 3 + 2]), i * 3)
      const flip = M[0] * (M[4] * M[8] - M[5] * M[7]) + M[3] * (M[7] * M[2] - M[8] * M[1]) + M[6] * (M[1] * M[5] - M[2] * M[4]) < 0
      if (shade)
        for (let t = 0; t < f.idx.length; t += 3) {
          const ids = flip ? [f.idx[t], f.idx[t + 2], f.idx[t + 1]] : [f.idx[t], f.idx[t + 1], f.idx[t + 2]]
          for (const i of ids) tri.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])
          for (let c = 0; c < 3; c++) alb.push(Math.min(0.86, (f.bounce[ids[0] * 3 + c] + f.bounce[ids[1] * 3 + c] + f.bounce[ids[2] * 3 + c]) / 3))
        }
      if (!spots) return
      const { points } = f
      for (let i = 0; i < f.spots; i++) {
        at.push(...apply(M, points.at[i * 3], points.at[i * 3 + 1], points.at[i * 3 + 2]))
        const [x, y, z] = [points.to[i * 3], points.to[i * 3 + 1], points.to[i * 3 + 2]]
        const n = [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z]
        const l = Math.hypot(...n)
        to.push(n[0] / l, n[1] / l, n[2] / l)
        for (let e = 0; e < 4; e++) more.push(...apply(M, points.more[i * 12 + e * 3], points.more[i * 12 + e * 3 + 1], points.more[i * 12 + e * 3 + 2]))
      }
    }
    add(m.main)
    for (const part of m.parts) add(part.geo, { shade: part.cast !== false })
    for (const geo of [around.main]) add(geo, { spots: false })
    const count = at.length / 3
    const bvh = plant(Float32Array.from(tri), Float32Array.from(alb))
    const t1 = performance.now()

    // share it all out
    const shared = (a, T) => {
      const b = new SharedArrayBuffer(a.length * T.BYTES_PER_ELEMENT)
      new T(b).set(a)
      return b
    }
    const job = {
      count,
      paths: quick ? 72 : 640,
      sun: quick ? 10 : 56,
      lamp: quick ? 0.25 : 1,
      at: shared(at, Float32Array), to: shared(to, Float32Array), more: shared(more, Float32Array),
      box: shared(bvh.box, Float32Array), kid: shared(bvh.kid, Int32Array), many: shared(bvh.many, Int32Array),
      tri: shared(bvh.tri, Float32Array), alb: shared(bvh.alb, Float32Array),
      lights: [...m.lights, ...around.lights],
      next: new SharedArrayBuffer(4), out: new SharedArrayBuffer(count * SETS * 3 * 4), bad: new SharedArrayBuffer(count),
    }
    const hands = Math.max(1, availableParallelism() - 2)
    await Promise.all(Array.from({ length: hands }, () => new Promise((ok, no) => {
      const w = new Worker(new URL(import.meta.url), { workerData: job })
      w.on('error', no)
      w.on('exit', ok)
    })))
    const out = new Float32Array(job.out)
    const bad = new Uint8Array(job.bad)
    const hidden = bad.reduce((s, b) => s + (b ? 1 : 0), 0)
    spread(m, out, bad)
    const file = gzipSync(pack(out, count), { level: 9 })
    writeFileSync(new URL(trip ? `./${name}.bin` : `../public/lit/${name}.bin`, import.meta.url), file)
    const sec = (a, b) => ((b - a) / 1000).toFixed(1) + ' s'
    console.log(`${name}: ${count} spots (${hidden} hidden), ${tri.length / 9} triangles, ${job.lights.length} lamps; getting ready ${sec(t0, t1)}, light ${sec(t1, performance.now())}, ${(file.length / 1024).toFixed(0)} kB${quick ? ' (rough)' : ''}`)
  }
}

// Spots that are inside something get the light of their neighbours, so that
// nothing dark creeps out from under what stands there.
function spread(m, out, bad) {
  let base = 0
  for (const geo of [m.main, ...m.parts.map((p) => p.geo)]) {
    const f = geo.finish()
    for (let round = 0; round < 3; round++) {
      const sum = new Map()
      for (let t = 0; t < f.idx.length; t += 3) {
        const ids = [0, 1, 2].map((k) => base + f.lit[f.idx[t + k]])
        for (const i of ids) {
          if (!bad[i]) continue
          for (const j of ids) {
            if (bad[j]) continue
            const s = sum.get(i) ?? sum.set(i, new Float64Array(SETS * 3 + 1)).get(i)
            for (let c = 0; c < SETS * 3; c++) s[c] += out[j * SETS * 3 + c]
            s[SETS * 3]++
          }
        }
      }
      if (!sum.size) break
      for (const [i, s] of sum) {
        for (let c = 0; c < SETS * 3; c++) out[i * SETS * 3 + c] = s[c] / s[SETS * 3]
        bad[i] = 0
      }
    }
    base += f.spots
  }
  // (what is left is well inside something: repeat the one before, for a smaller file)
  for (let i = 1; i < base; i++) if (bad[i]) out.copyWithin(i * SETS * 3, (i - 1) * SETS * 3, i * SETS * 3)
}

// A tree of boxes around the triangles, so a ray only looks at the few near it.
function plant(tri, alb) {
  const n = tri.length / 9
  const lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3)
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++) {
      const a = tri[i * 9 + c], b = tri[i * 9 + 3 + c], d = tri[i * 9 + 6 + c]
      lo[i * 3 + c] = Math.min(a, b, d)
      hi[i * 3 + c] = Math.max(a, b, d)
      mid[i * 3 + c] = (lo[i * 3 + c] + hi[i * 3 + c]) / 2
    }
  const order = Uint32Array.from({ length: n }, (_, i) => i)
  const box = new Float32Array(n * 2 * 6), kid = new Int32Array(n * 2), many = new Int32Array(n * 2)
  let nodes = 1
  const BINS = 14
  const todo = [[0, 0, n]]
  const area = (b) => {
    const x = Math.max(0, b[3] - b[0]), y = Math.max(0, b[4] - b[1]), z = Math.max(0, b[5] - b[2])
    return x * y + y * z + z * x
  }
  const empty = () => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
  const grow = (b, i) => {
    for (let c = 0; c < 3; c++) {
      if (lo[i * 3 + c] < b[c]) b[c] = lo[i * 3 + c]
      if (hi[i * 3 + c] > b[c + 3]) b[c + 3] = hi[i * 3 + c]
    }
  }
  const join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])]
  while (todo.length) {
    const [node, from, upto] = todo.pop()
    const all = empty(), c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity]
    for (let k = from; k < upto; k++) {
      const i = order[k]
      grow(all, i)
      for (let c = 0; c < 3; c++) (c0[c] = Math.min(c0[c], mid[i * 3 + c])), (c1[c] = Math.max(c1[c], mid[i * 3 + c]))
    }
    box.set(all, node * 6)
    const size = upto - from
    let best = null
    if (size > 3)
      for (let c = 0; c < 3; c++) {
        const w = c1[c] - c0[c]
        if (w < 1e-7) continue
        const bins = Array.from({ length: BINS }, () => ({ n: 0, b: empty() }))
        for (let k = from; k < upto; k++) {
          const i = order[k]
          const q = bins[Math.min(BINS - 1, Math.floor(((mid[i * 3 + c] - c0[c]) / w) * BINS))]
          q.n++
          grow(q.b, i)
        }
        const right = []
        let b = empty(), r = 0
        for (let q = BINS - 1; q > 0; q--) (b = join(b, bins[q].b)), (r += bins[q].n), (right[q] = [r, r ? area(b) : 0])
        b = empty()
        let l = 0
        for (let q = 0; q < BINS - 1; q++) {
          b = join(b, bins[q].b)
          l += bins[q].n
          if (!l || !right[q + 1][0]) continue
          const cost = l * area(b) + right[q + 1][0] * right[q + 1][1]
          if (!best || cost < best.cost) best = { cost, c, at: c0[c] + (w * (q + 1)) / BINS }
        }
      }
    if (!best || (size <= 8 && best.cost >= size * area(all))) {
      kid[node] = from
      many[node] = size
      continue
    }
    let i = from, j = upto - 1
    while (i <= j) {
      if (mid[order[i] * 3 + best.c] < best.at) i++
      else {
        const t = order[i]
        order[i] = order[j]
        order[j--] = t
      }
    }
    if (i === from || i === upto) i = (from + upto) >> 1
    kid[node] = nodes
    todo.push([nodes, from, i], [nodes + 1, i, upto])
    nodes += 2
  }
  // the triangles in that order: a corner and two edges each
  const T = new Float32Array(n * 9), A = new Float32Array(n * 3)
  order.forEach((i, k) => {
    for (let c = 0; c < 3; c++) {
      T[k * 9 + c] = tri[i * 9 + c]
      T[k * 9 + 3 + c] = tri[i * 9 + 3 + c] - tri[i * 9 + c]
      T[k * 9 + 6 + c] = tri[i * 9 + 6 + c] - tri[i * 9 + c]
      A[k * 3 + c] = alb[i * 3 + c]
    }
  })
  return { box: box.slice(0, nodes * 6), kid: kid.slice(0, nodes), many: many.slice(0, nodes), tri: T, alb: A }
}

// ------------------------------------------------------------------- one worker

function work() {
  const job = workerData
  const F = (k) => new Float32Array(job[k])
  const [at, to, more, box, tri, alb, out] = ['at', 'to', 'more', 'box', 'tri', 'alb', 'out'].map(F)
  const kid = new Int32Array(job.kid), many = new Int32Array(job.many), bad = new Uint8Array(job.bad), next = new Int32Array(job.next)
  const stack = new Int32Array(96)

  // the first thing a ray meets: how far, which triangle, and whether from behind
  let hitT = 0, hitI = -1, behind = false
  function closest(ox, oy, oz, dx, dy, dz) {
    const ix = 1 / (dx || 1e-20), iy = 1 / (dy || 1e-20), iz = 1 / (dz || 1e-20)
    hitT = 1e9
    hitI = -1
    let sp = 0
    stack[sp++] = 0
    while (sp) {
      let node = stack[--sp]
      for (;;) {
        const k = many[node]
        if (k) {
          for (let i = kid[node], e = i + k; i < e; i++) {
            const t = i * 9
            const ax = tri[t + 3], ay = tri[t + 4], az = tri[t + 5], bx = tri[t + 6], by = tri[t + 7], bz = tri[t + 8]
            const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx
            const det = ax * px + ay * py + az * pz
            if (det < 1e-13 && det > -1e-13) continue
            const inv = 1 / det
            const sx = ox - tri[t], sy = oy - tri[t + 1], sz = oz - tri[t + 2]
            const u = (sx * px + sy * py + sz * pz) * inv
            if (u < 0 || u > 1) continue
            const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax
            const v = (dx * qx + dy * qy + dz * qz) * inv
            if (v < 0 || u + v > 1) continue
            const d = (bx * qx + by * qy + bz * qz) * inv
            if (d > 1e-5 && d < hitT) (hitT = d), (hitI = i), (behind = det < 0)
          }
          break
        }
        // the nearer of its two halves first
        const a = kid[node], b = a + 1
        const ta = enter(a * 6, ox, oy, oz, ix, iy, iz, hitT), tb = enter(b * 6, ox, oy, oz, ix, iy, iz, hitT)
        if (ta < 0 && tb < 0) break
        if (ta < 0) node = b
        else if (tb < 0) node = a
        else if (ta < tb) (stack[sp++] = b), (node = a)
        else (stack[sp++] = a), (node = b)
      }
    }
    return hitI >= 0
  }
  function enter(n, ox, oy, oz, ix, iy, iz, far) {
    const x0 = (box[n] - ox) * ix, x1 = (box[n + 3] - ox) * ix
    let a = x0 < x1 ? x0 : x1, b = x0 < x1 ? x1 : x0
    const y0 = (box[n + 1] - oy) * iy, y1 = (box[n + 4] - oy) * iy
    if (y0 < y1) (a = y0 > a ? y0 : a), (b = y1 < b ? y1 : b)
    else (a = y1 > a ? y1 : a), (b = y0 < b ? y0 : b)
    const z0 = (box[n + 2] - oz) * iz, z1 = (box[n + 5] - oz) * iz
    if (z0 < z1) (a = z0 > a ? z0 : a), (b = z1 < b ? z1 : b)
    else (a = z1 > a ? z1 : a), (b = z0 < b ? z0 : b)
    return b < 0 || a > b * 1.0000004 || a > far ? -1 : a > 0 ? a : 0
  }
  // is anything in the way before `far`?
  function blocked(ox, oy, oz, dx, dy, dz, far) {
    const ix = 1 / (dx || 1e-20), iy = 1 / (dy || 1e-20), iz = 1 / (dz || 1e-20)
    let sp = 0
    stack[sp++] = 0
    while (sp) {
      const node = stack[--sp]
      const k = many[node]
      if (k) {
        for (let i = kid[node], e = i + k; i < e; i++) {
          const t = i * 9
          const ax = tri[t + 3], ay = tri[t + 4], az = tri[t + 5], bx = tri[t + 6], by = tri[t + 7], bz = tri[t + 8]
          const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx
          const det = ax * px + ay * py + az * pz
          if (det < 1e-13 && det > -1e-13) continue
          const inv = 1 / det
          const sx = ox - tri[t], sy = oy - tri[t + 1], sz = oz - tri[t + 2]
          const u = (sx * px + sy * py + sz * pz) * inv
          if (u < 0 || u > 1) continue
          const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax
          const v = (dx * qx + dy * qy + dz * qz) * inv
          if (v < 0 || u + v > 1) continue
          const d = (bx * qx + by * qy + bz * qz) * inv
          if (d > 1e-5 && d < far) return true
        }
        continue
      }
      const a = kid[node]
      if (enter(a * 6, ox, oy, oz, ix, iy, iz, far) >= 0) stack[sp++] = a
      if (enter(a * 6 + 6, ox, oy, oz, ix, iy, iz, far) >= 0) stack[sp++] = a + 1
    }
    return false
  }

  // ---- numbers: evenly spread pairs, the same ones for every spot, so that what
  // is left of the noise is the same next door and nobody sees it
  let seed = 12345
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const N = job.paths
  const PAIRS = BOUNCES * 3 + 1
  const table = Array.from({ length: PAIRS }, (_, d) => {
    const ids = Array.from({ length: N }, (_, i) => i)
    if (d) for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    const [a, b] = d ? [rand(), rand()] : [0, 0]
    return Float32Array.from(ids.flatMap((i) => [((i + 0.5) / N + a) % 1, (i * 0.6180339887498949 + b) % 1]))
  })

  // ---- the lamps
  const lamps = job.lights.map((l) => {
    const side = l.dir ? unit(cross(l.dir, Math.abs(l.dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])) : null
    return { ...l, set: l.group === 0 ? 0 : 1, side, up: l.dir ? cross(side, l.dir) : null, rays: Math.max(6, Math.round((l.rays ?? 40) * job.lamp)) }
  })
  const pull = new Float32Array(lamps.length)
  // light from lamp `l` at a surface, through one point (u, v) of the lamp; adds to `sum`
  const got = [0, 0, 0]
  function lampLight(l, x, y, z, nx, ny, nz, u, v) {
    let px, py, pz
    if (l.dir) {
      const a = (u - 0.5) * l.w, b = (v - 0.5) * l.h
      px = l.at[0] + l.side[0] * a + l.up[0] * b, py = l.at[1] + l.side[1] * a + l.up[1] * b, pz = l.at[2] + l.side[2] * a + l.up[2] * b
    } else {
      const c = 1 - 2 * u, s = Math.sqrt(Math.max(0, 1 - c * c)) * l.r, w = v * Math.PI * 2
      let sx = Math.cos(w) * s, sy = Math.sin(w) * s, sz = c * l.r
      if (sx * (x - l.at[0]) + sy * (y - l.at[1]) + sz * (z - l.at[2]) < 0) (sx = -sx), (sy = -sy), (sz = -sz)
      px = l.at[0] + sx, py = l.at[1] + sy, pz = l.at[2] + sz
    }
    let dx = px - x, dy = py - y, dz = pz - z
    const d2 = dx * dx + dy * dy + dz * dz
    const d = Math.sqrt(d2)
    dx /= d, dy /= d, dz /= d
    let k = nx * dx + ny * dy + nz * dz
    if (k <= 0) return false
    if (l.dir) {
      const e = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2])
      if (e <= 0) return false
      k *= e
    }
    k *= l.power / (d2 + (l.r ?? 0) ** 2 * 0.5 + 0.0004)
    if (l.far) k *= Math.max(0, 1 - (d / l.far) ** 4) ** 2
    if (k < 1e-5 || blocked(x, y, z, dx, dy, dz, d - 0.002)) return false
    got[0] = l.color[0] * k, got[1] = l.color[1] * k, got[2] = l.color[2] * k
    return true
  }

  const { sun } = day
  const [sx, sy, sz] = sun.to
  const sunSide = unit(cross(sun.to, [0, 1, 0])), sunUp = cross(sunSide, sun.to)
  const sky = [0, 0, 0]
  const sum = new Float64Array(SETS * 3)

  // Everything that reaches one spot. 0 if it turns out to be inside something, 2 if
  // something lies right on top of it, and otherwise 1.
  function gather(x, y, z, nx, ny, nz) {
    sum.fill(0)
    x += nx * OFF, y += ny * OFF, z += nz * OFF
    // two directions along the surface
    const s = nz >= 0 ? 1 : -1, a = -1 / (s + nz), b = nx * ny * a
    const tx = 1 + s * nx * nx * a, ty = s * b, tz = -s * nx, ux = b, uy = s + ny * ny * a, uz = -ny
    let inside = 0, covered = 0
    const test = Math.min(N, 48)
    for (let i = 0; i < N; i++) {
      // (a first look with a few rays, so hidden spots cost little)
      if (i === test && inside > test * 0.34) return 0
      const p0 = table[0]
      // the first few rays are spread out too
      const q = (i * 37) % N
      let r = Math.sqrt(p0[q * 2]), w = p0[q * 2 + 1] * Math.PI * 2
      let lx = Math.cos(w) * r, ly = Math.sin(w) * r, lz = Math.sqrt(Math.max(0, 1 - p0[q * 2]))
      let dx = tx * lx + ux * ly + nx * lz, dy = ty * lx + uy * ly + ny * lz, dz = tz * lx + uz * ly + nz * lz
      let ox = x, oy = y, oz = z
      let kr = 1, kg = 1, kb = 1
      for (let bounce = 0; bounce < BOUNCES; bounce++) {
        if (!closest(ox, oy, oz, dx, dy, dz)) {
          skyLight(dx, dy, dz, sky)
          sum[0] += kr * sky[0], sum[1] += kg * sky[1], sum[2] += kb * sky[2]
          break
        }
        if (behind) {
          if (!bounce) inside++
          break
        }
        if (!bounce && hitT < 0.016) covered++
        const t = hitI * 9, c = hitI * 3
        let gx = tri[t + 4] * tri[t + 8] - tri[t + 5] * tri[t + 7], gy = tri[t + 5] * tri[t + 6] - tri[t + 3] * tri[t + 8], gz = tri[t + 3] * tri[t + 7] - tri[t + 4] * tri[t + 6]
        const g = Math.sqrt(gx * gx + gy * gy + gz * gz)
        gx /= g, gy /= g, gz /= g
        ox += dx * hitT + gx * OFF, oy += dy * hitT + gy * OFF, oz += dz * hitT + gz * OFF
        kr *= alb[c], kg *= alb[c + 1], kb *= alb[c + 2]
        if (kr + kg + kb < 0.05) break
        // sunlight there
        const e = gx * sx + gy * sy + gz * sz
        if (e > 0 && !blocked(ox, oy, oz, sx, sy, sz, 1e9)) {
          const k = e * sun.bounce
          sum[0] += kr * k * sun.color[0], sum[1] += kg * k * sun.color[1], sum[2] += kb * k * sun.color[2]
        }
        // and one of the lamps, the likelier the closer and brighter
        const pl = table[bounce * 3 + 2], pk = table[bounce * 3 + 3]
        if (lamps.length) {
          let all = 0
          for (let i2 = 0; i2 < lamps.length; i2++) {
            const l = lamps[i2], x2 = l.at[0] - ox, y2 = l.at[1] - oy, z2 = l.at[2] - oz
            all += pull[i2] = l.power / (x2 * x2 + y2 * y2 + z2 * z2 + 0.03)
          }
          let pick = pk[i * 2] * all, o = 0
          while (o < lamps.length - 1 && (pick -= pull[o]) > 0) o++
          const l = lamps[o]
          if (lampLight(l, ox, oy, oz, gx, gy, gz, pl[i * 2], pl[i * 2 + 1])) {
            const k = Math.min(60, all / pull[o]), v = l.set * 3
            sum[v] += Math.min(9, kr * got[0] * k), sum[v + 1] += Math.min(9, kg * got[1] * k), sum[v + 2] += Math.min(9, kb * got[2] * k)
          }
        }
        // and on
        const pn = table[bounce * 3 + 1]
        r = Math.sqrt(pn[i * 2]), w = pn[i * 2 + 1] * Math.PI * 2
        lx = Math.cos(w) * r, ly = Math.sin(w) * r, lz = Math.sqrt(Math.max(0, 1 - pn[i * 2]))
        const s2 = gz >= 0 ? 1 : -1, a2 = -1 / (s2 + gz), b2 = gx * gy * a2
        dx = (1 + s2 * gx * gx * a2) * lx + b2 * ly + gx * lz
        dy = s2 * b2 * lx + (s2 + gy * gy * a2) * ly + gy * lz
        dz = -s2 * gx * lx - gy * ly + gz * lz
      }
    }
    if (inside > N * 0.34) return 0
    for (let c = 0; c < 6; c++) sum[c] /= N
    // straight from the lamps
    for (const l of lamps) {
      for (let i = 0; i < l.rays; i++) {
        if (!lampLight(l, x, y, z, nx, ny, nz, (i + 0.5) / l.rays, (i * 0.6180339887498949) % 1)) continue
        for (let c = 0; c < 3; c++) sum[l.set * 3 + c] += got[c] / l.rays
      }
    }
    // and from the sun, which is a little wide
    let lit = 0
    const R = job.sun
    for (let i = 0; i < R; i++) {
      const r = Math.sqrt((i + 0.5) / R) * sun.soft, w = i * 2.399963229728653
      const c = Math.cos(w) * r, d = Math.sin(w) * r
      const dx = sx + sunSide[0] * c + sunUp[0] * d, dy = sy + sunSide[1] * c + sunUp[1] * d, dz = sz + sunSide[2] * c + sunUp[2] * d
      const e = nx * dx + ny * dy + nz * dz
      if (e > 0 && !blocked(x, y, z, dx, dy, dz, 1e9)) lit += e / R
    }
    sum[6] = lit * sun.color[0], sum[7] = lit * sun.color[1], sum[8] = lit * sun.color[2]
    return covered > N * 0.6 ? 2 : 1
  }

  const STEP = 64
  for (;;) {
    const from = Atomics.add(next, 0, STEP)
    if (from >= job.count) break
    for (let i = from; i < Math.min(job.count, from + STEP); i++) {
      const n = [to[i * 3], to[i * 3 + 1], to[i * 3 + 2]]
      let ok = gather(at[i * 3], at[i * 3 + 1], at[i * 3 + 2], ...n)
      // (somewhere else on the same face is better, if that can be seen)
      let dim = ok === 2 ? sum.slice() : null
      for (let e = 0; e < 4 && ok !== 1; e++) {
        ok = gather(more[i * 12 + e * 3], more[i * 12 + e * 3 + 1], more[i * 12 + e * 3 + 2], ...n)
        if (ok === 2) dim ??= sum.slice()
      }
      if (ok === 1) out.set(sum, i * SETS * 3)
      else if (dim) out.set(dim, i * SETS * 3)
      else bad[i] = 1
    }
  }
  parentPort.close()
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
function unit(a) {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
