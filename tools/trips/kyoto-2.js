// Kyoto, the second photo: in a kimono, on the street up to the pagoda.
import { girl } from '../../src/poly/girl.js'
import { circle, lerp, mix, mulberry } from '../../src/poly/kit.js'
import { on } from './place.js'
import { roof } from './roof.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.9, z: 3.85, lx: 0, ly: 1.03, fov: 26, day: 1.15, sun: 2.1 }
const at = on(camera)
const JP = '"Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif'
// the street goes uphill
const hill = (z) => (z > -5 ? 0 : (-5 - z) * 0.085)

export function build(m) {
  const rand = mulberry(52)
  paving(m, rand)
  pagoda(m)
  left(m, rand)
  right(m, rand)
  // hills behind
  for (const [x, z, r, c] of [[-7, -32, 5, '#4f7a4a'], [-1.5, -34, 5.4, '#5b8753'], [5, -33, 5, '#4a7446'], [10, -32, 5, '#568050']]) for (let i = 0; i < 12; i++) m.ball(r * (0.3 + rand() * 0.2), { at: [x + (rand() - 0.5) * r * 1.7, 0.6 + rand() * r * 0.42, z + rand() * 2], c, vary: 0.12, detail: 2, flat: true, chip: 0.1 })
  crowd(m, rand)
  m.light({ at: [-1.2, 2.2, 3], dir: [0.35, -0.4, -1], w: 1.6, h: 1.2, c: '#fff4e2', power: 2.6, rays: 50 })
  m.at([0.02, 0, 0.1], { ry: -2.02 }, () => girl(m, { wear: 'kimono', dress: '#d9e6f3', arms: 'kimono', behind: true, updo: true, glasses: false, hair: '#2b1e1b', tips: '#3d2b25', head: { rx: -0.1, ry: 0.22, rz: 0.02 } }))
}

function paving(m, rand) {
  m.box(30, 0.1, 12, { at: [0, -0.12, 0], c: '#8f8578', r: 0 })
  m.box(30, 0.1, 22, { at: [0, hill(-15.5) - 0.12 + 0.0, -15.9], rx: 0.085, c: '#8f8578', r: 0 })
  let z = 1.3
  for (let j = 0; j < 46; j++) {
    const d = 0.3 + rand() * 0.05
    let x = -1.35
    while (x < 1.4) {
      const w = 0.32 + rand() * 0.5
      m.box(Math.min(w, 1.45 - x) - 0.018, 0.03, d - 0.018, { at: [x + Math.min(w, 1.45 - x) / 2, hill(z) - 0.018, z], c: ['#b3a08a', '#9b9288', '#c0ac92', '#a69582', '#8f8b86'][Math.floor(rand() * 5)], r: 0.008, seg: 1, vary: 0.06 })
      x += w
    }
    z -= d
  }
  for (const s of [-1, 1]) m.box(0.16, 0.05, 9, { at: [s * 1.5, -0.02, -2.6], c: '#6d675f', r: 0.01 })
  m.cyl(0.2, 0.2, 0.016, { at: [-0.95, 0.008, -1.4], c: '#4a4744', sides: 26, r: 0.003 })
}

// ---- five roofs, one above another, and the spire
function pagoda(m) {
  const z = -20, p = at(0.5, 0.56, z), k = p[3], dark = '#41332d', tile = { tile: '#6b6a70', rib: '#504f56', edge: '#3b302c', under: '#4e3e36', tip: '#57565c' }
  m.at([p[0], 0, z], { ry: 0.12 }, () => {
    const step = 0.066 * k, low = p[1] - step * 0.6
    m.box(0.16 * k, low, 0.16 * k, { c: dark, r: 0.01 })
    for (let i = 0; i < 5; i++) {
      const y = low + i * step, W = (0.29 - i * 0.008) * k, w = (0.135 - i * 0.007) * k
      m.box(w, step, w, { at: [0, y - 0.1, 0], c: dark, r: 0.01 })
      for (let q = 0; q < 4; q++) m.at([0, y, 0], { ry: (q * Math.PI) / 2 }, () => {
        m.box(w * 1.22, 0.05, 0.16, { at: [0, step * 0.16, w / 2], c: '#6d4a3a', r: 0.01 })
        for (let e = 0; e < 9; e++) m.box(0.035, 0.12, 0.035, { at: [((e / 8) - 0.5) * w * 1.2, step * 0.2, w / 2 + 0.06], c: '#7b5341', r: 0, seg: 1 })
        for (let e = 0; e < 8; e++) m.box(0.09, 0.09, 0.36, { at: [((e / 7) - 0.5) * w * 1.3, step * 0.46, w / 2 + 0.16], c: '#5b4338', r: 0.01, seg: 1 })
        m.box(w * 0.3, step * 0.26, 0.02, { at: [0, step * 0.18, w / 2 + 0.005], c: '#2c2220', r: 0 })
      })
      m.at([0, y + step * 0.62, 0], {}, () => roof(m, W, i < 4 ? w * 1.02 : 0.06 * k, i < 4 ? step * 0.36 : step * 0.66, 0.13, tile))
    }
    const top = low + 4 * step + step * 1.26
    m.box(0.036 * k, 0.16, 0.036 * k, { at: [0, top, 0], c: '#4c4a4e', r: 0.02 })
    m.cyl(0.045, 0.028, 0.2 * k, { at: [0, top + 0.1, 0], c: '#4f5a50', sides: 10 })
    for (let i = 0; i < 9; i++) m.lathe([[0.06, 0], [0.16 - i * 0.006, 0.02], [0.16 - i * 0.006, 0.06], [0.06, 0.08]], { at: [0, top + 0.32 + i * 0.145, 0], c: '#5f6c5e', sides: 18 })
    m.ball([0.06, 0.1, 0.06], { at: [0, top + 0.2 * k + 0.12, 0], c: '#5f6c5e' })
  })
}

