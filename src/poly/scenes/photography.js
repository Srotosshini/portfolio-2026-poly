// Photography, low-poly: the velvet reel room, as a tiny picture palace at
// night. A gold arch with marquee bulbs round the front, red velvet curtains,
// her two cats in the front row. Inside, a strip of film runs between two big reels with
// her photos held on it by photo corners. Wind it along (drag it, scroll, use
// the arrow keys, or press a reel); press a photo and it flies up into the
// projector on its shelf as a slide, the house lights go down, and it is thrown
// big onto the screen, with its page on the paper card. Left alone, the curtains
// now and then close, the slide changes behind them, and they open on another
// photo. The screen rolls up, the marquee lights run, and there is popcorn.
// The cats turn round when pressed, the empty seats tip up, and an instant
// camera by the front row takes a picture of you (well, of the photo that is up).
import * as THREE from 'three'
import { circle, clamp, lerp, mix, mulberry, rect, shade, smooth, star } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { drape, foldAt } from '../parts.js'
import { letter } from '../type.js'
import { GINGER, PIENI, head, tail } from '../cats.js'
import { boxes, site } from '../../data/projects.js'

const { w: W, h: H, d: D } = cell('photography')
export const atlas = 2048

const C = {
  velvet: '#d02a44',
  crease: '#741328',
  side: '#9e1d39',
  sideDark: '#470a1b',
  wall: '#3e1631',
  gold: '#f0b648',
  goldDark: '#b97d2a',
  ceiling: '#1d1c44',
  star: '#fff1c2',
  carpet: '#8c1932',
  cream: '#fff5e4',
  black: '#19131f',
  film: '#262030',
  navy: '#27336e',
  pink: '#ff6fa8',
  lime: '#dff05a',
  bulb: '#ffd98a',
}

// ---- where things are (the room is W wide, H high, D deep; its floor is y = 0
// and its opening z = 0)
const ARCH = { side: 0.13, band: 0.27, z: -0.06, deep: 0.06 } // the gold arch across the front
const CURTAIN_Z = -0.19
const PLEATS = 10
const FILM = { y: 0.63, z: -1.06, h: 0.42 } // the middle of the strip of film
const FRAME = 0.5 // from one photo on it to the next
const PRINT = { w: 0.4, h: 0.27 } // the most room a print has; it keeps its own shape in this
const REEL = { x: 1.43, r: 0.37, z: 0.07 } // reel centres either side, and how far in front of the film
const ROLL = { min: 0.1, max: 0.3 } // the film wound on a reel, empty to full
const SPIN = 0.3 // film moved per radian a reel turns
const SCREEN = { w: 1.84, h: 0.98, top: 1.95, z: -D + 0.09 }
const SHELF = { x: -1.5, y: 1.1, z: -0.66 } // the projector's shelf, on the left wall
const AIM = Math.atan2(-(SCREEN.z - SHELF.z), -SHELF.x) // which way the projector faces
const POSTER = { x: 1.44, y: 1.5, z: -D + 0.02, w: 0.46, h: 0.66 }
const BUCKET = [1.02, 0, -0.34]
const ROW = { z: -0.44, x: [-0.54, -0.18, 0.18, 0.54] } // a front row of seats
const CATS = [[1, PIENI, 'pieni', '#fffaf3', 1], [2, GINGER, 'ginger', '#eda558', -1]] // who sits where, and which way they turn
const PICTURE = { w: SCREEN.w * 0.9, h: SCREEN.h * 0.86, y: SCREEN.top - SCREEN.h / 2 } // the most a projected picture takes
const HEAD = 0.37 // how high the cats' heads are, over the seat backs
const CAMERA = { at: [-1.04, 0, -0.27], ry: 0.5 } // an instant camera on a little tripod, turned to you
const WOOD = '#5e321f'

export function build(m) {
  rim(m, W, H, D)
  room(m)
  stage(m)
  screen(m)
  for (const s of [-1, 1]) m.at([s * REEL.x, 0, FILM.z], {}, () => reel(m, s))
  projector(m)
  const [a, b] = [PICTURE.w / 2, PICTURE.h / 2]
  const z = SCREEN.z + 0.01
  m.beam({ from: m.spots.lens.at, to: [[-a, PICTURE.y - b, z], [a, PICTURE.y - b, z], [a, PICTURE.y + b, z], [-a, PICTURE.y + b, z]], c: '#ffeec2', power: 0.7 })
  poster(m)
  bucket(m)
  seats(m)
  camera(m)
  curtains(m)
  arch(m)
  // the lights you do not see: one behind the arch, and the warm wash it gives
  m.light({ at: [0, H - 0.06, -0.12], dir: [0, -0.6, -0.8], w: W - 0.6, h: 0.06, c: '#ffc9a8', power: 1.05, rays: 40 })
  tape(m, boxes.find((b) => b.id === 'photography').label, W, { turn: 0.012 })
}

export const around = (m) => niche(m, 'photography')

// ------------------------------------------------------------------- the room

function room(m) {
  // the back wall: dark plum, with gold art deco fans on it, faintly
  const wall = m.drawing(W, H, 110, (g, a, b) => deco(g, a, b), C.wall)
  m.plane(W, H, { at: [0, 0, -D], c: '#ffffff', uv: wall, bounce: C.wall, grid: 0.3 })
  // the side walls hang in velvet
  m.twice(() => m.at([-W / 2, 0, 0], { ry: Math.PI / 2 }, () => drape(m, D, H, { c: C.side, dark: C.sideDark, folds: 7, deep: 0.05, rows: 10 })))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: C.ceiling, grid: 0.4 })
  // the carpet: deep red, with a gold pattern
  const carpet = m.drawing(W, D, 110, (g, a, b) => rug(g, a, b), C.carpet)
  m.floor(W, D, { at: [0, 0.001, -D / 2], c: '#ffffff', uv: carpet, bounce: C.carpet, grid: 0.3 })
  // a fan of a lamp on each side wall, throwing its light up the velvet
  m.twice(() =>
    m.at([-W / 2 + 0.05, 1.58, -1.02], { ry: Math.PI / 2 }, () => {
      m.extrude(circle(0.13, 12, 0, Math.PI), 0.05, { at: [0, 0, 0], c: '#fff1d6', glow: 1.6, r: 0.02, seg: 2 })
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * (i + 0.5)) / 5
        m.box(0.008, 0.13, 0.012, { mid: true, at: [Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0.052], rz: a - Math.PI / 2, c: C.gold, r: 0.003, seg: 1 })
      }
      m.box(0.3, 0.02, 0.06, { at: [0, -0.02, 0.03], c: C.gold, r: 0.008, seg: 1, gloss: 0.6 })
    }),
  )
  for (const s of [-1, 1]) m.light({ at: [s * (W / 2 - 0.12), 1.66, -1.02], dir: [-s * 0.3, 1, 0], w: 0.2, h: 0.08, c: '#ffcf96', power: 0.32, rays: 30 })
}

// fans and lines, faint gold on plum
function deco(g, a, b) {
  const s = g.createLinearGradient(0, 0, 0, b)
  s.addColorStop(0, '#2a0e22')
  s.addColorStop(0.55, C.wall)
  s.addColorStop(1, '#4a1b38')
  g.fillStyle = s
  g.fillRect(0, 0, a, b)
  const k = a / W // pixels to a unit
  g.strokeStyle = 'rgba(240, 182, 72, 0.16)'
  g.lineWidth = Math.max(1, k * 0.008)
  for (let row = 0; row < 6; row++)
    for (let col = -1; col < 12; col++) {
      const x = (col + (row % 2) * 0.5) * k * 0.42, y = b - row * k * 0.42
      for (const r of [0.08, 0.14, 0.2]) {
        g.beginPath()
        g.arc(x, y, r * k, Math.PI, Math.PI * 2)
        g.stroke()
      }
      for (let i = 1; i < 6; i++) {
        const t = Math.PI + (Math.PI * i) / 6
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + Math.cos(t) * 0.2 * k, y + Math.sin(t) * 0.2 * k)
        g.stroke()
      }
    }
  // pinstripes either side of the screen
  g.fillStyle = 'rgba(240, 182, 72, 0.35)'
  for (const x of [-1.3, -1.26, 1.26, 1.3]) g.fillRect((x + W / 2) * k, b * 0.08, Math.max(1, k * 0.012), b * 0.86)
}

function rug(g, a, b) {
  g.fillStyle = C.carpet
  g.fillRect(0, 0, a, b)
  const k = a / W
  const step = 0.3 * k
  for (let y = step / 2; y < b + step; y += step)
    for (let x = ((y / step) % 2) * step * 0.5; x < a + step; x += step) {
      g.fillStyle = '#771429'
      g.beginPath()
      g.moveTo(x, y - step * 0.42)
      g.lineTo(x + step * 0.42, y)
      g.lineTo(x, y + step * 0.42)
      g.lineTo(x - step * 0.42, y)
      g.fill()
      g.fillStyle = 'rgba(232, 172, 70, 0.75)'
      g.beginPath()
      g.arc(x, y, step * 0.07, 0, 7)
      g.fill()
    }
  // a border all round
  g.strokeStyle = 'rgba(232, 172, 70, 0.8)'
  g.lineWidth = k * 0.025
  g.strokeRect(k * 0.12, k * 0.06, a - k * 0.24, b - k * 0.12)
}

// a little stage under the screen, with footlights along its edge
function stage(m) {
  const [w, h, d] = [2.5, 0.13, 0.3]
  const z = -D + d / 2
  m.box(w, h, d, { at: [0, 0, z], c: '#5b1a30', r: 0.015, seg: 1, grid: 0.3 })
  m.box(w + 0.03, 0.022, d + 0.02, { at: [0, h, z], c: '#7e4d2c', r: 0.008, seg: 1, gloss: 0.4, grid: 0.3 })
  m.box(w + 0.04, 0.02, 0.02, { at: [0, h - 0.035, -D + d + 0.006], c: C.gold, r: 0.006, seg: 1, gloss: 0.6, grid: 0.3 })
  for (let i = 0; i < 11; i++)
    m.at([lerp(-1.1, 1.1, i / 10), h + 0.022, -D + d - 0.035], {}, () => {
      m.box(0.08, 0.03, 0.04, { c: C.black, r: 0.01, seg: 1 })
      m.ball([0.024, 0.016, 0.016], { at: [0, 0.034, 0.01], c: '#fff1c8', glow: 2.2, detail: 1 })
    })
  m.light({ at: [0, h + 0.07, -D + d - 0.02], dir: [0, 0.78, -0.62], w: 2.3, h: 0.05, c: '#ffcf8a', power: 0.45, rays: 40 })
}

