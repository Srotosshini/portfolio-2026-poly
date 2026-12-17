// Tokyo, the second photo: at night, in the middle of Shibuya Crossing.
import { girl } from '../../src/poly/girl.js'
import { circle, lerp, mix, mulberry } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.82, z: 3.8, lx: 0, ly: 1.04, fov: 26, day: 0.2, sun: 0 }
export const sky = ['#06070d', '#151420']
export const glow = [[0.008, 0.2], [0.035, 0.26]]
const at = on(camera)
const JP = '"Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif'

export function build(m) {
  const rand = mulberry(23)
  m.box(50, 0.1, 40, { at: [0, -0.1, -15], c: '#54555f', r: 0.01, gloss: 0.6 })
  for (let i = 0; i < 13; i++) m.box(9, 0.006, 0.3 + i * 0.012, { at: [0, 0.002, 0.35 - i * 0.68], ry: 0.02, c: '#e9e9ee', r: 0 })
  tower(m, rand)
  left(m, rand)
  crowd(m, rand)
  signals(m)
  // light off the screens, and the flash on her
  m.light({ at: [-0.5, 1.5, 3.9], dir: [0.1, -0.2, -1], w: 0.5, h: 0.5, c: '#fff4e8', power: 7.5, rays: 60 })
  m.light({ at: [1.6, 3.2, -4], dir: [-0.2, -0.5, 1], w: 2.4, h: 1.2, c: '#e4eeff', power: 8, rays: 60 })
  m.light({ at: [-2.2, 2, -3], dir: [0.5, -0.3, 1], w: 1.4, h: 1.2, c: '#fff0c8', power: 5, rays: 50 })
  m.light({ at: [0.5, 2.6, -6.2], dir: [0, -0.7, -0.4], w: 4, h: 0.5, c: '#ffcf98', power: 5, rays: 50 })
  m.at([0.02, 0, 0.1], { ry: 0.06 }, () => girl(m, { wear: 'layers', dress: '#7f8189', arms: 'cuffs', glasses: false, head: { ry: -0.1, rx: -0.05, rz: 0.09 } }))
}

// something lit from inside, with writing or a picture on it
function lit(m, w, h, px, draw, o = {}) {
  const uv = m.drawing(w, h, px, draw, o.c ?? '#ffffff')
  m.plane(w, h, { mid: true, glow: 0.85, group: 0, bounce: o.c ?? '#ffffff', ...o, c: '#ffffff', uv })
}
const write = (g, t, x, y, size, c, o = {}) => {
  g.fillStyle = c
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `${o.style ?? '900'} ${size}px ${o.font ?? 'Arial, sans-serif'}`
  if (o.fit) { g.save(); g.translate(x, y); g.scale(Math.min(1, o.fit / g.measureText(t).width), 1); g.fillText(t, 0, 0); g.restore() } else g.fillText(t, x, y)
}

