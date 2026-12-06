// Design, low-poly: the Christmas market. A snowy street at night, with a wooden
// stall for each project. The snow on it melts, falls again and settles, and then
// the string lights come on one by one.
import { circle, clamp, lerp, mix, pill, rect, shade, smooth, star, unit } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { SCALE, cell } from '../layout.js'
import { write } from '../parts.js'
import { snowfall } from '../snow.js'
import { boxes } from '../../data/projects.js'
import { stalls, words } from '../../data/design.js'

const { w: W, h: H, d: D } = cell('design')
export const atlas = 1024

// Everything in here is measured like the paper market (src/rooms/design.js).
const K = 1 / SCALE
const [IW, IH, BACK] = [W * SCALE, H * SCALE, -D * SCALE]
const n = stalls.length
const spacing = Math.min(1.16, (IW - 0.2) / n)
const stallX = (i) => (i - (n - 1) / 2) * spacing
const FRONT = -0.6
const WALL = 0.58, GABLE = 0.34, DEPTH = 0.82
const RUN = 0.57, RISE = 0.38
const SLOPE = Math.atan2(RISE, RUN), LONG = Math.hypot(RUN, RISE)
const DOOR = { x: -0.24, w: 0.25, h: 0.42 }
const WIN = { x: 0.2, y: 0.2, w: 0.32, h: 0.22 }
const PEAK = WALL + GABLE

const C = {
  snow: '#f4f7ff',
  wood: '#a96f49',
  woodDark: '#7d4c30',
  roof: '#8a5336',
  warm: '#ffc963',
  red: '#e0393e',
  green: '#2f9160',
  wire: '#2a2f52',
  ink: '#1d2a5b',
  paper: '#fff8ea',
  gold: '#ffcf4a',
}
const trims = ['#f0809f', '#2fb3ae', '#f5a52f', '#3fb56c'] // (her trim colours, brighter for the dark)

export function build(m) {
  rim(m, W, H, D)
  m.at([0, 0, 0], { s: K }, () => {
    sky(m)
    street(m)
    stalls.forEach((s, i) => m.at([stallX(i), 0, FRONT], {}, () => stall(m, s, i)))
    tree(m)
    for (const s of [-1, 1]) m.at([s * spacing, 0, -0.28], {}, () => lamp(m))
    m.at([spacing + 0.09, 0, -0.22], { rz: -0.16, rx: -0.1 }, () => sled(m))
    m.at([-spacing + 0.17, 0.055, -0.16], { ry: 0.5, s: 0.085 }, () => robin(m))
    strings(m)
    garland(m)
    // the night
    m.light({ at: [0, IH - 0.04, -0.06], dir: [0, -0.62, -0.78], w: IW - 0.5, h: 0.08, c: '#9db0ff', power: 1.7, rays: 44 })
  })
  tape(m, boxes.find((b) => b.id === 'design').label, W, { long: 1.36, turn: -0.012 })
}

export const around = (m) => niche(m, 'design')

// ----------------------------------------------------------------------- the night

function sky(m) {
  const night = (y) => mix('#5060a4', '#252e61', smooth(0.1, 1.45, y))
  m.plane(IW, IH, { at: [0, 0, BACK + 0.002], c: (x, y) => night(y), glow: 0.16, grid: 0.14 })
  m.twice(() => m.plane(-BACK, IH, { at: [-IW / 2, 0, BACK / 2], ry: Math.PI / 2, c: (x, y) => shade(night(y), 0.92), glow: 0.12, grid: 0.14 }))
  m.floor(IW, -BACK, { at: [0, IH, BACK / 2], rx: Math.PI / 2, c: '#252e61', glow: 0.1, grid: 0.25 })

  // the moon
  const [mx, my] = [IW / 2 - 0.84, IH - 0.62]
  m.at([mx, my, BACK + 0.05], { rx: 0.3 }, () => {
    m.ball([0.17, 0.17, 0.1], { c: (x, y) => mix('#fff6d2', '#f3dc9c', smooth(0.03, 0.15, Math.hypot(x - 0.05, y + 0.06))), flat: true, chip: 0.05, detail: 2, glow: 0.95 })
    for (const [x, y, r] of [[-0.05, 0.05, 0.032], [0.055, 0.02, 0.022], [-0.01, -0.07, 0.026], [0.07, 0.085, 0.016]]) m.cut(circle(r, 7), { at: [x, y, 0.1], c: '#e9cd8b', glow: 0.8 })
  })
  m.light({ at: [mx, my, BACK + 0.24], r: 0.14, c: '#dfe4ff', power: 0.14, rays: 16, halo: 0.62, haloC: '#4c5aa8' })

  // stars, and a lot of smaller ones
  const at = [[-1.14, 1.35], [-0.66, 1.33], [-0.63, 1.4], [-1.19, 1.25], [0.3, 1.5], [0.72, 1.56], [0.96, 1.5], [1.06, 1.22], [1.09, 1.42], [1.98, 1.34], [-1.86, 1.44], [-2.1, 1.2]]
  at.forEach(([x, y], i) => m.extrude(star(5, 0.028 + ((i * 7) % 5) * 0.004, 0.5, 0.1), 0.014, { at: [x, y, BACK + 0.01], rz: i * 0.5, c: '#ffe48f', r: 0.006, seg: 1, glow: 1.1 }))
  for (let i = 0; i < 90; i++) {
    const [x, y] = [(m.rand() - 0.5) * (IW - 0.1), lerp(0.75, IH - 0.1, Math.sqrt(m.rand()))]
    if (Math.hypot(x - mx, y - my) < 0.26) continue
    const r = 0.005 + 0.006 * m.rand() ** 3
    m.cut([[0, -r], [r, 0], [0, r], [-r, 0]], { at: [x, y, BACK + 0.006], c: '#e6ebff', glow: 0.4 + m.rand() })
  }
}

