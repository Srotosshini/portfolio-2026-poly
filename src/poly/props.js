// Things that live in more than one box, or that are worth looking at on their
// own (poly.html?only=girl): her, her cat, plants, books, lights.
// Each stands on y = 0 and faces +z. No browser code in here; see kit.js.
import { circle, rect, star, heart, soften, curve, mix, shade, clamp, lerp, smooth } from './kit.js'

export const HAND = '"Shelf Hand", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'

export { girl, shades } from './girl.js'
export { ginger, pieni } from './cats.js'
export { plush } from './plush.js'

// a daisy, facing +z
export function daisy(m, r = 0.04, { petal = '#ffffff', eye = '#ffcf5c', n = 6, thick = 0.3 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3
    m.ball([r * 0.4, r * 0.52, r * thick], { at: [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0], rz: a - Math.PI / 2, c: petal, detail: 1 })
  }
  m.ball([r * 0.34, r * 0.34, r * thick * 1.1], { at: [0, 0, r * thick * 0.6], c: eye, detail: 1 })
}

// -------------------------------------------------------------------- her cat
// White, with a little brown patch on top of its head. Lying down, about 0.5 long.

export function cat(m, { fur = '#fffbf5', patch = '#8a6c57', rings = ['#3f3129', '#8a6d54'], look = 0 } = {}) {
  const f = { c: fur, flat: true, chip: 0.035 }
  const ground = (x, y, z) => [x, Math.max(y, 0.002), z]
  // body, haunches, chest, paws
  m.ball([0.125, 0.112, 0.19], { ...f, at: [0, 0.1, -0.12], detail: 2, warp: (x, y, z) => [x, Math.max(y, -0.098), z] })
  m.twice(() => {
    m.ball([0.062, 0.082, 0.092], { ...f, at: [0.088, 0.078, -0.2], detail: 1 })
    m.ball([0.036, 0.026, 0.056], { ...f, at: [0.1, 0.026, -0.118], detail: 1 })
    m.ball([0.034, 0.03, 0.072], { ...f, at: [0.052, 0.03, 0.06], detail: 1 })
    for (const x of [-0.011, 0.011]) m.box(0.0045, 0.016, 0.006, { at: [0.052 + x, 0.022, 0.125], r: 0.002, c: '#e9b9ad' })
  })
  m.ball([0.092, 0.1, 0.082], { ...f, at: [0, 0.115, 0.0], detail: 2 })
  // the tail, round one side
  m.part('cat-tail', [0.02, 0.05, -0.27], { cast: false }, () => m.tube([[0, 0, -0.01], [0.11, -0.016, -0.04], [0.18, -0.018, 0.07], [0.176, -0.016, 0.19]], (t) => lerp(0.03, 0.024, t), { ...f, sides: 7, n: 12, c: (x, y, z) => rings[Math.sin(Math.atan2(z - 0.06, x - 0.05) * 13) > -0.1 ? 0 : 1] }))
  // the collar, with a bell
  m.at([0, 0.172, 0.018], { rx: 0.35 }, () => {
    m.tube([[0.076, 0, 0], [0, 0, 0.07], [-0.076, 0, 0], [0, 0, -0.07]], 0.0125, { closed: true, n: 20, sides: 6, c: '#4169d8' })
    m.ball(0.0185, { at: [0, -0.018, 0.076], c: '#ffc94f', gloss: 0.8, detail: 1 })
  })
  // the head
  m.part('cat-head', [0, 0.24, 0.032], { ry: look, cast: false }, () => {
    const R = [0.116, 0.098, 0.096]
    m.ball(R, {
      flat: true,
      chip: 0.03,
      detail: 2,
      c: (x, y, z) => (y > 0.066 && x > -0.052 && x < 0.05 && z > -0.045 ? patch : fur),
    })
    m.twice((side) => {
      m.at([0.066, 0.06, 0.0], { rz: -0.42, rx: 0.06, ry: 0.2 }, () => {
        m.cyl(0.045, 0, 0.082, { sides: 4, r: 0, flat: true, c: side > 0 ? fur : fur, s: [1, 1, 0.62] })
        m.cyl(0.026, 0, 0.056, { sides: 4, r: 0, flat: true, c: '#f6a6a6', s: [1, 1, 0.62], at: [0, 0.008, 0.0125] })
      })
      // eyes
      m.at([0.047, 0.004, 0.0815], { ry: 0.42 }, () => {
        m.ball([0.0165, 0.0215, 0.009], { c: '#1c1513', gloss: 0.85 })
        m.ball([0.0062, 0.0072, 0.004], { at: [-0.005, 0.0085, 0.007], c: '#ffffff', glow: 0.12, detail: 1 })
        m.ball([0.0032, 0.004, 0.003], { at: [0.005, -0.008, 0.0075], c: '#ffffff', glow: 0.1, detail: 1 })
      })
      m.ball([0.026, 0.019, 0.017], { at: [0.0185, -0.032, 0.085], c: '#ffffff', detail: 1, flat: false })
      m.ball([0.016, 0.0095, 0.005], { at: [0.074, -0.026, 0.0725], ry: 0.75, c: '#ffc2ba', detail: 1 })
    })
    m.ball([0.0115, 0.0085, 0.008], { at: [0, -0.0185, 0.1005], c: '#f08a8c', detail: 1, gloss: 0.4 })
  })
  return ground
}