// ---- the round glass tower, with the great screen
const Z = -13
function tower(m, rand) {
  const a = at(0.345, 0.5, Z), R = 6.4, K = a[3], cx = a[0] + R * 0.86, cz = Z - R * 0.5
  const hAt = (fy) => at(0.6, fy, Z + 1.2)[1]
  // a place on its front: q is how far round, in radians from facing us
  const round = (q, y, out, fn) => m.at([cx + Math.sin(q) * (R + out), y, cz + Math.cos(q) * (R + out)], { ry: q }, fn)
  const top = hAt(-0.1)
  m.cyl(R, R, top, { at: [cx, 0, cz], c: '#2a2e3c', sides: 90, r: 0.01, gloss: 0.9 })
  const N = 34, from = -1.25, to = 0.6, step = (to - from) / N, w = step * R
  const floors = [0.5, 0.435, 0.375, 0.315, 0.25, 0.19, 0.13, 0.07, 0.01]
  for (let i = 0; i <= N; i++) round(from + i * step, 0, 0.03, () => m.box(0.028, top, 0.05, { c: '#8b909e', r: 0, gloss: 0.8, glow: 0.07, group: 0 }))
  floors.forEach((f, j) => {
    for (let i = 0; i < N; i++) round(from + (i + 0.5) * step, hAt(f), 0.02, () => {
      m.box(w, 0.05, 0.06, { c: '#6d717e', r: 0, glow: 0.06, group: 0 })
      if (j > 0 && rand() < 0.3) m.box(w * 0.8, 0.36, 0.01, { at: [0, 0.1, 0], c: ['#6b5a45', '#4a4f63', '#57605f'][i % 3], r: 0, glow: 0.35, group: 0 })
    })
  })
  // the café floor: warm, behind the glass, with lamps and curtains
  for (let i = 0; i < N; i++) round(from + (i + 0.5) * step, hAt(0.485), 0.03, () => {
    const h = hAt(0.385) - hAt(0.485)
    m.box(w * 0.94, h, 0.02, { c: ['#7a4520', '#8f5424', '#6b3c1d'][i % 3], r: 0, glow: 0.75, group: 0 })
    for (let k = 0; k < 3; k++) m.box(w * 0.14, h * 0.62, 0.02, { at: [(k - 1) * w * 0.27, h * 0.2, 0.012], c: ['#d98e2c', '#b7452c', '#7f9a3a', '#e3b04a'][(i * 3 + k) % 4], r: 0, glow: 0.45, group: 0 })
    for (let k = 0; k < 2; k++) m.ball(0.028, { at: [(rand() - 0.5) * w * 0.8, h * (0.78 + rand() * 0.16), 0.04], c: '#ffe2a4', glow: 1.5, group: 0, detail: 1 })
  })
  // its name in lights, round the curve
  const letters = (text, q0, q1, y, s, c) => [...text].forEach((t, i) => round(lerp(q0, q1, i / (text.length - 1)), y, 0.16, () => {
    const uv = m.drawing(s, s, 130 / s, (g, W, H) => { g.fillStyle = '#17181f'; g.fillRect(0, 0, W, H); write(g, t, W / 2, H * 0.54, H * 0.98, c) }, '#17181f')
    m.plane(s, s, { mid: true, c: '#ffffff', uv, glow: 1.15, group: 0 })
  }))
  for (let i = 0; i < N; i++) round(from + (i + 0.5) * step, hAt(0.545), 0.08, () => m.box(w * 1.01, hAt(0.495) - hAt(0.545), 0.05, { c: '#17181f', r: 0 }))
  letters('STARBUCKS', -0.86, -0.53, hAt(0.518), 0.33, '#fff6cf')
  letters('TSUTAYA', -0.345, -0.205, hAt(0.521), 0.19, '#ffffff')
  round(-0.41, hAt(0.522), 0.17, () => { m.ball([0.24, 0.2, 0.04], { c: '#ffffff', glow: 1, group: 0 }); m.ball([0.09, 0.12, 0.03], { at: [0, -0.2, 0], c: '#ffffff', glow: 1, group: 0 }) })
  // words running past under the screen
  const ticker = '最高気温　那覇 26/33℃　鹿児島 2'
  ;[...ticker].forEach((t, i) => t.trim() && t !== '　' && round(-0.93 + i * 0.047, hAt(0.275), 0.1, () => {
    const uv = m.drawing(0.4, 0.4, 260, (g, W, H) => { g.fillStyle = '#12131a'; g.fillRect(0, 0, W, H); write(g, t, W / 2, H * 0.53, H * 0.86, '#f4f8ff', { font: JP }) }, '#12131a')
    m.plane(0.3, 0.3, { mid: true, c: '#ffffff', uv, glow: 1, group: 0 })
  }))
  // the screen, bent round it like the building
  const [q0, q1, s0, s1] = [-0.81, -0.245, hAt(0.232), hAt(0.04)]
  const uv = m.drawing((q1 - q0) * R, s1 - s0, 280, (g, W, H) => {
    const f = g.createLinearGradient(0, 0, W, 0)
    f.addColorStop(0, '#f6fbff'), f.addColorStop(0.7, '#f8fcff'), f.addColorStop(1, '#a9dbff')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    write(g, 'J A P A N', W * 0.36, H * 0.55, H * 0.17, '#1f2a4d', { style: '500' })
    g.save()
    g.translate(W * 0.75, H * 0.55)
    g.rotate(-0.05)
    g.fillStyle = '#e3322f'
    g.fillRect(-W * 0.09, -H * 0.55, W * 0.18, H * 0.9)
    g.fillStyle = '#ffc9c4'
    for (let i = 0; i < 24; i++) { const [x, y] = [-W * 0.075 + (i % 4) * W * 0.05, -H * 0.5 + Math.floor(i / 4) * H * 0.15]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 9, 7, 0, 7); g.fill() } }
    g.fillStyle = '#c5221f'
    g.fillRect(-W * 0.04, -H * 0.5, W * 0.08, H * 0.75)
    write(g, '御', 0, -H * 0.24, H * 0.26, '#ffd54f', { font: JP })
    write(g, '守', 0, H * 0.06, H * 0.26, '#ffd54f', { font: JP })
    g.restore()
  }, '#e8f3ff')
  m.skin(40, 2, (u, v) => { const q = lerp(q0, q1, u); return [cx + Math.sin(q) * (R + 0.14), lerp(s0, s1, v), cz + Math.cos(q) * (R + 0.14)] }, { c: '#ffffff', uv, glow: 0.95, group: 0, bounce: '#e8f3ff' })
  // a bright poster, all capes and colours; and a plain one beside it
  const pics = [[-0.42, -0.245, (g, W, H) => {
    g.fillStyle = '#3a4a8f'
    g.fillRect(0, 0, W, H)
    for (const [c, p] of [['#e8343a', [[0, 0.1], [0.55, 0], [0.3, 1], [0, 0.9]]], ['#f6c63a', [[0.6, 0], [1, 0.1], [0.9, 0.5], [0.55, 0.45]]], ['#2f7fe0', [[0.1, 0.35], [0.4, 0.2], [0.5, 1], [0.15, 1]]], ['#23242e', [[0.4, 0.3], [0.62, 0.25], [0.75, 1], [0.32, 1]]], ['#e8343a', [[0.7, 0.45], [1, 0.4], [1, 1], [0.78, 1]]]]) { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * W, y * H)); g.fill() }
  }], [-0.225, -0.14, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#20232c'; g.lineWidth = W * 0.06; g.beginPath(); g.arc(W * 0.5, H * 0.3, W * 0.2, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.5, H * 0.55); g.lineTo(W * 0.5, H * 0.85); g.lineTo(W * 0.38, H * 0.75); g.moveTo(W * 0.5, H * 0.85); g.lineTo(W * 0.62, H * 0.75); g.stroke() }]]
  for (const [p0, p1, draw] of pics) {
    const [y0, y1] = [hAt(0.485), hAt(0.375)], uv = m.drawing((p1 - p0) * R, y1 - y0, 260, draw, '#8f8fae')
    m.skin(8, 1, (u, v) => { const q = lerp(p0, p1, u); return [cx + Math.sin(q) * (R + 0.15), lerp(y0, y1, v), cz + Math.cos(q) * (R + 0.15)] }, { c: '#ffffff', uv, glow: 0.85, group: 0 })
  }
  // shops at street level
  for (let i = 0; i < N; i++) round(from + (i + 0.5) * step, 0, 0.04, () => {
    m.box(w * 0.95, hAt(0.6) - 0.1, 0.02, { at: [0, 0.05, 0], c: ['#c9d8dd', '#ffdba6', '#d7553b', '#a9cfe0', '#f0c27c'][(i * 2 + (i >> 2)) % 5], r: 0, glow: 0.42, group: 0 })
    m.box(w * 1.01, 0.12, 0.2, { at: [0, hAt(0.6), 0], c: '#b9bfc9', r: 0 })
  })
}

