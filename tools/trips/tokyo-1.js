// Tokyo: at the crossing in Shinjuku, looking up at the enormous cat.
import { girl } from '../../src/poly/girl.js'
import { circle, lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 4096
export const camera = { x: 0, y: 0.86, z: 3.75, lx: 0, ly: 1.1, fov: 26, day: 0.95, sun: 1.1 }
export const sky = ['#dbe6f2', '#f7f9fc']
const at = on(camera)
const JP = '"Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif'

export function build(m) {
  const rand = mulberry(17)
  m.box(40, 0.1, 34, { at: [0, -0.1, -13], c: '#85868c', r: 0.01 })
  crossing(m)
  shop(m, rand)
  strip(m)
  // pale blocks behind it
  for (const [x, z, w, top, c] of [[0.96, -15, 4, 0.02, '#d5d7da'], [0.9, -16, 5, -0.2, '#c6c8cc'], [0.55, -17, 6, -0.08, '#d9dadc']]) {
    const p = at(x, top, z)
    m.box(w, p[1], 2, { at: [p[0], 0, z - 1], c, r: 0.04 })
    for (let j = 0; j < 12; j++) m.box(w + 0.02, 0.03, 0.02, { at: [p[0], p[1] - 0.4 - j * 0.55, z + 0.005], c: mix(c, '#8d9098', 0.35), r: 0 })
  }
  eatery(m)
  tree(m, rand)
  crowd(m, rand)
  signal(m)
  taxi(m)
  // the post with chains, at the near corner
  const p = at(0.035, 0.96, -0.35)
  m.box(0.09, 0.5, 0.09, { at: [p[0], p[1] - 0.33, p[2]], c: '#7a6e66', r: 0.012 })
  for (let i = 0; i < 9; i++) m.at([p[0] + 0.05 + i * 0.033, p[1] + 0.1 - i * 0.032 + i * i * 0.0012, p[2]], { rz: -0.75 + i * 0.07, rx: i % 2 ? 1.3 : 0.1 }, () => m.tube(circle(1, 12).map(([a, b]) => [a * 0.026, b * 0.014, 0]), 0.0055, { closed: true, n: 14, sides: 6, c: '#b9bec6', gloss: 0.9 }))
  m.at([0.0, 0, 0.1], { ry: -1.72 }, () => girl(m, { wear: 'plaid', dress: '#26407c', arms: 'down', behind: true, band: '#6a9bd8', glasses: false, hair: '#33221d', tips: '#5a3b2f', head: { rx: -0.27, ry: 0.16, rz: 0.0 } }))
}

function crossing(m) {
  const line = (x0, x1, z, d, y = 0.002) => m.box(x1 - x0, 0.006, d, { at: [(x0 + x1) / 2, y, z], c: '#f3f3f1', r: 0 })
  for (let i = 0; i < 7; i++) line(-5, 2.3, -1.7 - i * 0.62, 0.3)
  for (let i = 0; i < 12; i++) m.box(0.42, 0.006, 1.2, { at: [-6 + i * 0.95, 0.002, -7.6], ry: 0.3, c: '#f3f3f1', r: 0 })
  m.box(3, 0.006, 0.16, { at: [2.1, 0.002, -0.9], ry: 0.35, c: '#f3f3f1', r: 0 })
  m.box(30, 0.06, 5, { at: [0, 0, -11.3], c: '#c6c1ba', r: 0.02 })
  m.box(5, 0.062, 0.4, { at: [3.4, 0.002, -9.1], c: '#e9bf3f', r: 0.01 })
}

// ---- the corner shop, with the screen on top
const [X, , , K] = at(0.185, 0.6, -13)
function shop(m, rand) {
  const turn = 0.33, W = 0.66 * K, y1 = at(0.2, 0.325, -13)[1], y2 = at(0.2, -0.03, -13)[1]
  m.at([X, 0, -13], { ry: turn }, () => {
    m.box(W, y1, 4, { at: [W / 2, 0, -2], c: '#22262c', r: 0.02 })
    // glass, floor by floor, with blue rooms behind
    const glass = (x, y, w, h, c) => m.box(w, h, 0.03, { at: [x, y, 0.01], c, r: 0.01, seg: 1, gloss: 0.9, vary: 0.06 })
    const n = 9, w = (W * 0.97) / n
    for (let i = 0; i < n; i++) {
      const x = W * 0.015 + (i + 0.5) * w
      glass(x, y1 * 0.6, w * 0.9, y1 * 0.35, i % 4 === 1 ? '#86b7d6' : ['#33454f', '#45616f', '#3b525f'][i % 3])
      glass(x, y1 * 0.315, w * 0.9, y1 * 0.24, i % 3 ? '#7fb0d2' : '#4c7085')
      if (i !== 4) glass(x, 0.15, w * 0.9, y1 * 0.15, '#9cc6e0')
      m.box(w * 0.9, 0.03, 0.02, { at: [x, y1 * 0.64, 0.04], c: '#ffe9bd', r: 0, glow: 0.5, group: 0 })
    }
    // the elephant inside: a big grey shape behind the glass
    m.ball([0.95, 0.95, 0.1], { at: [W * 0.42, y1 * 0.57, 0.02], c: '#5b666e', detail: 3 })
    m.ball([0.5, 0.62, 0.1], { at: [W * 0.47, y1 * 0.62, 0.05], c: '#6b777f', detail: 3 })
    m.ball([0.3, 0.1, 0.05], { at: [W * 0.4, y1 * 0.45, 0.07], c: '#c14b3c', detail: 2 })
    const sign = (text, sw, sh, x, y, o = {}) => {
      const uv = m.drawing(sw, sh, 800 / sw, (g, w, h) => {
        g.fillStyle = '#1c2026'
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#f4fbff'
        g.font = `900 ${h * 0.86}px "Arial Black", Arial, sans-serif`
        g.textBaseline = 'middle'
        const c = [...text], gap = w / c.length
        if (o.apart) { g.textAlign = 'center'; c.forEach((q, i) => g.fillText(q, (i + 0.5) * gap, h * 0.54)) } else { g.textAlign = 'left'; g.scale(Math.min(1, (w * 0.98) / g.measureText(text).width), 1); g.fillText(text, 0, h * 0.54) }
      }, '#1c2026')
      m.plane(sw, sh, { mid: true, at: [x, y, 0.045], c: '#ffffff', uv, glow: 0.5, group: 0, bounce: '#3a4048' })
    }
    sign('BLUEELEPHANT', W * 0.92, 0.3, W * 0.5, y1 * 0.915, { apart: true })
    sign('BLUE ELEPHANT', W * 0.62, 0.34, W * 0.35, y1 * 0.262)
    // ---- the screen: a pale room, with someone in it
    m.at([0, y1 + 0.06, 0], {}, () => {
      const H = y2 - y1, side = '#cfc5d8', lit = { glow: 0.22, group: 0 }
      m.box(W + 0.5, H + 0.1, 0.3, { at: [W / 2 - 0.12, 0, -1.1], c: '#e6dcec', r: 0.02, ...lit })
      m.box(W + 0.5, 0.2, 1.3, { at: [W / 2 - 0.12, H - 0.1, -0.45], c: '#f5eff8', r: 0.03, ...lit })
      m.box(0.2, H, 1.2, { at: [W + 0.06, 0, -0.5], c: side, r: 0.03, ...lit })
      m.box(W + 0.5, 0.16, 1.5, { at: [W / 2 - 0.12, -0.04, -0.4], c: '#f1eaf5', r: 0.03, ...lit })
      // (the shelf sticks out, where it has broken through)
      m.extrude([[-0.45, 0], [2.3, 0], [2.9, 0.5], [3.2, 0.1], [3.6, 0.1], [3.6, 1.2], [-0.45, 1.2]].map(([x, y]) => [x, -1.2 + y]).reverse().map(([x, y]) => [x, y]).reverse(), 0.2, { at: [0.15, -0.04, 0.02], rx: -Math.PI / 2, c: '#faf6fc', r: 0.03, ...lit })
      m.at([0, 0.16, 0.3], {}, () => cat(m, rand))
    })
    // the narrow side round the corner
    m.at([0, 0, 0], { ry: -1.15 }, () => {
      m.box(1.5, y1, 0.1, { at: [-0.75, 0, -0.05], c: '#2a2f36', r: 0.01 })
      for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) m.box(0.6, y1 / 6.8, 0.03, { at: [-0.4 - i * 0.68, 0.1 + (j * y1) / 6.1, 0.01], c: ['#6fa5c4', '#48606d', '#7fb5d3'][(i + j) % 3], r: 0.01, seg: 1, gloss: 0.9 })
      m.box(1.5, H0(y2, y1), 0.1, { at: [-0.75, y1, -0.05], c: '#e2d9e8', r: 0.02 })
    })
  })
}
const H0 = (a, b) => a - b

