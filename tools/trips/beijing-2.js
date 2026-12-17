// Beijing, the second photo: under the big globe at Universal Studios.
import { girl } from '../../src/poly/girl.js'
import { lerp, mulberry, smooth } from '../../src/poly/kit.js'

export const atlas = 2048
export const camera = { x: 0, y: 0.62, z: 3.3, lx: 0, ly: 0.9, day: 0.84, sun: 1.8 }

const BALL = [-0.06, 1.52, -3], R = 1.52

export function build(m) {
  const rand = mulberry(5)
  m.box(12, 0.1, 9, { at: [0, -0.1, -4.2], c: '#d9c8b4', r: 0.01 })
  m.at(BALL, {}, () => globe(m))
  for (const [t, a, y, lean] of [['R', -0.44, 0.13, 0.03], ['S', -0.04, 0.09, -0.04], ['A', 0.4, -0.01, -0.12], ['L', 0.82, -0.16, -0.2]])
    m.at([BALL[0] + Math.sin(a) * (R + 0.16), BALL[1] + y, BALL[2] + Math.cos(a) * (R + 0.16)], { ry: a, rz: lean }, () => letter(m, t))
  // trees behind, either side
  for (const [x, z, s] of [[-2, -4.4, 1], [-1.5, -4.9, 1.2], [1.6, -4.6, 1.1], [2.1, -4.2, 0.9], [-2.6, -4, 0.8]])
    m.at([x, 0, z], { s }, () => {
      m.cyl(0.07, 0.05, 0.4, { c: '#9a6f4c', sides: 7 })
      for (let i = 0; i < 6; i++) m.ball(0.24 + rand() * 0.1, { at: [(rand() - 0.5) * 0.5, 0.52 + rand() * 0.34, (rand() - 0.5) * 0.4], c: ['#6fae5c', '#86c46c', '#5c9a52'][i % 3], detail: 1, flat: true, chip: 0.06 })
    })
  // the pool round it, and its fountains
  m.box(12, 0.14, 0.12, { at: [0, 0, -0.62], c: '#b9c6cf', r: 0.02 })
  m.box(12, 0.06, 1.9, { at: [0, 0, -1.6], c: '#7cc6de', r: 0.005, gloss: 0.8 })
  for (const [x, z, h] of [[-0.82, -1, 0.42], [-0.5, -1.3, 0.56], [0.58, -1.25, 0.6], [0.9, -0.95, 0.44], [0.2, -1.5, 0.5], [-1.2, -1.4, 0.5], [1.3, -1.4, 0.5]]) jet(m, rand, x, z, h)
  // the rail in front of it
  m.twice(() => {
    for (const x of [0.36, 1.2]) m.cyl(0.02, 0.02, 0.32, { at: [x, 0, -0.07], c: '#c2ccd6', sides: 10, gloss: 0.8 })
  })
  for (const [y, r] of [[0.325, 0.03], [0.19, 0.014], [0.1, 0.014]]) m.tube([[-2, y, -0.07], [2, y, -0.07]], r, { c: '#dfe6ee', sides: 12, n: 1, gloss: 0.85 })
  m.at([0.06, 0, 0.04], { ry: -0.06 }, () => girl(m, { wear: 'gingham', dress: '#8fb4f0', arms: 'rest', glasses: false, head: { ry: -0.1, rx: -0.06, rz: 0.07 } }))
}

function jet(m, rand, x, z, h) {
  m.at([x, 0.05, z], {}, () => {
    m.lathe([[0.085, 0], [0.06, h * 0.3], [0.045, h * 0.7], [0.03, h * 0.94], [0, h]], { c: '#eefaff', sides: 9, flat: true, chip: 0.04, glow: 0.12, group: 0 })
    for (let i = 0; i < 14; i++) {
      const a = rand() * 6.28, k = rand()
      m.ball(0.006 + rand() * 0.009, { at: [Math.cos(a) * (0.05 + k * 0.07), h * (1.04 - k * k * 0.8), Math.sin(a) * (0.05 + k * 0.07)], c: '#ffffff', detail: 1, glow: 0.15, group: 0 })
    }
  })
}