// the screen, in its black masking and gold edge; it rolls up from the bottom
function screen(m) {
  const { w, h, top, z } = SCREEN
  const mid = top - h / 2
  m.at([0, mid, z - 0.02], {}, () => {
    m.frame(w + 0.26, h + 0.24, 0.13, 0.03, { c: C.black, r: 0.01 })
    m.frame(w + 0.36, h + 0.34, 0.05, 0.045, { c: C.gold, r: 0.014, gloss: 0.6 })
  })
  m.part('screen', [0, top, z], { cast: false }, () => {
    m.box(w, h, 0.012, { at: [0, -h, 0], c: '#f3f0ea', glow: 0.16, group: 0, r: 0.004, seg: 1, grid: 0.2 })
    m.box(w + 0.03, 0.024, 0.024, { mid: true, at: [0, -h, 0.008], c: C.black, r: 0.009, seg: 1 })
  })
  m.light({ at: [0, mid, z + 0.06], dir: [0, 0, 1], w: w * 0.8, h: h * 0.7, c: '#eceeff', power: 0.4, rays: 50, group: 0 })
}

// ------------------------------------------------------------------- the film

// One side of a reel: five round holes in it. It is five slices, cut through the
// middle of each hole.
function flange(m, R, o) {
  const [rc, rh, r0] = [R * 0.585, R * 0.215, R * 0.1]
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2, b = a + (Math.PI * 2) / 5
    const on = (q, r) => [Math.cos(q) * r, Math.sin(q) * r]
    const hole = (q, from, to) => Array.from({ length: 8 }, (_, k) => {
      const t = q + lerp(from, to, k / 7)
      const [x, y] = on(q, rc)
      return [x + Math.cos(t) * rh, y + Math.sin(t) * rh]
    })
    m.extrude([
      on(a, r0), ...hole(a, Math.PI, 0), on(a, R),
      ...Array.from({ length: 6 }, (_, k) => on(lerp(a, b, (k + 1) / 7), R)),
      on(b, R), ...hole(b, Math.PI * 2, Math.PI), on(b, r0),
    ], 0.022, { ...o, r: 0, back: true })
  }
}

// a reel on its stand; the right one has the crank
function reel(m, side) {
  const { y } = FILM
  const R = REEL.r
  // a stepped gold plinth, and a post up to the axle
  m.box(0.62, 0.05, 0.4, { at: [0, 0, 0.02], c: C.black, r: 0.02, seg: 2 })
  m.box(0.52, 0.045, 0.32, { at: [0, 0.05, 0.02], c: C.gold, r: 0.016, seg: 2, gloss: 0.6 })
  m.box(0.34, 0.04, 0.22, { at: [0, 0.095, 0.02], c: C.black, r: 0.014, seg: 2 })
  m.cyl(0.05, 0.034, y - 0.12, { at: [0, 0.13, -0.03], c: C.gold, sides: 10, r: 0.01, gloss: 0.6 })
  m.at([0, y, -0.03], { rx: Math.PI / 2 }, () => m.cyl(0.03, 0.03, REEL.z + 0.06, { c: C.gold, sides: 8, r: 0.006, gloss: 0.7 }))
  const name = side < 0 ? 'left' : 'right'
  m.part('reel-' + name, [0, y, REEL.z], () => {
    m.at([0, 0, -0.058], {}, () => flange(m, R, { c: shade(C.cream, 0.92), gloss: 0.45 }))
    m.at([0, 0, 0.036], {}, () => flange(m, R, { c: C.cream, gloss: 0.45 }))
    m.at([0, 0, 0.03], { rx: Math.PI / 2 }, () => {
      m.cyl(0.09, 0.084, 0.05, { c: C.pink, sides: 14, r: 0.012, flat: true, gloss: 0.4 })
      m.cyl(0.026, 0.026, 0.07, { c: C.gold, sides: 8, r: 0.005, flat: true, gloss: 0.6 })
    })
  })
  // what film is on it (it grows and shrinks as the film winds)
  m.part('roll-' + name, [0, y, REEL.z], () =>
    m.at([0, 0, -0.036], { rx: Math.PI / 2 }, () => m.cyl(ROLL.max, ROLL.max, 0.072, { c: C.film, sides: 28, r: 0, flat: true, chip: 0.05, gloss: 0.55 })),
  )
  if (side > 0)
    m.part('crank', [0, y, REEL.z + 0.07], () => {
      m.box(0.3, 0.05, 0.02, { mid: true, at: [0.12, 0, 0], c: C.cream, r: 0.01 })
      m.at([0.25, 0, 0.005], { rx: Math.PI / 2 }, () => m.cyl(0.03, 0.038, 0.075, { c: C.lime, sides: 12, r: 0.012, flat: true, gloss: 0.4 }))
    })
}

// ------------------------------------------------------------------- the projector

// up on a shelf on the left wall, turned to the screen: a little film projector
// with two reels on its arms and a slot on top for slides
function projector(m) {
  const { x, y, z } = SHELF
  const left = -W / 2
  const right = x + 0.34
  m.box(right - left, 0.04, 0.46, { at: [(left + right) / 2, y, z], c: '#6a3a26', r: 0.012, seg: 1, gloss: 0.35 })
  m.box(right - left, 0.016, 0.02, { at: [(left + right) / 2, y + 0.012, z + 0.23], c: C.gold, r: 0.005, seg: 1, gloss: 0.6 })
  for (const dz of [-0.16, 0.16]) m.extrude([[0, 0], [0, -0.26], [0.3, 0]], 0.024, { at: [left, y, z + dz - 0.012], c: C.gold, r: 0.006, seg: 1, gloss: 0.6 })
  m.at([x, y + 0.04, z], { ry: AIM }, () => {
    for (const [fx, fz] of [[-0.12, 0.07], [0.12, 0.07], [-0.12, -0.07], [0.12, -0.07]]) m.cyl(0.022, 0.026, 0.03, { at: [fx, 0, fz], c: C.black, sides: 8, r: 0.005 })
    m.box(0.32, 0.18, 0.17, { at: [0, 0.03, 0], c: C.navy, r: 0.035, seg: 3, gloss: 0.45 })
    m.box(0.326, 0.045, 0.176, { at: [0, 0.1, 0], c: C.cream, r: 0.02, seg: 2, gloss: 0.35 })
    // the lamp house at the back, with fins and a chimney
    m.box(0.12, 0.2, 0.15, { at: [-0.2, 0.03, 0], c: C.cream, r: 0.03, seg: 2, gloss: 0.3 })
    for (let i = 0; i < 4; i++) m.box(0.1, 0.012, 0.155, { at: [-0.2, 0.07 + i * 0.035, 0], c: shade(C.cream, 0.82), r: 0.004, seg: 1 })
    m.cyl(0.032, 0.03, 0.08, { at: [-0.2, 0.23, 0], c: C.black, sides: 10, r: 0.008 })
    m.cyl(0.046, 0.046, 0.016, { at: [-0.2, 0.3, 0], c: C.black, sides: 10, r: 0.006 })
    // the slot a slide drops into
    m.box(0.13, 0.012, 0.11, { at: [0, 0.21, 0], c: C.cream, r: 0.005, seg: 1 })
    m.box(0.1, 0.006, 0.012, { at: [0, 0.222, 0], c: C.black, r: 0.002, seg: 1 })
    m.spot('slot', [0, 0.23, 0])
    // the lens, tipped up a little to the screen
    m.at([0.15, 0.13, 0], { rz: -Math.PI / 2 + 0.1 }, () => {
      m.cyl(0.06, 0.06, 0.06, { c: C.navy, sides: 16, r: 0.01, flat: true, gloss: 0.5 })
      m.cyl(0.048, 0.054, 0.11, { at: [0, 0.05, 0], c: '#d7dbe8', sides: 16, r: 0.01, flat: true, gloss: 0.85 })
      m.lathe([[0.044, 0.158], [0.03, 0.166], [0, 0.17]], { c: '#fff6cf', sides: 14, glow: 2.8, group: 0 })
      m.spot('lens', [0, 0.18, 0])
    })
    // the arms and their reels
    for (const [from, to, name] of [[[0.06, 0.2, 0], [0.11, 0.47, -0.02], 'a'], [[-0.09, 0.2, 0], [-0.17, 0.43, -0.02], 'b']]) {
      m.tube([from, to], 0.011, { c: '#d7dbe8', sides: 6, n: 2, gloss: 0.85 })
      m.part('pro-reel-' + name, to, () => {
        m.at([0, 0, -0.02], {}, () => flange(m, 0.13, { c: C.pink, gloss: 0.45 }))
        m.at([0, 0, 0.012], {}, () => flange(m, 0.13, { c: C.pink, gloss: 0.45 }))
        m.at([0, 0, -0.02], { rx: Math.PI / 2 }, () => m.cyl(0.075, 0.075, 0.034, { at: [0, -0.002, 0], c: C.film, sides: 16, r: 0, flat: true, gloss: 0.5 }))
      })
    }
  })
  const lens = m.spots.lens.at
  m.light({ at: [lens[0] + 0.03, lens[1], lens[2] - 0.02], r: 0.05, c: '#fff0c4', power: 0.05, halo: 0.42, rays: 12, group: 0 })
}

// a lightbox on the back wall: NOW SHOWING, and (put in while it runs) the photo
function poster(m) {
  const { x, y, z, w, h } = POSTER
  m.at([x, y, z], {}, () => {
    m.frame(w + 0.1, h + 0.1, 0.055, 0.04, { c: C.gold, r: 0.012, gloss: 0.6 })
    m.card(w, h, 420, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      g.fillStyle = C.velvet
      g.fillRect(0, 0, a, b * 0.2)
      letter(g, 'now showing', a / 2, b * 0.1, b * 0.075, C.cream, { caps: true, track: 0.12, weight: 800, max: a * 0.84 })
      g.strokeStyle = C.gold
      g.lineWidth = b * 0.012
      g.strokeRect(a * 0.06, b * 0.25, a * 0.88, b * 0.5)
      g.fillStyle = C.velvet
      for (let i = 0; i < 5; i++) g.fillRect(a * (0.18 + i * 0.16), b * 0.86, a * 0.06, a * 0.06)
    }, { at: [0, 0, 0.012], c: C.cream, glow: 0.55 })
  })
  m.light({ at: [x, y, z + 0.14], r: 0.1, c: '#ffe6b8', power: 0.06, rays: 16 })
}

