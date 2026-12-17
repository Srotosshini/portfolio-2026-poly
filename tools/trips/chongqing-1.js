// Chongqing: under the train that goes straight through a block of flats, at Liziba.
import { girl } from '../../src/poly/girl.js'
import { lerp, mulberry } from '../../src/poly/kit.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.55, z: 3.3, lx: 0.02, ly: 0.9, fov: 27, day: 0.92, sun: 1.5 }
const CN = '"Microsoft YaHei", "Noto Sans SC", sans-serif'

export function build(m) {
  const rand = mulberry(21)
  m.box(12, 0.1, 9, { at: [0, -0.5, -4], c: '#b9b4b0', r: 0.01 })
  m.at([0.74, -0.4, -3.1], { ry: -0.5 }, () => station(m, rand))
  m.at([-1.72, -0.4, -4.4], { ry: 0.3 }, () => flats(m, rand))
  m.at([0.44, 1.17, -3.3], { ry: 0.76 }, () => train(m))
  hill(m, rand)
  // everybody else, with their fans
  for (const [x, z, c, s] of [[-0.95, -0.9, '#f3efe6', 1], [-0.6, -1.3, '#e8a6b8', 0.95], [0.75, -1.1, '#f7f7f4', 1.05], [1.02, -0.8, '#e2573c', 1], [0.5, -1.6, '#5b86b0', 0.9], [-0.35, -1.7, '#e9c14a', 0.9], [1.25, -1.5, '#86b06c', 0.95]])
    m.at([x, -0.5, z], { s }, () => {
      m.cyl(0.14, 0.1, 0.62, { c, sides: 10, r: 0.05 })
      m.ball(0.105, { at: [0, 0.72, 0], c: '#dfae8c', detail: 2 })
      m.ball([0.115, 0.095, 0.115], { at: [0, 0.755, -0.02], c: '#2a201e', detail: 2 })
    })
  m.at([0.62, 0.17, 0.12], { rz: -0.1, ry: -0.2 }, () => fan(m, 0.33, 'city', '#1f1a1c'))
  m.at([-0.55, 0.16, 0.02], { rz: 0.1, ry: 0.22 }, () => fan(m, 0.3, 'pandas', '#e8c988'))
  m.at([-0.02, -0.17, 0.2], { ry: 0.12, s: 1.08 }, () => girl(m, { wear: 'frills', dress: '#dd2438', arms: 'down', glasses: false, head: { ry: -0.12, rx: -0.1, rz: 0.12 } }))
}

