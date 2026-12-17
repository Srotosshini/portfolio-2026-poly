// Osaka, the third photo: on the bridge at Dotonbori, in front of the running man.
import { girl } from '../../src/poly/girl.js'
import { lerp, mix, mulberry } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.72, z: 3.3, lx: 0, ly: 0.94, fov: 26, day: 0.2, sun: 0 }
export const sky = ['#0b0d18', '#1c1a28']
export const glow = [[0.006, 0.16], [0.03, 0.2]]
const at = on(camera)
const JP = '"Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif'

export function build(m) {
  const rand = mulberry(71)
  walls(m, rand)
  runner(m)
  signs(m)
  bridge(m, rand)
  m.light({ at: [0, 1.4, 3.3], dir: [0, -0.18, -1], w: 0.5, h: 0.4, c: '#fff6ec', power: 7.5, rays: 60 })
  m.light({ at: [0.1, 1.9, -1.2], dir: [0, -0.5, 1], w: 1.8, h: 1, c: '#6fd2ff', power: 3.4, rays: 50 })
  m.light({ at: [-1.5, 1.2, -0.3], dir: [1, -0.1, 0.4], w: 0.6, h: 1, c: '#ffcf7a', power: 2, rays: 40 })
  m.at([0.02, -0.05, 0.25], { ry: 0.03, s: 1.08 }, () => girl(m, { wear: 'polo', dress: '#2f3766', arms: 'tuck', glasses: false, hair: '#2a1e1b', tips: '#4a332b', head: { ry: 0, rx: -0.02, rz: -0.03 } }))
}

