// Pieni's body, all of a piece: one soft, seamless shape (no seams at the
// joints) on a skeleton that bends the way the old parts did, lit as she goes
// rather than with light worked out ahead (she gets about too much for that).
//
// The shape is made from a handful of rounded forms that melt into each other
// (a chest, a belly, haunches, shoulders, a neck, legs and paws, a tail), turned
// into a mesh once when the shelf is built. Each corner of it follows the bones
// near it, more the nearer it is, so she bends smoothly at the shoulder, the
// elbow, the middle of her back and all down her tail.
//
// Her head is still the drawn one (eyes and all), hung on the head bone.

import * as THREE from 'three'
import { clamp, lerp } from './kit.js'

// ---------------------------------------------------------------- the shape

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
function ellipsoid(x, y, z, c, r) {
  const px = x - c[0], py = y - c[1], pz = z - c[2]
  const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2])
  const k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]))
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1
}
// a rounded stick from a to b, r0 thick at a and r1 at b
function stick(x, y, z, a, b, r0, r1) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
  const px = x - a[0], py = y - a[1], pz = z - a[2]
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(r0, r1, t)
}

// The forms, in the rig's own terms (she faces +z, her feet on y = 0).
function forms(R) {
  const U = R.upper
  const [fx, fy, fz] = R.front, [bx, by, bz] = R.back
  const body = (x, y, z) => {
    let d = ellipsoid(x, y, z, [0, 0.8, 0.26], [0.3, 0.34, 0.42]) // chest
    d = smin(d, ellipsoid(x, y, z, [0, 0.77, -0.3], [0.31, 0.32, 0.46]), 0.2) // belly and back
    d = smin(d, ellipsoid(x, y, z, [0, 0.74, 0.55], [0.25, 0.28, 0.2]), 0.12) // her front
    d = smin(d, ellipsoid(x, y, z, [0, 0.99, 0.53], [0.18, 0.2, 0.19]), 0.14) // neck
    for (const s of [-1, 1]) {
      d = smin(d, ellipsoid(x, y, z, [s * 0.15, 0.68, -0.44], [0.17, 0.26, 0.26]), 0.12) // haunches
      d = smin(d, ellipsoid(x, y, z, [s * 0.16, 0.7, 0.41], [0.13, 0.2, 0.17]), 0.1) // shoulders
    }
    return d
  }
  const leg = (x, y, z, s, front) => {
    const [lx, ly, lz] = front ? [s * fx, fy, fz] : [s * bx, by, bz]
    const knee = [lx, ly - U, lz + (front ? 0.005 : 0.02)]
    const foot = [lx, 0.075, lz + (front ? 0.02 : 0.0)]
    let d = stick(x, y, z, [lx, ly - 0.02, lz], knee, front ? 0.1 : 0.11, front ? 0.083 : 0.08)
    d = smin(d, stick(x, y, z, knee, foot, front ? 0.083 : 0.078, 0.066), 0.05)
    d = smin(d, ellipsoid(x, y, z, [lx, 0.07, lz + 0.05], [0.105, 0.075, 0.135]), 0.06) // paw
    return d
  }
  const tailPts = [0, 1, 2, 3, 4, 5].map((i) => [R.tail[0], R.tail[1], R.tail[2] - R.link * i])
  const tail = (x, y, z) => {
    let d = 9
    for (let i = 0; i < 5; i++) d = Math.min(d, stick(x, y, z, tailPts[i], tailPts[i + 1], lerp(0.1, 0.072, i / 5), lerp(0.1, 0.072, (i + 1) / 5)))
    return d
  }
  return (x, y, z) => {
    let d = body(x, y, z)
    for (const s of [-1, 1]) {
      d = smin(d, leg(x, y, z, s, true), 0.09)
      d = smin(d, leg(x, y, z, s, false), 0.1)
    }
    // (the tail starts a little way into her back, so it grows out of it)
    return smin(d, tail(x, y, z), 0.07)
  }
}

