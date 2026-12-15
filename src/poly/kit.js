// The low-poly modelling kit. Everything in the toy shelf is built from these
// shapes, in code: chunky, rounded, a colour each. No model files to download.
//
// It has no browser-only code, because tools/bake.mjs builds the very same
// models in Node to work out how light falls on them (see bake.js). The two
// must come out vertex for vertex the same, so anything random goes through
// `m.rand`, which is seeded.
//
// Conventions: y is up, +z is towards the viewer. Boxes, cylinders and the like
// stand on their own base (y = 0 is the bottom) unless `mid: true`.
import { ShapeUtils, Vector2 } from 'three'

// ------------------------------------------------------------------ colour

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const cache = new Map()

// '#rrggbb' to linear [r, g, b] (arrays pass straight through)
export function rgb(c) {
  if (typeof c !== 'string') return c
  let out = cache.get(c)
  if (!out) {
    const n = parseInt(c.slice(1), 16)
    out = [lin((n >> 16) / 255), lin(((n >> 8) & 255) / 255), lin((n & 255) / 255)]
    cache.set(c, out)
  }
  return out
}
export const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)]
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]
}
export const shade = (c, k) => rgb(c).map((v) => Math.min(1, v * k))

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function mulberry(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------- transforms
// A 3×4 matrix as 12 numbers: three columns, then the position.

const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]

export function compose([x, y, z] = [0, 0, 0], rx = 0, ry = 0, rz = 0, s = 1) {
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s]
  const cx = Math.cos(rx), dx = Math.sin(rx)
  const cy = Math.cos(ry), dy = Math.sin(ry)
  const cz = Math.cos(rz), dz = Math.sin(rz)
  // turn (y), then pitch (x), then roll (z)
  return [
    (cy * cz + dy * dx * dz) * sx, cx * dz * sx, (-dy * cz + cy * dx * dz) * sx,
    (-cy * dz + dy * dx * cz) * sy, cx * cz * sy, (dy * dz + cy * dx * cz) * sy,
    dy * cx * sz, -dx * sz, cy * cx * sz,
    x, y, z,
  ]
}

export function times(a, b) {
  const out = new Array(12)
  for (let c = 0; c < 4; c++) {
    const x = b[c * 3], y = b[c * 3 + 1], z = b[c * 3 + 2]
    for (let r = 0; r < 3; r++) out[c * 3 + r] = a[r] * x + a[3 + r] * y + a[6 + r] * z + (c === 3 ? a[9 + r] : 0)
  }
  return out
}

export const apply = (m, x, y, z) => [
  m[0] * x + m[3] * y + m[6] * z + m[9],
  m[1] * x + m[4] * y + m[7] * z + m[10],
  m[2] * x + m[5] * y + m[8] * z + m[11],
]

// for normals: the cofactor matrix (right under any scale, and mirrors too)
function cofactor(m) {
  return [
    m[4] * m[8] - m[5] * m[7], m[5] * m[6] - m[3] * m[8], m[3] * m[7] - m[4] * m[6],
    m[7] * m[2] - m[8] * m[1], m[8] * m[0] - m[6] * m[2], m[6] * m[1] - m[7] * m[0],
    m[1] * m[5] - m[2] * m[4], m[2] * m[3] - m[0] * m[5], m[0] * m[4] - m[1] * m[3],
  ]
}
const det = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) + m[3] * (m[7] * m[2] - m[8] * m[1]) + m[6] * (m[1] * m[5] - m[2] * m[4])

// ------------------------------------------------------------------- outlines
// Flat shapes to extrude: lists of [x, y], anticlockwise.

export const circle = (r, n = 24, a0 = 0, a1 = Math.PI * 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (Math.abs(a1 - a0 - Math.PI * 2) < 1e-6 ? n : n - 1)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })

// Rounds the corners of any outline: soft stars, soft arrows, soft everything.
export function soften(points, r = 0.05, seg = 4) {
  if (!(r > 0)) return points
  const out = []
  const n = points.length
  for (let i = 0; i < n; i++) {
    const p = points[i], a = points[(i + n - 1) % n], b = points[(i + 1) % n]
    const da = [a[0] - p[0], a[1] - p[1]], db = [b[0] - p[0], b[1] - p[1]]
    const la = Math.hypot(...da), lb = Math.hypot(...db)
    const k = Math.min(r, la * 0.48, lb * 0.48)
    const s = [p[0] + (da[0] / la) * k, p[1] + (da[1] / la) * k]
    const e = [p[0] + (db[0] / lb) * k, p[1] + (db[1] / lb) * k]
    for (let j = 0; j <= seg; j++) {
      const t = j / seg, u = 1 - t
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]])
    }
  }
  return out
}
export const rect = (w, h, r = 0.04, seg = 4) => {
  const x = w / 2, y = h / 2
  const corners = [[-x, -y], [x, -y], [x, y], [-x, y]]
  return r > 0 ? soften(corners, r, seg) : corners
}
export const pill = (w, h, n = 12) => [
  ...circle(h / 2, n, -Math.PI / 2, Math.PI / 2).map(([x, y]) => [x + (w - h) / 2, y]),
  ...circle(h / 2, n, Math.PI / 2, (Math.PI * 3) / 2).map(([x, y]) => [x - (w - h) / 2, y]),
]
export const star = (n = 5, R = 1, k = 0.5, r = 0.1, turn = Math.PI / 2) =>
  soften(
    Array.from({ length: n * 2 }, (_, i) => {
      const a = turn + (Math.PI * i) / n
      const q = i % 2 ? R * k : R
      return [Math.cos(a) * q, Math.sin(a) * q]
    }),
    r * R,
    3,
  )
export const heart = (s = 1, n = 28) =>
  Array.from({ length: n }, (_, i) => {
    const t = (Math.PI * 2 * (i + 0.5)) / n
    return [(-16 * s * Math.sin(t) ** 3) / 32, ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s) / 32]
  })
