// Osaka: at night in Super Nintendo World, arms out, running in.
import { girl } from '../../src/poly/girl.js'
import { circle, lerp, mix, mulberry, soften } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 1024
export const camera = { x: 0, y: 0.7, z: 4.9, lx: 0, ly: 1.0, fov: 26, day: 0.16, sun: 0 }
export const sky = ['#090b16', '#141a2c']
export const glow = [[0.008, 0.14], [0.04, 0.2]]
const at = on(camera)

export function build(m) {
  const rand = mulberry(8)
  m.box(14, 0.1, 12, { at: [0, -0.1, -4], c: '#4d8073', r: 0.01, gloss: 0.8 })
  m.box(1.7, 0.02, 1.5, { at: [0.62, -0.005, -1.45], c: '#b9c0bd', r: 0.01 })
  castle(m, rand)
  // the hills, in layers, with coins along the top
  const big = at(0.62, 0.345, -3.9)
  m.at([big[0], big[1], -4.4], { ry: -0.12 }, () => {
    cliff(m, rand, 1.22, 0.98, 1)
    for (let i = 0; i < 4; i++) m.at([-0.28 + i * 0.145, 1.17, 0.42], { ry: -0.15 }, () => coin(m))
  })
  const far = at(0.94, 0.36, -4.1)
  m.at([far[0], far[1], -4.7], { ry: -0.3 }, () => {
    cliff(m, rand, 1.1, 0.86, 1)
    for (const x of [-0.42, -0.2]) m.at([x, 0.42, 0.52], {}, () => ask(m, 0.17))
  })
  const low = at(0.5, 0.47, -3.1)
  m.at([low[0], low[1], -3.6], {}, () => cliff(m, rand, 2.6, 0.36, 1))
  tree(m, rand, at(0.76, 0.275, -3.15))
  shroom(m, at(0.67, 0.365, -2.35))
  steps(m)
  panel(m, rand)
  mound(m, rand)
  const tall = at(0.315, 0.53, -1.75)
  m.at([tall[0], tall[1], -1.75], {}, () => {
    pipe(m, 0.2, 0.52, '#1f9670')
    m.at([0, 0.52, 0], {}, () => biter(m))
  })
  const near = at(0.71, 0.5, -1.15)
  m.at([near[0], 0, -1.15], {}, () => pipe(m, 0.245, 0.84, '#35b455'))
  crate(m, at(0.9, 0.9, -0.75))
  beds(m, rand)
  // a post with a rope
  m.at([0.5, 0, -0.62], {}, () => {
    m.cyl(0.075, 0.07, 0.015, { c: '#c9ced6', sides: 20, gloss: 0.9 })
    m.cyl(0.013, 0.013, 0.42, { c: '#c9ced6', sides: 8, gloss: 0.9 })
    m.tube([[0, 0.4, 0], [-0.2, 0.26, -0.1], [-0.42, 0.3, -0.2]], 0.009, { c: '#33363d', sides: 6 })
  })
  // lamps
  lamp(m, at(0.965, 0.265, -0.9), 0.17, 9)
  lamp(m, at(0.235, 0.565, -2.15), 0.085)
  lamp(m, at(0.075, 0.335, -3.2), 0.08)
  lamp(m, at(0.12, 0.275, -3.5), 0.09)
  lamp(m, at(0.42, 0.22, -3.6), 0.075)
  // the light on all of it
  m.light({ at: [-0.6, 3.2, 1.6], dir: [0.12, -0.55, -1], w: 2.2, h: 1, c: '#fff1dc', power: 4.6, rays: 60 })
  m.light({ at: [1.2, 2.2, 3.6], dir: [-0.3, -0.35, -1], w: 1.2, h: 1, c: '#e6e8ff', power: 2.6, rays: 50 })
  m.light({ at: [-2, 1.2, -3.4], dir: [0.2, 0.5, -1], w: 1, h: 0.6, c: '#cfdcff', power: 2.6, rays: 30 })
  m.light({ at: [-0.5, 1.5, 2.6], dir: [0.18, -0.3, -1], w: 0.7, h: 0.7, c: '#ffe9d2', power: 1.6, rays: 50 })
  m.at([0.02, 0, 0], { ry: Math.PI - 0.12 }, () => girl(m, { dress: '#5f5c66', arms: 'wide', behind: true, tied: true, kick: true, shoes: '#2a272e', hair: '#4a3028', tips: '#6b463a', glasses: false, head: { rx: -0.1, ry: 0.1, rz: 0.06 } }))
}

