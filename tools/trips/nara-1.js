// Nara: sitting under the trees in the park, with a deer at her hand and a fawn in front.
import { girl } from '../../src/poly/girl.js'
import { curve, lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.92, z: 3.35, lx: 0, ly: 0.49, fov: 26.5, day: 1.05, sun: 1.9 }
export const sky = ['#d7ecf7', '#f4faf2']
const at = on(camera)

export function build(m) {
  const rand = mulberry(23)
  ground(m, rand)
  park(m, rand)
  hut(m)
  canopy(m, rand)
  trunk(m)
  m.at([-0.5, 0, -0.14], { ry: Math.PI / 2, s: 0.82 }, () => stag(m))
  m.at([0.0, 0, 0.9], { ry: -0.25, s: 0.74 }, () => fawn(m, rand))
  m.light({ at: [0.2, 1.5, 3.2], dir: [0, -0.35, -1], w: 1.6, h: 0.8, c: '#fff3dc', power: 3, rays: 50 })
  m.light({ at: [-0.3, 2.2, -3.6], dir: [0.1, -0.5, 1], w: 2, h: 0.8, c: '#eaffc8', power: 4, rays: 50 })
  m.at([0.44, -0.215, 0.1], { ry: -1.42, s: 0.98 }, () => girl(m, { wear: 'shirt', dress: '#a9c6f2', arms: 'stroke', sit: true, long: true, behind: true, glasses: false, hair: '#241a18', tips: '#33231e', head: { ry: 0.1, rx: 0.04, rz: 0 } }))
}

function ground(m, rand) {
  const wob = (x, z) => Math.sin(x * 2.1 + z * 1.3) * 0.5 + Math.sin(x * 4.7 - z * 3.1) * 0.3
  m.skin(90, 90, (u, v) => { const z = lerp(2.2, -6, v ** 1.2), x = (u - 0.5) * lerp(4, 11, v); return [x, 0.012 * wob(x * 2, z * 2) * smooth(-4, -1, z), z] }, {
    c: (x, y, z) => mix(mix('#b08a62', '#93704d', 0.5 + 0.5 * Math.sin(x * 9 + z * 13) * Math.sin(x * 5.3 - z * 8)), '#9ccb4c', smooth(-0.15, 0.5, -z - 0.25 + wob(x, z) * 0.35)), flat: true,
  })
  // the slope behind
  m.skin(40, 20, (u, v) => { const x = (u - 0.5) * 26, z = lerp(-6, -16, v); return [x, 1.9 * smooth(-6, -15, z) + 0.25 * Math.sin(x * 0.5 + 1), z] }, { c: (x, y, z) => mix('#a4d251', '#c3e36f', 0.5 + 0.5 * Math.sin(x * 0.9 + z)), flat: true })
  // stone strips in the grass
  for (let i = 0; i < 17; i++) m.box(0.13, 0.012, 1.6, { at: [-2.5 + i * 0.2, 0.004, -4.4], ry: 0.06, c: '#e9ece4', r: 0.004 })
  // roots, and last year's leaves
  const root = (pts, r) => m.tube(pts, (t) => r * (1 - 0.65 * t), { c: (x, y) => mix('#7c6350', '#8a9a4a', smooth(0.02, 0.07, y) * 0.5), sides: 9, n: 26, flat: true })
  root([[1.1, 0.0, 0.28], [0.7, 0.05, 0.36], [0.3, 0.035, 0.42], [-0.1, 0.03, 0.4], [-0.5, -0.01, 0.5]], 0.065)
  root([[1.2, 0.02, 0.7], [0.75, 0.03, 0.72], [0.45, 0.02, 0.84], [0.2, -0.02, 0.8]], 0.045)
  root([[-0.6, 0.02, 0.62], [-0.35, 0.03, 0.66], [-0.2, -0.02, 0.72]], 0.05)
  root([[1.2, 0.06, -0.05], [0.85, 0.07, 0.0], [0.6, 0.02, 0.0]], 0.09)
  for (let i = 0; i < 80; i++) m.ball([0.026, 0.004, 0.015], { at: [-0.6 + rand() * 1.7, 0.016, 0.3 + rand() * 1.1], ry: rand() * 6, rz: (rand() - 0.5) * 0.7, c: ['#b5683f', '#c98552', '#8f5334', '#d19a5f'][i % 4], detail: 1, flat: true })
  for (let i = 0; i < 260; i++) {
    const x = (rand() - 0.5) * 3.4, z = -0.35 - rand() * 2.6
    m.tube([[x, 0, z], [x + (rand() - 0.5) * 0.03, 0.04 + rand() * 0.025, z]], (t) => 0.007 * (1 - 0.85 * t), { c: ['#8fc143', '#a9d458', '#79ab38'][i % 3], sides: 4, n: 1 })
  }
}