// ---- the street to the left: lit signs on their buildings
function left(m, rand) {
  const z = -14, block = (fx0, fx1, fy, zed, c) => {
    const a = at(fx0, fy, zed), b = at(fx1, fy, zed)
    m.box(b[0] - a[0], a[1], 1.5, { at: [(a[0] + b[0]) / 2, 0, zed - 0.8], c, r: 0.02 })
    const n = Math.max(2, Math.round((b[0] - a[0]) / 0.5))
    for (let j = 0; j < 14; j++) for (let i = 0; i < n; i++) if (rand() < 0.5 && 0.8 + j * 0.62 < a[1]) m.box(((b[0] - a[0]) / n) * 0.6, 0.3, 0.02, { at: [a[0] + ((i + 0.5) * (b[0] - a[0])) / n, 0.5 + j * 0.62, zed - 0.045], c: ['#ffd9a0', '#c8d6ea', '#54586a'][Math.floor(rand() * 3)], r: 0, glow: 0.4, group: 0 })
  }
  block(0.03, 0.32, 0.2, -16.5, '#33343f')
  block(0.06, 0.26, 0.42, -15, '#4a4038')
  block(-0.06, 0.035, 0.05, -9.5, '#5d4a44')
  const board = (fx, fy, fw, fh, zed, draw, o = {}) => {
    const p = at(fx, fy, zed), W = fw * p[3], H = fh * p[3]
    m.at(p.slice(0, 3), { ry: o.ry ?? 0.1 }, () => {
      m.box(W + 0.12, H + 0.12, 0.3, { mid: true, at: [0, 0, -0.18], c: '#23252d', r: 0.02 })
      lit(m, W, H, o.px ?? 190, draw, { at: [0, 0, 0], glow: o.glow ?? 0.85, c: o.c })
      if (!o.bare) for (let i = 0; i < 6; i++) m.tube([[(i / 5 - 0.5) * W * 0.9, -H / 2 - 0.08, 0], [(i / 5 - 0.5) * W * 0.9, -H / 2 - 0.14, 0.2]], 0.012, { c: '#8a8e98', sides: 5, n: 2 })
    })
  }
  board(0.165, 0.175, 0.235, 0.145, -13, (g, W, H) => {
    g.fillStyle = '#fbf8e8'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#1657ad'
    g.fillRect(W * 0.13, H * 0.22, W * 0.76, H * 0.56)
    g.fillStyle = '#ffd91f'
    g.beginPath()
    g.ellipse(W * 0.51, H * 0.5, W * 0.365, H * 0.25, 0, 0, 7)
    g.fill()
    write(g, 'IKEA', W * 0.51, H * 0.515, H * 0.34, '#1657ad', { font: '"Arial Black", Arial, sans-serif', fit: W * 0.58 })
  })
  board(0.185, 0.34, 0.155, 0.145, -13.4, (g, W, H) => {
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, '#f8faf4'), f.addColorStop(0.7, '#f1f7f8'), f.addColorStop(1, '#8cc6ea')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    write(g, 'ACN', W / 2, H * 0.33, H * 0.36, '#2c3f7c', { style: 'italic 700', font: 'Georgia, serif' })
    g.fillStyle = '#23262e'
    g.beginPath()
    g.ellipse(W / 2, H * 0.68, W * 0.12, H * 0.115, 0, 0, 7)
    g.fill()
    g.fillStyle = '#dff3ff'
    for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.05, H * 0.68, W * 0.032, 0, 7); g.fill() }
  })
  const tall = (fx, fy, fw, fh, zed, text, c, ink, o = {}) => board(fx, fy, fw, fh, zed, (g, W, H) => {
    g.fillStyle = c
    g.fillRect(0, 0, W, H)
    g.strokeStyle = ink
    g.lineWidth = W * 0.06
    g.strokeRect(W * 0.07, W * 0.07, W * 0.86, H - W * 0.14)
    const s = Math.min(W * 0.72, (H * 0.92) / text.length)
    ;[...text].forEach((t, i) => write(g, t, W / 2, H / 2 + (i - (text.length - 1) / 2) * s * 1.04, s, ink, { font: JP }))
  }, { px: 200, bare: true, c, ...o })
  tall(0.272, 0.475, 0.036, 0.135, -12, 'カラオケ', '#df2a2c', '#ffffff')
  tall(0.238, 0.5, 0.03, 0.11, -12.2, '居酒屋', '#e23a33', '#fff3df')
  tall(0.022, 0.4, 0.035, 0.24, -8.5, 'ラーメン', '#d8361f', '#fff0c0', { glow: 0.5 })
  tall(0.318, 0.46, 0.03, 0.12, -11.2, 'コスメ', '#e86fc0', '#ffffff', { ry: 0.5 })
  tall(0.004, 0.2, 0.05, 0.1, -8.4, '薬', '#f2d43c', '#1d4fa3', { glow: 0.6 })
  // the arch over the street, with its lamps and banner
  const [x0, , zz] = at(0.045, 0.6, -10.5), x1 = at(0.275, 0.6, -10.5)[0], cx = (x0 + x1) / 2, r = (x1 - x0) / 2, y = at(0.1, 0.575, -10.5)[1]
  m.tube(circle(1, 24, 0, Math.PI).map(([a, b]) => [cx + a * r, y + b * 0.8, zz]), 0.09, { c: '#e7dcb8', sides: 10, n: 40, glow: 0.12, group: 0 })
  for (let i = 1; i < 14; i++) { const a = (i / 14) * Math.PI; m.ball(0.05, { at: [cx + Math.cos(a) * r, y + Math.sin(a) * 0.8, zz + 0.1], c: '#fff3c9', glow: 1.4, group: 0, detail: 1 }) }
  for (const x of [x0, x1]) m.cyl(0.07, 0.06, y, { at: [x, 0, zz], c: '#4a4d57', sides: 10 })
  m.at([cx, y + 0.1, zz + 0.05], {}, () => lit(m, r * 1.7, 0.36, 200, (g, W, H) => {
    g.fillStyle = '#2f6fc0'
    g.fillRect(0, 0, W, H)
    write(g, '渋谷センター街', W / 2, H * 0.53, H * 0.55, '#ffffff', { font: JP, fit: W * 0.8 })
  }, { glow: 0.6, c: '#2f6fc0' }))
  // small lights down the street
  for (let i = 0; i < 70; i++) { const p = at(0.03 + rand() * 0.29, 0.6 + rand() * 0.08, -13 - rand() * 2); m.box(0.08 + rand() * 0.16, 0.06 + rand() * 0.16, 0.03, { at: p.slice(0, 3), c: ['#ffd89a', '#ffffff', '#ffb45e', '#a8d4ff', '#ff7d5c'][i % 5], r: 0.01, seg: 1, glow: 1, group: 0 }) }
}