// ---- earth, in layers: sand, and stones pressed into clay, with grass over the edge
const GRASS = ['#3f9d3a', '#4cb043', '#338a35']
function cliff(m, rand, w, h, d) {
  const wavy = (k) => (x, y, z) => [x, y + 0.02 * Math.sin(x * 5 + k) + 0.012 * Math.sin(z * 7 + k), z]
  const rows = [['#c48a52', 0.3], ['#9b6544', 0.24], ['#8c8158', 0.08], ['#cf9658', 0.2], ['#9b6544', 0.2]]
  const all = rows.reduce((s, r) => s + r[1], 0)
  let y = 0
  for (const [c, part] of rows) {
    const t = (part / all) * h, stones = c === '#9b6544', out = stones ? 0 : 0.02
    m.box(w + out, t + 0.035, d + out, { at: [0, y - 0.015, 0], c, r: 0.016, grid: 0.12, warp: wavy(y * 9) })
    if (stones) for (let i = 0; i < (w * t) / 0.0032; i++) {
      const x = (rand() - 0.5) * w * 0.97, q = y + 0.02 + rand() * (t - 0.035)
      const s = 0.012 + rand() * 0.013
      m.ball([s * 1.25, s * 0.8, 0.012], { at: wavy(y * 9)(x, q, d / 2), rz: rand() - 0.5, c: ['#e8c9a4', '#d9b48c', '#f0d8ba'][i % 3], detail: 1, flat: true })
    }
    y += t
  }
  m.box(w + 0.07, 0.1, d + 0.07, { at: [0, h - 0.01, 0], c: GRASS[0], r: 0.045, grid: 0.12, warp: wavy(y * 9) })
  for (let i = 0; i < w / 0.034; i++) m.ball([0.024, 0.034 + rand() * 0.016, 0.02], { at: wavy(y * 9)(-w / 2 + (i + 0.5) * 0.034, h + 0.015, d / 2 + 0.032), c: GRASS[i % 3], detail: 1 })
}
function coin(m) {
  m.cyl(0.078, 0.078, 0.03, { rx: Math.PI / 2, c: '#f2b21e', sides: 26, r: 0.008, gloss: 0.9, glow: 0.12, group: 0 })
  m.at([0, 0, 0.03], {}, () => m.box(0.026, 0.085, 0.01, { mid: true, c: '#c67d10', r: 0.005, gloss: 0.8 }))
}
// a lit block, with its question mark
function ask(m, s) {
  m.box(s, s, s, { mid: true, c: '#ffb412', r: s * 0.09, glow: 0.42, group: 0 })
  m.at([0, 0, s * 0.51], { s }, () => {
    for (const x of [-0.38, 0.38]) for (const y of [-0.38, 0.38]) m.ball([0.045, 0.045, 0.02], { at: [x, y, 0], c: '#c9790f', detail: 1 })
    const o = { c: '#fffdf0', r: 0.02, seg: 1, glow: 1, group: 0, mid: true }
    for (const [x, y, w, h] of [[0.02, 0.3, 0.36, 0.14], [-0.2, 0.19, 0.16, 0.2], [0.2, 0.15, 0.16, 0.26], [0.08, -0.02, 0.2, 0.15], [0.03, -0.1, 0.15, 0.14], [0.03, -0.32, 0.15, 0.14]]) m.box(w, h, 0.06, { at: [x, y, 0], ...o })
  })
}
function pipe(m, r, h, c) {
  const dark = mix(c, '#06251c', 0.75), lip = Math.min(0.17, h * 0.28)
  m.cyl(r * 0.86, r * 0.86, h - lip * 0.5, { c, sides: 44, r: 0.005, gloss: 0.75 })
  m.lathe([[r * 0.84, h - lip], [r * 0.97, h - lip], [r, h - lip + 0.02], [r, h - 0.02], [r * 0.97, h], [r * 0.82, h], [r * 0.8, h - 0.02], [r * 0.8, h - 0.09], [0, h - 0.09]], { c: (x, y, z) => (Math.hypot(x, z) < r * 0.81 ? dark : mix(c, '#000000', 0)), sides: 44, gloss: 0.75 })
}
function lamp(m, [x, y, z], r, post = 3) {
  const teal = '#63bdb8'
  m.at([x, y, z], {}, () => {
    m.ball(r, { c: '#e6fbf6', glow: 0.95, group: 0, detail: 3 })
    m.lathe([[r * 1.005, -0.03 * r], [r * 1.05, 0], [r * 1.005, 0.06 * r]], { c: teal, sides: 36 })
    for (const a of [0.5, 2.1]) m.tube(circle(r * 1.02, 20, 0.35, Math.PI - 0.35).map(([p, q]) => [p * Math.cos(a), q, p * Math.sin(a)]), r * 0.035, { c: teal, sides: 6, n: 24 })
    m.cyl(r * 0.4, r * 0.16, r * 0.28, { at: [0, r * 0.92, 0], c: teal, sides: 18 })
    m.ball([r * 0.13, r * 0.24, r * 0.13], { at: [0, r * 1.3, 0], c: '#8a78c0' })
    m.lathe([[r * 0.22, -r * post], [r * 0.22, -r * 1.7], [r * 0.5, -r * 1.35], [r * 0.56, -r * 0.8], [0, -r * 0.75]], { c: teal, sides: 20, gloss: 0.5 })
    m.light({ at: [0, 0, 0], r: r * 1.2, c: '#eafffa', power: 0.5, rays: 24 })
  })
}