const leaf = (m, rand, p, s, c) => m.ball([0.045 * s, 0.007, 0.024 * s], { at: p, ry: rand() * 6.3, rz: (rand() - 0.5) * 1.3, rx: 0.5 + (rand() - 0.5), c, detail: 1, flat: true })
function canopy(m, rand) {
  for (let i = 0; i < 90; i++) {
    const px = 0.08 + rand() * 1.0, low = 0.2 + 0.05 * Math.sin(px * 9) + 0.04 * Math.sin(px * 23)
    const p = at(px, rand() * low - 0.06, -0.5 - rand() * 1.1)
    m.ball(0.12 + rand() * 0.07, { at: p.slice(0, 3), c: ['#3f7d35', '#4c9240', '#326b2f', '#5aa346'][i % 4], detail: 1, flat: true, chip: 0.1 })
  }
  for (let i = 0; i < 520; i++) {
    const px = 0.05 + rand() * 1.0, low = 0.27 + 0.06 * Math.sin(px * 9) + 0.045 * Math.sin(px * 23)
    const p = at(px, rand() * low - 0.03, -0.35 - rand() * 0.5)
    leaf(m, rand, p.slice(0, 3), 0.9 + rand() * 0.5, ['#5fae45', '#79c552', '#489239', '#93d863', '#3b8034'][i % 5])
  }
  const bough = (pts, r) => m.tube(pts.map(([x, y, z]) => at(x, y, z).slice(0, 3)), (t) => r * (1 - t * 0.7), { c: '#5c4637', sides: 8, n: 20, flat: true })
  bough([[1.05, 0.18, -0.7], [0.8, 0.22, -0.5], [0.55, 0.19, -0.4], [0.35, 0.24, -0.4]], 0.04)
  bough([[0.1, 0.1, -0.2], [0.28, 0.13, -0.3], [0.45, 0.08, -0.3]], 0.03)
}

function tree(m, rand, [x, , z], h, r, lean, fork, leaves) {
  const bark = (a, y) => mix('#8b7a69', '#a9b48a', 0.5 + 0.5 * Math.sin(y * 17 + a * 9))
  m.tube([[x, -0.05, z], [x + lean * 0.4, h * 0.5, z], [x + lean, h, z]], (t) => r * (1 + 0.5 * (1 - t) ** 6), { c: bark, sides: 10, n: 14, flat: true })
  if (fork) for (const [dx, dy] of [[-0.34, 0.55], [0.36, 0.6], [0.05, 0.6]]) m.tube([[x + lean, h * 0.94, z], [x + lean + dx * 0.4, h + dy * 0.35, z], [x + lean + dx, h + dy, z]], (t) => r * 0.6 * (1 - t * 0.5), { c: bark, sides: 8, n: 8, flat: true })
  for (let i = 0; i < leaves; i++) m.ball(0.16 + rand() * 0.14, { at: [x + lean + (rand() - 0.5) * 1.5, h + 0.25 + rand() * 0.55, z + (rand() - 0.5) * 0.7], c: ['#8cc94a', '#a3d95c', '#76b641'][i % 3], detail: 1, flat: true, chip: 0.1 })
}
function park(m, rand) {
  tree(m, rand, at(0.33, 0.6, -2.6), 0.86, 0.075, 0.06, false, 22)
  const p = at(0.33, 0.6, -2.6)
  for (const [a, b] of [[-0.6, 0.02], [0.62, 0.05]]) m.tube([[p[0] + a, 0, -2.4], [p[0] + b, 0.8, -2.6]], 0.02, { c: '#7c6a58', sides: 6, n: 1 })
  tree(m, rand, at(0.9, 0.6, -1.25), 0.62, 0.085, -0.02, true, 0)
  for (const [px, z, h] of [[0.56, -7, 1.1]]) tree(m, rand, [at(px, 0.4, z)[0], 0, z], h, 0.09, 0.05, false, 18)
  for (let i = 0; i < 44; i++) { const p2 = at(rand() * 1.1 - 0.05, 0.28, -14); m.ball(0.5 + rand() * 0.4, { at: [p2[0], 1.8 + rand() * 1.5, -14 - rand()], c: ['#6aa546', '#7dbb50', '#5b9440'][i % 3], detail: 1, flat: true, chip: 0.1 }) }
  // two more deer, far off on the grass
  for (const [px, z, r] of [[0.16, -6.2, -1.4]]) m.at([at(px, 0.4, z)[0], 0.02, z], { ry: r, s: 0.7 }, () => stag(m, false))
}

