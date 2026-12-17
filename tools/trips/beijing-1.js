// Beijing, the first photo: leaning on the white railing, the big red gate behind.
import { girl } from '../../src/poly/girl.js'
import { lerp, smooth } from '../../src/poly/kit.js'

const C = { stone: '#eddabc', tile: '#f0995a', ridge: '#d9733c', red: '#c93a32', dark: '#5a2620', blue: '#2c62a8', teal: '#2f9180', gold: '#f3c860' }
export const atlas = 256

export function build(m) {
  // the square, with everybody else who was there
  m.box(12, 0.1, 5.2, { at: [0, -0.1, -4.4], c: '#c3bcb4', r: 0.01 })
  const coats = ['#d8483f', '#34477a', '#f4f1ea', '#5b93b4', '#eab83f', '#4a4a56', '#e796b0', '#78a86c']
  for (let i = 0; i < 44; i++) {
    const [x, z] = [-2.7 + ((i * 0.618) % 1) * 3.9, -2.9 - ((i * 0.381) % 1) * 1.9]
    m.at([x, 0, z], { ry: i, s: 0.8 + (i % 4) * 0.07 }, () => {
      m.cyl(0.032, 0.026, 0.12, { c: ['#2f3a5c', '#4a4a56', '#6b5a50'][i % 3], sides: 6 })
      m.cyl(0.047, 0.036, 0.13, { at: [0, 0.11, 0], c: coats[(i * 5) % 8], sides: 7, r: 0.01 })
      m.ball(0.038, { at: [0, 0.275, 0], c: '#e0b08e', detail: 1 })
      m.ball([0.042, 0.032, 0.042], { at: [0, 0.29, -0.008], c: '#2b201d', detail: 1 })
    })
  }
  m.at([-0.28, 0, -6.2], {}, () => gate(m))
  m.at([0, 0, -2], {}, () => bridge(m))
  // the moat between, and its far wall
  m.box(12, 0.05, 2, { at: [0, -0.42, -1], c: '#4c7a72', r: 0.005, gloss: 0.8 })
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) m.box(0.36, 0.125, 0.06, { at: [-2 + i * 0.37 + (j % 2) * 0.18, -0.4 + j * 0.13, -1.86], c: '#a59c92', r: 0.012, seg: 1, vary: 0.08 })
  m.at([0, -0.01, -1.82], { s: 0.8 }, () => railing(m, -3.3, 0.6, 0.78))
  // the railing she leans on
  m.at([0, -0.14, -0.1], {}, () => railing(m, -0.71, 0.71, 1.42, 1.36))
  m.at([-0.02, 0.0, 0.03], { ry: -0.05 }, () => girl(m, { wear: 'tang', dress: '#221b1b', arms: 'rail', glasses: false, head: { ry: -0.42, rx: -0.14, rz: 0.1 } }))
}

// A white stone post, with its carved bud.
function post(m, h, s = 1) {
  m.box(0.15 * s, h, 0.15 * s, { c: C.stone, r: 0.014 })
  m.box(0.18 * s, 0.03 * s, 0.18 * s, { at: [0, h, 0], c: '#f7e8cf', r: 0.008 })
  m.lathe([[0.05, 0], [0.06, 0.02], [0.05, 0.035], [0.078, 0.07], [0.086, 0.11], [0.074, 0.155], [0.036, 0.195], [0.0, 0.215]], { at: [0, h + 0.03 * s, 0], s, c: C.stone, sides: 10, flat: true, chip: 0.05, warp: (x, y, z) => { const k = 1 + 0.05 * Math.cos(Math.atan2(z, x) * 5 + y * 14); return [x * k, y, z * k] } })
}
// A run of railing: posts, a rounded top, panels with a carved opening.
function railing(m, x0, x1, gap, tall = 1) {
  const h = 0.42 * tall * 0.9
  for (let x = x0; x < x1 - 0.01; x += gap) {
    const w = gap - 0.15
    m.at([x + gap / 2, 0, 0], {}, () => {
      m.box(w, 0.06, 0.1, { at: [0, h - 0.06, 0], c: '#f7e8cf', r: 0.024, seg: 3 })
      m.box(w, 0.13, 0.065, { at: [0, 0, 0], c: C.stone, r: 0.01 })
      for (const v of [-0.5, -0.17, 0.17, 0.5]) m.lathe([[0.05, 0.12], [0.03, 0.16], [0.028, h - 0.15], [0.055, h - 0.06]], { at: [v * w * 0.84, 0, 0], s: [1.3, 1, 0.6], c: C.stone, sides: 10 })
    })
  }
  for (let x = x0; x < x1 + 0.01; x += gap) m.at([x, 0, 0], {}, () => post(m, h + 0.05))
}