function crowd(m, rand) {
  const tops = ['#26272f', '#e9e6df', '#33405f', '#c7354a', '#4f5d7c', '#d98fa5', '#1f2026', '#8aa0b8']
  const person = (x, z, o = {}) => m.at([x, 0, z], { s: o.s ?? 0.86 + rand() * 0.14, ry: o.ry ?? (rand() - 0.5) * 1.2 }, () => {
    const legs = o.legs ?? ['#22242d', '#4c608a', '#cfc9be', '#191a20'][Math.floor(rand() * 4)], c = o.top ?? tops[Math.floor(rand() * tops.length)], hair = '#211a1a'
    m.twice((side) => m.tube([[0.06, 0.48, 0], [0.065, 0.24, side * 0.03], [0.065, 0.03, side * 0.09]], (t) => lerp(0.062, 0.042, t), { c: legs, sides: 8, n: 5 }))
    m.twice((side) => m.box(0.07, 0.04, 0.14, { at: [0.065, 0, side * 0.09 + 0.02], c: '#e9e6e2', r: 0.015 }))
    m.cyl(0.15, 0.11, 0.44, { at: [0, 0.43, 0], c, sides: 12, r: 0.05, s: [1, 1, 0.7] })
    m.twice((side) => m.tube([[0.12, 0.81, 0], [0.18, 0.62, side * 0.04], [0.17, 0.46, side * 0.09]], (t) => lerp(0.04, 0.028, t), { c: (x, y) => (y > 0.64 ? c : '#d5a283'), sides: 7, n: 7 }))
    m.cyl(0.04, 0.04, 0.1, { at: [0, 0.84, 0], c: '#d5a283', sides: 8 })
    m.ball(0.1, { at: [0, 0.98, 0], c: '#dcaa8a', detail: 2 })
    m.ball([0.112, 0.105, 0.112], { at: [0, 1.005, o.away ? 0.02 : -0.022], c: hair, detail: 2 })
    if (o.long) m.ball([0.115, 0.24, 0.07], { at: [0, 0.88, 0.07], c: hair, detail: 2 })
  })
  for (let i = 0; i < 30; i++) { const x = at(i / 29, 0.66, -8.8)[0]; if (Math.abs(x) > 0.3) person(x + (rand() - 0.5) * 0.2, -8 - rand() * 1.6) }
  for (const f of [0.1, 0.17, 0.66, 0.72, 0.93]) person(at(f, 0.66, -6)[0], -5.6 - rand())
  // three walking away, nearer
  person(at(0.275, 0.7, -2.7)[0], -2.7, { s: 0.92, ry: -0.4, top: '#1d1e25', legs: '#1b1c22', away: true, long: true })
  person(at(0.84, 0.7, -2.2)[0], -2.2, { s: 1, ry: 0.15, top: '#1b1c22', legs: '#3f5680', away: true })
  person(at(0.02, 0.7, -2.3)[0], -2.3, { s: 0.98, ry: 0.5, top: '#2c2d36', legs: '#1b1c22', away: true })
}