// A window, its frame, and what hangs under it.
function pane(m, x, y, w, h, z = 0) {
  m.box(w + 0.02, h + 0.02, 0.02, { at: [x, y - 0.01, z], c: '#f2efe8', r: 0.004, seg: 1 })
  m.box(w, h, 0.02, { at: [x, y, z + 0.006], c: '#5d7894', r: 0.002, seg: 1, gloss: 0.8, vary: 0.2 })
  m.box(0.008, h, 0.01, { at: [x, y, z + 0.02], c: '#f2efe8', r: 0 })
}
// The station: shops and platforms below, homes on top.
function station(m, rand) {
  const W = 1.35, D = 1.9, H = 2.12
  m.box(W, H, D, { at: [0, 0, -D / 2], c: '#eeb98e', r: 0.015 })
  // where the train goes in
  m.box(0.54, 0.66, 0.04, { at: [-0.36, 1.3, 0], c: '#2c2527', r: 0.01 })
  m.box(0.58, 0.035, 0.09, { at: [-0.36, 1.96, 0.02], c: '#d8a27a', r: 0.008 })
  for (const [x, y] of [[0.06, 1.62], [0.06, 1.16], [-0.5, 0.84], [-0.2, 0.84], [0.06, 0.84], [-0.2, 0.5], [0.06, 0.5]]) pane(m, x, y, 0.12, 0.17)
  // its name, down the corner
  const name = m.drawing(0.3, 1.02, 900, (g, w, h) => {
    g.fillStyle = '#eeb98e'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#12806f'
    const k = h / 1.02
    g.beginPath()
    for (const [x, y] of [[0.03, 0.12], [0.09, 0.02], [0.28, 0.02], [0.2, 0.12]]) g.lineTo(x * k, y * k)
    g.fill()
    g.fillStyle = '#eeb98e'
    for (const x of [0.105, 0.165]) (g.beginPath(), g.moveTo(x * k, 0.12 * k), g.lineTo((x + 0.035) * k, 0.045 * k), g.lineTo((x + 0.05) * k, 0.045 * k), g.lineTo((x + 0.018) * k, 0.12 * k), g.fill())
    g.fillStyle = '#12806f'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `900 ${0.175 * k}px ${CN}`
    ;[...'李子坝站'].forEach((c, i) => g.fillText(c, 0.11 * k, (0.27 + i * 0.205) * k))
    g.save()
    g.translate(0.245 * k, 0.575 * k)
    g.rotate(Math.PI / 2)
    g.font = `800 ${0.078 * k}px "Arial", sans-serif`
    g.fillText('Liziba Station', 0, 0, 0.76 * k)
    g.restore()
  }, '#eeb98e')
  m.skin(1, 1, (u, v) => [0.28 + u * 0.3, 0.94 + v * 1.02, 0.008], { c: '#ffffff', uv: name })
  // the side with the shop windows, orange and white
  m.at([W / 2, 0, 0], { ry: Math.PI / 2 }, () => {
    m.box(0.05, H, 0.05, { at: [0.02, 0, 0], c: '#fbf6ee', r: 0.012 })
    for (let j = 0; j < 5; j++) {
      const y = 0.2 + j * 0.4
      m.box(D, 0.05, 0.08, { at: [D / 2, y - 0.08, 0.02], c: '#f6f1ea', r: 0.008 })
      m.box(D, 0.02, 0.1, { at: [D / 2, y - 0.03, 0.02], c: '#e8743c', r: 0.004 })
      for (let i = 0; i < 5; i++) {
        m.box(0.28, 0.27, 0.03, { at: [0.24 + i * 0.36, y, 0], c: '#a9bccb', r: 0.006, seg: 1, gloss: 0.8, vary: 0.12 })
        for (const x of [-0.07, 0.02, 0.1]) m.box(0.012, 0.27, 0.012, { at: [0.24 + i * 0.36 + x, y, 0.03], c: '#ffffff', r: 0 })
        m.box(0.04, 0.3, 0.06, { at: [0.06 + i * 0.36, y, 0.01], c: '#ef8a4e', r: 0.006 })
      }
    }
  })
  // the homes
  m.at([0.06, H, -0.12], {}, () => {
    const w = 1.14, h = 1.75, d = 1.5
    m.box(w, h, d, { at: [0, 0, -d / 2], c: '#a5cdbd', r: 0.01 })
    m.box(0.42, 0.3, d, { at: [0.36, h - 0.02, -d / 2], c: '#a5cdbd', r: 0.01 })
    for (let j = 0; j < 7; j++) {
      const y = 0.1 + j * 0.235
      pane(m, -0.06, y, 0.09, 0.13)
      pane(m, 0.16, y, 0.15, 0.14)
      m.box(0.06, 0.045, 0.04, { at: [0.2 - (j % 2) * 0.09, y - 0.055, 0.02], c: '#f5f3ee', r: 0.008, seg: 1 })
      for (const x of [-0.3, 0.42]) m.box(0.035, 0.035, 0.012, { at: [x, y + 0.04, 0], c: '#57756f', r: 0 })
      m.box(0.1, 0.018, 0.05, { at: [-w / 2, y - 0.02, 0], c: '#c3b49f', r: 0.004 })
      if (j === 2 || j === 5) m.box(w + 0.03, 0.03, 0.03, { at: [0, y - 0.075, 0], c: '#c3b49f', r: 0.006 })
      // balconies down the other side
      m.at([w / 2, 0, 0], { ry: Math.PI / 2 }, () => {
        m.box(d, 0.025, 0.12, { at: [d / 2, y - 0.06, 0.03], c: '#d6c3a2', r: 0.004 })
        for (let i = 0; i < 4; i++) {
          const x = 0.2 + i * 0.36
          pane(m, x, y, 0.2, 0.13, 0.01)
          if (rand() < 0.6) m.box(0.22, 0.08, 0.09, { at: [x, y - 0.045, 0.05], c: ['#9c8f88', '#c9b9a2', '#8d9aa0'][Math.floor(rand() * 3)], r: 0.006, seg: 1 })
          if (rand() < 0.5) m.box(0.07, 0.05, 0.05, { at: [x + 0.15, y, 0.04], c: '#f5f3ee', r: 0.008, seg: 1 })
        }
      })
    }
    for (let i = 0; i < 7; i++) m.ball(0.035 + rand() * 0.03, { at: [-0.5 + i * 0.075, 0.02, 0.07], c: i === 3 ? '#d864a8' : '#6da55e', detail: 1, flat: true })
  })
}
// Older flats, away behind the track.
function flats(m, rand) {
  m.box(1.5, 4.1, 1.2, { c: '#cbbba6', r: 0.01 })
  for (let j = 0; j < 12; j++) {
    const y = 0.9 + j * 0.27
    m.box(1.54, 0.03, 1.26, { at: [0, y - 0.06, 0.01], c: '#a3927f', r: 0.004, seg: 1 })
    for (let i = 0; i < 5; i++) {
      pane(m, -0.6 + i * 0.3, y, 0.19, 0.14, 0.605)
      if (rand() < 0.55) m.box(0.23, 0.09, 0.09, { at: [-0.6 + i * 0.3, y - 0.05, 0.66], c: ['#8c7c70', '#a89a8c', '#7f8f9a'][Math.floor(rand() * 3)], r: 0.006, seg: 1 })
    }
  }
}

