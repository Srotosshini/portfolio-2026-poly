// Games, low-poly: a little arcade after dark. Each of their games has a cabinet
// of its own, its title lit up on top and its screen glowing, and in the middle
// stands a claw machine full of stuffed toys of their characters. The claw keeps
// trying. In the corner a rack of game cases turns slowly: the mini game
// collections.
import * as kit from '../kit.js'
import { circle, clamp, heart, lerp, rect, shade, smooth, star } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { kinds } from '../plush.js'
import { fit, letter } from '../type.js'
import { boxes, minis, plushies, projects } from '../../data/projects.js'

const { w: W, h: H, d: D } = cell('games')
export const atlas = 2048

const C = {
  wall: '#2e3150',
  ceiling: '#1b1c3a',
  carpet: '#1e2046',
  chrome: '#cdd2e2',
  dark: '#17162a',
  cream: '#fff3e2',
  pink: '#ff7aa8',
  rose: '#b84f7c',
  hot: '#f0568e',
  yellow: '#ffd65a',
  gold: '#f7bb3f',
  metal: '#b9bed2',
  ink: '#33304a',
}

// each game's cabinet: its body, what is lit up on it, the light of its screen,
// and what is painted on its sides
const LOOKS = {
  snikisnak: ['#3566d6', '#ffd24a', '#7fd0ff', 'sun'],
  patchwork: ['#e8774a', '#fff1d6', '#ffc27a', 'patch'],
  duckie: ['#f2bd3a', '#3a8fd1', '#ffe08a', 'waves'],
  park: ['#4fae6b', '#ffe3a3', '#a6f0b0', 'sun'],
  jam: ['#d9486a', '#ffd24a', '#ff9db5', 'stars'],
  'red-dot-rescue': ['#efe8db', '#e33b3b', '#ff8a7a', 'dot'],
}
const games = projects.filter((p) => p.box === 'games' && p.kind === 'cabinet')

// Where each cabinet stands, [x, z, turn]: three in an arc round the claw machine
// on the left, two against the back on the right and one along the right wall.
const CAB = { w: 0.6, s: 1.05 }
const SPOTS = [[-1.15, -1.62, 0.2], [-1.86, -1.48, 0.48], [-2.55, -1.12, 0.95], [1.12, -1.62, -0.12], [1.86, -1.5, -0.4], [2.6, -1.0, -1.0]]
const ORDER = ['snikisnak', 'patchwork', 'park', 'red-dot-rescue', 'duckie', 'jam']
const spot = (game, i) => SPOTS[ORDER.indexOf(game.id)] ?? SPOTS[i]
const RACK = [-2.55, -0.33] // the spinning rack of game cases, in front of the green cabinet
const RS = 1.3 // how big it is
const SHOWN = [RACK[0] + 0.62, 1.12, RACK[1] + 0.25] // where a case from it comes out to be seen
// the screen on a cabinet, in the cabinet's terms
const SCREEN = { at: [0, 1.205, 0.112], tilt: -0.184, w: CAB.w - 0.15, h: 0.31, y: -0.01 }
// up on the back wall
const PLAY_AT = [-1.98, 1.98, -D + 0.03], HEART_AT = [2.6, 2.1, -D + 0.03], SCORES_AT = [1.52, 2.17, -D]

// the claw machine
const CM = { w: 1.2, d: 0.9, base: 0.74, glass: 1.08, top: 0.34, z: -1.3 }
const FLOOR = CM.base + 0.02 // what the toys lie on
const GLASS_TOP = CM.base + CM.glass
const RAIL = GLASS_TOP - 0.07
const FRONT = CM.z + CM.d / 2
const CHUTE = { x: -CM.w / 2 + 0.2, z: FRONT - 0.2 }
const HOME = CHUTE
const K = 0.5 // how big the claw is, next to the old one

// the toys: one of each, and two more, in two rows
const SIZE = 0.36
const GRIP = { raccoon: [0, 0.93], chameleon: [0, 0.98], hamster: [0, 0.94], blob: [0.3, 0.53], duck: [0, 0.83], kitten: [0, 0.94] } // where the claw takes hold of each
function heap(rand) {
  const order = [...plushies.map((p) => p.id), 'hamster', 'duck']
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const rows = [
    { z: CM.z - 0.2, lift: 0.07, from: -0.46, to: 0.46 },
    { z: CM.z + 0.1, lift: 0, from: -0.16, to: 0.46 },
  ]
  return order.map((kind, n) => {
    const row = rows[n < 4 ? 0 : 1], col = n % 4
    return {
      kind,
      x: lerp(row.from, row.to, col / 3) + (rand() - 0.5) * 0.05,
      y: FLOOR + row.lift,
      z: row.z + (rand() - 0.5) * 0.04,
      tilt: (rand() - 0.5) * 0.4,
      turn: (rand() - 0.5) * 0.7,
    }
  })
}
const toys = heap(kit.mulberry(404))

export function build(m) {
  rim(m, W, H, D)
  room(m)
  // the little lit window on every coin slot, with its price
  const price = m.drawing(0.05, 0.036, 900, (g, a, b) => {
    g.fillStyle = '#ff7a3d'
    g.fillRect(0, 0, a, b)
    letter(g, '25¢', a / 2, b * 0.54, b * 0.62, '#5a1608', { weight: 800, max: a * 0.84 })
  }, '#ff7a3d')
  games.forEach((game, i) => {
    const [x, z, turn] = spot(game, i)
    const look = LOOKS[game.id] ?? LOOKS.jam
    m.part('cab-' + i, [x, 0, z], { ry: turn, s: CAB.s }, () => cabinet(m, game, look, price))
    m.at([x, 0, z], { ry: turn, s: CAB.s }, () => alive(m, i, look))
  })
  m.at([0, 0, CM.z], {}, () => machine(m))
  toys.forEach((t, i) => {
    const s = SIZE * (kinds[t.kind] === kinds.blob ? 1.12 : 1)
    m.part('toy-' + i, [t.x, t.y, t.z], { ry: t.turn, rz: t.tilt, s }, () => kinds[t.kind](m))
  })
  claw(m)
  glass(m)
  rack(m)
  tape(m, boxes.find((b) => b.id === 'games').label, W, { long: 1.5, turn: 0.012 })
}

export const around = (m) => niche(m, 'games')

// ------------------------------------------------------------------------ helpers

// points about `step` apart along a line (corners kept), so a tube through
// them bends tight and round at each corner and never loops back on itself
function even(pts, step) {
  const out = [pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]]
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    for (let k = 1; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)])
  }
  return out
}
// the part of a circle between two heights (from its middle, as a share of r)
function slice(cx, cy, r, y0, y1, n = 8) {
  const [a0, a1] = [Math.asin(clamp(y0, -1, 1)), Math.asin(clamp(y1, -1, 1))]
  const right = Array.from({ length: n + 1 }, (_, i) => lerp(a0, a1, i / n)).map((a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  return [...right, ...right.map(([x, y]) => [cx * 2 - x, y]).reverse()]
}
// a wavy strip
function wave(x0, x1, y, amp, k, n = 14, turns = 1.5) {
  const top = Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), y + Math.sin((i / n) * Math.PI * 2 * turns) * amp])
  return [...top.map(([x, yy]) => [x, yy - k / 2]), ...top.reverse().map(([x, yy]) => [x, yy + k / 2])]
}

// ------------------------------------------------------------------------ the room