const lump = (x, z, cx, cz, rx, rz) => Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2)
function snowY(x, z) {
  let y = 0.044 + 0.013 * Math.sin(x * 3.1 + 1) * Math.sin(z * 7 + x) + 0.009 * Math.sin(x * 7.3 + z * 4)
  y += 0.07 * Math.exp(-(((z + 0.05) / 0.07) ** 2)) * (0.82 + 0.3 * Math.sin(x * 2.3 + 0.6) * Math.sin(x * 0.9))
  for (let i = 0; i < n; i++) y += 0.055 * lump(x, z, stallX(i) - 0.43, FRONT + 0.03, 0.1, 0.06) + 0.055 * lump(x, z, stallX(i) + 0.3, FRONT + 0.03, 0.17, 0.06)
  for (const s of [-1, 1]) y += 0.05 * lump(x, z, s * spacing, -0.28, 0.1, 0.08)
  return y
}

function street(m) {
  m.floor(IW, -BACK, { at: [0, -0.012, BACK / 2], c: '#6b6f95', grid: 0.16 })
  // cobbles, under the snow
  const size = 0.104
  for (let j = 0; j * size < 0.66; j++)
    for (let i = -24; i < 24; i++) {
      const x = (i + 0.5 + (j % 2) * 0.5) * size
      if (Math.abs(x) > IW / 2 - size * 0.4) continue
      const [a, b, h] = [size * 0.46, size * 0.34, 0.012 + 0.008 * m.rand()]
      const z = -(j + 0.5) * size + 0.012
      m.facets([[-a, -0.01, a], [a, -0.01, a], [a, -0.01, -a], [-a, -0.01, -a], [-b, h, b], [b, h, b], [b, h, -b], [-b, h, -b]].map(([p, y, q]) => [x + p, y, z + q]), [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], { c: ['#8f93b8', '#7d82aa', '#a0a3c4'][(i * 5 + j * 3 + 99) % 3], vary: 0.08, gloss: 0.35 })
    }
  m.part('snow-street', [0, 0, 0], { cast: false }, () => {
    const rows = 13
    m.skin(64, rows, (u, v) => {
      const x = lerp(-IW / 2, IW / 2, u)
      const z = lerp(0.045, BACK, v ** 1.5)
      return [x, snowY(x, z) * Math.sqrt(smooth(0.046, 0.0, z)) - 0.004, z]
    }, { c: C.snow, flat: true, chip: 0.02, loose: true, gloss: 0.25 })
  })
}

// ---------------------------------------------------------------------- the stalls

const roofY = (x) => WALL - 0.04 + RISE * (1 - Math.abs(x) / RUN) // under the roof

function stall(m, s, i) {
  const trim = trims[i % trims.length]
  walls(m, i)
  roof(m, trim, i)
  door(m, s, trim, i)
  shopWindow(m, s, trim)
  sign(m, s, trim, i)
  decor[s.decoration]?.(m, trim)
}

function walls(m, i) {
  const o = { c: C.wood, vary: 0.12, r: 0.004, seg: 1, gloss: 0.15 }
  // the front: boards, with an opening for the door and one for the window
  const d0 = DOOR.x - DOOR.w / 2, d1 = DOOR.x + DOOR.w / 2, w0 = WIN.x - WIN.w / 2, w1 = WIN.x + WIN.w / 2
  const edges = [-0.49, (d0 - 0.49) / 2, d0, d0 + DOOR.w / 3, d1 - DOOR.w / 3, d1, (d1 + w0) / 2, w0, w0 + WIN.w / 4, w0 + WIN.w / 2, w1 - WIN.w / 4, w1, (w1 + 0.49) / 2, 0.49]
  for (let k = 0; k + 1 < edges.length; k++) {
    const [a, b] = [edges[k] + 0.002, edges[k + 1] - 0.002]
    const mid = (a + b) / 2
    const pieces = mid > d0 && mid < d1 ? [[DOOR.h, null]] : mid > w0 && mid < w1 ? [[0, WIN.y], [WIN.y + WIN.h, null]] : [[0, null]]
    for (const [y0, y1] of pieces) {
      const top = y1 == null ? [[b, roofY(b)], ...(a < 0 && b > 0 ? [[0, roofY(0)]] : []), [a, roofY(a)]] : [[b, y1], [a, y1]]
      m.extrude([[a, y0], [b, y0], ...top], 0.026, { ...o, at: [0, 0, -0.026], grid: 0.3 })
    }
  }
  m.twice(() => {
    m.box(0.044, WALL - 0.02, 0.044, { at: [0.48, 0, -0.012], c: C.woodDark, r: 0.008, seg: 1 })
    for (let k = 0; k < 7; k++) m.box(0.024, WALL, DEPTH / 7 - 0.005, { ...o, at: [0.487, 0, -0.03 - ((k + 0.5) * DEPTH) / 7], hide: 'bottom top' })
  })
  m.box(1.0, 0.032, 0.016, { at: [0, WALL - 0.065, 0.006], c: C.woodDark, r: 0.005, seg: 1, hide: 'back' })
  // (what is behind the openings, until you go in)
  m.plane(0.92, 0.6, { at: [0, 0, -0.1], c: '#c98a4a', glow: 0.5 })
}

