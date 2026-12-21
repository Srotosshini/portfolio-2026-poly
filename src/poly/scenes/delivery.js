// The opening, low-poly: a delivery. A cardboard box drops onto a rug on the
// wooden floor below where the shelf hangs, in a patch of window light, and
// waits there while the rooms are made. Its packing tape peels back as the work
// gets done, and a sticky note on it counts up. The ginger cat lounges on a
// crate beside it, Pieni pokes her head out between the flaps, and there is
// bubble wrap to pop, a rubber stamp that thumps her cities onto the box, and a
// pile of packing peanuts to kick. When everything is ready the tape tears off,
// the flaps burst open in a spray of peanuts and confetti and light, and the
// shelf comes up out of it, small and growing (live.js), while the camera pulls
// back to the usual view. It is the same shelf, not a copy.
import * as THREE from 'three'
import { clamp, lerp, mix, mulberry, shade, smooth, unit, cross } from '../kit.js'
import { planks, roundRect, disc, poly } from '../parts.js'
import { letter } from '../type.js'
import { ginger, head, PIENI } from '../cats.js'
import { day } from '../lit.js'
import { site } from '../../data/projects.js'
import { places } from '../../data/places.js'
import { sfx } from '../sound.js'

export const seed = 21
export const atlas = 2048

// Where it all is, in the shelf's terms: the floor is this far below its bottom board.
export const FLOOR = -6.4
// How it is looked at while it waits (as in live.js: a window onto it, and an eye)
export const VIEW = { field: { x: 0.05, y: FLOOR + 1.2, w: 8.4, h: 5.5 }, eye: { x: 0, y: FLOOR + 6.4, z: 13.5 } }
// where the window's light falls on the floor (its middle, then how big)
export const SUN = [0.55, FLOOR, 0.9, 0.62]

const WALL = -3.1
const BOX = { w: 3, h: 1.85, d: 2.1, t: 0.05, z: 0.2, turn: -0.3 }
const LIDS = 0.045 // how thick a flap is
const REACH = BOX.d / 2 - 0.012 // the long flaps meet in the middle, a hair apart
const FOLD = 0.42 // how far the tape runs down each end
const TAPE_W = 0.36
const PEEK_X = -0.72 // where Pieni comes up, along the seam

const KRAFT = '#d9a874'
const INSIDE = '#bf8a58'
const EDGE = '#ead0a6'
const INK = '#4a3020'
const NAVY = '#1d2a5b'
const RED = '#cf3a3a'
const RUG = ['#f3c4c8', '#fff2df', '#a9d6cf', '#fff2df', '#f7d79a', '#fff2df', '#c6bde9', '#fff2df']
const PEANUTS = ['#fffaf0', '#fffaf0', '#fff3dc', '#ffd9e2', '#dff2d6']
const INKS = ['#24356f', '#c3423a', '#2f7b5c', '#6b4fa0', '#1f7a8c', '#8a3247']

const CRATE = { x: -3.05, z: 0.4, w: 1.78, h: 0.72, d: 0.98, turn: 0.2 }
const WRAP = { x: 2.62, z: 1.5, turn: -0.24, cols: 4, rows: 3, gap: 0.3 }
const PAD = { x: 2.72, z: -0.45, turn: -0.4 }
const PILE = { x: -1.15, z: 1.75 }

// ------------------------------------------------------------------ building

export function build(m) {
  floor(m)
  rug(m)
  m.at([0, 0, BOX.z], { ry: BOX.turn }, () => carton(m))
  m.at([CRATE.x, 0, CRATE.z], { ry: CRATE.turn }, () => crate(m))
  m.at([WRAP.x, 0, WRAP.z], { ry: WRAP.turn }, () => bubbles(m))
  m.at([PAD.x, 0, PAD.z], { ry: PAD.turn }, () => stamper(m))
  peanuts(m)
  sunbeam(m)
}

function floor(m) {
  m.at([0, 0, 6.2], () => planks(m, 24, 6.2 - WALL, '#c78d5d', { n: 26, grid: 0.24, gloss: 0.22 }))
  // the skirting board, where the wall comes down to the floor
  m.box(24, 0.34, 0.07, { at: [0, 0, WALL + 0.035], c: '#fff6e8', r: 0.012, grid: 0.4 })
  m.box(24, 0.035, 0.1, { at: [0, 0.34, WALL + 0.05], c: '#fffaf0', r: 0.012, grid: 0.4 })
}

// a round braided rug, a little squashed
function rug(m) {
  m.at([0.2, 0, 0.6], { s: [1.32, 1, 0.98] }, () => {
    const n = 12
    for (let i = 0; i < n; i++) {
      const [r0, r1] = [(i * 2.45) / n, ((i + 1) * 2.45) / n]
      const y = 0.016 + (i % 2) * 0.004
      const c = RUG[i % RUG.length]
      m.lathe([[r1, 0], [r1 + 0.004, y * 0.7], [r1 - 0.012, y], [r0 + 0.012, y], [Math.max(0, r0 - 0.004), y * 0.7]], { c, sides: 56, flat: true, chip: 0.03, gloss: 0.04 })
    }
  })
}

// the box, with its flaps, what is printed on it, and Pieni inside
function carton(m) {
  m.part('box', [0, 0, 0], { cast: false }, () => {
    const { w, h, d, t } = BOX
    const o = { r: 0.01, seg: 1, grid: 0.2, gloss: 0.05, flat: true, chip: 0.018 }
    // (cut edges show the paler middle of the card)
    const two = (out) => (x, y, z, nx, ny, nz) => (ny > 0.6 ? EDGE : out(nx, nz) ? KRAFT : INSIDE)
    m.box(w, h, t, { ...o, at: [0, 0, d / 2 - t / 2], c: two((nx, nz) => nz > -0.5) })
    m.box(w, h, t, { ...o, at: [0, 0, -d / 2 + t / 2], c: two((nx, nz) => nz < 0.5) })
    m.twice(() => m.box(t, h, d - t * 2, { ...o, at: [w / 2 - t / 2, 0, 0], c: two((nx) => nx > -0.5) }))
    m.box(w - t * 2, t, d - t * 2, { ...o, at: [0, 0.002, 0], c: INSIDE })
    // what is printed on it: its label, and which way up
    m.card(w * 0.985, h * 0.97, 210, front, { at: [0, h / 2, d / 2 + 0.004], c: KRAFT, grid: 0.2 })
    m.card(d * 0.97, h * 0.97, 210, side, { at: [w / 2 + 0.004, h / 2, 0], ry: Math.PI / 2, c: KRAFT, grid: 0.2 })
    // crumpled paper inside, for when it is open
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      m.ball([0.26, 0.17, 0.22].map((r) => r * (0.8 + m.rand() * 0.5)), { at: [Math.cos(a) * 0.95, 0.12, Math.sin(a) * 0.62], ry: a, c: '#f6efe2', flat: true, chip: 0.06, detail: 1 })
    }
  })
  // the flaps, closed: each turns on its fold (they cast no shadow, so the
  // inside is lit for when they open)
  const { w, h, d, t } = BOX
  const flap = (c) => (x, y, z, nx, ny) => (ny > 0.5 ? c : ny < -0.5 ? INSIDE : EDGE)
  const fo = { r: 0.008, seg: 1, grid: 0.2, gloss: 0.05, flat: true, chip: 0.02 }
  m.part('flap-front', [0, h, d / 2 - t / 2], { cast: false }, () => {
    m.box(w - t * 1.4, LIDS, REACH, { ...fo, at: [0, 0, -REACH / 2], c: flap(KRAFT) })
    m.card(1.18, 0.5, 220, forYou, { at: [-0.78, LIDS + 0.003, -REACH * 0.58], rx: -Math.PI / 2, c: KRAFT })
  })
  m.part('flap-back', [0, h, -d / 2 + t / 2], { cast: false }, () => m.box(w - t * 1.4, LIDS, REACH, { ...fo, at: [0, 0, REACH / 2], c: flap(KRAFT) }))
  const short = d / 2 - 0.03
  m.part('flap-left', [-w / 2 + t / 2, h - LIDS, 0], { cast: false }, () => m.box(short, LIDS, d - t * 2.4, { ...fo, at: [short / 2, 0, 0], c: flap(shade(KRAFT, 0.97)) }))
  m.part('flap-right', [w / 2 - t / 2, h - LIDS, 0], { cast: false }, () => m.box(short, LIDS, d - t * 2.4, { ...fo, at: [-short / 2, 0, 0], c: flap(shade(KRAFT, 0.97)) }))
  // Pieni, peeking out between the long flaps (play() keeps her down inside)
  m.part('pieni', [PEEK_X, h + 0.02, 0.02], { cast: false }, () => {
    m.at([0, 0.3, 0], { s: 0.64 }, () => head(m, PIENI))
    m.twice((side) => {
      m.ball([0.1, 0.075, 0.12], { at: [side * 0.24, 0.035, 0.17], c: '#fffaf3', flat: true, chip: 0.025, detail: 2 })
      for (const x of [-0.03, 0.03]) m.tube([[side * 0.24 + x, 0.07, 0.27], [side * 0.24 + x, 0.04, 0.285], [side * 0.24 + x, 0.01, 0.27]], 0.005, { c: '#dcb3a9', sides: 4, n: 4 })
    })
  })
}