// The cat. Calico: white underneath, orange and black on top.
const [WHITE, ORANGE, BLACK] = ['#fffaf4', '#e07a35', '#2b2523']
function cat(m, rand) {
  const fur = { gloss: 0.1, detail: 4, flat: true, chip: 0.035, glow: 0.06, group: 0 }
  const coat = (x0, y0) => (x, y, z) => {
    const [a, b] = [x + x0, y + y0]
    const low = b + 0.1 * Math.sin(a * 5 + 1) + z * -0.12
    if (low < 0.62 + 0.1 * Math.sin(a * 2.4)) return WHITE
    return Math.sin(a * 6.4 + 0.9 * Math.sin(b * 3.2) + 0.6) > 0.12 ? BLACK : ORANGE
  }
  const lump = (x, y, z, r, o = {}) => m.ball(r, { at: [x, y, z], c: coat(x, y), ...fur, ...o })
  // body, from the shoulders to the hips
  lump(2.0, 0.78, -0.12, [0.78, 0.66, 0.52])
  lump(2.7, 0.8, -0.1, [0.85, 0.68, 0.54])
  lump(3.5, 0.78, -0.1, [0.8, 0.74, 0.56])
  lump(3.72, 0.52, 0.22, [0.5, 0.56, 0.36])
  // paws: two in front, over the edge; one behind, hanging down
  for (const [x, z] of [[0.62, 0.35], [1.35, 0.42]]) {
    m.tube([[1.75, 0.5, 0.1], [x + 0.45, 0.22, z], [x, 0.17, z + 0.12]], (t) => lerp(0.28, 0.2, t), { c: WHITE, sides: 12, n: 12, ...fur })
    m.ball([0.24, 0.17, 0.22], { at: [x - 0.05, 0.16, z + 0.16], c: WHITE, ...fur, detail: 3 })
    for (const k of [-0.07, 0.07]) m.box(0.012, 0.09, 0.02, { at: [x - 0.05 + k, 0.1, z + 0.37], c: '#dcc9c0', r: 0.004, seg: 1 })
  }
  m.tube([[3.8, 0.4, 0.35], [3.5, 0.1, 0.55], [3.75, -0.2, 0.68]], (t) => lerp(0.3, 0.16, t), { c: WHITE, sides: 12, n: 12, ...fur })
  // the tail, up and round
  m.tube([[4.15, 0.85, 0.02], [4.5, 1.45, 0.1], [5.0, 1.62, 0.12], [5.45, 1.2, 0.14], [5.3, 0.6, 0.16], [4.75, 0.22, 0.2]], (t) => 0.205 * (1 - 0.35 * smooth(0.8, 1, t)), { c: (x, y) => (Math.sin(Math.atan2(y - 0.85, x - 4.8) * 7.5) > 0.1 ? ORANGE : BLACK), sides: 14, n: 70, ...fur })
  // collar
  m.at([1.36, 0.92, 0.16], { rz: 0.5, ry: -0.2, rx: 0.4, s: 0.96 }, () => {
    m.tube(circle(0.5, 30).map(([x, z]) => [x * 0.85, 0, z]), 0.052, { closed: true, n: 60, sides: 8, c: '#d9294a', gloss: 0.5 })
    for (let i = 0; i < 30; i++) m.ball(0.013, { at: [Math.cos(i * 0.2094) * 0.472, 0.0, Math.sin(i * 0.2094) * 0.552], c: '#ffe3ea', detail: 0 })
  })
  // the head
  m.at([1.02, 1.38, 0.34], { ry: -0.12, rz: -0.06, s: 1.18 }, () => {
    const face = (x, y, z) => {
      const blaze = 0.05 + 0.16 * smooth(0.12, -0.2, y) + 0.015 * Math.sin(y * 30)
      if (y < -0.12 + 0.05 * Math.sin(x * 11) || Math.abs(x + 0.02) < blaze) return z > -0.1 ? WHITE : x < 0 ? BLACK : ORANGE
      if (x < 0) return BLACK
      return Math.sin(x * 22 + y * 9) > 0.86 ? '#b9551f' : ORANGE
    }
    m.ball([0.5, 0.44, 0.42], { c: face, ...fur })
    m.twice((side) => {
      m.ball([0.17, 0.14, 0.13], { at: [0.11, -0.15, 0.36], c: WHITE, ...fur, detail: 3 })
      // ears
      m.at([0.31, 0.32, 0], { rz: -0.34, ry: 0.25 }, () => {
        m.lathe([[0.2, 0], [0.13, 0.17], [0.05, 0.32], [0, 0.37]], { s: [1, 1, 0.45], c: side < 0 ? '#d1703a' : BLACK, sides: 12, flat: true })
        m.lathe([[0.13, 0], [0.075, 0.15], [0, 0.28]], { at: [0, 0.02, 0.055], s: [1, 1, 0.35], c: '#e9a08e', sides: 10, flat: true })
      })
      // eyes: yellow, and not impressed
      m.at([0.2, 0.06, 0.375], { ry: 0.42, rx: -0.1 }, () => {
        m.ball([0.098, 0.085, 0.04], { c: '#1a1513', detail: 3 })
        m.ball([0.08, 0.068, 0.04], { at: [0, -0.004, 0.012], c: '#dcb63c', detail: 3, gloss: 0.9, glow: 0.15, group: 0 })
        m.ball([0.026, 0.055, 0.02], { at: [-0.004, -0.004, 0.044], c: '#14100f', detail: 2, gloss: 0.9 })
        m.ball([0.014, 0.016, 0.008], { at: [0.022, 0.024, 0.056], c: '#ffffff', detail: 1, glow: 0.5 })
        m.box(0.22, 0.06, 0.07, { mid: true, at: [0, 0.072, 0.022], rz: -0.14, c: side < 0 ? BLACK : '#c9692c', r: 0.028 })
      })
      for (const k of [0, 1, 2]) m.tube([[0.15, -0.13 - k * 0.035, 0.45], [0.4, -0.1 - k * 0.07, 0.48], [0.64, -0.12 - k * 0.1, 0.4]], 0.0055, { c: '#ffffff', sides: 4, n: 8 })
    })
    m.ball([0.062, 0.042, 0.04], { at: [0, -0.06, 0.47], c: '#d9747a', detail: 2, gloss: 0.5 })
    m.ball([0.075, 0.05, 0.05], { at: [0, -0.245, 0.41], c: '#7b2f35', detail: 2 })
    m.ball([0.05, 0.02, 0.04], { at: [0, -0.265, 0.43], c: '#f0939b', detail: 2 })
    m.ball([0.12, 0.06, 0.1], { at: [0, -0.31, 0.34], c: WHITE, ...fur, detail: 3 })
  })
  // an old microphone, for the interview
  m.at([0.98, 0.02, 0.98], { rx: 0.1 }, () => {
    m.cyl(0.13, 0.11, 0.04, { c: '#5d6068', sides: 22, gloss: 0.9 })
    m.cyl(0.03, 0.03, 0.2, { c: '#8b8f98', sides: 10, gloss: 0.9 })
    m.ball([0.1, 0.17, 0.09], { at: [0, 0.33, 0], c: '#a6abb5', detail: 3, gloss: 0.95 })
    for (let i = -2; i < 3; i++) m.box(0.012, 0.25, 0.02, { mid: true, at: [i * 0.036, 0.35, 0.082 - Math.abs(i) * 0.012], c: '#43464e', r: 0.005, seg: 1 })
    m.box(0.21, 0.035, 0.2, { mid: true, at: [0, 0.31, 0], c: '#6a6e77', r: 0.015, gloss: 0.9 })
  })
}