// Each slope has its own directions: x runs down it from the ridge, y stands on it.
const slope = (m, side, fn) => m.at([0, WALL - 0.04 + RISE, 0], { rz: -side * SLOPE, s: [side, 1, 1] }, fn)

function roof(m, trim, i) {
  const [back, front] = [-DEPTH - 0.03, 0.1]
  for (const side of [-1, 1]) {
    slope(m, side, () => {
      m.box(LONG, 0.022, front - back, { at: [LONG / 2, -0.011, (front + back) / 2], c: C.woodDark, r: 0.006, seg: 1, grid: 0.2 })
      // shingles, row over row
      for (let k = 0; k < 6; k++) m.box(LONG / 6 + 0.022, 0.016, front - back + 0.012, { at: [((k + 0.5) * LONG) / 6 + 0.008, 0.006, (front + back) / 2], rz: -0.07, c: C.roof, vary: 0.13, r: 0.004, seg: 1, grid: 0.22, hide: 'bottom' })
      // gingerbread
      m.box(LONG - 0.03, 0.044, 0.018, { at: [LONG / 2, -0.066, 0.024], c: trim, r: 0.007, seg: 1, grid: 0.2 })
      for (let k = 0; k < 9; k++) m.extrude(circle(0.033, 10), 0.014, { at: [0.055 + k * 0.0705, -0.064, 0.018], c: trim, r: 0.005, seg: 1 })
    })
    // what lies on it
    m.part(`snow-${i}-${side < 0 ? 'left' : 'right'}`, [0, WALL - 0.04 + RISE, 0], { rz: -side * SLOPE, cast: false }, () =>
      m.at([0, 0.012, 0], { s: [side, 1, 1] }, () => {
        const o = { c: C.snow, flat: true, chip: 0.02, loose: true, gloss: 0.25 }
        const [r, e] = [i * 2 + (side + 1) / 2, 0.026]
        const thick = (u, v) => 0.05 + 0.011 * Math.sin(u * 6 + r * 2) + 0.008 * Math.sin(v * 9 + u * 4 + r)
        // over the top, rolling off the eaves
        m.skin(9, 7, (u, v) => {
          const x = lerp(-0.036, LONG + e, u), t = thick(u, v)
          const round = Math.sqrt(Math.max(0, 1 - smooth(0.86, 1, u) ** 2))
          return [x, t * round - 0.012 * (1 - round), lerp(front + 0.022, back, v)]
        }, { ...o })
        // its front edge, hanging over in waves
        const low = (u) => -0.02 - 0.024 * Math.abs(Math.sin(u * 15 + r)) * (0.55 + 0.45 * Math.sin(u * 7 + r * 3))
        m.skin(22, 3, (u, v) => {
          const x = lerp(-0.03, LONG + e * 0.6, u)
          return [x, lerp(low(u), thick(u, 0) * Math.sqrt(Math.max(0, 1 - smooth(0.9, 1, u) ** 2)), v), front + 0.022 + 0.014 * Math.sin(Math.PI * Math.min(1, v + 0.12))]
        }, o)
        // icicles, straight down
        for (let k = 0; k < 10; k++) {
          const u = (k + 0.35 + 0.4 * Math.abs(Math.sin(k * 5 + r))) / 10
          const l = 0.028 + 0.034 * Math.abs(Math.sin(k * 2.3 + r * 1.7))
          m.at([u * LONG, low(u) + 0.008, front + 0.026], { rz: SLOPE + Math.PI }, () => m.cyl(0.0085, 0.0008, l, { c: '#d5e6ff', sides: 5, r: 0, flat: true, gloss: 0.8, glow: 0.15 }))
        }
      }),
    )
  }
  // where the two meet
  m.box(0.05, 0.03, front - back, { at: [0, WALL - 0.04 + RISE - 0.012, (front + back) / 2], c: C.woodDark, r: 0.01, seg: 1 })
}