// A lit board, seen at these places in the picture.
function lit(m, x0, y0, x1, y1, z, px, draw, c, o = {}) {
  const a = at(x0, y1, z), b = at(x1, y0, z), w = b[0] - a[0], h = b[1] - a[1]
  const uv = m.drawing(w, h, px, draw, c)
  m.at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], { ry: o.ry ?? 0 }, () => {
    m.box(w + 0.09, h + 0.09, 0.2, { mid: true, at: [0, 0, -0.11], c: o.frame ?? '#3a3b44', r: 0.015 })
    m.plane(w, h, { mid: true, c: '#ffffff', uv, bounce: c, glow: o.glow ?? 0.85, group: 0 })
  })
  m.light({ at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.1], dir: [0, 0, 1], w: w * 0.8, h: h * 0.8, c, power: (o.power ?? 0.5) * w * h, rays: 30 })
}
const words = (g, t, x, y, s, c, o = {}) => {
  g.save()
  g.translate(x, y)
  g.rotate(o.turn ?? 0)
  g.font = `900 ${s}px ${o.font ?? JP}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  for (const [w, k] of o.round ?? []) (g.lineWidth = s * w, g.strokeStyle = k, g.strokeText(t, 0, 0))
  g.fillStyle = c
  g.fillText(t, 0, 0)
  g.restore()
}

// The running man on his enormous screen, drawn her own way: arms up, over the line.
function runner(m) {
  lit(m, 0.3, -0.06, 0.845, 0.71, -5, 330, (g, W, H) => {
    const s = W / 100, X = (x) => x * s, Y = (y) => y * s, tall = H / s
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, '#1b7fe0'); f.addColorStop(0.34, '#7fd0f7'); f.addColorStop(0.45, '#27c0ea'); f.addColorStop(1, '#12b4e2')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#ffffff'
    for (const [x, y, r] of [[4, 40, 9], [13, 43, 8], [22, 46, 6], [95, 42, 9], [86, 46, 7], [78, 48, 5]]) { g.globalAlpha = 0.85; g.beginPath(); g.ellipse(X(x), Y(y), r * s * 1.3, r * s * 0.75, 0, 0, 7); g.fill() }
    g.globalAlpha = 1
    // the track
    g.strokeStyle = '#e9fbff'
    g.lineWidth = s * 1.5
    for (const x of [-70, -34, -6, 24, 76, 106, 134, 170]) { g.beginPath(); g.moveTo(X(50 + (x - 50) * 0.16), Y(58)); g.lineTo(X(x), H); g.stroke() }
    // the sun behind him, and a star
    g.fillStyle = '#ee2f35'
    g.beginPath(); g.arc(X(50), Y(50), X(30), 0, 7); g.fill()
    g.fillStyle = '#ffffff'
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, r = i % 2 ? 1.4 : 7; g.lineTo(X(82) + Math.cos(a) * r * s, Y(16) + Math.sin(a) * r * s) } g.fill()
    // him: round limbs, a dark line round all of it
    const limbs = [
      [[41, 42], [27, 33], [17, 15]], [[59, 42], [74, 35], [84, 20]],
      [[46, 70], [44, 88], [49, 104], [47, 119]], [[55, 70], [63, 84], [58, 97]],
    ]
    const draw = (grow, c) => {
      g.strokeStyle = g.fillStyle = c
      g.lineCap = g.lineJoin = 'round'
      limbs.forEach((l, i) => { g.lineWidth = ((i < 2 ? 8.5 : 12) + grow) * s; g.beginPath(); l.forEach(([x, y]) => g.lineTo(X(x), Y(y))); g.stroke() })
      g.lineWidth = grow * s
      g.beginPath(); g.moveTo(X(39), Y(38)); g.quadraticCurveTo(X(50), Y(35), X(61), Y(38)); g.lineTo(X(59), Y(58)); g.lineTo(X(60), Y(73)); g.lineTo(X(41), Y(73)); g.lineTo(X(42), Y(58)); g.closePath(); g.fill(); if (grow) g.stroke()
      g.beginPath(); g.ellipse(X(50), Y(25), (8.6 + grow / 2) * s, (10 + grow / 2) * s, 0, 0, 7); g.fill()
      for (const [x, y] of [[16, 12], [85, 17]]) { g.beginPath(); g.arc(X(x), Y(y), (5 + grow / 2) * s, 0, 7); g.fill() }
      g.beginPath(); g.ellipse(X(51), Y(121), (7.5 + grow / 2) * s, (4 + grow / 2) * s, 0.1, 0, 7); g.fill()
      g.beginPath(); g.ellipse(X(57), Y(101), (4.2 + grow / 2) * s, (6.5 + grow / 2) * s, 0.1, 0, 7); g.fill()
    }
    draw(3.4, '#16233f')
    draw(0, '#fff7ef')
    // shorts, shoes, hair, face
    g.fillStyle = '#2f62c9'
    g.beginPath(); g.moveTo(X(41), Y(63)); g.lineTo(X(60), Y(63)); g.lineTo(X(65.5), Y(80)); g.lineTo(X(54), Y(83)); g.lineTo(X(50.5), Y(75)); g.lineTo(X(50), Y(83)); g.lineTo(X(39), Y(82)); g.closePath(); g.fill()
    g.fillStyle = '#ee2f35'
    g.beginPath(); g.ellipse(X(51), Y(121.5), 7.5 * s, 3.8 * s, 0.1, 0, 7); g.fill()
    g.beginPath(); g.ellipse(X(57), Y(102.5), 4.2 * s, 5.4 * s, 0.1, 0, 7); g.fill()
    g.fillStyle = '#16233f'
    g.beginPath(); g.ellipse(X(50), Y(18.5), 9.2 * s, 5.6 * s, 0, Math.PI, 0); g.quadraticCurveTo(X(54), Y(21.5), X(50), Y(19)); g.quadraticCurveTo(X(45), Y(21.5), X(40.8), Y(19)); g.fill()
    for (const x of [46.3, 53.7]) { g.beginPath(); g.ellipse(X(x), Y(25), 1.2 * s, 1.7 * s, 0, 0, 7); g.fill() }
    g.strokeStyle = '#16233f'; g.lineWidth = 1 * s
    g.beginPath(); g.arc(X(50), Y(27.6), 3.6 * s, 0.25, Math.PI - 0.25); g.stroke()
    g.fillStyle = '#ffb3a6'
    for (const x of [43.6, 56.4]) { g.beginPath(); g.arc(X(x), Y(28.4), 1.7 * s, 0, 7); g.fill() }
    words(g, '大', X(50), Y(46), 9.5 * s, '#ee2f35')
    words(g, '阪', X(50), Y(56), 9.5 * s, '#ee2f35')
    // (it is made of little lamps)
    g.fillStyle = 'rgba(10, 40, 90, 0.07)'
    for (let y = 0; y < tall; y += 1.1) g.fillRect(0, Y(y), W, s * 0.3)
  }, '#4fc8ee', { glow: 0.92, power: 0.45, frame: '#2b2c36' })
}

function signs(m) {
  lit(m, -0.1, -0.06, 0.235, 0.43, -4.2, 330, (g, W, H) => {
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, '#2b62c9'); f.addColorStop(1, '#a8d8f3')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(255, 255, 255, 0.1)'
    for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) g.fillRect((i * W) / 8, (j * W) / 8, W / 8, W / 8)
    // a ball of takoyaki on a stick, with sauce and flakes
    g.strokeStyle = '#e9c27c'; g.lineWidth = W * 0.035; g.lineCap = 'round'
    g.beginPath(); g.moveTo(W * 0.62, H * 0.08); g.lineTo(W * 0.62, H * 0.95); g.stroke()
    for (const y of [0.24, 0.8]) {
      g.fillStyle = '#d98f45'; g.beginPath(); g.arc(W * 0.62, H * y, W * 0.2, 0, 7); g.fill()
      g.fillStyle = '#7c3d1f'; g.beginPath(); g.arc(W * 0.62, H * y, W * 0.2, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(W * 0.72, H * y + W * 0.09, W * 0.62, H * y + W * 0.02); g.quadraticCurveTo(W * 0.52, H * y + W * 0.1, W * 0.42, H * y); g.fill()
      g.fillStyle = '#7fc25a'; for (let i = 0; i < 7; i++) g.fillRect(W * (0.5 + i * 0.035), H * y - W * (0.08 + 0.05 * Math.sin(i * 3)), W * 0.024, W * 0.013)
    }
    words(g, 'たこ焼き', W * 0.62, H * 0.52, W * 0.2, '#ffe04a', { round: [[0.34, '#ffffff'], [0.24, '#20150f']] })
  }, '#7fb2ea')
  lit(m, -0.1, 0.465, 0.232, 0.6, -4.15, 360, (g, W, H) => {
    g.fillStyle = '#1b84e2'
    g.fillRect(0, 0, W, H)
    words(g, 'I Love Osaka', W * 0.6, H * 0.3, H * 0.2, '#ffffff', { font: 'Arial, sans-serif' })
    words(g, 'おいしい牛乳', W * 0.6, H * 0.67, H * 0.27, '#ffffff')
  }, '#4a9cec')
  lit(m, 0.02, 0.64, 0.225, 0.715, -4.1, 420, (g, W, H) => {
    g.fillStyle = '#7d1c2c'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#ff9d2e'; g.fillRect(0, H * 0.86, W, H * 0.14)
    words(g, 'カフェ', W * 0.28, H * 0.43, H * 0.42, '#ffffff')
    words(g, 'コーヒー', W * 0.75, H * 0.45, H * 0.3, '#ffe3b8')
  }, '#c96a4c', { glow: 0.7 })
  lit(m, 0.905, -0.06, 1.12, 0.135, -4.3, 330, (g, W, H) => {
    g.fillStyle = '#c9b7ee'
    g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(255, 255, 255, 0.5)'
    for (let i = 0; i < 22; i++) for (let j = 0; j < 16; j++) { g.beginPath(); g.arc(((i + 0.5) * W) / 22, ((j + 0.5) * H) / 16, W * 0.008, 0, 7); g.fill() }
    words(g, '道頓堀', W * 0.42, H * 0.6, W * 0.26, '#3a2fb8')
  }, '#b9a2e8')
  lit(m, 0.9, 0.17, 1.12, 0.4, -4.3, 330, (g, W, H) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#ffe32e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.85); g.quadraticCurveTo(W * 0.3, H * 0.75, 0, H * 0.42); g.fill()
    words(g, 'いか焼き', W * 0.4, H * 0.2, W * 0.16, '#2f8fd8')
    words(g, '元祖', W * 0.4, H * 0.46, W * 0.27, '#e23b2e')
  }, '#f7e27a')
  lit(m, 0.915, 0.44, 1.12, 0.67, -4.2, 330, (g, W, H) => {
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, '#0f5fd0'); f.addColorStop(1, '#0a3f9c')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#9fd8ff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.5; g.beginPath(); g.arc(W * ((i * 0.618) % 1), H * ((i * 0.377) % 1), W * 0.012, 0, 7); g.fill() }
    g.globalAlpha = 1
    words(g, 'ラーメン', W * 0.4, H * 0.5, W * 0.19, '#ffffff')
  }, '#2f74dc')
  lit(m, 0.925, 0.7, 1.12, 0.77, -4.1, 380, (g, W, H) => { g.fillStyle = '#ffd94a'; g.fillRect(0, 0, W, H); words(g, '串かつ', W * 0.34, H * 0.52, H * 0.6, '#3a2415') }, '#f2c84c', { glow: 0.75 })
}

function walls(m, rand) {
  m.box(20, 9, 1, { at: [0, -0.6, -6.1], c: '#4d4c58', r: 0.02 })
  for (const [x0, x1, c] of [[-0.2, 0.27, '#8b8480'], [0.87, 1.2, '#5b5860']]) { const a = at(x0, 0.5, -4.6)[0], b = at(x1, 0.5, -4.6)[0]; m.box(b - a, 8, 1, { at: [(a + b) / 2, -0.6, -5], c, r: 0.02 }) }
  // pipes and boxes between the signs
  for (const px of [0.262, 0.282, 0.865, 0.885]) m.cyl(0.03, 0.03, 7, { at: [at(px, 0.5, -4.4)[0], -0.5, -4.4], c: '#6f6c74', sides: 9 })
  for (const [px, py] of [[0.2, 0.755], [0.1, 0.755]]) { const p = at(px, py, -4.2); m.box(0.34, 0.2, 0.24, { mid: true, at: p.slice(0, 3), c: '#c9c6be', r: 0.02 }) }
}

// the stone wall of the bridge, right behind her
function bridge(m, rand) {
  const Z = -0.22, top = 0.46
  m.box(8, 0.1, 5, { at: [0, -0.15, 0.6], c: '#6e6d74', r: 0.01 })
  for (let i = 0; i < 5; i++) {
    const x = -1.55 + i * 0.74
    for (const [y, h] of [[-0.05, 0.3], [0.258, 0.12]]) m.box(0.728, h, 0.2, { at: [x, y, Z - 0.1], c: ['#8d8a8c', '#979496', '#858286'][(i + (h > 0.2 ? 1 : 0)) % 3], r: 0.012 })
    m.box(0.732, 0.09, 0.34, { at: [x, top - 0.08, Z - 0.1], c: '#a19da0', r: 0.036, gloss: 0.5 })
  }
  for (let i = 0; i < 500; i++) m.ball([0.0045, 0.0045, 0.001], { at: [(rand() - 0.5) * 2.2, rand() * 0.37, Z + 0.0005], c: ['#6a686c', '#bab6b8', '#54525a'][i % 3], detail: 0 })
}