// a striped bucket of popcorn on the carpet
function bucket(m) {
  const stripe = (x, y, z) => (Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 14) % 2 ? C.velvet : C.cream)
  m.at(BUCKET, {}, () => {
    m.lathe([[0, 0], [0.07, 0], [0.072, 0.004], [0.092, 0.2], [0.098, 0.206], [0.086, 0.206]], { c: stripe, sides: 28, flat: true, chip: 0.02, gloss: 0.3 })
    m.part('heap', [0, 0.2, 0], { cast: false }, () => {
      const rand = mulberry(5)
      for (let i = 0; i < 22; i++) {
        const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.075
        const hgt = 0.05 * (1 - r / 0.09) + rand() * 0.012
        m.ball(0.02 + rand() * 0.008, { at: [Math.cos(a) * r, hgt, Math.sin(a) * r], c: rand() < 0.25 ? '#ffe39a' : '#fff4dc', detail: 0, flat: true, chip: 0.08, vary: 0.05 })
      }
    })
  })
}

// A front row of four velvet seats, and her two cats in the middle two, watching.
// You see the backs of their heads over the seats, and their tails hanging over.
// The empty seats tip up (they are parts); the cats' heads and tails are too.
function seats(m) {
  const { z } = ROW
  const velvet = { r: 0.022, seg: 2, c: C.velvet, flat: true, chip: 0.03 }
  // the arms between the seats, gold on top
  for (const x of [-0.72, -0.36, 0, 0.36, 0.72]) {
    m.box(0.045, 0.22, 0.3, { at: [x, 0, z + 0.02], c: WOOD, r: 0.012, seg: 2, gloss: 0.3 })
    m.box(0.062, 0.024, 0.32, { at: [x, 0.22, z + 0.02], c: C.gold, r: 0.01, seg: 2, gloss: 0.6 })
  }
  ROW.x.forEach((x, i) => {
    const cushion = () => {
      m.box(0.28, 0.055, 0.25, { ...velvet, at: [0, -0.03, -0.125] })
      m.box(0.27, 0.02, 0.24, { at: [0, -0.045, -0.125], c: WOOD, r: 0.006, seg: 1 })
    }
    // it turns about its back edge
    const pivot = [x, 0.15, z + 0.1]
    if (CATS.some(([k]) => k === i)) m.at(pivot, {}, cushion)
    else m.part('seat-' + i, pivot, cushion)
    // the back, leaning back a little: velvet, a wood shell, and the seat's number
    m.at([x, 0.11, z + 0.13], { rx: 0.12 }, () => {
      m.box(0.28, 0.21, 0.05, { ...velvet, at: [0, 0, -0.01] })
      m.box(0.29, 0.215, 0.022, { at: [0, -0.004, 0.022], c: WOOD, r: 0.01, seg: 2, gloss: 0.35 })
      m.card(0.07, 0.034, 96, (g, a, b) => {
        g.fillStyle = C.gold
        g.fillRect(0, 0, a, b)
        letter(g, 'A' + (i + 1), a / 2, b * 0.54, b * 0.7, '#3a1a10', { weight: 800, max: a * 0.8 })
      }, { at: [0, 0.07, 0.034], c: C.gold, glow: 0.15 })
    })
  })
  for (const [i, coat, name, fur, dir] of CATS) {
    const x = ROW.x[i]
    m.ball([0.1, 0.13, 0.09], { at: [x, 0.23, z - 0.03], c: fur, flat: true, chip: 0.03, detail: 2 })
    m.part('cat-' + name, [x, HEAD, z - 0.02], { ry: Math.PI, s: 0.17 }, () => head(m, coat))
    // up from behind, over the top of the seat back, and down its front
    m.part('tail-' + name, [x + dir * 0.07, 0.335, z + 0.155], {}, () =>
      tail(m, [[0, -0.07, -0.12], [0, 0.0, -0.05], [0, 0.022, 0.0], [0.004, -0.02, 0.05], [0.0, -0.1, 0.064], [0.02 * dir, -0.16, 0.06], [0.04 * dir, -0.175, 0.055]], (t) => lerp(0.019, 0.012, t), coat, 16),
    )
  }
}

// An instant camera on a tripod by the front row, turned to you. A self-timer
// light blinks, the flash goes, and a picture comes up out of the top.
function camera(m) {
  m.at(CAMERA.at, { ry: CAMERA.ry }, () => {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5
      m.tube([[0, 0.19, 0], [Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1]], 0.006, { c: C.black, sides: 5, n: 2, gloss: 0.5 })
    }
    m.cyl(0.022, 0.026, 0.03, { at: [0, 0.18, 0], c: C.black, sides: 8, r: 0.005 })
    // the body, cream, with a stripe of colours down its front
    m.box(0.21, 0.125, 0.11, { at: [0, 0.205, 0], c: C.cream, r: 0.026, seg: 2, gloss: 0.35 })
    m.box(0.2, 0.03, 0.104, { at: [0, 0.205, 0.004], c: '#2a2333', r: 0.01, seg: 1 })
    for (const [k, c] of [[0, C.pink], [1, '#ffb347'], [2, C.lime], [3, '#5fc6e8']]) m.box(0.011, 0.09, 0.004, { at: [-0.075 + k * 0.011, 0.235, 0.055], c, r: 0.002, seg: 1 })
    // the lens
    m.at([0.012, 0.27, 0.05], { rx: Math.PI / 2 }, () => {
      m.cyl(0.048, 0.048, 0.016, { c: C.black, sides: 16, r: 0.005, flat: true })
      m.cyl(0.036, 0.04, 0.024, { at: [0, 0.014, 0], c: '#d7dbe8', sides: 16, r: 0.005, flat: true, gloss: 0.8 })
      m.cyl(0.027, 0.027, 0.004, { at: [0, 0.038, 0], c: '#33406e', sides: 16, r: 0, gloss: 0.95 })
    })
    // the flash window and the self-timer light (lit as they go, from play)
    m.box(0.056, 0.026, 0.006, { at: [0.064, 0.297, 0.055], c: '#fff6dc', glow: 0.25, r: 0.003, seg: 1 })
    m.spot('flash', [0.064, 0.31, 0.058])
    m.ball(0.008, { at: [-0.08, 0.306, 0.055], c: '#7a1f22', detail: 1, gloss: 0.6 })
    m.spot('timer', [-0.08, 0.306, 0.06])
    // the viewfinder and the button on top, and the slot the picture comes out of
    m.box(0.04, 0.025, 0.04, { at: [-0.06, 0.33, -0.01], c: C.black, r: 0.006, seg: 1 })
    m.cyl(0.013, 0.013, 0.012, { at: [0.075, 0.33, 0.02], c: C.lime, sides: 10, r: 0.003, flat: true })
    m.box(0.12, 0.004, 0.014, { at: [0.01, 0.33, 0.0], c: '#141018', r: 0.002, seg: 1 })
    m.spot('slit', [0.01, 0.33, 0])
  })
}

// ------------------------------------------------------------------- in front

function curtains(m) {
  const across = W / 2 + 0.015
  const high = H - 0.02
  for (const s of [-1, 1])
    m.part(s < 0 ? 'curtain-left' : 'curtain-right', [(s * W) / 2, -0.02, CURTAIN_Z], { cast: false }, () =>
      m.at([0, 0, 0], { s: [-s, 1, 1] }, () => {
        const o = { folds: PLEATS, deep: 0.105 }
        drape(m, across, high, { ...o, c: C.velvet, dark: C.crease, rows: 12, gloss: 0.2 })
        drape(m, across, high, { ...o, c: C.gold, dark: C.goldDark, low: 0.17, high: 0.245, out: 0.009, rows: 1, gloss: 0.5 })
        drape(m, across, high, { ...o, c: '#ffd873', dark: C.gold, low: 0.2, high: 0.216, out: 0.016, rows: 1, gloss: 0.5 })
        // the fringe
        const z = foldAt(PLEATS, 0.105), n = PLEATS * 5
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n
          m.cyl(0.0185, 0.014, 0.14, { at: [u * across, 0.035, z(u) + 0.004], c: i % 2 ? '#f6a94a' : '#e88a3a', sides: 5, r: 0, flat: true, chip: 0.05 })
        }
      }),
    )
}

// the gold arch round the front, with a marquee and bulbs that chase
function arch(m) {
  const { side, band, z, deep } = ARCH
  const x0 = W / 2 + 0.012, inner = W / 2 - side
  const y0 = H - band
  const o = { c: C.gold, r: 0.012, seg: 2, gloss: 0.6, flat: true, chip: 0.035 }
  m.twice(() => {
    m.box(x0 - inner, y0 - 0.1, deep, { ...o, at: [-(x0 + inner) / 2, 0, z], grid: 0.3 })
    for (const dx of [0.035, 0.065, 0.095]) m.box(0.012, y0 - 0.32, 0.01, { at: [-inner - dx, 0.12, z + deep / 2 + 0.003], c: C.goldDark, r: 0.004, seg: 1 })
  })
  const step = [[0.22, 0.1], [0.22, 0.05], [0.3, 0.05], [0.3, 0]]
  m.extrude([
    [-x0, y0 - 0.1], ...step.map(([dx, dy]) => [-inner + dx, y0 - dy]),
    ...step.toReversed().map(([dx, dy]) => [inner - dx, y0 - dy]), [x0, y0 - 0.1],
    [x0, H + 0.012], [-x0, H + 0.012],
  ], deep, { ...o, at: [0, 0, z - deep / 2], crease: 30 })
  // the marquee
  m.at([0, H - band / 2 + 0.005, z + deep / 2], {}, () => {
    m.extrude(rect(1.26, 0.2, 0.03, 2), 0.02, { c: '#5a1430', r: 0.008, seg: 1 })
    m.card(1.16, 0.15, 520, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      const t = { caps: true, track: 0.14, weight: 800, max: a * 0.9 }
      letter(g, 'now showing', a / 2 + b * 0.025, b * 0.56, b * 0.6, '#5a1430', t)
      letter(g, 'now showing', a / 2, b * 0.52, b * 0.6, C.velvet, t)
    }, { at: [0, 0, 0.022], c: C.cream, glow: 0.7 })
  })
  // bulbs: along the band, and up both sides
  const bulb = (x, y) => {
    m.at([x, y, z + deep / 2], { rx: Math.PI / 2 }, () => m.cyl(0.02, 0.017, 0.014, { c: shade(C.gold, 0.6), sides: 8, r: 0 }))
    m.ball(0.024, { at: [x, y, z + deep / 2 + 0.026], c: C.bulb, glow: 3.2, group: 2, detail: 1 })
  }
  for (let i = 0; i < 25; i++) {
    const x = lerp(-W / 2 + 0.1, W / 2 - 0.1, i / 24)
    if (Math.abs(x) > 0.7) bulb(x, H - band / 2 + 0.005)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) bulb(s * (W / 2 - side / 2 + 0.005), lerp(0.14, y0 - 0.2, i / 10))
  for (const x of [-1.4, 0, 1.4]) m.light({ at: [x, H - band / 2, z + 0.1], r: 0.05, c: '#ffc56a', power: 0.014, rays: 6, halo: 0.14, group: 2 })
}

