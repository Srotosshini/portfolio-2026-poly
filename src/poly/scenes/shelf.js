// The shelf itself, on its paper wall, with the loose things that stand on it
// (a jar of markers, a roll of tape) and her two cats on top. Pieni sits in the
// box that the shelf came in.
import { clamp, heart, lerp, lines, mix, shade } from '../kit.js'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { HAND, books, cactus, carton, fairyLights, ginger, leaf, pot } from '../props.js'
import { EYES, PIENI, RIG, pieniHead } from '../cats.js'
import { pieniBody } from '../pieni.js'
import { around8, floaters, plainLit, toy } from '../fun.js'
import { planks } from '../parts.js'
import { CREAM, DUST, WOOD, glow } from '../box.js'
import { BOARD, DEPTH, FRONT, LIP, SCALE, TOP, WIDTH, cells, shelves } from '../layout.js'
import { site } from '../../data/projects.js'

export const atlas = 1024

const WALL = -DEPTH
const OUT = WIDTH / 2 + BOARD // half as wide as all of it
const INK = '#1d2a5b'
const TAPE = '#f0e2b8'

export function build(m) {
  m.part('wall', [0, 0, 0], {}, () => wall(m)) // (its own, so the shelf can come out of its box in front of it)
  bookcase(m)
  // (the gaps up the middle are kept clear: Pieni's way up and down)
  m.at([6.02, shelves[0], -1.2], { ry: 0.3 }, () => jar(m))
  m.part('roll', [5.92, shelves[2], -1.1], { ry: 0.5 }, () => roll(m))
  m.at([-1.3, TOP, -0.72], { s: CAT }, () => ginger(m, { pupils: false }))
  m.at([PARCEL.x, TOP, PARCEL.z], { s: CAT }, () => parcel(m))
  // on top, too: a trailing plant at the left end, a few books and a cactus
  m.at([-5.35, TOP, -1.35], {}, () => trailing(m))
  m.at([0.9, TOP, -1.75], { ry: 0.04 }, () => shelfBooks(m))
  m.part('cactus', [-4.1, TOP, -1.3], { s: 4.2 }, () => cactus(m))
  // Pieni, all of her: she gets about (see play)
  m.at(PIENI_REST, { ry: Math.PI / 2, s: CAT }, () => pieniHead(m))
  // fairy lights along the front of the top, hanging down a little at each end
  const z = FRONT + 0.06, y = TOP - 0.02
  m.part('lights', [0, 0, 0], {}, () =>
    fairyLights(m, [[-OUT - 0.05, y - 1.5, z], [-OUT - 0.05, y, z], [-4.3, y, z], [-1.9, y, z], [0.4, y, z], [2.6, y, z], [4.9, y, z], [OUT + 0.05, y, z], [OUT + 0.05, y - 1.2, z]], {
      sag: [0, 0.3, 0.42, 0.36, 0.42, 0.36, 0.3, 0], gap: 0.4, r: 0.085, wire: '#3e5a46', c: BULBS, glow: 2.6, group: 2, power: 0.07, light: '#ffcf8a', halo: 0.3,
    }),
  )
  m.at([OUT + 1.6, 5.35, WALL], {}, () => sconce(m))
  // cat steps up the wall on the left: Pieni's way down from the top, and back
  WALLSTEPS.forEach(([x, y], i) => m.at([x, y, WALL], {}, () => catStep(m, i)))
}

export const FLOOR_Y = -0.7 // where the bookcase stands
export const CAT = 1.2 // how big the cats are
export const PIENI_REST = [-4.6, FLOOR_Y, 2.1] // where she is made (and her light worked out): on the floor
export const PARCEL = { x: 4.1, z: -0.86, w: 2.12 * CAT, h: 0.82 * CAT, d: 1.36 * CAT }
// the cat steps: where the top of each one is, zigzagging down the left wall
export const WALLSTEPS = [[-9.1, 6.8], [-11.0, 3.0]]
const FELT = ['#f4b8c6', '#c9d6f2']
const BULBS = ['#ffd27a', '#ff9fb8', '#9fd8ff', '#ffe9a6', '#b7f0b4']
const RAIL = 2.35 // the rail along the wall, and the panels below it
const PLASTER = '#fbeedd', SAGE = '#b9cfb7', TRIM = '#fff8ec'

// Only for working out the light: the boxes, as seen from outside. What colour
// their fronts are, and how much light comes out.
const fronts = {
  photography: ['#a3213a', 0],
  'creative-coding': ['#4a5590', 0.25, '#e6ecff'],
  games: ['#c9eee4', 0.8, '#ffe6ee'],
  about: ['#c9a79c', 1, '#ffd9c4'],
  design: ['#4d5186', 0.5, '#ffcf95'],
  research: ['#d8c3a0', 0.8, '#ffe2b4'],
}
export function around(m) {
  glow(m)
  const lip = LIP * SCALE
  for (const { id, x, y, turn, out: { w, h, d } } of cells) {
    const [c, power, light] = fronts[id]
    m.at([x, y, 0], { ry: turn }, () => {
      m.box(w, h, d + lip, { at: [0, 0, (lip - d) / 2], r: 0.12, c: (px, py, pz, nx, ny, nz) => (nz > 0.9 ? c : CREAM) })
      if (power) m.light({ at: [0, h / 2, lip + 0.012], dir: [0, 0, 1], w: w * 0.92, h: h * 0.86, c: light, power: w * h * 0.085 * power, rays: 28 })
    })
  }
}

// ---------------------------------------------------------------------- the wall

function wall(m) {
  const c = globalThis.__wall ?? PLASTER
  const xs = lines([-30, 30], [-OUT - 0.5, -OUT, OUT, OUT + 0.6, OUT + 1.2, OUT + 1.8, OUT + 2.4], { fine: 0.15, wide: 2.4, grow: 0.22 })
  const ys = lines([-12, 24], [-2.2, -1.6, -1, -0.4, 0, RAIL - 0.02, RAIL, TOP - 0.3, TOP, TOP + 0.6, TOP + 1.2, TOP + 1.8], { fine: 0.15, wide: 2.4, grow: 0.22 })
  // plaster above the rail, painted green below it
  m.net(xs, ys, { at: [0, 0, WALL], c: (x, y) => (y < RAIL - 0.01 ? SAGE : c), gloss: 0.02, open: (x, y) => Math.abs(x) < OUT - 0.3 && y > 0.3 && y < TOP - 0.3 })
  for (const s of [-1, 1]) {
    // the rail, out from the shelf to beyond the edges of the picture
    const [a, b] = [OUT + 0.02, 16]
    m.box(b - a, 0.16, 0.1, { at: [s * (a + b) / 2, RAIL - 0.04, WALL + 0.05], c: TRIM, r: 0.035, seg: 2, gloss: 0.35, hide: 'back' })
    m.box(b - a, 0.05, 0.05, { at: [s * (a + b) / 2, RAIL - 0.1, WALL + 0.025], c: TRIM, r: 0.015, seg: 1, gloss: 0.35, hide: 'back' })
    // and raised panels under it
    for (let i = 0; i < 4; i++) {
      const x = s * (OUT + 0.4 + 1.18 + i * 2.62)
      m.box(2.36, RAIL - 0.3 - FLOOR_Y - 0.5, 0.05, { at: [x, FLOOR_Y + 0.5, WALL + 0.025], c: shade(SAGE, 1.05), r: 0.03, seg: 2, gloss: 0.12, hide: 'back' })
      m.box(1.9, RAIL - 0.76 - FLOOR_Y - 0.5, 0.04, { at: [x, FLOOR_Y + 0.73, WALL + 0.07], c: SAGE, r: 0.06, seg: 3, gloss: 0.12, hide: 'back' })
    }
    // a skirting board
    m.box(16 - OUT, 0.36, 0.08, { at: [s * (OUT + 16) / 2, FLOOR_Y, WALL + 0.04], c: TRIM, r: 0.025, seg: 2, gloss: 0.3, hide: 'back bottom' })
  }
  // the floor: long boards, and a round rug in front of the shelf
  m.at([0, FLOOR_Y, 7], {}, () => planks(m, 34, 7 - WALL, '#c98f5c', { n: 44, grid: 0.5, gloss: 0.35 }))
  const rings = ['#f7d6df', '#fff4e6', '#cfe3f5', '#fff4e6', '#f9e0b8', '#fff4e6', '#d8ecd6']
  rings.forEach((c, i) => {
    const [r0, r1] = [0.2 + i * 0.42, 0.62 + i * 0.42]
    m.lathe([[r1 + 0.02, 0.0], [r1, 0.03], [r0, 0.03]], { at: [0.4, FLOOR_Y, 2.4], s: [1, 1, 0.55], c, sides: 48 })
  })
}

// one cat step: a board on two brackets, with a felt pad on top
function catStep(m, i) {
  const wood = { c: '#e2b47e', r: 0.04, seg: 2, gloss: 0.35, grid: 0.25 }
  m.box(2.3, 0.15, 1.22, { ...wood, at: [0, -0.15, 0.61] })
  m.box(2.08, 0.04, 1.0, { at: [0, 0, 0.64], c: FELT[i % FELT.length], r: 0.02, seg: 1, gloss: 0.05, flat: true, chip: 0.02 })
  for (const x of [-0.75, 0.75]) {
    m.box(0.09, 0.62, 0.06, { at: [x, -0.77, 0.03], c: '#c99863', r: 0.02, seg: 1 })
    m.tube([[x, -0.72, 0.06], [x, -0.42, 0.5], [x, -0.17, 0.95]], 0.035, { c: '#c99863', sides: 6, n: 4 })
  }
}