// ----------------------------------------------------------------- cardboard

// A cardboard box, open at the top. Its flaps are told how far they lean out from
// straight up, in degrees; one that is left out is tucked in. `draw(g, w, h)`
// writes on its front.
export function carton(m, { w = 0.6, h = 0.4, d = 0.46, t = 0.014, c = '#dcae7c', flaps = {}, draw = null, px = 300, long = d / 2 } = {}) {
  const o = { c, r: t * 0.4, seg: 1, grid: Math.max(w, h) / 7, gloss: 0.05 }
  m.box(w, h, t, { ...o, at: [0, 0, (d - t) / 2] })
  m.box(w, h, t, { ...o, at: [0, 0, (t - d) / 2] })
  m.twice(() => m.box(t, h, d - t * 2, { ...o, at: [(w - t) / 2, 0, 0] }))
  m.box(w - t, t, d - t, { ...o })
  for (const [k, ry, wide, off] of [['front', 0, w, d], ['right', Math.PI / 2, d, w], ['back', Math.PI, w, d], ['left', -Math.PI / 2, d, w]]) {
    if (flaps[k] === undefined) continue
    m.at([0, 0, 0], { ry }, () => m.at([0, h - t * 0.5, (off - t) / 2], { rx: (flaps[k] * Math.PI) / 180 }, () => m.box(wide - t * 1.5, long, t, { ...o, c: shade(c, 1.04) })))
  }
  if (draw) m.card(w * 0.97, h * 0.96, px, draw, { at: [0, h / 2, d / 2 + t * 0.06], c, grid: Math.max(w, h) / 7 })
}

// -------------------------------------------------------------------- plants

// One leaf, from its stem (0, 0, 0) out along +z, curving down.
export function leaf(m, l, w, { c = '#57ab6e', bend = 0.5, fold = 0.18, n = 6, s = null } = {}) {
  m.skin(4, n, (u, v) => {
    const t = v
    const half = w * 0.5 * Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.02)) ** 0.72 * (1 - t * 0.18)
    const x = (u * 2 - 1) * half
    const a = bend * t
    return [x, Math.abs(u * 2 - 1) * half * fold * 2 - Math.sin(a) * t * l * 0.7, Math.cos(a * 0.8) * t * l]
  }, { c: (x) => (x > 0 ? c : s ?? shade(c, 0.86)), flat: true, chip: 0.06, two: true, thick: 0.004, gloss: 0.3 })
}

export function pot(m, r, h, { c = '#ffffff', rim = null, soil = '#6b4a3a' } = {}) {
  m.lathe([[0, 0], [r * 0.72, 0], [r * 0.78, h * 0.06], [r * 0.95, h * 0.76], [r * 0.96, h * 0.78]], { c, sides: 14, flat: true, chip: 0.02 })
  m.lathe([[r * 0.95, h * 0.76], [r * 1.08, h * 0.78], [r * 1.1, h * 0.98], [r * 1.02, h], [r * 0.92, h], [r * 0.9, h * 0.9]], { c: rim ?? c, sides: 14, flat: true, chip: 0.02 })
  m.lathe([[r * 0.93, h * 0.9], [0, h * 0.93]].reverse().map(([a, b]) => [a, b]).reverse(), { c: soil, sides: 14 })
}

// a big leafy one for a corner
export function bigPlant(m, { h = 0.95, c = '#4fa46b', n = 11 } = {}) {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const a = i * 2.4
    const up = lerp(0.35, 1, t) * h
    const out = lerp(0.2, 0.05, t) * h
    const [x, z] = [Math.sin(a) * out, Math.cos(a) * out]
    m.tube([[0, 0, 0], [x * 0.35, up * 0.5, z * 0.35], [x, up * 0.82, z]], 0.0085, { c: '#6bb37c', sides: 5, n: 6 })
    m.at([x, up * 0.82, z], { ry: a, rx: lerp(0.1, -0.75, t) + (m.rand() - 0.5) * 0.2 }, () => leaf(m, lerp(0.34, 0.28, t) * h, lerp(0.26, 0.2, t) * h, { c: mix(c, '#8ed08a', t * 0.5), bend: lerp(1.0, 0.6, t) }))
  }
}