// the front: its shipping label, FRAGILE, and the small print
function front(g, a, b) {
  scuffs(g, a, b, 3)
  // the label
  g.save()
  g.translate(a * 0.06, b * 0.17)
  g.rotate(-0.025)
  const [lw, lh] = [a * 0.4, b * 0.56]
  g.fillStyle = 'rgba(60, 35, 10, 0.18)'
  g.fillRect(4, 6, lw, lh)
  roundRect(g, '#fffdf6', 0, 0, lw, lh, 5)
  letter(g, 'to:', 18, lh * 0.15, lh * 0.075, '#6f6a80', { align: 'left' })
  letter(g, 'you', lw * 0.42, lh * 0.2, lh * 0.2, NAVY, { font: 'hand', weight: 700 })
  heartAt(g, lw * 0.66, lh * 0.17, lh * 0.06, '#ef6f96')
  g.fillStyle = '#9d97ad'
  for (let x = 16; x < lw * 0.74; x += 10) g.fillRect(x, lh * 0.33, 5, 2)
  letter(g, 'from:', 18, lh * 0.45, lh * 0.075, '#6f6a80', { align: 'left' })
  letter(g, site.name.toLowerCase(), lw * 0.18, lh * 0.47, lh * 0.13, NAVY, { font: 'hand', weight: 700, align: 'left', max: lw * 0.75 })
  // a postage stamp with a heart, franked
  g.save()
  g.translate(lw * 0.8, lh * 0.06)
  g.rotate(0.06)
  const [sw, sh] = [lw * 0.16, lh * 0.3]
  roundRect(g, '#f6c3cf', 0, 0, sw, sh, 2)
  roundRect(g, '#fff6f0', sw * 0.12, sh * 0.1, sw * 0.76, sh * 0.66, 1)
  heartAt(g, sw / 2, sh * 0.42, sw * 0.24, '#e2557f')
  letter(g, '1st', sw / 2, sh * 0.88, sh * 0.14, '#b8455f', { weight: 700 })
  g.restore()
  g.strokeStyle = 'rgba(36, 53, 111, 0.55)'
  g.lineWidth = 2.5
  g.beginPath()
  g.arc(lw * 0.8, lh * 0.38, lh * 0.11, 0, Math.PI * 2)
  g.stroke()
  // the barcode
  const r = mulberry(5)
  g.fillStyle = '#1d1d26'
  for (let x = 18; x < lw * 0.7; ) {
    const bw = 1 + Math.floor(r() * 3)
    if (r() < 0.62) g.fillRect(x, lh * 0.62, bw, lh * 0.2)
    x += bw + 1 + Math.floor(r() * 3)
  }
  letter(g, '1 of 1 · handle with love', 18, lh * 0.9, lh * 0.055, '#1d1d26', { align: 'left', caps: true, track: 0.08, weight: 700 })
  g.restore()
  // FRAGILE, stamped in red
  g.save()
  g.translate(a * 0.56, b * 0.66)
  g.rotate(-0.05)
  g.strokeStyle = RED
  g.lineWidth = 5
  g.strokeRect(0, 0, a * 0.36, b * 0.2)
  letter(g, 'fragile', a * 0.18, b * 0.075, b * 0.1, RED, { caps: true, track: 0.12, weight: 800 })
  letter(g, 'handmade inside', a * 0.18, b * 0.155, b * 0.045, RED, { caps: true, track: 0.1, weight: 700 })
  g.restore()
  dent(g, a, b)
  // small print along the bottom
  letter(g, 'shelf no. 2026  ·  keep this side towards you', a * 0.06, b * 0.93, b * 0.03, INK, { align: 'left', caps: true, track: 0.12, weight: 700 })
}

// the end: a handhold, this way up, keep dry
function side(g, a, b) {
  scuffs(g, a, b, 4)
  // the handhold, cut through the card
  roundRect(g, '#2a1c12', a * 0.36, b * 0.1, a * 0.28, b * 0.1, b * 0.05)
  g.fillStyle = 'rgba(255, 230, 190, 0.35)'
  g.fillRect(a * 0.38, b * 0.19, a * 0.24, 2)
  // two arrows up
  g.fillStyle = INK
  for (const x of [a * 0.36, a * 0.64]) {
    poly(g, INK, [x, b * 0.3], [x + a * 0.09, b * 0.42], [x + a * 0.035, b * 0.42], [x + a * 0.035, b * 0.6], [x - a * 0.035, b * 0.6], [x - a * 0.035, b * 0.42], [x - a * 0.09, b * 0.42])
  }
  letter(g, 'this way up', a / 2, b * 0.67, b * 0.06, INK, { caps: true, track: 0.14, weight: 800 })
  // keep dry, and fragile: the little pictures
  g.strokeStyle = INK
  g.lineWidth = 3
  g.strokeRect(a * 0.25, b * 0.75, a * 0.2, a * 0.2)
  g.strokeRect(a * 0.55, b * 0.75, a * 0.2, a * 0.2)
  g.beginPath()
  g.arc(a * 0.35, b * 0.75 + a * 0.12, a * 0.07, Math.PI, 0)
  g.fill()
  g.fillRect(a * 0.35 - 1.5, b * 0.75 + a * 0.12, 3, a * 0.06)
  g.beginPath()
  g.moveTo(a * 0.6, b * 0.75 + a * 0.04)
  g.lineTo(a * 0.7, b * 0.75 + a * 0.04)
  g.lineTo(a * 0.66, b * 0.75 + a * 0.11)
  g.lineTo(a * 0.64, b * 0.75 + a * 0.11)
  g.closePath()
  g.fill()
  g.fillRect(a * 0.65 - 1.5, b * 0.75 + a * 0.11, 3, a * 0.05)
  g.fillRect(a * 0.62, b * 0.75 + a * 0.16, a * 0.06, 3)
}

// written on the top in marker
function forYou(g, a, b) {
  letter(g, 'for you!', a * 0.42, b * 0.5, b * 0.55, NAVY, { font: 'hand', weight: 700, max: a * 0.7 })
  heartAt(g, a * 0.88, b * 0.42, b * 0.16, '#ef6f96')
}