// ---- the dark castle at the back
function castle(m, rand) {
  const [x, y, z, k] = at(0.235, 0.36, -5.6), steel = '#656a77', dark = '#3c404b'
  const tower = (r, h, big) => {
    m.cyl(r * 1.04, r * 0.96, h, { c: steel, sides: 20, flat: true, chip: 0.08, gloss: 0.8 })
    for (const q of big ? [0.36, 0.62, 0.86] : [0.8]) m.lathe([[r * 0.95, h * q], [r * 1.16, h * q + 0.02], [r * 1.16, h * q + 0.08], [r * 0.95, h * q + 0.11]], { c: dark, sides: 20, flat: true, gloss: 0.8 })
    m.lathe([[r, h], [r * 1.22, h + 0.07], [r * 1.22, h + 0.17], [0, h + 0.17]], { c: steel, sides: 20, flat: true, chip: 0.08, gloss: 0.8 })
    const n = big ? 14 : 9
    for (let i = 0; i < n; i++) m.at([Math.sin((i / n) * 6.283) * r * 1.1, h + 0.16, Math.cos((i / n) * 6.283) * r * 1.1], { ry: (i / n) * 6.283 }, () => m.box(r * 0.3, 0.1, r * 0.22, { c: steel, r: 0.01, seg: 1, gloss: 0.8 }))
  }
  m.at([x, y - 0.9, z], {}, () => {
    tower(0.46, 1.9, true)
    for (let i = 0; i < 9; i++) {
      const a = -1.5 + i * 0.375
      for (const q of [0.8, 1.3]) m.at([Math.sin(a) * 0.5, q, Math.cos(a) * 0.5], { ry: a }, () => m.lathe([[0.065, 0], [0, 0.17]], { rx: 1.2, c: '#c3c8d2', sides: 5, flat: true, gloss: 0.9 }))
    }
    m.cyl(0.24, 0.24, 0.05, { at: [0, 1.06, 0.45], rx: Math.PI / 2, c: dark, sides: 24, gloss: 0.8 })
    m.ball([0.15, 0.17, 0.07], { at: [0, 1.06, 0.5], c: steel, detail: 1, flat: true, gloss: 0.8 })
    m.twice(() => {
      m.tube([[0.42, 2.0, 0.1], [0.68, 1.98, 0.14], [0.84, 2.1, 0.14], [0.86, 2.32, 0.12]], (t) => lerp(0.13, 0.012, t ** 1.2), { c: '#b4bac8', sides: 12, n: 16, gloss: 0.95 })
    })
  })
  for (const [px, r, h] of [[0.035, 0.28, 1.3], [0.4, 0.2, 1.36]]) {
    const p = at(px, 0.36, -5.4)
    m.at([p[0], p[1] - 0.9, p[2]], {}, () => tower(r, h))
  }
  m.at([x, y - 0.9, z + 0.1], {}, () => {
    m.box(3, 1.2, 0.3, { c: dark, r: 0.01, gloss: 0.6 })
    for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) m.box(0.2, 0.09, 0.03, { at: [-1.45 + i * 0.215 + (j % 2) * 0.1, 0.5 + j * 0.115, 0.15], c: steel, r: 0.01, seg: 1, vary: 0.25, gloss: 0.6 })
  })
}