function room(m) {
  m.plane(W, H, { at: [0, 0, -D], c: C.wall, grid: 0.3 })
  m.twice(() => m.plane(D, H, { at: [-W / 2, 0, -D / 2], ry: Math.PI / 2, c: C.wall, grid: 0.3 }))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: C.ceiling, grid: 0.4 })
  // wallpaper: squiggles, dots and little shapes, a few shades lighter than the wall
  m.at([0, 0, -D + 0.003], {}, () => paper(m, W, H, 11))
  m.twice(() => m.at([-W / 2 + 0.003, 0, -D / 2], { ry: Math.PI / 2 }, () => paper(m, D, H, 23)))
  // the carpet: dark, with bright confetti that glows a little, as arcade carpets do
  m.floor(W, D, { at: [0, 0, -D / 2], c: C.carpet, grid: 0.25 })
  const rand = kit.mulberry(77)
  const hues = ['#ff6fa3', '#3fd1c1', '#ffd24a', '#8b97e8']
  for (let i = 0; i < 180; i++) {
    const [x, z] = [(rand() - 0.5) * (W - 0.12), -0.05 - rand() * (D - 0.12)]
    const k = rand()
    const shape = k < 0.3 ? circle(0.024, 7) : k < 0.6 ? [[-0.03, -0.02], [0.03, -0.02], [0, 0.03]] : k < 0.8 ? star(5, 0.032, 0.45, 0) : rect(0.075, 0.016, 0.008, 1)
    m.cut(shape, { at: [x, 0.002, z], rx: -Math.PI / 2, rz: rand() * 6.28, c: hues[i % 4], glow: 0.35 })
  }
  // up on the back wall: PLAY in pink neon, a heart and the high scores
  word(m, PLAY_AT, 0.36, '#ff5d9a')
  neon(m, heart(0.24), HEART_AT, '#ff8ac0', 'heart')
  scores(m, SCORES_AT)
  // a few lights in the ceiling, and the light that comes in at the front
  for (const x of [-1.7, 0, 1.7]) {
    m.cyl(0.07, 0.07, 0.012, { at: [x, H - 0.012, -0.9], c: '#fff1d8', sides: 14, r: 0, glow: 1.6 })
    m.light({ at: [x, H - 0.02, -0.9], dir: [0, -1, -0.15], w: 0.1, h: 0.1, c: '#ffe2bd', power: 0.35, rays: 30 })
  }
  m.light({ at: [0, H - 0.04, -0.06], dir: [0, -0.5, -0.86], w: W - 0.4, h: 0.06, c: '#c9cfff', power: 1.2, rays: 40 })
  // a strip of pink neon right along the top of the walls
  m.box(W - 0.1, 0.022, 0.022, { mid: true, at: [0, H - 0.16, -D + 0.04], c: '#ff6fa3', glow: 3, r: 0.008, seg: 1, grid: 0.4 })
  m.twice(() => m.box(0.022, 0.022, D - 0.1, { mid: true, at: [-W / 2 + 0.04, H - 0.16, -D / 2], c: '#ff6fa3', glow: 3, r: 0.008, seg: 1, grid: 0.4 }))
  for (const x of [-2, 0, 2]) m.light({ at: [x, H - 0.18, -D + 0.1], dir: [0, -0.3, 1], w: 1.6, h: 0.03, c: '#ff8ab4', power: 0.12, rays: 24 })
  // and a dark rail round the bottom of the walls
  m.box(W - 0.02, 0.5, 0.02, { at: [0, 0, -D + 0.01], c: '#23264f', r: 0.004, seg: 1, grid: 0.4 })
  m.box(W - 0.02, 0.025, 0.035, { at: [0, 0.5, -D + 0.02], c: C.chrome, r: 0.008, seg: 1, gloss: 0.85, grid: 0.4 })
}

// shapes scattered over a wall w wide and h high, never too close together
function paper(m, w, h, seed) {
  const rand = kit.mulberry(seed)
  const hues = ['#3e4378', '#4b3f78', '#3a4f72', '#53457f']
  const done = []
  for (let tries = 0; tries < 900 && done.length < (w * h) / 0.09; tries++) {
    const [x, y] = [(rand() - 0.5) * (w - 0.1), 0.56 + rand() * (h - 0.75)]
    if (done.some(([a, b]) => Math.hypot(a - x, b - y) < 0.24)) continue
    done.push([x, y])
    const k = rand()
    const shape =
      k < 0.3 ? wave(-0.09, 0.09, 0, 0.022, 0.016, 12, 1.5)
      : k < 0.5 ? circle(0.022, 8)
      : k < 0.7 ? [[-0.045, -0.035], [0.045, -0.035], [0, 0.045]]
      : k < 0.85 ? slice(0, 0, 0.05, 0, 1, 8)
      : [[-0.05, -0.012], [-0.012, -0.012], [-0.012, -0.05], [0.012, -0.05], [0.012, -0.012], [0.05, -0.012], [0.05, 0.012], [0.012, 0.012], [0.012, 0.05], [-0.012, 0.05], [-0.012, 0.012], [-0.05, 0.012]]
    m.cut(shape, { at: [x, y, 0], rz: rand() * 6.28, c: hues[Math.floor(rand() * hues.length)] })
  }
}

// a shape in neon tube on the wall; with a `name`, the tube is a part that can move
function neon(m, outline, at, c, name) {
  const pts = outline.map(([x, y]) => [x, y, 0.03])
  const tube = () => m.tube(pts, 0.014, { c, glow: 3.2, sides: 6, n: pts.length * 2, closed: true })
  m.at(at, {}, () => {
    if (name) m.part(name, [0, 0, 0], { cast: false }, tube)
    else tube()
    for (const k of [0, Math.floor(pts.length / 2)]) m.cyl(0.012, 0.012, 0.03, { at: [pts[k][0], pts[k][1], 0], rx: Math.PI / 2, c: C.chrome, sides: 6, r: 0 })
  })
  m.light({ at: [at[0], at[1], at[2] + 0.08], r: 0.12, c, power: 0.25, rays: 30 })
}

// the word PLAY bent out of neon tube, `size` high, from its bottom left corner
const LETTERS = {
  P: [[[0, 0], [0, 1], [0.3, 1], [0.5, 0.92], [0.55, 0.75], [0.5, 0.58], [0.3, 0.5], [0, 0.5]], 0.6],
  L: [[[0, 1], [0, 0], [0.46, 0]], 0.5],
  A: [[[0, 0], [0.29, 1], [0.58, 0]], [[0.12, 0.4], [0.46, 0.4]], 0.62],
  Y: [[[0, 1], [0.29, 0.5], [0.58, 1]], [[0.29, 0.5], [0.29, 0]], 0.62],
}
function word(m, at, size, c) {
  let x = 0
  m.at(at, { s: size }, () => {
    ;[...'PLAY'].forEach((ch, k) => {
      const strokes = LETTERS[ch].slice(0, -1)
      const lines = strokes.map((s) => even(s, 0.07).map(([a, b]) => [x + a, b, 0.09]))
      // the glass, dark when it is off, and the light in it (a part, so it can flicker)
      for (const pts of lines) m.tube(pts, 0.03, { c: '#5a2a44', sides: 6, n: (pts.length - 1) * 2, gloss: 0.6 })
      m.part('neon-' + k, [0, 0, 0], { cast: false }, () => {
        for (const pts of lines) m.tube(pts, 0.034, { c, glow: 3.2, sides: 6, n: (pts.length - 1) * 2 })
      })
      for (const s of strokes) for (const p of [s[0], s.at(-1)]) m.cyl(0.03, 0.03, 0.09, { at: [x + p[0], p[1], 0], rx: Math.PI / 2, c: C.chrome, sides: 6, r: 0 })
      x += LETTERS[ch].at(-1) + 0.16
    })
  })
  const wide = (x - 0.16) * size
  m.light({ at: [at[0] + wide / 2, at[1] + size / 2, at[2] + 0.1], dir: [0, 0, 1], w: wide, h: size, c, power: 0.4, rays: 30 })
}

// The high score board, glowing like a sign made of little lights. Its last row
// is a part of its own that blinks, "YOU?", and another one is waiting behind
// it for when you press the board.
const BOARD = [0.98, 0.4]
const ROWS = [['1st', 'Cat', '98,450', '#7fe6ff'], ['2nd', 'Sro', '87,200', '#ff8ac0'], ['3rd', 'You?', '-----', '#b6f27a']]
const ROW = (i) => 0.44 + i * 0.19 // how far down each row is, of the board
function scores(m, at) {
  const [w, h] = BOARD
  // the dark lines between the little lights
  const dots = (g, a, b) => {
    g.fillStyle = 'rgba(13, 12, 28, 0.55)'
    const step = Math.max(3, Math.round((h * 520) / 90))
    for (let x = 0; x < a; x += step) g.fillRect(x, 0, 1, b)
    for (let y = 0; y < b; y += step) g.fillRect(0, y, a, 1)
  }
  const row = (g, a, y, [n, who, score, c]) => {
    const size = h * 520 * 0.12, o = { caps: true, track: 0.1, weight: 800 }
    letter(g, n, a * 0.08, y, size, c, { ...o, align: 'left' })
    letter(g, who, a * 0.32, y, size, c, { ...o, align: 'left' })
    letter(g, score, a * 0.92, y, size, c, { ...o, align: 'right' })
  }
  const k = 0.17 // how tall a row is, of the board
  const line = (name, draw) => m.part(name, [0, h / 2 - ROW(2) * h, 0.029], { cast: false }, () => m.card(w, h * k, 520, (g, a, b) => {
    g.fillStyle = '#0d0c1c'
    g.fillRect(0, 0, a, b)
    draw(g, a, b)
    dots(g, a, b)
  }, { c: '#ffb347', glow: 1.0 }))
  m.at(at, {}, () => {
    m.box(w + 0.07, h + 0.07, 0.05, { mid: true, c: '#1a1930', r: 0.014, seg: 2, gloss: 0.5 })
    m.card(w, h, 520, (g, a, b) => {
      g.fillStyle = '#0d0c1c'
      g.fillRect(0, 0, a, b)
      letter(g, 'High scores', a / 2, b * 0.2, b * 0.15, '#ffd65a', { caps: true, track: 0.16, weight: 800, max: a * 0.8 })
      ROWS.slice(0, 2).forEach((r, i) => row(g, a, b * ROW(i), r))
      dots(g, a, b)
    }, { at: [0, 0, 0.026], c: '#ffb347', glow: 1.0 })
    line('you', (g, a, b) => row(g, a, b / 2, ROWS[2]))
    line('win', (g, a, b) => letter(g, 'New high score!', a / 2, b / 2, h * 520 * 0.12, '#ffd65a', { caps: true, track: 0.12, weight: 800 }))
  })
  m.light({ at: [at[0], at[1], at[2] + 0.12], dir: [0, -0.2, 1], w: w, h: h, c: '#ffcf8a', power: 0.18, rays: 24 })
}