// A mesh of where f is 0, sampled every h inside the box lo…hi ("surface nets":
// a corner in each cell the surface passes through, joined to its neighbours).
function mesh(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1
  const val = new Float32Array(nx * ny * nz)
  const P = (i, j, k) => i + nx * (j + ny * k)
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[P(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h)
  const cx = nx - 1, cy = ny - 1
  const C = (i, j, k) => i + cx * (j + cy * k)
  const cell = new Int32Array(cx * cy * (nz - 1)).fill(-1)
  const pos = []
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  const v = new Float32Array(8)
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0
        for (let c = 0; c < 8; c++) {
          v[c] = val[P(i + corner[c][0], j + corner[c][1], k + corner[c][2])]
          if (v[c] < 0) inside++
        }
        if (inside === 0 || inside === 8) continue
        let sx = 0, sy = 0, sz = 0, n = 0
        for (const [a, b] of edges) {
          if (v[a] < 0 === v[b] < 0) continue
          const t = v[a] / (v[a] - v[b])
          sx += corner[a][0] + (corner[b][0] - corner[a][0]) * t
          sy += corner[a][1] + (corner[b][1] - corner[a][1]) * t
          sz += corner[a][2] + (corner[b][2] - corner[a][2]) * t
          n++
        }
        cell[C(i, j, k)] = pos.length / 3
        pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h)
      }
  // a four-sided face across every edge of the grid that the surface crosses
  const idx = []
  const quad = (a, b, c, d, out) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2]
    const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az
    const wx = pos[c * 3] - ax, wy = pos[c * 3 + 1] - ay, wz = pos[c * 3 + 2] - az
    const n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] >= 0) idx.push(a, b, c, a, c, d)
    else idx.push(a, c, b, a, d, c)
  }
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const v0 = val[P(i, j, k)]
        if (i < nx - 1 && j > 0 && k > 0 && j < ny - 1 && k < nz - 1) {
          const v1 = val[P(i + 1, j, k)]
          if (v0 < 0 !== v1 < 0) quad(cell[C(i, j - 1, k - 1)], cell[C(i, j, k - 1)], cell[C(i, j, k)], cell[C(i, j - 1, k)], [v0 < 0 ? 1 : -1, 0, 0])
        }
        if (j < ny - 1 && i > 0 && k > 0 && i < nx - 1 && k < nz - 1) {
          const v1 = val[P(i, j + 1, k)]
          if (v0 < 0 !== v1 < 0) quad(cell[C(i - 1, j, k - 1)], cell[C(i, j, k - 1)], cell[C(i, j, k)], cell[C(i - 1, j, k)], [0, v0 < 0 ? 1 : -1, 0])
        }
        if (k < nz - 1 && i > 0 && j > 0 && i < nx - 1 && j < ny - 1) {
          const v1 = val[P(i, j, k + 1)]
          if (v0 < 0 !== v1 < 0) quad(cell[C(i - 1, j - 1, k)], cell[C(i, j - 1, k)], cell[C(i, j, k)], cell[C(i - 1, j, k)], [0, 0, v0 < 0 ? 1 : -1])
        }
      }
  return { pos: Float32Array.from(pos), idx }
}

// ---------------------------------------------------------------- the bones

// Each bone, where it sits on its parent, and the stretch of her it carries
// (from, to and how thick, for working out which corners follow it).
function bones(R) {
  const U = R.upper, mid = R.mid
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const list = [
    { name: 'pivot', at: R.hip },
    { name: 'hips', parent: 'pivot', at: sub(mid, R.hip), seg: [[0, 0.78, 0.0], [0, 0.74, -0.62]], r: 0.34 },
    { name: 'chest', parent: 'hips', at: [0, 0, 0], seg: [[0, 0.8, 0.0], [0, 0.8, 0.56]], r: 0.34 },
    { name: 'head', parent: 'chest', at: sub(R.neck, mid), seg: [R.neck, [0, 1.22, 0.72]], r: 0.2 },
  ]
  for (const [s, side] of [[1, 'l'], [-1, 'r']]) {
    const f = [s * R.front[0], R.front[1], R.front[2]], b = [s * R.back[0], R.back[1], R.back[2]]
    list.push(
      { name: 'f' + side, parent: 'chest', at: sub(f, mid), seg: [f, [f[0], f[1] - U, f[2]]], r: 0.11 },
      { name: 'f' + side + '2', parent: 'f' + side, at: [0, -U, 0], seg: [[f[0], f[1] - U, f[2]], [f[0], 0.02, f[2] + 0.06]], r: 0.09 },
      { name: 'b' + side, parent: 'hips', at: sub(b, mid), seg: [b, [b[0], b[1] - U, b[2]]], r: 0.13 },
      { name: 'b' + side + '2', parent: 'b' + side, at: [0, -U, 0], seg: [[b[0], b[1] - U, b[2]], [b[0], 0.02, b[2] + 0.05]], r: 0.09 },
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = [R.tail[0], R.tail[1], R.tail[2] - R.link * i]
    list.push({ name: 't' + i, parent: i ? 't' + (i - 1) : 'hips', at: i ? [0, 0, -R.link] : sub(R.tail, mid), seg: [a, [a[0], a[1], a[2] - R.link]], r: 0.1 })
  }
  return list
}
function toSegment(p, [a, b]) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2]
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t)
}

// ---------------------------------------------------------------- the look