// ---- the thin building on the left, with a ladder of signs
function strip(m) {
  const z = -12.6, x0 = at(0.055, 0.5, z)[0], x1 = at(0.15, 0.5, z)[0]
  m.box(x1 - x0, 12, 1, { at: [(x0 + x1) / 2, 0, z - 0.55], c: '#ddd3c9', r: 0.02 })
  for (let j = 0; j < 10; j++) m.box((x1 - x0) * 0.62, 0.62, 0.03, { at: [x1 - (x1 - x0) * 0.38, 0.9 + j * 0.8, z - 0.03], c: ['#9fb8c8', '#f2c04a', '#88a7b6', '#f0f0ec', '#3d8c63'][j % 5], r: 0.015, seg: 1, gloss: 0.8 })
  const a = at(0.073, 0.5, z + 0.6)
  ;[['宝石', '#17804f', '#ffffff'], ['ブラリバ', '#f7f7f4', '#26418f'], ['喫茶', '#2f6fc9', '#ffffff'], ['カラオケ', '#f08a2c', '#fffbe9'], ['足つぼ', '#f5f2ee', '#c43d3d'], ['1F', '#f0c7d3', '#8d3a55']].forEach(([t, c, ink], i) => {
    const h = 0.95, uv = m.drawing(0.5, h, 170, (g, w, H) => {
      g.fillStyle = c
      g.fillRect(0, 0, w, H)
      g.fillStyle = ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const s = Math.min(w * 0.8, (H * 0.9) / t.length)
      g.font = `900 ${s}px ${JP}`
      if (t === '1F') g.fillText(t, w / 2, H / 2)
      else [...t].forEach((q, k) => g.fillText(q, w / 2, H / 2 + (k - (t.length - 1) / 2) * s * 1.02))
    }, c)
    m.box(0.5, h, 0.16, { at: [a[0], 6.9 - ((i + 2) % 6) * 1.0, z + 0.6], c: '#ffffff', uv, bounce: c, r: 0.015, glow: 0.08, group: 0 })
  })
  // the grey post right at the edge
  const p = at(0.012, 0.5, -3)
  m.cyl(0.13, 0.11, 6, { at: [p[0], 0, -3], c: '#a9a39c', sides: 16, r: 0.01 })
}