// ---- the left of the street
function left(m, rand) {
  const X = -1.62
  // the grey house: its upper floor over the street
  m.box(2, 1.15, 5.4, { at: [X - 0.85, 1.75, -4.9], c: '#8b8892', r: 0.015 })
  for (let j = 0; j < 13; j++) m.box(0.012, 0.012, 5.4, { at: [X + 0.152, 1.83 + j * 0.085, -4.9], c: '#76737d', r: 0 })
  m.box(2.5, 0.09, 5.7, { at: [X - 0.83, 2.9, -4.9], c: '#33333a', r: 0.02 })
  for (let i = 0; i < 4; i++) m.box(0.16, 0.36, 0.5, { at: [X + 0.12, 2.42, -2.9 - i * 1.3], c: '#f6f3ec', r: 0.015 })
  // below: dark wood, behind its own little roof
  m.box(1.6, 1.75, 6.4, { at: [X - 0.95, 0, -5], c: '#4f433d', r: 0.01 })
  m.box(1.5, 0.06, 6.6, { at: [X - 0.42, 1.4, -5.1], rz: -0.18, c: '#54525a', r: 0.015 })
  for (let i = 0; i < 12; i++) m.box(0.05, 1.25, 0.07, { at: [X - 0.13, 0, -2.2 - i * 0.5], c: i % 3 ? '#6d5547' : '#8a6b57', r: 0.006 })
  for (let i = 0; i < 4; i++) m.box(0.02, 0.62, 1.1, { at: [X - 0.145, 0.45, -2.9 - i * 1.4], c: '#d9c9a6', r: 0.005 })
  // the white house, its gable to the street
  const z = -9.4, g = hill(z)
  m.box(1.7, 1.9 + g, 2.6, { at: [X - 0.72, 0, z], c: '#f7f4ec', r: 0.015 })
  m.at([X - 0.72, 1.86 + g, z + 1.3], {}, () => {
    m.extrude([[-0.85, 0], [0.85, 0], [0, 0.56]], 0.03, { c: '#f7f4ec', r: 0 })
    m.twice(() => m.box(1.14, 0.07, 2.9, { at: [0.48, 0.23, -1.3], rz: -0.585, c: '#73727a', r: 0.015 }))
  })
  m.box(0.9, 0.06, 2.6, { at: [X + 0.2, 1.1 + g, z], rz: -0.25, c: '#6a6970', r: 0.015 })
  m.box(0.5, 1.1 + g, 2.4, { at: [X - 0.02, 0, z], c: '#5d4a40', r: 0.01 })
  m.box(1.6, 1.8, 3, { at: [X - 0.5, hill(-13), -13], c: '#8b6d56', r: 0.01 })
  m.box(2, 0.07, 3.2, { at: [X - 0.3, 1.8 + hill(-13), -13], rz: -0.22, c: '#66656c', r: 0.015 })
  // a lantern on its post
  const l = at(0.175, 0.4, -2.2)
  m.at([l[0], 0, -2.2], {}, () => {
    m.box(0.085, l[1] - 0.12, 0.085, { c: '#45413f', r: 0.008 })
    m.box(0.15, 0.2, 0.15, { at: [0, l[1] - 0.12, 0], c: '#eef0ea', r: 0.015, gloss: 0.6 })
    m.twice(() => { for (const q of [-0.075, 0.075]) m.box(0.018, 0.21, 0.018, { at: [0.075, l[1] - 0.12, q], c: '#37332f', r: 0 }) })
    m.lathe([[0.17, 0], [0.16, 0.025], [0.05, 0.09], [0.03, 0.12], [0, 0.13]], { at: [0, l[1] + 0.08, 0], c: '#37332f', sides: 4, ry: Math.PI / 4, flat: true })
  })
  bush(m, rand, at(0.1, 0.7, -1.9)[0], -1.9, 0.75, 0.9)
  bush(m, rand, at(0.14, 0.8, -3)[0], -3, 0.8, 0.7)
  banner(m, at(0.36, 0.62, -7), 0.3, 0.85, (g, W, H) => { g.fillStyle = '#efc04a'; g.fillRect(0, 0, W, H); tall(g, '抹茶', W / 2, H * 0.36, W * 0.5, '#7b3d1f') }, '#efc04a')
  board(m, at(0.415, 0.49, -9), 0.3, 0.5, '着物', '#f4f2ea', '#5a5f6b')
}
const tall = (g, t, x, y, s, c) => {
  g.fillStyle = c
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `900 ${s}px ${JP}`
  ;[...t].forEach((q, i) => g.fillText(q, x, y + (i - (t.length - 1) / 2) * s * 1.1))
}
function board(m, [x, y, z], w, h, text, c, ink) {
  const uv = m.drawing(w, h, 300, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); tall(g, text, W / 2, H / 2, Math.min(W * 0.72, (H * 0.86) / text.length), ink) }, c)
  m.box(w + 0.05, h + 0.05, 0.1, { mid: true, at: [x, y, z], c: '#4a4038', r: 0.01 })
  m.plane(w, h, { mid: true, at: [x, y, z + 0.055], c: '#ffffff', uv, bounce: c })
}
function banner(m, [x, y, z], w, h, draw, c, turn = 0) {
  const uv = m.drawing(w, h, 480, draw, c)
  m.at([x, y, z], { ry: turn }, () => {
    m.skin(8, 14, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, 0.035 * Math.sin(v * 5 + u * 2)], { c: '#ffffff', uv, bounce: c, two: true, thick: 0.006 })
    m.cyl(0.012, 0.012, h * 1.35, { at: [w / 2 + 0.02, -h * 0.82, 0], c: '#f3f3f1', sides: 8 })
    m.tube([[-w / 2, h / 2 + 0.01, 0], [w / 2 + 0.03, h / 2 + 0.03, 0]], 0.009, { c: '#f3f3f1', sides: 6, n: 2 })
  })
}
function bush(m, rand, x, z, s, h) {
  for (let i = 0; i < 70; i++) m.ball([0.055, 0.03, 0.04], { at: [x + (rand() - 0.5) * 0.62 * s, 0.05 + rand() * h, z + (rand() - 0.5) * 0.5], rz: rand() * 3, ry: rand() * 3, c: ['#6f9d4b', '#86b55a', '#577f3d'][i % 3], detail: 1, flat: true })
  for (let i = 0; i < 16; i++) m.ball(0.12 + rand() * 0.05, { at: [x + (rand() - 0.5) * 0.36 * s, 0.1 + rand() * h * 0.85, z - 0.06 + (rand() - 0.5) * 0.3], c: '#4f7639', detail: 1, flat: true, chip: 0.08 })
}