// a lamp on the wall: a brass arm, and a pleated shade that glows
function sconce(m) {
  const brass = { c: '#d9a64a', flat: true, chip: 0.03, gloss: 0.75 }
  m.at([0, 0, 0], { rx: Math.PI / 2 }, () => m.cyl(0.2, 0.22, 0.06, { ...brass, at: [0, 0.03, 0], sides: 18, r: 0.02, seg: 1 }))
  m.tube([[0, 0, 0.05], [0, 0.02, 0.3], [0, 0.16, 0.52], [0, 0.34, 0.6]], 0.035, { ...brass, sides: 8, n: 10 })
  m.at([0, 0.32, 0.6], {}, () => {
    m.cyl(0.07, 0.07, 0.1, { ...brass, sides: 12, r: 0.01 })
    const pleats = 22
    const shadeAt = (r0, r1) => [[r0, 0.08], [r1, 0.58]]
    m.lathe(shadeAt(0.46, 0.26), { c: (x, y, z) => (Math.sin(Math.atan2(z, x) * pleats) > 0 ? '#fff3dd' : '#f6e1c4'), sides: pleats * 2, flat: true, chip: 0.02, glow: 0.45, two: true })
    m.lathe([[0.462, 0.08], [0.47, 0.1], [0.47, 0.06], [0.462, 0.08]], { c: '#e9a7b4', sides: 44 })
    m.lathe([[0.262, 0.58], [0.27, 0.6], [0.27, 0.56], [0.262, 0.58]], { c: '#e9a7b4', sides: 44 })
    m.ball([0.09, 0.12, 0.09], { at: [0, 0.22, 0], c: '#fff4d2', glow: 2.4, detail: 2 })
    m.light({ at: [0, 0.3, 0], r: 0.12, c: '#ffc77c', power: 1.4, rays: 120, halo: 0.6 })
  })
}

// ------------------------------------------------------------------ the bookcase

function bookcase(m) {
  const z = FRONT - DEPTH / 2
  // a grain that runs along each board, and a lighter edge in front
  const wood = (along, off, k = 1) => (x, y, zz, nx, ny, nz) => {
    const [l, a] = along === 'x' ? [x, y + zz] : [y, x + zz]
    const c = shade(mix(WOOD, '#d79f62', clamp(0.35 + 0.35 * Math.sin(l * 1.6 + off + Math.sin(l * 0.6 + a * 6 + off) * 2) + 0.12 * Math.sin(l * 4.9 + off * 3))), k)
    return nz > 0.5 ? mix(c, '#fbe0b4', 0.5) : c
  }
  const o = { r: 0.04, seg: 2, grid: 0.2, gloss: 0.35, bounce: DUST }
  shelves.forEach((y, i) => {
    const whole = i === 0 || i === shelves.length - 1
    if (whole) m.box(OUT * 2 + 0.06, BOARD, DEPTH, { ...o, at: [0, y - BOARD, z + 0.02], c: wood('x', i * 2.1 + 0.4) })
    else {
      m.box(WIDTH + 0.02, BOARD, DEPTH, { ...o, at: [0, y - BOARD, z - 0.01], c: wood('x', i * 2.1 + 0.4), hide: 'left right back' })
    }
  })
  for (const s of [-1, 1]) {
    m.box(BOARD, TOP - BOARD + 0.04, DEPTH, { ...o, at: [s * (OUT - BOARD / 2), -0.02, z], c: wood('y', 3 + s), hide: 'top bottom back' })
    // a pilaster on its front, with a groove down it
    const x = s * (OUT - BOARD / 2)
    m.box(BOARD + 0.16, TOP - 0.1, 0.1, { ...o, at: [x, 0.0, FRONT + 0.03], c: wood('y', 5 + s, 1.03) })
    m.box(0.05, TOP - 0.9, 0.02, { at: [x, 0.4, FRONT + 0.085], c: shade(WOOD, 0.72), r: 0.012, seg: 1 })
    // a capital at its top and a block at its foot
    m.box(BOARD + 0.32, 0.18, 0.22, { ...o, at: [x, TOP - 0.42, FRONT + 0.04], c: wood('x', 7 + s, 1.05) })
    m.box(BOARD + 0.3, 0.42, 0.2, { ...o, at: [x, -0.62, FRONT + 0.03], c: wood('x', 8 + s, 0.95) })
  }
  // the cornice: the top board's edge stepped out, and a dentil under it
  const top = (dw, dy, h, dz, k) => m.box(OUT * 2 + dw, h, DEPTH + dz, { ...o, at: [0, TOP + dy, z + dz / 2], c: wood('x', 11 + dw, k), hide: 'back' })
  top(0.5, -BOARD - 0.13, 0.13, 0.2, 0.97)
  top(0.3, -BOARD - 0.32, 0.19, 0.11, 0.92)
  for (let x = -OUT + 0.2; x < OUT - 0.1; x += 0.36) m.box(0.16, 0.13, 0.06, { at: [x, TOP - BOARD - 0.45, FRONT + 0.04], c: wood('x', x, 0.98), r: 0.02, seg: 1, gloss: 0.3 })
  // the plinth it stands on
  m.box(OUT * 2 + 0.36, 0.5, DEPTH + 0.14, { ...o, at: [0, -0.7, z + 0.07], c: wood('x', 13, 0.9), hide: 'back bottom' })
  m.box(OUT * 2 + 0.46, 0.1, DEPTH + 0.2, { ...o, at: [0, -0.26, z + 0.1], c: wood('x', 14, 1.02), hide: 'back' })

  // its back: boards side by side (not where a box hides them)
  const back = FRONT - DEPTH + 0.02
  m.plane(WIDTH, TOP - BOARD, { at: [0, 0, back], c: '#a5794f', bounce: DUST })
  const n = 13, w = WIDTH / n
  const ys = lines([0, TOP - BOARD], shelves.flatMap((y) => [y, y - BOARD]), { fine: 0.14, wide: 0.4, grow: 0.3 })
  const hidden = (x, y) => cells.some((c) => Math.abs(x - c.x) < c.out.w / 2 - 0.55 && y > c.y && y < c.y + c.out.h - 0.55)
  for (let i = 0; i < n; i++) {
    const x = -WIDTH / 2 + w * (i + 0.5)
    const h = w / 2 - 0.008
    m.net([-h, -h / 3, h / 3, h], ys, { at: [x, 0, back + 0.012], c: '#d8a97a', vary: 0.05, gloss: 0.15, bounce: DUST, open: (px, py) => hidden(x + px, py) })
  }
}

// a pothos in a striped pot, trailing down over the side
export function trailing(m) {
  m.at([0, 0, 0], { s: 2.4 }, () => pot(m, 0.2, 0.26, { c: '#fff7ea', rim: '#f2a0b4' }))
  const green = ['#4f9e64', '#62b276', '#3f8a57']
  // leaves on top, in a mound
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 0.1 + (i % 5) * 0.07
    m.at([Math.sin(a) * r, 0.6 + (i % 3) * 0.06, Math.cos(a) * r], { ry: a, rx: -0.3 - (i % 4) * 0.15 }, () => leaf(m, 0.32, 0.26, { c: green[i % 3], bend: 0.9 }))
  }
  // vines over the front and down the side of the shelf
  const vines = [
    [[-0.2, 0.6, 0.3], [-0.6, 0.45, 0.9], [-0.9, -0.2, 1.45], [-0.95, -1.4, 1.5], [-1.05, -2.6, 1.55]],
    [[0.1, 0.6, 0.35], [0.4, 0.3, 1.2], [0.5, -0.5, 1.48], [0.62, -1.3, 1.5]],
    [[-0.35, 0.55, 0.0], [-1.0, 0.35, 0.3], [-1.35, -0.3, 0.6], [-1.45, -1.6, 0.8], [-1.45, -3.4, 0.9]],
  ]
  vines.forEach((pts, j) => {
    m.part('vine-' + j, pts[0], {}, () => {
      const rel = pts.map((p) => p.map((v, k) => v - pts[0][k]))
      m.tube(rel, 0.018, { c: '#5f9f5c', sides: 5, n: rel.length * 5 })
      for (let t = 0.12, k = 0; t < 1; t += 0.085, k++) {
        const p = curvePoint(rel, t)
        m.at(p, { ry: (k % 2 ? 1 : -1) * 1.3 + j, rx: 0.4 }, () => leaf(m, 0.22, 0.19, { c: green[(k + j) % 3], bend: 1.1 }))
      }
    })
  })
}
// (a point along a line through some points, 0 to 1)
function curvePoint(pts, t) {
  const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i
  return pts[i].map((v, j) => lerp(v, pts[i + 1][j], k))
}

// books standing between a pair of bookends
function shelfBooks(m) {
  const list = [
    { c: '#e66f8c', h: 1.0 }, { c: '#f2c45a', h: 0.86 }, { c: '#5f78c9', h: 0.96, w: 0.2 }, { c: '#7cc4a4', h: 0.9 }, { c: '#f39c6b', h: 0.8, w: 0.16 },
    { c: '#9a83d6', h: 0.94 }, { c: '#fff0d6', h: 0.86, band: '#e66f8c' }, { c: '#4d9fb8', h: 0.98, lean: -0.22 },
  ].map((b) => ({ w: 0.15 + (b.h * 7) % 0.05, ...b }))
  m.box(0.08, 0.7, 0.62, { at: [-0.05, 0, 0], c: '#f2a0b4', r: 0.03, seg: 2, gloss: 0.4 })
  m.box(0.5, 0.06, 0.62, { at: [0.18, 0, 0], c: '#f2a0b4', r: 0.02, seg: 1, gloss: 0.4 })
  const x = books(m, list, { h: 1.05, d: 0.62, part: 'book-' })
  m.at([x + 0.14, 0, 0], { s: [-1, 1, 1] }, () => {})
  m.box(0.08, 0.7, 0.62, { at: [x + 0.22, 0, 0], c: '#f2a0b4', r: 0.03, seg: 2, gloss: 0.4 })
}

// ---------------------------------------------------------------- loose things

// markers and highlighters, in a jar
export function jar(m) {
  m.lathe([[0, 0], [0.27, 0], [0.295, 0.03], [0.312, 0.64], [0.328, 0.655], [0.33, 0.735], [0.318, 0.75], [0.29, 0.75], [0.285, 0.1], [0, 0.1]], { c: '#fffaf2', sides: 16, flat: true, chip: 0.02, gloss: 0.45 })
  m.lathe([[0.3085, 0.44], [0.314, 0.56]], { c: '#8b97e8', sides: 16, flat: true, gloss: 0.4 })
  const marker = (c, long) => {
    m.cyl(0.058, 0.058, long, { c, sides: 10, r: 0.01, seg: 1, flat: true, chip: 0.03, gloss: 0.4 })
    m.cyl(0.0605, 0.0605, 0.1, { at: [0, long * 0.44, 0], c: '#fffdf8', sides: 10, r: 0, flat: true })
    m.cyl(0.07, 0.064, 0.33, { at: [0, long - 0.04, 0], c: shade(c, 0.86), sides: 10, r: 0.016, seg: 1, flat: true, chip: 0.03, gloss: 0.5 })
    m.box(0.026, 0.2, 0.02, { at: [0, long + 0.06, 0.075], c: shade(c, 0.74), r: 0.006, seg: 1 })
  }
  ;[['#2f4096', 0.8, 0.2], ['#ff74ab', 0.78, 1.45], ['#8b97e8', 0.82, 2.75], ['#e6f24e', 0.7, 4.0], ['#4cc07a', 0.74, 5.3]].forEach(([c, long, a], i) =>
    m.part('marker-' + i, [Math.sin(a) * 0.12, 0.1, Math.cos(a) * 0.12], { ry: a }, () => m.at([0, 0, 0], { rx: 0.16 }, () => marker(c, long))),
  )
}