// a doorway: a rectangle with a round top, standing on y = 0
export const arch = (w, h, n = 10) => {
  const r = w / 2
  return [[-r, 0], [r, 0], ...circle(r, n, 0, Math.PI).map(([x, y]) => [x, y + h - r])]
}

// Where the lines of a big sheet go, from 0 to 1: `fine` apart near any of the
// places in `near`, and wider and wider apart away from them, up to `wide`.
// Everything is in the sheet's own units; `long` is its length.
export function ticks(long, near, { fine = 0.07, wide = 0.6, grow = 0.35 } = {}) {
  const out = [0]
  let x = 0
  while (x < long - fine * 0.5) {
    const d = Math.min(...near.map((p) => Math.abs(p - x)))
    x += clamp(fine + Math.max(0, d - fine * 3) * grow, fine, wide)
    out.push(Math.min(1, x / long))
  }
  out[out.length - 1] = 1
  return out
}
// The same, but real places: through every one of `stops`, and fine near `near`.
export const lines = (stops, near, o) =>
  stops.slice(1).reduce((all, b, i) => {
    const a = stops[i]
    const add = ticks(b - a, near.map((p) => p - a), o).map((t) => a + (b - a) * t)
    return [...all, ...add.slice(1)]
  }, [stops[0]])

// ------------------------------------------------------------- unit icospheres

const icos = new Map()
function ico(detail) {
  if (icos.has(detail)) return icos.get(detail)
  const t = (1 + Math.sqrt(5)) / 2
  const unit = (v) => {
    const l = Math.hypot(...v)
    return [v[0] / l, v[1] / l, v[2] / l]
  }
  const p = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit)
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
  for (let d = 0; d < detail; d++) {
    const seen = new Map()
    const half = (a, b) => {
      const key = a < b ? a * 100000 + b : b * 100000 + a
      if (!seen.has(key)) {
        p.push(unit([p[a][0] + p[b][0], p[a][1] + p[b][1], p[a][2] + p[b][2]]))
        seen.set(key, p.length - 1)
      }
      return seen.get(key)
    }
    f = f.flatMap(([a, b, c]) => {
      const x = half(a, b), y = half(b, c), z = half(c, a)
      return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]
    })
  }
  const out = { p, f }
  icos.set(detail, out)
  return out
}

// --------------------------------------------------------------------- atlas
// Drawn details (labels, posters, book spines) share one texture per scene.
// Shapes without a drawing point at a white speck in its corner.

export class Atlas {
  constructor(size = 1024) {
    this.size = size
    this.items = []
    this.x = 12
    this.y = 4
    this.row = 8
  }
  // Room for a w × h px drawing. `draw(g, w, h)` paints it later, in the browser.
  add(w, h, draw) {
    const gap = 4
    if (this.x + w + gap > this.size) {
      this.x = gap
      this.y += this.row + gap
      this.row = 0
    }
    if (this.y + h + gap > this.size) throw new Error(`the atlas is full (${this.size}px)`)
    const item = { x: this.x, y: this.y, w, h, draw }
    this.x += w + gap
    this.row = Math.max(this.row, h)
    this.items.push(item)
    const s = this.size, e = 0.75 // (a little inside, so neighbours never bleed in)
    return [(item.x + e) / s, (item.y + e) / s, (item.x + w - e) / s, (item.y + h - e) / s]
  }
}

// --------------------------------------------------------------------- model