// ------------------------------------------------------------------- it moves

const LOOP = 9.5, SHUT = 1.3, SWAP = 1.45, PART = 2.5, OPENED = 4 // the curtains' show, in seconds
const GATHERED = 0.16 // how wide a curtain is, drawn back
const IDLE = 12 // seconds left alone before the curtains start their show again
const MOTES = 46 // dust in the beam
const KERNELS = 40

export function play(built) {
  const { parts, material, group, open } = built
  const air = built.air
  material.uniforms.uBulbs.value.y = 1
  const list = open?.photos ?? Array.from({ length: 8 }, (_, i) => ({ id: String(i + 1).padStart(2, '0'), caption: '', real: false }))
  const count = list.length
  const scrollMax = Math.max(0, (count - 1) * FRAME)
  const house = built.on.clone() // how bright the lights are, up
  let level = 0 // 0 the house lights up, 1 down
  let lamp = 1 // the projector's lamp
  const real = () => performance.now() / 1000
  let now = real()
  let touched = now - IDLE + 5 // when last someone did something here (the curtains' first show is soon)
  let show = null // when the curtains' show started, while it is on
  const touch = () => {
    touched = now
    show = null
  }

  // ---- tweens on the real clock (the scene's own time may be held still)
  const going = []
  const tween = (seconds, fn) =>
    new Promise((done) => going.push({ from: now, seconds, fn, done }))

  // ---- what is made here and not baked: the film, the prints on it, the slide,
  // the picture on the screen, dust in the beam, popcorn
  const unit = new THREE.PlaneGeometry(1, 1)
  const srgb = (t) => ((t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 4), t)
  const paper = (c) => new THREE.MeshBasicMaterial({ color: c })
  const film = new THREE.Mesh(new THREE.PlaneGeometry(REEL.x * 2, FILM.h), new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(filmStrip())) }))
  film.material.map.wrapS = THREE.RepeatWrapping
  film.material.map.repeat.x = (REEL.x * 2) / FRAME
  film.position.set(0, FILM.y, FILM.z)
  group.add(film)
  const border = paper('#f3ede2'), cornersOf = paper(C.navy)
  const shades = [film.material] // these dim with the house lights (and the prints' photos)

  const prints = list.map((photo, i) => {
    const slot = new THREE.Group()
    slot.position.set(0, FILM.y, FILM.z + 0.01)
    const edge = new THREE.Mesh(unit, border)
    const picture = new THREE.Mesh(unit, paper('#5a5560'))
    picture.position.z = 0.002
    const tabs = new THREE.Mesh(new THREE.BufferGeometry(), cornersOf)
    tabs.position.z = 0.004
    slot.add(edge, picture, tabs)
    group.add(slot)
    shades.push(picture.material)
    const print = { photo, i, slot, edge, picture, tabs, w: PRINT.w, h: PRINT.h, aspect: 1.5, map: null, art: null, x: 0, lift: 0, up: false }
    shape(print, 1.5)
    return print
  })
  function shape(print, aspect) {
    print.aspect = aspect
    print.w = Math.min(PRINT.w, PRINT.h * aspect)
    print.h = print.w / aspect
    print.edge.scale.set(print.w + 0.03, print.h + 0.03, 1)
    print.picture.scale.set(print.w, print.h, 1)
    print.tabs.geometry.dispose()
    print.tabs.geometry = photoCorners(print.w + 0.022, print.h + 0.022)
  }
  // photos load as they come near (stand-ins are drawn instead)
  const loader = new THREE.TextureLoader()
  function ensure(print) {
    if (print.map || print.loading) return
    print.loading = true
    const { photo } = print
    if (!photo.real) return dress(print, standIn(print.i))
    loader.loadAsync(open.base + encodeURI(photo.thumb || photo.src)).then((t) => dress(print, t.image, t), () => {})
  }
  function dress(print, art, texture = new THREE.CanvasTexture(art)) {
    print.art = art
    print.map = srgb(texture)
    print.picture.material.map = print.map
    print.picture.material.color.set(0xffffff)
    print.picture.material.needsUpdate = true
    shape(print, art.width / art.height)
    if (onScreen === print) throwPicture(print)
  }

  // ---- winding the film
  let scroll = 0 // photo i is in the middle when scroll = i × FRAME
  let goal = 0, vel = 0, pending = 0, dragging = false, winding = false
  const nearest = () => Math.round(scroll / FRAME)
  const wound = REEL.x - REEL.r + PRINT.w / 2 - 0.05 // past this a print has gone onto a reel
  const reach = REEL.x - REEL.r - PRINT.w * 0.25 // inside this a print can be pressed
  const growth = scrollMax ? (ROLL.max ** 2 - ROLL.min ** 2) / scrollMax : 0
  function layout() {
    for (const p of prints) {
      p.x = p.i * FRAME - scroll
      p.slot.position.x = p.x
      p.slot.visible = Math.abs(p.x) < wound
      if (Math.abs(p.x) < REEL.x + 2 * FRAME) ensure(p)
    }
    film.material.map.offset.x = scroll / FRAME
    const turn = scroll / SPIN
    parts['reel-left'].rotation.z = parts['reel-right'].rotation.z = parts.crank.rotation.z = turn
    const roll = (wound) => (growth ? Math.sqrt(ROLL.min ** 2 + growth * clamp(wound, 0, scrollMax)) : (ROLL.min + ROLL.max) / 2) / ROLL.max
    const [l, r] = [roll(scroll), roll(scrollMax - scroll)]
    parts['roll-left'].scale.set(l, l, 1)
    parts['roll-right'].scale.set(r, r, 1)
  }
  function nudge(dir) {
    touch()
    goal = clamp(goal + dir, 0, count - 1)
    vel = 0
  }
  async function windTo(i) {
    const to = clamp(i * FRAME, 0, scrollMax)
    goal = i
    vel = pending = 0
    if (Math.abs(to - scroll) < 0.001) return
    winding = true
    const from = scroll
    await tween(clamp(0.25 + Math.abs(to - from) * 0.35, 0.3, 1.1), (t) => {
      scroll = lerp(from, to, smooth(0, 1, t))
      layout()
    })
    winding = false
  }
  const drag = {
    span: [[-1, FILM.y, FILM.z], [1, FILM.y, FILM.z]],
    move(d) {
      if (projected) return
      touch()
      dragging = true
      pending -= d
    },
    end() {
      dragging = false
      goal = nearest()
    },
  }
  const wheel = (dy) => {
    if (projected) return
    touch()
    vel = clamp(vel + dy * 0.004, -4, 4)
  }

  // ---- the projector, the picture on the screen, the beam and the dust in it
  const lens = new THREE.Vector3(...built.spots.lens.at)
  const slotAt = new THREE.Vector3(...built.spots.slot.at)
  const screenZ = SCREEN.z + 0.009
  const glow = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
  const thrown = new THREE.Mesh(unit, glow)
  const fade = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(edgeDark())), transparent: true, depthWrite: false }))
  thrown.position.set(0, PICTURE.y, screenZ)
  fade.position.set(0, PICTURE.y, screenZ + 0.001)
  group.add(thrown, fade)
  let onScreen = null // the print whose photo is up on the screen
  let projected = null // ...and opened as a page, with the house lights down
  let rolled = 1 // the screen: 1 down, 0 rolled up
  let leading = false // while the countdown runs on the screen
  function throwPicture(print) {
    if (!print.map || leading) return
    glow.map = print.map
    glow.needsUpdate = true
    const w = Math.min(PICTURE.w, PICTURE.h * print.aspect)
    thrown.scale.set(w, w / print.aspect, 1)
    fade.scale.copy(thrown.scale)
    drawPoster(print)
  }
  const dot = srgb(new THREE.CanvasTexture(softDot()))
  const motePoints = new Float32Array(MOTES * 3)
  const motes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(motePoints, 3)),
    new THREE.PointsMaterial({ map: dot, size: 0.045, color: 0xfff1d6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  motes.frustumCulled = false
  group.add(motes)
  const rand = mulberry(9)
  const drift = Array.from({ length: MOTES }, () => ({ t: 0.1 + rand() * 0.88, a: rand() - 0.5, b: rand() - 0.5, s: 0.4 + rand() }))
  const toward = new THREE.Vector3()

  // the photo in the lightbox on the wall
  const posterCanvas = Object.assign(document.createElement('canvas'), { width: 360, height: 300 })
  const posterMap = srgb(new THREE.CanvasTexture(posterCanvas))
  const posterPlane = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: posterMap }))
  const pw = POSTER.w * 0.86
  posterPlane.scale.set(pw, (pw * 300) / 360, 1)
  posterPlane.position.set(POSTER.x, POSTER.y + POSTER.h * 0.0, POSTER.z + 0.022)
  group.add(posterPlane)
  shades.push(posterPlane.material)
  function drawPoster(print) {
    const g = posterCanvas.getContext('2d')
    const [a, b] = [posterCanvas.width, posterCanvas.height]
    g.fillStyle = C.cream
    g.fillRect(0, 0, a, b)
    const ph = b * 0.72, w = Math.min(a * 0.94, ph * print.aspect)
    if (print.art) g.drawImage(print.art, (a - w) / 2, b * 0.04, w, w / print.aspect)
    letter(g, `${site.labels?.photo ?? 'photo'} ${print.i + 1} / ${count}`, a / 2, b * 0.89, b * 0.12, C.velvet, { font: 'hand', weight: 700, max: a * 0.9 })
    posterMap.needsUpdate = true
  }

  // ---- the slide: a photo's flight from the film up into the projector
  const slide = new THREE.Group()
  const slideEdge = new THREE.Mesh(unit, border)
  const slidePicture = new THREE.Mesh(unit, new THREE.MeshBasicMaterial())
  slidePicture.position.z = 0.002
  slide.add(slideEdge, slidePicture)
  slide.visible = false
  group.add(slide)
  async function flySlide(print) {
    const from = print.slot.position.clone()
    slidePicture.material.map = print.map
    slidePicture.material.needsUpdate = true
    slideEdge.scale.set(print.w + 0.03, print.h + 0.03, 1)
    slidePicture.scale.set(print.w, print.h, 1)
    print.picture.visible = print.edge.visible = false // its photo corners are left holding nothing
    slide.visible = true
    await tween(0.85, (t) => {
      const k = smooth(0, 1, t)
      slide.position.lerpVectors(from, slotAt, k)
      slide.position.y += Math.sin(k * Math.PI) * 0.45
      slide.rotation.set(-1.2 * k, Math.sin(k * Math.PI) * 0.9 + AIM * k, 0.3 * (1 - k))
      slide.scale.setScalar(1 - 0.55 * k)
    })
    await tween(0.18, (t) => (slide.position.y = slotAt.y - 0.06 * t))
    slide.visible = false
  }

  // ---- pressing a photo: it goes up on the screen, and its page opens
  let busy = false
  async function start(print) {
    if (busy) return
    busy = true
    touch()
    print.up = false
    await Promise.all([windTo(print.i), tween(0.25, (t) => (lamp = 1 - t))])
    ensure(print)
    await flySlide(print)
    projected = onScreen = print
    spinUp = 1
    open?.photo(print.photo, { onClose: end, turn: (dir) => swap(dir) })
    built.look?.([0, PICTURE.y - 0.12, SCREEN.z + 0.4], 1.5)
    // the house lights go down while the leader counts 3, 2, 1; then the photo
    lamp = 1
    await Promise.all([leader(1.65), tween(0.9, (t) => (level = Math.max(level, smooth(0, 1, t))))])
    throwPicture(print)
    await tween(0.5, (t) => (lamp = [0.5, 0, 0.9, 0.3, 1][Math.min(4, Math.floor(t * 5))]))
    lamp = 1
    busy = false
  }
  // the next photo, with the lights still down
  async function swap(dir) {
    if (!projected || busy) return
    const next = prints[projected.i + dir]
    if (!next) return
    busy = true
    touch()
    const before = projected
    await tween(0.18, (t) => (lamp = 1 - t))
    before.picture.visible = before.edge.visible = true
    await windTo(next.i)
    ensure(next)
    next.picture.visible = next.edge.visible = false
    projected = onScreen = next
    throwPicture(next)
    spinUp = 1
    open?.photo(next.photo, { onClose: end, turn: (d) => swap(d) })
    await tween(0.3, (t) => (lamp = t))
    busy = false
  }
  // the page is put away: the lights come up, the print goes back in its corners
  function end() {
    const print = projected
    projected = null
    touch()
    built.look?.(null)
    tween(0.8, (t) => (level = Math.min(level, 1 - smooth(0, 1, t))))
    if (!print) return
    print.picture.visible = print.edge.visible = true
    tween(0.4, (t) => print.slot.scale.setScalar(1 + 0.25 * Math.sin(t * Math.PI)))
  }

  // ---- the curtains' show: they draw across, the slide changes, they sweep open
  let curtain = 0 // 0 open, 1 drawn right across
  function drawCurtains(k) {
    curtain = k
    for (const side of ['curtain-left', 'curtain-right']) {
      parts[side].scale.x = lerp(GATHERED, 1, k)
      parts[side].scale.z = lerp(1.35, 1, k) // (deeper folds, drawn back)
    }
  }
  const nextOf = (print) => prints[((print?.i ?? -1) + 1) % count]
  function curtainShow() {
    if (projected || busy || !count) return
    touch()
    show = now
  }

  // ---- the screen rolls up (and the picture lands on the wall behind), or down
  async function rollScreen() {
    if (busy) return
    touch()
    const [from, to] = [rolled, rolled > 0.5 ? 0 : 1]
    await tween(0.9, (t) => (rolled = to ? lerp(from, to, smooth(0, 1, t)) + Math.sin(t * Math.PI) * 0.05 * t : lerp(from, to, smooth(0, 1, t))))
    rolled = to
  }

  // ---- the marquee: the bulbs go out and come on again, left to right
  let sweep = -99
  const marquee = () => (touch(), (sweep = now))

  // ---- popcorn
  const kernel = new THREE.IcosahedronGeometry(0.023, 0)
  const corn = new THREE.InstancedMesh(kernel, new THREE.MeshLambertMaterial({ color: 0xfff1d4, flatShading: true }), KERNELS)
  corn.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  corn.count = 0
  corn.frustumCulled = false
  group.add(corn)
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.2)
  sun.position.set(-1, 3, 2)
  const fill = new THREE.AmbientLight(0xffd9c4, 1.1)
  group.add(sun, fill)
  const flying = []
  const placed = new THREE.Object3D()
  let popped = -99, nextPop = 0
  function pop() {
    touch()
    popped = now
    for (const cat of cats) lookCat(cat, yawTo(cat, BUCKET[0], BUCKET[2]), 0.32, 1.9)
    for (let i = 0; i < 16; i++) {
      const a = rand() * 6.28, up = 1.6 + rand() * 1.2, out = 0.25 + rand() * 0.5
      if (flying.length >= KERNELS) flying.shift()
      flying.push({ p: new THREE.Vector3(BUCKET[0] + Math.cos(a) * 0.04, 0.26, BUCKET[2] + Math.sin(a) * 0.04), v: new THREE.Vector3(Math.cos(a) * out, up, Math.sin(a) * out * 0.7 + 0.15), spin: new THREE.Vector3(rand(), rand(), rand()).multiplyScalar(9), born: now, rest: false })
    }
  }

  // ---- spinning reels on the projector, which spin up when a slide goes in
  let spinUp = 0, proTurn = 0
  const proReels = ['pro-reel-a', 'pro-reel-b'].map((n) => ({ mesh: parts[n], q: parts[n].quaternion.clone() }))

  // ---- the countdown on the film's leader: a sweep round, and 3, 2, 1
  const leaderCanvas = Object.assign(document.createElement('canvas'), { width: 320, height: 240 })
  const leaderMap = srgb(new THREE.CanvasTexture(leaderCanvas))
  async function leader(seconds) {
    leading = true
    glow.map = leaderMap
    glow.needsUpdate = true
    const w = Math.min(PICTURE.w, (PICTURE.h * 4) / 3)
    thrown.scale.set(w, w * 0.75, 1)
    fade.scale.copy(thrown.scale)
    await tween(seconds, (t) => drawLeader(leaderCanvas, t * 3, now))
    leaderMap.needsUpdate = true
    leading = false
  }

  // ---- the cats in the front row: they watch, look round when something
  // happens, turn right round to you when pressed, and swish their tails
  const cats = CATS.map(([i, , name, , dir]) => ({
    name, dir, x: ROW.x[i], z: ROW.z,
    head: parts['cat-' + name], q: parts['cat-' + name].quaternion.clone(), tail: parts['tail-' + name],
    at: [0, 0, 0], v: [0, 0, 0], want: [0, 0, 0], until: 0, hover: false, flick: 0, phase: i * 1.7,
  }))
  const yawTo = (cat, x, z) => Math.atan2(-(x - cat.x), -(z - cat.z))
  function lookCat(cat, yaw, pitch, seconds, roll = 0) {
    cat.want = [yaw, pitch, roll]
    cat.until = now + seconds
    cat.flick = 1
  }
  let glance = now + 3
  function pet(cat) {
    touch()
    // (a look back over the shoulder at you: far enough round to see a face, not so far it looks wrong)
    lookCat(cat, cat.dir * 1.55, -0.08, 2.4, cat.dir * 0.16)
    puff([cat.x - cat.dir * 0.03, HEAD + 0.1, cat.z + 0.03], 3, 0.4)
  }
  // little hearts that float up
  const heartMap = srgb(new THREE.CanvasTexture(heartArt()))
  const hearts = Array.from({ length: 9 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartMap, transparent: true, depthWrite: false, toneMapped: false }))
    s.visible = false
    group.add(s)
    return { s, born: -99, from: new THREE.Vector3(), sway: 0 }
  })
  let heartNext = 0
  function puff(at, n, delay = 0) {
    for (let k = 0; k < n; k++) {
      const h = hearts[heartNext++ % hearts.length]
      h.born = now + delay + k * 0.24
      h.from.set(...at).x += (k - (n - 1) / 2) * 0.035
      h.sway = rand() * 6
    }
  }

  // ---- the empty seats tip up when pressed, and fall back with a bounce
  const flips = ROW.x.map((_, i) => parts['seat-' + i] && { i, mesh: parts['seat-' + i], a: 0, v: 0, up: false }).filter(Boolean)
  function flip(seat) {
    touch()
    seat.up = !seat.up
    // whichever cat is next to it looks to see what that was
    const cat = cats.reduce((a, b) => (Math.abs(b.x - ROW.x[seat.i]) < Math.abs(a.x - ROW.x[seat.i]) ? b : a))
    lookCat(cat, yawTo(cat, ROW.x[seat.i], ROW.z - 0.04), 0.25, 1.4)
  }

  // ---- the camera: the self-timer blinks, the flash goes, a picture comes up
  // out of the top, flutters down onto the carpet and develops there
  const facing = new THREE.Vector3(Math.sin(CAMERA.ry), 0, Math.cos(CAMERA.ry))
  const lit = (color, w, h, at) => {
    const mesh = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }))
    mesh.scale.set(w, h, 1)
    mesh.position.set(...at).addScaledVector(facing, 0.002)
    mesh.rotation.y = CAMERA.ry
    group.add(mesh)
    return mesh
  }
  const flashLamp = lit(0xffffff, 0.058, 0.028, built.spots.flash.at)
  const timerLamp = lit(0xff4040, 0.02, 0.02, built.spots.timer.at)
  const slitAt = new THREE.Vector3(...built.spots.slit.at)
  const wait = (s) => tween(s, () => {})
  let flash = 0, shooting = false
  async function snap() {
    if (shooting) return
    shooting = true
    touch()
    for (const cat of cats) lookCat(cat, yawTo(cat, CAMERA.at[0], CAMERA.at[2]), 0.08, 2.8)
    for (const gap of [0.36, 0.3, 0.24, 0.16, 0.1, 0.07]) {
      timerLamp.material.opacity = 1
      await wait(gap / 2)
      timerLamp.material.opacity = 0
      await wait(gap / 2)
    }
    flash = 1
    eject()
    await wait(0.8)
    shooting = false
  }
  const POLAROIDS = 4
  const instant = new THREE.MeshBasicMaterial({ color: '#fbf7ee', side: THREE.DoubleSide })
  const instantFrame = new THREE.PlaneGeometry(0.15, 0.18)
  const darkroom = new THREE.Color('#2a211d'), white = new THREE.Color(1, 1, 1)
  const polaroids = []
  function eject() {
    const print = onScreen
    if (!print?.map) return
    const old = polaroids.find((p) => p.gone < 0)
    if (polaroids.filter((p) => p.gone < 0).length >= POLAROIDS) old.gone = now
    const g = new THREE.Group()
    g.rotation.order = 'YXZ'
    const map = print.map.clone()
    map.needsUpdate = true
    const a = print.aspect
    if (a > 1) map.repeat.set(1 / a, 1), map.offset.set((1 - 1 / a) / 2, 0)
    else map.repeat.set(1, a), map.offset.set(0, (1 - a) / 2)
    const pic = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map, color: darkroom.clone() }))
    pic.scale.set(0.128, 0.128, 1)
    pic.position.set(0, 0.017, 0.001)
    g.add(new THREE.Mesh(instantFrame, instant), pic)
    group.add(g)
    const across = new THREE.Vector3(facing.z, 0, -facing.x)
    const land = slitAt.clone().addScaledVector(facing, 0.3 + rand() * 0.14).addScaledVector(across, (rand() - 0.5) * 0.36)
    land.set(clamp(land.x, -1.4, -0.3), 0.003 + (polaroids.length % 4) * 0.0012, clamp(land.z, -0.24, -0.15))
    polaroids.push({ g, pic, map, print, born: now, land, spin: (rand() - 0.5) * 1.8, gone: -1 })
  }

  // the whole scene as it first is: the film wound to the third photo, which is up
  goal = Math.min(2, count - 1)
  scroll = Math.max(0, goal) * FRAME
  layout()
  if (count) {
    onScreen = prints[goal]
    ensure(onScreen)
    throwPicture(onScreen)
  }
  drawCurtains(0)

  // ---- the keyboard: arrows wind the film (the page turns itself while one is open)
  addEventListener('keydown', (e) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir || open?.isOpen?.() || projected) return
    if (!built.only && document.activeElement?.dataset?.box !== built.name) return
    e.preventDefault()
    nudge(dir)
  })

  function tick(time) {
    const t0 = now
    now = real()
    const dt = clamp(now - t0, 0, 0.1)
    for (let i = going.length - 1; i >= 0; i--) {
      const g = going[i]
      const k = Math.min(1, (now - g.from) / g.seconds)
      g.fn(k)
      if (k >= 1) {
        going.splice(i, 1)
        g.done()
      }
    }

    // the film follows the hand, coasts, or settles a photo in the middle
    if (!winding) {
      const before = scroll
      if (dragging) {
        scroll = clamp(scroll + pending, 0, scrollMax)
        pending = 0
        vel = dt ? lerp(vel, (scroll - before) / dt, 0.5) : vel
      } else if (Math.abs(vel) > 0.25) {
        scroll = clamp(scroll + vel * dt, 0, scrollMax)
        vel = scroll === before ? 0 : vel * Math.exp(-dt * 3.2)
        goal = nearest()
      } else {
        vel = 0
        scroll += (goal * FRAME - scroll) * (1 - Math.exp(-dt * 10))
        if (Math.abs(goal * FRAME - scroll) < 0.0005) scroll = goal * FRAME
      }
      if (scroll !== before) layout()
    }
    // a print under the pointer lifts off the film
    for (const p of prints) {
      const want = p.up && !projected ? 1 : 0
      if (p.lift === want) continue
      p.lift = want > p.lift ? Math.min(want, p.lift + dt * 6) : Math.max(want, p.lift - dt * 6)
      const k = smooth(0, 1, p.lift)
      p.slot.position.z = FILM.z + 0.01 + 0.07 * k
      p.slot.scale.setScalar(1 + 0.18 * k)
    }

    // the curtains: their show, when someone has left the room alone a while
    // (or asked for it); it goes round again for as long as nobody comes back
    if (show === null && !projected && !busy && count && now - touched > IDLE) show = now
    if (show !== null) {
      const s = now - show
      if (s >= SWAP && s - dt < SWAP) {
        onScreen = nextOf(onScreen)
        ensure(onScreen)
        throwPicture(onScreen)
        ensure(nextOf(onScreen))
      }
      drawCurtains(s < SHUT ? smooth(0, SHUT, s) : s < PART ? 1 : s < OPENED ? 1 - smooth(PART, OPENED, s) : 0)
      if (s >= LOOP) show = now - touched > IDLE ? now : null
    } else if (curtain > 0) drawCurtains(Math.max(0, curtain - dt * 2.5)) // someone came back: they swing open

    // the house lights, and the lamp: an old projector is never quite steady
    built.on.set(lerp(house.x, house.x * 0.3, level), lerp(house.y, house.y * 0.13, level), lerp(house.z, house.z * 0.35, level))
    const dim = lerp(1, 0.5, level)
    for (const s of shades) if (s.map) s.color.setScalar(dim)
    border.color.set('#f3ede2').multiplyScalar(dim)
    cornersOf.color.set(C.navy).multiplyScalar(dim)
    // the camera's flash: everything bright for a moment
    flash = Math.max(0, flash - dt * 2.6)
    if (flash > 0) built.on.multiplyScalar(1 + 3 * flash * flash)
    flashLamp.material.opacity = Math.min(1, flash * 2)
    sun.intensity = 2.2 * dim * (1 + 2 * flash)
    fill.intensity = 1.1 * dim * (1 + 2 * flash)
    instant.color.set('#fbf7ee').multiplyScalar(dim)
    const flicker = (0.95 + 0.05 * Math.sin(now * 61) * Math.sin(now * 23.3)) * lamp
    const onWall = rolled < 0.98
    glow.color.setScalar((onWall ? 0.62 : 0.98 + 0.1 * level) * flicker)
    thrown.visible = fade.visible = !!onScreen && lamp > 0.02 && (rolled > 0.98 || rolled < 0.02)
    thrown.position.z = onWall ? -D + 0.006 : screenZ
    fade.position.z = thrown.position.z + 0.001
    parts.screen.scale.y = Math.max(0.001, rolled)
    if (air) air.material.uniforms.uPower.value = flicker * (0.7 + 0.5 * level)
    // dust drifting up through the beam
    for (let i = 0; i < MOTES; i++) {
      const d = drift[i]
      d.b += dt * 0.05 * d.s
      d.a += Math.sin(now * 0.7 + i) * dt * 0.02
      if (d.b > 0.5) (d.b = -0.5), (d.t = 0.1 + rand() * 0.88)
      toward.set(d.a * PICTURE.w, PICTURE.y + d.b * PICTURE.h, SCREEN.z)
      const p = toward.sub(lens).multiplyScalar(d.t).add(lens)
      motePoints.set([p.x, p.y, p.z], i * 3)
    }
    motes.geometry.attributes.position.needsUpdate = true
    motes.material.opacity = flicker * (0.35 + 0.65 * level) * (thrown.visible ? 1 : 0.2)

    // the projector's reels
    spinUp = Math.max(0, spinUp - dt * 0.6)
    proTurn += dt * (0.8 + 6 * spinUp)
    proReels.forEach(({ mesh, q }, k) => {
      mesh.quaternion.copy(q)
      mesh.rotateZ(-proTurn * (k ? 1.3 : 1))
    })

    // the marquee: out, then on again from the left
    const sw = now - sweep
    material.uniforms.uBulbs.value.x = sw < 0 || sw > 1.6 ? 99 : sw < 0.25 ? -99 : lerp(-W / 2 - 0.1, W / 2 + 0.1, (sw - 0.25) / 1.2)

    // popcorn: up, over, and down onto the carpet, where it stays a while.
    // (and by itself, now and then, one kernel pops: a little hop, mostly back in)
    if (now > nextPop) {
      nextPop = now + 3.5 + rand() * 4
      const a = rand() * 6.28, out = 0.05 + rand() * 0.14
      if (flying.length >= KERNELS) flying.shift()
      flying.push({ p: new THREE.Vector3(BUCKET[0] + Math.cos(a) * 0.03, 0.25, BUCKET[2] + Math.sin(a) * 0.03), v: new THREE.Vector3(Math.cos(a) * out, 0.9 + rand() * 0.35, Math.sin(a) * out * 0.7), spin: new THREE.Vector3(rand(), rand(), rand()).multiplyScalar(7), born: now, rest: false })
      popped = now - 0.25
    }
    const heap = parts.heap
    const jig = now - popped < 0.5 ? Math.sin((now - popped) * 40) * 0.08 * (1 - (now - popped) / 0.5) : 0
    heap.scale.set(1 + jig, 1 - jig, 1 + jig)
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]
      if (now - f.born > 9) flying.splice(i, 1)
      else if (!f.rest) {
        f.v.y -= 9.8 * dt * 0.55
        f.p.addScaledVector(f.v, dt)
        const inside = Math.hypot(f.p.x - BUCKET[0], f.p.z - BUCKET[2]) < 0.09
        const floor = inside ? 0.22 : 0.018
        if (f.p.y < floor && f.v.y < 0) {
          f.p.y = floor
          f.v.y *= -0.35
          f.v.x *= 0.6
          f.v.z *= 0.6
          if (Math.abs(f.v.y) < 0.15) f.rest = true
        }
        f.p.x = clamp(f.p.x, -W / 2 + 0.05, W / 2 - 0.05)
        f.p.z = clamp(f.p.z, -D + 0.05, -0.05)
      }
    }
    corn.count = flying.length
    flying.forEach((f, i) => {
      const age = now - f.born
      placed.position.copy(f.p)
      placed.rotation.set(f.spin.x * Math.min(age, 1.2), f.spin.y * Math.min(age, 1.2), f.spin.z * Math.min(age, 1.2))
      placed.scale.setScalar(Math.min(1, age * 8) * (age > 8 ? 9 - age : 1))
      placed.updateMatrix()
      corn.setMatrixAt(i, placed.matrix)
    })
    corn.instanceMatrix.needsUpdate = true

    // the cats: a springy turn of the head toward whatever they want to see
    if (now > glance) {
      glance = now + 3 + rand() * 5
      const cat = cats[Math.floor(rand() * cats.length)]
      if (cat && now > cat.until && !projected) lookCat(cat, (rand() - 0.5) * 1.1, (rand() - 0.4) * 0.3, 1.2 + rand(), (rand() - 0.5) * 0.5)
    }
    for (const cat of cats) {
      const rest = [0, projected ? -0.14 : 0, cat.hover ? cat.dir * 0.22 : 0]
      const want = now < cat.until ? cat.want : rest
      // (a spring that just doesn't overshoot, stepped finely so a slow frame can't shake it)
      for (let n = Math.ceil(dt / 0.008), h = dt / Math.max(1, n), j = 0; j < n; j++)
        for (let k = 0; k < 3; k++) {
          cat.v[k] += ((want[k] - cat.at[k]) * 60 - cat.v[k] * 15) * h
          cat.at[k] += cat.v[k] * h
        }
      cat.head.quaternion.copy(cat.q)
      cat.head.rotateY(cat.at[0])
      cat.head.rotateX(cat.at[1])
      cat.head.rotateZ(cat.at[2])
      cat.flick = Math.max(0, cat.flick - dt * 0.6)
      cat.tail.rotation.z = Math.sin(now * (1.3 + 5 * cat.flick) + cat.phase) * (0.16 + 0.22 * cat.flick)
      cat.tail.rotation.y = Math.sin(now * 0.7 + cat.phase) * 0.12
    }
    for (const h of hearts) {
      const age = now - h.born
      h.s.visible = age > 0 && age < 1.6
      if (!h.s.visible) continue
      h.s.position.copy(h.from)
      h.s.position.x += Math.sin(age * 4 + h.sway) * 0.025
      h.s.position.y += age * 0.17
      h.s.scale.setScalar(0.055 * Math.min(1, age * 6) * (1 + 0.15 * Math.sin(age * 12)))
      h.s.material.opacity = 1 - smooth(0.9, 1.6, age)
    }

    // the seats: a spring pulls each where it is going, and the frame stops it
    for (const seat of flips) {
      const to = seat.up ? 1.5 : 0
      for (let k = 0; k < 2; k++) {
        const step = dt / 2
        seat.v += ((to - seat.a) * 110 - seat.v * 6) * step
        seat.a += seat.v * step
        if (seat.a < 0) (seat.a = 0), (seat.v = seat.v < -0.8 ? -seat.v * 0.45 : 0)
        if (seat.a > 1.56) (seat.a = 1.56), (seat.v = -Math.abs(seat.v) * 0.35)
      }
      seat.mesh.rotation.x = seat.a
    }

    // the pictures from the camera: up out of the slot in jerks, a hop, and a
    // flutter down onto the carpet, where they develop
    for (let i = polaroids.length - 1; i >= 0; i--) {
      const p = polaroids[i]
      const age = now - p.born
      if (p.gone >= 0 && now - p.gone > 0.45) {
        group.remove(p.g)
        p.pic.material.dispose()
        p.map.dispose()
        polaroids.splice(i, 1)
        continue
      }
      const { g, land } = p
      if (age < 0.8) {
        const k = smooth(0, 0.8, age)
        g.position.copy(slitAt)
        g.position.y += -0.08 + 0.15 * k + Math.sin(age * 70) * 0.002 * (1 - k)
        g.rotation.set(0, CAMERA.ry, 0)
      } else if (age < 2.7) {
        const t = (age - 0.8) / 1.9
        const k = 1 - (1 - t) ** 2
        const sway = Math.sin(t * 11) * 0.05 * (1 - t)
        g.position.set(lerp(slitAt.x, land.x, k) + facing.z * sway, lerp(slitAt.y + 0.07, land.y, t) + 0.9 * t * (1 - t) ** 2, lerp(slitAt.z, land.z, k) - facing.x * sway)
        g.rotation.set(-Math.PI / 2 * smooth(0, 1, t), CAMERA.ry + p.spin * t, Math.sin(t * 9) * 0.55 * (1 - t))
      } else {
        g.position.copy(land)
        g.rotation.set(-Math.PI / 2, CAMERA.ry + p.spin, 0)
      }
      const gone = p.gone >= 0 ? 1 - (now - p.gone) / 0.45 : 1
      if (p.gone >= 0) g.position.y += (1 - gone) * 0.2
      g.scale.setScalar(Math.max(0.001, gone))
      p.pic.material.color.lerpColors(darkroom, white, smooth(1.2, 6, age)).multiplyScalar(dim)
    }
  }

  // ---- things to press
  const box8 = ([x, y, z], [w, h, d]) => {
    const out = []
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) out.push([x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2])
    return out
  }
  const ui = site.ui ?? {}
  const label = (p) => p.photo.caption || `${site.labels?.photo ?? 'photo'} ${p.i + 1}`
  const reelAt = (s) => box8([s * REEL.x, FILM.y, FILM.z + REEL.z], [REEL.r * 2, REEL.r * 2, 0.12])
  const spots = [
    { label: 'The film: drag it along, or scroll', corners: box8([0, FILM.y, FILM.z], [REEL.x * 2 - REEL.r * 2, FILM.h, 0.02]), press: () => nudge(1), drag, wheel, visible: () => !projected },
    ...prints.map((p) => ({
      label: label(p),
      corners: () => box8([p.x, FILM.y, FILM.z + 0.02], [p.w + 0.03, p.h + 0.03, 0.02]),
      visible: () => !projected && !busy && Math.abs(p.x) < reach,
      hover(on) {
        p.up = on
        if (on) touch()
      },
      press: () => start(p),
      drag,
      wheel,
    })),
    { label: ui.windBack ?? 'Wind the film back', corners: reelAt(-1), press: () => nudge(-1), drag, wheel, visible: () => !projected },
    { label: ui.windOn ?? 'Wind the film on', corners: reelAt(1), press: () => nudge(1), drag, wheel, visible: () => !projected },
    {
      label: 'The projector: put the photo in the middle up on the screen',
      corners: box8([SHELF.x - 0.02, SHELF.y + 0.32, SHELF.z], [0.5, 0.56, 0.4]),
      press: () => (projected ? swap(1) : count && start(prints[clamp(nearest(), 0, count - 1)])),
    },
    { label: 'The screen: roll it up, or down again', corners: box8([0, SCREEN.top - SCREEN.h / 2, SCREEN.z], [SCREEN.w, SCREEN.h, 0.04]), press: rollScreen },
    ...[-1, 1].map((s) => ({
      label: 'The curtains: close them, and open on another photo',
      corners: () => box8([s * (W / 2 - (lerp(GATHERED, 1, curtain) * W) / 4), 1.1, CURTAIN_Z], [(lerp(GATHERED, 1, curtain) * W) / 2, 2.0, 0.2]),
      press: curtainShow,
    })),
    ...cats.map((cat) => ({
      label: cat.name === 'pieni' ? 'Pieni, watching the pictures' : 'Tigger, watching the pictures',
      corners: box8([cat.x, HEAD + 0.02, cat.z], [0.2, 0.2, 0.2]),
      hover(on) {
        cat.hover = on
        if (on) touch()
      },
      press: () => pet(cat),
    })),
    ...flips.map((seat) => ({ label: `Seat A${seat.i + 1}: tip it up, or down`, corners: box8([ROW.x[seat.i], 0.2, ROW.z + 0.02], [0.28, 0.26, 0.3]), press: () => flip(seat) })),
    { label: 'The camera: take a picture', corners: box8([CAMERA.at[0], 0.2, CAMERA.at[2]], [0.24, 0.4, 0.2]), press: snap },
    ...Array.from({ length: POLAROIDS }, (_, k) => {
      const ready = () => polaroids.filter((p) => p.gone < 0 && now - p.born > 2.7)[k]
      return {
        label: 'A picture from the camera: put it up on the screen',
        corners: () => {
          const p = ready()
          return box8(p ? [p.land.x, 0.01, p.land.z] : [0, -9, 0], [0.19, 0.02, 0.19])
        },
        visible: () => !!ready() && !projected && !busy,
        press() {
          const p = ready()
          if (!p) return
          p.gone = now
          start(p.print)
        },
      }
    }),
    { label: 'Popcorn', corners: box8([BUCKET[0], 0.14, BUCKET[2]], [0.24, 0.28, 0.24]), press: pop },
    { label: 'The marquee lights', corners: box8([0, H - ARCH.band / 2, ARCH.z], [1.3, 0.22, 0.06]), press: marquee },
  ]
  return { tick, spots }
}