// The marble bridge coming down on the right, with the arch of it over the water.
function bridge(m) {
  const line = (x) => 0.02 + 0.5 * smooth(0.2, 2.2, x)
  const out = [[0.42, -0.42], [0.42, line(0.42)]]
  for (let i = 1; i <= 10; i++) out.push([0.42 + i * 0.2, line(0.42 + i * 0.2)])
  out.push([2.42, -0.42], [1.72, -0.42])
  for (let i = 0; i <= 12; i++) out.push([1.22 + Math.cos((i / 12) * Math.PI) * 0.46, -0.42 + Math.sin((i / 12) * Math.PI) * 0.56])
  m.extrude(out.reverse(), 0.5, { at: [0, 0, 0.5], c: '#d8c5a8', r: 0.01, flat: true, chip: 0.03 })
  m.tube(Array.from({ length: 13 }, (_, i) => [1.22 + Math.cos((i / 12) * Math.PI) * 0.5, -0.42 + Math.sin((i / 12) * Math.PI) * 0.6, 0.8]), 0.045, { c: '#efdfc4', sides: 6, n: 20 })
  for (let i = 0; i < 5; i++) {
    const [a, b] = [0.5 + i * 0.42, 0.5 + (i + 1) * 0.42]
    const t = Math.atan2(line(b) - line(a), b - a)
    m.at([a, line(a), 0.72], { s: 0.86 }, () => post(m, 0.27))
    m.at([(a + b) / 2, (line(a) + line(b)) / 2, 0.72], { rz: t }, () => {
      m.box(0.36, 0.1, 0.05, { c: C.stone, r: 0.008 })
      m.box(0.36, 0.045, 0.08, { at: [0, 0.18, 0], c: '#f7e8cf', r: 0.018 })
      for (const v of [-0.1, 0.1]) m.cyl(0.025, 0.025, 0.1, { at: [v, 0.09, 0], c: C.stone, sides: 6 })
    })
  }
}

// The gate: a terrace, red columns, painted beams, and two roofs that lift at the corners.
function gate(m) {
  m.box(5.6, 0.2, 1.4, { at: [0, 0, 0.1], c: C.stone, r: 0.02 })
  m.box(5.2, 0.2, 1.1, { at: [0, 0.2, 0], c: '#f5e6cd', r: 0.02 })
  for (let x = -2.5; x <= 2.51; x += 0.2) m.box(0.05, 0.14, 0.05, { at: [x, 0.4, 0.5], c: '#fbf0dc', r: 0.012, seg: 1 })
  m.box(5, 0.03, 0.04, { at: [0, 0.47, 0.5], c: '#fbf0dc', r: 0.01, seg: 1 })
  m.box(4.5, 0.62, 0.3, { at: [0, 0.4, -0.35], c: C.dark, r: 0.01 })
  for (let i = 0; i < 10; i++) m.cyl(0.055, 0.055, 0.6, { at: [-2.16 + i * 0.48, 0.4, 0.16], c: C.red, sides: 10, gloss: 0.35 })
  beam(m, 4.6, 0.98, 0.2, 24)
  roof(m, { w: 2.55, top: 2.1, y: 1.14, h: 0.42, z0: -0.25, z1: 0.62, n: 46 })
  m.box(3.9, 0.3, 0.3, { at: [0, 1.5, -0.35], c: C.dark, r: 0.01 })
  beam(m, 3.95, 1.56, -0.12, 20)
  roof(m, { w: 2.2, top: 1.62, y: 1.72, h: 0.68, z0: -0.45, z1: 0.38, n: 40 })
  m.box(3.3, 0.1, 0.12, { at: [0, 2.37, -0.45], c: C.ridge, r: 0.03 })
  m.twice(() => {
    m.box(0.12, 0.2, 0.13, { at: [1.62, 2.38, -0.45], c: C.ridge, r: 0.03 })
    m.ball([0.05, 0.09, 0.05], { at: [1.56, 2.62, -0.45], rz: 0.5, c: C.ridge, detail: 1 })
  })
  // the name board
  m.box(0.24, 0.26, 0.04, { at: [0, 1.5, 0.12], rx: 0.2, c: C.blue, r: 0.02 })
  m.box(0.15, 0.17, 0.05, { at: [0, 1.545, 0.125], rx: 0.2, c: C.gold, r: 0.01 })
}
function beam(m, w, y, z, n) {
  m.box(w, 0.16, 0.12, { at: [0, y, z], c: '#215f72', r: 0.01 })
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (w / n)
    m.box((w / n) * 0.8, 0.11, 0.03, { at: [x, y + 0.025, z + 0.06], c: i % 2 ? C.teal : C.blue, r: 0.006, seg: 1 })
    m.box((w / n) * 0.36, 0.045, 0.03, { at: [x, y + 0.058, z + 0.07], c: C.gold, r: 0.004, seg: 1 })
  }
}
// w, top: half as wide as its eaves, and as its ridge
function roof(m, { w, top, y, h, z0, z1, n }) {
  const on = (s, v, lift = 0) => {
    const k = v ** 0.62 // (steep by the ridge, flattening out)
    const x = s * lerp(top, w, v ** 1.5)
    const corner = 0.13 * Math.abs(s) ** 7 * v * v
    return [x, y + h * (1 - k) + corner + lift, lerp(z0, z1, v)]
  }
  m.skin(40, 9, (u, v) => on(1 - u * 2, v), { c: C.tile, flat: true, chip: 0.05, gloss: 0.3 })
  // (its underside)
  m.skin(40, 1, (u, v) => { const p = on(u * 2 - 1, 1 - v * 0.5); return [p[0], p[1] - 0.05 - v * 0.02, p[2]] }, { c: '#8c3a22' })
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * 2 - 1
    m.tube([0, 0.2, 0.45, 0.7, 1].map((v) => on(s, v, 0.012)), 0.0165, { c: i % 2 ? '#f9b477' : '#ee9450', sides: 5, n: 8, gloss: 0.4 })
  }
  m.tube(Array.from({ length: 21 }, (_, i) => on(1 - i / 10, 1, -0.02)), 0.03, { c: '#b8502a', sides: 6, n: 40 })
}