// masking tape, what the labels are made of
export function roll(m) {
  const [R, r, w] = [0.34, 0.185, 0.17]
  m.at([0, R, 0], { rx: Math.PI / 2 }, () => {
    const o = { sides: 28, flat: true, chip: 0.015 }
    m.lathe([[0.155, -w], [r, -w], [r, w], [0.155, w], [0.155, -w]], { ...o, c: '#c08a55' })
    const rings = [r, 0.235, 0.25, 0.3, 0.312, R]
    for (let i = 0; i + 1 < rings.length; i++) {
      const c = i % 2 ? shade(TAPE, 0.9) : TAPE
      m.lathe([[rings[i], -w], [rings[i + 1], -w]], { ...o, c })
      m.lathe([[rings[i + 1], w], [rings[i], w]], { ...o, c })
    }
    m.lathe([[R, -w], [R, w]], { ...o, c: TAPE })
  })
  // its end, come loose
  m.skin(6, 1, (u, v) => [0.02 + u * 0.36, 0.012 + 0.05 * Math.sin(u * 2.6), w - v * w * 2], { c: TAPE, flat: true, two: true, thick: 0.008 })
}

// The box the shelf came in. Pieni moved in at once.
export function parcel(m) {
  const [w, h, d] = [2.12, 0.82, 1.36]
  carton(m, {
    w, h, d, t: 0.035, c: '#dcae7c', px: 190, long: 0.56,
    flaps: { left: 122, right: 114, back: 12 },
    draw: (g, a, b) => {
      // tape
      g.fillStyle = '#e9c897'
      g.fillRect(a * 0.46, 0, a * 0.08, b)
      // the label
      const [x, y, lw, lh] = [a * 0.05, b * 0.2, a * 0.37, b * 0.68]
      g.save()
      g.translate(x, y)
      g.rotate(-0.02)
      g.fillStyle = '#fffdf6'
      g.beginPath()
      g.roundRect(0, 0, lw, lh, 5)
      g.fill()
      g.textBaseline = 'middle'
      g.fillStyle = INK
      // as big as fits
      const line = (text, size, most, tx, ty) => {
        g.font = `600 ${size}px ${HAND}`
        const long = g.measureText(text).width
        if (long > most) g.font = `600 ${(size * most) / long}px ${HAND}`
        g.fillText(text, tx, ty)
        return Math.min(long, most)
      }
      const end = line('to: you', lh * 0.32, lw * 0.6, lw * 0.07, lh * 0.2)
      line('from: ' + site.name.toLowerCase(), lh * 0.24, lw * 0.86, lw * 0.07, lh * 0.5)
      g.fillStyle = '#ef6f8f'
      const p = new Path2D()
      heart(lh * 0.26).forEach(([hx, hy], i) => p[i ? 'lineTo' : 'moveTo'](lw * 0.07 + end + lh * 0.24 + hx, lh * 0.18 - hy))
      g.fill(p)
      g.fillStyle = '#23232e'
      for (let k = 0, at = lw * 0.07; at < lw * 0.9; k++) {
        const t = 1 + ((k * 7) % 4)
        g.fillRect(at, lh * 0.67, t, lh * 0.24)
        at += t + 1.5 + ((k * 5) % 3)
      }
      g.restore()
      // the stamp
      g.save()
      g.translate(a * 0.765, b * 0.56)
      g.rotate(-0.07)
      g.strokeStyle = g.fillStyle = '#d2463f'
      g.lineWidth = 3
      g.beginPath()
      g.roundRect(-a * 0.17, -b * 0.23, a * 0.34, b * 0.46, 6)
      g.stroke()
      g.textAlign = 'center'
      line('FRAGILE', b * 0.25, a * 0.3, 0, -b * 0.07)
      line('handmade', b * 0.15, a * 0.3, 0, b * 0.125)
      g.textAlign = 'left'
      g.restore()
    },
  })
}

