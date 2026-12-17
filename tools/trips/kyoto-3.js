// Kyoto, the third photo: by the pond at the Golden Pavilion.
import { girl } from '../../src/poly/girl.js'
import { lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'
import { on } from './place.js'
import { roof } from './roof.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.9, z: 3.45, lx: 0, ly: 0.72, fov: 26, day: 1.1, sun: 1.7 }
export const sky = ['#cfe0ee', '#f6f9fb']
const at = on(camera)
const POND = -0.3, FAR = -6.6

export function build(m) {
  const rand = mulberry(63)
  water(m)
  shore(m, rand)
  pavilion(m)
  woods(m, rand)
  maple(m, rand)
  rail(m)
  m.light({ at: [-1, 2, 3.4], dir: [0.3, -0.35, -1], w: 1.6, h: 1, c: '#fff5e6', power: 2.6, rays: 50 })
  m.at([0.16, -0.12, 0.12], { ry: -0.12, s: 1.15 }, () => girl(m, { wear: 'garden', dress: '#fdf6f2', arms: 'rail-left', glasses: false, hair: '#2a1e1b', tips: '#553a2e', head: { ry: -0.88, rx: 0.02, rz: 0.02 } }))
}

// The pond is still: the gold, the trees and the sky lie in it, upside down.
const PAV = 0.77
function water(m) {
  const c = (x, y, z) => {
    const d = (FAR - z) / (FAR + 0.7) // 0 at the far side, 1 near us
    const t = 1 - Math.max(0, Math.min(1, 1 - Math.abs(d)))
    const ripple = 0.5 + 0.5 * Math.sin(z * 24 + Math.sin(x * 1.7) * 2)
    const gx = x / at(0.5 + (PAV - 0.5), 0.6, z)[0]
    const gold = smooth(0.34, 0.2, Math.abs(gx - 1)) * (smooth(0.16, 0.22, t) * smooth(0.42, 0.36, t) + smooth(0.45, 0.5, t) * smooth(0.64, 0.58, t) * 0.8)
    const trees = smooth(0.62, 0.3, t + 0.09 * Math.sin(x * 2.3 + 1) + 0.05 * Math.sin(x * 5.1))
    let q = mix('#c4d4c0', '#7c9b52', trees)
    q = mix(q, '#5f7f45', 0.5 * smooth(0.12, 0, t))
    q = mix(q, '#f2c24b', gold * (0.6 + 0.4 * ripple))
    return mix(q, '#e2ebdc', 0.2 * ripple * smooth(0.1, 0.8, t))
  }
  m.skin(90, 150, (u, v) => { const z = lerp(-0.55, FAR - 0.4, v); return [(u - 0.5) * 9, POND, z] }, { c, gloss: 0.5 })
  m.box(9, 0.2, 2.6, { at: [0, POND - 0.12, 0.72], c: '#9c8d68', r: 0.01 })
  m.box(9, 0.21, 0.3, { at: [0, POND - 0.12, -0.5], c: '#8aa34e', r: 0.05 })
}

const rock = (m, rand, x, y, z, s) => m.ball([s * (0.9 + rand() * 0.5), s * 0.7, s * 0.7], { at: [x, y, z], ry: rand() * 3, c: ['#a9a49b', '#8f8b84', '#bdb7ab'][Math.floor(rand() * 3)], detail: 1, flat: true, chip: 0.16 })
// a clipped pine: cushions of needles, one above another
function pine(m, rand, x, y, z, s) {
  m.tube([[x, y, z], [x + 0.05 * s, y + 0.35 * s, z], [x - 0.03 * s, y + 0.75 * s, z], [x + 0.02 * s, y + 1.05 * s, z]], (t) => 0.05 * s * (1 - t * 0.5), { c: '#6d5140', sides: 7, n: 8, flat: true })
  const pads = [[-0.34, 0.5, 0.3], [0.34, 0.56, 0.32], [-0.05, 0.66, 0.36], [-0.27, 0.82, 0.28], [0.26, 0.88, 0.28], [0, 1.04, 0.3], [0.02, 1.22, 0.2]]
  pads.forEach(([a, b, r], i) => {
    const c = ['#79b53f', '#8cc84c', '#6aa539'][i % 3]
    for (let k = 0; k < 5; k++) m.ball([r * s * 0.62, r * s * 0.34, r * s * 0.5], { at: [x + (a + (rand() - 0.5) * r * 1.2) * s, y + (b + (rand() - 0.5) * 0.06) * s, z + 0.1 * s * (rand() - 0.3)], c, detail: 2, flat: true, chip: 0.16 })
  })
}
function shore(m, rand) {
  m.box(14, 0.16, 4, { at: [0, POND - 0.04, FAR - 2], c: '#c9b58c', r: 0.03 })
  m.box(14, 0.2, 4, { at: [0, POND - 0.04, FAR - 2.5], c: '#8fae55', r: 0.05 })
  for (let i = 0; i < 46; i++) rock(m, rand, -3.8 + i * 0.165 + rand() * 0.1, POND + 0.05, FAR + 0.05 + rand() * 0.25, 0.09 + rand() * 0.11)
  for (const [px, z, s] of [[0.1, -7.6, 1.15], [0.31, -7.3, 1.35], [0.53, -7.5, 1.15], [0.44, -7.0, 0.7], [0.2, -7.0, 0.7], [0.63, -6.95, 0.62], [0.95, -6.9, 0.85], [0.0, -7.1, 0.9], [0.73, -6.85, 0.42], [0.83, -6.85, 0.5]]) pine(m, rand, at(px, 0.5, z)[0], POND + 0.1, z, s)
  for (let i = 0; i < 26; i++) { const x = -3.6 + rand() * 7.2; m.ball([0.2 + rand() * 0.12, 0.13, 0.16], { at: [x, POND + 0.18, -6.95 - rand() * 0.3], c: ['#7fb04a', '#95c45a', '#68993f'][i % 3], detail: 1, flat: true, chip: 0.12 }) }
}

const [GOLD, DEEP, DARK] = ['#f6c544', '#dba02d', '#54382d']
function pavilion(m) {
  const z = -9.2, [x, , , k] = at(PAV, 0.5, z), base = POND + 0.1
  const y = (py) => at(0.5, py, z)[1]
  const shingle = { tile: '#7a6459', rib: '#756055', edge: GOLD, under: '#f3d074', tip: '#6a564c' }
  const W = 0.235 * k
  m.at([x, 0, z], { ry: -0.42 }, () => {
    const a = y(0.53), b = y(0.4), c = y(0.365), d = y(0.275), e = y(0.15)
    // the ground floor: dark posts, white walls between
    m.box(W * 0.95, a - base, W * 0.95, { at: [0, base, 0], c: '#f3ece0', r: 0.01 })
    const wall = (w, fn) => { for (let q = 0; q < 4; q++) m.at([0, 0, 0], { ry: (q * Math.PI) / 2 }, () => fn(w / 2)) }
    wall(W * 0.95, (h) => {
      for (let i = 0; i < 7; i++) m.box(0.05, a - base, 0.06, { at: [(i / 6 - 0.5) * W * 0.95, base, h], c: DARK, r: 0.004 })
      m.box(W * 0.95, (a - base) * 0.55, 0.02, { at: [0, base, h], c: '#3c2a25', r: 0 })
      m.box(W * 1.12, 0.06, 0.2, { at: [0, a - 0.06, h + 0.04], c: DARK, r: 0.006 })
    })
    const floor = (w, y0, y1, arched) => {
      m.box(w, y1 - y0, w, { at: [0, y0, 0], c: GOLD, r: 0.006, gloss: 0.75 })
      wall(w, (h) => {
        m.box(w + 0.34, 0.04, 0.2, { at: [0, y0 - 0.01, h + 0.08], c: GOLD, r: 0.005, gloss: 0.7 })
        for (const t of [0.1, 0.17]) m.box(w + 0.36, 0.018, 0.02, { at: [0, y0 + t, h + 0.16], c: GOLD, r: 0.003, gloss: 0.7 })
        for (let i = 0; i < 9; i++) m.box(0.022, 0.2, 0.022, { at: [(i / 8 - 0.5) * (w + 0.32), y0, h + 0.16], c: GOLD, r: 0.003, gloss: 0.7 })
        for (let i = 0; i < 5; i++) m.box(0.035, y1 - y0, 0.03, { at: [(i / 4 - 0.5) * (w - 0.03), y0, h], c: DEEP, r: 0.003, gloss: 0.7 })
        for (const s of [-1, 1]) {
          const p = [s * w * 0.25, y0 + 0.1, h + 0.006]
          if (arched) { m.box(0.16, 0.13, 0.016, { at: p, c: '#b5802a', r: 0.003 }); m.cyl(0.08, 0.08, 0.016, { at: [p[0], p[1] + 0.13, p[2] - 0.008], rx: Math.PI / 2, c: '#b5802a', sides: 18, r: 0 }) }
          else m.box(w * 0.2, (y1 - y0) * 0.5, 0.016, { at: p, c: '#cf9a35', r: 0.003 })
        }
      })
    }
    floor(W * 0.9, a, b, false)
    m.at([0, b - 0.02, 0], {}, () => roof(m, W * 1.42, W * 0.74, c - b + 0.1, 0.12, shingle))
    floor(W * 0.6, c + 0.06, d, true)
    m.at([0, d - 0.02, 0], {}, () => roof(m, W * 1.06, 0.1, e - d, 0.13, shingle))
    // and the phoenix
    m.box(0.16, 0.07, 0.16, { at: [0, e - 0.03, 0], c: GOLD, r: 0.02, gloss: 0.8 })
    m.at([0, e + 0.03, 0], { s: 1.15, ry: 0.3 }, () => {
      const g = { c: '#ffd25a', gloss: 0.9 }
      m.tube([[0, 0, 0], [0, 0.1, 0]], 0.012, { ...g, sides: 6, n: 2 })
      m.ball([0.06, 0.035, 0.032], { at: [0, 0.12, 0], rz: 0.3, ...g, detail: 2 })
      m.tube([[0.04, 0.13, 0], [0.07, 0.18, 0], [0.085, 0.215, 0]], 0.013, { ...g, sides: 7, n: 5 })
      m.ball(0.02, { at: [0.092, 0.222, 0], ...g, detail: 1 })
      for (const q of [0.5, 0.9, 1.3]) m.tube([[-0.04, 0.12, 0], [-0.09 - 0.02 * q, 0.15 + 0.04 * q, 0], [-0.12, 0.17 + 0.07 * q, 0]], (t) => 0.013 * (1 - t * 0.6), { ...g, sides: 6, n: 5 })
      for (const s of [-1, 1]) m.ball([0.045, 0.055, 0.01], { at: [-0.005, 0.175, s * 0.03], rx: s * 0.5, ...g, detail: 1 })
    })
  })
  // the little fishing hut beside it
  const f = at(0.645, 0.6, -8.2)
  m.at([f[0], POND + 0.1, -8.2], { ry: -0.42 }, () => {
    for (const a of [-0.3, 0.3]) for (const b of [-0.2, 0.2]) m.box(0.04, 0.42, 0.04, { at: [a, 0, b], c: DARK, r: 0.004 })
    m.at([0, 0.4, 0], {}, () => roof(m, 0.86, 0.12, 0.2, 0.04, shingle))
  })
}

function woods(m, rand) {
  for (const [px, py, z, r, c] of [[0.12, 0.2, -26, 4, '#7fa08d'], [0.3, 0.155, -25, 4.4, '#6f9579'], [1.0, 0.12, -25, 5, '#6f9672']]) { const p = at(px, py, z); m.ball([r, r * 0.55, 1.4], { at: [p[0], p[1] - r * 0.55, z], c, detail: 3, flat: true, chip: 0.06 }) }
  for (let i = 0; i < 260; i++) {
    const row = i % 4, z = -11 - row * 1.5, px = rand() * 1.16 - 0.08
    const tops = [0.4, 0.33, 0.27, 0.235][row] + 0.02 * Math.sin(px * 14 + row * 2), p = at(px, tops + rand() * 0.14, z)
    const s = 0.34 + rand() * 0.26 + row * 0.06
    const c = ['#5f9444', '#78ad4c', '#4f843f', '#98a94a', '#b98a4a', '#6aa35a', '#86b552'][Math.floor(rand() * 7)]
    if (rand() > 0.78) m.lathe([[s * 0.8, -s], [s * 0.45, 0], [s * 0.6, 0], [s * 0.25, s * 0.9], [0, s * 1.5]], { at: p.slice(0, 3), c: '#4f8a52', sides: 8, flat: true, chip: 0.1 })
    else m.ball([s, s * 1.05, s * 0.8], { at: p.slice(0, 3), c, detail: 1, flat: true, chip: 0.13 })
  }
}

// maples: a bush of one at the left, and a branch of one at the top right
function maple(m, rand) {
  const leaf = (p, s, c) => m.at(p, { ry: (rand() - 0.5) * 1.6, rx: -0.3 + (rand() - 0.5), rz: rand() * 6 }, () => { for (const a of [-1.1, 0, 1.1]) m.ball([0.009 * s, 0.026 * s, 0.003], { at: [Math.sin(a) * 0.017 * s, Math.cos(a) * 0.017 * s, 0], rz: -a, c, detail: 0, flat: true }) })
  const X = at(0.08, 0.7, -0.75)[0]
  for (let i = 0; i < 44; i++) { const a = rand() * 6.28, r = rand() ** 0.5; m.ball(0.1 + rand() * 0.05, { at: [X + Math.cos(a) * r * 0.25, 0.22 + Math.sin(a) * r * 0.42, -0.85 + (rand() - 0.5) * 0.3], c: ['#4f8a44', '#5f9c4c', '#437a3c'][i % 3], detail: 1, flat: true, chip: 0.1 }) }
  for (let i = 0; i < 520; i++) { const a = rand() * 6.28, r = rand() ** 0.45; leaf([X + Math.cos(a) * r * 0.42 + 0.03, 0.24 + Math.sin(a) * r * 0.55, -0.64 + rand() * 0.14], 1.2 + rand() * 0.6, ['#6fb04f', '#86c45c', '#5a9a45', '#c9a24a', '#d9834a', '#7cbb56'][Math.floor(rand() * (r > 0.8 ? 6 : 3))]) }
  for (let i = 0; i < 190; i++) { const t = rand(), p = at(0.8 + t * 0.24, -0.02 + rand() * (0.06 + 0.17 * t), -0.5 - rand() * 0.3); leaf(p.slice(0, 3), 1.3 + rand() * 0.5, ['#79bb52', '#93cf63', '#62a348'][i % 3]) }
  m.tube([at(1.04, 0.1, -0.7), at(0.92, 0.06, -0.65), at(0.8, 0.05, -0.6)].map((p) => p.slice(0, 3)), (t) => 0.014 * (1 - t * 0.7), { c: '#6a4e3d', sides: 6, n: 10 })
}

// the bamboo rail, tied to its posts
function rail(m) {
  const y = 0.245, z = 0.03
  m.tube([[-2, y - 0.004, z - 0.02], [0, y, z], [2, y + 0.012, z - 0.02]], 0.042, { c: (x) => mix('#e9c98d', '#d3aa68', 0.5 + 0.5 * Math.sin(x * 11)), sides: 18, n: 30, gloss: 0.5 })
  for (const x of [-0.68, -0.4, 0.56, 0.75]) { m.tube([[x, y, z], [x + 0.012, y, z]], 0.0455, { c: '#b98d50', sides: 18, n: 1 }) }
  for (const x of [-0.6, 0.66]) { m.cyl(0.034, 0.034, 0.66, { at: [x, POND, z - 0.06], c: '#b99762', sides: 12 }); for (const q of [-0.012, 0, 0.012]) m.tube(Array.from({ length: 12 }, (_, i) => [x + q + 0.006 * Math.sin(i), y + Math.sin(i * 0.5236) * 0.047, z + Math.cos(i * 0.5236) * 0.047]), 0.005, { closed: true, n: 24, sides: 5, c: '#4a3830' }) }
}