class Geo {
  constructor(name, rest) {
    this.name = name
    this.rest = rest // where it stands in the scene; its own vertices are around its pivot
    this.pos = []
    this.nor = []
    this.alb = []
    this.gloss = []
    this.glow = []
    this.uv = []
    this.bounce = []
    this.flat = []
    this.idx = []
    this.pairs = new Set() // triangles that make one four-sided facet with the next
  }
  get count() {
    return this.pos.length / 3
  }
  // Ready to draw. Shapes made with `flat` get corners of their own here: one
  // direction and one colour for each face, which is what makes low-poly look
  // like low-poly.
  //
  // It also says where light has to be worked out (tools/bake.mjs does that, and
  // `lit` is the number of the spot each corner takes its light from): every
  // corner, or just the middle of a facet too small to have a shadow across it.
  // `points` asks for those spots themselves, which only the tool needs.
  finish({ points = false } = {}) {
    const { pos, nor, alb, gloss, glow, uv, bounce, flat, idx, pairs } = this
    const n = idx.length
    const out = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), alb: new Float32Array(n * 3), gloss: new Float32Array(n), glow: new Float32Array(n * 3), uv: new Float32Array(n * 2), lit: new Uint32Array(n), idx: new Uint32Array(n) }
    const spots = points ? { at: [], to: [], more: [] } : null // where, which way it faces, and where else to try
    const bounced = points ? [] : null
    const kept = new Int32Array(this.count).fill(-1)
    const rand = mulberry(n + 7)
    let [made, used, lit] = [0, 0, 0]
    const copy = (i, nx, ny, nz, r, g, b, l) => {
      const k = made * 3, j = i * 3, v = made++
      out.pos[k] = pos[j], out.pos[k + 1] = pos[j + 1], out.pos[k + 2] = pos[j + 2]
      out.nor[k] = nx, out.nor[k + 1] = ny, out.nor[k + 2] = nz
      out.alb[k] = r, out.alb[k + 1] = g, out.alb[k + 2] = b
      out.glow[k] = glow[j], out.glow[k + 1] = glow[j + 1], out.glow[k + 2] = glow[j + 2]
      out.gloss[v] = gloss[i]
      out.uv[v * 2] = uv[i * 2], out.uv[v * 2 + 1] = uv[i * 2 + 1]
      out.lit[v] = l
      if (bounced) bounced.push(bounce[j], bounce[j + 1], bounce[j + 2])
      return v
    }
    const normal = [0, 0, 0]
    const face = (t) => {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
      const l = Math.sqrt(x * x + y * y + z * z)
      normal[0] = x / l, normal[1] = y / l, normal[2] = z / l
      return l
    }
    const ids = [0, 0, 0, 0]
    const given = [0, 0, 0, 0]
    // one facet with `q` corners, whose numbers are in `ids`
    const facet = (q, nx, ny, nz) => {
      const k = 1 + (rand() - 0.5) * 2 * (flat[ids[0]] - 1)
      // the colour most of its corners agree on
      let best = 0, least = Infinity
      for (let i = 0; i < q; i++) {
        let d = 0
        for (let o = 0; o < q; o++) for (let e = 0; e < 3; e++) d += Math.abs(alb[ids[i] * 3 + e] - alb[ids[o] * 3 + e])
        if (d < least) (best = i), (least = d)
        if (!d) break
      }
      const c = ids[best] * 3
      let mx = 0, my = 0, mz = 0
      for (let i = 0; i < q; i++) (mx += pos[ids[i] * 3] / q), (my += pos[ids[i] * 3 + 1] / q), (mz += pos[ids[i] * 3 + 2] / q)
      let far = 0
      for (let i = 0; i < q; i++) far = Math.max(far, (pos[ids[i] * 3] - mx) ** 2 + (pos[ids[i] * 3 + 1] - my) ** 2 + (pos[ids[i] * 3 + 2] - mz) ** 2)
      const small = far < SMALL * SMALL
      for (let i = 0; i < q; i++) {
        given[i] = copy(ids[i], nx, ny, nz, Math.min(1, alb[c] * k), Math.min(1, alb[c + 1] * k), Math.min(1, alb[c + 2] * k), small ? lit : lit + i)
        if (!spots || (small && i)) continue
        const x = pos[ids[i] * 3], y = pos[ids[i] * 3 + 1], z = pos[ids[i] * 3 + 2]
        const t = small ? 1 : 0.06
        spots.at.push(lerp(x, mx, t), lerp(y, my, t), lerp(z, mz, t))
        spots.to.push(nx, ny, nz)
        // if that turns out to be inside something else: somewhere else on it
        for (let e = 0; e < 4; e++) {
          const o = ids[small ? e % q : i] * 3
          const w = small ? 0.35 : [0.25, 0.45, 0.7, 0.95][e]
          spots.more.push(lerp(pos[o], mx, w), lerp(pos[o + 1], my, w), lerp(pos[o + 2], mz, w))
        }
      }
      lit += small ? 1 : q
    }
    for (let t = 0; t < n; t += 3) {
      const l = face(t)
      if (flat[idx[t]] && flat[idx[t + 1]] && flat[idx[t + 2]]) {
        const nx = normal[0], ny = normal[1], nz = normal[2]
        // two halves of one facet share their corners, if they lie about level
        if (pairs.has(t) && l > 1e-12 && face(t + 3) > 1e-12 && nx * normal[0] + ny * normal[1] + nz * normal[2] > 0.8037) {
          const sx = nx + normal[0], sy = ny + normal[1], sz = nz + normal[2]
          const k = Math.sqrt(sx * sx + sy * sy + sz * sz)
          ids[0] = idx[t], ids[1] = idx[t + 1], ids[2] = idx[t + 2]
          for (let o = 3; o < 6; o++) if (idx[t + o] !== ids[0] && idx[t + o] !== ids[1] && idx[t + o] !== ids[2]) ids[3] = idx[t + o]
          facet(4, sx / k, sy / k, sz / k)
          for (let o = 0; o < 6; o++) out.idx[used++] = given[ids.indexOf(idx[t + o])]
          t += 3
          continue
        }
        if (l < 1e-12) continue // (folded flat, at the tip of a cone)
        ids[0] = idx[t], ids[1] = idx[t + 1], ids[2] = idx[t + 2]
        facet(3, nx, ny, nz)
        for (let o = 0; o < 3; o++) out.idx[used++] = given[o]
      } else {
        if (l < 1e-12) continue
        for (let o = 0; o < 3; o++) {
          const i = idx[t + o], j = i * 3
          if (kept[i] < 0) {
            kept[i] = copy(i, nor[j], nor[j + 1], nor[j + 2], alb[j], alb[j + 1], alb[j + 2], lit++)
            if (spots) {
              // (a hair towards the middle of its face, off whatever its edge touches)
              const e = [0, 1, 2].map((d) => (pos[idx[t] * 3 + d] + pos[idx[t + 1] * 3 + d] + pos[idx[t + 2] * 3 + d]) / 3)
              for (const w of [0.04, 0.2, 0.4, 0.6, 0.8]) (w === 0.04 ? spots.at : spots.more).push(lerp(pos[j], e[0], w), lerp(pos[j + 1], e[1], w), lerp(pos[j + 2], e[2], w))
              spots.to.push(nor[j], nor[j + 1], nor[j + 2])
            }
          }
          out.idx[used++] = kept[i]
        }
      }
    }
    for (const [k, size] of [['pos', 3], ['nor', 3], ['alb', 3], ['gloss', 1], ['glow', 3], ['uv', 2], ['lit', 1]]) out[k] = out[k].slice(0, made * size)
    out.idx = out.idx.slice(0, used)
    out.count = made
    out.spots = lit
    if (points) Object.assign(out, { points: spots, bounce: new Float32Array(bounced) })
    return out
  }
}
const SMALL = 0.0337 // facets up to this big (from the middle) have one spot of light

// Browsers do not agree on the last digits of a sine. Everything is rounded to a
// grid far too fine to see, so that all of them build the very same model, and the
// light that was worked out for it fits.
const snap = (v) => Math.round(v * 1048576) / 1048576