function signals(m) {
  const [x, y, z] = at(0.735, 0.45, -7.4)
  m.cyl(0.05, 0.045, y + 0.6, { at: [x, 0, z], c: '#24262d', sides: 10 })
  m.at([x + 0.42, y, z + 0.05], {}, () => {
    m.box(0.62, 0.2, 0.12, { mid: true, c: '#1d1f26', r: 0.06 })
    ;['#26332f', '#3d3520', '#ff4a26'].forEach((c, i) => m.cyl(0.07, 0.07, 0.02, { at: [-0.19 + i * 0.19, 0, 0.055], rx: Math.PI / 2, c, sides: 20, r: 0.004, glow: i === 2 ? 1.3 : 0, group: 0 }))
  })
  m.at([x - 0.02, at(0.69, 0.555, -7.3)[1], z + 0.06], { rx: Math.PI / 2 }, () => { m.cyl(0.14, 0.14, 0.02, { c: '#2b6fd0', sides: 26, r: 0.004, glow: 0.3, group: 0 }); m.box(0.03, 0.02, 0.14, { mid: true, at: [0, 0.02, 0], c: '#ffffff', r: 0.004, glow: 0.5 }) })
  const p = at(0.63, 0.565, -7.4)
  m.at(p.slice(0, 3), {}, () => {
    m.box(0.22, 0.42, 0.1, { mid: true, c: '#1d1f26', r: 0.03 })
    m.box(0.15, 0.15, 0.02, { mid: true, at: [0, -0.09, 0.05], c: '#25f0a4', r: 0.02, glow: 1.1, group: 0 })
    m.box(0.15, 0.15, 0.02, { mid: true, at: [0, 0.09, 0.05], c: '#163c33', r: 0.02 })
    m.cyl(0.03, 0.03, 2, { at: [0, -2.1, -0.06], c: '#24262d', sides: 8 })
  })
}
