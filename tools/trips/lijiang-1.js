// Lijiang: up on the meadow under the mountains, with a dark horse.
import { girl } from '../../src/poly/girl.js'
import { curve, lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.66, z: 3.1, lx: 0, ly: 0.8, fov: 25, day: 0.95, sun: 1.3 }
export const sky = ['#9fc0e0', '#f3f6f9']

const COAT = '#3a2a27', DARK = '#1f1819', LEATHER = '#7d5238', GOLD = '#e6b85c'

export function build(m) {
  const rand = mulberry(8)
  m.box(40, 0.1, 22, { at: [0, -0.1, -9], c: '#9dbb5e', r: 0.01 })
  for (let i = 0; i < 26; i++) m.cyl(0.3 + rand() * 0.5, 0.3, 0.004, { at: [-3 + rand() * 6, 0, 0.4 - rand() * 6], s: [1.5, 1, 0.6], c: ['#c08a5f', '#86a94c', '#b5cb72', '#b97f55'][i % 4], sides: 14, r: 0 })
  for (let i = 0; i < 160; i++) {
    const [x, z] = [-2.4 + rand() * 4.8, -0.3 - rand() * 5]
    m.tube([[x, 0, z], [x + 0.01, 0.04, z], [x + (rand() - 0.5) * 0.06, 0.07 + rand() * 0.05, z + 0.01]], (t) => 0.008 * (1 - t * 0.9), { c: ['#7fa544', '#9cc055', '#6d9440'][i % 3], sides: 4, n: 2 })
  }
  // mountains, with their heads in the clouds
  for (const [x, z, w, h, c] of [[-4, -15, 5, 3.3, '#93b3c9'], [3.4, -15.5, 6, 3.6, '#8bacc4'], [-1.2, -13, 4, 2.2, '#86aab0'], [5, -12.5, 4, 2.3, '#8bb0a4'], [-6, -12, 4, 2.2, '#93b7a5'], [1.6, -12, 3, 1.4, '#98bd98']])
    m.lathe([[w, -0.2], [w * 0.74, h * 0.26], [w * 0.46, h * 0.55], [w * 0.2, h * 0.84], [0, h]], { at: [x, 0, z], s: [1, 1, 0.4], c, sides: 17, flat: true, chip: 0.08, warp: (a, y, b) => { const k = 1 + 0.14 * Math.sin(Math.atan2(b, a) * 5 + y * 1.7 + x); return [a * k, y, b * k] } })
  for (let i = 0; i < 17; i++) {
    const [x, y, s] = [-5 + i * 0.62 + rand() * 0.3, 2.2 + 0.28 * Math.sin(i * 1.9) + rand() * 0.2, 0.75 + rand() * 0.4]
    for (let q = 0; q < 8; q++) {
      const u = (q / 7) * 2 - 1, r = s * (0.3 + 0.24 * (1 - u * u) + rand() * 0.08)
      m.ball([r * 1.15, r * 0.95, r * 0.6], { at: [x + u * s * 0.85, y + (1 - u * u) * 0.16 * s + rand() * 0.06, -11 + rand() * 0.6], c: '#ffffff', bounce: '#ffffff', glow: 0.2, group: 0, detail: 3 })
    }
  }
  for (const [x, z, s] of [[-1.5, -4, 1], [-1.9, -4.4, 1.3], [1.7, -5, 1]]) for (let i = 0; i < 8; i++) m.ball((0.12 + rand() * 0.08) * s, { at: [x + (rand() - 0.5) * 0.45, 0.1 + rand() * 0.25 * s, z], c: ['#7db052', '#93c264', '#689c48'][i % 3], detail: 1, flat: true })
  horse(m, rand)
  m.at([0.14, -0.13, 0.04], { ry: 0.1, s: 1.05 }, () => girl(m, { wear: 'robe', dress: '#cf3f3c', arms: 'bridle', glasses: false, head: { ry: 0.42, rx: -0.27, rz: 0.06 } }))
}