export class Model {
  constructor({ seed = 1, atlas = new Atlas(64) } = {}) {
    this.rand = mulberry(seed)
    this.atlas = atlas
    this.white = [5 / atlas.size, 5 / atlas.size]
    this.main = new Geo('main', IDENT)
    this.parts = [] // things that move on their own: { geo, ... }
    this.lights = []
    this.beams = [] // light you can see in the air
    this.spots = {} // named places in the scene, for whatever is added at run time
    this.geo = this.main
    this.m = IDENT
    this.pen = null
    this.flat = false // what shapes do unless told otherwise
    this.chip = 0
  }

  // ---- placing things

  // Everything `fn` builds goes at (x, y, z), turned and scaled. Nests.
  at(pos, o, fn) {
    if (typeof o === 'function') [o, fn] = [{}, o]
    if (typeof o === 'number') o = { ry: o }
    const before = this.m
    this.m = times(before, compose(pos, o.rx, o.ry, o.rz, o.s))
    fn(this)
    this.m = before
    return this
  }
  // and its mirror image across x = 0
  twice(fn) {
    fn(1)
    const before = this.m
    this.m = times(before, compose([0, 0, 0], 0, 0, 0, [-1, 1, 1]))
    fn(-1)
    this.m = before
    return this
  }
  // Where things are put in the scene itself, also from inside a part.
  get world() {
    return this.geo === this.main ? this.m : times(this.geo.rest, this.m)
  }
  // Something that moves: its own mesh, turning about this point. Options are
  // kept on it for the scene to read (`cast: false` leaves no shadow behind).
  // One made inside another stands where it should; have it follow the other
  // with `parts.outer.attach(parts.inner)`.
  part(name, pos, o, fn) {
    if (typeof o === 'function') [o, fn] = [{}, o]
    const rest = times(this.world, compose(pos, o.rx, o.ry, o.rz, o.s))
    const [geo, m] = [this.geo, this.m]
    const part = { ...o, name, geo: new Geo(name, rest) }
    this.geo = part.geo
    this.m = IDENT
    fn(this)
    this.geo = geo
    this.m = m
    this.parts.push(part)
    return part
  }
  // a named place, in scene space
  spot(name, pos = [0, 0, 0], extra = {}) {
    const w = this.world
    const p = apply(w, ...pos)
    const x = apply(w, pos[0] + 1, pos[1], pos[2])
    this.spots[name] = { at: p, turn: Math.atan2(-(x[2] - p[2]), x[0] - p[0]), scale: Math.hypot(x[0] - p[0], x[1] - p[1], x[2] - p[2]), ...extra }
    return this
  }
  // A lamp. `group` is which switch it is on (1 the room's lights, 2 its extras).
  //   ball: { r }           shines all round      power: how bright
  //   quad: { w, h, dir }   a panel facing `dir`
  light(o) {
    const m = this.world
    const at = apply(m, ...(o.at ?? [0, 0, 0]))
    const k = Math.hypot(m[0], m[1], m[2])
    const turn = (v) => {
      const a = apply(m, 0, 0, 0), b = apply(m, ...v)
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d)
      return d.map((q) => q / l)
    }
    this.lights.push({ group: 1, power: 1, ...o, at, r: (o.r ?? (o.dir ? 0 : 0.05)) * k, w: (o.w ?? 0) * k, h: (o.h ?? 0) * k, dir: o.dir ? turn(o.dir) : null, up: o.up ? turn(o.up) : null, color: rgb(o.c ?? '#ffffff') })
    return this
  }

  // A beam of light through dusty air, from a lens (or the four corners of a lamp)
  // to the four corners of what it falls on. `which` is its own switch (0 to 7).
  beam({ from, to, c = '#ffffff', power = 0.3, which = 0 }) {
    const start = Array.isArray(from[0]) ? from : [from, from, from, from]
    this.beams.push({ from: start.map((p) => apply(this.world, ...p)), to: to.map((p) => apply(this.world, ...p)), color: rgb(c), power, which })
    return this
  }

  // ---- the pen: colour and finish of what comes next

  begin(o) {
    const [m, pen] = [this.m, this.pen]
    if (o.at || o.rx || o.ry || o.rz || o.s) this.m = times(m, compose(o.at, o.rx, o.ry, o.rz, o.s))
    this.flip = det(this.m) < 0
    this.nm = cofactor(this.m)
    const k = o.glow ?? 0
    const g = o.group ?? 1
    this.pen = {
      c: typeof o.c === 'function' ? [1, 1, 1] : rgb(o.c ?? '#ffffff'),
      paint: typeof o.c === 'function' ? o.c : null,
      gloss: o.gloss ?? 0.12,
      glow: [g === 0 ? k : 0, g === 1 ? k : 0, g === 2 ? k : 0],
      warp: o.warp ?? null,
      uv: o.uv ?? null,
      bounce: o.bounce ? rgb(o.bounce) : null,
      loose: o.loose, // every triangle a facet of its own, not two by two
      // flat: facets. chip: how much lighter or darker each one may be.
      flat: (o.flat ?? this.flat) ? 1 + (o.chip ?? this.chip) : 0,
    }
    if (o.vary) {
      const v = 1 + (this.rand() - 0.5) * 2 * o.vary
      this.pen.c = this.pen.c.map((q) => Math.min(1, q * v))
    }
    return () => {
      this.m = m
      this.pen = pen
    }
  }

  // one vertex; hands back its number
  v(x, y, z, nx, ny, nz, u = -1, w = -1) {
    const { geo, pen, nm } = this
    let c = pen.c
    if (pen.paint) c = rgb(pen.paint(x, y, z, nx, ny, nz))
    if (pen.warp) {
      // bend it, and find out which way the surface faces afterwards
      const e = 1e-3
      const [ax, ay, az] = Math.abs(nx) < 0.8 ? [1, 0, 0] : [0, 1, 0]
      let tx = ny * az - nz * ay, ty = nz * ax - nx * az, tz = nx * ay - ny * ax
      const tl = Math.hypot(tx, ty, tz)
      tx /= tl, ty /= tl, tz /= tl
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx
      const p = pen.warp(x, y, z)
      const p1 = pen.warp(x + tx * e, y + ty * e, z + tz * e)
      const p2 = pen.warp(x + bx * e, y + by * e, z + bz * e)
      const a = [p1[0] - p[0], p1[1] - p[1], p1[2] - p[2]], b = [p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]]
      nx = a[1] * b[2] - a[2] * b[1]
      ny = a[2] * b[0] - a[0] * b[2]
      nz = a[0] * b[1] - a[1] * b[0]
      ;[x, y, z] = p
    }
    const m = this.m
    geo.pos.push(snap(m[0] * x + m[3] * y + m[6] * z + m[9]), snap(m[1] * x + m[4] * y + m[7] * z + m[10]), snap(m[2] * x + m[5] * y + m[8] * z + m[11]))
    const ax = nm[0] * nx + nm[3] * ny + nm[6] * nz, ay = nm[1] * nx + nm[4] * ny + nm[7] * nz, az = nm[2] * nx + nm[5] * ny + nm[8] * nz
    const l = (Math.hypot(ax, ay, az) || 1) * (this.flip ? -1 : 1)
    geo.nor.push(ax / l, ay / l, az / l)
    geo.alb.push(c[0], c[1], c[2])
    geo.bounce.push(...(pen.bounce ?? c))
    geo.flat.push(pen.flat)
    geo.gloss.push(pen.gloss)
    geo.glow.push(pen.glow[0], pen.glow[1], pen.glow[2])
    if (pen.uv && u >= 0) geo.uv.push(lerp(pen.uv[0], pen.uv[2], u), lerp(pen.uv[3], pen.uv[1], w))
    else geo.uv.push(this.white[0], this.white[1])
    return geo.pos.length / 3 - 1
  }
  tri(a, b, c) {
    if (this.flip) this.geo.idx.push(a, c, b)
    else this.geo.idx.push(a, b, c)
  }
  // faces for a (nu + 1) × (nv + 1) sheet of vertices, row after row, where
  // "along the row" × "to the next row" points out of the surface
  sheet(nu, nv, base) {
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i
        if (!this.pen.loose) this.geo.pairs.add(this.geo.idx.length)
        // (turn the diagonal every other square, so shading stays even)
        if ((i + j) % 2) this.tri(a, a + 1, a + nu + 2), this.tri(a, a + nu + 2, a + nu + 1)
        else this.tri(a, a + 1, a + nu + 1), this.tri(a + 1, a + nu + 2, a + nu + 1)
      }
  }

  // ---- shapes

  // A box with soft edges.
  //   r      how round its edges are       seg   how many steps the rounding has
  //   grid   longest edge of a face (smaller = the light on it is finer)
  //   hide   faces nobody sees: any of 'top bottom left right front back'
  box(w, h, d, o = {}) {
    const end = this.begin(o)
    const half = [w / 2, h / 2, d / 2]
    const r = Math.min(o.r ?? 0.025, ...half)
    const seg = r > 0 ? (o.seg ?? 2) : 0
    const lift = o.mid ? 0 : h / 2
    const inner = half.map((v) => v - r)
    const ticks = half.map((a, k) => {
      const i = inner[k]
      const out = []
      for (let j = seg; j > 0; j--) out.push(-i - r * Math.tan((Math.PI / 4) * (j / seg)))
      const n = i < 1e-6 ? 0 : Math.max(1, Math.ceil((2 * i) / (o.grid ?? Infinity)))
      for (let j = 0; j <= n; j++) out.push(n ? -i + (2 * i * j) / n : 0)
      for (let j = 1; j <= seg; j++) out.push(i + r * Math.tan((Math.PI / 4) * (j / seg)))
      return out
    })
    // name, the axis it faces (and which way), then the two axes across it
    const faces = [
      ['right', 0, 1, [2, -1], [1, 1]],
      ['left', 0, -1, [2, 1], [1, 1]],
      ['top', 1, 1, [0, 1], [2, -1]],
      ['bottom', 1, -1, [0, 1], [2, 1]],
      ['front', 2, 1, [0, 1], [1, 1]],
      ['back', 2, -1, [0, -1], [1, 1]],
    ]
    const hide = o.hide ?? ''
    const p = [0, 0, 0], q = [0, 0, 0], n = [0, 0, 0]
    for (const [name, axis, sign, [ua, us], [va, vs]] of faces) {
      if (hide.includes(name)) continue
      const U = ticks[ua], V = ticks[va]
      const base = this.geo.count
      for (let j = 0; j < V.length; j++)
        for (let i = 0; i < U.length; i++) {
          p[axis] = sign * half[axis]
          p[ua] = us * U[i]
          p[va] = vs * V[j]
          let l = 0
          for (let k = 0; k < 3; k++) {
            q[k] = clamp(p[k], -inner[k], inner[k])
            n[k] = p[k] - q[k]
            l += n[k] * n[k]
          }
          l = Math.sqrt(l)
          if (l < 1e-9) (n[0] = n[1] = n[2] = 0), (n[axis] = sign)
          else (n[0] /= l), (n[1] /= l), (n[2] /= l)
          const u = (U[i] / half[ua] + 1) / 2, w2 = (V[j] / half[va] + 1) / 2
          this.v(q[0] + n[0] * r, q[1] + n[1] * r + lift, q[2] + n[2] * r, n[0], n[1], n[2], name === (o.face ?? 'front') ? u : -1, w2)
        }
      this.sheet(U.length - 1, V.length - 1, base)
    }
    end()
    return this
  }

  // A flat sheet facing the viewer, standing on y = 0 (turn it with rx, ry).
  //   grid     longest edge of its squares
  //   us, vs   or: exactly where its lines go, 0..1 (see `ticks`)
  plane(w, h, o = {}) {
    const end = this.begin(o)
    const even = (l) => {
      const k = Math.max(1, Math.ceil(l / (o.grid ?? Infinity) - 1e-6))
      return Array.from({ length: k + 1 }, (_, i) => i / k)
    }
    const us = o.us ?? even(w), vs = o.vs ?? even(h)
    const base = this.geo.count
    const y0 = o.mid ? -h / 2 : 0
    for (const v of vs) for (const u of us) this.v((u - 0.5) * w, y0 + v * h, 0, 0, 0, 1, u, v)
    this.sheet(us.length - 1, vs.length - 1, base)
    end()
    return this
  }
  // A flat sheet facing you, with lines at these places (see `lines`), and holes
  // where `o.open(x, y)` says so (it is asked about the middle of each square).
  net(xs, ys, o = {}) {
    const end = this.begin(o)
    const [base, n] = [this.geo.count, xs.length]
    for (const y of ys) for (const x of xs) this.v(x, y, 0, 0, 0, 1)
    for (let j = 0; j + 1 < ys.length; j++)
      for (let i = 0; i + 1 < n; i++) {
        if (o.open?.((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) continue
        const a = base + j * n + i
        if ((i + j) % 2) this.tri(a, a + 1, a + n + 1), this.tri(a, a + n + 1, a + n)
        else this.tri(a, a + 1, a + n), this.tri(a + 1, a + n + 1, a + n)
      }
    end()
    return this
  }
  // a flat sheet lying down, facing up (or down, with rx: Math.PI / 2)
  floor(w, d, o = {}) {
    return this.plane(w, d, { rx: -Math.PI / 2, ...o, mid: true })
  }

  // A drawing in the scene's atlas, w × h in size at `px` to the unit. Hand it to
  // a shape as its `uv`. `draw(g, w, h)` runs in the browser.
  drawing(w, h, px, draw, c = '#ffffff') {
    return this.atlas.add(Math.round(w * px), Math.round(h * px), (g, a, b) => {
      g.fillStyle = c
      g.fillRect(0, 0, a, b)
      draw(g, a, b)
    })
  }
  // One on a sheet of its own; `c` is roughly its colour, for the light that
  // bounces off it.
  card(w, h, px, draw, o = {}) {
    const uv = this.drawing(w, h, px, draw, typeof o.c === 'string' ? o.c : '#ffffff')
    return this.plane(w, h, { mid: true, ...o, c: '#ffffff', uv, gloss: o.gloss ?? 0.05, bounce: o.c })
  }

  // Something turned on a lathe. `pts` is its outline from the bottom centre
  // up: [[radius, height], …].   sides, crease (degrees that stay sharp), flat
  lathe(pts, o = {}) {
    const end = this.begin(o)
    const sides = o.sides ?? 20
    const arc = o.arc ?? Math.PI * 2
    const segs = []
    for (let i = 0; i + 1 < pts.length; i++) {
      const dr = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1]
      const l = Math.hypot(dr, dy)
      if (l > 1e-7) segs.push({ a: pts[i], b: pts[i + 1], n: [dy / l, -dr / l] })
    }
    const crease = Math.cos(((o.crease ?? 50) * Math.PI) / 180)
    const soft = (s, t) => (s && t && s.n[0] * t.n[0] + s.n[1] * t.n[1] > crease ? norm2(s.n[0] + t.n[0], s.n[1] + t.n[1]) : null)
    segs.forEach((s, k) => {
      const na = soft(segs[k - 1], s) ?? s.n
      const nb = soft(s, segs[k + 1]) ?? s.n
      const base = this.geo.count
      for (const [[r, y], n] of [[s.a, na], [s.b, nb]])
        for (let i = 0; i <= sides; i++) {
          const a = -(arc * i) / sides
          this.v(r * Math.cos(a), y, r * Math.sin(a), n[0] * Math.cos(a), n[1], n[0] * Math.sin(a), i / sides, y)
        }
      this.sheet(sides, 1, base)
    })
    end()
    return this
  }

  // A round thing that stands up: r0 at the bottom, r1 at the top, soft rims.
  cyl(r0, r1, h, o = {}) {
    const r = Math.min(o.r ?? 0.02, r0, r1 || Infinity, h / 2)
    const seg = r > 0 ? (o.seg ?? 2) : 0
    const pts = []
    if (!o.open) pts.push([0, 0])
    const y0 = o.mid ? -h / 2 : 0
    if (!o.open) for (let j = 0; j <= seg; j++) pts.push([r0 - r + r * Math.sin(((Math.PI / 2) * j) / (seg || 1)), r - r * Math.cos(((Math.PI / 2) * j) / (seg || 1))])
    else pts.push([r0, 0])
    const rings = Math.max(1, Math.ceil(h / (o.grid ?? Infinity)))
    for (let j = 1; j < rings; j++) pts.push([lerp(r0, r1, j / rings), lerp(r, h - r, j / rings)])
    if (!o.open) {
      for (let j = 0; j <= seg; j++) pts.push([Math.max(0, r1 - r + r * Math.cos(((Math.PI / 2) * j) / (seg || 1))), h - r + r * Math.sin(((Math.PI / 2) * j) / (seg || 1))])
      pts.push([0, h])
    } else pts.push([r1, h])
    return this.lathe(pts.map(([x, y]) => [x, y + y0]), o)
  }

  // A ball, or an egg: give three radii to squash it.   detail 1, 2 or 3; flat for facets
  ball(r, o = {}) {
    const end = this.begin(o)
    const [rx, ry, rz] = Array.isArray(r) ? r : [r, r, r]
    const { p, f } = ico(o.detail ?? 2)
    const base = this.geo.count
    for (const [x, y, z] of p) this.v(x * rx, y * ry, z * rz, ...unit([x / rx, y / ry, z / rz]))
    for (const [a, b, c] of f) this.tri(base + a, base + b, base + c)
    end()
    return this
  }

  // A bendy tube through points. `r` is a number, or a function of 0..1 along it.
  tube(points, r, o = {}) {
    const end = this.begin(o)
    const sides = o.sides ?? 8
    const n = o.n ?? Math.max(2, (points.length - 1) * 5)
    const closed = !!o.closed
    const radius = typeof r === 'function' ? r : () => r
    const line = Array.from({ length: n + 1 }, (_, i) => curve(points, i / n, closed))
    let side = null
    const rings = []
    for (let i = 0; i <= n; i++) {
      const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = line[closed ? (i + 1) % n : Math.min(n, i + 1)]
      const t = unit(sub(b, a))
      if (!side) side = unit(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
      else side = unit(sub(side, scale(t, dot(side, t))))
      rings.push({ p: line[i], t, s: side, u: cross(t, side) })
    }
    const ring = (k, rr, push = 0, lean = 0) => {
      const { p, t, s, u } = rings[k]
      for (let i = 0; i <= sides; i++) {
        const a = (Math.PI * 2 * i) / sides
        const d = add(scale(s, Math.cos(a)), scale(u, Math.sin(a)))
        const nn = unit(add(scale(d, 1 - Math.abs(lean)), scale(t, lean)))
        this.v(p[0] + d[0] * rr + t[0] * push, p[1] + d[1] * rr + t[1] * push, p[2] + d[2] * rr + t[2] * push, ...nn, i / sides, k / n)
      }
    }
    const base = this.geo.count
    let count = 0
    if (!closed) {
      const r0 = radius(0)
      for (const [k, push, lean] of [[0.02, -0.98, -0.98], [0.6, -0.78, -0.6]]) ring(0, r0 * k, push * r0 * (o.cap ?? 1), lean), count++
    }
    for (let i = 0; i <= n; i++) ring(i, radius(i / n)), count++
    if (!closed) {
      const r1 = radius(1)
      for (const [k, push, lean] of [[0.6, 0.78, 0.6], [0.02, 0.98, 0.98]]) ring(n, r1 * k, push * r1 * (o.cap ?? 1), lean), count++
    }
    this.sheet(sides, count - 1, base)
    end()
    return this
  }

  // A flat shape with no thickness, facing you.
  cut(outline, o = {}) {
    const end = this.begin(o)
    const ids = outline.map(([x, y]) => this.v(x, y, 0, 0, 0, 1))
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline.map(([x, y]) => new Vector2(snap(x), snap(y))), [])) {
      const turn = (outline[b][0] - outline[a][0]) * (outline[c][1] - outline[a][1]) - (outline[b][1] - outline[a][1]) * (outline[c][0] - outline[a][0])
      if (turn > 0) this.tri(ids[a], ids[b], ids[c])
      else this.tri(ids[a], ids[c], ids[b])
    }
    end()
    return this
  }

  // A flat shape with thickness and a soft front edge. Its back is at z = 0.
  extrude(outline, depth, o = {}) {
    const end = this.begin(o)
    const r = Math.min(o.r ?? 0.015, depth)
    const seg = r > 0 ? (o.seg ?? 2) : 0
    const n = outline.length
    const en = outline.map((p, i) => {
      const q = outline[(i + 1) % n]
      return norm2(q[1] - p[1], -(q[0] - p[0]))
    })
    const miter = outline.map((_, i) => {
      const a = en[(i + n - 1) % n], b = en[i]
      const k = 1 / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1])
      return [(a[0] + b[0]) * k, (a[1] + b[1]) * k]
    })
    const crease = Math.cos(((o.crease ?? 40) * Math.PI) / 180)
    const rings = [[0, 0, 0]]
    if (o.grid) for (let k = 1; k < (depth - r) / o.grid; k++) rings.push([0, k * o.grid, 0])
    rings.push([0, depth - r, 0])
    for (let k = 1; k <= seg; k++) {
      const a = ((Math.PI / 2) * k) / seg
      rings.push([r * (1 - Math.cos(a)), depth - r + r * Math.sin(a), Math.sin(a)])
    }
    const at = (i, inset) => [outline[i][0] - miter[i][0] * inset, outline[i][1] - miter[i][1] * inset]
    const nAt = (i, e) => {
      const a = en[(i + n - 1) % n], b = en[i]
      return a[0] * b[0] + a[1] * b[1] > crease ? norm2(a[0] + b[0], a[1] + b[1]) : en[e]
    }
    for (let e = 0; e < n; e++) {
      const f = (e + 1) % n
      const base = this.geo.count
      for (const [inset, z, up] of rings) {
        const k = Math.sqrt(1 - up * up)
        for (const i of [e, f]) {
          const [x, y] = at(i, inset)
          const m = nAt(i, e)
          this.v(x, y, z, m[0] * k, m[1] * k, up)
        }
      }
      this.sheet(1, rings.length - 1, base)
    }
    const cap = (inset, z, sign) => {
      const pts = outline.map((_, i) => new Vector2(...at(i, inset).map(snap)))
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
      const ids = pts.map((p) => this.v(p.x, p.y, z, 0, 0, sign, sign > 0 ? (p.x - x0) / (x1 - x0) : -1, (p.y - y0) / (y1 - y0)))
      for (const [a, b, c] of ShapeUtils.triangulateShape(pts, [])) {
        const turn = (pts[b].x - pts[a].x) * (pts[c].y - pts[a].y) - (pts[b].y - pts[a].y) * (pts[c].x - pts[a].x)
        if (turn * sign > 0) this.tri(ids[a], ids[b], ids[c])
        else this.tri(ids[a], ids[c], ids[b])
      }
    }
    cap(r, depth, 1)
    if (o.back) cap(0, 0, -1)
    end()
    return this
  }

  // A border between two outlines (the same number of points each), with a
  // hole in the middle: picture frames, windows, the edge of a screen.
  //   grid   longest step along it
  //   back   how far forward its outside starts, and `floor` its inside
  //   deep   how many steps its outside has, from back to front
  rim(outer, inner, depth, o = {}) {
    const end = this.begin(o)
    const cuts = outer.map((p, i) => {
      const q = outer[(i + 1) % outer.length]
      return Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (o.grid ?? 0.2) - 1e-6))
    })
    ;[outer, inner] = [outer, inner].map((pts) =>
      pts.flatMap((p, i) => {
        const q = pts[(i + 1) % pts.length]
        return Array.from({ length: cuts[i] }, (_, k) => [lerp(p[0], q[0], k / cuts[i]), lerp(p[1], q[1], k / cuts[i])])
      }),
    )
    const n = outer.length
    const width = o.width ?? Math.min(...outer.map((p, i) => Math.hypot(p[0] - inner[i][0], p[1] - inner[i][1])))
    const r = Math.min(o.r ?? 0.012, depth, width / 2)
    const seg = r > 0 ? (o.seg ?? 2) : 0
    const line = [[0, o.back ?? 0]]
    for (let k = 1; k < (o.deep ?? 1); k++) line.push([0, lerp(line[0][1], depth - r, k / o.deep)])
    for (let k = 0; k <= seg; k++) {
      const a = ((Math.PI / 2) * k) / (seg || 1)
      line.push([r * (1 - Math.cos(a)), depth - r + r * Math.sin(a)])
    }
    for (let k = 0; k <= seg; k++) {
      const a = ((Math.PI / 2) * k) / (seg || 1)
      line.push([width - r + r * Math.sin(a), depth - r + r * Math.cos(a)])
    }
    line.push([width, o.floor ?? 0])
    const edges = (pts) =>
      pts.map((p, i) => {
        const q = pts[(i + 1) % n]
        return norm2(q[1] - p[1], -(q[0] - p[0]))
      })
    const [eo, ei] = [edges(outer), edges(inner)]
    const side = []
    for (let k = 0; k + 1 < line.length; k++) side.push(norm2(-(line[k + 1][1] - line[k][1]), line[k + 1][0] - line[k][0]))
    const bend = (k) => (k > 0 && k < side.length ? norm2(side[k - 1][0] + side[k][0], side[k - 1][1] + side[k][1]) : side[Math.min(k, side.length - 1)])
    const crease = Math.cos(((o.crease ?? 40) * Math.PI) / 180)
    for (let e = 0; e < n; e++) {
      const f = (e + 1) % n
      const base = this.geo.count
      line.forEach(([inset, z], k) => {
        const [ni, nz] = bend(k)
        const t = inset / width
        const en = t > 0.5 ? ei : eo
        for (const i of [e, f]) {
          const p = en[(i + n - 1) % n], q = en[i]
          const m = p[0] * q[0] + p[1] * q[1] > crease ? norm2(p[0] + q[0], p[1] + q[1]) : en[e]
          this.v(lerp(outer[i][0], inner[i][0], t), lerp(outer[i][1], inner[i][1], t), z, -ni * m[0], -ni * m[1], nz)
        }
      })
      this.sheet(1, line.length - 1, base)
    }
    end()
    return this
  }
  // the everyday one: a rectangle, with a border `k` wide
  frame(w, h, k, depth, o = {}) {
    return this.rim(rect(w, h, o.round ?? 0.02, 3), rect(w - k * 2, h - k * 2, o.round2 ?? 0.008, 3), depth, { ...o, width: k })
  }

  // Any curved sheet: `fn(u, v)` gives a point for u, v in 0..1, where
  // "along u" × "along v" points out. `two` makes it visible from behind too.
  skin(nu, nv, fn, o = {}) {
    const end = this.begin(o)
    const e = 1e-3
    const out = (side) => {
      const base = this.geo.count
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const u = side > 0 ? i / nu : 1 - i / nu, w = j / nv
          const p = fn(u, w)
          const du = sub(fn(Math.min(1, u + e), w), fn(Math.max(0, u - e), w))
          const dv = sub(fn(u, Math.min(1, w + e)), fn(u, Math.max(0, w - e)))
          const c = cross(du, dv)
          const l = Math.hypot(...c)
          const nn = l > 1e-12 ? scale(c, side / l) : [0, 1, 0]
          const t = side < 0 ? (o.thick ?? 0) : 0
          this.v(p[0] + nn[0] * t, p[1] + nn[1] * t, p[2] + nn[2] * t, ...nn, u, w)
        }
      this.sheet(nu, nv, base)
    }
    out(1)
    if (o.two) out(-1)
    end()
    return this
  }

  // Loose flat facets: corners, and which three make each face.
  facets(points, faces, o = {}) {
    const end = this.begin(o)
    for (const f of faces)
      for (let k = 1; k + 1 < f.length; k++) {
        const [a, b, c] = [points[f[0]], points[f[k]], points[f[k + 1]]]
        const n = unit(cross(sub(b, a), sub(c, a)))
        this.tri(this.v(...a, ...n), this.v(...b, ...n), this.v(...c, ...n))
      }
    end()
    return this
  }
}

// ------------------------------------------------------------------- vectors

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a) => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const norm2 = (x, y) => {
  const l = Math.hypot(x, y) || 1
  return [x / l, y / l]
}

// a point on the smooth line through `pts`
export function curve(pts, t, closed = false) {
  const n = pts.length
  if (n === 2 && !closed) return pts[0].map((v, k) => lerp(v, pts[1][k], t))
  const span = closed ? n : n - 1
  const f = Math.min(span - 1e-9, t * span)
  const i = Math.floor(f), u = f - i
  const g = (k) => (closed ? pts[(k + n) % n] : pts[clamp(k, 0, n - 1)])
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u))
}