function door(m, s, trim, i) {
  const { x, w, h } = DOOR
  for (const e of [-1, 1]) m.box(0.032, h + 0.03, 0.03, { at: [x + e * (w / 2 + 0.008), 0, 0.004], c: trim, r: 0.007, seg: 1 })
  m.box(w + 0.09, 0.036, 0.034, { at: [x, h, 0.005], c: trim, r: 0.008, seg: 1 })
  m.part('door-' + i, [x - w / 2, 0, -0.016], {}, () => {
    for (let k = 0; k < 4; k++) m.box(w / 4 - 0.003, h - 0.006, 0.02, { at: [((k + 0.5) * w) / 4, 0.004, 0], c: '#8f5c3b', vary: 0.1, r: 0.004, seg: 1 })
    for (const y of [0.05, 0.22]) m.box(w - 0.03, 0.03, 0.012, { at: [w / 2, y, 0.014], c: C.woodDark, r: 0.004, seg: 1 })
    m.box(0.265, 0.028, 0.01, { mid: true, at: [w / 2, 0.15, 0.013], rz: 0.66, c: C.woodDark, r: 0.004, seg: 1 })
    m.at([w / 2, h * 0.79, 0.008], {}, () => {
      if (s.decoration !== 'wheel') m.extrude(circle(0.05, 14), 0.012, { c: C.woodDark, r: 0.004, seg: 1 })
      m.cut(circle(0.037, 14), { at: [0, 0, 0.0128], c: C.warm, glow: 1.2 })
    })
    m.ball(0.013, { at: [w - 0.032, 0.2, 0.022], c: C.gold, detail: 1, flat: true, gloss: 0.8 })
    if (s.decoration === 'wheel') m.at([w / 2, h * 0.66, 0.024], {}, () => wheel(m, 0.085))
  })
}

function shopWindow(m, s, trim) {
  const { x, y, w, h } = WIN
  m.at([x, y + h / 2, 0], {}, () => {
    m.plane(w, h, { mid: true, at: [0, 0, -0.07], c: (px, py) => mix('#fff0b0', '#ffb648', smooth(0, 0.2, Math.hypot(px, py - 0.02))), glow: 1.25, grid: 0.06 })
    m.box(w, 0.012, 0.07, { at: [0, -h / 2, -0.036], c: '#c98a4a', r: 0 })
    m.at([0, -h / 2 + 0.012, -0.036], {}, () => goods[s.interiorType]?.(m, trim))
    m.frame(w + 0.05, h + 0.05, 0.034, 0.036, { at: [0, 0, -0.012], c: trim, r: 0.008, seg: 1, grid: 0.12 })
    m.box(0.012, h, 0.012, { mid: true, at: [0, 0, 0.004], c: trim, r: 0.003, seg: 1 })
    m.box(w, 0.012, 0.012, { mid: true, at: [0, 0.015, 0.004], c: trim, r: 0.003, seg: 1 })
    m.box(w + 0.1, 0.026, 0.07, { at: [0, -h / 2 - 0.038, 0.022], c: trim, r: 0.008, seg: 1 })
    // light on the snow outside
    m.light({ at: [0, 0, 0.032], dir: [0, -0.42, 0.9], w: w * 0.9, h: h * 0.9, c: '#ffb650', power: 0.5, rays: 26, halo: 0.34, haloC: '#8a5413' })
  })
}

// What you can see in each window, standing on y = 0.
const goods = {
  jewelry(m) {
    m.box(0.26, 0.03, 0.05, { c: '#c8365f', r: 0.008, seg: 1 })
    m.at([-0.07, 0.066, 0], {}, () => ring(m, 0.026))
    m.ball([0.024, 0.04, 0.016], { at: [0.0, 0.066, -0.004], c: '#8a2f4d', flat: true, detail: 1 })
    m.extrude(star(4, 0.016, 0.6, 0), 0.008, { at: [0.0, 0.058, 0.012], c: '#8fe0ff', r: 0.003, seg: 1, gloss: 0.9 })
    for (const x of [0.065, 0.1]) m.ball([0.011, 0.017, 0.011], { at: [x, 0.05, 0], c: '#57d0c0', flat: true, detail: 0, gloss: 0.9 })
  },
  resin(m) {
    m.box(0.28, 0.012, 0.05, { at: [0, 0.03, 0], c: C.woodDark, r: 0.003, seg: 1 })
    ;['#48c2c0', '#ffd65a', '#f27ea9', '#8f7df0', '#6fd08c'].forEach((c, k) => m.ball([0.024, 0.02 + (k % 2) * 0.008, 0.018], { at: [-0.112 + k * 0.056, 0.064 + (k % 2) * 0.004, 0], c, flat: true, detail: 1, gloss: 0.9, glow: 0.12 }))
  },
  workshop(m) {
    for (const x of [-0.058, 0.058]) m.at([x, 0.06, 0], {}, () => ringOf(m, 0.04, 0.0055, C.ink))
    for (const [a, b] of [[[-0.058, 0.06], [-0.02, 0.118]], [[-0.02, 0.118], [0.035, 0.112]], [[0.058, 0.06], [0.03, 0.13]], [[0.0, 0.056], [0.035, 0.112]], [[0.0, 0.056], [-0.026, 0.126]], [[-0.058, 0.06], [0.0, 0.056]]]) m.tube([[...a, 0], [...b, 0]], 0.0048, { c: C.ink, sides: 5, n: 1 })
    m.box(0.034, 0.009, 0.014, { at: [-0.028, 0.126, 0], c: C.ink, r: 0.003, seg: 1 })
    // a mug of something hot on the sill
    m.at([0.115, -0.012, 0.066], {}, () => {
      m.cyl(0.02, 0.022, 0.044, { c: C.red, sides: 12, r: 0.004, seg: 1, flat: true, gloss: 0.5 })
      m.at([0.025, 0.022, 0], {}, () => ringOf(m, 0.012, 0.0036, C.red))
      for (const [x, y] of [[-0.009, 0.014], [0.006, 0.028], [0.01, 0.01], [-0.012, 0.032]]) m.ball(0.0035, { at: [x, y, 0.0185], c: '#ffffff', detail: 0 })
    })
  },
  classroom(m) {
    for (const [x, y] of [[-0.085, 0.115], [0.0, 0.122], [0.085, 0.115], [-0.085, 0.045], [0.0, 0.04], [0.085, 0.045]]) {
      m.box(0.066, 0.052, 0.005, { mid: true, at: [x, y, -0.012], rz: x * 0.5, c: '#ffffff', r: 0.002, seg: 1 })
      for (let k = 0; k < 3; k++) m.box(0.044 - k * 0.008, 0.005, 0.002, { mid: true, at: [x - k * 0.003, y + 0.012 - k * 0.012, -0.0085], c: ['#3fb56c', '#b9bfd8', '#b9bfd8'][k], r: 0, hide: 'back' })
    }
  },
}

