// Mount Fuji: up on the deck, taking its picture just as its top comes out of the clouds.
import { girl } from '../../src/poly/girl.js'
import { lerp, mix, mulberry, smooth } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.86, z: 3.6, lx: 0, ly: 0.83, fov: 26, day: 1.05, sun: 1.3 }
export const sky = ['#cfdcea', '#f2f5f9']
const at = on(camera)
// how far down the woods are, rising towards the mountain
const low = (z) => lerp(-2.3, 0.45, Math.max(0, Math.min(1, (-5 - z) / 20)))

export function build(m) {
  const rand = mulberry(31)
  mountain(m, rand)
  woods(m, rand)
  village(m, rand)
  deck(m)
  m.light({ at: [-1.2, 2, 3.4], dir: [0.4, -0.35, -1], w: 1.8, h: 1, c: '#fff6ea', power: 2.2, rays: 50 })
  m.at([0.22, -0.13, 0.12], { ry: Math.PI + 0.12, s: 1.07 }, () => girl(m, { wear: 'dress', dress: '#77696f', lace: '#fffaf3', arms: 'phone', long: true, behind: true, glasses: false, hair: '#2a1d1b', tips: '#5b3a2c', head: { rx: -0.06, ry: 0.14, rz: 0.08 } }))
}

function mountain(m, rand) {
  const Z = -36, [x] = at(0.4, 0.2, Z), top = at(0.4, 0.07, Z)[1], H = 7
  const r = (t) => 0.95 + 3.3 * ((t * H) / 2.6) ** 1.1
  m.skin(90, 40, (u, v) => {
    const a = -u * Math.PI * 2, t = 1 - v, ridge = 1 + 0.05 * Math.sin(a * 9) * smooth(0, 0.3, t) + 0.03 * Math.sin(a * 23 + t * 5)
    const rim = 0.16 * Math.sin(a * 3 + 1) * smooth(0.12, 0, t)
    return [x + Math.cos(a) * r(t) * ridge, top - t * H + rim, Z + Math.sin(a) * r(t) * ridge * 0.4]
  }, {
    c: (px, y, pz) => {
      const d = top - y, a = Math.atan2(pz - Z, px - x)
      const streak = 0.55 * Math.sin(a * 13 + 1.2) + 0.45 * Math.sin(a * 29)
      const snow = smooth(0.05, 0.35, streak * 0.9 + 0.95 - d * 0.85)
      return mix(mix('#7f9dc8', '#a9c0dc', smooth(1, 4, d)), '#ffffff', snow)
    }, flat: true,
  })
  m.ball([r(0) * 0.96, 0.1, r(0) * 0.36], { at: [x, top - 0.02, Z], c: '#8ea9cf', detail: 2 })
  // the clouds it stands in: long soft banks, one in front of another
  for (const [py, z, s, n, c] of [[0.3, -33, 1.3, 34, '#f6f8fc'], [0.345, -31, 1.25, 34, '#eef2f8'], [0.385, -29, 1.0, 30, '#e3eaf3']]) for (let i = 0; i < n; i++) {
    const p = at((i + rand()) / n * 1.16 - 0.08, py + (rand() - 0.5) * 0.035, z)
    m.ball([s * (1.0 + rand() * 0.9), s * (0.36 + rand() * 0.24), 0.6], { at: [p[0], p[1], z + rand()], c, bounce: '#ffffff', glow: 0.18, group: 0, detail: 3 })
  }
  for (const [px, py, s] of [[0.1, 0.1, 0.8], [0.18, 0.12, 1], [0.86, 0.14, 1], [0.94, 0.11, 0.8], [0.78, 0.15, 0.6]]) { const p = at(px, py, -38); m.ball([s * 1.5, s * 0.36, 0.5], { at: p.slice(0, 3), c: '#ffffff', glow: 0.22, group: 0, detail: 3 }) }
  // its long blue foot
  for (const [py, z, c] of [[0.4, -28, '#8fb0cf'], [0.44, -27, '#7ba2be'], [0.465, -26, '#6f9eaa']]) { const p = at(0.5, py, z); m.skin(40, 2, (u, v) => { const X = (u - 0.5) * 19; return [X, lerp(-2, p[1] + 0.1 * Math.sin(X * 0.6 + z) + 0.05 * Math.sin(X * 1.7), v), z] }, { c }) }
}