// ------------------------------------------------------------------- the cabinets

// A cabinet seen from the side, from its back (u = 0.31) to its front (u = -0.38):
// the control panel, the screen leaning back under the marquee, and a top that
// curves down to the back.
function bend(a, c, b, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1)
    return [0, 1].map((k) => lerp(lerp(a[k], c[k], t), lerp(c[k], b[k], t), t))
  })
}
const TOP_FRONT = [-0.2, 1.73], TOP_BACK = [0.31, 1.62]
const SIDE = [[0.31, 0], [-0.27, 0], [-0.27, 0.8], [-0.38, 0.86], [-0.38, 0.93], [-0.15, 0.99], [-0.07, 1.41], [-0.2, 1.45], TOP_FRONT, ...bend(TOP_FRONT, [0.0, 1.95], TOP_BACK, 7), TOP_BACK]
const area = (pts) => pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0)
const ccw = (pts) => (area(pts) > 0 ? pts : [...pts].reverse())

function cabinet(m, game, [body, accent, glow, motif], price) {
  const w = CAB.w
  m.at([-w / 2, 0, 0], { ry: Math.PI / 2 }, () => m.extrude(ccw(SIDE), w, { c: body, r: 0.02, seg: 2, back: true, gloss: 0.4, grid: 0.15 }))
  // a band of colour round the edge of each side, from the floor at the front,
  // over the top and down the back
  const edge = even([...SIDE.slice(1), SIDE[0]], 0.035)
  for (const x of [-1, 1]) m.tube(edge.map(([u, y]) => [x * (w / 2 - 0.012), y, -u]), 0.017, { c: accent, sides: 6, n: edge.length - 1, gloss: 0.5 })
  // what is painted on both sides
  m.twice(() => m.at([w / 2 + 0.002, 0, 0], { ry: Math.PI / 2 }, () => sides(m, body, accent, glow, motif)))

  // its name, lit from inside, in a chrome frame; every cabinet's the same size
  m.card(w - 0.08, 0.2, 300, (g, a, b) => {
    g.fillStyle = accent
    g.fillRect(0, 0, a, b)
    const size = fit(g, games.map((t) => t.title), b * 0.56, a * 0.86, { weight: 800 })
    letter(g, game.title, a / 2, b * 0.52, size, '#1d1b2c', { weight: 800 })
  }, { at: [0, 1.59, 0.203], c: accent, glow: 0.9 })
  m.at([0, 1.59, 0.2], {}, () => m.frame(w - 0.04, 0.25, 0.022, 0.014, { c: C.chrome, r: 0.005, seg: 1, gloss: 0.85 }))
  // the screen, leaning back a little, in a dark bezel with a speaker grille above
  m.at([0, 1.205, 0.112], { rx: -0.184 }, () => {
    m.box(w - 0.05, 0.43, 0.01, { mid: true, c: C.dark, r: 0.004, seg: 1, gloss: 0.3 })
    m.card(w - 0.15, 0.31, 320, (g, a, b) => screen(g, a, b, game, body, accent), { at: [0, -0.01, 0.007], c: glow, glow: 1.3 })
    for (let i = 0; i < 9; i++) m.cut(circle(0.0065, 6), { at: [(i - 4) * 0.022, 0.178, 0.0062], c: '#3a3954' })
  })
  // the controls, on a panel that leans towards you
  m.box(w - 0.06, 0.008, 0.21, { mid: true, at: [0, 0.958, 0.262], rx: 0.308, c: '#2b2a44', r: 0.003, seg: 1 })
  m.at([0, 0.962, 0.27], { rx: 0.308 }, () => {
    m.at([-0.12, 0, 0], {}, () => {
      m.cyl(0.034, 0.04, 0.012, { c: C.dark, sides: 12, r: 0.004, seg: 1 })
    })
    for (const [x, c] of [[0.04, accent], [0.13, C.pink]]) {
      m.cyl(0.026, 0.026, 0.01, { at: [x, 0, 0], c: C.dark, sides: 12, r: 0 })
      m.ball([0.021, 0.014, 0.021], { at: [x, 0.01, 0], c, flat: true, detail: 1, gloss: 0.6 })
    }
  })
  // the lower front: a darker panel with a stripe across it, and the coin door
  m.box(w - 0.08, 0.66, 0.01, { at: [0, 0.07, 0.27], c: shade(body, 0.62), r: 0.004, seg: 1 })
  m.box(w - 0.08, 0.03, 0.012, { at: [0, 0.6, 0.27], c: accent, r: 0.004, seg: 1 })
  coins(m, [0, 0.33, 0.28], price)
}

// a coin door: two slots, each with its price lit up, coin returns, and a lock
function coins(m, at, price) {
  m.at(at, {}, () => {
    m.extrude(rect(0.27, 0.32, 0.022, 2), 0.012, { c: '#4b4a63', r: 0.004, seg: 1, gloss: 0.55 })
    m.at([0, 0, 0.012], {}, () => m.rim(rect(0.27, 0.32, 0.022, 2), rect(0.245, 0.295, 0.016, 2), 0.006, { c: C.chrome, r: 0.003, seg: 1, width: 0.0125, grid: 0.1, gloss: 0.9 }))
    for (const x of [-0.06, 0.06]) {
      m.at([x, 0.055, 0.012], {}, () => {
        m.extrude(rect(0.075, 0.12, 0.012, 2), 0.01, { c: C.chrome, r: 0.003, seg: 1, gloss: 0.9 })
        m.plane(0.05, 0.036, { mid: true, at: [0, -0.026, 0.0105], c: '#ffffff', uv: price, glow: 1.5, bounce: '#ff7a3d' })
        m.box(0.03, 0.046, 0.004, { mid: true, at: [0, 0.026, 0.01], c: '#ff5a36', glow: 1.7, r: 0.004, seg: 1 })
        m.box(0.007, 0.034, 0.004, { mid: true, at: [0, 0.026, 0.0135], c: C.dark, r: 0 })
      })
      m.box(0.04, 0.034, 0.01, { mid: true, at: [x, -0.065, 0.016], c: C.chrome, r: 0.005, seg: 1, gloss: 0.9 })
      m.box(0.026, 0.006, 0.004, { mid: true, at: [x, -0.065, 0.0215], c: C.dark, r: 0 })
    }
    m.cyl(0.012, 0.012, 0.008, { at: [0, -0.125, 0.012], rx: Math.PI / 2, c: C.chrome, sides: 10, r: 0, gloss: 0.9 })
  })
}