// Land on the globe as it is seen from the front: x across and y up, in radiuses.
const LAND = [
  [[-1.05, 0.12], [-0.72, 0.1], [-0.5, 0.04], [-0.28, 0], [-0.1, -0.1], [-0.2, -0.24], [-0.18, -0.36], [-0.34, -0.46], [-0.36, -0.6], [-0.44, -0.7], [-0.36, -0.86], [-0.5, -0.82], [-0.62, -0.62], [-0.74, -0.42], [-1.05, -0.3]],
  [[0.3, 0.62], [0.42, 0.8], [0.6, 0.86], [1.05, 0.7], [1.05, -0.2], [0.86, -0.06], [0.74, 0.16], [0.6, 0.2], [0.5, 0.34], [0.34, 0.42]],
  [[-0.8, 0.5], [-0.6, 0.72], [-0.3, 0.92], [0.05, 0.99], [-0.1, 0.84], [-0.36, 0.7], [-0.6, 0.5]],
]
const within = (x, y, p) => {
  let is = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) is = !is
  return is
}
// (how far inside the land a place is; less than nothing out at sea)
const inland = (x, y) => Math.max(...LAND.map((p) => {
  let d = 9
  p.forEach(([ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length], [ex, ey] = [bx - ax, by - ay]
    const t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
    d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t))
  })
  return within(x, y, p) ? d : -d
}))
const bump = (x, y) => 0.5 * Math.sin(x * 21 + y * 9) * Math.sin(y * 24 - x * 7) + 0.35 * Math.sin(x * 43 - y * 31) + 0.25 * Math.sin(y * 57 + x * 12)
function globe(m) {
  const blue = (x, y) => [0, 1, 2].map((i) => lerp([0.012, 0.07, 0.3][i], [0.06, 0.28, 0.75][i], smooth(-R, R, y + x * -0.2)))
  m.ball(R, { c: blue, detail: 5, gloss: 0.35 })
  // a sieve: holes all over it, some with the sky showing through
  const N = 40
  for (let j = 0; j < N; j++) {
    const lat = ((j + 0.5) / N - 0.5) * Math.PI * 0.97, n = Math.round(N * 1.02 * Math.cos(lat))
    for (let i = 0; i < n; i++) {
      const lon = ((i + 0.5) / n - 0.5) * Math.PI * 0.98
      const [x, y, z] = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]
      if (LAND.some((p) => within(x, y, p))) continue
      const through = (i * 7 + j * 5) % 13 < 3 || ((i >> 2) + (j >> 2)) % 5 === 0
      m.ball([0.027, 0.027, 0.008], { at: [x * R, y * R, z * R], ry: lon, rx: -lat, c: through ? '#cfe9fb' : '#0a1c48', glow: through ? 0.3 : 0, group: 0, detail: 1 })
    }
  }
  // the bronze land, standing out from it
  const on = (lon, lat) => {
    const [x, y] = [Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
    const r = R * lerp(0.975, 1.035 + 0.012 * bump(x, y), smooth(-0.013, 0.013, inland(x, y) + 0.008 * Math.sin(x * 60) * Math.sin(y * 52)))
    return [x * r, y * r, Math.cos(lat) * Math.cos(lon) * r]
  }
  m.skin(210, 210, (u, v) => on((0.5 - u) * 3.1, (0.5 - v) * 3.1), { c: (x, y, z) => (Math.hypot(x, y, z) > R * 1.037 ? [0.5, 0.3, 0.2] : [0.36, 0.2, 0.13]), chip: 0.03, gloss: 0.45 })
}

// The letters: white faces on thick gold ones.
const turn = (x, y, r, a, b, n = 10, k = 1) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(lerp(a, b, i / n)) * r, y + Math.sin(lerp(a, b, i / n)) * r * k])
const STROKES = {
  R: [[[-0.16, -0.3], [-0.16, 0.3]], [[-0.16, 0.24], ...turn(0.06, 0.11, 0.13, Math.PI / 2, -Math.PI / 2, 10), [-0.16, -0.02]], [[0.02, -0.02], [0.2, -0.3]]],
  S: [[...turn(0, 0.12, 0.145, 0.45, Math.PI * 1.35, 12, 0.85), ...turn(0, -0.13, 0.155, Math.PI * 0.35, -Math.PI * 0.86, 12, 0.85)]],
  A: [[[-0.23, -0.3], [0, 0.3]], [[0.23, -0.3], [0, 0.3]], [[-0.13, -0.11], [0.13, -0.11]]],
  L: [[[-0.14, 0.3], [-0.14, -0.24]], [[-0.14, -0.24], [0.2, -0.24]]],
}
function band(line, w, ends) {
  const way = (i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  }
  const left = [], right = []
  line.forEach(([x, y], i) => {
    const [dx, dy] = way(i), e = i === 0 ? -ends : i === line.length - 1 ? ends : 0
    left.push([x - dy * w + dx * e, y + dx * w + dy * e])
    right.push([x + dy * w + dx * e, y - dx * w + dy * e])
  })
  return [...right, ...left.reverse()]
}
function letter(m, t) {
  m.at([0, 0, 0], { s: 0.86 }, () => {
    STROKES[t].forEach((line, i) => {
      m.extrude(band(line, 0.088, 0.03), 0.16, { at: [0, 0, i * 0.0012], c: '#f2a92e', r: 0.012, gloss: 0.6 })
      m.extrude(band(line, 0.06, 0.004), 0.05, { at: [0, 0, 0.125 + i * 0.0006], c: '#fffdf6', r: 0.004, seg: 1, glow: 0.1, group: 0 })
    })
  })
}