function woods(m, rand) {
  m.skin(4, 20, (u, v) => { const z = lerp(-3, -25.5, v); return [(u - 0.5) * 40, low(z), z] }, { c: '#4e7d4a' })
  // thousands of trees: pointed ones near, round tops further off
  for (let i = 0; i < 950; i++) {
    const z = -5 - 20 * rand() ** 1.3, w = 3 + -z * 0.33, x = (rand() - 0.5) * 2 * w
    if (z > -13.4 && z < -8 && x > -4.4 && x < -0.5) continue // (the village)
    if (z > -9 && Math.abs(x + 1.2) < 0.9 && rand() > 0.35) continue
    const far = smooth(-8, -24, z), c = mix(['#4f8a45', '#63a052', '#3f7540', '#76ad57', '#578f4b'][i % 5], '#7fa8a0', far * 0.55)
    const s = 0.75 + rand() * 0.6
    if (i % 3) m.lathe([[0.34 * s, 0.1], [0.2 * s, 0.5 * s], [0.25 * s, 0.5 * s], [0.12 * s, 0.9 * s], [0.16 * s, 0.9 * s], [0, 1.35 * s]], { at: [x, low(z), z], c, sides: 7, flat: true, chip: 0.05, ry: rand() * 3 })
    else m.ball([0.4 * s, 0.42 * s, 0.4 * s], { at: [x, low(z) + 0.45 * s, z], c, detail: 1, flat: true, chip: 0.1 })
  }
}
function village(m, rand) {
  // a little white tower with a pointed roof, and a long timbered hall
  const t = at(0.17, 0.66, -13)
  m.at([t[0], low(-13), -13], {}, () => {
    const h = at(0, 0.62, -13)[1] - low(-13)
    m.box(0.28, h, 0.28, { c: '#faf7ef', r: 0.01 })
    m.box(0.12, 0.2, 0.02, { at: [0, h - 0.36, 0.142], c: '#6e5a50', r: 0.004 })
    m.lathe([[0.27, 0], [0.12, 0.28], [0, 0.72]], { at: [0, h, 0], c: '#9a4438', sides: 4, ry: Math.PI / 4, flat: true })
  })
  const p = at(0.27, 0.66, -10)
  m.at([p[0], low(-10), -10], { ry: 0.25 }, () => {
    m.box(2.2, 0.62, 1.1, { c: '#f4e6cd', r: 0.01 })
    for (let i = 0; i < 9; i++) m.box(0.05, 0.62, 0.02, { at: [-1.05 + i * 0.2625, 0, 0.555], c: '#6f4638', r: 0 })
    for (const y of [0.3, 0.58]) m.box(2.2, 0.05, 0.02, { at: [0, y, 0.556], c: '#6f4638', r: 0 })
    for (const s of [-1, 1]) m.box(2.5, 0.06, 0.86, { at: [0, 0.76, s * 0.33], rx: s * 0.5, c: '#a3564a', r: 0.01 })
  })
  for (const [px, py, w] of [[0.4, 0.68, 0.7], [0.46, 0.69, 0.5]]) { const q = at(px, py, -9); m.box(w, 0.04, 0.36, { at: [q[0], low(-9) + 0.1, -9], c: '#52c4ec', r: 0.01, gloss: 0.8 }) }
  // a car park, with a few cars
  const c = at(0.22, 0.83, -7)
  m.box(2.4, 0.03, 1.7, { at: [c[0], low(-7) + 0.1, -7], c: '#8d9096', r: 0 })
  for (let i = 0; i < 7; i++) m.box(0.025, 0.034, 0.55, { at: [c[0] - 0.9 + i * 0.3, low(-7) + 0.1, -7.4], c: '#f1f1ee', r: 0 })
  for (const [i, col] of [[0, '#e6574c'], [2, '#f4f4f2'], [3, '#4e86c9'], [5, '#f2c14b']]) m.at([c[0] - 0.75 + i * 0.3, low(-7) + 0.13, -7.4], {}, () => { m.box(0.18, 0.1, 0.4, { c: col, r: 0.03 }); m.box(0.15, 0.08, 0.2, { at: [0, 0.09, -0.02], c: '#394450', r: 0.03 }) })
}

function deck(m) {
  const white = { c: '#f5f8f7', sides: 12, gloss: 0.5 }
  m.box(6, 0.08, 2.4, { at: [0, -0.13, 0.55], c: '#b9bdc2', r: 0.01 })
  // white pipes: the rail just past the glass
  for (const [y, z, r] of [[0.06, -0.62, 0.05], [-0.1, -0.5, 0.055], [0.2, -1.0, 0.02], [0.33, -1.0, 0.02], [0.46, -1.0, 0.023]]) m.tube([[-3, y - 0.02, z], [0, y, z], [3, y + 0.035, z]], r, { ...white, n: 2 })
  for (let i = 0; i < 7; i++) m.cyl(0.018, 0.018, 0.46, { at: [-1.75 + i * 0.6, 0.02, -1.0], ...white })
  for (let i = 0; i < 6; i++) m.box(0.07, 0.16, 0.06, { at: [-1.6 + i * 0.72, -0.08, -0.56], c: '#e8edec', r: 0.012 })
  // the glass, in its frame
  m.box(6, 0.026, 0.04, { at: [0, 0.78, -0.3], c: '#eceeee', r: 0.008, gloss: 0.6 })
  for (const x of [-0.72, 0.1, 0.98]) m.box(0.034, 0.95, 0.034, { at: [x, -0.15, -0.3], c: '#dfe3e5', r: 0.008, gloss: 0.6 })
}

// a little shine on the glass
export function after(g) {
  g.save()
  g.globalAlpha = 0.16
  g.fillStyle = '#ffffff'
  for (const [x, w] of [[0.3, 0.05], [0.385, 0.018]]) { g.beginPath(); g.moveTo(x, 0.56); g.lineTo(x + w, 0.56); g.lineTo(x + w - 0.1, 0.86); g.lineTo(x - 0.1, 0.86); g.fill() }
  g.restore()
}