// What moves on a cabinet, each a part of its own, in the cabinet's terms: the
// joystick, a little hero running over the hills on the screen, "press start",
// a shine for when you point at it, and a coin. And the light of its screen.
function alive(m, i, [body, accent, glow]) {
  const w = CAB.w
  m.light({ at: [0, 1.15, 0.2], dir: [0, -0.3, 1], w: 0.3, h: 0.2, c: glow, power: 0.14, rays: 24 })
  m.at([0, 0.962, 0.27], { rx: 0.308 }, () => m.part('stick-' + i, [-0.12, 0.004, 0], {}, () => {
    m.cyl(0.008, 0.008, 0.075, { c: C.metal, sides: 6, r: 0, gloss: 0.8 })
    m.ball(0.027, { at: [0, 0.085, 0], c: '#f0434e', flat: true, detail: 1, gloss: 0.7 })
  }))
  m.at(SCREEN.at, { rx: SCREEN.tilt }, () => {
    m.part('hero-' + i, [0, 0, 0.012], { cast: false }, () => {
      m.box(0.034, 0.034, 0.004, { mid: true, c: accent, glow: 1.4, r: 0.008, seg: 1 })
      for (const x of [-0.007, 0.007]) m.cut(circle(0.0035, 6), { at: [x, 0.004, 0.0021], c: '#121229' })
    })
    m.part('start-' + i, [0, SCREEN.y + SCREEN.h * (0.5 - 0.63), 0.009], { cast: false }, () => m.card(0.3, 0.036, 700, (g, a, b) => {
      g.fillStyle = '#121229'
      g.fillRect(0, 0, a, b)
      letter(g, 'press start', a / 2, b * 0.52, (b * SCREEN.h * 0.075) / 0.036, accent, { caps: true, track: 0.2, weight: 700 })
    }, { c: '#121229', glow: 1.3 }))
  })
  m.part('shine-' + i, [0, 0, 0], { ghost: 0.7, cast: false }, () => {
    m.plane(w - 0.08, 0.2, { mid: true, at: [0, 1.59, 0.212], c: accent })
    m.at(SCREEN.at, { rx: SCREEN.tilt }, () => m.plane(SCREEN.w, SCREEN.h, { mid: true, at: [0, SCREEN.y, 0.014], c: glow }))
  })
  m.part('coin-' + i, [0.06, 0.411, 0.306], { cast: false }, () => m.cyl(0.018, 0.018, 0.004, { at: [0.002, 0, 0], rz: Math.PI / 2, c: C.gold, sides: 14, r: 0.001, gloss: 0.9 }))
}

// What is painted on a side, in its own terms: u from the back (0.31) to the
// front (-0.27), y up. Stripes sweep up the bottom; above them, the game's motif.
function sides(m, body, accent, glow, motif) {
  const bands = [[0.12, 0.2, accent], [0.25, 0.28, glow], [0.33, 0.37, C.cream]]
  for (const [a, b, c] of bands) m.cut([[0.29, a], [0.29, b], [-0.25, b + 0.46], [-0.25, a + 0.46]], { c })
  const [cx, cy] = [0.12, 1.18]
  const art = (shape, c, o = {}) => m.cut(shape, { c, ...o })
  if (motif === 'sun') {
    for (const [a, b] of [[-0.06, 1], [-0.3, -0.16], [-0.55, -0.42], [-0.8, -0.68]]) art(slice(cx, cy, 0.14, a, b), accent)
    for (const [u, y, r] of [[-0.02, 1.36, 0.02], [0.26, 1.4, 0.016], [0.24, 0.98, 0.014]]) art(star(4, r, 0.35, 0).map(([x, z]) => [u + x, y + z]), C.cream)
  } else if (motif === 'patch') {
    const k = 0.072, cols = [accent, glow, shade(body, 0.7)]
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const [x, y] = [cx + (i - 1) * k, cy + (j - 1) * k]
      art(rect(k * 0.86, k * 0.86, 0.008, 1).map(([a, b]) => [x + a, y + b]), cols[(i + j * 2) % 3])
    }
  } else if (motif === 'waves') {
    art(circle(0.06, 14).map(([a, b]) => [cx + 0.07 + a, cy + 0.1 + b]), C.cream)
    for (const [k, c] of [[0, accent], [1, glow], [2, accent]]) art(wave(-0.02, 0.27, cy - 0.04 - k * 0.07, 0.012, 0.03, 14, 1.5), c)
  } else if (motif === 'dot') {
    art(circle(0.11, 20).map(([a, b]) => [cx + a, cy + b]), accent)
    for (const [u, y, r] of [[-0.01, 1.38, 0.025], [0.27, 1.36, 0.018], [0.25, 1.0, 0.03]]) art(circle(r, 10).map(([a, b]) => [u + a, y + b]), accent)
  } else {
    art(star(5, 0.13, 0.45, 0.01).map(([a, b]) => [cx + a, cy + b]), accent)
    for (const [u, y, r] of [[-0.01, 1.38, 0.035], [0.27, 1.0, 0.03]]) art(star(5, r, 0.45, 0).map(([a, b]) => [u + a, y + b]), glow)
  }
}

// what each screen shows until its clip plays: a little scene, and its title
function screen(g, a, b, game, body, accent) {
  g.fillStyle = '#121229'
  g.fillRect(0, 0, a, b)
  const rand = kit.mulberry(game.title.length * 31)
  g.fillStyle = '#ffffff'
  for (let i = 0; i < 18; i++) g.fillRect(rand() * a, rand() * b * 0.6, b * 0.012, b * 0.012)
  g.fillStyle = accent
  g.beginPath()
  g.arc(a * 0.8, b * 0.24, b * 0.1, 0, 7)
  g.fill()
  g.fillStyle = body
  g.beginPath()
  g.moveTo(0, b)
  for (let x = 0; x <= a; x += a / 8) g.lineTo(x, b * (0.8 - 0.05 * Math.sin(x / a * 7 + game.title.length)))
  g.lineTo(a, b)
  g.fill()
  const size = fit(g, games.map((t) => t.title), b * 0.2, a * 0.84, { weight: 800 })
  letter(g, game.title, a / 2, b * 0.44, size, '#fff6e6', { weight: 800 })
}

// ------------------------------------------------------------- the rack of games