function ringOf(m, R, r, c, n2 = 14) {
  m.tube(circle(R, n2).map(([x, y]) => [x, y, 0]), r, { c, sides: 5, n: n2, closed: true, gloss: 0.5 })
}
function ring(m, R) {
  ringOf(m, R, R * 0.17, C.gold)
  m.facets([[-0.5, 0.3, 0], [0.5, 0.3, 0], [0, -0.45, 0], [-0.28, 0.6, 0], [0.28, 0.6, 0], [0, 0.2, 0.35]].map(([x, y, z]) => [x * R, (y + 1.5) * R, z * R]), [[2, 1, 5], [1, 4, 5], [4, 3, 5], [3, 0, 5], [0, 2, 5]], { c: '#8fe0ff', gloss: 0.9, glow: 0.2 })
}
// a bicycle wheel
function wheel(m, R) {
  ringOf(m, R, R * 0.11, '#39405f', 20)
  ringOf(m, R * 0.86, R * 0.045, '#eef1ff', 20)
  for (let k = 0; k < 6; k++) m.box(R * 1.74, R * 0.035, R * 0.035, { mid: true, rz: (k * Math.PI) / 6, c: '#eef1ff', r: 0 })
  m.at([0, 0, -0.004], { rx: Math.PI / 2 }, () => m.cyl(R * 0.16, R * 0.16, R * 0.16, { c: C.gold, sides: 8, r: 0.003, seg: 1, flat: true }))
  m.at([0, -R * 1.02, 0.012], { s: 0.5 }, () => bow(m))
}

// her lettering on a board, and a little thing beside it
function sign(m, s, trim, i) {
  const [w, h] = [0.62, 0.165]
  m.at([0, WALL + 0.02, 0.016], { rz: [0.02, -0.012, 0.01, -0.016][i % 4] }, () => {
    m.box(w, h, 0.03, { mid: true, c: trim, r: 0.01, seg: 2, grid: 0.12 })
    const [a, b] = [w - 0.05, h - 0.05]
    const room = s.signDoodle ? 0.8 : 1
    m.card(a, b, 520, (g, p, q) => {
      g.fillStyle = C.paper
      g.fillRect(0, 0, p, q)
      write(g, s.stallSign, p * room * 0.5 + p * 0.01, q * 0.5, q * 0.74, C.ink, p * (room - 0.06))
    }, { at: [0, 0, 0.0155], c: C.paper, glow: 0.1 })
    m.at([a / 2 - 0.058, -0.003, 0.018], {}, () => doodle[s.signDoodle]?.(m))
  })
}
const doodle = {
  ring: (m) => m.at([0, -0.014, 0.006], {}, () => ring(m, 0.026)),
  drop: (m) => m.extrude([[0, 0.048], ...circle(0.028, 9, Math.PI * 0.86, Math.PI * 2.14).map(([x, y]) => [x, y - 0.014])], 0.014, { c: '#2fb3ae', r: 0.006, seg: 1, gloss: 0.8 }),
  wheel(m) {
    ringOf(m, 0.036, 0.0045, '#39405f', 16)
    for (let k = 0; k < 4; k++) m.box(0.07, 0.003, 0.003, { mid: true, rz: (k * Math.PI) / 4, c: '#39405f', r: 0 })
  },
  star: (m) => m.extrude(star(5, 0.043, 0.5, 0.1), 0.014, { c: '#c9e04b', r: 0.006, seg: 1, gloss: 0.4 }),
}

// ------------------------------------------------------------------ what hangs there