// a little cactus with a flower on it
export function cactus(m, s = 1) {
  m.at([0, 0, 0], { s }, () => {
    pot(m, 0.05, 0.07, { c: '#ff9b86' })
    m.lathe([[0, 0], [0.036, 0.01], [0.045, 0.05], [0.04, 0.1], [0.022, 0.128], [0, 0.134]], { at: [0, 0.06, 0], c: '#5cb27a', sides: 10, flat: true, chip: 0.08 })
    m.twice((k) => m.tube([[0.03, 0.12, 0], [0.066, 0.124, 0], [0.07, 0.164 - k * 0.012, 0]], 0.015, { c: '#5cb27a', sides: 6, n: 6, flat: true, chip: 0.08 }))
    m.at([0.008, 0.196, 0.014], { rx: -0.8 }, () => daisy(m, 0.024, { petal: '#ff9dbb', n: 5 }))
  })
}

// --------------------------------------------------------------------- books

// Standing in a row, spines to the front, from x = 0 to the right. Returns how far they reach.
// (`part`: each is a part of its own, so it can move: that and its number is its name.)
export function books(m, list, { h = 0.22, d = 0.16, part = null } = {}) {
  let x = 0
  for (const [i, b] of list.entries()) {
    const w = b.w ?? 0.032 + m.rand() * 0.016
    const bh = h * (b.h ?? 0.82 + m.rand() * 0.24)
    const put = part ? (...a) => m.part(part + i, ...a) : (...a) => m.at(...a)
    put([x + w / 2, 0, 0], { rz: b.lean ?? 0 }, () => {
      m.box(w, bh, d, { c: b.c, r: 0.005, seg: 1, gloss: 0.2 })
      for (const y of b.bands ?? [0.16, 0.8]) m.box(w * 1.02, bh * 0.045, 0.004, { at: [0, bh * y, d / 2], r: 0.001, seg: 1, c: b.band ?? '#fff1cf' })
    })
    x += w + 0.003
  }
  return x
}

// Lying on top of one another.
export function stack(m, list, { w = 0.24, d = 0.17 } = {}) {
  let y = 0
  for (const c of list) {
    const h = 0.03 + m.rand() * 0.014
    const k = 0.9 + m.rand() * 0.14
    m.at([(m.rand() - 0.5) * 0.02, y, (m.rand() - 0.5) * 0.015], { ry: (m.rand() - 0.5) * 0.3 }, () => {
      m.box(w * k, h * 0.18, d * k, { c, r: 0.004, seg: 1 })
      m.box(w * k * 0.95, h * 0.64, d * k * 0.95, { at: [0, h * 0.18, 0], c: '#fff6e2', r: 0.003, seg: 1 })
      m.box(w * k, h * 0.18, d * k, { at: [0, h * 0.82, 0], c, r: 0.004, seg: 1 })
      m.box(0.008, h, d * k, { at: [-w * k * 0.5, 0, 0], c, r: 0.003, seg: 1 })
    })
    y += h
  }
  return y
}

// -------------------------------------------------------------------- lights

// Fairy lights along a line of points, sagging between them.
export function fairyLights(m, pts, { sag = 0.1, gap = 0.11, c = ['#ffdf94'], r = 0.0155, wire = '#5a6bb8', glow = 2.2, group = 1, power = 0.006, light = '#ffc46e', halo = 0.1 } = {}) {
  const line = []
  for (let i = 0; i + 1 < pts.length; i++) {
    for (let k = i ? 1 : 0; k <= 8; k++) {
      const t = k / 8
      const s = typeof sag === 'number' ? sag : sag[i]
      line.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t) - s * 4 * t * (1 - t), lerp(pts[i][2], pts[i + 1][2], t)])
    }
  }
  m.tube(line, 0.0032, { c: wire, sides: 4, n: line.length * 2 })
  let long = 0
  const steps = 400
  let before = line[0]
  let next = gap / 2
  let i = 0
  for (let k = 1; k <= steps; k++) {
    const p = curve(line, k / steps)
    long += Math.hypot(p[0] - before[0], p[1] - before[1], p[2] - before[2])
    before = p
    if (long < next) continue
    next += gap
    m.cyl(0.0065, 0.0065, 0.012, { at: [p[0], p[1] - 0.012, p[2]], c: wire, sides: 6, r: 0 })
    m.ball([r, r * 1.18, r], { at: [p[0], p[1] - 0.012 - r, p[2]], c: c[i++ % c.length], glow, group, detail: 1 })
    m.light({ at: [p[0], p[1] - 0.012 - r, p[2]], r: r * 1.25, c: light, power, rays: 6, group, halo })
  }
  return line
}

export { circle, rect, star, heart }