// A spinning rack of game cases, the mini game collections: three shelves on
// each of its four sides, two cases on each, and a sign on top.
const CASE = [0.13, 0.18, 0.024]
function rack(m) {
  const covers = minis.map((mini) => m.drawing(CASE[0], CASE[1], 700, (g, a, b) => cover(g, a, b, mini), mini.look[0]))
  const sign = m.drawing(0.28, 0.09, 900, (g, a, b) => {
    g.fillStyle = C.cream
    g.fillRect(0, 0, a, b)
    letter(g, 'Mini games', a / 2, b * 0.53, b * 0.5, C.hot, { caps: true, track: 0.08, weight: 800, max: a * 0.86 })
  }, C.cream)
  const [x, z] = RACK
  // a spotlight in the ceiling on it, and a ring of pink light round its foot
  m.cyl(0.08, 0.06, 0.06, { at: [x, H - 0.06, z], c: C.dark, sides: 12, r: 0.01 })
  m.cyl(0.05, 0.05, 0.005, { at: [x, H - 0.065, z], c: '#fff1d8', glow: 1.6, sides: 12, r: 0 })
  m.light({ at: [x, H - 0.07, z], dir: [0, -1, 0], w: 0.08, h: 0.08, c: '#ffe2bd', power: 0.55, rays: 30 })
  m.tube(circle(0.4, 28).map(([a, b]) => [x + a, 0.012, z + b]), 0.01, { closed: true, c: C.pink, glow: 2.4, sides: 5, n: 56 })
  m.part('rack', [x, 0, z], { ry: 0.5, s: RS }, () => {
    m.cyl(0.2, 0.22, 0.03, { c: C.chrome, sides: 16, r: 0.01, seg: 1, gloss: 0.85 })
    m.cyl(0.02, 0.02, 0.1, { at: [0, 0.03, 0], c: C.chrome, sides: 8, r: 0, gloss: 0.9 })
    m.box(0.2, 0.98, 0.2, { at: [0, 0.12, 0], c: '#2b2a44', r: 0.01, seg: 1, gloss: 0.3 })
    let n = 0
    for (let f = 0; f < 4; f++) m.at([0, 0, 0], { ry: (f * Math.PI) / 2 }, () => {
      for (const y of [0.2, 0.5, 0.8]) {
        // a wire shelf with a lip
        m.box(0.31, 0.008, 0.06, { at: [0, y, 0.13], c: C.chrome, r: 0.002, seg: 1, gloss: 0.85 })
        m.box(0.31, 0.03, 0.008, { at: [0, y, 0.162], c: C.chrome, r: 0.003, seg: 1, gloss: 0.85 })
        for (const cx of [-0.075, 0.075]) {
          const mini = minis[n % minis.length], uv = covers[n % minis.length]
          n++
          m.at([cx, y + 0.008, 0.135], { rx: -0.16 }, () => {
            m.box(CASE[0], CASE[1], CASE[2], { at: [0, 0, -CASE[2] / 2], c: mini.look[0], r: 0.004, seg: 1, gloss: 0.6 })
            m.plane(CASE[0] - 0.008, CASE[1] - 0.008, { at: [0, 0.004, 0.0015], c: '#ffffff', uv, gloss: 0.5, glow: 0.2, bounce: mini.look[0] })
          })
        }
      }
      m.plane(0.28, 0.09, { mid: true, at: [0, 1.16, 0.151], c: '#ffffff', uv: sign, glow: 1.0, bounce: C.cream })
    })
    m.box(0.3, 0.14, 0.3, { at: [0, 1.09, 0], c: C.hot, r: 0.02, seg: 2, gloss: 0.5 })
    m.ball(0.035, { at: [0, 1.26, 0], c: C.yellow, flat: true, detail: 1, glow: 1.2 })
  })
  // a sign hanging from the ceiling in front of it, on two chains, swaying
  const hanging = m.drawing(0.6, 0.15, 800, (g, a, b) => {
    g.fillStyle = C.cream
    g.fillRect(0, 0, a, b)
    letter(g, 'Mini games', a * 0.42, b * 0.54, b * 0.5, C.hot, { caps: true, track: 0.08, weight: 800, max: a * 0.68 })
    g.fillStyle = C.hot
    g.fillRect(a * 0.855, b * 0.16, a * 0.03, b * 0.32)
    g.beginPath()
    g.moveTo(a * 0.87, b * 0.84)
    g.lineTo(a * 0.81, b * 0.46)
    g.lineTo(a * 0.93, b * 0.46)
    g.fill()
  }, C.cream)
  m.part('hang', [x, H, z + 0.24], { cast: false }, () => {
    for (const s of [-1, 1]) m.cyl(0.006, 0.006, 0.42, { at: [s * 0.26, -0.42, 0], c: C.chrome, sides: 5, r: 0, gloss: 0.9 })
    m.box(0.68, 0.21, 0.04, { mid: true, at: [0, -0.52, 0], c: C.hot, r: 0.02, seg: 2, gloss: 0.5 })
    m.plane(0.6, 0.15, { mid: true, at: [0, -0.52, 0.021], c: '#ffffff', uv: hanging, glow: 1.0, bounce: C.cream })
  })
  // one of each case, put by, to come out and be looked at when you press the rack
  minis.forEach((mini, k) => m.part('show-' + k, SHOWN, { cast: false }, () => {
    m.box(CASE[0], CASE[1], CASE[2], { at: [0, 0, -CASE[2] / 2], c: mini.look[0], r: 0.004, seg: 1, gloss: 0.6 })
    m.plane(CASE[0] - 0.008, CASE[1] - 0.008, { at: [0, 0.004, 0.0015], c: '#ffffff', uv: covers[k], gloss: 0.5, glow: 0.3, bounce: mini.look[0] })
  }))
}

// the front of a game case
function cover(g, a, b, mini) {
  const [bg, ink] = mini.look
  g.fillStyle = bg
  g.fillRect(0, 0, a, b)
  // a band along the top, as every game of one console has
  g.fillStyle = ink
  g.fillRect(0, 0, a, b * 0.13)
  g.fillStyle = bg
  g.beginPath()
  g.arc(a * 0.12, b * 0.065, b * 0.032, 0, 7)
  g.fill()
  // a picture: a big round shape and a few small ones
  g.fillStyle = 'rgba(255, 255, 255, 0.35)'
  g.beginPath()
  g.arc(a * 0.62, b * 0.42, a * 0.26, 0, 7)
  g.fill()
  g.fillStyle = ink
  for (const [x, y, r] of [[0.25, 0.32, 0.07], [0.35, 0.55, 0.045], [0.78, 0.66, 0.05]]) {
    g.beginPath()
    g.arc(a * x, b * y, a * r, 0, 7)
    g.fill()
  }
  // its name, on two lines where it has room to break, the same size on every case
  const lines = broken(mini.title)
  const size = fit(g, minis.flatMap((t) => broken(t.title)), b * 0.13, a * 0.84, { weight: 800 })
  lines.forEach((line, i) => letter(g, line, a / 2, b * (0.86 - (lines.length - 1 - i) * 0.14), size, ink, { weight: 800 }))
}
function broken(title) {
  const words = title.split(' ')
  if (words.length < 3) return [title]
  const cut = Math.ceil(words.length / 2)
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
}
// ------------------------------------------------------------------- the claw machine

function machine(m) {
  const { w, d, base, top } = CM
  const f = d / 2 // its front, from here
  m.box(w, base, d, { c: C.pink, r: 0.03, seg: 2, grid: 0.15, gloss: 0.45 })
  m.box(w, top, d, { at: [0, GLASS_TOP, 0], c: C.pink, r: 0.03, seg: 2, grid: 0.15, gloss: 0.45 })
  // a chrome post at each corner of the glass, and a rail round its top and foot
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(0.04, CM.glass, 0.04, { at: [x * (w / 2 - 0.02), base, z * (d / 2 - 0.02)], c: C.chrome, r: 0.012, seg: 1, gloss: 0.9 })
  for (const y of [base, GLASS_TOP - 0.03]) m.frame(w, d, 0.04, 0.03, { rx: -Math.PI / 2, at: [0, y, 0], c: C.chrome, r: 0.008, seg: 1, gloss: 0.9, grid: 0.3 })
  // inside: a rose back with little lights on it, and what the toys lie on
  m.plane(w - 0.08, CM.glass, { at: [0, base, -f + 0.05], c: C.rose, grid: 0.2 })
  for (const [x, y, r] of [[-0.42, 0.85, 0.035], [-0.2, 0.62, 0.025], [0.05, 0.92, 0.04], [0.3, 0.7, 0.03], [0.44, 0.95, 0.025], [-0.05, 0.5, 0.02], [0.2, 0.45, 0.022]])
    m.cut(star(4, r, 0.32, 0), { at: [x, base + y, -f + 0.052], c: '#ffe3a0', glow: 1.2 })
  m.box(w - 0.06, 0.02, d - 0.06, { at: [0, base, 0], c: '#c95f8b', r: 0.005, seg: 1, hide: 'bottom' })
  // the chute the prize drops down, in the front corner
  const [cx, cz] = [CHUTE.x, CHUTE.z - CM.z]
  m.at([cx, base + 0.24, cz], { rx: -Math.PI / 2 }, () => m.rim(rect(0.3, 0.3, 0.03), rect(0.24, 0.24, 0.02), 0.03, { c: C.chrome, r: 0.008, width: 0.03, gloss: 0.9, grid: 0.12 }))
  for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) m.box(0.016, 0.24, 0.016, { at: [cx + x * 0.135, base + 0.02, cz + z * 0.135], c: C.chrome, r: 0.004, seg: 1 })
  // a light along the inside of the top, and the light it gives
  m.box(w - 0.16, 0.02, 0.04, { at: [0, GLASS_TOP - 0.03, f - 0.1], c: '#fff8e4', glow: 1.8, r: 0.008, seg: 1 })
  m.light({ at: [0, GLASS_TOP - 0.05, 0], dir: [0, -1, 0.1], w: w - 0.2, h: d - 0.25, c: '#fff1e0', power: 1.6, rays: 60 })

  // the sign on top, with bulbs round it that chase one another
  const [sw, sh] = [0.86, 0.2]
  m.at([0, GLASS_TOP + top / 2, f], {}, () => {
    m.extrude(rect(sw + 0.12, sh + 0.11, 0.04, 2), 0.03, { c: C.hot, r: 0.012, seg: 1, gloss: 0.5 })
    m.card(sw, sh, 360, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      const o = { weight: 800, max: a * 0.84 }
      letter(g, 'Win a friend', a / 2 + b * 0.03, b * 0.55, b * 0.62, '#2b2f6b', o)
      letter(g, 'Win a friend', a / 2, b * 0.51, b * 0.62, C.hot, o)
    }, { at: [0, 0, 0.032], c: C.cream, glow: 0.45 })
    const bulb = (x, y) => {
      m.at([x, y, 0.03], { rx: Math.PI / 2 }, () => m.cyl(0.016, 0.014, 0.012, { c: C.chrome, sides: 8, r: 0 }))
      m.ball(0.017, { at: [x, y, 0.05], c: '#ffd98a', glow: 2.6, group: 2, detail: 1 })
    }
    for (let i = 0; i < 9; i++) for (const y of [-1, 1]) bulb(lerp(-sw / 2 - 0.02, sw / 2 + 0.02, i / 8), y * (sh / 2 + 0.03))
    for (const x of [-1, 1]) bulb(x * (sw / 2 + 0.035), 0)
  })
  for (const x of [-0.3, 0, 0.3]) m.light({ at: [x, GLASS_TOP + top / 2, f + 0.08], r: 0.04, c: '#ffc56a', power: 0.012, rays: 6, halo: 0.12, group: 2 })

  // below the glass: the controls on a ledge, the prize door and the coin door
  m.at([0.12, 0.6, f], {}, () => {
    m.box(0.72, 0.07, 0.16, { at: [0, 0, 0.07], c: C.cream, r: 0.025, seg: 2, gloss: 0.45 })
    m.box(0.66, 0.006, 0.12, { at: [0, 0.07, 0.07], c: '#2b2a44', r: 0.002, seg: 1 })
    m.at([-0.14, 0.076, 0.07], {}, () => {
      m.cyl(0.045, 0.05, 0.014, { c: C.dark, sides: 12, r: 0.004, seg: 1 })
      m.part('stick', [0, 0.014, 0], {}, () => {
        m.cyl(0.01, 0.01, 0.1, { c: C.metal, sides: 6, r: 0, gloss: 0.8 })
        m.ball(0.036, { at: [0, 0.11, 0], c: '#f0434e', flat: true, detail: 1, gloss: 0.7 })
      })
    })
    m.cyl(0.05, 0.05, 0.012, { at: [0.14, 0.076, 0.07], c: C.cream, sides: 16, r: 0.004, seg: 1 })
    m.ball([0.04, 0.026, 0.04], { at: [0.14, 0.088, 0.07], c: C.hot, flat: true, detail: 1, gloss: 0.7 })
  })
  m.at([-0.33, 0.28, f], {}, () => {
    m.rim(rect(0.34, 0.28, 0.04, 2), rect(0.26, 0.2, 0.02, 2), 0.03, { c: C.chrome, r: 0.01, seg: 1, width: 0.04, grid: 0.12, gloss: 0.85 })
    m.plane(0.27, 0.21, { mid: true, at: [0, 0, 0.003], c: '#3a1f33' })
    m.card(0.24, 0.1, 300, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      letter(g, 'prize', a / 2, b * 0.52, b * 0.46, C.hot, { caps: true, track: 0.3, weight: 700 })
    }, { at: [0, -0.03, 0.012], rx: 0.15, c: C.cream })
  })
  m.at([0.36, 0.3, f], {}, () => {
    m.extrude(rect(0.2, 0.24, 0.02, 2), 0.014, { c: C.chrome, r: 0.005, seg: 1, gloss: 0.85 })
    m.box(0.06, 0.07, 0.008, { mid: true, at: [0, 0.04, 0.016], c: '#ff4d3d', glow: 1.6, r: 0.004, seg: 1 })
    m.box(0.01, 0.045, 0.006, { mid: true, at: [0, 0.04, 0.021], c: C.dark, r: 0 })
    m.box(0.1, 0.045, 0.008, { mid: true, at: [0, -0.06, 0.016], c: '#8d94b4', r: 0.006, seg: 1 })
  })
}