// ------------------------------------------------------------------- drawn here

// four photo corners round a print w × h: little triangles at each corner
function photoCorners(w, h) {
  const s = 0.06, pts = []
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [x, y] = [(a * w) / 2, (b * h) / 2]
    const tri = [[x, y, 0], [x - a * s, y, 0], [x, y - b * s, 0]]
    if (a * b < 0) tri.reverse()
    pts.push(...tri.flat())
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
}

// The countdown on a film's leader: a grey frame, cross hairs, two rings, a
// sweep going round, and the number. u runs 0 to 3 (3, 2, 1); a little dust and
// a scratch or two come and go.
function drawLeader(c, u, time) {
  const g = c.getContext('2d')
  const [a, b] = [c.width, c.height]
  const n = 3 - Math.floor(Math.min(u, 2.999))
  const f = u % 1
  g.fillStyle = '#d3cab7'
  g.fillRect(0, 0, a, b)
  g.fillStyle = '#9a9180'
  g.beginPath()
  g.moveTo(a / 2, b / 2)
  g.arc(a / 2, b / 2, a, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2)
  g.closePath()
  g.fill()
  g.strokeStyle = '#2a2420'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(0, b / 2)
  g.lineTo(a, b / 2)
  g.moveTo(a / 2, 0)
  g.lineTo(a / 2, b)
  g.stroke()
  for (const r of [0.34, 0.41]) {
    g.beginPath()
    g.arc(a / 2, b / 2, b * r, 0, 7)
    g.stroke()
  }
  g.fillStyle = '#d3cab7'
  g.beginPath()
  g.arc(a / 2, b / 2, b * 0.27, 0, 7)
  g.fill()
  letter(g, String(n), a / 2, b * 0.52, b * 0.42, '#1d1916', { weight: 800 })
  const rand = mulberry(Math.floor(time * 24))
  g.strokeStyle = 'rgba(30, 20, 10, 0.4)'
  g.lineWidth = 1
  for (let i = 0; i < 2; i++) {
    const x = rand() * a
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x + (rand() - 0.5) * 10, b)
    g.stroke()
  }
  for (let i = 0; i < 16; i++) {
    g.fillStyle = rand() < 0.6 ? 'rgba(20, 15, 10, 0.55)' : 'rgba(255, 255, 255, 0.6)'
    g.fillRect(rand() * a, rand() * b, 1 + rand() * 3, 1 + rand() * 3)
  }
}