// Its head hangs down on the left, towards us; the rest of it is behind her.
function horse(m, rand) {
  const P = [-0.2, 0.98, -0.16]
  const d = [-0.485, -0.728, 0.485], S = [0.7071, 0, 0.7071], N = [-0.514, 0.685, 0.514]
  // a place on its head: t down along it, s to the side, n up from it
  const at = (t, s = 0, n = 0) => P.map((v, i) => v + d[i] * t + S[i] * s + N[i] * n)
  const fat = [[0, 0.125, 0.14], [0.14, 0.132, 0.168], [0.28, 0.118, 0.16], [0.44, 0.094, 0.125], [0.58, 0.085, 0.104], [0.7, 0.094, 0.1], [0.78, 0.082, 0.082], [0.815, 0.04, 0.04]]
  const size = (t) => { const i = Math.max(1, fat.findIndex((f) => f[0] >= t)), [a, b] = [fat[i - 1], fat[i]], k = smooth(a[0], b[0], t); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)] }
  const tone = (x, y, z) => mix(COAT, DARK, smooth(0.72, 0.42, y) * 0.75)
  m.skin(30, 30, (u, v) => {
    const t = v * 0.8149, a = u * Math.PI * 2, [w, h] = size(t)
    return at(t, Math.cos(a) * w, Math.sin(a) * h - 0.02 * smooth(0, 0.5, t))
  }, { c: tone, gloss: 0.35, two: true })
  m.ball([0.12, 0.12, 0.12], { at: at(0.02), c: COAT, detail: 3 })
  for (const s of [-1, 1]) {
    // jaw, eye, nostril, ear
    m.ball([0.062, 0.1, 0.1], { at: at(0.22, s * 0.072, -0.07), ry: Math.PI / 4, c: COAT, detail: 3, gloss: 0.3 })
    m.ball([0.03, 0.032, 0.03], { at: at(0.235, s * 0.106, 0.045), c: '#140d0d', gloss: 0.95, detail: 3 })
    m.ball(0.0085, { at: at(0.222, s * 0.128, 0.062), c: '#ffffff', glow: 0.4, detail: 1 })
    m.tube([at(0.2, s * 0.112, 0.03), at(0.2, s * 0.117, 0.06), at(0.235, s * 0.108, 0.08)], 0.011, { c: DARK, sides: 6, n: 6 })
    m.ball([0.02, 0.026, 0.02], { at: at(0.725, s * 0.062, 0.052), c: '#0e0909', detail: 2 })
    m.tube([at(0.8, s * 0.03, -0.045), at(0.74, s * 0.075, -0.052), at(0.66, s * 0.086, -0.045)], 0.0055, { c: '#0e0909', sides: 5, n: 8 })
    const [a, b, c] = [at(-0.02, s * 0.085, 0.06), at(-0.12, s * 0.11, 0.1), at(-0.235, s * 0.1, 0.09)]
    m.tube([a, b, c], (t) => 0.043 * Math.sin(Math.PI * Math.min(0.97, 0.3 + t * 0.7)) + 0.002, { c: COAT, sides: 9, n: 12 })
    m.tube([a, b, c].map((p) => [p[0] + 0.002, p[1] - 0.005, p[2] + 0.018]), (t) => 0.03 * Math.sin(Math.PI * Math.min(0.97, 0.3 + t * 0.7)) + 0.001, { c: '#6b4a41', sides: 8, n: 12 })
  }
  // neck, body, legs
  const neck = [[-0.16, 0.93, -0.2], [0.06, 0.88, -0.42], [0.36, 0.74, -0.64], [0.62, 0.62, -0.78]]
  const round = (t) => lerp(0.15, 0.31, t)
  m.tube(neck, round, { c: COAT, sides: 24, n: 24, gloss: 0.3 })
  m.ball([0.72, 0.35, 0.34], { at: [1.1, 0.6, -0.9], c: '#4a322b', detail: 4, gloss: 0.3 })
  for (const [x, z] of [[0.6, -0.66], [0.72, -1.04], [1.6, -0.75], [1.66, -1.1]]) m.tube([[x, 0.5, z], [x + 0.02, 0.26, z], [x, 0.03, z]], (t) => lerp(0.12, 0.05, t), { c: DARK, sides: 12, n: 10 })
  // its mane, down the side of its neck, and over its eyes
  const hair = (pts, r) => m.tube(pts, (t) => r * (0.5 + 0.7 * Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.12))) * (1 - smooth(0.6, 1, t) * 0.9), { c: ['#1c1617', '#2a2021', '#352627', '#211a1c'][Math.floor(rand() * 4)], sides: 6, n: 12, gloss: 0.5, flat: true, chip: 0.06 })
  for (let i = 0; i < 78; i++) {
    const t = rand() * 0.86, p = curve(neck, t), r = round(t), l = 0.34 + rand() * 0.2, q = (rand() - 0.5) * 0.06
    hair([[p[0] - 0.01, p[1] + r * 0.93, p[2] - 0.03], [p[0] - 0.01 + q, p[1] + r * 0.92 + 0.03 * rand(), p[2] + r * 0.45], [p[0] - 0.02 + q, p[1] + r * 0.4, p[2] + r * 0.98 + 0.015], [p[0] - 0.03 + q * 1.6, p[1] + r * 0.6 - l * 0.7, p[2] + r * 1.08 + 0.02], [p[0] - 0.02 + q * 2.4, p[1] + r * 0.7 - l, p[2] + r * 1.02 + 0.03]], 0.017 + rand() * 0.011)
  }
  for (let i = 0; i < 46; i++) {
    const s = (rand() - 0.5) * 2, l = 0.24 + rand() * 0.16
    hair([at(-0.07, s * 0.05, 0.11), at(0.0, s * 0.085, 0.165), at(0.1, s * 0.115, 0.172), at(l * 0.8, s * 0.128, 0.155 - Math.abs(s) * 0.03), at(l, s * 0.134 + (rand() - 0.5) * 0.03, 0.142 - Math.abs(s) * 0.035)], 0.015 + rand() * 0.009)
  }
  // the bridle
  const band = (t, k) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, [w, h] = size(t); return at(t, Math.cos(a) * (w + k), Math.sin(a) * (h + k) - 0.02 * smooth(0, 0.5, t)) })
  m.tube(band(0.52, 0.006), 0.0125, { closed: true, n: 48, sides: 6, c: LEATHER, gloss: 0.4 })
  m.tube(band(0.55, 0.006), 0.0125, { closed: true, n: 48, sides: 6, c: LEATHER, gloss: 0.4 })
  for (const s of [-1, 1]) {
    for (const k of [0, 0.018]) m.tube([at(0.0, s * 0.13, 0.03 - k), at(0.18, s * 0.138, 0.0 - k), at(0.36, s * 0.118, -0.02 - k), at(0.53, s * 0.098, -0.03 - k)], 0.0105, { c: LEATHER, sides: 6, n: 18, gloss: 0.4 })
    for (const [t, w] of [[0.1, 0.146], [0.3, 0.14]]) m.box(0.034, 0.046, 0.02, { mid: true, at: at(t, s * w, -0.005), ry: Math.PI / 4, c: GOLD, r: 0.006, gloss: 0.9 })
    const c = at(0.555, s * 0.112, -0.05)
    m.tube(Array.from({ length: 14 }, (_, i) => [c[0] + Math.cos(i * 0.4488) * 0.032 * 0.7071, c[1] + Math.sin(i * 0.4488) * 0.032, c[2] - Math.cos(i * 0.4488) * 0.032 * 0.7071]), 0.0065, { closed: true, n: 24, sides: 6, c: '#c9ced6', gloss: 0.95 })
  }
  m.box(0.05, 0.036, 0.02, { mid: true, at: at(0.535, 0.02, 0.098), ry: -Math.PI / 4, rx: 0.3, c: GOLD, r: 0.006, gloss: 0.9 })
  m.tube([at(0.555, 0.112, -0.08), at(0.6, 0.12, -0.17), at(0.48, 0.15, -0.24), at(0.3, 0.2, -0.22)], 0.0105, { c: LEATHER, sides: 6, n: 16 })
  // the saddle
  m.at([0.71, 0.63, -0.86], {}, () => {
    m.ball([0.26, 0.365, 0.362], { at: [0.06, 0, 0], c: '#5d5048', detail: 3 })
    m.ball([0.21, 0.372, 0.3], { at: [0.05, 0.02, 0.01], c: '#7d858f', detail: 3, gloss: 0.6 })
    m.tube([[-0.17, 0.3, 0.13], [-0.2, 0.46, 0.09], [-0.19, 0.53, 0], [-0.2, 0.46, -0.09], [-0.17, 0.3, -0.13]], 0.019, { c: '#dfe4ea', sides: 9, n: 24, gloss: 0.95 })
    m.ball([0.17, 0.05, 0.17], { at: [0.08, 0.39, 0.02], rz: 0.14, c: '#99a1ab', detail: 3, gloss: 0.7 })
    m.tube([[0.0, 0.18, 0.345], [0.0, -0.06, 0.372], [0.01, -0.28, 0.34]], 0.014, { c: LEATHER, sides: 6, n: 12 })
    m.tube([[0.01, -0.28, 0.34], [-0.045, -0.38, 0.34], [0.065, -0.38, 0.34]], 0.0085, { closed: true, n: 18, sides: 6, c: '#c9ced6', gloss: 0.9 })
    for (let i = 0; i < 5; i++) m.ball(0.009, { at: [0.001, 0.14 - i * 0.07, 0.376], c: GOLD, gloss: 0.9, detail: 1 })
  })
}