function heartAt(g, x, y, s, c) {
  g.fillStyle = c
  g.beginPath()
  g.moveTo(x, y + s * 0.9)
  g.bezierCurveTo(x - s * 1.3, y + s * 0.1, x - s * 0.8, y - s * 0.9, x, y - s * 0.3)
  g.bezierCurveTo(x + s * 0.8, y - s * 0.9, x + s * 1.3, y + s * 0.1, x, y + s * 0.9)
  g.fill()
}
// a box that has been through the post
function scuffs(g, a, b, n) {
  const r = mulberry(n * 13)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '120, 80, 40' : '255, 235, 200'}, ${0.04 + r() * 0.06})`
    g.beginPath()
    g.ellipse(r() * a, r() * b, 4 + r() * 30, 2 + r() * 8, r() * 3, 0, Math.PI * 2)
    g.fill()
  }
  // the fluting shows faintly through
  g.fillStyle = 'rgba(120, 80, 40, 0.035)'
  for (let x = 0; x < a; x += 7) g.fillRect(x, 0, 3, b)
}
function dent(g, a, b) {
  const s = g.createRadialGradient(a * 0.9, b * 0.2, 2, a * 0.9, b * 0.2, b * 0.16)
  s.addColorStop(0, 'rgba(90, 55, 20, 0.18)')
  s.addColorStop(1, 'rgba(90, 55, 20, 0)')
  g.fillStyle = s
  g.fillRect(0, 0, a, b)
}

// a wooden fruit crate, with the ginger cat stretched out on top
function crate(m) {
  const { w, h, d } = CRATE
  const wood = { c: '#d9a86c', r: 0.008, seg: 1, flat: true, chip: 0.05, gloss: 0.12, vary: 0.06, grid: 0.25 }
  const slats = 3, gap = 0.03, sh = (h - 0.05 - gap * (slats - 1)) / slats
  for (let i = 0; i < slats; i++) {
    const y = 0.025 + i * (sh + gap)
    m.box(w, sh, 0.04, { ...wood, at: [0, y, d / 2 - 0.02] })
    m.box(w, sh, 0.04, { ...wood, at: [0, y, -d / 2 + 0.02] })
    m.twice(() => m.box(0.04, sh, d - 0.08, { ...wood, at: [w / 2 - 0.02, y, 0] }))
  }
  m.box(w - 0.08, 0.04, d - 0.08, { ...wood, c: '#a8784a', at: [0, 0.01, 0] })
  // corner posts, and the lid of boards
  m.twice(() => {
    for (const z of [d / 2 - 0.05, -d / 2 + 0.05]) m.box(0.08, h - 0.04, 0.08, { ...wood, c: '#c79558', at: [w / 2 - 0.05, 0, z] })
  })
  for (let i = 0; i < 4; i++) m.box(w + 0.02, 0.04, d / 4 - 0.015, { ...wood, at: [0, h - 0.04, -d / 2 + (d / 4) * (i + 0.5)] })
  // a stencil on the front
  m.card(0.9, 0.17, 260, (g, a, b) => letter(g, 'fresh from the shelf', a / 2, b / 2, b * 0.62, '#7a4a28', { caps: true, track: 0.1, weight: 800, max: a * 0.95 }), { at: [0, 0.025 + sh * 1.5 + gap, d / 2 + 0.002], c: '#d9a86c' })
  m.at([0.04, h, 0.03], { s: 0.55 }, () => ginger(m))
}

// a sheet of bubble wrap: every bubble can be popped
function bubbles(m) {
  const { cols, rows, gap } = WRAP
  m.floor(cols * gap + 0.12, rows * gap + 0.12, { at: [0, 0.004, 0], c: '#d6ecf6', gloss: 0.5, grid: 0.16, ry: 0.0 })
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [x, z] = [(i - (cols - 1) / 2) * gap, (j - (rows - 1) / 2) * gap]
      m.part(`bubble-${j * cols + i}`, [x, 0.006, z], { cast: false }, () =>
        m.ball([0.118, 0.085, 0.118], { c: '#eef8ff', gloss: 0.85, detail: 2, warp: (x, y, z) => [x, Math.max(0, y), z] }),
      )
    }
}

// an ink pad with its lid open, and a rubber stamp standing on it
function stamper(m) {
  m.box(0.62, 0.07, 0.44, { c: '#2c3d7c', r: 0.02, gloss: 0.35, flat: true, chip: 0.02 })
  m.box(0.52, 0.012, 0.34, { at: [0, 0.066, 0], c: '#1e2860', r: 0.004, gloss: 0.5 })
  m.at([0, 0.06, -0.22], { rx: -1.95 }, () => m.box(0.62, 0.02, 0.44, { at: [0, 0, 0.22], c: '#3a4d96', r: 0.012, gloss: 0.35 }))
  m.part('stamp', [0, 0.08, 0.01], {}, () => {
    m.box(0.36, 0.035, 0.24, { c: '#b8324a', r: 0.006, gloss: 0.2 })
    m.box(0.4, 0.11, 0.28, { at: [0, 0.035, 0], c: '#c99360', r: 0.015, flat: true, chip: 0.04, gloss: 0.2 })
    m.lathe([[0.07, 0.145], [0.045, 0.17], [0.038, 0.24], [0.06, 0.3], [0.075, 0.34], [0.06, 0.385], [0, 0.4]], { c: '#8d5a3a', sides: 12, flat: true, chip: 0.03, gloss: 0.35 })
  })
}

// packing peanuts: a heap to kick, and a few strays
function peanuts(m) {
  const nut = (c) => m.tube([[-0.045, 0, 0], [-0.015, 0.012, 0.02], [0.015, 0.012, -0.02], [0.045, 0, 0]], 0.026, { c, sides: 6, n: 6, flat: true, chip: 0.04, gloss: 0.1 })
  for (let i = 0; i < 34; i++) {
    const a = m.rand() * Math.PI * 2, r = Math.sqrt(m.rand()) * 0.42
    const y = 0.026 + Math.max(0, 0.16 - r * 0.38) * m.rand() * 1.6
    m.at([PILE.x + Math.cos(a) * r, y, PILE.z + Math.sin(a) * r * 0.7], { ry: m.rand() * 6, rx: (m.rand() - 0.5) * 1.2, rz: (m.rand() - 0.5) * 1.2 }, () => nut(PEANUTS[i % PEANUTS.length]))
  }
  for (const [x, z] of [[1.9, 1.15], [-1.9, 1.75], [0.4, 2.5], [2.1, 0.5], [-2.2, -0.9], [1.3, -1.6], [-0.3, 2.9], [3.5, 1.0]])
    m.at([x, 0.026, z], { ry: m.rand() * 6 }, () => nut(PEANUTS[Math.floor(m.rand() * PEANUTS.length)]))
}

// the window's light, seen in the dusty air on its way down to the floor
function sunbeam(m) {
  const to = day.sun.to
  const sideV = unit(cross([0, 1, 0], to))
  const upV = cross(to, sideV)
  const [x, , z, size] = SUN
  const onFloor = (a, b) => {
    const k = -(sideV[1] * a + upV[1] * b) * size / to[1]
    return [x + (sideV[0] * a + upV[0] * b) * size + to[0] * k, 0, z + (sideV[2] * a + upV[2] * b) * size + to[2] * k]
  }
  for (const s of [-1, 1]) {
    const c = s * 1.72
    const corners = [onFloor(c - 1.2, 2), onFloor(c + 1.2, 2), onFloor(c + 1.2, -2), onFloor(c - 1.2, -2)]
    m.beam({ from: corners.map((p) => [p[0] + to[0] * 9, p[1] + to[1] * 9, p[2] + to[2] * 9]), to: corners, c: '#ffe7bd', power: 0.13 })
  }
}

// ------------------------------------------------------------------ moving

export function play(built) {
  const { parts, group } = built
  built.on.set(0.95, 0.9, 1.15)
  const rand = mulberry(7)
  const real = () => performance.now() / 1000
  let now = real(), last = now
  const going = []
  const tween = (seconds, fn = () => {}) => new Promise((done) => going.push({ from: now, seconds, fn, done }))
  const srgb = (t) => ((t.colorSpace = THREE.SRGBColorSpace), t)
  const dot = srgb(new THREE.CanvasTexture(softDot()))
  const matcap = srgb(new THREE.CanvasTexture(matcapArt()))
  const v = new THREE.Vector3()
  const inGroup = (obj, p) => group.worldToLocal(obj.localToWorld(v.set(...p))).toArray()
  const cornersOf = (obj, [x0, y0, z0], [x1, y1, z1]) => () => {
    group.updateMatrixWorld(true)
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]].map((p) => inGroup(obj, p))
  }
  group.updateMatrixWorld(true)
  let poked = now // when someone last did something
  const state = { phase: 'up', progress: 0, ready: false, wants: false }

  // ---- the box, and everything that rides on it
  const { w, h, d } = BOX
  const box = parts.box
  const boxAt = box.position.clone(), boxQ = box.quaternion.clone()
  const flaps = ['front', 'back', 'left', 'right'].map((k) => {
    const f = parts['flap-' + k]
    box.attach(f)
    return { k, f, q: f.quaternion.clone(), a: 0, v: 0, open: 0 }
  })
  const setFlap = ({ k, f, q }, a) => {
    f.quaternion.copy(q)
    if (k === 'front') f.rotateX(a)
    else if (k === 'back') f.rotateX(-a)
    else if (k === 'left') f.rotateZ(a)
    else f.rotateZ(-a)
  }
  const pieni = parts.pieni
  box.attach(pieni)
  const pieniAt = pieni.position.clone(), pieniQ = pieni.quaternion.clone()
  const body = { y: 7, vy: 0, squash: 0, sv: 0, rx: 0, rz: 0, rv: [0, 0], shake: 0, hop: 0 }
  let peek = 0, peekGoal = 0, peekFrom = -99
  // its shadow on the rug: soft, and darker the nearer it comes
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.6), new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(shadowArt())), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))
  shadow.rotation.set(-Math.PI / 2, 0, BOX.turn)
  shadow.position.set(boxAt.x, 0.026, boxAt.z)
  group.add(shadow)

  // the packing tape: a strip along the seam, down both ends, that peels back
  const TAPE_L = FOLD + w + FOLD
  const N = 140
  const tapeGeo = new THREE.BufferGeometry()
  const tapePos = new Float32Array((N + 1) * 2 * 3), tapeNor = new Float32Array((N + 1) * 2 * 3), tapeUv = new Float32Array((N + 1) * 2 * 2)
  const idx = []
  for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * TAPE_L
    tapeUv.set([s / 1.5, 1, s / 1.5, 0], i * 4)
  }
  tapeGeo.setIndex(idx)
  tapeGeo.setAttribute('position', new THREE.BufferAttribute(tapePos, 3))
  tapeGeo.setAttribute('normal', new THREE.BufferAttribute(tapeNor, 3))
  tapeGeo.setAttribute('uv', new THREE.BufferAttribute(tapeUv, 2))
  const tapeMap = srgb(new THREE.CanvasTexture(tapeArt()))
  tapeMap.wrapS = THREE.RepeatWrapping
  const tapeMat = new THREE.MeshMatcapMaterial({ matcap, map: tapeMap, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
  const tape = new THREE.Mesh(tapeGeo, tapeMat)
  tape.frustumCulled = false
  box.add(tape)
  let peel = 0, rip = null // how far it has peeled; and once it tears off, where it flies
  const TOP = h + LIDS + 0.004, E = 0.004
  // where along the box `s` is, which way the tape runs there, and which way is out
  let seam = 0 // how far the flaps hold the middle up (the tape rides on them)
  function path(s) {
    if (s < FOLD) return [[-w / 2 - E, TOP - FOLD + s], [0, 1], [-1, 0]]
    if (s < FOLD + w) return [[-w / 2 + (s - FOLD), TOP + seam], [1, 0], [0, 1]]
    return [[w / 2 + E, TOP - (s - FOLD - w)], [0, -1], [1, 0]]
  }
  // The peeled part rolls up as it goes: a coil sitting on the box at the peel,
  // fatter the more there is of it, unwinding from there round to its free end.
  const GAP = 0.011, CORE = 0.055
  function layTape(time) {
    const ps = Math.min(peel, TAPE_L)
    const [[px, py], [tx, ty], [nx, ny]] = path(Math.max(0, ps - 1e-4))
    const R = Math.sqrt(CORE * CORE + 2 * GAP * ps)
    const [cx, cy] = [px + nx * R, py + ny * R]
    const wob = Math.sin(time * 2.3) * 0.02
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * TAPE_L
      let x, y
      if (s >= ps) {
        const [[ax, ay], , [bx, by]] = path(s)
        ;[x, y] = [ax, ay]
        tapeNor.set([bx, by, 0, bx, by, 0], i * 6)
      } else {
        const u = ps - s
        const th = (R - Math.sqrt(Math.max(0, R * R - 2 * GAP * u))) / GAP + wob * Math.min(1, u * 4)
        const r = R - GAP * th
        const [ox, oy] = [-nx * Math.cos(th) - tx * Math.sin(th), -ny * Math.cos(th) - ty * Math.sin(th)]
        ;[x, y] = [cx + ox * r, cy + oy * r]
        tapeNor.set([ox, oy, 0, ox, oy, 0], i * 6)
      }
      tapePos.set([x, y, -TAPE_W / 2, x, y, TAPE_W / 2], i * 6)
    }
    tapeGeo.attributes.position.needsUpdate = true
    tapeGeo.attributes.normal.needsUpdate = true
    tapeGeo.computeBoundingSphere()
  }

  // the sticky note on the front, that counts up
  const noteArt = Object.assign(document.createElement('canvas'), { width: 320, height: 320 })
  const noteMap = srgb(new THREE.CanvasTexture(noteArt))
  const note = new THREE.Group()
  note.position.set(0.98, 1.66, d / 2 + 0.012)
  note.rotation.z = -0.06
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66, 1, 6), new THREE.MeshBasicMaterial({ map: noteMap, color: 0xf2ecde, transparent: true }))
  paper.position.y = -0.33
  note.add(paper)
  box.add(note)
  let shown = -1, flutter = { a: 0, v: 0 }
  function drawNote(text, big) {
    const g = noteArt.getContext('2d')
    g.clearRect(0, 0, 320, 320)
    g.fillStyle = 'rgba(80, 50, 10, 0.2)'
    g.fillRect(14, 18, 300, 298)
    const grad = g.createLinearGradient(0, 0, 0, 320)
    grad.addColorStop(0, '#fff4a8')
    grad.addColorStop(1, '#f7df7a')
    g.fillStyle = grad
    g.fillRect(8, 8, 300, 296)
    g.fillStyle = 'rgba(200, 160, 40, 0.25)'
    g.fillRect(8, 8, 300, 34)
    letter(g, text, 158, 98, 46, NAVY, { font: 'hand', weight: 700, max: 270 })
    letter(g, big, 158, 210, 120, NAVY, { font: 'hand', weight: 700, max: 270 })
    noteMap.needsUpdate = true
  }
  drawNote('unpacking…', '0%')

  // ---- the rubber stamp, and her cities on the end of the box
  const stamp = parts.stamp, stampAt = stamp.position.clone(), stampQ = stamp.quaternion.clone()
  const stamped = []
  let stamping = false
  const SLOTS = [[0.22, 1.36, 0.1], [-0.62, 0.3, -0.08], [0.24, 0.84, -0.14], [-1.05, 1.52, 0.2], [0.62, 0.33, 0.07], [-0.32, 1.02, -0.2]]
  async function thump() {
    if (stamping || state.phase === 'opening' || state.phase === 'gone') return
    stamping = true
    const n = stamped.length
    const [sx, sy, tilt] = SLOTS[n % SLOTS.length]
    const place = places[n % places.length]
    // where it lands: on the end of the box, in the group's terms
    group.updateMatrixWorld(true)
    const hit = new THREE.Vector3(...inGroup(box, [sx, sy, d / 2 + 0.01]))
    const out = new THREE.Vector3(...inGroup(box, [sx, sy, d / 2 + 1])).sub(hit).normalize()
    const face = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), out.clone().negate())
    face.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), tilt))
    const from = stampAt.clone(), up = from.clone().add(new THREE.Vector3(0, 0.75, 0))
    const near = hit.clone().addScaledVector(out, 0.45).add(new THREE.Vector3(0, 0.2, 0))
    const press = hit.clone().addScaledVector(out, 0.0)
    const qa = stampQ.clone()
    // inked, up, across, and down hard
    await tween(0.16, (k) => stamp.position.copy(from).add(new THREE.Vector3(0, -0.03 * Math.sin(k * Math.PI), 0)))
    await tween(0.42, (k) => {
      const e = smooth(0, 1, k)
      stamp.position.copy(from).lerp(up, Math.sin(e * Math.PI * 0.5)).lerp(near, e * e)
      stamp.quaternion.slerpQuaternions(qa, face, e)
    })
    await tween(0.09, (k) => stamp.position.copy(near).lerp(press, k * k))
    const decal = cityStamp(place, n)
    decal.position.set(sx, sy, d / 2 + 0.007 + 0.0008 * (n % 6))
    decal.rotation.set(0, 0, tilt)
    box.add(decal)
    stamped.push(decal)
    if (stamped.length > SLOTS.length) {
      const old = stamped.shift()
      box.remove(old)
      old.material.map.dispose()
    }
    body.sv -= 3.2
    body.rv[1] += 0.9
    puff(hit.clone().addScaledVector(out, 0.05), 6, 0x8a7060, 0.25, 0.35)
    await tween(0.12, (k) => stamp.position.copy(press).lerp(near, smooth(0, 1, k)))
    await tween(0.5, (k) => {
      const e = smooth(0, 1, k)
      stamp.position.copy(near).lerp(up, e).lerp(from, e * e)
      stamp.quaternion.slerpQuaternions(face, qa, e)
    })
    stamp.position.copy(stampAt)
    stamp.quaternion.copy(stampQ)
    stamping = false
  }
  function cityStamp(p, n) {
    const c = Object.assign(document.createElement('canvas'), { width: 300, height: 200 })
    const g = c.getContext('2d')
    const ink = INKS[n % INKS.length]
    g.strokeStyle = g.fillStyle = ink
    g.lineWidth = 7
    if (n % 2) {
      g.beginPath()
      g.ellipse(150, 100, 140, 92, 0, 0, Math.PI * 2)
      g.stroke()
      g.lineWidth = 3
      g.beginPath()
      g.ellipse(150, 100, 124, 78, 0, 0, Math.PI * 2)
      g.stroke()
    } else {
      g.strokeRect(10, 14, 280, 172)
      g.lineWidth = 3
      g.strokeRect(22, 26, 256, 148)
    }
    letter(g, p.city, 150, 92, 52, ink, { caps: true, weight: 800, max: 220 })
    letter(g, `· ${p.country} ·`, 150, 140, 22, ink, { caps: true, track: 0.12, weight: 700, max: 200 })
    // a rubber stamp never inks evenly
    const r = mulberry(n * 31 + 7)
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.2 + r() * 0.7
      g.beginPath()
      g.ellipse(r() * 300, r() * 200, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, Math.PI * 2)
      g.fill()
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(c)), transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    return mesh
  }

  // ---- the ginger cat: looks where you point, and likes being petted
  const gHead = parts['ginger-head'], gHeadQ = gHead.quaternion.clone()
  const gTail = parts['ginger-tail'], gTailQ = gTail.quaternion.clone()
  const look = { yaw: 0, pitch: 0, vy: 0, vp: 0 }
  const gRest = [parts.ginger, gHead, gTail].map((p) => [p, p.position.clone()])
  let pointer = [0, 0], petted = -99, swish = 0
  addEventListener('pointermove', (e) => (pointer = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]))
  function pet() {
    petted = now
    swish = 1
    for (let i = 0; i < 3; i++) setTimeout(() => heartUp(new THREE.Vector3(...inGroup(gHead, [0, 0.3, 0.2]))), i * 160)
  }

  // ---- bubble wrap
  const bubbleList = Object.keys(parts).filter((k) => k.startsWith('bubble-')).map((k) => ({ mesh: parts[k], popped: -99, k: 1 }))
  let allPopped = -99
  function pop(b) {
    if (b.popped > 0) return
    b.popped = now
    const p = new THREE.Vector3(...inGroup(b.mesh, [0, 0.06, 0]))
    puff(p, 7, 0xeaf6ff, 0.5, 0.3, true)
    word(p, 'pop!')
    if (bubbleList.every((x) => x.popped > 0)) allPopped = now
  }

  // ---- bits that fly: packing peanuts that bounce and stay, confetti that flutters down
  const MAXN = 150, MAXC = 170
  const nutMesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.026, 0.06, 2, 6), new THREE.MeshMatcapMaterial({ matcap }), MAXN)
  const confMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshMatcapMaterial({ matcap, side: THREE.DoubleSide }), MAXC)
  for (const mesh of [nutMesh, confMesh]) {
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    group.add(mesh)
  }
  const nuts = [], confs = []
  const col = new THREE.Color()
  function fling(list, mesh, max, at, n, speed, colours, up = 1) {
    for (let i = 0; i < n; i++) {
      const it = list.length < max ? { i: list.length } : list.shift()
      const vv = new THREE.Vector3((rand() - 0.5) * 2, up * (0.8 + rand()), (rand() - 0.5) * 2).normalize().multiplyScalar(speed * (0.5 + rand() * 0.7))
      Object.assign(it, { p: at.clone().add(new THREE.Vector3((rand() - 0.5) * 0.3, 0, (rand() - 0.5) * 0.3)), v: vv, q: new THREE.Quaternion().random(), spin: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(14), rest: false })
      mesh.setColorAt(it.i, col.set(colours[Math.floor(rand() * colours.length)]))
      list.push(it)
      mesh.count = Math.max(mesh.count, list.length)
    }
    mesh.instanceColor.needsUpdate = true
  }
  const M = new THREE.Matrix4(), dq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), e3 = new THREE.Euler()
  function fly(list, mesh, dt, drag, g) {
    for (const it of list) {
      if (!it.rest) {
        it.v.y -= g * dt
        it.v.multiplyScalar(Math.exp(-drag * dt))
        it.p.addScaledVector(it.v, dt)
        e3.set(it.spin.x * dt, it.spin.y * dt, it.spin.z * dt)
        it.q.multiply(dq.setFromEuler(e3))
        if (it.p.y < 0.03) {
          it.p.y = 0.03
          if (Math.abs(it.v.y) > 0.5 && mesh === nutMesh) {
            it.v.y *= -0.35
            it.v.x *= 0.6
            it.v.z *= 0.6
            it.spin.multiplyScalar(0.5)
          } else {
            it.rest = true
            if (mesh === confMesh) it.q.setFromEuler(e3.set(-Math.PI / 2, 0, rand() * 6))
            else it.q.setFromEuler(e3.set(0, rand() * 6, Math.PI / 2))
          }
        }
      }
      mesh.setMatrixAt(it.i, M.compose(it.p, it.q, one))
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  // ---- puffs of dust, hearts and words: sprites from a pool
  const sprites = []
  const spriteOf = (map, color, blending = THREE.NormalBlending) => {
    let s = sprites.find((x) => !x.live && x.map === map)
    if (!s) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending }))
      s = { sp, map, live: false }
      sprites.push(s)
      group.add(sp)
    }
    s.sp.material.color.set(color)
    s.sp.material.blending = blending
    s.sp.material.rotation = 0
    s.twinkle = s.spin = s.wide = undefined
    s.live = true
    s.sp.visible = true
    return s
  }
  function puff(at, n, color, speed, size, bright = false) {
    for (let i = 0; i < n; i++) {
      const s = spriteOf(dot, color, bright ? THREE.AdditiveBlending : THREE.NormalBlending)
      Object.assign(s, { p: at.clone(), v: new THREE.Vector3((rand() - 0.5) * 2, rand() * 0.8, (rand() - 0.5) * 2).multiplyScalar(speed), born: now, life: 0.5 + rand() * 0.4, size: size * (0.6 + rand() * 0.6), grow: 1.8, fade: 0.55 })
    }
  }
  const heartMap = srgb(new THREE.CanvasTexture(heartArt()))
  function heartUp(at) {
    const s = spriteOf(heartMap, 0xffffff)
    Object.assign(s, { p: at.clone(), v: new THREE.Vector3((rand() - 0.5) * 0.3, 0.55, 0), born: now, life: 1.2, size: 0.2, grow: 0.4, fade: 1 })
  }
  const words = {}
  function word(at, text) {
    words[text] ??= srgb(new THREE.CanvasTexture(wordArt(text)))
    const s = spriteOf(words[text], 0xffffff)
    Object.assign(s, { p: at.clone().add(new THREE.Vector3((rand() - 0.5) * 0.1, 0.08, 0)), v: new THREE.Vector3((rand() - 0.5) * 0.2, 0.5, 0), born: now, life: 0.8, size: 0.16, grow: 0.6, fade: 1, wide: 2 })
  }

  // ---- motes of dust in the sunbeam
  const MOTES = 90
  const motePos = new Float32Array(MOTES * 3)
  const moteSeed = Array.from({ length: MOTES }, () => [rand(), rand(), rand(), rand()])
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(motePos, 3)), new THREE.PointsMaterial({ map: dot, size: 0.05, color: 0xffe9c4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  motes.frustumCulled = false
  group.add(motes)
  const to = new THREE.Vector3(...day.sun.to)

  // ---- light from inside, for when it opens
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffd58a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  glow.position.set(0, h * 0.75, 0)
  box.add(glow)
  const rays = new THREE.Group()
  rays.position.set(0, h * 0.7, 0)
  box.add(rays)
  const rayMat = new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(rayArt())), color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })
  for (let i = 0; i < 9; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 4), rayMat)
    ray.geometry.translate(0, 2, 0)
    ray.rotation.set((rand() - 0.5) * 0.7, (i / 9) * Math.PI, (rand() - 0.5) * 0.8)
    rays.add(ray)
  }
  let shine = 0

  // ---- what it does by itself while it waits
  async function rattle(hard = 1) {
    body.rv[0] += (rand() - 0.5) * 1.6 * hard
    body.rv[1] += (rand() < 0.5 ? -1 : 1) * 1.8 * hard
    body.hop = Math.max(body.hop, 0.6 * hard)
    for (const f of flaps) f.v += (1.5 + rand() * 2) * hard
  }
  function peekOut() {
    if (peel < FOLD + w / 2 + PEEK_X + 0.42 || state.phase !== 'waiting') return false
    peekGoal = 1
    peekFrom = now
    return true
  }
  function shake() {
    poked = now
    if (state.ready) return openNow()
    if (peek > 0.5) {
      peekGoal = 0
      return rattle(0.6)
    }
    rattle(1.2)
    // (she comes up once there is room between the flaps; till then she only says so)
    setTimeout(() => peekOut() || word(new THREE.Vector3(...inGroup(box, [PEEK_X, h + 0.35, 0.2])), 'mrrp?'), 220)
  }
  let nextAct = now + 3
  function act() {
    const kinds = ['rattle', 'stamp', 'peek', 'peek']
    const k = kinds[Math.floor(rand() * kinds.length)]
    if (k === 'stamp') thump()
    else if (k === 'peek') peekOut() || rattle(0.7)
    else rattle(0.7)
  }

  // ---- the end: tape off, flaps open, out it all comes
  let opener = null, landed = null
  let tremble = 0, leak = 0, jolt = 0, flashAt = -99, startled = -99
  const CONFETTI = ['#f0809f', '#2fb3ae', '#f5a52f', '#3fb56c', '#8f7ad6', '#ffd84a', '#ffffff']

  // light leaking out round the flaps, before it bursts
  const leakMat = new THREE.MeshBasicMaterial({ map: dot, color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  const seams = [[w * 1.1, 0.5, 0, 0], [0.45, d * 1.0, -w / 2 + 0.1, 0], [0.45, d * 1.0, w / 2 - 0.1, 0]].map(([sx, sz, x, z]) => {
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), leakMat)
    m2.rotation.x = -Math.PI / 2
    m2.scale.set(sx, sz, 1)
    m2.position.set(x, h + LIDS + 0.02, z)
    box.add(m2)
    return m2
  })
  // the flash, and a ring of light that runs out across the floor
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xfff1d0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  flash.position.set(0, h + 0.4, 0)
  box.add(flash)
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(ringArt())), color: 0xffd890, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  ring.rotation.x = -Math.PI / 2
  ring.position.set(boxAt.x, 0.035, boxAt.z)
  group.add(ring)
  // sparkles: little stars that twinkle as they float up
  const starMap = srgb(new THREE.CanvasTexture(starArt()))
  const SPARKS = [0xffe08a, 0xffffff, 0xffb3c8, 0xbfe9ff]
  function sparkle(at, n, spread = 0.4, speed = 0.8, big = 1) {
    for (let i = 0; i < n; i++) {
      const sp = spriteOf(starMap, SPARKS[Math.floor(rand() * SPARKS.length)], THREE.AdditiveBlending)
      const a = rand() * Math.PI * 2
      Object.assign(sp, { p: at.clone().add(new THREE.Vector3(Math.cos(a) * spread * rand(), (rand() - 0.3) * spread, Math.sin(a) * spread * rand())), v: new THREE.Vector3(Math.cos(a) * speed * 0.5 * rand(), speed * (0.4 + rand()), Math.sin(a) * speed * 0.5 * rand()), born: now, life: 1 + rand() * 0.9, size: (0.09 + rand() * 0.1) * big, grow: -0.6, fade: 1, twinkle: 8 + rand() * 14, spin: (rand() - 0.5) * 6 })
    }
  }
  function openNow() {
    state.wants = true
    opener?.()
  }
  async function burst() {
    state.phase = 'opening'
    peekGoal = 0
    // it builds up: the box shakes harder and harder, and light leaks out of its seams
    sfx.rumble(1.05)
    await tween(0.85, (k) => {
      tremble = k * k
      leak = smooth(0, 1, k)
      if (rand() < 0.25 + k * 0.5) flaps[Math.floor(rand() * 4)].v += 2 + k * 5
    })
    // the last of the tape zips off and flies
    const from = peel
    sfx.rip()
    await tween(0.22, (k) => (peel = lerp(from, TAPE_L + 0.01, k * k)))
    rip = { p: new THREE.Vector3(), v: new THREE.Vector3(1.6, 3.6, 0.6), r: 0, born: now }
    sfx.burst()
    tremble = 0
    // the flaps burst open, it hops, and the light and everything spill out
    body.sv -= 7
    body.hop = 1
    jolt = 1
    flashAt = now
    for (const f of flaps) f.v += f.k === 'left' || f.k === 'right' ? 11 : 16
    for (const f of flaps) f.open = f.k === 'left' || f.k === 'right' ? 2.15 : 2.35
    const mouth = new THREE.Vector3(...inGroup(box, [0, h + 0.1, 0]))
    fling(nuts, nutMesh, MAXN, mouth, 90, 4.6, PEANUTS)
    fling(confs, confMesh, MAXC, mouth, 170, 5.4, CONFETTI)
    puff(mouth, 22, 0xffe6b0, 1.8, 0.7, true)
    sparkle(mouth, 26, 0.6, 1.6)
    startled = now
    tween(1.6, (k) => (shine = Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) * (1.25 - 0.45 * smooth(0.6, 1, k))))
    tween(0.4, (k) => (leak = 1 - k))
    await tween(0.55)
    state.phase = 'open'
  }

  // ---- hand over to live.js: what it calls, and when
  built.delivery = {
    // where the shelf waits, shrunk: the bottom of the box, at the front
    nest(s) {
      group.updateMatrixWorld(true)
      return box.matrixWorld.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, BOX.t + 0.02, d / 2 - BOX.t - 0.1), new THREE.Quaternion(), new THREE.Vector3(s, s, s)))
    },
    drop() {
      state.phase = 'falling'
      body.y = 6
      body.vy = 0
      return new Promise((r) => (landed = r))
    },
    progress(k) {
      state.progress = Math.max(state.progress, clamp(k))
    },
    // everything is made: wait for a press, or a moment, then open
    async open({ wait = 1.4 } = {}) {
      state.ready = true
      while (state.phase === 'falling' || state.phase === 'up') await tween(0.05)
      while (peel < TAPE_L * 0.9) await tween(0.05)
      drawNote('ready!', 'open me')
      flutter.v += 6
      if (!state.wants) await Promise.race([tween(wait), new Promise((r) => (opener = r))])
      opener = null
      await burst()
    },
    // a trail of sparkles behind the shelf, somewhere in the world
    trail(at, n = 1) {
      sparkle(group.worldToLocal(at.clone()), n, 0.5, 0.7, 3)
    },
    // how hard the camera should shake just now
    get jolt() {
      return jolt
    },
    // the light from inside fades as the shelf comes out
    out(k) {
      shine = Math.max(shine * 0.9, 0.65 * (1 - k))
    },
    get busy() {
      return state.phase !== 'open'
    },
    // (for looking into, while it is being made)
    get state() {
      return { ...state, peel, peek, peekGoal, need: FOLD + w / 2 + PEEK_X + 0.42 }
    },
  }

  // ---- every frame
  function tick() {
    now = real()
    const dt = Math.min(0.05, now - last), real_dt = Math.min(0.3, now - last) // (the tape keeps time even when frames are slow)
    last = now
    for (let i = going.length - 1; i >= 0; i--) {
      const g = going[i]
      const k = clamp((now - g.from) / g.seconds)
      g.fn(k)
      if (k >= 1) going.splice(i, 1), g.done()
    }
    // falling in, landing
    if (state.phase === 'falling') {
      body.vy -= 26 * dt
      body.y += body.vy * dt
      if (body.y <= 0) {
        body.y = 0
        body.sv -= Math.min(9, -body.vy * 0.9)
        body.rv[0] += 0.6
        for (const f of flaps) f.v += 6 + rand() * 4
        state.phase = 'waiting'
        sfx.thud()
        setTimeout(() => landed?.(), 250)
        const at = new THREE.Vector3(...inGroup(box, [0, 0.05, 0]))
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.2], [0, -1.2]]) puff(at.clone().add(new THREE.Vector3(x * w * 0.5, 0, z * d * 0.5)), 3, 0xcfb69a, 0.7, 0.55)
        look.vy += 4
        swish = 1
        nextAct = now + 1.4
      }
    }
    // the tape peels as far as the work has got (never faster than it can be seen)
    if (state.phase === 'waiting' || state.phase === 'falling') {
      const goal = Math.min(state.progress, 0.97) * TAPE_L * (state.ready ? 1.0 : 0.92)
      peel += clamp(goal - peel, 0, real_dt * (state.ready ? 4.5 : 2.6))
      const pct = Math.round(Math.min(100, (peel / (TAPE_L * 0.92)) * 100))
      if (pct !== shown && !state.ready) {
        shown = pct
        drawNote('unpacking…', pct + '%')
      }
      if (state.phase === 'waiting' && now > nextAct) {
        if (now - poked > 2) act()
        nextAct = now + 2.4 + rand() * 1.8
      }
    }
    // the flaps: pushed up by Pieni, fluttering, or open
    for (const f of flaps) {
      const goal = f.open + (f.k === 'front' || f.k === 'back' ? peek * 0.42 : peek * 0.08)
      f.v += (-(f.a - goal) * (f.open ? 60 : 190) - f.v * (f.open ? 6 : 11)) * dt
      f.a += f.v * dt
      if (!f.open) f.a = Math.max(f.a, 0)
      setFlap(f, f.a)
    }
    seam = REACH * Math.sin(clamp(Math.max(flaps[0].a, flaps[1].a), 0, 1.2)) + 0.002
    if (!rip) layTape(now)
    else {
      rip.v.y -= 9 * dt
      rip.p.addScaledVector(rip.v, dt)
      rip.r += dt * 5
      tape.position.copy(rip.p)
      tape.rotation.set(rip.r * 0.3, 0, -rip.r)
      tapeMat.opacity = 0.94 * (1 - clamp((now - rip.born) / 0.9))
      tape.visible = tapeMat.opacity > 0.01
    }
    // the box: springs for its squash and its wobble
    body.sv += (-body.squash * 220 - body.sv * 14) * dt
    body.squash += body.sv * dt
    for (const j of [0, 1]) {
      const a = j ? 'rz' : 'rx'
      body.rv[j] += (-body[a] * 160 - body.rv[j] * 9) * dt
      body[a] += body.rv[j] * dt
    }
    body.hop = Math.max(0, body.hop - dt * 3.2)
    const hopY = Math.sin(body.hop * Math.PI) * 0.12 * body.hop
    box.position.copy(boxAt)
    box.position.y += body.y + hopY
    box.quaternion.copy(boxQ)
    box.rotateX(body.rx * 0.05 + (rand() - 0.5) * 0.05 * tremble)
    box.rotateZ(body.rz * 0.06 + (rand() - 0.5) * 0.07 * tremble)
    box.position.x += (rand() - 0.5) * 0.06 * tremble
    box.position.y += rand() * 0.04 * tremble
    leakMat.opacity = Math.min(1, leak * 1.4 * (0.75 + 0.25 * Math.sin(now * 37)))
    if (leak > 0.3 && rand() < leak * 0.5) sparkle(new THREE.Vector3(...inGroup(box, [(rand() - 0.5) * w, h + 0.08, (rand() - 0.5) * 0.2])), 1, 0.1, 0.5)
    for (const m2 of seams) m2.visible = leak > 0.01
    const ft = now - flashAt
    flash.material.opacity = ft < 0.6 ? Math.exp(-ft * 6) * 1.1 : 0
    flash.scale.setScalar(4 + ft * 14)
    ring.material.opacity = ft < 1 ? (1 - ft) ** 1.5 * 0.9 : 0
    ring.scale.setScalar(0.8 + ft * 9)
    jolt *= Math.exp(-dt * 5)
    shadow.material.opacity = 1 / (1 + Math.max(0, body.y + hopY) * 0.9)
    shadow.scale.setScalar(1 + Math.max(0, body.y) * 0.12)
    const sq = clamp(body.squash * 0.02, -0.18, 0.18)
    box.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5)
    // Pieni: up, a look round, down again
    if (peekGoal && now - peekFrom > 2.3) peekGoal = 0
    peek += (peekGoal - peek) * (1 - Math.exp(-dt * (peekGoal ? 7 : 9)))
    pieni.visible = peek > 0.01
    pieni.position.copy(pieniAt)
    pieni.position.y -= (1 - smooth(0, 1, peek)) * 0.8
    pieni.quaternion.copy(pieniQ)
    pieni.rotateZ(Math.sin((now - peekFrom) * 5) * 0.12 * peek)
    pieni.rotateY(Math.sin((now - peekFrom) * 1.7) * 0.35 * peek)
    // the sticky note flutters
    flutter.v += (-flutter.a * 90 - flutter.v * 5 + Math.sin(now * 1.7) * 2.2) * dt
    flutter.a += flutter.v * dt
    note.rotation.x = -Math.abs(flutter.a) * 0.18 - 0.03
    // the ginger cat looks where you point (or at Pieni), and its tail swishes
    const st = now - startled
    const [ty, tp] = st < 6 ? [st < 0.5 ? 0.9 : 0.75, st < 0.5 ? 0.1 : -0.55 - Math.min(0.25, st * 0.08)] : peek > 0.5 ? [0.75, -0.15] : now - petted < 1.2 ? [0.1, -0.35] : [-pointer[0] * 0.6 + 0.15, pointer[1] * 0.25]
    const jump = st < 0.55 ? Math.sin((st / 0.55) * Math.PI) * 0.32 : 0
    for (const [part, at] of gRest) part.position.set(at.x, at.y + jump, at.z)
    if (st > 0 && st < 0.05) swish = 1.5
    look.vy += (-(look.yaw - ty) * 40 - look.vy * 7) * dt
    look.vp += (-(look.pitch - tp) * 40 - look.vp * 7) * dt
    look.yaw += look.vy * dt
    look.pitch += look.vp * dt
    gHead.quaternion.copy(gHeadQ)
    gHead.rotateY(look.yaw)
    gHead.rotateX(look.pitch)
    if (now - petted < 1.2) gHead.rotateZ(Math.sin((now - petted) * 9) * 0.12 * (1.2 - (now - petted)))
    swish = Math.max(0, swish - dt * 0.6)
    gTail.quaternion.copy(gTailQ)
    gTail.rotateX(Math.sin(now * (2 + swish * 6)) * (0.06 + swish * 0.25))
    gTail.rotateZ(Math.sin(now * 1.3) * 0.05)
    // bubbles flatten when popped; a whole sheet popped comes back after a bit
    for (const b of bubbleList) {
      const t = now - b.popped
      const flat = b.popped > 0 ? 0.22 + 0.2 * Math.exp(-t * 9) * Math.cos(t * 40) : 1
      b.k += (flat - b.k) * (1 - Math.exp(-dt * 30))
      b.mesh.scale.set(1 + (1 - b.k) * 0.12, b.k, 1 + (1 - b.k) * 0.12)
    }
    if (allPopped > 0 && now - allPopped > 2.5) {
      allPopped = -99
      bubbleList.forEach((b, i) => setTimeout(() => (b.popped = -99), i * 60))
    }
    // flying bits
    fly(nuts, nutMesh, dt, 0.4, 9)
    fly(confs, confMesh, dt, 2.6, 4)
    for (const s of sprites) {
      if (!s.live) continue
      const t = (now - s.born) / s.life
      if (t >= 1) {
        s.live = false
        s.sp.visible = false
        continue
      }
      s.p.addScaledVector(s.v, dt)
      s.v.multiplyScalar(Math.exp(-dt * 2))
      s.sp.position.copy(s.p)
      const k = s.size * (1 + s.grow * t)
      s.sp.scale.set(k * (s.wide ?? 1), k, 1)
      s.sp.material.opacity = (1 - t) * s.fade * (s.twinkle ? 0.55 + 0.45 * Math.sin(now * s.twinkle + s.born * 7) : 1)
      if (s.spin) s.sp.material.rotation += s.spin * dt
    }
    // dust turning over in the sunbeam
    for (let i = 0; i < MOTES; i++) {
      const [a, b, c, e] = moteSeed[i]
      const along = (a + now * 0.012 * (0.5 + e)) % 1
      const p = new THREE.Vector3(SUN[0] + (b - 0.5) * 3.2, 0.3, SUN[2] + (c - 0.5) * 2.2).addScaledVector(to, along * 5)
      motePos.set([p.x + Math.sin(now * 0.4 + e * 9) * 0.15, p.y + Math.sin(now * 0.3 + a * 7) * 0.1, p.z], i * 3)
    }
    motes.geometry.attributes.position.needsUpdate = true
    motes.material.opacity = 0.55 + 0.25 * Math.sin(now * 0.7)
    // light from inside
    glow.material.opacity = shine * 0.9
    glow.scale.setScalar(1.5 + shine * 2.6)
    rayMat.opacity = shine * 0.55
    rays.rotation.y = now * 0.4
    rays.scale.setScalar(0.4 + shine * 0.8)
  }

  const spots = [
    {
      label: 'the delivery box: give it a shake (or open it, when it is ready)',
      corners: cornersOf(box, [-w / 2, 0, -d / 2], [w / 2, h + 0.1, d / 2]),
      visible: () => state.phase === 'waiting',
      hover: (on) => on && (flaps[0].v += 1.5),
      press: shake,
    },
    {
      label: 'the sticky note: how far along it is',
      corners: cornersOf(paper, [-0.33, -0.33, 0], [0.33, 0.33, 0.02]),
      visible: () => state.phase === 'waiting',
      press: () => {
        poked = now
        flutter.v += 9
        if (state.ready) openNow()
      },
    },
    {
      label: 'the ginger cat: pet it',
      corners: cornersOf(gHead, [-0.5, -0.4, -0.4], [0.5, 0.6, 0.5]),
      visible: () => state.phase !== 'gone',
      press: () => ((poked = now), pet()),
    },
    {
      label: 'the rubber stamp: stamp one of her cities on the box',
      corners: cornersOf(stamp, [-0.22, 0, -0.16], [0.22, 0.42, 0.16]),
      visible: () => state.phase === 'waiting' && !stamping,
      press: () => ((poked = now), thump()),
    },
    {
      label: 'the packing peanuts: kick them',
      corners: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [PILE.x + (i & 1 ? 0.45 : -0.45), i & 2 ? 0.25 : 0, PILE.z + (i & 4 ? 0.32 : -0.32)]),
      press: () => {
        poked = now
        fling(nuts, nutMesh, MAXN, new THREE.Vector3(PILE.x, 0.1, PILE.z), 14, 2.6, PEANUTS)
        puff(new THREE.Vector3(PILE.x, 0.05, PILE.z), 4, 0xcfb69a, 0.5, 0.35)
      },
    },
    ...bubbleList.map((b, i) => ({
      label: `a bubble of the bubble wrap (${i + 1}): pop it`,
      corners: cornersOf(b.mesh, [-0.12, 0, -0.12], [0.12, 0.09, 0.12]),
      visible: () => b.popped < 0 && state.phase !== 'gone',
      press: () => ((poked = now), pop(b)),
    })),
  ]
  return { tick, spots }
}

// ------------------------------------------------------------------ drawings

function shadowArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 })
  const g = c.getContext('2d')
  g.filter = 'blur(9px)'
  g.fillStyle = 'rgba(70, 38, 18, 0.62)'
  g.fillRect(24, 26, 80, 76)
  return c
}
function ringArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(128, 128, 60, 128, 128, 128)
  s.addColorStop(0, 'rgba(255, 255, 255, 0)')
  s.addColorStop(0.75, 'rgba(255, 255, 255, 0.9)')
  s.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = s
  g.fillRect(0, 0, 256, 256)
  return c
}
// a four-pointed sparkle
function starArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(32, 32, 0, 32, 32, 30)
  s.addColorStop(0, 'rgba(255, 255, 255, 1)')
  s.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = s
  g.beginPath()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 5 : 31, a = (i * Math.PI) / 4
    g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r)
  }
  g.fill()
  return c
}
function softDot() {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  s.addColorStop(0, 'rgba(255, 255, 255, 1)')
  s.addColorStop(0.3, 'rgba(255, 255, 255, 0.45)')
  s.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = s
  g.fillRect(0, 0, 64, 64)
  return c
}
// how a soft, round thing in the room's light looks, every way it can face
function matcapArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(46, 38, 4, 64, 64, 66)
  s.addColorStop(0, '#ffffff')
  s.addColorStop(0.55, '#fbf6ef')
  s.addColorStop(0.88, '#d9cbbb')
  s.addColorStop(1, '#a8978a')
  g.fillStyle = s
  g.fillRect(0, 0, 128, 128)
  return c
}
// brown packing tape, printed along its length
function tapeArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 128 })
  const g = c.getContext('2d')
  g.fillStyle = '#f59bb5'
  g.fillRect(0, 0, 512, 128)
  for (let x = 0; x < 512; x += 3) {
    g.fillStyle = `rgba(255, 255, 255, ${0.02 + ((x * 7919) % 13) / 220})`
    g.fillRect(x, 0, 1, 128)
  }
  g.fillStyle = '#fff4f6'
  g.fillRect(0, 8, 512, 7)
  g.fillRect(0, 113, 512, 7)
  letter(g, 'handle with love', 180, 64, 34, NAVY, { caps: true, track: 0.1, weight: 800 })
  heartAt(g, 400, 62, 16, '#ffffff')
  heartAt(g, 470, 62, 9, '#ffffff')
  return c
}
function heartArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  heartAt(c.getContext('2d'), 32, 30, 20, '#ff6f96')
  return c
}
function wordArt(text) {
  const c = Object.assign(document.createElement('canvas'), { width: 160, height: 80 })
  const g = c.getContext('2d')
  g.lineJoin = 'round'
  g.font = `700 50px "Shelf Hand", cursive`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = 9
  g.strokeStyle = '#ffffff'
  g.strokeText(text, 80, 42)
  g.fillStyle = text === 'pop!' ? '#2f7fd9' : '#e0577f'
  g.fillText(text, 80, 42)
  return c
}
function rayArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 128 })
  const g = c.getContext('2d')
  const s = g.createLinearGradient(0, 128, 0, 0)
  s.addColorStop(0, 'rgba(255, 255, 255, 1)')
  s.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = s
  g.beginPath()
  g.moveTo(16, 128)
  g.lineTo(0, 0)
  g.lineTo(32, 0)
  g.fill()
  return c
}