// ------------------------------------------------------------------ what moves
//
// Pieni has a life of her own up there. She sits in her box till a butterfly
// goes by; then she is out after it, down the gaps in the middle of the shelf,
// board by board, and after it round the floor, pouncing. When it has gone she
// trots round to the right side of the bookcase and scratches it, up on her back
// legs, then climbs back up and gets back in her box. The ginger one watches.
export function play(built) {
  const { parts, group } = built
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const rand = Math.random
  const clock = () => performance.now() / 1000
  let now = clock(), last = now
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0)
  const smooth01 = (k) => (k = clamp(k), k * k * (3 - 2 * k))
  const { night } = built // how far into the evening it is

  // ---- Pieni: one soft body on a skeleton (pieni.js), her drawn head on its
  // head bone. Where she stands and which way she faces > her hips (she rears
  // up from them) > her back half > her front half (which bends against it), and
  // on those her legs, head and tail
  const { root, bone: mesh, material: fur } = pieniBody(RIG, PIENI, '#fffaf3')
  root.scale.setScalar(CAT)
  group.add(root)
  const pivot = mesh.pivot
  const headPart = parts['pc-head']
  mesh.head.add(headPart)
  headPart.position.set(0, 0, 0)
  headPart.quaternion.identity()
  headPart.scale.set(1, 1, 1)
  headPart.material = fur

  // a soft shadow under her
  const dotArt = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const dg = dotArt.getContext('2d'), grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(60, 35, 20, 0.5)')
  grad.addColorStop(1, 'rgba(60, 35, 20, 0)')
  dg.fillStyle = grad
  dg.fillRect(0, 0, 64, 64)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dotArt), transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  group.add(shadow)

  // ---- her pose, as numbers, so that one can melt into the next.
  //   pitch  her whole body tipped up (−) or down (+), about the hips
  //   flex   her back: + arched (front half down), − stretched out
  //   roll   her hips from side to side (a wiggle)
  //   legs   two angles each: from the shoulder or hip (+ is back), then at the
  //          elbow or hock (+ folds the paw back)
  //   t0…t4  her tail, bit by bit, curling up (+); ts swings it to the side
  const LEGS = ['flA', 'flB', 'frA', 'frB', 'blA', 'blB', 'brA', 'brB']
  const KEYS = ['x', 'y', 'z', 'yaw', 'pitch', 'lift', 'flex', 'roll', ...LEGS, 'hy', 'hp', 'hr', 't0', 't1', 't2', 't3', 't4', 'ts', 'tw', 'plant']
  const TAIL = {
    up: [1.15, 0.25, 0.05, -0.45, -0.65], // walking about, pleased
    out: [0.3, 0.05, 0, 0.05, 0.12], // running
    low: [-0.25, -0.05, 0.1, 0.2, 0.3], // creeping up on something
    sit: [-0.95, -0.25, 0, 0.05, 0.05], // round her feet
    hook: [0.7, 0.35, 0.2, -0.2, -0.5],
  }
  const tail = (name, ts = 0, tw = 0.2) => ({ t0: TAIL[name][0], t1: TAIL[name][1], t2: TAIL[name][2], t3: TAIL[name][3], t4: TAIL[name][4], ts, tw })
  const STAND = { pitch: 0, lift: 0, flex: 0, roll: 0, flA: 0.05, flB: -0.05, frA: 0.05, frB: -0.05, blA: -0.22, blB: 0.42, brA: -0.22, brB: 0.42, hy: 0, hp: 0, hr: 0, ...tail('up') }
  const pose = {} // as she is
  let ground = TOP, inBox = true, phase = 'box'
  let petted = -9, called = false // when she was last petted, and whether that got her going
  let tailYaw = 0, tailV = 0 // (her tail lags behind when she turns)
  // what is shown follows the pose on springs, so nothing ever snaps: which way
  // she faces, and her head
  const sm = { yaw: null, yv: 0, hy: 0, hyv: 0, hp: 0, hpv: 0 }
  const spring = (key, vel, to, k, dt) => {
    sm[vel] += ((to - sm[key]) * k - sm[vel] * 2 * Math.sqrt(k)) * dt
    sm[key] += sm[vel] * dt
  }
  // how far a leg's paw is off the ground (for its two angles), and the lowest
  const drop = (a, b, lower) => RIG.upper * (1 - Math.cos(a)) + lower * (1 - Math.cos(a + b))
  function show(p, dt) {
    if (sm.yaw === null) (sm.yaw = p.yaw), (sm.hy = p.hy), (sm.hp = p.hp)
    spring('yaw', 'yv', near(p.yaw, sm.yaw), 70, dt)
    spring('hy', 'hyv', p.hy, 110, dt)
    spring('hp', 'hpv', p.hp, 110, dt)
    root.position.set(p.x, p.y, p.z)
    root.rotation.y = sm.yaw
    const low = Math.min(drop(p.flA, p.flB, 0.34), drop(p.frA, p.frB, 0.34), drop(p.blA, p.blB, 0.38) - 0.016, drop(p.brA, p.brB, 0.38) - 0.016)
    pivot.position.y = RIG.hip[1] + p.lift - (p.plant || 0) * low
    pivot.rotation.set(p.pitch, 0, p.roll)
    fur.uniforms.uLevel.value = ((built.on.x * 0.6 + built.on.y * 0.4) / 0.83) * (1 - 0.48 * night.value)
    mesh.chest.rotation.x = p.flex
    mesh.hips.rotation.x = -p.flex * 0.35
    for (const k of ['fl', 'fr', 'bl', 'br']) {
      mesh[k].rotation.x = p[k + 'A']
      mesh[k + '2'].rotation.x = p[k + 'B']
    }
    // (being petted: her head rolls into it)
    const glad = clamp(1 - (now - petted) / 1.8) * smooth01((now - petted) * 6)
    mesh.head.rotation.set(sm.hp - 0.16 * glad, sm.hy, p.hr + 0.24 * glad * Math.sin((now - petted) * 7), 'YXZ')
    // the tail: its curl, a wave running down it, and a lag when she turns
    tailV += ((sm.yaw - tailYaw) * 40 - tailV * 9) * dt
    tailYaw += tailV * dt
    const lag = clamp(sm.yaw - tailYaw, -0.8, 0.8)
    for (let i = 0; i < 5; i++) {
      const t = mesh['t' + i]
      t.rotation.order = 'YXZ'
      t.rotation.x = p['t' + i] + 0.06 * Math.sin(now * 2.1 - i * 0.8)
      t.rotation.y = (i === 0 ? p.ts : 0) + p.tw * Math.sin(now * 2.6 - i * 0.75) * (0.4 + i * 0.25) + lag * (0.5 + i * 0.1)
    }
    // breathing
    mesh.chest.scale.setScalar(1 + 0.012 * Math.sin(now * 3.2))
    const up = Math.max(0, p.y - ground)
    shadow.visible = !inBox
    shadow.position.set(p.x, ground + 0.012, p.z)
    const k = 1 - Math.min(0.5, up * 0.15)
    shadow.scale.set(1.9 * k, 1.3 * k, 1)
    shadow.material.opacity = 1 / (1 + up * 0.8)
  }

  // what she is doing: a function of how long she has been at it (seconds, and 0 to 1)
  let act = null
  const doing = (seconds, fn, melt = 0.3, until = null) => new Promise((done) => (act = { from: { ...pose }, vel: { ...poseV }, start: handoff ?? now, seconds, fn, done, melt, until }))
  let handoff = null // (when the last move ended, exactly: the next starts then, not a frame late)
  const poseV = {} // how fast each number of her pose was changing (so a new move carries on from it)
  const waits = []
  const wait = (seconds) => new Promise((done) => waits.push({ at: now + seconds, done }))
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
  const near = (yaw, to) => {
    while (yaw - to > Math.PI) yaw -= Math.PI * 2
    while (to - yaw > Math.PI) yaw += Math.PI * 2
    return yaw
  }
  const here = () => ({ x: pose.x, y: pose.y, z: pose.z })
  // a leg through one step: `p` how far round (0 to 1), `reach` how far it
  // swings, `lift` how much it folds as it comes forward, `down` how much of the
  // step its paw is on the ground
  const step = (p, reach, lift, down = 0.6) => {
    p = ((p % 1) + 1) % 1
    if (p < down) return [lerp(-reach, reach, p / down), 0.05]
    const k = (p - down) / (1 - down)
    return [lerp(reach, -reach, smooth01(k)), lift * Math.sin(k * Math.PI)]
  }
  // the two numbers that turn her head to look at p (in the shelf's own terms)
  const headAt = new THREE.Vector3()
  function gaze(p, tilt = pose.pitch + pose.flex) {
    mesh.head.getWorldPosition(headAt)
    group.worldToLocal(headAt)
    const d = v.set(p.x - headAt.x, p.y - headAt.y, p.z - headAt.z).applyAxisAngle(UP, -pose.yaw)
    let a = Math.atan2(d.x, d.z)
    // (behind her: keep looking over the shoulder she was, not swap to the other)
    if (Math.abs(a) > 1.7 && Math.abs(pose.hy) > 0.3 && Math.sign(a) !== Math.sign(pose.hy)) a = Math.sign(pose.hy) * Math.PI
    return { hy: clamp(a, -1.2, 1.2), hp: clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)) - tilt, -1.0, 1.0) }
  }

  // ---- what she can do
  const BOX = { x: PARCEL.x + 0.05, y: TOP + 0.03, z: PARCEL.z - 0.3 }
  const SIT = { pitch: -0.62, lift: -0.3, flex: 0.1, roll: 0, flA: 0.62, flB: 0, frA: 0.62, frB: 0, blA: -1.25, blB: 2.3, brA: -1.25, brB: 2.3, hr: 0 }
  // in her box, paws over its front edge, looking about
  const inTheBox = (look = () => [0, 0]) => (t) => {
    const [hy, hp] = look(t)
    return { ...BOX, yaw: 0, ...SIT, pitch: -0.42, lift: -0.52, flex: 0.32, flA: 0.15, flB: 0.6, frA: 0.15, frB: 0.6, hy, hp: 0.62 + hp, hr: 0.12 * Math.sin(t * 0.6), ...tail('hook', 0.3, 0.35) }
  }
  // sitting up, its tail round its feet
  const sitting = (where, yaw, look = () => [0, 0]) => (t) => {
    const [hy, hp] = look(t)
    return { ...where, yaw, ...SIT, hy, hp: 0.55 + hp, hr: 0.1 * Math.sin(t * 0.8), ...tail('sit', 0.9, 0.12) }
  }
  // walking, or running, from where she is to b
  async function go(b, { speed = 1.5, run = false, look = null } = {}) {
    const a = here()
    const long = Math.hypot(b.x - a.x, b.z - a.z)
    if (long < 0.02) return
    const yaw = facing(a, b)
    ground = a.y
    // a big change of direction: round on the spot first
    const by = Math.abs(near(yaw, pose.yaw) - pose.yaw)
    if (by > 0.75) await turn(yaw, (run ? 0.18 : 0.28) + by * 0.16)
    const time = long / speed + (run ? 0.35 : 0.35)
    await doing(time, (t, k) => {
      const e = run ? smooth01(k) * 0.45 + k * 0.55 : smooth01(k * 1.1 - 0.05) * 0.5 + k * 0.5 // (eases in and out)
      const gone = e * long
      if (run) {
        // a gallop: front paws together, then back, the back stretching and bunching
        const c = gone / 2.45
        const [flA, flB] = step(c, 0.6, 1.3, 0.4), [frA, frB] = step(c + 0.1, 0.6, 1.3, 0.4)
        const [blA, blB] = step(c + 0.5, 0.62, 1.1, 0.4), [brA, brB] = step(c + 0.6, 0.62, 1.1, 0.4)
        const w = c * Math.PI * 2
        return {
          x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), yaw, ...STAND,
          flA, flB, frA, frB, blA: blA - 0.2, blB: blB + 0.3, brA: brA - 0.2, brB: brB + 0.3,
          flex: 0.22 * Math.sin(w), pitch: 0.08 * Math.sin(w + 1.4), lift: 0.06 + 0.07 * Math.sin(w - 0.5),
          hp: -0.1 - 0.1 * Math.sin(w + 1.4), ...(look ? gaze(look()) : {}), ...tail('out', 0, 0.25), plant: 1,
        }
      }
      // a walk: one paw after another, left back, left front, right back, right front
      const c = gone / 1.05
      const [blA, blB] = step(c, 0.38, 0.9), [flA, flB] = step(c + 0.25, 0.4, 1.1), [brA, brB] = step(c + 0.5, 0.38, 0.9), [frA, frB] = step(c + 0.75, 0.4, 1.1)
      const w = c * Math.PI * 4
      return {
        x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), yaw, ...STAND,
        flA, flB, frA, frB, blA: blA - 0.22, blB: blB + 0.42, brA: brA - 0.22, brB: brB + 0.42,
        lift: 0.025 * Math.sin(w), roll: 0.05 * Math.sin(c * Math.PI * 2), flex: 0.03 * Math.sin(w),
        hp: 0.08 - 0.03 * Math.sin(w), hy: 0.1 * Math.sin(c * Math.PI), ...(look ? gaze(look()) : {}), ...tail('up', 0, 0.3), plant: 1,
      }
    }, 0.25)
  }
  const path = async (pts, o) => {
    for (const p of pts) await go(p, o)
  }
  // a jump from a to b: down on her haunches, a spring, stretched out in the
  // air, front paws down first, and a give as she lands
  async function hop(a, b, { time = 0.55, high = 0.5, out = 0, yaw = null, look = null, ready = 0.24 } = {}) {
    a = here() // (from where she really is: a landing may have carried her on a little)
    const dir = yaw ?? (Math.hypot(b.x - a.x, b.z - a.z + out) > 0.2 ? Math.atan2(b.x - a.x, b.z - a.z + out * 1.6) : pose.yaw)
    const down = b.y < a.y - 0.5
    const by = Math.abs(near(dir, pose.yaw) - pose.yaw)
    if (by > 0.75) await turn(dir, 0.25 + by * 0.15)
    const crouch = { ...STAND, lift: -0.24, flex: 0.18, pitch: down ? 0.18 : -0.12, ...feet(-0.24, down ? 0.18 : -0.12, 0.18), ...tail('low', 0, 0.1) }
    // (a long ready is a cat sizing up a big jump: eyes on where she'll land, a wiggle, then go)
    const sizing = ready > 0.3 ? () => gaze({ x: b.x, y: b.y + 0.4, z: b.z }) : () => ({ hp: down ? 0.35 : -0.25 })
    await doing(ready, (t, k) => ({ ...a, yaw: dir, ...crouch, roll: 0.07 * Math.sin(t * 30) * smooth01(Math.min(1, (ready - k * ready) * 4)) * (ready > 0.3 ? Math.min(1, k * 2.5) : 1), ...sizing() }))
    // the push: her back legs straighten and she is already moving as she leaves the ground,
    // as fast as the jump itself starts (so there's no jolt between the two)
    const PUSH = 0.2
    const D = Math.hypot(b.x - a.x, b.z - a.z), ux = D > 0.01 ? (b.x - a.x) / D : 0, uz = D > 0.01 ? (b.z - a.z) / D : 0
    const d = (D * PUSH) / (2 * time + PUSH)
    const v0 = (b.y - a.y + 4 * high) / time // how fast she is going up as she leaves
    const rise = clamp((v0 * PUSH) / 2, 0.05, 0.5)
    const p1 = { x: a.x + ux * d, y: a.y + rise, z: a.z + uz * d }
    const lift0 = crouch.lift
    const air = down ? { pitch: -0.15, flA: -1.25, flB: 0.3, frA: -1.15, frB: 0.35, blA: 1.0, blB: 0.15, brA: 1.05, brB: 0.15 } : { pitch: -0.7, flA: -1.25, flB: 0.3, frA: -1.15, frB: 0.35, blA: 1.0, blB: 0.15, brA: 1.05, brB: 0.15 }
    await doing(PUSH, (t, kk) => {
      const e = kk * kk, k = smooth01(kk)
      return { x: lerp(a.x, p1.x, e), y: lerp(a.y, p1.y, e), z: lerp(a.z, p1.z, e), yaw: dir, ...crouch, lift: lerp(lift0, 0.05, k), flex: lerp(0.18, -0.3, k),
        pitch: lerp(crouch.pitch, air.pitch, k), flA: lerp(crouch.flA, air.flA, k), flB: lerp(crouch.flB, air.flB, k), frA: lerp(crouch.frA, air.frA, k), frB: lerp(crouch.frB, air.frB, k),
        blA: lerp(crouch.blA, air.blA, k), blB: lerp(crouch.blB, air.blB, k), brA: lerp(crouch.brA, air.brA, k), brB: lerp(crouch.brB, air.brB, k), ...sizing(), ...tail('out', 0, 0.05) }
    }, 0.05)
    const hi = high
    await doing(time, (t, k) => {
      ground = k < 0.5 ? a.y : b.y
      // stretched out going up; front paws reaching down coming down
      const s = smooth01(k)
      return {
        x: lerp(p1.x, b.x, k), y: lerp(p1.y, b.y, k) + hi * 4 * k * (1 - k), z: lerp(p1.z, b.z, k) + out * Math.sin(k * Math.PI), yaw: dir, ...STAND,
        pitch: lerp(air.pitch, down ? 0.6 : 0.35, s), lift: 0.05, flex: lerp(-0.3, 0.05, s),
        flA: lerp(air.flA, -0.55, s), flB: lerp(air.flB, -0.15, s), frA: lerp(air.frA, -0.5, s), frB: lerp(air.frB, -0.1, s),
        blA: lerp(air.blA, -0.4, s), blB: lerp(air.blB, 0.9, s), brA: lerp(air.brA, -0.45, s), brB: lerp(air.brB, 0.95, s),
        hp: down ? lerp(0.1, -0.4, s) : lerp(0.3, 0, s), ...(look ? gaze(look()) : {}), ...tail('out', 0, 0.05),
      }
    }, 0.04)
    ground = b.y
    // the landing: she comes down as fast as she was falling and her legs take it, like a
    // spring (the harder she lands, the deeper); she slides on a touch the way she was going
    const vy = (b.y - p1.y - 4 * hi) / time / CAT, vx = (b.x - p1.x) / time, vz = (b.z - p1.z + (out ? -out * Math.PI : 0)) / time
    const w = Math.max(9, -vy / (0.4 * Math.E)), wx = Math.max(7, Math.hypot(vx, vz) / 0.3)
    const lift1 = pose.lift, pitch1 = pose.pitch
    await doing(0.6, (t, k) => {
      const sink = Math.min(0, vy) * t * Math.exp(-w * t) // (0 at first, falling at her speed, then back up)
      const give = clamp(-sink / 0.4)
      const on = (1 - Math.exp(-wx * t)) / wx
      const e = smooth01(t / 0.16)
      const lift = lerp(lift1, 0, e) + sink, flex = 0.22 * give, pitch = lerp(pitch1, (down ? 0.22 : 0.1) * give, e)
      // legs bent just enough that her paws stay on what she landed on
      return { x: b.x + vx * on, y: b.y, z: b.z + vz * on, yaw: dir, ...STAND, lift, flex, pitch, ...feet(lift, pitch, flex), hp: -0.25 * give, ...tail('out', 0, 0.2) }
    }, 0.1)
  }
  // the two angles that put a paw straight below its shoulder or hip, `h` below it
  // (the top bone swings forward, the lower one back)
  function legTo(h, U, L) {
    h = clamp(h, Math.abs(U - L) + 0.02, U + L - 0.0001)
    const a = Math.acos(clamp((U * U + h * h - L * L) / (2 * U * h), -1, 1))
    const b = Math.asin(clamp((U * Math.sin(a)) / L, -1, 1))
    return [-a, a + b]
  }
  // all four legs bent so her paws are flat on the ground under her, for how low
  // her body is (lift), how it's tipped (pitch) and how her back bends (flex)
  const rot = (y, z, t) => [y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)]
  function feet(lift, pitch, flex) {
    const H = RIG.hip[1] + lift, mid = [RIG.mid[1] - RIG.hip[1], RIG.mid[2] - RIG.hip[2]]
    const sh = rot(RIG.front[1] - RIG.mid[1], RIG.front[2] - RIG.mid[2], 0.65 * flex), hp = rot(RIG.back[1] - RIG.mid[1], RIG.back[2] - RIG.mid[2], -0.35 * flex)
    const hf = H + rot(mid[0] + sh[0], mid[1] + sh[1], pitch)[0], hb = H + rot(mid[0] + hp[0], mid[1] + hp[1], pitch)[0]
    const [fA, fB] = legTo(hf, 0.34, 0.34), [bA, bB] = legTo(hb + 0.016, 0.34, 0.38)
    const tf = pitch + 0.65 * flex, tb = pitch - 0.35 * flex
    return { flA: fA - tf, flB: fB, frA: fA - tf, frB: fB, blA: bA - tb, blB: bB, brA: bA - tb, brB: bB }
  }
  // turning on the spot, paw by paw
  const turn = (yaw, time = 0.45) => {
    yaw = near(yaw, pose.yaw)
    const from = pose.yaw
    return doing(time, (t, k) => {
      const c = k * 1.5
      const [flA, flB] = step(c, 0.2, 0.8), [brA, brB] = step(c + 0.5, 0.2, 0.7), [frA, frB] = step(c + 0.5, 0.2, 0.8), [blA, blB] = step(c, 0.2, 0.7)
      return { ...here(), ...STAND, yaw: lerp(from, yaw, smooth01(k)), flA, flB, frA, frB, blA: blA - 0.22, blB: blB + 0.42, brA: brA - 0.22, brB: brB + 0.42, flex: 0.15 * Math.sin(k * Math.PI), ...tail('up', 0, 0.3) }
    })
  }
  // up on her back legs against the right side of the bookcase, scratching
  const SCRATCH = { x: OUT + 0.6 * CAT, y: FLOOR_Y, z: -1.25 }
  let scratching = false
  const scratch = (time) => {
    scratching = true
    return doing(time, (t) => {
      const w = t * 9
      // each front paw reaches up, digs in, and pulls down, in turn
      const paw = (ph) => {
        const s = Math.sin(w + ph)
        return [-0.42 - 0.38 * s, 0.15 + 0.45 * Math.max(0, -Math.cos(w + ph))]
      }
      const [flA, flB] = paw(0), [frA, frB] = paw(Math.PI)
      return {
        ...SCRATCH, yaw: -Math.PI / 2, ...STAND, pitch: -1.22 + 0.04 * Math.sin(w * 2), lift: 0.02, flex: -0.12 + 0.05 * Math.sin(w), roll: 0.05 * Math.sin(w),
        flA, flB, frA, frB, blA: 1.0, blB: -0.05, brA: 1.0, brB: -0.05,
        hp: 0.95 + 0.06 * Math.sin(w * 2), hr: 0.15 * Math.sin(t * 1.7), hy: 0.1 * Math.sin(w * 0.5), ...tail('low', 0.3, 0.6),
      }
    }, 0.35).then(() => (scratching = false))
  }

  // ---- the butterfly
  const fly = butterfly()
  group.add(fly.mesh)

  // ---- the whole loop, for ever
  // her way about: along the back of the top, and the cat steps on the wall
  const ON_STEP = WALLSTEPS.map(([x, y]) => ({ x, y: y + 0.04, z: WALL + 0.64 }))
  const TOP_BACK = { x: 2.45, y: TOP, z: -2.6 } // behind the books, by her box
  const TOP_LEFT = { x: -6.25, y: TOP, z: -2.6 } // the left end of the top
  const FLOOR_LEFT = { x: -9.3, y: FLOOR_Y, z: -0.8 } // under the last step
  Object.assign(pose, inTheBox()(0))
  show(pose, 0.016)
  const idle = (t) => [0.45 * Math.sin(t * 0.7) + 0.2 * Math.sin(t * 1.9), 0.12 * Math.sin(t * 0.43)]
  // (a ball of yarn on the move is worth a look)
  const watching = (t) => {
    if (!yarn.lively) return idle(t)
    const g = gaze(yarn.at)
    return [g.hy, g.hp - 0.5]
  }
  async function life() {
    await doing(8 + rand() * 2, inTheBox(watching), 0.3, () => called && now - petted > 1.6)
    for (;;) {
      called = false
      // a butterfly comes in from the right, goes past her, and settles on the rug
      phase = 'sees a butterfly'
      fly.visit()
      await doing(0.1, inTheBox(idle))
      await doing(30, inTheBox(() => { const g = gaze(fly.at); return [g.hy, g.hp - 0.5] }), 0.3, () => fly.resting)
      await doing(1.4, inTheBox(() => { const g = gaze(fly.at); return [g.hy, g.hp - 0.5] }))
      // out of the box, along the back of the top, and down the wall in two jumps
      phase = 'down'
      inBox = false
      await hop(BOX, TOP_BACK, { high: 0.8, time: 0.6, look: () => fly.at })
      await go(TOP_LEFT, { speed: 2.6, look: () => fly.at })
      let from = TOP_LEFT
      for (const p of [...ON_STEP, FLOOR_LEFT]) {
        await hop(from, p, { high: 1.0, time: 0.68, ready: 0.75 })
        from = p
      }
      // creeping up on it, low; then the wiggle, and the pounce
      phase = 'chase'
      for (let n = 0; n < 3; n++) {
        if (!fly.resting) { const h = here(), y = pose.yaw; await doing(30, () => ({ ...h, yaw: y, ...STAND, ...gaze(fly.at), ...tail('low', 0, 0.5) }), 0.35, () => fly.resting) }
        const b = { x: fly.at.x, y: FLOOR_Y, z: fly.at.z }
        const stop = { x: b.x - Math.sign(b.x - pose.x || 1) * 1.7, y: FLOOR_Y, z: b.z + 0.15 }
        if (Math.hypot(stop.x - pose.x, stop.z - pose.z) > 3) await go({ x: lerp(pose.x, stop.x, 0.6), y: FLOOR_Y, z: lerp(pose.z, stop.z, 0.6) }, { speed: 4.4, run: true, look: () => fly.at })
        await go(stop, { speed: 0.9, look: () => fly.at })
        const yaw = facing(pose, b)
        await doing(0.9, (t, k) => ({ ...stop, yaw, ...STAND, lift: -0.3, pitch: 0.16, flex: 0.1, ...feet(-0.3, 0.16, 0.1), roll: 0.12 * Math.sin(t * 28) * smooth01(k * 2), ...gaze(fly.at), ...tail('low', 0, 0.9) }))
        // it is off the moment she goes, and it picks its own next spot
        if (n < 2) fly.flee(b)
        else fly.leave()
        await hop(pose, b, { high: 0.7, time: 0.45, look: () => fly.at })
      }
      // gone, up and away: she sits and watches it go
      phase = 'watch'
      await doing(2.4, sitting(here(), pose.yaw, () => { const g = gaze(fly.at, -0.62); return [g.hy, g.hp - 0.55] }), 0.5)
      // round to the right side of the bookcase, for a scratch
      await path([{ x: OUT + 1.6, y: FLOOR_Y, z: 0.5 }, { x: SCRATCH.x + 0.4, y: FLOOR_Y, z: SCRATCH.z }], { speed: 1.9 })
      await turn(-Math.PI / 2)
      phase = 'scratch'
      await scratch(3.4)
      await doing(0.7, (t) => ({ ...SCRATCH, x: SCRATCH.x + 0.7, yaw: -Math.PI / 2, ...STAND, flex: -0.25, pitch: -0.1, flA: -0.6, frA: -0.6, blA: 0.4, brA: 0.4, hp: -0.35, ...tail('up', 0, 0.3) })) // (a stretch)
      // across the floor, up the wall in two big jumps, along the top, and into her box
      phase = 'up'
      await path([{ x: OUT + 1.6, y: FLOOR_Y, z: 0.8 }, { x: -7.6, y: FLOOR_Y, z: 0.8 }, FLOOR_LEFT], { speed: 2.3 })
      from = FLOOR_LEFT
      for (const p of [...[...ON_STEP].reverse(), TOP_LEFT]) {
        await hop(from, p, { high: Math.max(1.2, (p.y - from.y) / 4 + 0.45), time: 0.62, ready: 1.0 })
        from = p
      }
      await go(TOP_BACK, { speed: 2.2 })
      await hop(TOP_BACK, BOX, { high: 1.0, time: 0.6 })
      inBox = true
      phase = 'box'
      called = false
      await doing(4 + rand() * 4, inTheBox(watching), 0.3, () => called && now - petted > 1.6)
    }
  }

  // ---- wood shavings when she scratches
  const bitsArt = Object.assign(document.createElement('canvas'), { width: 16, height: 16 })
  const bg = bitsArt.getContext('2d')
  bg.fillStyle = '#e8c08a'
  bg.fillRect(2, 5, 12, 6)
  const bitsMap = new THREE.CanvasTexture(bitsArt)
  const flakes = Array.from({ length: 30 }, () => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bitsMap, transparent: true, depthWrite: false }))
    sp.visible = false
    group.add(sp)
    return { sp, p: new THREE.Vector3(), v: new THREE.Vector3(), born: -9, spin: 0 }
  })
  let nextFlake = 0, flakeI = 0
  const paw = new THREE.Vector3()

  // ---- Tigger (the ginger one) watches wherever you point, eyes first, then its head
  const gHead = parts['ginger-head'], gHeadQ = gHead.quaternion.clone(), gTail = parts['ginger-tail'], gTailQ = gTail.quaternion.clone()
  const gLook = { yaw: 0, pitch: 0, vy: 0, vp: 0 }
  const gq = new THREE.Quaternion()
  // its pupils: dark lenses over each eye that slide about (its head was made without them)
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#140e0d' })
  const pupilGeo = new THREE.SphereGeometry(1, 20, 12)
  const pupils = [1, -1].map((side) => {
    const eye = new THREE.Group()
    eye.position.set(side * EYES.at[0], 0.14 + EYES.at[1], 0.1 + EYES.at[2])
    eye.rotation.set(EYES.rx, side * EYES.ry, 0, 'YXZ')
    const p = new THREE.Mesh(pupilGeo, pupilMat)
    p.scale.set(0.085, 0.095, 0.012)
    p.position.z = 0.034
    eye.add(p)
    gHead.add(eye)
    return p
  })
  // where you point: a spot on the line from the camera through the pointer, about level with the cats
  let pointer = new THREE.Vector2(0, 0.1)
  addEventListener('pointermove', (e) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1))
  const ray = new THREE.Raycaster(), target = new THREE.Vector3(), headW = new THREE.Vector3()
  const eyeLook = { x: 0, y: 0 }
  let purred = -9

  // ---- things on the shelf that can be poked
  const puffs = floaters(group)
  const headSpot = (head, up) => group.worldToLocal(head.getWorldPosition(new THREE.Vector3())).add(v.set(0, up, 0.3)).toArray()
  const hearts = (head) => puffs.send('heart', headSpot(head, 0.75), 6, { size: 0.34, up: 1.1, wide: 1.0, life: 1.5 })
  const several = (name) => Object.keys(parts).filter((k) => k.startsWith(name)).map((k) => parts[k])
  const bookToys = several('book-').map((b) => toy(b, { stiff: 160, damp: 7, gravity: 16 }))
  const pens = several('marker-').map((b) => toy(b, { stiff: 90, damp: 4, gravity: 14, give: 0.5 }))
  const prickly = toy(parts.cactus, { stiff: 170, damp: 4.5, gravity: 18 })
  const tape = toy(parts.roll, { pivot: [0, 0.34, 0], axis: [0, 0, 1], gravity: 14 })
  const toys = [...bookToys, ...pens, prickly, tape]
  const later = (seconds, fn) => setTimeout(fn, seconds * 1000)

  // the plant: its vines sway, and rustle when it is poked
  const vines = several('vine-').map((mesh, i) => ({ mesh, q: mesh.quaternion.clone(), i, a: 0, v: 0 }))
  const sway = new THREE.Euler(), swayQ = new THREE.Quaternion()
  function moveVines(dt) {
    for (const w of vines) {
      w.v += (-w.a * 46 - w.v * 2.4) * dt
      w.a += w.v * dt
      const air = still ? 0 : 0.022 * Math.sin(now * 0.9 + w.i * 1.7) + 0.01 * Math.sin(now * 2.1 + w.i)
      w.mesh.quaternion.copy(w.q).multiply(swayQ.setFromEuler(sway.set(w.a * 0.35 + air * 0.4, 0, w.a + air)))
    }
  }

  // the fairy lights: they go out, and come back on one after another, running or not
  const bulbs = built.material.uniforms.uBulbs.value
  let relit = -9, running = false
  function moveLights() {
    const t = now - relit
    bulbs.x = t < 1.5 ? lerp(-OUT - 0.5, OUT + 0.6, t / 1.5) : 99
    bulbs.y = running && !still ? 1 : 0
  }

  // ---- a ball of yarn on the floor: it can be rolled, or thrown along
  const yarn = yarnBall()
  group.add(yarn.mesh, yarn.shade)
  const catAt = { x: 0, z: 0 }

  if (!still) life()
  function tick() {
    now = clock()
    const dt = Math.min(0.05, now - last)
    last = now
    handoff = null
    for (let i = waits.length - 1; i >= 0; i--) if (now >= waits[i].at) waits.splice(i, 1)[0].done()
    if (act) {
      const t = now - act.start, k = Math.min(1, t / act.seconds)
      const want = act.fn(t, k)
      want.yaw = near(want.yaw, act.from.yaw ?? want.yaw)
      // melt from the last move into this one: from where she was, still going the way
      // she was going (that slows to a stop as the new move takes over), so nothing jolts
      const m = act.melt, b = m ? smooth01(t / m) : 1, carry = m ? Math.min(t, m) - Math.min(t, m) ** 2 / (2 * m) : 0
      for (const key of KEYS) {
        const was = pose[key]
        pose[key] = lerp((act.from[key] ?? want[key]) + (act.vel[key] || 0) * carry, want[key] ?? 0, b)
        poseV[key] = dt > 0.001 ? (pose[key] - (was ?? pose[key])) / dt : 0
      }
      if (k >= 1 || (act.until && act.until())) {
        if (k >= 1) {
          // how fast it was all going at the very end, worked out from the move itself
          const T = act.seconds, e = Math.min(0.012, T / 4)
          const a1 = act.fn(T, 1), a0 = act.fn(T - e, (T - e) / T)
          a0.yaw = near(a0.yaw, a1.yaw)
          for (const key of KEYS) poseV[key] = ((a1[key] ?? 0) - (a0[key] ?? 0)) / e
          // (it ended between frames: she carries on at that speed for the bit since)
          const over = Math.min(0.03, t - T)
          if (over > 0) for (const key of KEYS) pose[key] += poseV[key] * over
        }
        const done = act.done
        act = null
        done()
      }
    }
    show(pose, dt)
    fly.tick(now, dt)
    for (const t of toys) t.tick(dt)
    puffs.tick(dt)
    moveVines(dt)
    moveLights()
    // (Pieni runs into the yarn now and then)
    const cat = !inBox && pose.y < FLOOR_Y + 0.6 ? { x: pose.x, z: pose.z, vx: (pose.x - catAt.x) / Math.max(dt, 0.004), vz: (pose.z - catAt.z) / Math.max(dt, 0.004) } : null
    ;[catAt.x, catAt.z] = [pose.x, pose.z]
    yarn.tick(dt, cat)
    if (window.__rec) {
      const w = (b) => b.getWorldPosition(new THREE.Vector3()).toArray().map((n) => +n.toFixed(4))
      window.__rec.push([+now.toFixed(4), phase, ...w(mesh.head), ...w(mesh.fl2), ...w(mesh.br2), ...w(mesh.t4), ...w(mesh.chest)])
    }
    // shavings flying off her claws
    if (scratching && now > nextFlake) {
      nextFlake = now + 0.08
      mesh[flakeI % 2 ? 'fl2' : 'fr2'].localToWorld(paw.set(0, -0.3, 0.1))
      group.worldToLocal(paw)
      const f = flakes[flakeI++ % flakes.length]
      f.p.copy(paw)
      f.v.set(0.5 + rand() * 1.0, 0.2 + rand() * 0.9, (rand() - 0.5) * 1.2)
      f.born = now
      f.spin = (rand() - 0.5) * 10
      f.sp.visible = true
    }
    for (const f of flakes) {
      if (!f.sp.visible) continue
      const age = now - f.born
      if (age > 1.6) {
        f.sp.visible = false
        continue
      }
      f.v.y -= 5 * dt
      f.p.addScaledVector(f.v, dt)
      if (f.p.y < FLOOR_Y + 0.02) (f.p.y = FLOOR_Y + 0.02), f.v.set(0, 0, 0)
      f.sp.position.copy(f.p)
      f.sp.scale.setScalar(0.1)
      f.sp.material.rotation += f.spin * dt
      f.sp.material.opacity = 1 - smooth01((age - 1.1) / 0.5)
    }
    // Tigger: eyes on your pointer straight away, its head turning after them
    const cam = built.camera
    if (cam) {
      gHead.getWorldPosition(headW)
      ray.setFromCamera(pointer, cam)
      ray.ray.at(ray.ray.origin.distanceTo(headW) * 0.7, target)
    } else target.set(0, 0, 30)
    group.worldToLocal(target)
    const d = target.sub(gHead.position).applyQuaternion(gq.copy(gHeadQ).invert())
    const wy = Math.atan2(d.x, d.z), wp = Math.atan2(-d.y, Math.hypot(d.x, d.z))
    const ty = clamp(wy, -0.95, 0.95), tp = clamp(wp, -0.55, 0.6)
    gLook.vy += (-(gLook.yaw - ty) * 26 - gLook.vy * 8) * dt
    gLook.vp += (-(gLook.pitch - tp) * 26 - gLook.vp * 8) * dt
    // the pupils take up what the head hasn't turned yet, and a little of the rest
    const ex = clamp((wy - gLook.yaw) * 0.05 + wy * 0.012, -0.026, 0.026), ey = clamp(-(wp - gLook.pitch) * 0.05 - wp * 0.012, -0.022, 0.022)
    eyeLook.x += (ex - eyeLook.x) * Math.min(1, dt * 22)
    eyeLook.y += (ey - eyeLook.y) * Math.min(1, dt * 22)
    for (const p of pupils) p.position.set(eyeLook.x, eyeLook.y - 0.004, 0.033)
    gLook.yaw += gLook.vy * dt
    gLook.pitch += gLook.vp * dt
    gHead.quaternion.copy(gHeadQ)
    gHead.rotateY(gLook.yaw)
    gHead.rotateX(gLook.pitch)
    // (petted: it nuzzles up, and purrs)
    const glad = clamp(1 - (now - purred) / 2) * smooth01((now - purred) * 6)
    if (glad) gHead.rotateX(-0.2 * glad), gHead.rotateZ(0.2 * glad * Math.sin((now - purred) * 6) + 0.008 * glad * Math.sin(now * 70))
    gTail.quaternion.copy(gTailQ)
    gTail.rotateZ((still ? 0 : 0.18 * Math.sin(now * 1.3) + 0.08 * Math.sin(now * 3.1)) + 0.3 * glad * Math.sin((now - purred) * 9))
  }
  // ---- what can be pressed
  const onTop = (x0, x1, h, z, d = 0.7) => around8([(x0 + x1) / 2, TOP + h / 2, z], [x1 - x0, h, d])
  const spots = [
    { label: 'the lamp: day or evening', corners: around8([OUT + 1.6, 5.97, WALL + 0.6], [1.0, 0.75, 0.9]), press: () => built.evening?.() },
    {
      label: 'the fairy lights: make them dance',
      corners: around8([0, TOP - 0.24, FRONT + 0.06], [OUT * 2, 0.62, 0.1]),
      press: () => ((relit = now), (running = !running)),
    },
    {
      label: 'the plant: give it a rustle',
      corners: around8([-5.45, TOP + 0.1, -0.6], [2.0, 1.9, 1.4]),
      hover: (on) => on && vines.forEach((w) => (w.v += 0.25)),
      press() {
        vines.forEach((w, i) => (w.v += (i % 2 ? -1 : 1) * 1.5))
        puffs.send('leaf', [-5.4, TOP + 0.7, 0.4], 7, { size: 0.3, up: 1.0, fall: 1.5, wide: 1.6, life: 3 })
      },
    },
    { label: 'the cactus: careful, it bites', corners: onTop(-4.5, -3.7, 1.0, -1.3), hover: (on) => on && prickly.push(0, 0, 0.9), press: () => (prickly.hop(3.2), prickly.push(0, 0, 4)) },
    {
      label: 'books: make them hop',
      corners: onTop(0.9, 2.5, 1.05, -1.75),
      hover: (on) => on && bookToys.forEach((b, i) => later(i * 0.04, () => b.push(0, 0, 0.35))),
      press: () => bookToys.forEach((b, i) => later(i * 0.07, () => (b.hop(3.1), b.push(0, 0, i % 2 ? 0.8 : -0.8)))),
    },
    { label: 'a roll of tape: spin it', corners: around8([5.92, shelves[2] + 0.36, -1.1], [0.85, 0.85, 0.5]), press: () => (tape.hop(2.4), tape.spin(-1, 0.7)) },
    { label: 'markers: pop', corners: around8([6.02, shelves[0] + 0.6, -1.2], [0.75, 1.25, 0.7]), press: () => pens.forEach((b, i) => later(i * 0.08, () => (b.hop(3.4 + rand()), b.spin(1, 0.6)))) },
    {
      label: 'Tigger: say hi',
      corners: around8([gHead.position.x, (TOP + gHead.position.y + 0.75) / 2, gHead.position.z], [1.75, gHead.position.y + 0.75 - TOP, 0.9]),
      press: () => ((purred = now), hearts(gHead)),
    },
    {
      label: 'Pieni: say hi',
      corners: () => around8([pose.x, pose.y + 0.95, pose.z + (inBox ? 0.4 : 0)], inBox ? [1.5, 1.7, 0.6] : [2.0, 1.9, 1.0]),
      press: () => ((petted = now), (called = true), hearts(mesh.head)),
    },
    {
      label: 'a blue butterfly: shoo',
      corners: () => around8([fly.at.x, fly.at.y + 0.1, fly.at.z], [0.9, 0.8, 0.5]),
      visible: () => fly.mesh.visible && fly.staying,
      press: () => fly.flee({ x: pose.x, z: pose.z }),
    },
    {
      label: 'a ball of yarn: roll it',
      corners: () => around8([yarn.at.x, yarn.at.y, yarn.at.z], [0.95, 0.95, 0.4]),
      press: () => yarn.roll((yarn.at.x > 1 ? -1 : 1) * (5 + rand() * 2.5), (rand() - 0.5) * 1.6),
      drag: { span: [[-1, FLOOR_Y, 2.6], [1, FLOOR_Y, 2.6]], move: (dx) => yarn.pull(dx), end: () => yarn.letGo() },
    },
  ]
  if (new URLSearchParams(location.search).has('debug')) window.__pieni = { get pose() { return { ...pose } }, get phase() { return phase }, fly, head: mesh.head, camera: built.camera }
  return { tick, spots }
}