// a pink heart with a shine on it
function heartArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const g = c.getContext('2d')
  g.translate(32, 34)
  const heart = (k) => {
    g.beginPath()
    g.moveTo(0, 22 * k)
    g.bezierCurveTo(-30 * k, 2 * k, -24 * k, -24 * k, 0, -11 * k)
    g.bezierCurveTo(24 * k, -24 * k, 30 * k, 2 * k, 0, 22 * k)
  }
  heart(1.08)
  g.fillStyle = '#ffffff'
  g.fill()
  heart(0.9)
  g.fillStyle = C.pink
  g.fill()
  g.fillStyle = 'rgba(255, 255, 255, 0.75)'
  g.beginPath()
  g.ellipse(-9, -8, 5, 3, -0.6, 0, 7)
  g.fill()
  return c
}

// a frame of film: dark, with sprocket holes along both edges
function filmStrip() {
  const [a, b] = [300, Math.round((300 * FILM.h) / FRAME)]
  const c = Object.assign(document.createElement('canvas'), { width: a, height: b })
  const g = c.getContext('2d')
  g.fillStyle = C.film
  g.fillRect(0, 0, a, b)
  g.fillStyle = '#332b3d'
  g.fillRect(a * 0.06, b * 0.17, a * 0.88, b * 0.66)
  g.fillStyle = '#e8c9a8'
  for (let i = 0; i < 4; i++)
    for (const y of [b * 0.04, b * 0.88]) {
      g.beginPath()
      g.roundRect(a * (0.06 + i * 0.25), y, a * 0.13, b * 0.08, 3)
      g.fill()
    }
  return c
}