// The train: local x runs towards the station.
function train(m) {
  const L = 0.98, H = 0.36, Z = 0.17
  for (let k = 0; k < 3; k++)
    m.at([-0.4 - k * (L + 0.035), 0, 0], {}, () => {
      m.box(L, H * 0.64, Z * 2, { at: [0, H * 0.36, 0], c: '#fbfbf8', r: 0.035, seg: 3, gloss: 0.5 })
      m.box(L, H * 0.44, Z * 2 - 0.012, { at: [0, -0.02, 0], c: '#c9cfd6', r: 0.02, gloss: 0.4 })
      for (const x of [-0.3, 0.3]) m.box(0.34, 0.14, Z * 2 + 0.006, { at: [x, -0.1, 0], c: '#a8b0ba', r: 0.04, seg: 3 })
      m.box(L - 0.05, 0.02, Z * 2 - 0.05, { at: [0, H - 0.008, 0], c: '#57b85c', r: 0.008 })
      m.tube([[-L / 2 + 0.01, 0.235, Z + 0.001], [-0.2, 0.165, Z + 0.001], [0.2, 0.15, Z + 0.001], [L / 2 - 0.01, 0.165, Z + 0.001]], 0.0105, { c: '#3fb04f', sides: 6, n: 16 })
      for (const x of [-0.36, -0.13, 0.13, 0.36]) m.box(0.12, 0.085, 0.012, { at: [x, 0.218, Z], c: '#34495a', r: 0.005, gloss: 0.9 })
      for (const x of [-0.245, 0.245]) {
        m.box(0.088, 0.16, 0.006, { at: [x, 0.15, Z + 0.001], c: '#e6ebee', r: 0.003, seg: 1 })
        for (const q of [-0.021, 0.021]) m.box(0.03, 0.085, 0.01, { at: [x + q, 0.212, Z + 0.001], c: '#34495a', r: 0.003, seg: 1, gloss: 0.9 })
      }
      m.box(0.04, H * 0.8, Z * 1.7, { at: [L / 2 + 0.017, 0.02, 0], c: '#3b3d44', r: 0.005, seg: 1 })
    })
  // the beams it sits on, and the post under them
  for (const z of [0, -0.52]) {
    m.box(4, 0.15, 0.15, { at: [-1.8, -0.2, z], c: '#b5aca0', r: 0.01 })
    m.box(4, 0.02, 0.19, { at: [-1.8, -0.235, z], c: '#8e867c', r: 0.004 })
  }
  for (const x of [-1.02, -2.7]) {
    m.box(0.2, 0.14, 0.86, { at: [x, -0.36, -0.26], c: '#d0c8bd', r: 0.02 })
    m.box(0.2, 1.7, 0.26, { at: [x, -2.0, -0.26], c: '#efebe4', r: 0.03 })
  }
}

function hill(m, rand) {
  for (let i = 0; i < 46; i++) {
    const t = rand(), x = -2 + t * 1.75, top = lerp(0.95, 0.12, t ** 0.8)
    const y = -0.2 + rand() * (top + 0.1)
    m.ball(0.14 + rand() * 0.12, { at: [x, y, -2.3 - (y + 0.2) * 0.7 + rand() * 0.2], c: ['#6ea552', '#86b65d', '#5a9149', '#9ac267'][i % 4], detail: 1, flat: true, chip: 0.07 })
  }
  // the painted wall at the foot of it
  const art = m.drawing(1.9, 0.62, 500, (g, w, h) => {
    g.fillStyle = '#f0e2bd'
    g.fillRect(0, 0, w, h)
    const P = (c, ...p) => ((g.fillStyle = c), g.beginPath(), p.forEach(([x, y]) => g.lineTo(x * w, y * h)), g.fill())
    P('#f2c14e', [0, 0.1], [0.3, 0], [0.5, 0.35], [0.2, 0.5])
    P('#6fb3cf', [0.04, 0.5], [0.22, 0.35], [0.42, 0.55], [0.36, 1], [0, 1])
    P('#3f7fa8', [0.12, 0.62], [0.26, 0.5], [0.32, 1], [0.1, 1])
    P('#8fd0d8', [0.5, 0.3], [0.8, 0.2], [0.86, 0.8], [0.56, 0.9])
    P('#ef8f5a', [0.62, 0.45], [0.74, 0.4], [0.72, 0.75], [0.6, 0.72])
    P('#f2c14e', [0.85, 0.1], [1, 0], [1, 0.6], [0.88, 0.5])
  }, '#e9d9ae')
  m.at([-1.22, -0.4, -1.72], { ry: 0.12 }, () => {
    m.box(1.9, 0.62, 0.06, { at: [0, 0, -0.035], c: '#e9d9ae', r: 0.008 })
    m.skin(1, 1, (u, v) => [-0.95 + u * 1.9, v * 0.62, 0], { c: '#ffffff', uv: art })
    m.box(1.94, 0.035, 0.13, { at: [0, 0.62, -0.02], c: '#8d98a4', r: 0.008 })
  })
}