// ---- grey steps on the left, with lights along the rail
function steps(m) {
  const [x, y] = at(0.1, 0.86, -2.7)
  m.at([x, 0, -2.7], {}, () => {
    m.extrude([[-1.2, 0], [0.5, 0], [0.5, 0.62], [-0.28, 1.36], [-1.2, 1.36]], 0.4, { at: [0, 0, -0.4], c: '#8f939d', r: 0.015 })
    m.extrude([[0.5, 0.62], [0.5, 0.69], [-0.26, 1.43], [-1.2, 1.43], [-1.2, 1.36], [-0.28, 1.36]], 0.46, { at: [0, 0, -0.42], c: '#b7bbc4', r: 0.012 })
    for (const [x0, y0] of [[-0.95, 0.35], [-0.95, 0.72], [-0.95, 1.08]]) m.box(1.2, 0.012, 0.01, { at: [x0 + 0.35, y0, 0.002], c: '#787c87', r: 0 })
  })
  const a = at(0.15, 0.475, -3.15), b = at(0.3, 0.575, -3.0)
  for (let i = 0; i < 9; i++) {
    const t = i / 8, p = [0, 1, 2].map((k) => lerp(a[k], b[k], t))
    m.box(0.09, 0.05, 0.1, { at: p, c: '#ffca6a', r: 0.005, seg: 1, glow: 0.8, group: 0 })
    if (i % 2 === 0) m.cyl(0.012, 0.012, 0.16, { at: p, c: '#d9a64a', sides: 6, glow: 0.2, group: 0 })
  }
  m.tube([a, b].map(([p, q, r]) => [p, q + 0.17, r]), 0.015, { c: '#f0c064', sides: 6, n: 2, glow: 0.3, group: 0 })
}

// ---- the big red board, all diamonds
function panel(m) {
  const [x, y, z, k] = at(0.72, 0.88, -2.05), w = 0.6 * k, h = 0.475 * k
  m.at([x, 0, z], { ry: -0.14 }, () => {
    m.box(w, h + 0.12, 0.16, { at: [0, 0, -0.16], c: '#d5352f', r: 0.03, gloss: 0.5 })
    m.frame(w, h + 0.12, 0.085, 0.05, { at: [0, (h + 0.12) / 2, 0], c: '#e0443a', gloss: 0.5 })
    const [iw, ih] = [w - 0.17, h - 0.05], uv = m.drawing(iw, ih, 420, (g, W, H) => {
      const s = W / 6.5
      for (let j = -1; j < 16; j++) for (let i = -1; i < 9; i++) {
        const [cx, cy] = [i * s + (j % 2 ? s / 2 : 0), (j * s * 1.16) / 2]
        g.fillStyle = j % 2 ? '#f59a86' : (i + (j >> 1)) % 3 ? '#cf3f3a' : '#dc5a50'
        g.beginPath()
        g.moveTo(cx, cy - s * 0.565), g.lineTo(cx + s * 0.485, cy), g.lineTo(cx, cy + s * 0.565), g.lineTo(cx - s * 0.485, cy)
        g.fill()
      }
    }, '#b92f2f')
    m.plane(iw, ih, { at: [0, 0.085, 0.012], c: '#ffffff', uv, bounce: '#d8564c', grid: 0.1, gloss: 0.3 })
    m.twice(() => { m.ball([0.032, 0.032, 0.02], { at: [w / 2 - 0.05, h + 0.07, 0.05], c: '#eef1f5', gloss: 0.9 }) })
  })
}

