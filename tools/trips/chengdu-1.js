// Chengdu, the first photo: by the three stone pandas at the panda base.
import { girl } from '../../src/poly/girl.js'
import { lerp, mulberry, smooth } from '../../src/poly/kit.js'

export const atlas = 512
export const camera = { x: -0.04, y: 0.86, z: 3.6, lx: -0.04, ly: 0.84, fov: 26.5, day: 0.95, sun: 1.2 }

const WHITE = '#f6efe2', BLACK = '#26242c'

export function build(m) {
  const rand = mulberry(9)
  m.box(8, 0.1, 6, { at: [0, -0.1, -1.4], c: '#c9c6c2', r: 0.01 })
  // the wall: concrete poured against bamboo, with a rusty beam over it
  for (let i = 0; i < 46; i++) {
    const x = -1.75 + i * 0.078
    m.cyl(0.044, 0.044, 2.2, { at: [x, 0, -1.75], c: ['#b9aa98', '#c8bcab', '#a89a8b', '#c3a58f', '#b4afa2'][Math.floor(rand() * 5)], sides: 8, r: 0.005, seg: 1, vary: 0.06 })
    for (let y = 0.12 + rand() * 0.4; y < 1.9; y += 0.3 + rand() * 0.25) m.cyl(0.0475, 0.0475, 0.018, { at: [x, y, -1.75], c: '#a2907e', sides: 8, r: 0.004, seg: 1 })
  }
  m.box(4.4, 0.5, 0.3, { at: [0, 1.72, -1.66], c: '#7d4a40', r: 0.02 })
  m.box(4.4, 0.05, 0.36, { at: [0, 1.69, -1.64], c: '#93594b', r: 0.015 })
  // the rock
  const rough = (x, y, z) => {
    const a = Math.atan2(z, x), k = 1 + (0.055 * Math.sin(a * 5 + y * 7) + 0.04 * Math.sin(a * 11 - y * 13) + 0.025 * Math.sin(a * 23 + y * 21)) * smooth(0.5, 0.4, y)
    return [x * k, y + 0.012 * Math.sin(x * 13) * Math.sin(z * 17) * smooth(0.3, 0.44, y), z * k]
  }
  m.lathe([[1.16, 0], [1.25, 0.08], [1.27, 0.17], [1.21, 0.26], [1.19, 0.34], [1.09, 0.41], [1.0, 0.44], [0.7, 0.455], [0.35, 0.46], [0, 0.46]], { at: [-0.12, 0, -0.95], s: [1, 1, 0.5], c: (x, y) => (y > 0.42 ? [0.31, 0.25, 0.2] : [0.25, 0.205, 0.17]), sides: 46, flat: true, chip: 0.12, warp: rough })
  // the plaque on it
  m.at([-0.2, 0.1, -0.27], { rx: -0.12 }, () => {
    m.box(0.62, 0.23, 0.05, { c: '#d98a5c', r: 0.008, gloss: 0.5 })
    m.box(0.585, 0.195, 0.05, { at: [0, 0.0175, 0.006], c: '#1e1c22', r: 0.004, gloss: 0.4 })
    for (const x of [-0.19, 0, 0.19]) {
      m.box(0.1, 0.012, 0.004, { at: [x - 0.02, 0.172, 0.03], c: '#f0a77c', r: 0, glow: 0.1 })
      for (let j = 0; j < 6; j++) m.box(0.14 - (j === 5 ? 0.06 : rand() * 0.02), 0.0055, 0.004, { at: [x - (j === 5 ? 0.03 : 0), 0.146 - j * 0.017, 0.03], c: '#cfc8be', r: 0 })
    }
  })
  m.at([-0.73, 0.44, -1.06], { ry: 0.36, s: 0.98 }, () => walking(m))
  m.at([-0.16, 0.45, -0.74], { ry: 0.06, s: 0.92 }, () => cub(m))
  m.at([0.46, 0.44, -1.05], { ry: -0.62, s: 1.06 }, () => sitting(m))
  // the rope in front of them
  m.tube([[-2, 0.47, -0.2], [-0.6, 0.425, -0.2], [0.6, 0.42, -0.2], [2, 0.47, -0.2]], 0.005, { c: '#25242b', sides: 5, n: 20 })
  m.at([0.5, -0.13, 0.34], { ry: -0.22 }, () => girl(m, { wear: 'straps', dress: '#f7dfe0', arms: 'lap', glasses: false, pandas: true, head: { ry: -0.02, rx: -0.02, rz: 0.13 } }))
}