// ---- the right: old wooden shops, roofs of round tiles
function right(m, rand) {
  const X = 1.72, eave = (y, z0, z1, out) => {
    const l = z0 - z1, n = Math.round(l / 0.16)
    m.box(1.5, 0.06, l, { at: [X + 0.75 - out, y + 0.14, (z0 + z1) / 2], rz: 0.26, c: '#5b5a61', r: 0.01 })
    for (let i = 0; i < n; i++) {
      const z = z0 - (i + 0.5) * (l / n)
      m.tube([[X - out + 0.02, y - 0.02, z], [X - out + 1.1, y + 0.27, z]], 0.034, { c: '#6d6c74', sides: 7, n: 2 })
      m.ball([0.02, 0.042, 0.042], { at: [X - out + 0.005, y - 0.024, z], c: '#85848c', detail: 1 })
    }
  }
  m.box(1.6, 2.5, 7, { at: [X + 0.85, 0, -5.2], c: '#6b4a3a', r: 0.01 })
  eave(2.42, -1.2, -8.7, 0.42)
  eave(1.2, -1.2, -8.7, 0.34)
  for (let i = 0; i < 24; i++) m.box(0.03, 0.9, 0.05, { at: [X + 0.04, 1.42, -2 - i * 0.28], c: i % 4 ? '#8a5f47' : '#503a30', r: 0.004 })
  for (let i = 0; i < 12; i++) m.box(0.04, 1.1, 0.06, { at: [X + 0.04, 0, -2 - i * 0.56], c: '#8f674d', r: 0.005 })
  for (let i = 0; i < 4; i++) m.box(0.03, 0.66, 0.9, { at: [X + 0.035, 0.36, -2.7 - i * 1.6], c: '#e4d7b8', r: 0.005 })
  // air conditioners, on the lower roof
  for (const z of [-3.1, -3.9, -5]) m.at([X - 0.1, 1.42, z], {}, () => {
    m.box(0.22, 0.34, 0.46, { c: '#ecebe6', r: 0.02 })
    m.cyl(0.13, 0.13, 0.015, { at: [-0.11, 0.17, 0.04], rz: Math.PI / 2, c: '#b9bab8', sides: 22, r: 0.003 })
    for (let i = 0; i < 3; i++) m.lathe([[0.035 + i * 0.035, 0], [0.041 + i * 0.035, 0.006]], { at: [-0.127, 0.17, 0.04], rz: Math.PI / 2, c: '#8d8f8e', sides: 20 })
  })
  // the fish shop's lit sign
  const s = at(0.885, 0.3, -3.1)
  m.at([s[0], s[1], -3.1], { ry: -0.12 }, () => {
    const uv = m.drawing(0.36, 0.56, 900, (g, W, H) => { g.fillStyle = '#fbf9f0'; g.fillRect(0, 0, W, H); tall(g, '魚捨', W * 0.63, H * 0.53, W * 0.46, '#1d1c1e'); tall(g, '鮮魚', W * 0.24, H * 0.27, W * 0.22, '#1d1c1e') }, '#fbf9f0')
    m.box(0.42, 0.62, 0.16, { mid: true, c: '#b9974f', r: 0.012, gloss: 0.6 })
    m.plane(0.36, 0.56, { mid: true, at: [0, 0, 0.084], c: '#ffffff', uv, bounce: '#fbf9f0', glow: 0.08, group: 0 })
    m.box(0.5, 0.03, 0.03, { at: [0.36, 0.2, 0], c: '#4a3a32', r: 0 })
  })
  board(m, at(0.755, 0.465, -6.4), 0.34, 0.55, '京都', '#f1efe6', '#2c2b2d')
  banner(m, at(0.815, 0.655, -2.5), 0.46, 1.0, (g, W, H) => {
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, '#8b79a8'), f.addColorStop(0.55, '#8b79a8'), f.addColorStop(0.75, '#e8ddea'), f.addColorStop(1, '#5a4c78')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    g.save()
    g.translate(W * 0.27, H * 0.32)
    g.rotate(Math.PI / 2)
    g.fillStyle = '#f4eef8'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${W * 0.24}px Georgia, serif`
    g.fillText('Fresh Juice', 0, 0, H * 0.54)
    g.restore()
    tall(g, 'フルーツ', W * 0.68, H * 0.32, W * 0.2, '#f4eef8')
    for (const [x, y, r, c] of [[0.25, 0.8, 0.13, '#e2414f'], [0.5, 0.84, 0.15, '#f2b13a'], [0.74, 0.79, 0.13, '#d53a6a'], [0.4, 0.75, 0.09, '#9ccb5f'], [0.62, 0.74, 0.08, '#f5d04f']]) { g.fillStyle = c; g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill() }
  }, '#9a89b4', -0.2)
  // roses climbing by the door
  const r = at(1.0, 0.68, -2.3)[0]
  bush(m, rand, r, -2.3, 0.6, 1.1)
  for (let i = 0; i < 9; i++) m.ball(0.032, { at: [r + (rand() - 0.5) * 0.42, 0.35 + rand() * 0.75, -1.98], c: '#d8364a', detail: 1, flat: true })
  // poles and wires, and the round blue sign
  const p = at(0.645, 0.5, -8.5)
  m.cyl(0.06, 0.045, 3, { at: [p[0], 0, -8.5], c: '#8a5748', sides: 9 })
  for (const q of [2.5, 2.8]) m.box(0.5, 0.04, 0.05, { at: [p[0], q, -8.5], c: '#5d5552', r: 0.005 })
  for (const [a, b] of [[-0.2, 2.82], [0.2, 2.82], [0.1, 2.52]]) m.tube([[p[0] + a, b, -8.5], [1.2, b - 0.1, -4], [1.35, b + 0.1, 2]], 0.006, { c: '#33343a', sides: 4, n: 14 })
  m.box(0.3, 0.46, 0.03, { mid: true, at: [p[0], 1.62, -8.42], c: '#f3f6f8', r: 0.01 })
  m.cyl(0.11, 0.11, 0.015, { at: [p[0], 1.72, -8.4], rx: Math.PI / 2, c: '#2f86d4', sides: 24, r: 0.003 })
  // further up
  m.box(1.5, 2.1, 3.4, { at: [X + 0.6, hill(-11), -10.8], c: '#7a5b49', r: 0.01 })
  m.box(2, 0.07, 3.6, { at: [X + 0.4, 2.1 + hill(-11), -10.8], rz: 0.24, c: '#66656c', r: 0.015 })
  m.box(1.5, 1.9, 3, { at: [X + 0.5, hill(-14.5), -14.5], c: '#e9e2d4', r: 0.01 })
  m.box(2, 0.07, 3.2, { at: [X + 0.3, 1.9 + hill(-14.5), -14.5], rz: 0.24, c: '#6c6b72', r: 0.015 })
  for (const [x, z] of [[-1, -16], [1.1, -16.5]]) for (let i = 0; i < 8; i++) m.ball(0.3 + rand() * 0.15, { at: [x + (rand() - 0.5) * 0.7, hill(z) + 0.4 + rand() * 0.9, z], c: ['#7fb04f', '#93c25f'][i % 2], detail: 1, flat: true, chip: 0.08 })
}

// everyone else out for the day
function crowd(m, rand) {
  const tops = ['#f5f2ea', '#8fb8dc', '#e3a9bd', '#d6c39e', '#c9483f', '#f7f7f5', '#6c86ad', '#a9c9a0', '#3b3f4d']
  const person = (x, z, o = {}) => m.at([x, hill(z), z], { s: o.s ?? 0.88 + rand() * 0.12, ry: o.ry ?? Math.PI + (rand() - 0.5) * 0.9 }, () => {
    const c = o.top ?? tops[Math.floor(rand() * tops.length)], legs = o.legs ?? ['#3a3f4f', '#6f8ab0', '#e6ddcf', '#54483f'][Math.floor(rand() * 4)], skin = o.skin ?? ['#e3b08d', '#d79f7c', '#f0c6a6'][Math.floor(rand() * 3)], hair = o.hair ?? ['#2a201e', '#4a3226', '#1d1918'][Math.floor(rand() * 3)]
    m.twice((s) => { m.tube([[0.06, 0.48, 0], [0.065, 0.24, s * 0.03], [0.065, 0.03, s * 0.08]], (t) => lerp(0.06, 0.045, t), { c: legs, sides: 8, n: 5 }); m.box(0.07, 0.04, 0.14, { at: [0.065, 0, s * 0.08 + 0.02], c: '#f3f1ec', r: 0.015 }) })
    m.cyl(0.14, 0.105, 0.44, { at: [0, 0.43, 0], c, sides: 12, r: 0.05, s: [1, 1, 0.7] })
    m.twice((s) => m.tube([[0.12, 0.81, 0], [0.17, 0.62, s * 0.03], [0.15, 0.48, 0.07]], (t) => lerp(0.038, 0.027, t), { c: (x, y) => (y > 0.68 ? c : skin), sides: 7, n: 7 }))
    m.cyl(0.04, 0.04, 0.1, { at: [0, 0.84, 0], c: skin, sides: 8 })
    m.ball(0.1, { at: [0, 0.98, 0], c: skin, detail: 2 })
    m.ball([0.112, 0.105, 0.112], { at: [0, 1.005, o.away ? 0.02 : -0.024], c: hair, detail: 2 })
    if (o.long) m.ball([0.115, 0.2, 0.06], { at: [0, 0.88, -0.07], c: hair, detail: 2 })
    if (o.pack) m.box(0.22, 0.32, 0.13, { at: [0, 0.5, -0.14], c: '#4a4f5c', r: 0.04 })
  })
  for (let i = 0; i < 20; i++) { const z = -10 - rand() * 5.5; person((rand() - 0.5) * 1.7, z) }
  for (const [x, z] of [[-0.5, -5.6], [-0.25, -5.9], [0.75, -6.6], [-0.75, -7.6]]) person(x, z, { pack: rand() > 0.6, long: rand() > 0.5 })
  person(at(0.275, 0.8, -2.9)[0], -2.9, { s: 0.98, ry: 2.7, top: '#dcc9a2', legs: '#eee3d8', hair: '#231b1a', skin: '#cf9d7c', long: true })
}