// ---- the round grassy mound, its bricks and the block
function mound(m, rand) {
  const [x, y, z, k] = at(0.4, 0.535, -1.75), top = y, w = 0.25 * k
  m.at([x, 0, z], { s: [1, 1, 0.62] }, () => {
    m.lathe([[w * 0.94, 0], [w * 0.95, top * 0.22], [w * 0.97, top * 0.3]], { c: '#c98a4c', sides: 50 })
    m.lathe([[w * 0.97, top * 0.28], [w * 1.0, top * 0.33], [w * 0.97, top * 0.4]], { c: '#a59a72', sides: 50 })
    m.lathe([[w * 0.95, top * 0.4], [w * 0.97, top * 0.9]], { c: '#d99a58', sides: 50, grid: 0.1 })
    m.lathe([[w, top * 0.88], [w * 1.06, top * 0.93], [w * 1.05, top * 1.0], [w * 0.96, top * 1.04], [0, top * 1.05]], { c: GRASS[0], sides: 50 })
    // leaves hanging over the edge
    for (let j = 0; j < 4; j++) for (let i = 0; i < 62; i++) {
      const a = ((i + (j % 2) / 2) / 62 - 0.5) * Math.PI * 1.3
      m.at([Math.sin(a) * w * (1.07 + j * 0.004), top * (1.0 - j * 0.042) - rand() * 0.01, Math.cos(a) * w * (1.07 + j * 0.004)], { ry: a }, () => {
        m.ball([0.021, 0.034, 0.016], { c: GRASS[(i * 2 + j) % 3], detail: 1 })
        if (j > 1 && i % 2) m.ball([0.006, 0.016, 0.006], { at: [0, -0.012, 0.014], c: '#d8dc5a', detail: 0 })
      })
    }
  })
  const b = at(0.295, 0.62, -1.75 + w * 0.5)
  m.at([b[0] + 0.02, b[1] - 0.15, -1.75 + w * 0.52], { ry: -0.1 }, () => {
    m.box(0.92, 0.3, 0.12, { at: [0.1, 0, -0.07], c: '#8c4f3a', r: 0.008 })
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) m.box(0.148, 0.09, 0.05, { at: [-0.28 + i * 0.155 - (j % 2) * 0.07, 0.008 + j * 0.099, 0.0], c: '#cd7f5f', r: 0.012, vary: 0.1 })
    m.at([0.0, 0.155, 0.05], {}, () => ask(m, 0.3))
    m.light({ at: [0, 0.15, 0.3], dir: [0, -0.1, 1], w: 0.25, h: 0.25, c: '#ffce5a', power: 0.9, rays: 24 })
  })
  // the round stone on top
  const s = at(0.435, 0.51, -1.7)
  m.ball(0.12, { at: [s[0], top + 0.09, -1.72], c: '#b98658', detail: 1, flat: true, chip: 0.1 })
}