// Soft fur: a warm light from the window side that wraps round her, the room's
// own colour from below, a pale glow round her edges, and a little shine on
// whatever is glossy (her eyes and nose). Her drawn head uses it too.
export function furMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, // (so no pinhole in the surface ever shows)
    uniforms: {
      uKey: { value: new THREE.Vector3(-0.5, 0.62, 0.6).normalize() },
      uKeyC: { value: new THREE.Color(1.0, 0.9, 0.8).multiplyScalar(0.95) },
      uSky: { value: new THREE.Color(0.95, 0.95, 0.98).multiplyScalar(0.86) },
      uGround: { value: new THREE.Color(0.75, 0.62, 0.54).multiplyScalar(0.55) },
      uRim: { value: new THREE.Color(1.0, 0.95, 0.9).multiplyScalar(0.42) },
      uLevel: { value: 1 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec4 tint;
      attribute vec3 glow;
      varying vec3 vC, vG, vN, vP;
      varying float vShine;
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 p = modelMatrix * vec4(transformed, 1.0);
        vP = p.xyz;
        vN = normalize(mat3(modelMatrix) * objectNormal);
        vC = tint.rgb * tint.rgb;
        vShine = tint.a;
        vG = glow * glow * 6.0;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uKey, uKeyC, uSky, uGround, uRim;
      uniform float uLevel;
      varying vec3 vC, vG, vN, vP;
      varying float vShine;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        if (dot(n, v) < 0.0 && !gl_FrontFacing) n = -n;
        float w = clamp((dot(n, uKey) + 0.5) / 1.5, 0.0, 1.0);
        vec3 light = mix(uGround, uSky, smoothstep(-0.9, 0.9, n.y)) + uKeyC * (w * w);
        // a warm blush where the light turns to shade, as through fur
        light += vec3(0.16, 0.06, 0.03) * smoothstep(0.05, 0.45, w) * smoothstep(0.85, 0.45, w);
        float edge = 1.0 - clamp(dot(n, v), 0.0, 1.0);
        vec3 col = vC * (light + uRim * (edge * edge * edge)) * uLevel + vC * vG;
        vec3 h = normalize(uKey + v);
        col += uKeyC * pow(max(dot(n, h), 0.0), 70.0) * vShine * vShine * 0.8 * uLevel;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

const linear = (c) => new THREE.Color(c) // (THREE.Color takes sRGB names to linear)
const byte = (v) => Math.round(255 * clamp(v))

// Builds her: returns the root (put it where she is), the bones by name, and her
// body mesh. `coat` gives the colour of her tail along its length.
export function pieniBody(R, coat, white) {
  const list = bones(R)
  const bone = {}
  for (const b of list) {
    bone[b.name] = new THREE.Bone()
    bone[b.name].name = b.name
    bone[b.name].position.set(...b.at)
    if (b.parent) bone[b.parent].add(bone[b.name])
  }
  const root = new THREE.Group()
  root.add(bone.pivot)
  root.updateMatrixWorld(true)

  const f = forms(R)
  const { pos, idx } = mesh(f, [-0.44, -0.04, -1.96], [0.44, 1.32, 0.86], 0.02)
  const n = pos.length / 3
  const nor = new Float32Array(n * 3), tint = new Uint8Array(n * 4), glow = new Uint8Array(n * 3)
  const skinI = new Uint16Array(n * 4), skinW = new Float32Array(n * 4)
  const weighed = list.map((b, i) => ({ b, i })).filter(({ b }) => b.seg)
  const base = linear(white)
  const e = 0.004
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]
    // which way is out: the way the shape grows
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e)
    const gl = Math.hypot(gx, gy, gz) || 1
    nor[i * 3] = gx / gl, nor[i * 3 + 1] = gy / gl, nor[i * 3 + 2] = gz / gl
    // the four nearest bones, nearer ones (for their size) counting far more
    const near = weighed.map(({ b, i: k }) => [k, 1 / Math.max(0.03, toSegment([x, y, z], b.seg) / b.r) ** 6]).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const sum = near.reduce((s, [, w]) => s + w, 0)
    let tailW = 0
    near.forEach(([k, w], j) => {
      skinI[i * 4 + j] = k
      skinW[i * 4 + j] = w / sum
      if (list[k].name[0] === 't') tailW += w / sum
    })
    // white, but for her tail
    let c = base
    // (white where it grows out of her back, then the rings)
    const along = (R.tail[2] - z) / (R.link * 5)
    if (tailW > 0.6 && along > 0.06 && y > 0.7) c = linear(coat.tail(clamp(along)))
    tint[i * 4] = byte(Math.sqrt(c.r)), tint[i * 4 + 1] = byte(Math.sqrt(c.g)), tint[i * 4 + 2] = byte(Math.sqrt(c.b)), tint[i * 4 + 3] = 20
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  g.setAttribute('tint', new THREE.BufferAttribute(tint, 4, true))
  g.setAttribute('glow', new THREE.BufferAttribute(glow, 3, true))
  g.setAttribute('skinIndex', new THREE.BufferAttribute(skinI, 4))
  g.setAttribute('skinWeight', new THREE.BufferAttribute(skinW, 4))
  g.setIndex(idx)
  const material = furMaterial()
  const body = new THREE.SkinnedMesh(g, material)
  body.frustumCulled = false
  root.add(body)
  const skeleton = new THREE.Skeleton(list.map((b) => bone[b.name]))
  body.bind(skeleton, new THREE.Matrix4())
  return { root, bone, body, material }
}
