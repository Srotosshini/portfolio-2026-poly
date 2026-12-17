// Osaka, the second photo: under the castle at night, with a bunch of flowers.
import { girl } from '../../src/poly/girl.js'
import { circle, lerp, mix, mulberry } from '../../src/poly/kit.js'
import { on } from './place.js'
import { roof } from './roof.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.74, z: 3.35, lx: 0, ly: 1.07, fov: 26, day: 0.14, sun: 0 }
export const sky = ['#060a1e', '#16204a']
export const glow = [[0.008, 0.2], [0.035, 0.3]]
const at = on(camera)

export function build(m) {
  const rand = mulberry(41)
  m.box(40, 0.1, 30, { at: [0, -0.1, -12], c: '#4a4750', r: 0.01 })
  const [x, , z] = at(0.47, 0.6, -13)
  m.at([x, 0, z], { ry: -0.5, s: 0.79 }, () => castle(m, rand))
  // trees in the dark, and bushes lit from under them
  for (const [fx, fz, s, n, lit] of [[-0.06, -7, 1.0, 26, 0], [0.02, -8.5, 0.9, 20, 0], [1.05, -6, 0.85, 26, 1], [0.95, -7.5, 0.7, 20, 1]]) {
    const p = at(fx, 0.8, fz)
    m.at([p[0], 0, fz], { s }, () => {
      for (let i = 0; i < n; i++) m.ball(0.24 + rand() * 0.16, { at: [(rand() - 0.5) * 1.4, 0.15 + rand() * (lit ? 1 : 1.9), (rand() - 0.5) * 0.8], c: (lit ? ['#6d8f34', '#8aa63c', '#557a30'] : ['#1f3a2a', '#274632', '#1a3024'])[i % 3], detail: 1, flat: true, chip: 0.08 })
    })
    if (lit) m.light({ at: [p[0] - 0.3, 0.12, fz + 1.2], dir: [0.1, 0.4, -1], w: 0.6, h: 0.2, c: '#ffb74a', power: 1.5, rays: 30 })
  }
  // the lamp on its post
  const l = at(0.3, 0.545, -6)
  m.at([l[0], 0, -6], {}, () => {
    m.cyl(0.035, 0.028, l[1] - 0.12, { c: '#2a2a30', sides: 10 })
    m.lathe([[0.05, -0.13], [0.085, -0.06], [0.1, 0.07]], { at: [0, l[1], 0], c: '#fff2bf', sides: 18, glow: 1.5, group: 0 })
    m.lathe([[0.15, 0.07], [0.15, 0.085], [0.05, 0.14], [0, 0.15]], { at: [0, l[1], 0], c: '#33333a', sides: 18 })
    m.light({ at: [0, l[1], 0], r: 0.12, c: '#ffe2a0', power: 1.5, rays: 30 })
  })
  // the flash on her
  m.light({ at: [0.2, 1.3, 3.4], dir: [0.02, -0.15, -1], w: 0.4, h: 0.4, c: '#fff6ee', power: 6, rays: 60 })
  m.light({ at: [1.4, 1.2, -0.8], dir: [-0.8, -0.1, 0.5], w: 0.4, h: 0.8, c: '#ffb878', power: 2.4, rays: 40 })
  const g = at(0.63, 0.9, 0)
  m.at([g[0], 0.02, 0], { ry: -0.1, rz: -0.06 }, () => girl(m, { wear: 'madras', dress: '#dd9a94', arms: 'flowers', glasses: false, hair: '#2c1f1d', tips: '#4a352d', head: { ry: -0.04, rx: -0.02, rz: -0.15 } }))
}

const [TILE, TILE2, PLASTER, WOOD, GOLD] = ['#4f8370', '#3c6a5a', '#f4ead9', '#4c3a33', '#f0b93e']