const hang = (m, x, top, y, z = 0.03) => m.box(0.004, top - y, 0.004, { at: [x, y, z], c: '#f3ead8', r: 0 })
const decor = {
  bunting(m, trim) {
    const y = (x) => 0.478 - 0.03 * (1 - (x / 0.46) ** 2)
    m.tube(Array.from({ length: 9 }, (_, k) => lerp(-0.46, 0.46, k / 8)).map((x) => [x, y(x), 0.034]), 0.0045, { c: '#fff3dd', sides: 5, n: 14 })
    for (let k = 0; k < 9; k++) {
      const x = lerp(-0.41, 0.41, k / 8)
      m.at([x, y(x), 0.034], { rz: x * 0.13 }, () => m.extrude([[-0.044, 0.002], [0.001, -0.094], [0.044, 0.002]].reverse().reverse(), 0.008, { c: k % 2 ? shade(trim, 0.62) : trim, r: 0.003, seg: 1 }))
    }
  },
  ornaments(m) {
    const list = [[-0.36, 0.4, '#3fc3c4', 0], [-0.2, 0.37, '#f58fb4', 1], [-0.04, 0.43, '#ffbd45', 0], [0.12, 0.375, '#8d7bf2', 1], [0.28, 0.4, '#6fd08c', 0], [0.4, 0.44, '#ff8f6b', 1]]
    for (const [x, y, c, kind] of list) {
      hang(m, x, 0.51, y + 0.02)
      if (kind) m.lathe([[0, -0.036], [0.02, -0.018], [0.032, 0.003], [0.018, 0.02], [0, 0.026]], { at: [x, y, 0.032], c, sides: 8, flat: true, gloss: 0.9, glow: 0.1 })
      else m.ball([0.034, 0.028, 0.03], { at: [x, y, 0.032], c, flat: true, detail: 1, gloss: 0.9, glow: 0.1 })
      m.cyl(0.009, 0.007, 0.012, { at: [x, y + 0.021, 0.032], c: C.gold, sides: 6, r: 0 })
    }
  },
  lanterns(m) {
    for (const [x, y, c] of [[-0.33, 0.385, '#f0473c'], [0.03, 0.395, '#37b271'], [0.36, 0.38, '#f0473c']]) {
      hang(m, x, 0.51, y + 0.06, 0.05)
      m.at([x, y, 0.052], {}, () => {
        m.lathe([[0.03, -0.054], [0.062, -0.034], [0.078, 0], [0.062, 0.034], [0.03, 0.054]], { c, sides: 12, flat: true, chip: 0.04, glow: 0.42 })
        for (const e of [-1, 1]) m.cyl(0.032, 0.032, 0.013, { at: [0, e * 0.058 - 0.006, 0], c: C.gold, sides: 10, r: 0.003, seg: 1, gloss: 0.6 })
        m.cyl(0.009, 0.013, 0.05, { at: [0, -0.112, 0], c: '#ffd873', sides: 6, r: 0, flat: true })
      })
      m.light({ at: [x, y - 0.02, 0.15], r: 0.04, c: mix(c, '#ffb060', 0.4), power: 0.012, rays: 8, halo: 0.17, haloC: mix(c, '#000000', 0.45) })
    }
  },
}

// --------------------------------------------------------------------- the far end

// It stands behind the stalls, in the gap between their roofs.
function tree(m) {
  const baubles = ['#f0473c', '#ffcf4a', '#8fa8f8', '#f58fb4', '#ffffff', '#62d3c4']
  m.at([0, 0, -1.08], {}, () => {
    m.cyl(0.045, 0.04, 0.3, { c: C.woodDark, sides: 7, r: 0, flat: true })
    m.cyl(0.062, 0.058, 0.5, { at: [0, 0.26, 0], c: shade(C.green, 0.75), sides: 8, r: 0, flat: true })
    const tiers = [[0.72, 0.27, 0.42], [0.92, 0.215, 0.36], [1.11, 0.155, 0.31]]
    tiers.forEach(([y, r, h], k) => {
      const sides = 12
      // a skirt with points, and a little snow
      m.skin(sides * 2, 3, (u, v) => {
        const a = -u * Math.PI * 2 + k * 0.4
        const tip = Math.round(u * sides * 2) % 2 ? 0.86 : 1
        const q = r * (1 - v) ** 0.9 * lerp(tip, 1, v)
        return [Math.cos(a) * q, y + v * h + (tip < 1 ? 0.028 : 0) * (1 - v), Math.sin(a) * q]
      }, { c: (x, yy) => mix('#2b8a58', '#46b577', clamp((yy - y) / h + 0.12)), flat: true, chip: 0.07, loose: true })
      m.lathe([[0, 0.03], [r * 0.88, 0.02]], { at: [0, y, 0], c: '#1d5f3d', sides })
      for (let j = 0; j < 7 - k; j++) {
        const a = (j / (7 - k)) * Math.PI * 1.15 - 0.23 + k * 0.28, v = 0.16 + 0.3 * ((j * 3 + k) % 3) * 0.5
        const q = r * (1 - v) ** 0.9 + 0.006
        m.ball(0.021, { at: [Math.cos(a) * q, y + v * h, Math.sin(a) * q], c: baubles[(j * 2 + k) % 6], flat: true, detail: 1, gloss: 0.9, glow: 0.15 })
      }
      // tinsel
      m.tube(Array.from({ length: 9 }, (_, j) => {
        const u = j / 8, a = u * Math.PI * 1.1 - 0.16, v = 0.12 + 0.2 * u
        const q = r * (1 - v) ** 0.9 + 0.008
        return [Math.cos(a) * q, y + v * h - 0.014 * Math.sin(u * Math.PI * 4) ** 2, Math.sin(a) * q]
      }), 0.0055, { c: '#ffe08a', sides: 5, n: 24, glow: 0.35 })
    })
    m.at([0, 1.47, 0], {}, () => {
      m.extrude(star(5, 0.088, 0.5, 0.08), 0.03, { at: [0, 0, -0.005], c: '#ffd650', r: 0.013, seg: 1, glow: 1.15, back: true })
      m.light({ at: [0, 0, 0.1], r: 0.05, c: '#ffd88a', power: 0.05, rays: 14, halo: 0.36, haloC: '#8a6420' })
    })
  })
}

