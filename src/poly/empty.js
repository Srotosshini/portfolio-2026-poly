// The rooms nothing has been moved into yet: painted, with a lamp up, and a
// moving box with a little of what is coming. As each gets its own file in
// scenes/, its entry here goes.
import { circle, star } from './kit.js'
import { HAND, books, carton, stack } from './props.js'
import { niche as hole, rim } from './box.js'
const plaque = () => {}
import { cell } from './layout.js'
import { camera } from './scenes/about.js'

export const empty = (id) => ({
  build(m) {
    const { w, h, d } = cell(id)
    rooms[id](m, w, h, d)
  },
  around: (m) => hole(m, id),
})

// ---------------------------------------------------------------- its parts

function walls(m, w, h, d, { wall, side = wall, ceiling, skirt = '#ffffff', top = 0.1 }) {
  rim(m, w, h, d)
  m.plane(w, h, { at: [0, 0, -d], c: wall, grid: 0.12 })
  m.twice(() => m.plane(d, h, { at: [-w / 2, 0, -d / 2], ry: Math.PI / 2, c: side, grid: 0.12 }))
  m.floor(w, d, { at: [0, h, -d / 2], rx: Math.PI / 2, c: ceiling, grid: 0.16 })
  const o = { c: skirt, r: 0.01, seg: 1, hide: 'back bottom', grid: 0.12 }
  m.box(w, top, 0.03, { ...o, at: [0, 0, 0.015 - d] })
  m.twice(() => m.box(d, top, 0.03, { ...o, at: [0.015 - w / 2, 0, -d / 2], ry: Math.PI / 2 }))
}

function planks(m, w, d, c, { n = 13, under = '#6e452c' } = {}) {
  m.floor(w, d, { at: [0, -0.02, -d / 2], c: under, grid: 0.2 })
  const bw = w / n
  for (let i = 0; i < n; i++) {
    const cut = 0.35 + m.rand() * 0.9
    let z = 0.04
    for (const len of [cut, d + 0.04 - cut]) {
      m.box(bw - 0.007, 0.04, len - 0.007, { at: [-w / 2 + bw * (i + 0.5), -0.04, z - len / 2], c, vary: 0.07, r: 0.006, seg: 1, hide: 'bottom back', gloss: 0.3, grid: 0.1 })
      z -= len
    }
  }
}

function tiles(m, w, d, colours, size) {
  const n = Math.round(w / size), k = Math.ceil(d / size)
  const s = w / n
  for (let j = 0; j < k; j++)
    for (let i = 0; i < n; i++) m.box(s - 0.006, 0.04, s - 0.006, { at: [-w / 2 + s * (i + 0.5), -0.04, 0.04 - s * (j + 0.5)], c: colours[(i + j) % 2], r: 0.008, seg: 1, hide: 'bottom', gloss: 0.5, grid: 0.11 })
}

// a lamp on a cord; its light comes out at the bottom
// (`part`: it hangs by itself, so it can swing)
function lamp(m, h, [x, y, z], c, o = {}) {
  if (!o.part) return hung(m, h, [x, y, z], c, o)
  m.part(o.part, [x, h, z], {}, () => hung(m, 0, [0, y - h, 0], c, o))
}
function hung(m, h, [x, y, z], c, { power = 0.62, kind = 'dome', light = '#ffcf8a' } = {}) {
  m.tube([[x, h, z], [x, y + 0.12, z]], 0.006, { c: '#fff6e0', sides: 5, n: 2 })
  const outline = { dome: [[0.2, 0], [0.195, 0.05], [0.16, 0.12], [0.1, 0.165], [0.035, 0.18], [0.03, 0.22]], cone: [[0.21, 0], [0.045, 0.19], [0.04, 0.25]], bell: [[0.17, 0], [0.135, 0.03], [0.115, 0.09], [0.1, 0.15], [0.05, 0.19], [0.03, 0.23]] }[kind]
  m.at([x, y, z], {}, () => {
    m.lathe(outline, { c, sides: 14, flat: true, chip: 0.03, gloss: 0.3 })
    m.lathe([...outline].reverse().map(([r, v]) => [Math.max(0.004, r - 0.008), v]), { c: '#fff3d6', sides: 14, flat: true, glow: 0.35 })
    m.ball(0.052, { at: [0, 0.03, 0], c: '#fff1c8', glow: 2, detail: 2 })
  })
  m.light({ at: [x, y + 0.02, z], r: 0.06, c: light, power, rays: 90, halo: 0.66 })
}