// A ball of pink yarn, wound every which way. It rolls on the floor in front of
// the shelf, slows down, and comes back off the ends of it.
function yarnBall() {
  const R = 0.42, ENDS = [-5.6, 6.6], SIDES = [0.75, 3.6]
  // (all one mesh; its three pinks are three dots of a tiny picture)
  const pinks = new THREE.DataTexture(new Uint8Array([233, 106, 147, 255, 255, 143, 176, 255, 255, 179, 200, 255]), 3, 1)
  pinks.colorSpace = THREE.SRGBColorSpace
  pinks.needsUpdate = true
  const pieces = []
  const add = (geo, pink) => {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.attributes.uv.array.fill((pink + 0.5) / 3)
    pieces.push(g)
  }
  add(new THREE.IcosahedronGeometry(R * 0.93, 3), 0)
  const turned = new THREE.Matrix4(), way = new THREE.Euler()
  const turns = 21
  for (let i = 0; i < turns; i++) {
    // (rings in three bundles, each wound its own way)
    const set = i % 3, k = (Math.floor(i / 3) / (turns / 3 - 1)) * 2 - 1, off = k * 0.62
    const ring = new THREE.TorusGeometry(R * 0.965 * Math.sqrt(1 - off * off), 0.03, 5, 34).translate(0, 0, off * R * 0.965)
    add(ring.applyMatrix4(turned.makeRotationFromEuler(way.set([0.3, 1.5, 0.7][set], [0.2, 0.5, 1.7][set], 0))), i % 5 === 0 ? 2 : 1)
  }
  const mesh = new THREE.Mesh(mergeGeometries(pieces), plainLit({ map: pinks }))
  const at = new THREE.Vector3(3.5, FLOOR_Y + R + 0.02, 2.7), v = new THREE.Vector3()
  const art = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const g = art.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(60, 35, 20, 0.5)')
  grad.addColorStop(1, 'rgba(60, 35, 20, 0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(art), transparent: true, depthWrite: false }))
  shade.rotation.x = -Math.PI / 2
  const q = new THREE.Quaternion(), axis = new THREE.Vector3()
  let held = false, pulled = 0, since = 9, high = 0, vy = 0
  const settle = () => {
    mesh.position.copy(at).setY(at.y + high)
    shade.position.set(at.x + 0.05, FLOOR_Y + 0.045, at.z + 0.05)
    shade.material.opacity = 1 - Math.min(0.6, high)
  }
  settle()
  return {
    mesh, shade, at,
    get lively() { return since < 1.2 },
    roll(x, z) {
      v.set(x, 0, z)
      vy = 2.4
      since = 0
    },
    pull(dx) {
      held = true
      pulled += dx
      since = 0
    },
    letGo() {
      held = false
    },
    tick(dt, cat) {
      since += dt
      if (!dt) return
      const was = { x: at.x, z: at.z }
      if (held) {
        at.x = clamp(at.x + pulled, ENDS[0], ENDS[1])
        // (how fast it is going when it is let go: a throw)
        v.x = lerp(v.x, clamp(pulled / dt, -11, 11), 0.35)
        v.z = 0
      } else {
        at.x += v.x * dt
        at.z += v.z * dt
        v.multiplyScalar(Math.exp(-dt * 0.95))
        if (v.lengthSq() < 0.004) v.set(0, 0, 0)
        else if (v.lengthSq() > 0.3) since = 0
      }
      pulled = 0
      if (cat) {
        const dx = at.x - cat.x, dz = at.z - cat.z, d = Math.hypot(dx, dz)
        if (d < 1.0 && d > 0.01) {
          const push = Math.max(1.6, Math.hypot(cat.vx, cat.vz) * 1.25)
          v.set((dx / d) * Math.min(push, 7), 0, (dz / d) * Math.min(push, 7) * 0.5)
        }
      }
      for (const [k, [a, b]] of [['x', ENDS], ['z', SIDES]]) {
        if (at[k] < a) (at[k] = a), (v[k] = Math.abs(v[k]) * 0.6)
        else if (at[k] > b) (at[k] = b), (v[k] = -Math.abs(v[k]) * 0.6)
      }
      vy -= 12 * dt
      high += vy * dt
      if (high < 0) (high = 0), (vy = vy < -0.8 ? -vy * 0.4 : 0)
      const mx = at.x - was.x, mz = at.z - was.z, far = Math.hypot(mx, mz)
      if (far > 1e-5) mesh.quaternion.premultiply(q.setFromAxisAngle(axis.set(mz / far, 0, -mx / far), far / R))
      settle()
    },
  }
}

// A butterfly, pink and yellow, that flutters about where it is told.
// a blue butterfly: it comes and goes as it likes, and the cat follows
function wingArt(shape) {
  const art = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const g = art.getContext('2d')
  const outline = new Path2D()
  shape(outline)
  // deep blue at the body, bright in the middle, pale at the edge, then a black rim with white dots
  const fill = g.createRadialGradient(0, 128, 8, 0, 128, 250)
  fill.addColorStop(0, '#0c1d5c')
  fill.addColorStop(0.28, '#1450c8')
  fill.addColorStop(0.55, '#2f8cff')
  fill.addColorStop(0.78, '#7fd0ff')
  fill.addColorStop(1, '#bfeaff')
  g.save()
  g.clip(outline)
  g.fillStyle = fill
  g.fillRect(0, 0, 256, 256)
  // veins
  g.strokeStyle = 'rgba(8,20,70,0.35)'
  g.lineWidth = 2.2
  for (let i = 0; i < 7; i++) {
    const a = -1.25 + i * 0.42
    g.beginPath()
    g.moveTo(0, 128)
    g.quadraticCurveTo(70 * Math.cos(a), 128 + 70 * Math.sin(a) * 0.9, 300 * Math.cos(a), 128 + 300 * Math.sin(a))
    g.stroke()
  }
  // a little shine
  const shine = g.createLinearGradient(0, 0, 256, 256)
  shine.addColorStop(0.3, 'rgba(255,255,255,0)')
  shine.addColorStop(0.5, 'rgba(220,250,255,0.28)')
  shine.addColorStop(0.62, 'rgba(255,255,255,0)')
  g.fillStyle = shine
  g.fillRect(0, 0, 256, 256)
  g.lineWidth = 30
  g.strokeStyle = '#0a1230'
  g.stroke(outline)
  g.restore()
  // white dots along the rim
  g.fillStyle = '#ffffff'
  shape(null, (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill() })
  const map = new THREE.CanvasTexture(art)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: 0.05 })
}
// canvas: the body runs down the left edge, the front of the butterfly is the top
const FORE = (p, dot) => {
  if (p) {
    p.moveTo(0, 214); p.lineTo(0, 150)
    p.bezierCurveTo(60, 110, 150, 40, 236, 22)
    p.bezierCurveTo(254, 70, 246, 150, 214, 204)
    p.bezierCurveTo(150, 226, 70, 236, 0, 214)
  }
  if (dot) [[222, 44, 6], [236, 78, 5], [238, 112, 5], [232, 146, 4.5], [218, 178, 4], [196, 40, 4], [208, 62, 3.5]].forEach(([x, y, r]) => dot(x, y, r))
}
const HIND = (p, dot) => {
  if (p) {
    p.moveTo(0, 20); p.lineTo(0, 120)
    p.bezierCurveTo(30, 200, 90, 250, 150, 242)
    p.bezierCurveTo(210, 232, 236, 150, 222, 80)
    p.bezierCurveTo(200, 30, 90, 8, 0, 20)
  }
  if (dot) [[220, 110, 5], [214, 150, 5], [196, 190, 5], [166, 222, 4.5], [128, 236, 4]].forEach(([x, y, r]) => dot(x, y, r))
}
function butterfly() {
  const mesh = new THREE.Group()
  const foreMat = wingArt(FORE), hindMat = wingArt(HIND)
  const mats = [foreMat, hindMat]
  // each wing: a flat card hinged at the body, x out to the tip, +z to the front
  const card = (mat, w, h, z) => {
    const pivot = new THREE.Group()
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
    c.rotation.x = Math.PI / 2
    c.position.set(w / 2, 0, z)
    pivot.add(c)
    return pivot
  }
  const wings = [1, -1].map((s) => {
    const fore = card(foreMat, 0.56, 0.56, 0.17), hind = card(hindMat, 0.44, 0.46, -0.15)
    fore.scale.x = hind.scale.x = s
    fore.position.x = hind.position.x = s * 0.02
    mesh.add(fore, hind)
    return { fore, hind, s }
  })
  // the body: head, a furry middle, a long tail end, and two antennae with knobs on
  const dark = new THREE.MeshBasicMaterial({ color: '#141a33' })
  const ball = (r, sx, sy, sz, z) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), dark)
    b.scale.set(sx, sy, sz)
    b.position.z = z
    mesh.add(b)
  }
  ball(0.04, 1, 1, 1, 0.17)
  ball(0.05, 1, 1, 1.7, 0.06)
  ball(0.035, 1, 1, 4.6, -0.14)
  for (const s of [1, -1]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.015, 0.02, 0.19), new THREE.Vector3(s * 0.06, 0.08, 0.3), new THREE.Vector3(s * 0.11, 0.1, 0.42)])
    mesh.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.006, 4), dark))
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), dark)
    knob.position.set(s * 0.11, 0.1, 0.42)
    mesh.add(knob)
  }
  mesh.visible = false

  const at = new THREE.Vector3(14, TOP + 3, 1)
  const route = [] // where it is going next; the last one may be a place to settle
  let settle = false, resting = false, phase = 0, restT = 0, heading = -Math.PI / 2, bank = 0
  const R = Math.random
  // a floor spot, somewhere it hasn't just been, away from the cat
  const spot = (from) => {
    for (let i = 0; i < 20; i++) {
      const x = -4.5 + R() * 11, z = 0.9 + R() * 2.8
      if (Math.hypot(x - from.x, z - from.z) > 3.2) return new THREE.Vector3(x, FLOOR_Y + 0.05, z)
    }
    return new THREE.Vector3(5, FLOOR_Y + 0.05, 2)
  }
  const self = {
    mesh, at,
    get resting() { return resting },
    get staying() { return settle }, // (not on its way out)
    // in from the right, past her box and the books, and down onto the rug
    visit() {
      at.set(13.5, TOP + 1.2, 1.4)
      mesh.visible = true
      resting = false, settle = true
      route.length = 0
      route.push(new THREE.Vector3(7.5, TOP + 0.9, 1.0), new THREE.Vector3(3.6, TOP + 1.7, 1.5), new THREE.Vector3(-0.5, TOP + 1.2, 2.0), new THREE.Vector3(-3.4, TOP - 0.6, 2.4),
        new THREE.Vector3(-2.6, 4.5, 2.8), new THREE.Vector3(-0.4, 1.2, 2.9), new THREE.Vector3(-0.7, FLOOR_Y + 0.07, 2.55))
    },
    // up and off to a new spot of its own choosing
    flee(cat) {
      resting = false, settle = true
      const to = spot(cat)
      route.length = 0
      route.push(new THREE.Vector3(at.x + (R() - 0.5) * 2, at.y + 2.2 + R(), at.z + 0.5), new THREE.Vector3((at.x + to.x) / 2, 3 + R() * 2, (at.z + to.z) / 2 + 0.6), new THREE.Vector3(to.x, to.y + 0.9, to.z), to)
    },
    // up, and out of the room
    leave() {
      resting = false, settle = false
      route.length = 0
      route.push(new THREE.Vector3(at.x + 1, at.y + 2.5, at.z + 0.6), new THREE.Vector3(at.x - 3, 7, 1.5), new THREE.Vector3(-9, 10, 1.2), new THREE.Vector3(-17, 11.5, 1))
    },
    tick(now, dt) {
      if (!mesh.visible) return
      dt = Math.min(dt, 0.05)
      let open // how far up the wings are (0 flat out, 1.45 shut over its back)
      let fore, hind
      if (resting) {
        // sitting still, wings shut, opening slowly now and then
        restT += dt
        const o = Math.max(0, Math.sin(restT * 0.9 - 1)) ** 2
        fore = hind = 1.42 - 1.15 * o
        mesh.position.copy(at)
      } else {
        const to = route[0]
        const d = v2.copy(to).sub(at)
        const l = d.length()
        const last = route.length === 1
        // fast little flaps, with a bob on each one; a glide now and then
        const glide = Math.sin(now * 0.8) * Math.sin(now * 1.3) > 0.55 && !last
        phase += dt * (glide ? 4 : 15)
        const fl = Math.sin(phase)
        fore = glide ? 0.25 + 0.1 * fl : 0.45 + 0.95 * fl
        hind = glide ? 0.2 + 0.1 * fl : 0.4 + 0.85 * Math.sin(phase - 0.45)
        const speed = last && settle ? Math.max(0.6, Math.min(2.6, l * 2)) : 2.6
        if (l > 0.001) at.addScaledVector(d, Math.min(1, (speed * dt) / l))
        // a wandering line, not a straight one
        const wob = last ? Math.min(1, l) * 0.25 : 0.35
        at.x += Math.sin(now * 2.1) * wob * dt * 1.6
        at.y += Math.cos(now * 3.3) * wob * dt * 1.4
        mesh.position.copy(at)
        mesh.position.y += glide ? 0 : -0.07 * fl
        if (l > 0.05) {
          const want = Math.atan2(d.x, d.z)
          let diff = want - heading
          diff = Math.atan2(Math.sin(diff), Math.cos(diff))
          heading += diff * Math.min(1, dt * 4)
          bank = lerp(bank, clamp(diff, -0.6, 0.6), Math.min(1, dt * 5))
        }
        if (l < (last ? 0.04 : 0.45)) {
          route.shift()
          if (!route.length) {
            if (settle) (resting = true), (restT = 0), (bank = 0)
            else (mesh.visible = false)
          }
        }
      }
      mesh.rotation.set(resting ? 0 : -0.25, heading, resting ? 0 : bank * 0.6, 'YXZ')
      for (const w of wings) {
        w.fore.rotation.z = w.s * fore
        w.hind.rotation.z = w.s * hind
      }
      // the blue catches the light as the wings turn
      const shimmer = 0.85 + 0.4 * Math.max(0, Math.cos(fore * 1.3 + heading * 0.3))
      for (const m of mats) m.color.setScalar(shimmer)
    },
  }
  return self
}
const v2 = new THREE.Vector3()