// A paper fan on sticks, and the hand that holds it. Its picture is bent round it.
function fan(m, r, kind, sticks) {
  const A = 2.35, inner = 0.42
  const art = m.drawing(1, 0.42, 1100, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, w, 0)
    kind === 'city' ? (f.addColorStop(0, '#f6a03c'), f.addColorStop(0.5, '#ee5a2c'), f.addColorStop(1, '#e8472a')) : (f.addColorStop(0, '#d92b34'), f.addColorStop(1, '#e0353a'))
    g.fillStyle = f
    g.fillRect(0, 0, w, h)
    const O = (c, x, y, a, b = a) => ((g.fillStyle = c), g.beginPath(), g.ellipse(x * w, y * h, a * h, b * h, 0, 0, 7), g.fill())
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (kind === 'city') {
      for (const [x, y, q, c] of [[0.06, 0.6, 0.26, '#3f8fbf'], [0.13, 0.3, 0.2, '#f4d25a'], [0.2, 0.68, 0.24, '#58a860'], [0.3, 0.3, 0.2, '#e03434'], [0.36, 0.66, 0.2, '#f2e2c4'], [0.26, 0.5, 0.15, '#2f5f9a']]) O(c, x, y, q)
      for (const [x, y] of [[0.1, 0.6], [0.31, 0.3], [0.22, 0.7]]) (O('#ffffff', x, y, 0.07), O('#22181a', x, y, 0.035))
    } else for (const x of [0.12, 0.25]) {
      O('#22181a', x - 0.035, 0.36, 0.06); O('#22181a', x + 0.035, 0.36, 0.06); O('#22181a', x, 0.76, 0.18, 0.2); O('#ffffff', x, 0.5, 0.17, 0.15); O('#22181a', x - 0.025, 0.49, 0.035, 0.045); O('#22181a', x + 0.025, 0.49, 0.035, 0.045); O('#22181a', x, 0.57, 0.022, 0.016)
    }
    g.fillStyle = '#ffffff'
    g.font = `900 ${h * 0.68}px ${CN}`
    for (const [c, x] of kind === 'city' ? [['重', 0.58], ['庆', 0.83]] : [['重', 0.55], ['庆', 0.78]]) (g.save(), g.translate(x * w, h * 0.52), g.scale(0.8, 1), g.fillText(c, 0, 0), g.restore())
    g.fillStyle = kind === 'city' ? '#22181a' : '#8e1a22'
    g.fillRect(0, 0, w, h * 0.035)
  }, '#e8552f')
  const on = (a, q, lift = 0) => [Math.sin(a) * q * r, Math.cos(a) * q * r, lift]
  m.skin(64, 4, (u, v) => on((u - 0.5) * A, lerp(inner, 1, v), 0.006 * Math.cos(u * Math.PI * 32)), { c: '#ffffff', uv: art, two: true, thick: 0.001 })
  for (let i = 0; i <= 15; i++) {
    const a = (i / 15 - 0.5) * A
    m.tube([on(a, 0.02, -0.006), on(a, inner + 0.06, -0.006)], 0.0045 * (r / 0.4) * 1.3, { c: sticks, sides: 5, n: 1 })
  }
  m.at([0, -0.015, 0.01], {}, () => {
    m.ball([0.05, 0.042, 0.036], { c: '#e2b08e', detail: 2 })
    for (const y of [-0.02, 0, 0.02]) m.tube([[-0.042, y, 0.014], [0, y - 0.002, 0.036], [0.036, y - 0.004, 0.026]], 0.012, { c: '#e2b08e', sides: 7, n: 5 })
    m.tube([[0.02, -0.02, -0.005], [0.12, -0.16, -0.03], [0.2, -0.36, -0.05]], (t) => lerp(0.032, 0.05, t), { c: '#e2b08e', sides: 10, n: 8 })
  })
}