// the glass all round it, and a gleam or two
function glass(m) {
  const { w, d } = CM
  m.part('glass', [0, CM.base + 0.03, CM.z], { ghost: 0.09, cast: false }, () => {
    m.box(w - 0.04, CM.glass - 0.06, d - 0.04, { c: '#dfe6ff', r: 0.003, seg: 1, hide: 'top bottom' })
    for (const [x, k] of [[-0.3, 0.09], [-0.16, 0.035], [0.32, 0.06]]) m.cut(rect(k, CM.glass * 0.7, 0.01, 2), { at: [x, CM.glass * 0.48, d / 2 - 0.018], rz: -0.4, c: '#ffffff', glow: 5 })
  })
}

// --------------------------------------------------------------------------- the claw

const HUB = 0.2 * K
const CARR = 0.025 // half the carriage's height
function claw(m) {
  const o = { cast: false }
  m.part('rail', [0, RAIL, HOME.z], o, () => m.box(CM.w - 0.1, 0.03, 0.03, { mid: true, c: C.metal, r: 0.008, gloss: 0.7, grid: 0.3 }))
  m.part('carriage', [HOME.x, RAIL, HOME.z], o, () => {
    m.box(0.11, CARR * 2, 0.08, { mid: true, c: '#8d94b4', r: 0.012, gloss: 0.6 })
    m.twice(() => m.at([0.035, 0.015, 0.041], { rx: Math.PI / 2 }, () => m.cyl(0.014, 0.014, 0.012, { c: C.ink, sides: 8, r: 0.003 })))
  })
  m.part('cable', [HOME.x, RAIL - CARR, HOME.z], o, () => m.cyl(0.006, 0.006, 1, { at: [0, -1, 0], c: C.ink, sides: 6, r: 0 }))
  const y = RAIL - CARR - 0.06 - HUB
  m.part('claw', [HOME.x, y, HOME.z], { ...o, s: K }, () => {
    m.lathe([[0, 0], [0.055, 0.0], [0.11, 0.035], [0.12, 0.08], [0.09, 0.12], [0.045, 0.14], [0.04, 0.2], [0, 0.2]], { c: C.yellow, sides: 14, flat: true, gloss: 0.7 })
    m.lathe([[0.122, 0.05], [0.126, 0.066], [0.122, 0.082]], { c: C.hot, sides: 14, flat: true, gloss: 0.5 })
  })
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5
    m.part('prong-' + i, [HOME.x + Math.sin(a) * 0.075 * K, y + 0.035 * K, HOME.z + Math.cos(a) * 0.075 * K], { ry: a, s: K, cast: false }, () => {
      m.tube([[0, 0, 0], [0, -0.04, 0.1], [0, -0.16, 0.16], [0, -0.28, 0.12], [0, -0.36, 0.03]], (t) => lerp(0.026, 0.019, t), { c: C.gold, sides: 7, n: 16, gloss: 0.7 })
      m.ball(0.03, { at: [0, -0.36, 0.028], c: C.hot, detail: 1, gloss: 0.4 })
    })
  }
}

// ------------------------------------------------------------------------ it moves
// Everything that moves, and what you can point at and press: each piece hands
// back tick(time), and a spot (where its button goes, and what it does).

const ease = (t, [a, b]) => smooth(a, b, t)
const pulse = (t, length) => (t >= 0 && t < length ? Math.sin((t / length) * Math.PI) : 0) // up and down once
// where a part stood when it was built, to move it from
const rest = (mesh) => ({ mesh, p: mesh.position.clone(), q: mesh.quaternion.clone(), s: mesh.scale.x })
// a box, in the terms of something standing at x, z (turned and scaled), as its 8 corners in the room
function cube([x, z, turn = 0, s = 1], [x0, y0, z0, x1, y1, z1]) {
  const out = []
  for (const a of [x0, x1]) for (const b of [y0, y1]) for (const c of [z0, z1])
    out.push([x + (a * Math.cos(turn) + c * Math.sin(turn)) * s, b * s, z + (-a * Math.sin(turn) + c * Math.cos(turn)) * s])
  return out
}

export function play({ parts, material, open }) {
  material.uniforms.uBulbs.value.y = 1 // the bulbs chase one another
  const clock = { now: 0 }
  const all = [...cabinetsMove(parts, clock, open), clawMove(parts, clock), rackMove(parts, clock, open), ...wallMove(parts, clock)]
  return {
    tick(time) {
      clock.now = time
      for (const a of all) a.tick(time)
    },
    spots: all.map((a) => a.spot),
  }
}