function hut(m) {
  const [x, , z] = at(0.9, 0.5, -4.6)
  m.at([x, 0, z], { ry: -0.5 }, () => {
    m.box(2.4, 0.72, 1.5, { at: [0.35, 0, -0.4], c: '#eed3a6', r: 0.01 })
    m.box(0.3, 0.56, 0.02, { at: [-0.35, 0, 0.36], c: '#8d6648', r: 0.004 })
    m.box(0.34, 0.24, 0.02, { at: [0.5, 0.3, 0.36], c: '#8fa6ae', r: 0.004 })
    for (const q of [-0.95, -0.6, 0.05]) m.box(0.06, 0.74, 0.06, { at: [q, 0, 0.75], c: '#a27e58', r: 0.006 })
    const slope = (u, v) => [lerp(-1.25, 1.7, u), lerp(0.7, 1.14, v), lerp(1.0, -0.45, v)]
    m.skin(1, 1, slope, { c: '#e7ebee', two: true, thick: 0.05 })
    for (let i = 0; i <= 30; i++) m.tube([slope(i / 30, 0), slope(i / 30, 1)].map(([a, b, c]) => [a, b + 0.03, c]), 0.016, { c: i % 2 ? '#f7f9fa' : '#d4dade', sides: 5, n: 1 })
    m.box(2.95, 0.07, 0.04, { at: [0.22, 0.65, 1.0], c: '#b48d63', r: 0.006 })
  })
  for (const y of [0.14, 0.27, 0.4]) m.tube([[at(0.79, 0.5, -2.6)[0], y, -2.6], [2.6, y + 0.06, -2.2]], 0.02, { c: '#c3a781', sides: 7, n: 1 })
  for (const q of [0.0, 0.6, 1.2]) m.cyl(0.028, 0.028, 0.48, { at: [at(0.79, 0.5, -2.6)[0] + q, 0, -2.6 + q * 0.2], c: '#b3966f', sides: 8 })
}

// the big trunk close by, with wire netting round it
function trunk(m) {
  const X = -0.73, Z = 0.72
  const r = (y) => 0.2 + 0.14 * smooth(0.35, -0.05, y) + 0.02 * Math.sin(y * 5)
  m.skin(40, 60, (u, v) => { const a = -u * Math.PI * 2, y = v * 2.1 - 0.05, k = r(y) * (1 + 0.05 * Math.sin(a * 5 + y * 3)); return [X + Math.cos(a) * k - y * 0.07, y, Z + Math.sin(a) * k] }, { c: (x, y, z) => mix('#6f5646', '#8d725d', 0.5 + 0.5 * Math.sin(y * 34 + Math.sin(x * 20) * 2)), flat: true })
  const n = 22
  for (const way of [-1, 1]) for (let i = 0; i < n; i++)
    m.tube(Array.from({ length: 25 }, (_, k) => { const y = 0.2 + (k / 24) * 1.7, a = (i / n) * Math.PI * 2 + way * y * 4.6, q = r(y) * 1.02 + 0.018; return [X + Math.cos(a) * q - y * 0.07, y, Z + Math.sin(a) * q] }), 0.0034, { c: '#c4cccb', sides: 4, n: 40, gloss: 0.7 })
}