// A pointed gable on the front, its own little roof running back into the big one.
function gable(m, w, h, deep, windows = 0) {
  const line = (t) => [t * (w / 2), h * Math.max(0, 1 - t) ** 1.22]
  const n = 9, left = Array.from({ length: n + 1 }, (_, i) => line(i / n))
  m.extrude([[-w / 2, 0], [w / 2, 0], ...left.slice(0, n).reverse(), ...left.slice(1, n).map(([x, y]) => [-x, y])], 0.04, { c: PLASTER, r: 0 })
  m.twice(() => {
    m.skin(1, 12, (u, v) => { const [x, y] = line(1.1 * (1 - v)); return [Math.max(0, x), (1.1 * (1 - v) > 1 ? -0.02 : y) + 0.05, lerp(0.2, -deep, u)] }, { c: TILE, two: true, thick: 0.06, flat: true, chip: 0.06 })
    m.tube(Array.from({ length: 9 }, (_, i) => { const [x, y] = line(1.08 * Math.min(1, i / 8)); return [x, y + 0.02, 0.2] }), 0.05, { c: '#e7d6b8', sides: 6, n: 20 })
    m.tube(Array.from({ length: 9 }, (_, i) => { const [x, y] = line(i / 8); return [x, y + 0.09, 0.19] }), 0.032, { c: TILE2, sides: 6, n: 20 })
  })
  m.ball([0.08, 0.12, 0.05], { at: [0, h * 0.8, 0.14], c: GOLD, detail: 1, flat: true, gloss: 0.8 })
  m.ball([0.06, 0.14, 0.06], { at: [0, h + 0.14, 0.14], c: GOLD, detail: 1, gloss: 0.8 })
  for (let i = 0; i < windows; i++) m.box(w * 0.04, h * 0.2, 0.03, { at: [(i - (windows - 1) / 2) * w * 0.062, h * 0.12, 0.04], c: '#33282a', r: 0.004, seg: 1 })
}