// light, not artwork: the darkening toward the edges of a projected picture
function edgeDark() {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(64, 64, 30, 64, 64, 92)
  s.addColorStop(0, 'rgba(0, 0, 0, 0)')
  s.addColorStop(1, 'rgba(20, 10, 20, 0.45)')
  g.fillStyle = s
  g.fillRect(0, 0, 128, 128)
  return c
}

function softDot() {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const g = c.getContext('2d')
  const s = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  s.addColorStop(0, 'rgba(255, 255, 255, 1)')
  s.addColorStop(0.35, 'rgba(255, 255, 255, 0.4)')
  s.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = s
  g.fillRect(0, 0, 64, 64)
  return c
}

// Stand-ins until her photos are in public/photos: little made-up pictures of
// places, with grain and a vignette, each with its number in the corner.
function standIn(i) {
  const [a, b] = [600, 400]
  const c = Object.assign(document.createElement('canvas'), { width: a, height: b })
  const g = c.getContext('2d')
  const rand = mulberry(101 + i * 17)
  const fill = (stops, x0 = 0, y0 = 0, x1 = 0, y1 = b) => {
    const s = g.createLinearGradient(x0, y0, x1, y1)
    for (const [k, col] of stops) s.addColorStop(k, col)
    return s
  }
  const glowAt = (x, y, r, col) => {
    const s = g.createRadialGradient(x, y, 0, x, y, r)
    s.addColorStop(0, col)
    s.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = s
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const ridge = (y, amp, col, seed, freq = 1) => {
    g.fillStyle = col
    g.beginPath()
    g.moveTo(0, b)
    for (let x = 0; x <= a; x += 10) g.lineTo(x, y + Math.sin(x * 0.012 * freq + seed) * amp + Math.sin(x * 0.031 * freq + seed * 2) * amp * 0.4)
    g.lineTo(a, b)
    g.fill()
  }
  switch (i % 8) {
    case 0: {
      // a city at dusk, over water
      g.fillStyle = fill([[0, '#2b2d6e'], [0.42, '#b9578c'], [0.6, '#f4a267'], [0.62, '#2a2350'], [1, '#141230']])
      g.fillRect(0, 0, a, b)
      glowAt(420, 230, 120, 'rgba(255, 190, 120, 0.5)')
      let x = 0
      while (x < a) {
        const w = 22 + rand() * 46, h = 50 + rand() * 150
        g.fillStyle = '#1c1736'
        g.fillRect(x, 248 - h, w, h)
        g.fillStyle = 'rgba(255, 214, 140, 0.8)'
        for (let k = 0; k < h / 9; k++) if (rand() < 0.35) g.fillRect(x + 4 + rand() * (w - 8), 250 - h + k * 9, 3, 4)
        x += w + 2
      }
      g.fillStyle = 'rgba(255, 200, 140, 0.25)'
      for (let k = 0; k < 40; k++) g.fillRect(rand() * a, 262 + rand() * 130, 20 + rand() * 60, 2)
      break
    }
    case 1: {
      // dunes, late in the day
      g.fillStyle = fill([[0, '#f6d9a6'], [0.5, '#f7b77a'], [1, '#e48a4f']])
      g.fillRect(0, 0, a, b)
      glowAt(170, 150, 140, 'rgba(255, 245, 210, 0.85)')
      ridge(210, 18, '#e9a15f', 1, 0.8)
      ridge(255, 26, '#d9813f', 3, 1)
      ridge(300, 22, '#c96a2e', 5, 1.3)
      ridge(350, 14, '#b4561f', 7, 1.6)
      break
    }
    case 2: {
      // the sea, and the sun on it
      g.fillStyle = fill([[0, '#8fb6e8'], [0.55, '#f7d2b0'], [0.56, '#2f6f8f'], [1, '#174a66']])
      g.fillRect(0, 0, a, b)
      glowAt(300, 205, 110, 'rgba(255, 236, 190, 0.9)')
      g.fillStyle = 'rgba(255, 236, 190, 0.7)'
      for (let k = 0; k < 60; k++) {
        const y = 230 + rand() * 160, w = (8 + rand() * 30) * (1 - (y - 230) / 260)
        g.fillRect(300 - w * 2 + rand() * w * 4, y, w, 2)
      }
      g.fillStyle = '#20384d'
      g.beginPath()
      g.moveTo(410, 222)
      g.lineTo(450, 222)
      g.lineTo(442, 230)
      g.lineTo(416, 230)
      g.fill()
      g.fillRect(428, 196, 2, 26)
      break
    }
    case 3: {
      // mountains and a lake
      g.fillStyle = fill([[0, '#a9cdf0'], [0.5, '#e6eef5'], [0.51, '#6f93b0'], [1, '#2f5068']])
      g.fillRect(0, 0, a, b)
      for (const [y, col, amp, s] of [[140, '#8aa3c2', 50, 1], [175, '#6e88a8', 40, 4], [200, '#53708f', 30, 7]]) ridge(y, amp, col, s, 1.4)
      g.fillStyle = 'rgba(255, 255, 255, 0.25)'
      for (let k = 0; k < 30; k++) g.fillRect(rand() * a, 215 + rand() * 170, 30 + rand() * 50, 1.5)
      g.fillStyle = '#20382e'
      for (let k = 0; k < 18; k++) {
        const x = rand() * a, h = 30 + rand() * 40
        g.beginPath()
        g.moveTo(x, 215 - h)
        g.lineTo(x + 10, 215)
        g.lineTo(x - 10, 215)
        g.fill()
      }
      break
    }
    case 4: {
      // a street at night, under lanterns
      g.fillStyle = fill([[0, '#0e0d24'], [1, '#2a1d3c']])
      g.fillRect(0, 0, a, b)
      for (let k = 0; k < 40; k++) glowAt(rand() * a, 220 + rand() * 180, 12 + rand() * 30, `rgba(255, ${140 + rand() * 80}, ${90 + rand() * 60}, 0.35)`)
      g.strokeStyle = 'rgba(40, 20, 30, 0.9)'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(0, 60)
      g.quadraticCurveTo(300, 150, 600, 70)
      g.stroke()
      for (let k = 0; k < 9; k++) {
        const x = 30 + k * 68, y = 60 + Math.sin((k / 8) * Math.PI) * 52 + 14
        glowAt(x, y + 14, 46, 'rgba(255, 120, 80, 0.45)')
        g.fillStyle = k % 2 ? '#ff5a4a' : '#ff8a3a'
        g.beginPath()
        g.ellipse(x, y + 14, 14, 18, 0, 0, 7)
        g.fill()
      }
      break
    }
    case 5: {
      // a flower, close
      g.fillStyle = fill([[0, '#3f6b45'], [1, '#9cc47a']], 0, 0, a, b)
      g.fillRect(0, 0, a, b)
      for (let k = 0; k < 24; k++) glowAt(rand() * a, rand() * b, 20 + rand() * 50, 'rgba(230, 255, 200, 0.25)')
      g.save()
      g.translate(330, 190)
      for (let k = 0; k < 9; k++) {
        g.rotate((Math.PI * 2) / 9)
        g.fillStyle = k % 2 ? '#ff9ac0' : '#ff7fae'
        g.beginPath()
        g.ellipse(0, -70, 34, 72, 0, 0, 7)
        g.fill()
      }
      g.fillStyle = '#ffd34f'
      g.beginPath()
      g.arc(0, 0, 32, 0, 7)
      g.fill()
      g.restore()
      break
    }
    case 6: {
      // a rainy window, and the city through it
      g.fillStyle = fill([[0, '#2b3a5c'], [1, '#141a2e']])
      g.fillRect(0, 0, a, b)
      const hues = ['255, 180, 90', '255, 110, 140', '120, 200, 255', '255, 230, 150']
      for (let k = 0; k < 50; k++) glowAt(rand() * a, rand() * b, 14 + rand() * 40, `rgba(${hues[k % 4]}, 0.35)`)
      g.fillStyle = 'rgba(220, 235, 255, 0.5)'
      for (let k = 0; k < 120; k++) {
        g.beginPath()
        g.ellipse(rand() * a, rand() * b, 2 + rand() * 3, 3 + rand() * 4, 0, 0, 7)
        g.fill()
      }
      break
    }
    default: {
      // green hills, and clouds
      g.fillStyle = fill([[0, '#7fb2ea'], [1, '#d6ecfa']])
      g.fillRect(0, 0, a, b)
      g.fillStyle = 'rgba(255, 255, 255, 0.9)'
      for (const [x, y] of [[120, 80], [380, 60], [500, 120]]) for (let k = 0; k < 6; k++) {
        g.beginPath()
        g.arc(x + k * 18 - 40, y + Math.sin(k * 2) * 8, 22 + (k % 3) * 6, 0, 7)
        g.fill()
      }
      ridge(220, 20, '#8fcf6a', 2, 0.9)
      ridge(270, 26, '#6ab651', 5, 1.1)
      ridge(320, 18, '#4f9a43', 8, 1.4)
      g.strokeStyle = '#e9d7a8'
      g.lineWidth = 10
      g.beginPath()
      g.moveTo(280, 400)
      g.quadraticCurveTo(330, 320, 300, 270)
      g.stroke()
    }
  }
  // grain, and a vignette, as a photo has
  for (let k = 0; k < 2600; k++) {
    g.fillStyle = `rgba(${rand() < 0.5 ? '255, 255, 255' : '0, 0, 0'}, ${0.04 + rand() * 0.06})`
    g.fillRect(rand() * a, rand() * b, 1.5, 1.5)
  }
  const v = g.createRadialGradient(a / 2, b / 2, b * 0.3, a / 2, b / 2, a * 0.62)
  v.addColorStop(0, 'rgba(0, 0, 0, 0)')
  v.addColorStop(1, 'rgba(10, 5, 15, 0.42)')
  g.fillStyle = v
  g.fillRect(0, 0, a, b)
  letter(g, String(i + 1).padStart(2, '0'), a - 34, b - 26, 22, 'rgba(255, 255, 255, 0.8)', { font: 'hand', weight: 700 })
  return c
}
