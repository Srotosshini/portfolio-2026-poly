// Kyoto, the fourth photo: among the red gates at Fushimi Inari.
import { girl } from '../../src/poly/girl.js'
import { lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.84, z: 3.7, lx: 0, ly: 0.86, fov: 27, day: 0.9, sun: 1.3 }
export const sky = ['#8fbf6f', '#5f9150']
const JP = 'KaiTi, "Yu Mincho", "MS Mincho", "Noto Serif JP", serif'
const REDS = ['#f0532a', '#ec4c28', '#f2603a', '#ee7a66']
const SAYS = ['奉納 開運招福', '令和元年十二月吉日建之', '奉納 家内安全', '令和四年四月吉日建之', '奉納 学業成就', '平成二十七年二月吉日建之']

// the path goes up a little, and bends
const bend = (z) => [0.018 * Math.max(0, -z - 3) ** 1.35, 0.028 * Math.max(0, -z)]

export function build(m) {
  const rand = mulberry(44)
  path(m, rand)
  let z = 0.7
  for (let i = 0; i < 24; i++) { gate(m, z, i, rand); z -= 0.62 + (i < 3 ? 0.22 : 0) }
  m.ball(0.05, { at: [bend(z)[0] - 0.05, bend(z)[1] + 0.95, z + 0.5], c: '#ff5a2e', glow: 1.4, group: 0, detail: 2 })
  m.box(6, 5, 0.2, { at: [0, 0, z - 0.6], c: '#33241f', r: 0 })
  trees(m, rand)
  m.light({ at: [0, 2.2, 3.3], dir: [0, -0.5, -1], w: 1.6, h: 0.8, c: '#fff0dc', power: 6.5, rays: 60 })
  for (const q of [-1.4, -4.2, -7.4]) m.light({ at: [0, 2.5, q], dir: [0, -1, 0.1], w: 0.9, h: 0.5, c: '#ffe3c0', power: 2, rays: 40 })
  m.at([0.27, 0, 0.5], { ry: -2.02, s: 0.84 }, () => girl(m, { wear: 'gown', dress: '#fdfaf4', arms: 'brow', long: true, behind: true, glasses: false, hair: '#241a18', tips: '#3a2822', head: { rx: -0.2, ry: 0.06, rz: 0.04 } }))
}

function gate(m, z, i, rand) {
  const [cx, cy] = bend(z), W = 0.83 + 0.02 * Math.sin(i * 2), H = [1.8, 1.62, 1.56][i] ?? 1.5 + 0.04 * Math.sin(i * 1.7), c = REDS[i % 5 === 3 ? 3 : i % 3], r = 0.092
  m.at([cx, cy, z], { rz: (rand() - 0.5) * 0.012 }, () => {
    for (const s of [-1, 1]) {
      const lean = -s * 0.018
      m.cyl(0.15, 0.125, 0.07, { at: [s * W, -0.05, 0], c: '#b3aea6', sides: 16, r: 0.02 })
      m.cyl(r + 0.014, r + 0.012, 0.34, { at: [s * W, 0, 0], c: '#2b2a30', sides: 20, r: 0.008, gloss: 0.4 })
      m.tube([[s * W, 0.32, 0], [s * W + lean, H + 0.12, 0]], r, { c, sides: 22, n: 1, gloss: 0.35 })
      // what is written on it
      if (i < 6) {
        const text = SAYS[(i * 2 + (s > 0 ? 1 : 0)) % 6], h = H - 0.86
        const uv = m.drawing(0.285, h, 620, (g, w, q) => {
          g.fillStyle = c
          g.fillRect(0, 0, w, q)
          g.fillStyle = '#221715'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          const size = Math.min(w * 0.37, ((q * 0.86) / text.length) * 0.96)
          g.font = `700 ${size}px ${JP}`
          ;[...text].forEach((ch, k) => g.fillText(ch, w / 2, q * 0.07 + (k + 0.5) * ((q * 0.86) / text.length)))
        }, c)
        const turn = -s * 0.3
        m.skin(18, 1, (u, v) => { const a = turn + (u - 0.5) * 3.1; return [s * W + lean * ((0.04 + v * h) / (H - 0.2)) + Math.sin(a) * (r + 0.0016), 0.36 + v * h, Math.cos(a) * (r + 0.0016)] }, { c: '#ffffff', uv, bounce: c, gloss: 0.35 })
      }
      m.extrude([[-0.075, 0], [0.075, 0], [0.075, 0.02], [-0.075, 0.07]].map(([a, b]) => [s < 0 ? -a : a, b]), 0.06, { at: [s * (W - r - 0.07), H - 0.244, -0.03], c, r: 0.004 })
    }
    // the lower beam through it, the strut, and the two top beams, curving up at their ends
    m.box(W * 2 + 0.16, 0.155, 0.075, { at: [0, H - 0.4, 0], c, r: 0.008 })
    m.box(0.135, 0.3, 0.08, { at: [0, H - 0.25, 0], c, r: 0.008 })
    const rise = (x) => 0.05 * Math.abs(x / 1.15) ** 3
    m.skin(16, 1, (u, v) => { const x = (u - 0.5) * 2.3; return [x, H + 0.04 + rise(x) + v * 0.11, 0.055] }, { c })
    m.skin(16, 1, (u, v) => { const x = (u - 0.5) * 2.3; return [x, H + 0.04 + rise(x), -0.06 + v * 0.115].map((q, k) => (k === 2 ? 0.055 - v * 0.115 : q)) }, { c: mix(c, '#7c1f12', 0.25), two: true, thick: 0.002 })
    m.skin(16, 1, (u, v) => { const x = (u - 0.5) * 2.46; return [x, H + 0.15 + rise(x) + v * 0.06, 0.085] }, { c: '#38363d' })
    m.skin(16, 1, (u, v) => { const x = (u - 0.5) * 2.46; return [x, H + 0.15 + rise(x), 0.085 - v * 0.17] }, { c: '#38363d', two: true, thick: 0.002 })
  })
}