// ---- what lives in the tall pipe: all mouth
function biter(m) {
  // leaves and stalk
  m.tube([[0.02, -0.08, 0], [0.08, 0.1, 0.0], [0.15, 0.24, -0.02], [0.06, 0.4, -0.03]], 0.042, { c: '#2c9148', sides: 12, n: 16 })
  const leaf = (l) => m.skin(8, 14, (u, v) => {
    const s = u * 2 - 1, q = Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.08)) ** 0.75 * (1 + 0.1 * Math.cos(v * 26))
    return [l * v, 0.11 * Math.sin(v * 2.6) + 0.035 * Math.abs(s) * q, -s * 0.1 * q]
  }, { c: (x, y, z) => mix('#2f9e48', '#8fd35c', Math.exp(-((z / 0.014) ** 2))), two: true, thick: 0.012 })
  m.at([0.04, 0.02, 0.06], { ry: -0.35, rz: 0.2, rx: 0.5 }, () => leaf(0.32))
  m.at([0, 0.02, 0.06], { ry: Math.PI + 0.35, rz: 0.2, rx: 0.5 }, () => leaf(0.24))
  m.at([-0.09, 0.41, 0.06], { ry: 0.5, rz: -0.06 }, () => {
    const r = 0.2
    const jaw = (up, open) => m.at([0.14, 0, 0], { rz: -open * up }, () => m.at([-0.14, 0, 0], { s: [1.1, up, 1] }, () => {
      const dome = Array.from({ length: 9 }, (_, i) => [r * Math.cos((i / 8) * (Math.PI / 2)), r * 0.86 * Math.sin((i / 8) * (Math.PI / 2))])
      m.lathe(dome, { c: '#d42d2c', sides: 36, gloss: 0.6 })
      m.lathe([[r * 0.96, 0.012], [0, 0.012]].reverse(), { rx: Math.PI, at: [0, 0.024, 0], c: '#7b1a24', sides: 36 })
      // spots
      for (const [a, b, s] of [[0.2, 0.75, 0.05], [1.5, 0.6, 0.046], [-1.1, 0.7, 0.05], [2.8, 0.75, 0.045], [0.9, 1.35, 0.045]]) {
        const p = [Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r * 0.86, Math.cos(a) * Math.cos(b) * r]
        m.ball(s, { at: p.map((v) => v * 0.88), c: '#fff6ee', detail: 2, gloss: 0.5 })
      }
      m.tube(circle(r * 1.0, 24).map(([p, q]) => [p, 0, q]), 0.046, { closed: true, n: 48, sides: 12, c: '#fff8f0', gloss: 0.5 })
      for (const a of [-2.3, -1.75, -1.2, -0.6, 0]) m.at([Math.sin(a) * r * 0.86, -0.025, Math.cos(a) * r * 0.86], { rx: Math.PI }, () => m.lathe([[0.026, 0], [0.02, 0.035], [0, 0.075]], { c: '#ffffff', sides: 10, gloss: 0.6 }))
    }))
    jaw(1, 0.3)
    jaw(-1, 0.26)
    m.ball([0.09, 0.03, 0.07], { at: [-0.05, -0.02, 0], rz: -0.1, c: '#e2566a', detail: 2, gloss: 0.6 })
  })
}

function tree(m, rand, [x, y, z]) {
  m.at([x, y, z], {}, () => {
    for (const [a, b, c, r] of [[0, 0.12, 0, 0.26], [-0.18, -0.08, 0.05, 0.22], [0.2, -0.06, 0.04, 0.23], [0.02, -0.14, 0.12, 0.25], [-0.1, 0.2, -0.04, 0.18], [0.13, 0.2, -0.02, 0.18]]) m.ball(r, { at: [a, b, c], c: '#2f8a44', detail: 3 })
    for (const [a, b, c] of [[-0.26, 0.15, 0.17], [0.05, 0.04, 0.35], [-0.33, -0.16, 0.17], [0.34, -0.12, 0.22], [0.25, 0.22, 0.14]]) {
      m.ball(0.06, { at: [a, b, c], c: '#ff6a14', glow: 0.75, group: 0, detail: 2 })
      m.ball([0.03, 0.012, 0.03], { at: [a, b + 0.058, c], c: '#2c7a3a', detail: 1 })
    }
  })
}
// a brown one, looking the other way
function shroom(m, [x, y, z]) {
  m.at([x, y, z], {}, () => {
    m.cyl(0.09, 0.07, 0.16, { at: [0, -0.1, 0], c: '#edcfa4', sides: 18 })
    m.lathe([[0, 0], [0.12, -0.01], [0.175, 0.03], [0.17, 0.1], [0.12, 0.19], [0.06, 0.225], [0, 0.23]], { c: '#8a4e33', sides: 28, gloss: 0.3 })
    m.twice(() => m.ball([0.055, 0.03, 0.075], { at: [0.06, -0.1, 0], c: '#3d2a26' }))
  })
}