// Its face: 0.2 to the side of its head, looking at +z.
function face(m, smile = 1) {
  m.ball([0.2, 0.178, 0.175], { c: WHITE, detail: 3, warp: (x, y, z) => [x * (1 + 0.1 * Math.exp(-(((y + 0.06) / 0.07) ** 2))), y, z] })
  m.ball([0.088, 0.064, 0.078], { at: [0, -0.062, 0.135], c: '#fffaf0', detail: 3 })
  m.ball([0.034, 0.022, 0.02], { at: [0, -0.034, 0.207], c: BLACK, gloss: 0.7, detail: 2 })
  m.tube([[0, -0.052, 0.211], [0, -0.072, 0.212]], 0.0035, { c: BLACK, sides: 5, n: 2 })
  m.twice(() => {
    m.tube([[0, -0.072, 0.212], [0.02, -0.084, 0.208], [0.046, -0.076 + 0.008 * smile, 0.192]], 0.0035, { c: BLACK, sides: 5, n: 6 })
    m.ball([0.04, 0.054, 0.02], { at: [0.083, 0.004, 0.151], rz: 0.5, ry: 0.5, c: BLACK, detail: 2 })
    m.ball([0.0165, 0.0175, 0.01], { at: [0.08, 0.012, 0.171], ry: 0.45, c: '#0e0c10', gloss: 0.9, detail: 2 })
    m.ball(0.0062, { at: [0.076, 0.02, 0.18], c: '#ffffff', glow: 0.3, detail: 1 })
    m.ball([0.064, 0.064, 0.032], { at: [0.145, 0.15, -0.02], rz: -0.5, c: BLACK, detail: 2 })
  })
}
const leg = (m, pts, r) => m.tube(pts, r, { c: BLACK, sides: 12, n: 10 })

// On all fours, with its head low.
function walking(m) {
  m.ball([0.25, 0.25, 0.4], { at: [0, 0.46, -0.1], rx: -0.14, c: WHITE, detail: 3 })
  m.ball([0.256, 0.262, 0.15], { at: [0, 0.48, 0.14], rx: -0.14, c: BLACK, detail: 3 })
  m.twice((side) => {
    const step = side > 0 ? 0.07 : -0.03
    leg(m, [[0.14, 0.42, 0.16], [0.17, 0.22, 0.2 + step], [0.16, 0.05, 0.25 + step]], (t) => lerp(0.115, 0.078, t))
    m.ball([0.085, 0.05, 0.11], { at: [0.16, 0.045, 0.29 + step], c: BLACK, detail: 2 })
    leg(m, [[0.14, 0.36, -0.3], [0.17, 0.18, -0.32 - step], [0.17, 0.06, -0.3 - step]], (t) => lerp(0.13, 0.085, t))
  })
  m.at([0.02, 0.47, 0.42], { rx: 0.2, ry: 0.06, rz: -0.05, s: 1.12 }, () => face(m))
}

// The little one, with its bamboo.
function cub(m) {
  m.ball([0.17, 0.2, 0.155], { at: [0, 0.18, 0], c: WHITE, detail: 3 })
  m.ball([0.172, 0.135, 0.157], { at: [0, 0.27, 0], c: BLACK, detail: 3 })
  m.twice((side) => {
    leg(m, [[0.1, 0.07, 0.04], [0.17, 0.06, 0.13], [0.2, 0.065, 0.2]], (t) => lerp(0.07, 0.056, t))
    m.at([0.205, 0.08, 0.225], { rx: -0.18, ry: 0.25 }, () => {
      m.ball([0.056, 0.072, 0.034], { c: BLACK, detail: 2 })
      m.ball([0.027, 0.023, 0.01], { at: [0, -0.016, 0.03], c: '#6f6670', detail: 1 })
      for (const x of [-0.028, -0.009, 0.01, 0.029]) m.ball([0.0085, 0.0095, 0.006], { at: [x, 0.03 - Math.abs(x) * 0.25, 0.028], c: '#6f6670', detail: 1 })
    })
    const y = side > 0 ? 0.205 : 0.275
    leg(m, [[0.14, 0.3, 0.02], [0.17, y + 0.005, 0.1], [0.02, y, 0.185]], (t) => lerp(0.06, 0.047, t))
  })
  m.tube([[0.03, 0.385, 0.2], [0.012, 0.26, 0.225], [0.004, 0.13, 0.215]], 0.0135, { c: '#7fb04a', sides: 8, n: 6 })
  for (const [x, y, z] of [[0.02, 0.325, 0.213], [0.006, 0.17, 0.219]]) m.cyl(0.0165, 0.0165, 0.01, { at: [x, y, z], c: '#5f9138', sides: 8, r: 0.003 })
  m.at([0, 0.47, 0.015], { rz: 0.05, rx: 0.04, s: 0.88 }, () => face(m))
}

// Sitting up, looking over at the others.
function sitting(m) {
  m.ball([0.27, 0.34, 0.27], { at: [0, 0.31, -0.1], rx: 0.16, c: WHITE, detail: 3 })
  m.ball([0.252, 0.16, 0.236], { at: [0, 0.49, -0.02], rx: 0.32, c: BLACK, detail: 3 })
  m.twice((side) => {
    leg(m, [[0.15, 0.48, 0.06], [0.16, 0.26, 0.17], [0.12, 0.05, 0.22]], (t) => lerp(0.1, 0.07, t))
    m.ball([0.076, 0.048, 0.1], { at: [0.12, 0.043, 0.255], c: BLACK, detail: 2 })
    leg(m, [[0.18, 0.1, -0.06], [0.28, 0.08, 0.1], [0.3, 0.07, 0.2]], (t) => lerp(0.1, 0.068, t))
    m.ball([0.068, 0.08, 0.05], { at: [0.3, 0.085, 0.245], c: BLACK, detail: 2 })
  })
  m.at([0, 0.76, 0.06], { rx: 0.06, rz: 0.04, s: 1.12 }, () => face(m, 1.6))
}