const word = (text, ink = '#4a3428') => (g, a, b) => {
  g.save()
  g.translate(a * 0.5, b * 0.36)
  g.rotate(-0.035)
  let size = b * 0.46
  g.font = `600 ${size}px ${HAND}`
  const long = g.measureText(text).width
  if (long > a * 0.8) g.font = `600 ${(size *= (a * 0.8) / long)}px ${HAND}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = ink
  g.fillText(text, 0, 0)
  g.textAlign = 'left'
  g.restore()
}

const open = { left: 128, right: 116, back: 24 }

// ------------------------------------------------------------------ the rooms

const rooms = {
  games(m, w, h, d) {
    walls(m, w, h, d, { wall: '#8fdcc4', side: '#a0e4cf', ceiling: '#e2fbf2' })
    tiles(m, w, d, ['#ff9fb6', '#fff1ee'], 0.3)
    lamp(m, h, [0, 2.2, -0.75], '#ff8fab', { power: 0.95, kind: 'dome' })
    m.at([-0.12, 0, -0.82], { ry: 0.14, s: 1.35 }, () => {
      carton(m, { w: 0.74, h: 0.44, d: 0.54, flaps: open, draw: word('plushies') })
      const plush = (c, ear, eye = '#1c1513') => {
        m.ball([0.115, 0.1, 0.1], { c, flat: true, chip: 0.04, detail: 2 })
        m.twice(() => {
          m.ball([ear[0], ear[1], 0.026], { at: [0.07, 0.075 + ear[1] * 0.7, 0], rz: -0.25, c, flat: true, chip: 0.04, detail: 1 })
          m.ball([0.0125, 0.015, 0.008], { at: [0.04, 0.012, 0.09], c: eye, gloss: 0.8, detail: 1 })
          m.ball([0.02, 0.011, 0.006], { at: [0.07, -0.02, 0.076], ry: 0.6, c: '#ff9db0', detail: 1 })
        })
        m.ball([0.012, 0.008, 0.008], { at: [0, -0.012, 0.1], c: eye, detail: 1 })
      }
      m.at([-0.21, 0.47, 0.06], { rz: 0.16, ry: -0.1 }, () => plush('#ffd45e', [0.04, 0.04]))
      m.at([0.04, 0.5, 0.0], { rz: -0.06 }, () => plush('#fff6ec', [0.034, 0.085]))
      m.at([0.25, 0.46, 0.08], { rz: -0.2, ry: 0.16 }, () => plush('#a78bea', [0.05, 0.034]))
    })
    m.at([1.22, 0, -0.95], { ry: -0.3 }, () => carton(m, { w: 0.56, h: 0.34, d: 0.46, flaps: { left: -89, right: -89 }, draw: word('coins', '#4a3428') }))
    plaque(m, 'games')
  },

  photography(m, w, h, d) {
    walls(m, w, h, d, { wall: '#cf4a56', side: '#d75a62', ceiling: '#f7c9bd', skirt: '#8a2a36', top: 0.13 })
    planks(m, w, d, '#a9663f', { under: '#54301f' })
    lamp(m, h, [0.1, 1.55, -0.75], '#2f2a3c', { kind: 'cone', power: 0.6 })
    m.at([0.34, 0, -0.8], { ry: -0.16, s: 1.2 }, () => {
      carton(m, { w: 0.64, h: 0.38, d: 0.48, flaps: open, draw: word('film') })
      // film, in its little pots
      for (const [x, z, c, a] of [[-0.18, 0.05, '#ffd45e', 0.2], [0.0, 0.0, '#5aa0e8', -0.1], [0.17, 0.08, '#57b98a', -0.28]]) m.at([x, 0.33, z], { rz: a }, () => (m.cyl(0.06, 0.06, 0.14, { c, sides: 12, flat: true }), m.cyl(0.066, 0.066, 0.03, { at: [0, 0.14, 0], c: '#2b2833', sides: 12, flat: true })))
    })
    m.at([-0.72, 0, -0.85], { ry: 0.55 }, () => camera(m))
    plaque(m, 'photography')
  },

  'creative-coding'(m, w, h, d) {
    walls(m, w, h, d, { wall: '#ffd56f', side: '#ffdc85', ceiling: '#fff3cf' })
    planks(m, w, d, '#7f93e0', { under: '#33407c' })
    lamp(m, h, [-0.1, 1.55, -0.75], '#3550b4', { kind: 'dome', power: 0.6 })
    m.at([-0.32, 0, -0.8], { ry: 0.18, s: 1.2 }, () => {
      carton(m, { w: 0.64, h: 0.38, d: 0.48, flaps: open, draw: word('cards') })
      // packs of cards, in foil
      for (const [x, z, c, a, b] of [[-0.19, -0.04, '#ff7f9f', 0.22, '#ffffff'], [-0.04, 0.03, '#4a78e6', 0.04, '#ffd45e'], [0.1, -0.02, '#5fc9a4', -0.1, '#ffffff'], [0.2, 0.06, '#a78bea', -0.3, '#ffd45e']])
        m.at([x, 0.27, z], { rz: a }, () => {
          m.box(0.15, 0.25, 0.022, { c, r: 0.006, seg: 1, gloss: 0.8 })
          m.extrude(star(5, 0.04, 0.5, 0.1), 0.004, { at: [0, 0.16, 0.0115], c: b, r: 0 })
        })
    })
    m.at([0.78, 0, -0.95], { ry: -0.35 }, () => carton(m, { w: 0.5, h: 0.32, d: 0.42, flaps: { left: -89, right: -89 }, draw: word('wires') }))
    plaque(m, 'creative coding')
  },

  design(m, w, h, d) {
    walls(m, w, h, d, { wall: '#2f3f8f', side: '#374aa0', ceiling: '#4458b4', skirt: '#eef3ff', top: 0.07 })
    m.floor(w, d + 0.04, { at: [0, -0.002, 0.02 - d / 2], c: '#eef3ff', grid: 0.12 })
    const snow = { c: '#f4f7ff', flat: true, chip: 0.02, detail: 2 }
    for (const [x, z, a, b, c] of [[-1.2, -1.35, 0.6, 0.2, 0.4], [1.15, -1.4, 0.7, 0.26, 0.4], [0.2, -1.5, 0.8, 0.14, 0.3], [1.5, -0.6, 0.3, 0.1, 0.4]]) m.ball([a, b, c], { ...snow, at: [x, 0, z], warp: (px, y, pz) => [px, Math.max(y, -0.01), pz] })
    for (let i = 0; i < 34; i++) {
      const [x, y] = [(m.rand() - 0.5) * (w - 0.2), 0.75 + m.rand() * (h - 0.9)]
      m.cut(i % 4 ? circle(0.009 + m.rand() * 0.008, 6) : star(4, 0.034, 0.36, 0), { at: [x, y, 0.004 - d], c: '#fff0c4', glow: 0.7 })
    }
    lamp(m, h, [-0.05, 1.5, -0.7], '#ffcf5c', { kind: 'bell', power: 0.66 })
    const fir = (s) =>
      m.at([0, 0, 0], { s }, () => {
        m.cyl(0.04, 0.03, 0.16, { c: '#8a5a3c', sides: 7, flat: true })
        for (const [r, y, l] of [[0.27, 0.12, 0.3], [0.215, 0.3, 0.27], [0.155, 0.47, 0.24]]) {
          m.cyl(r, 0.01, l, { at: [0, y, 0], c: '#3f9d78', sides: 9, r: 0, flat: true, chip: 0.1 })
          m.cyl(r * 0.6, 0.008, l * 0.62, { at: [0, y + l * 0.405, 0], c: '#f4f7ff', sides: 9, r: 0, flat: true, chip: 0.02 })
        }
        m.at([0, 0.75, 0], {}, () => m.extrude(star(5, 0.055, 0.5, 0.1), 0.02, { c: '#ffd45e', glow: 0.6 }))
      })
    m.at([0.86, 0, -0.95], { ry: 0.3 }, () => fir(1.5))
    m.at([-1.12, 0, -1.1], { ry: 1 }, () => fir(1.05))
    m.at([-0.18, 0, -0.66], { ry: 0.12, s: 1.2 }, () => {
      carton(m, { w: 0.62, h: 0.36, d: 0.46, flaps: open, draw: word('snow') })
      m.ball([0.27, 0.12, 0.19], { ...snow, at: [0, 0.33, 0] })
      m.ball([0.12, 0.09, 0.1], { ...snow, at: [0.09, 0.42, 0.02] })
    })
    plaque(m, 'design')
  },

  research(m, w, h, d) {
    walls(m, w, h, d, { wall: '#9dc2a0', side: '#a9cbab', ceiling: '#eaf3e2' })
    planks(m, w, d, '#cf9862', { n: 17 })
    lamp(m, h, [0.15, 0.98, -0.7], '#e2604f', { kind: 'dome', power: 0.5, part: 'lamp' })
    m.part('carton', [-0.35, 0, -0.78], { ry: 0.1 }, () => {
      carton(m, { w: 0.72, h: 0.4, d: 0.52, flaps: open, draw: word('books') })
      m.at([-0.27, 0.22, -0.02], { rz: 0.03 }, () => books(m, ['#4a78e6', '#e2574f', '#ffd45e', '#3f9d78', '#ffffff', '#8f6fd8', '#ff9a85'].map((c) => ({ c, w: 0.062, band: '#fff1cf' })), { h: 0.34, d: 0.24, part: 'book-' }))
    })
    m.part('pile', [0.62, 0, -0.95], { s: 1.7, ry: -0.2 }, () => stack(m, ['#e2574f', '#4a78e6', '#ffd45e', '#3f9d78']))
    // pictures still to hang, against the wall
    const picture = (a, b, frame, draw) => {
      m.frame(a, b, 0.035, 0.034, { at: [0, b / 2, 0], c: frame, r: 0.01 })
      m.card(a - 0.06, b - 0.06, 260, draw, { at: [0, b / 2, 0.012], c: '#fff6e6' })
    }
    m.part('hills', [1.28, 0, -1.1], { rx: -0.14, ry: -0.06 }, () => picture(0.56, 0.72, '#8a5a3c', (g, a, b) => {
      g.fillStyle = '#9fc6f2'
      g.fillRect(0, 0, a, b * 0.62)
      g.fillStyle = '#f2b45a'
      g.beginPath()
      g.arc(a * 0.68, b * 0.3, a * 0.13, 0, 7)
      g.fill()
      g.fillStyle = '#5f9f7a'
      g.beginPath()
      g.moveTo(0, b * 0.7)
      g.quadraticCurveTo(a * 0.3, b * 0.42, a * 0.6, b * 0.64)
      g.quadraticCurveTo(a * 0.8, b * 0.54, a, b * 0.6)
      g.lineTo(a, b)
      g.lineTo(0, b)
      g.fill()
    }))
    m.part('dots', [-1.24, 0, -1.1], { rx: -0.16, ry: 0.1 }, () => picture(0.5, 0.5, '#ffd066', (g, a, b) => {
      for (const [c, x, y, r] of [['#e2574f', 0.36, 0.42, 0.24], ['#3f6fd8', 0.62, 0.6, 0.2], ['#ffc94f', 0.66, 0.3, 0.12]]) {
        g.fillStyle = c
        g.beginPath()
        g.arc(a * x, b * y, a * r, 0, 7)
        g.fill()
      }
    }))
    plaque(m, 'art and research')
  },
}