// ---- the stall: its great painted sign, lanterns all round, a striped awning
function eatery(m) {
  const [x, , z, k] = at(0.86, 0.5, -10.4), w = 0.17 * k, y0 = at(0.86, 0.635, -10.4)[1], h = at(0.86, 0.335, -10.4)[1] - y0
  m.at([x, 0, z], { ry: -0.16 }, () => {
    m.box(w * 1.25, y0 + h + 0.1, 1.6, { at: [0.1, 0, -0.9], c: '#d8cfc6', r: 0.02 })
    const uv = m.drawing(w, h, 380, (g, W, H) => {
      g.fillStyle = '#f7e3bd'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 28; i += 2) {
        g.fillStyle = '#f2a73a'
        g.beginPath()
        g.moveTo(W / 2, H * 0.62)
        for (const q of [i, i + 1]) g.lineTo(W / 2 + Math.cos((q / 28) * 6.283) * H, H * 0.62 + Math.sin((q / 28) * 6.283) * H)
        g.fill()
      }
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (const [y, t] of [[0.07, 'YATAIEN'], [0.925, 'SHINJUKU']]) {
        g.fillStyle = '#cf2f2f'
        g.fillRect(W * 0.08, H * (y - 0.045), W * 0.84, H * 0.09)
        g.fillStyle = '#fff4dc'
        g.font = `900 ${H * 0.06}px Arial, sans-serif`
        g.fillText(t, W / 2, H * y)
      }
      ;[...'屋台苑'].forEach((c, i) => {
        g.font = `900 ${W * 0.48}px ${JP}`
        g.lineWidth = W * 0.07
        g.lineJoin = 'round'
        g.strokeStyle = '#fff8e8'
        g.strokeText(c, W * 0.5, H * (0.25 + i * 0.25))
        g.fillStyle = '#d3222a'
        g.fillText(c, W * 0.5, H * (0.25 + i * 0.25))
      })
    }, '#f0bd6a')
    m.box(w + 0.14, h + 0.14, 0.14, { at: [0, y0 - 0.07, -0.05], c: '#c9302f', r: 0.02 })
    m.plane(w, h, { at: [0, y0, 0.1], c: '#ffffff', uv, bounce: '#f0bd6a', grid: 0.3 })
    const lantern = (px, py, c = '#e5373a', s = 1) => m.at([px, py, 0.22], { s }, () => {
      m.lathe([[0.05, -0.12], [0.1, -0.085], [0.125, 0], [0.1, 0.085], [0.05, 0.12]], { c, sides: 14, glow: 0.12, group: 0 })
      for (const q of [-0.125, 0.11]) m.cyl(0.052, 0.052, 0.018, { at: [0, q, 0], c: '#2b2122', sides: 10, r: 0.003 })
    })
    for (let i = 0; i < 9; i++) m.twice(() => lantern(w / 2 + 0.13, y0 + (i * h) / 8.2 + 0.05))
    for (let i = 0; i < 6; i++) lantern(((i - 2.5) * w) / 5.6, y0 - 0.16), lantern(((i - 2.5) * w) / 5.6, y0 + h + 0.12)
    // the awning
    const ay = y0 - 0.36, n = 9
    for (let i = 0; i < n; i++) m.skin(1, 8, (u, v) => [((i + u) / n - 0.5) * w * 1.35, ay - 0.36 * v ** 1.3, 0.1 + 0.75 * Math.sin(v * 1.5)], { c: i % 2 ? '#f6d6d4' : '#d95a68', two: true, thick: 0.01 })
    const auv = m.drawing(w * 1.35, 0.26, 260, (g, W, H) => {
      g.fillStyle = '#e88d98'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#2a1c1e'
      g.font = `900 ${H * 0.8}px ${JP}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('屋台苑', W * 0.56, H * 0.52)
      g.fillStyle = '#f5c542'
      g.font = `900 ${H * 0.5}px ${JP}`
      g.fillText('食の新宿', W * 0.22, H * 0.52)
    }, '#e88d98')
    m.box(w * 1.35, 0.27, 0.03, { at: [0, ay - 0.6, 0.83], c: '#ffffff', uv: auv, bounce: '#e88d98', r: 0.005 })
    for (let i = 0; i < 6; i++) lantern(((i - 2.5) * w) / 4.6, ay - 0.78, i % 2 ? '#fbf2e6' : '#e5373a', 1.05)
  })
}

function tree(m, rand) {
  const [x, , z, k] = at(0.655, 0.6, -10.6)
  m.at([x, 0, z], { s: [0.78, 0.75, 0.78] }, () => {
    m.tube([[0, 0, 0], [0.05, 0.8, 0], [-0.06, 1.6, 0.05], [0.04, 2.4, 0]], (t) => lerp(0.16, 0.08, t), { c: '#6d5745', sides: 9, flat: true, n: 10 })
    for (let i = 0; i < 64; i++) {
      const a = rand() * 6.28, h = rand(), r = (0.25 + 0.75 * Math.sin(h * 2.7 + 0.25)) * 0.95 * Math.sqrt(rand())
      m.ball(0.24 + rand() * 0.17, { at: [Math.cos(a) * r, 1.55 + h * 2.2, Math.sin(a) * r * 0.8], c: ['#4f8f3a', '#63a646', '#3e7a33', '#74b552'][i % 4], detail: 1, flat: true, chip: 0.08 })
    }
  })
}

// everybody waiting to cross
function crowd(m, rand) {
  const tops = ['#f4f2ec', '#2f3440', '#8fb6d8', '#d8c9ae', '#3f7f5c', '#f1a5b5', '#f7f7f5', '#25262c', '#4b5f8f', '#e0954a']
  const person = (x, z) => m.at([x, 0.06, z], { s: 0.72 + rand() * 0.12, ry: rand() - 0.5 }, () => {
    const hair = ['#241c1b', '#33241f', '#191616'][Math.floor(rand() * 3)], legs = ['#2b2f3b', '#50678f', '#d7d1c6', '#1f2026'][Math.floor(rand() * 4)]
    m.twice(() => m.cyl(0.045, 0.06, 0.46, { at: [0.06, 0, 0], c: legs, sides: 8, r: 0.01 }))
    m.cyl(0.15, 0.1, 0.42, { at: [0, 0.43, 0], c: tops[Math.floor(rand() * tops.length)], sides: 10, r: 0.05, s: [1, 1, 0.7] })
    m.twice(() => m.tube([[0.12, 0.8, 0], [0.17, 0.62, 0.02], [0.15, 0.48, 0.06]], 0.03, { c: '#d9a786', sides: 6, n: 4 }))
    m.ball(0.1, { at: [0, 0.96, 0], c: '#e0af8e', detail: 2 })
    m.ball([0.11, 0.1, 0.11], { at: [0, 0.985, -0.022], c: hair, detail: 2 })
  })
  for (let i = 0; i < 26; i++) person(at(0.62 + i * 0.0155, 0.7, -8.9)[0] + (rand() - 0.5) * 0.1, -8.6 - rand() * 1.1)
  for (const q of [0.015, 0.06, 0.28, 0.315, 0.375, 0.42]) person(at(q, 0.7, -9.3)[0], -9.3)
  // no entry
  const [x, y, z] = at(0.43, 0.615, -8.6)
  m.cyl(0.02, 0.02, y, { at: [x, 0, z], c: '#c8ccd2', sides: 8 })
  m.cyl(0.19, 0.19, 0.03, { at: [x, y, z + 0.02], rx: Math.PI / 2, c: '#d8262e', sides: 30, r: 0.005 })
  m.box(0.26, 0.065, 0.02, { mid: true, at: [x, y, z + 0.06], c: '#ffffff', r: 0.004 })
}

// the traffic lights, hanging in from the right
function signal(m) {
  const [x, y, z] = at(0.915, 0.315, -3.4)
  m.at([x, y, z], { ry: -0.35, rz: 0.06 }, () => {
    m.box(0.62, 0.2, 0.12, { mid: true, c: '#2d3136', r: 0.05 })
    ;['#23c9a2', '#4a4030', '#4a2a2a'].forEach((c, i) => {
      m.cyl(0.07, 0.07, 0.02, { at: [-0.19 + i * 0.19, 0, 0.055], rx: Math.PI / 2, c, sides: 22, r: 0.004, glow: i ? 0 : 0.9, group: 0 })
      m.lathe([[0.082, 0], [0.082, 0.11]], { at: [-0.19 + i * 0.19, 0, 0.055], rx: Math.PI / 2, c: '#1f2226', sides: 22, arc: Math.PI })
    })
    m.tube([[0.2, 0.06, -0.05], [0.9, 0.1, -0.1]], 0.025, { c: '#3a3f45', sides: 8, n: 2 })
  })
  const p = at(0.975, 0.57, -4.2)
  m.at(p.slice(0, 3), { ry: -0.2 }, () => {
    m.box(0.2, 0.4, 0.12, { mid: true, c: '#2d3136', r: 0.03 })
    m.box(0.13, 0.14, 0.02, { mid: true, at: [0, 0.09, 0.06], c: '#f0373a', r: 0.02, glow: 0.7, group: 0 })
    m.box(0.13, 0.14, 0.02, { mid: true, at: [0, -0.09, 0.06], c: '#4b2323', r: 0.02 })
    m.cyl(0.03, 0.03, 4, { at: [0.2, -3, -0.06], c: '#3a3f45', sides: 8 })
  })
}

// the nose of a black taxi, coming in from the right
function taxi(m) {
  const [x, , z] = at(0.86, 0.9, -2.3)
  m.at([x + 0.12, 0.0, z], { ry: 0.16, s: 1.15 }, () => {
    const c = '#1d2029'
    m.box(1.3, 0.3, 0.72, { at: [0.4, 0.13, 0], c, r: 0.1, seg: 4, gloss: 0.95 })
    m.box(1.0, 0.34, 0.66, { at: [0.75, 0.36, 0], c, r: 0.13, seg: 4, gloss: 0.95 })
    m.box(0.7, 0.2, 0.62, { at: [0.84, 0.42, 0.03], c: '#6f8799', r: 0.05, gloss: 1 })
    m.ball([0.07, 0.06, 0.12], { at: [-0.18, 0.31, 0.26], c: '#f3f6fa', detail: 2, gloss: 1, glow: 0.15 })
    m.box(0.05, 0.07, 0.36, { at: [-0.255, 0.2, 0.02], c: '#c9ced6', r: 0.01, gloss: 1 })
    m.ball([0.06, 0.045, 0.04], { at: [0.1, 0.5, 0.39], c: '#d4d8df', detail: 2, gloss: 1 })
    for (const wx of [0.06, 0.92]) m.at([wx, 0.15, 0.34], { rx: Math.PI / 2 }, () => {
      m.cyl(0.155, 0.155, 0.08, { c: '#141519', sides: 30, r: 0.025 })
      m.cyl(0.1, 0.095, 0.012, { at: [0, 0.076, 0], c: '#aeb4bd', sides: 24, r: 0.003, gloss: 0.95 })
      for (let i = 0; i < 8; i++) m.box(0.018, 0.01, 0.085, { at: [Math.sin(i * 0.785) * 0.05, 0.085, Math.cos(i * 0.785) * 0.05], ry: i * 0.785, c: '#5b606a', r: 0.002, seg: 1 })
    })
  })
}