function path(m, rand) {
  m.skin(30, 60, (u, v) => { const z = lerp(2.4, -18, v), [x, y] = bend(z); return [x + (u - 0.5) * 7, y - 0.06 + 0.03 * Math.sin(u * 40) * Math.sin(v * 70), z] }, { c: (x, y, z) => mix('#6a5a48', '#6f8a45', 0.5 + 0.5 * Math.sin(x * 7 + z * 5) * Math.sin(x * 3 - z * 2)), flat: true })
  let z = 2
  for (let j = 0; j < 46; j++) {
    const d = 0.36 + rand() * 0.08, [cx, cy] = bend(z)
    let x = -0.52
    while (x < 0.5) {
      const w = Math.min(0.28 + rand() * 0.26, 0.54 - x)
      m.box(w - 0.016, 0.05, d - 0.016, { at: [cx + x + w / 2, cy - 0.05, z], c: ['#a7a59f', '#96958f', '#b4b1a9', '#8d8b87'][Math.floor(rand() * 4)], r: 0.008, seg: 1, vary: 0.06 })
      x += w
    }
    for (const s of [-1, 1]) m.box(0.1, 0.07, d - 0.014, { at: [cx + s * 0.6, cy - 0.05, z], c: '#bcb9b1', r: 0.01, seg: 1 })
    z -= d
  }
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, q = 1.6 - rand() * 5; m.ball([0.05 + rand() * 0.04, 0.035, 0.05], { at: [s * (0.72 + rand() * 0.35), bend(q)[1] - 0.01, q], c: ['#8f8a80', '#7fa04d', '#a39d92'][i % 3], detail: 1, flat: true }) }
}

function trees(m, rand) {
  for (let i = 0; i < 150; i++) {
    const z = 0.6 - rand() * 9, s = rand() > 0.5 ? 1 : -1, up = rand()
    m.ball(0.22 + rand() * 0.2, { at: [up > 0.45 ? (rand() - 0.5) * 3.6 : s * (1.5 + rand()), up > 0.45 ? 2.0 + rand() * 0.8 + bend(z)[1] : 0.3 + rand() * 1.9, up > 0.45 ? z - 0.6 : z], c: ['#5c9a47', '#72b255', '#4a843c', '#8cc764'][i % 4], detail: 1, flat: true, chip: 0.1 })
  }
}