// The cabinets: on each screen a little hero runs over the hills, and "press
// start" blinks. Point at one and it hops, lights up, and someone plays;
// press it and a coin goes in, and its game's page opens on the paper card.
function cabinetsMove(parts, clock, open) {
  return games.map((game, i) => {
    // its clip, if it has one, plays on its screen instead
    const small = game.clip?.replace(/\.mp4$/, '-small.mp4')
    const clip = open?.loop?.(small, SCREEN.w, SCREEN.h, 'games') ?? open?.loop?.(game.clip, SCREEN.w, SCREEN.h, 'games')
    if (clip) {
      const [sx, sy, sz] = SCREEN.at, [s, c] = [Math.sin(SCREEN.tilt), Math.cos(SCREEN.tilt)]
      clip.mesh.position.set(sx, sy + SCREEN.y * c - 0.0085 * s, sz + SCREEN.y * s + 0.0085 * c)
      clip.mesh.rotation.x = SCREEN.tilt
      parts['cab-' + i].add(clip.mesh)
      parts['hero-' + i].visible = false
    }
    const [x, z, turn] = spot(game, i)
    const [cab, stick, hero, start, shine, coin] = ['cab-', 'stick-', 'hero-', 'start-', 'shine-', 'coin-'].map((k) => rest(parts[k + i]))
    shine.mesh.visible = coin.mesh.visible = false
    const axis = (v, r) => r.p.clone().set(...v).applyQuaternion(r.q).multiplyScalar(r.s)
    const across = axis([1, 0, 0], hero), up = axis([0, 1, 0], hero), front = axis([0, 0, 1], coin)
    // the top of the hills on its screen, from u = 0 (left) to 1 (as screen() draws them)
    const ground = (u) => SCREEN.y + SCREEN.h * (0.5 - (0.8 - 0.05 * Math.sin(u * 7 + game.title.length)))
    let hover = false, came = -99, pressed = -99
    return {
      spot: {
        label: `${game.title}, an arcade cabinet`,
        corners: cube([x, z, turn, CAB.s], [-0.33, 0, -0.32, 0.33, 1.84, 0.42]),
        hover(on) {
          if (on && !hover) came = clock.now
          hover = on
        },
        press() {
          pressed = clock.now
          setTimeout(() => open?.project(game), 450)
        },
      },
      tick(t) {
        const busy = hover || t - pressed < 1.6
        clip?.live()
        // a hop when you come to it, and a bigger one when you press it
        const lift = 0.045 * pulse(t - came, 0.34) + 0.07 * pulse(t - pressed, 0.4)
        for (const r of [cab, stick, start, shine]) {
          r.mesh.position.copy(r.p)
          r.mesh.position.y += lift
        }
        shine.mesh.visible = busy
        stick.mesh.quaternion.copy(stick.q)
        if (busy) stick.mesh.rotateX(Math.sin(t * 13) * 0.35).rotateZ(Math.sin(t * 8.3 + 1) * 0.4)
        // the hero, there and back over the hills, hopping as it goes
        const k = (t * (busy ? 0.3 : 0.11) + i * 0.37) % 2, u = 0.08 + 0.84 * (k < 1 ? k : 2 - k)
        const hop = Math.abs(Math.sin(t * (busy ? 7 : 4.2) + i)) * (busy ? 0.05 : 0.025) + 0.1 * pulse(t - pressed, 0.7)
        hero.mesh.position.copy(hero.p).addScaledVector(across, (u - 0.5) * SCREEN.w).addScaledVector(up, ground(u) + 0.017 + hop)
        hero.mesh.position.y += lift
        // "press start" blinks, faster when you are there, and stays on once pressed
        // (over a clip, only when you are there)
        start.mesh.visible = (!clip || busy) && (t - pressed < 2 || (t * (hover ? 3 : 1.1) + i * 0.3) % 1 < 0.62)
        // the coin, turning over as it goes in
        const c = (t - pressed) / 0.8
        coin.mesh.visible = c >= 0 && c < 1
        if (coin.mesh.visible) {
          coin.mesh.position.copy(coin.p).addScaledVector(front, 0.16 * (1 - c) ** 2)
          coin.mesh.position.y += 0.05 * coin.s * Math.sin(c * Math.PI) + lift
          coin.mesh.quaternion.copy(coin.q)
          coin.mesh.rotateY((1 - c) * Math.PI * 5)
        }
      },
    }
  })
}

// The claw drifts over to a toy, drops, wobbles, grabs it, lifts it, carries it
// off towards the chute, thinks better of it, and puts it back. Press the
// machine and it tries for real: the toy goes down the chute and tumbles out
// of the prize door.
const LOOP = 10
const DRIFT = [0, 1.5], DROP = [1.5, 2.4], GRAB = [2.4, 2.9], LIFT = [2.9, 4.1], TEASE = [4.1, 5.0], BACK = [5.8, 7.0], HOMEWARD = [7.7, 9.3]
const CARRY = [4.1, 5.5], LET_GO = 5.7 // (when it is for real)
const SHORT = 0.06 // the cable, wound up
const PRIZE = -0.33 // where the prize door is, across the machine

function clawMove(parts, clock) {
  const list = toys.map((t, i) => {
    const mesh = parts['toy-' + i]
    const [gx, gy] = GRIP[t.kind]
    const s = mesh.scale.x
    const c = Math.cos(t.turn)
    return { ...t, mesh, at: mesh.position.clone(), q: mesh.quaternion.clone(), top: [gx * s * c - gy * s * Math.sin(t.tilt), gy * s * Math.cos(t.tilt), -gx * s * Math.sin(t.turn)] }
  })
  // only ones with nothing in front of them
  let can = list.filter((t) => !list.some((o) => o !== t && o.z > t.z + 0.1 && Math.abs(o.x - t.x) < 0.1))
  if (!can.length) can = list
  const { rail, carriage, cable, claw } = parts
  const stick = rest(parts.stick)
  const prongs = [0, 1, 2].map((i) => ({ mesh: parts['prong-' + i], q: parts['prong-' + i].quaternion.clone(), off: parts['prong-' + i].position.clone().sub(claw.position) }))
  const turn = claw.quaternion.clone()
  const X = claw.position.clone().set(1, 0, 0), Y = X.clone().set(0, 1, 0), Z = X.clone().set(0, 0, 1)
  let begun = null, win = false, wins = 0, shift = 0, toy = can[0], falling = null, hover = false
  const begin = (time, real, seed) => {
    begun = time
    win = real
    for (const o of list) o.mesh.position.copy(o.at), o.mesh.quaternion.copy(o.q), (o.mesh.visible = true)
    toy = can[Math.floor(kit.mulberry(seed * 7 + 3)() * can.length)]
    falling = null
  }

  return {
    spot: {
      label: 'Claw machine: try to win a friend',
      corners: cube([0, CM.z], [-0.62, 0, -CM.d / 2, 0.62, GLASS_TOP + CM.top, CM.d / 2 + 0.25]),
      hover(on) {
        hover = on
      },
      press() {
        if (!win || clock.now - begun > LET_GO + 1.5) begin(clock.now, true, 1000 + ++wins)
      },
    },
    tick(time) {
      // a round every LOOP seconds, unless one for real is going on
      if (win && time - begun >= LOOP + 2) (win = false), (shift = time)
      if (!win) {
        const r = Math.floor((time - shift) / LOOP)
        if (begun !== r * LOOP + shift) begin(r * LOOP + shift, false, r)
      }
      const t = time - begun
      // over the toy, and how long the cable is when the claw has it
      const to = { x: toy.at.x + toy.top[0], z: toy.at.z + toy.top[2] }
      const reach = RAIL - CARR - HUB - (toy.at.y + toy.top[1] + 0.01)
      const away = lerp(to.x, HOME.x, 0.5)
      let [open, wobble] = [0.3, 0]
      const over = ease(t, DRIFT) * (win ? 1 - ease(t, CARRY) : 1 - ease(t, HOMEWARD))
      let x = lerp(HOME.x, to.x, over)
      const z = lerp(HOME.z, to.z, over)
      if (!win && t >= TEASE[0] && t < HOMEWARD[0]) x = lerp(to.x, away, ease(t, TEASE) * (1 - ease(t, BACK)))
      const length = lerp(SHORT, reach, ease(t, DROP) * (1 - ease(t, LIFT)))
      const shut = win ? LET_GO : BACK[1]
      if (t < GRAB[0]) open = Math.min(1, 0.3 + ease(t, DRIFT))
      else if (t < GRAB[1]) {
        const k = (t - GRAB[0]) / (GRAB[1] - GRAB[0])
        wobble = Math.sin(k * 14) * 0.07 * (1 - k)
        open = 1 - smooth(0, 0.7, k)
      } else if (t < shut) open = 0
      else open = lerp(Math.min(1, (t - shut) * 4), 0.3, win ? smooth(LET_GO + 1, LET_GO + 2.5, t) : ease(t, HOMEWARD))
      if (!win && t >= TEASE[1] && t < BACK[0]) wobble = Math.sin(t * 9) * 0.025

      const y = RAIL - CARR - length
      rail.position.z = z
      carriage.position.set(x, RAIL, z)
      cable.position.set(x, RAIL - CARR, z)
      cable.scale.y = length + 0.01
      claw.position.set(x, y - HUB, z)
      turn.setFromAxisAngle(Z, wobble)
      claw.quaternion.copy(turn)
      for (const p of prongs) {
        p.mesh.position.copy(p.off).applyQuaternion(turn).add(claw.position)
        p.mesh.quaternion.copy(turn).multiply(p.q)
        p.mesh.rotateOnAxis(X, lerp(0.16, -0.5, open))
      }
      // the joystick moves while the claw does, or while you are there
      stick.mesh.quaternion.copy(stick.q)
      if (hover || (t > DRIFT[0] && t < DRIFT[1]) || (win && t > CARRY[0] && t < CARRY[1])) stick.mesh.rotateX(Math.sin(time * 9) * 0.3).rotateZ(Math.sin(time * 6 + 1) * 0.3)

      // the toy hangs from it, and drops back when it is let go (or, for real,
      // down the chute and out of the prize door)
      const me = toy.mesh
      if (t >= GRAB[1] && t < shut) {
        const sway = Math.sin(t * 5) * 0.07 * smooth(LIFT[0], LIFT[0] + 0.5, t) + wobble
        me.position.set(x - toy.top[0], y - HUB - 0.01 - toy.top[1], z - toy.top[2])
        me.quaternion.setFromAxisAngle(Z, sway).multiply(toy.q)
        falling = { y: me.position.y }
      } else if (win && t >= shut) {
        const a = t - shut
        if (a < 0.35) me.position.set(HOME.x, lerp(falling?.y ?? FLOOR + 0.3, CM.base - 0.25, (a / 0.35) ** 2), HOME.z)
        me.visible = a < 0.35 || a > 0.9
        if (a > 0.9) {
          const k = Math.min(1, (a - 0.9) / 0.5)
          const bounce = k < 1 ? 0 : Math.max(0, Math.sin((a - 1.4) * 11)) * 0.035 * smooth(2.4, 1.4, a)
          me.position.set(PRIZE, lerp(0.16, 0, k * k) + Math.sin(k * Math.PI) * 0.12 + bounce, lerp(FRONT + 0.03, FRONT + 0.27, k))
          me.quaternion.setFromAxisAngle(Y, 0.25 - 0.25 * k)
        }
      } else if (t >= BACK[1] && falling) {
        const k = Math.min(1, (t - BACK[1]) / 0.5)
        me.position.set(toy.at.x, lerp(falling.y, toy.at.y, k * k) + Math.max(0, Math.sin((t - BACK[1] - 0.5) * 12)) * 0.02 * smooth(0.8, 0.5, t - BACK[1]), toy.at.z)
        me.quaternion.copy(toy.q)
      }
      // the others want to be picked: now and then each one wriggles, with a
      // little hop, and they all perk up while the claw comes down
      const keen = t > DROP[0] - 0.3 && t < GRAB[1] ? 1 : 0
      list.forEach((o, i) => {
        if (o === toy) return
        const p = (time + i * 2.9) % (5.5 + (i % 3) * 1.5)
        const k = keen ? (t * 1.6 + i * 0.13) % 1 : Math.min(1, p / 0.8)
        const w = k < 1 ? Math.sin(k * Math.PI * 4) * (keen ? 0.09 : 0.14) * (1 - k) : 0
        o.mesh.position.copy(o.at)
        o.mesh.position.y += k < 1 ? Math.sin(k * Math.PI) * (keen ? 0.012 : 0.02) : 0
        o.mesh.quaternion.setFromAxisAngle(Y, w).multiply(o.q)
      })
    },
  }
}