const LANTERN = 0.8
function lamp(m) {
  const o = { c: '#2c3152', flat: true, gloss: 0.5 }
  m.lathe([[0, 0], [0.05, 0], [0.046, 0.03], [0.026, 0.05], [0.022, 0.1], [0.013, 0.13], [0.012, 0.5], [0.019, 0.52], [0.012, 0.54], [0.012, 0.74], [0.03, 0.765], [0.04, 0.78], [0, 0.78]], { ...o, sides: 8 })
  const y = LANTERN
  m.at([0, y - 0.02, 0], { ry: Math.PI / 4 }, () => {
    m.cyl(0.04, 0.058, 0.12, { c: '#ffe6a0', sides: 4, r: 0, glow: 1.7, flat: true })
    for (let k = 0; k < 4; k++) m.at([0, 0, 0], { ry: (k * Math.PI) / 2 }, () => m.tube([[0.041, 0, 0], [0.06, 0.122, 0]], 0.0065, { ...o, sides: 4, n: 1 }))
    m.lathe([[0.072, 0.118], [0.074, 0.13], [0.03, 0.172], [0, 0.178]], { ...o, sides: 4 })
    m.lathe([[0, 0.17], [0.012, 0.176], [0.009, 0.2], [0, 0.206]], { ...o, sides: 6 })
  })
  m.light({ at: [0, y + 0.04, 0.085], r: 0.045, c: '#ffcf7a', power: 0.075, rays: 18, halo: 0.42, haloC: '#8d6222' })
}

// a sled, stood on its end against the lamp post
function sled(m) {
  for (const x of [-0.045, 0.045]) m.tube([[x, 0.0, 0], [x, 0.2, 0], [x, 0.255, 0.012], [x, 0.275, 0.045]], 0.008, { c: C.red, sides: 6, n: 10, gloss: 0.5 })
  for (let k = 0; k < 4; k++) m.box(0.12, 0.03, 0.01, { at: [0, 0.03 + k * 0.05, 0.012], c: '#e7b27a', vary: 0.05, r: 0.003, seg: 1 })
}

function robin(m) {
  const o = { flat: true, detail: 2, chip: 0.04 }
  m.ball([0.42, 0.4, 0.5], { ...o, at: [0, 0.42, 0], c: (x, y, z) => (z + y * 0.5 > 0.2 ? '#f2643a' : '#a87652') })
  m.ball(0.3, { ...o, at: [0, 0.86, 0.16], c: (x, y, z) => (z - y * 0.8 > 0.14 ? '#f2643a' : '#a87652') })
  m.twice(() => m.ball(0.045, { at: [0.15, 0.94, 0.39], c: '#22223a', detail: 1, gloss: 0.9 }))
  m.at([0, 0.85, 0.43], { rx: Math.PI / 2 }, () => m.cyl(0.07, 0.005, 0.16, { c: '#ffc14a', sides: 5, r: 0, flat: true }))
  m.box(0.2, 0.06, 0.4, { at: [0, 0.46, -0.6], rx: 0.45, c: '#8c5f40', r: 0.02, seg: 1 })
  m.twice(() => m.box(0.05, 0.12, 0.05, { at: [0.12, -0.04, 0.05], c: '#ffc14a', r: 0 }))
}

// ---------------------------------------------------------------------- the lights

// Along the stalls' peaks and the lamps: where the wire goes, and where it sags to.
const peaks = stalls.map((_, i) => [stallX(i), PEAK + 0.1, FRONT + 0.15])
const anchors = [[-IW / 2 + 0.02, PEAK + 0.28, -0.32]]
peaks.forEach((p, i) => {
  anchors.push(p)
  const gap = (stallX(i) + spacing / 2)
  if (i + 1 < n && Math.abs(gap) > 0.2) anchors.push([gap, 1.0, -0.27])
})
anchors.push([IW / 2 - 0.02, PEAK + 0.28, -0.32])
const wire = anchors.slice(1).map((b, k) => {
  const a = anchors[k]
  const sag = 0.05 + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 0.08
  return (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(Math.PI * t) * sag, lerp(a[2], b[2], t)]
})

function strings(m) {
  let k = 0
  wire.forEach((at, s) => {
    m.tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.0055, { c: C.wire, sides: 4, n: 12 })
    const [a, b] = [at(0), at(1)]
    const count = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.12))
    for (let i = 0; i < count; i++) {
      const [x, y, z] = at((i + 0.5) / count)
      const c = k++ % 2 ? '#ffb347' : '#ffdb66'
      m.at([x, y - 0.008, z + 0.004], { rz: k % 2 ? 0.25 : -0.25 }, () => {
        m.cyl(0.0085, 0.0085, 0.018, { at: [0, -0.016, 0], c: C.wire, sides: 6, r: 0 })
        m.lathe([[0, -0.066], [0.012, -0.052], [0.0185, -0.036], [0.013, -0.02], [0, -0.016]], { c, sides: 7, flat: true, glow: 2.3, group: 2 })
      })
      m.light({ at: [x, y - 0.05, z + 0.03], r: 0.02, c: '#ffc060', power: 0.0042, rays: 5, halo: 0.12, group: 2, haloC: '#a86a1c' })
    }
  })
  // the note in the middle
  const [x, y, z] = wire[Math.floor(wire.length / 2)](0.5)
  const [w, h] = [0.56, 0.135]
  m.at([x, y - 0.062 - h / 2, z + 0.05], { rz: -0.015 }, () => {
    for (const s of [-1, 1]) m.box(0.005, 0.08, 0.005, { at: [s * w * 0.4, h / 2 - 0.012, 0], c: C.wire, r: 0 })
    m.extrude(rect(w, h, 0.012, 2), 0.012, { at: [0, 0, -0.006], c: C.paper, r: 0.004, seg: 1, back: true })
    m.card(w - 0.02, h - 0.02, 400, (g, a, b) => {
      g.fillStyle = C.paper
      g.fillRect(0, 0, a, b)
      write(g, words.inside, a / 2, b * 0.5, b * 0.6, C.ink, a * 0.92)
    }, { at: [0, 0, 0.0065], c: C.paper, glow: 0.12 })
  })
}