function castle(m, rand) {
  // great stones, sloping in
  const H = 1.75, B = 5.7, T = 4.55
  for (let k = 0; k < 4; k++) m.at([0, 0, 0], { ry: (k * Math.PI) / 2 }, () => {
    const rows = 7
    for (let j = 0; j < rows; j++) {
      const v = (j + 0.5) / rows, q = lerp(B, T, v ** 0.75) / 2, n = 9 + (j % 2)
      let x = -q
      for (let i = 0; i < n; i++) {
        const w = ((2 * q) / n) * (0.8 + rand() * 0.4)
        m.box(Math.min(w, q - x + 0.02) - 0.02, H / rows - 0.018, 0.3, { at: [x + w / 2, (j * H) / rows, q - 0.15], rx: -0.14, c: ['#a08876', '#8d7666', '#b39a85', '#7c685c'][Math.floor(rand() * 4)], r: 0.035, seg: 1, vary: 0.1 })
        x += w
        if (x > q - 0.1) break
      }
    }
  })
  m.box(T, H, T, { c: '#4d4039', r: 0 })
  const lights = (n, y, half, pairs) => { for (const p of pairs) for (const s of [-0.085, 0.085]) m.box(0.13, 0.24, 0.03, { at: [p + s, y, half], c: '#ffbf45', r: 0.012, seg: 1, glow: 1.35, group: 0 }) }
  const each = (fn) => { for (let k = 0; k < 4; k++) m.at([0, 0, 0], { ry: (k * Math.PI) / 2 }, () => fn(k)) }
  let y = H
  const storey = (w, h, W, up, next, o = {}) => {
    m.box(w, h + 0.1, w, { at: [0, y, 0], c: o.c ?? PLASTER, r: 0.01 })
    each((k) => {
      m.box(w + 0.02, 0.05, 0.03, { at: [0, y + 0.02, w / 2], c: WOOD, r: 0 })
      o.walls?.(k, y, w / 2)
    })
    y += h
    m.at([0, y, 0], {}, () => roof(m, W, next, up, o.lift))
    y += up
    return y
  }
  // lowest: a row of dark slots, and little brackets under it
  storey(4.6, 0.62, 5.4, 0.42, 3.8, { walls: (k, b, half) => { for (let i = 0; i < 16; i++) m.box(0.1, 0.26, 0.03, { at: [-2.05 + i * 0.273, b + 0.22, half], c: '#5b4034', r: 0.005, seg: 1 }); for (let i = 0; i < 20; i++) m.box(0.08, 0.1, 0.12, { at: [-2.15 + i * 0.226, b - 0.08, half], c: '#c9ad8c', r: 0.01, seg: 1 }) } })
  const b1 = y - 0.42
  storey(3.7, 0.5, 4.35, 0.36, 3.1, { walls: (k, b, half) => lights(0, b + 0.17, half, k === 1 ? [-0.75, 0.2, 1.1] : [1.25]) })
  const b2 = y - 0.36
  storey(3.0, 0.5, 3.65, 0.34, 2.4, { walls: (k, b, half) => lights(0, b + 0.16, half, k === 1 ? [-0.6, 0.5] : [-0.1, 0.75]) })
  const b3 = y - 0.34
  storey(2.3, 0.42, 2.95, 0.34, 1.75, { walls: (k, b, half) => lights(0, b + 0.1, half, k === 1 ? [0.2] : [0.6]) })
  // the gables on it: a big one, a smaller one above, and little ones round the side
  m.at([-0.45, b1 + 0.1, 2.3], {}, () => gable(m, 3.1, 1.28, 1.2, 9))
  m.at([-0.1, b3 + 0.04, 1.28], {}, () => gable(m, 1.9, 0.86, 0.8, 5))
  m.at([0, 0, 0], { ry: Math.PI / 2 }, () => {
    m.at([0.5, b1 + 0.1, 2.35], {}, () => gable(m, 1.5, 0.62, 0.7, 4))
    m.at([0, b2 + 0.08, 1.86], {}, () => gable(m, 1.9, 0.8, 0.8, 5))
  })
  // the top: dark, with gold on it, a rail round, and lit from inside
  const w = 1.65, h = 0.62
  m.box(w, h, w, { at: [0, y, 0], c: '#2f2728', r: 0.01 })
  each((k) => {
    m.box(w * 0.5, 0.2, 0.03, { at: [0, y + 0.3, w / 2], c: '#ff9a35', r: 0.01, seg: 1, glow: 1, group: 0 })
    m.box(w + 0.34, 0.05, 0.22, { at: [0, y + 0.08, w / 2 + 0.08], c: WOOD, r: 0.005 })
    m.box(w + 0.34, 0.03, 0.03, { at: [0, y + 0.25, w / 2 + 0.17], c: '#b0442f', r: 0.005 })
    for (let i = 0; i < 12; i++) m.box(0.025, 0.16, 0.025, { at: [(i / 11 - 0.5) * (w + 0.3), y + 0.1, w / 2 + 0.17], c: '#b0442f', r: 0 })
    for (const s of [-1, 1]) { m.ball([0.16, 0.07, 0.025], { at: [s * 0.5, y + 0.21, w / 2 + 0.005], c: GOLD, detail: 2, gloss: 0.9 }); m.ball([0.055, 0.055, 0.025], { at: [s * 0.36, y + 0.25, w / 2 + 0.01], c: GOLD, detail: 1, gloss: 0.9 }) }
  })
  y += h
  m.at([0, y, 0], {}, () => roof(m, 2.6, 1.3, 0.36, 0.2))
  y += 0.3
  // the last roof: gables front and back, a ridge between, and the two gold fish
  m.at([0, y, 0.68], {}, () => gable(m, 1.4, 0.66, 1.5, 0))
  m.at([0, y, -0.68], { ry: Math.PI }, () => gable(m, 1.4, 0.66, 0.3, 0))
  m.ball([0.2, 0.17, 0.03], { at: [0, y + 0.2, 0.75], c: '#c6f06a', detail: 2, glow: 0.7, group: 0 })
  m.box(0.1, 0.1, 1.7, { at: [0, y + 0.68, 0], c: TILE2, r: 0.02 })
  for (const s of [-1, 1]) m.tube([[0, y + 0.74, s * 0.7], [0, y + 0.95, s * 0.74], [0, y + 1.1, s * 0.6], [0, y + 1.22, s * 0.68]], (t) => lerp(0.085, 0.02, t), { c: GOLD, sides: 8, n: 12, gloss: 0.9 })
  // lit from the ground, and from each roof
  each((k) => {
    if (k === 2 || k === 3) return
    m.light({ at: [0, 0.3, 5.2], dir: [0, 0.75, -1], w: 3.6, h: 0.4, c: '#ffa56a', power: 3.4, rays: 50 })
    m.light({ at: [0, 4.4, 5.2], dir: [0, 0.15, -1], w: 3, h: 0.6, c: '#ffe4c4', power: 2.3, rays: 50 })
  })
}