// The rack of mini games turns slowly; point at it and it spins, press it and
// a case comes out to show you its cover, and that collection's page opens.
// Press again for the next one. The sign over it sways.
const SHOW = 4.6 // how long a case is out
function rackMove(parts, clock, open) {
  const spin = parts.rack
  const hang = rest(parts.hang)
  const shows = minis.map((_, k) => rest(parts['show-' + k]))
  for (const s of shows) s.mesh.visible = false
  const from = spin.position.clone().setY(0.62 * RS)
  from.z += 0.2
  let angle = spin.rotation.y, speed = 0.25, last = null, hover = false, showing = -1, shown = -99, next = 0
  return {
    spot: {
      label: 'Mini games: a spinning rack of game cases',
      corners: cube([RACK[0], RACK[1]], [-0.34, 0, -0.34, 0.34, 1.68, 0.34]),
      hover(on) {
        hover = on
      },
      press() {
        showing = next
        next = (next + 1) % shows.length
        shown = clock.now
        const mini = minis[showing]
        setTimeout(() => open?.project(mini), 350)
      },
    },
    tick(t) {
      const dt = last === null ? 0 : clamp(t - last, 0, 0.1)
      last = t
      const out = t - shown < SHOW
      speed = lerp(speed, out ? 0.04 : hover ? 1.8 : 0.25, Math.min(1, dt * 3))
      angle += speed * dt
      spin.rotation.y = angle
      hang.mesh.quaternion.copy(hang.q)
      hang.mesh.rotateZ(Math.sin(t * 0.9) * 0.03).rotateX(Math.sin(t * 0.63 + 1) * 0.02)
      shows.forEach((s, k) => {
        s.mesh.visible = k === showing && out
        if (!s.mesh.visible) return
        const a = t - shown
        const k1 = smooth(0, 0.6, a) * (1 - smooth(SHOW - 0.6, SHOW, a))
        s.mesh.position.lerpVectors(from, s.p, k1)
        s.mesh.position.y += Math.sin(t * 2) * 0.012 * k1
        s.mesh.scale.setScalar(lerp(RS, 3, k1))
        s.mesh.quaternion.copy(s.q)
        s.mesh.rotateY((1 - k1) * 2.4 + Math.sin(t * 1.3) * 0.12 * k1)
      })
    },
  }
}

// The wall: now and then the A in PLAY isn't quite right; press the sign and it
// goes out and comes back on letter by letter. The heart beats (press it and it
// leaps). On the high scores, YOU? blinks; press it and you're on the board.
function wallMove(parts, clock) {
  const letters = [0, 1, 2, 3].map((k) => parts['neon-' + k])
  const beating = rest(parts.heart)
  const { you, win } = parts
  win.visible = false
  let lit = -99, leapt = -99, scored = -99
  const wide = (LETTERS.P[1] + LETTERS.L.at(-1) + LETTERS.A.at(-1) + LETTERS.Y.at(-1) + 0.48) * 0.36
  const flat = (x0, y0, x1, y1) => cube([0, 0], [x0, y0, -D, x1, y1, -D + 0.12])
  return [
    {
      spot: { label: 'A neon sign that says play', corners: flat(PLAY_AT[0] - 0.03, PLAY_AT[1] - 0.04, PLAY_AT[0] + wide + 0.03, PLAY_AT[1] + 0.4), press: () => (lit = clock.now) },
      tick(t) {
        const a = t - lit
        letters.forEach((mesh, k) => {
          if (a >= 0 && a < 2.2) mesh.visible = a > 0.4 + k * 0.32 && !(k === 2 && a < 1.9 && Math.sin(a * 47) < 0)
          else {
            const f = (t + 2.3) % 8.5 // the A, once in a while
            mesh.visible = !(k === 2 && f < 0.7 && Math.sin(f * 53) < 0.3)
          }
        })
      },
    },
    {
      spot: { label: 'A neon heart', corners: flat(HEART_AT[0] - 0.17, HEART_AT[1] - 0.17, HEART_AT[0] + 0.17, HEART_AT[1] + 0.15), press: () => (leapt = clock.now) },
      tick(t) {
        const b = t % 1.3
        beating.mesh.scale.setScalar(beating.s * (1 + 0.06 * (pulse(b, 0.16) + 0.7 * pulse(b - 0.22, 0.16)) + 0.35 * pulse(t - leapt, 0.45)))
      },
    },
    {
      spot: { label: 'The high scores', corners: flat(SCORES_AT[0] - 0.53, SCORES_AT[1] - 0.24, SCORES_AT[0] + 0.53, SCORES_AT[1] + 0.24), press: () => (scored = clock.now) },
      tick(t) {
        const a = t - scored, now = a >= 0 && a < 3.6
        win.visible = now && (a * 4) % 1 < 0.72
        you.visible = !now && (t * 1.1) % 1 < 0.65
      },
    },
  ]
}