// fir branches along the top, with berries and bows
function garland(m) {
  const bows = [-0.375, -0.125, 0.125, 0.375].map((k) => k * IW)
  const y = (x) => IH - 0.1 + 0.04 * Math.cos((x / IW) * Math.PI * 8)
  const greens = ['#2b8a58', '#3aa56b', '#1f6f46']
  const N = 170
  for (let i = 0; i < N; i++) {
    const x = lerp(-IW / 2 + 0.02, IW / 2 - 0.02, (i + 0.5) / N)
    for (let k = 0; k < 4; k++) {
      const a = m.rand() * Math.PI * 2, out = 0.25 + 0.5 * m.rand()
      const d = unit([(i + k) % 2 ? 0.62 : -0.62, Math.sin(a), Math.cos(a) * 0.7 + 0.2])
      const l = 0.086 + 0.05 * m.rand(), base = 0.021
      const p = [x, y(x) + (m.rand() - 0.5) * 0.03, -0.045 + (m.rand() - 0.5) * 0.02]
      const side = unit([-d[1], d[0], 0]), up = unit([d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]])
      const on = (q) => [0, 1, 2].map((e) => p[e] + (side[e] * Math.cos(q) + up[e] * Math.sin(q)) * base)
      const tip = p.map((v, e) => v + d[e] * l * (0.8 + out * 0.3))
      const pts = [on(0), on(2.1), on(4.2), tip]
      m.facets(pts, [[0, 1, 3], [1, 2, 3], [2, 0, 3]], { c: greens[(i + k) % 3], vary: 0.08 })
    }
    if (i % 4 === 1) m.ball(0.0165, { at: [x, y(x) + (m.rand() - 0.5) * 0.11, 0.03], c: '#f0473c', detail: 1, flat: true, gloss: 0.8 })
  }
  for (const x of bows) m.at([x, y(x) - 0.02, 0.05], { s: 1.12 }, () => bow(m))
}
function bow(m) {
  const o = { c: C.red, gloss: 0.4 }
  m.twice(() => {
    m.facets([[0, 0, 0.012], [0.075, 0.042, 0.0], [0.085, 0.0, 0.026], [0.075, -0.036, 0.0]], [[0, 2, 1], [0, 3, 2]], o)
    m.facets([[0, 0, 0.0], [0.016, -0.015, 0.01], [0.062, -0.13, 0.0], [0.04, -0.118, 0.008], [0.022, -0.132, 0.0]], [[0, 4, 3], [0, 3, 1], [1, 3, 2]], { ...o, c: shade(C.red, 0.85) })
  })
  m.ball([0.017, 0.019, 0.014], { at: [0, 0, 0.016], c: C.red, detail: 1, flat: true, gloss: 0.4 })
}

// ------------------------------------------------------------------------ it moves
// As on the paper shelf, to the second: the lying snow melts and the lights go
// out. Then it starts to snow, the snow piles up again, and the lights come on.
const LOOP = 11
const MELT = 1.8, DARK = [1.3, 1.9], BARE = 2.8, SETTLE = [3.6, 6.8], LIGHTS = [6.8, 8.8]

export function play({ parts, group, material }) {
  const falling = snowfall(group, { w: W, h: H - 0.04, d: D })
  const lying = Object.entries(parts).filter(([k]) => k.startsWith('snow-')).map(([, mesh]) => ({ mesh, s: mesh.scale.y }))
  const { uBulbs } = material.uniforms
  return (time) => {
    const t = time % LOOP
    const cover = t < MELT ? 1 - smooth(0, MELT, t) : smooth(...SETTLE, t)
    for (const { mesh, s } of lying) {
      mesh.visible = cover > 0.012
      mesh.scale.y = s * Math.max(0.03, cover)
    }
    falling.value = t < BARE ? 1 - smooth(0, 1.4, t) : smooth(BARE, BARE + 3, t)
    const on = t < LIGHTS[0] ? 1 - smooth(...DARK, t) : clamp((t - LIGHTS[0]) / (LIGHTS[1] - LIGHTS[0]))
    uBulbs.value.x = t < DARK[0] || t > LIGHTS[1] + 0.3 ? 99 : lerp(-W / 2 - 0.05, W / 2 + 0.05, on)
  }
}