// ---- the deer (facing +z)
const COAT = '#c47c46', BELLY = '#eed3ac', DARK = '#6b4128'
const coat = (x, y, z) => mix(mix(COAT, BELLY, smooth(0.44, 0.35, y)), DARK, 0.45 * smooth(0.57, 0.62, y) * smooth(0.05, 0, Math.abs(x)) * smooth(0.3, 0.15, z))
// (a ball is coloured from its own middle)
const from = (h, d) => (x, y, z) => coat(x, y + h, z + d)
function stag(m, near = true) {
  const d = near ? 4 : 2
  m.ball([0.125, 0.145, 0.3], { at: [0, 0.47, -0.04], c: from(0.47, -0.04), detail: d })
  m.ball([0.115, 0.15, 0.15], { at: [0, 0.465, 0.17], c: from(0.465, 0.17), detail: d })
  m.ball([0.12, 0.15, 0.15], { at: [0, 0.475, -0.23], c: from(0.475, -0.23), detail: d })
  m.ball([0.035, 0.06, 0.03], { at: [0, 0.5, -0.37], rx: 0.35, c: '#fbf3e4', detail: 2 })
  m.tube([[0, 0.5, 0.2], [0, 0.575, 0.34], [0, 0.645, 0.47]], (t) => lerp(0.112, 0.058, t), { c: (x, y, z) => mix(COAT, BELLY, 0.6 * smooth(0.03, -0.05, y - 0.5 - (z - 0.2) * 0.55)), sides: 18, n: 14 })
  // head
  const line = [[0, 0.69, 0.44], [0, 0.685, 0.52], [0, 0.645, 0.62], [0, 0.605, 0.7]]
  m.tube(line, (t) => 0.066 * (1 - smooth(0.2, 0.75, t) * 0.5), { c: (x, y, z) => mix(COAT, BELLY, 0.85 * smooth(0.6, 0.72, z) + 0.6 * smooth(0.66, 0.6, y) * smooth(0.5, 0.56, z)), sides: 18, n: 18 })
  m.ball([0.026, 0.02, 0.018], { at: [0, 0.611, 0.727], c: '#241a1a', detail: 2, gloss: 0.8 })
  m.tube([[-0.02, 0.585, 0.715], [0, 0.578, 0.72], [0.02, 0.585, 0.715]], 0.004, { c: '#5a3526', sides: 5, n: 4 })
  m.twice(() => {
    m.ball([0.015, 0.021, 0.022], { at: [0.052, 0.694, 0.545], c: '#1d1211', detail: 2, gloss: 0.95 })
    m.ball(0.006, { at: [0.064, 0.703, 0.55], c: '#ffffff', glow: 0.3, detail: 1 })
    m.at([0.055, 0.735, 0.43], { rz: -0.85, rx: -0.35 }, () => { m.ball([0.036, 0.085, 0.016], { at: [0, 0.075, 0], c: COAT, detail: 2 }); m.ball([0.023, 0.062, 0.012], { at: [0, 0.073, 0.009], c: '#f0cdb0', detail: 2 }) })
    // antlers
    const horn = { c: (x, y) => mix('#7b4a31', '#d9b48a', smooth(0.9, 1.18, y)), sides: 8 }
    m.tube([[0.03, 0.745, 0.46], [0.055, 0.83, 0.42], [0.115, 0.95, 0.38], [0.145, 1.07, 0.4], [0.13, 1.17, 0.43]], (t) => lerp(0.0185, 0.008, t), { ...horn, n: 18 })
    m.tube([[0.045, 0.79, 0.44], [0.06, 0.84, 0.5], [0.07, 0.91, 0.54]], (t) => lerp(0.014, 0.006, t), { ...horn, n: 8 })
    m.tube([[0.12, 0.965, 0.38], [0.165, 1.02, 0.33], [0.185, 1.09, 0.31]], (t) => lerp(0.013, 0.006, t), { ...horn, n: 8 })
  })
  for (const [x, z, k] of [[0.06, 0.2, 0.03], [-0.06, 0.15, -0.03]]) {
    m.tube([[x, 0.42, z], [x, 0.25, z + k * 0.5], [x, 0.04, z + k]], (t) => lerp(0.052, 0.02, smooth(0, 0.6, t)), { c: (a, y) => mix(BELLY, COAT, smooth(0.05, 0.3, y)), sides: 10, n: 10 })
    m.ball([0.024, 0.022, 0.034], { at: [x, 0.018, z + k + 0.01], c: '#33241f', detail: 1 })
  }
  for (const [x, z] of [[0.065, -0.24], [-0.065, -0.3]]) {
    m.tube([[x, 0.44, z], [x, 0.28, z + 0.03], [x, 0.2, z - 0.045], [x, 0.04, z - 0.01]], (t) => lerp(0.078, 0.02, smooth(0, 0.55, t)), { c: (a, y) => mix(BELLY, COAT, smooth(0.05, 0.3, y)), sides: 10, n: 14 })
    m.ball([0.024, 0.022, 0.034], { at: [x, 0.018, z], c: '#33241f', detail: 1 })
  }
}
function fawn(m, rand) {
  const c = (x, y) => mix('#d98d52', '#f3d8b2', smooth(-0.02, -0.075, y))
  // curled up, its back going off to the right
  m.ball([0.21, 0.1, 0.12], { at: [0.11, 0.1, -0.06], c, detail: 4 })
  m.ball([0.105, 0.1, 0.115], { at: [0.25, 0.1, -0.02], c, detail: 3 })
  m.ball([0.1, 0.11, 0.1], { at: [-0.03, 0.11, 0.0], c, detail: 3 })
  for (let i = 0; i < 70; i++) {
    const a = rand() * 1.35 + 0.1, b = (rand() - 0.5) * 2.5, n = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]
    m.ball([0.0115, 0.006, 0.0115], { rx: 0.9 * n[2], rz: -0.9 * n[0], at: i % 4 ? [0.11 + n[0] * 0.209, 0.1 + n[1] * 0.1, -0.06 + n[2] * 0.12] : [0.25 + Math.abs(n[0]) * 0.104, 0.1 + n[1] * 0.1, -0.02 + n[2] * 0.115], c: '#fff6e6', detail: 1 })
  }
  for (const pts of [[[0.27, 0.06, 0.06], [0.2, 0.035, 0.13], [0.08, 0.028, 0.14]], [[-0.04, 0.06, 0.07], [0.02, 0.032, 0.13], [-0.1, 0.028, 0.14]]]) m.tube(pts, (t) => lerp(0.042, 0.018, t), { c: '#e2a56c', sides: 9, n: 12 })
  // neck, and its head turned to us
  m.tube([[-0.03, 0.13, 0.01], [-0.05, 0.24, 0.04], [-0.05, 0.31, 0.06]], (t) => lerp(0.075, 0.05, t), { c: (x, y, z) => mix('#d98d52', '#f3d8b2', smooth(0.04, 0.1, z)), sides: 14, n: 10 })
  m.at([-0.05, 0.355, 0.085], { rx: 0.15 }, () => {
    m.ball([0.07, 0.068, 0.072], { c: '#d98d52', detail: 3 })
    m.ball([0.037, 0.036, 0.055], { at: [0, -0.024, 0.062], c: '#f0cfa6', detail: 3 })
    m.ball([0.017, 0.013, 0.011], { at: [0, -0.014, 0.113], c: '#241a1a', detail: 2, gloss: 0.9 })
    m.twice(() => {
      m.ball([0.016, 0.021, 0.011], { at: [0.045, 0.006, 0.054], ry: 0.6, c: '#1d1211', detail: 2, gloss: 0.95 })
      m.ball(0.0062, { at: [0.045, 0.015, 0.065], c: '#ffffff', glow: 0.3, detail: 1 })
      m.at([0.05, 0.045, -0.01], { rz: -0.62 }, () => { m.ball([0.032, 0.075, 0.015], { at: [0, 0.06, 0], c: '#d98d52', detail: 2 }); m.ball([0.021, 0.056, 0.011], { at: [0, 0.06, 0.008], c: '#f7d5bf', detail: 2 }) })
    })
  })
}