function crate(m, [x, , z]) {
  const W = 0.4, H = 0.82, wood = ['#c79a5e', '#b98a50', '#d3a86c']
  const board = (a, b, w, zed) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    m.box(w, l, 0.026, { mid: true, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zed], rz: -Math.atan2(b[0] - a[0], b[1] - a[1]), c: wood[(l * 100) % 3 | 0], r: 0.006, seg: 1, vary: 0.08 })
  }
  m.at([x, 0.05, z], { ry: -0.28 }, () => {
    m.box(W, H, W, { at: [0, 0, 0], c: '#8f6436', r: 0.01 })
    for (const turn of [0, Math.PI / 2, -Math.PI / 2]) m.at([0, 0, 0], { ry: turn }, () => {
      const f = W / 2 + 0.006, e = W / 2 - 0.03
      for (const [lo, hi] of [[0.03, H / 2 - 0.005], [H / 2 + 0.005, H - 0.03]]) {
        board([-e + 0.02, lo + 0.03], [e - 0.02, hi - 0.03], 0.055, f)
        board([-e - 0.02, lo + 0.005], [e + 0.02, lo + 0.005], 0.055, f + 0.01)
        board([-e - 0.02, hi - 0.005], [e + 0.02, hi - 0.005], 0.055, f + 0.01)
      }
      board([-e, 0], [-e, H], 0.055, f + 0.016)
      board([e, 0], [e, H], 0.055, f + 0.016)
    })
    for (const [a, b] of [[-0.14, 0.14], [0.14, 0.14]]) m.ball(0.03, { at: [a, -0.022, b], c: '#26262b', detail: 1 })
  })
}

// ---- the flower bed, the hedge, and the little brick walls
function bricks(m, n, rows, w = 0.17) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) m.box(w - 0.008, 0.085, 0.14, { at: [(i + (j % 2) / 2) * w, j * 0.092, 0], c: ['#b5523f', '#c9694f', '#9c4438', '#d17c60'][(i * 3 + j) % 4], r: 0.01, vary: 0.08 })
}
function beds(m, rand) {
  const [x] = at(0, 0.9, -0.75)
  m.at([x - 0.05, 0, -0.62], { ry: -0.1 }, () => {
    bricks(m, 6, 2)
    m.box(1.06, 0.15, 0.5, { at: [0.42, 0, -0.3], c: '#4a3a2e', r: 0.02 })
    for (const [a, b, s] of [[0.1, -0.1, 1], [0.36, -0.16, 0.95], [0.66, -0.1, 1.05], [0.22, -0.34, 0.85], [0.88, -0.2, 0.8]]) m.at([a, 0.15, b], { s, ry: (rand() - 0.5) * 0.5 }, () => flower(m))
    for (let i = 0; i < 46; i++) m.ball(0.018 + rand() * 0.012, { at: [rand() * 0.95 - 0.05, 0.155, -0.05 - rand() * 0.3], c: ['#4c8f3c', '#3b7a34', '#8a6a44'][i % 3], detail: 0, flat: true })
  })
  const h = at(0.14, 0.8, -1.55)
  m.at([h[0], 0, -1.6], {}, () => {
    m.at([-0.4, 0, 0.1], {}, () => bricks(m, 5, 3))
    for (let i = 0; i < 190; i++) m.ball(0.035 + rand() * 0.015, { at: [-0.36 + rand() * 0.66, 0.31 + rand() * 0.17, 0.12 - rand() * 0.16], c: ['#86ad34', '#6f9a2c', '#9cc044'][i % 3], detail: 0, flat: true, chip: 0.08 })
  })
  const r = at(0.775, 0.88, -1.0)
  m.at([r[0], 0, -0.85], { ry: -0.1 }, () => bricks(m, 2, 3, 0.15))
}
function flower(m) {
  m.cyl(0.014, 0.012, 0.15, { c: '#2f8f4a', sides: 7 })
  for (let i = 0; i < 5; i++) m.at([0, 0.01, 0], { ry: (i / 5) * 6.283 + 0.3 }, () => m.ball([0.032, 0.014, 0.07], { at: [0, 0.03, 0.07], rx: -0.35, c: i % 2 ? '#2aa05a' : '#23894d', detail: 2, gloss: 0.5 }))
  m.at([0, 0.17, 0.02], { rx: -0.3 }, () => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283
      m.ball([0.032, 0.032, 0.018], { at: [Math.cos(a) * 0.046, Math.sin(a) * 0.046, 0], c: '#f3a4d6', detail: 2, gloss: 0.4 })
    }
    m.ball([0.032, 0.032, 0.026], { at: [0, 0, 0.01], c: '#ffb52e', detail: 2, gloss: 0.4, glow: 0.1, group: 0 })
  })
}
