// Art and research, low-poly: a little reading room. Deep green walls over oak
// panelling, a herringbone floor and a worn rug, lamps lit warm.
//   exhibitions and talks  index cards in an oak card catalogue (its drawers
//                          have brass label holders)
//   works                  hung salon style on the back wall, each in its frame
//                          with a typed museum label, the two big ones under
//                          brass picture lights
//   publications           books standing face out in a tall bookcase, each with
//                          a manila library pocket on its cover
// A padded gallery bench, a green banker's lamp, a library ladder, a plant and a
// QUIET PLEASE sign. (Everything typed comes from src/data/research.js; what is
// still a placeholder is typed as grey lines.)
import * as THREE from 'three'
import { circle, curve, lerp, mix, mulberry, shade } from '../kit.js'
import { around8, calm, floaters, plainLit, toy } from '../fun.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { bigPlant, books, leaf, pot } from '../props.js'
import { letter } from '../type.js'
import { boxes } from '../../data/projects.js'
import { entries, words } from '../../data/research.js'

const { w: W, h: H, d: D } = cell('research')
export const atlas = 2048
export const seed = 7

const C = {
  wall: '#2f5d4c', // library green
  wallHigh: '#3a6d5a',
  oak: '#a8723f',
  oakDark: '#7a4c26',
  oakLight: '#c99358',
  brass: '#e0b34e',
  cream: '#fff4de',
  manila: '#f0d9a0',
  ink: '#22263f',
  velvet: '#2f7a5a',
  red: '#b8433a',
}
const BACK = -D // the back wall
const RAIL = 0.5 // the top of the panelling
const todo = (s) => !s || /^TODO/.test(s)
const kind = (k) => entries.filter((e) => e.kind === k)

export function build(m) {
  rim(m, W, H, D)
  room(m)
  m.at([-1.18, 0, BACK + 0.25], {}, () => catalogue(m))
  gallery(m)
  m.at(CASE_AT, {}, () => bookcase(m))
  m.part('ladder', [0.96, 0, -0.5], { ry: 0.08 }, () => ladder(m))
  m.at([0.02, 0, -0.56], {}, () => bench(m))
  m.part('plant', [-1.5, 0, -0.2], { ry: 1.2, s: 0.68 }, () => plant(m))
  m.part('stack', [0.62, 0, -0.32], { ry: -0.3 }, () => floorBooks(m))
  // two schoolhouse lamps hanging from the ceiling, a globe on a stand, a clock
  // on the bookcase, and Killua asleep on the bench
  PENDANTS.forEach(([x, z], k) => {
    m.part('pendant-' + k, [x, H, z], { cast: false }, () => pendant(m, k))
    m.light({ at: [x, H - PENDANT.drop - 0.06, z], dir: [0, -1, 0], w: 0.2, h: 0.2, c: '#ffd9a6', power: 0.16, rays: 20 })
  })
  m.at([GLOBE.x, 0, GLOBE.z], {}, () => globeStand(m))
  m.part('globe', [GLOBE.x, GLOBE.y, GLOBE.z], { rz: GLOBE.tilt }, () => globe(m))
  m.at([CLOCK.x, CASE.h + 0.04, CLOCK.z], { s: CLOCK.s }, () => mantelClock(m))
  sleepingCat(m)
  // ivy along the picture rail and off the top of the bookcase, the works on
  // brass cords, a ledge of little things behind the bench, and a cup of tea
  garland(m)
  cords(m)
  ledge(m)
  oldMap(m)
  hourglass(m)
  ivyPot(m)
  tea(m)
  // the room's own light, from the front, and a warm one from the ceiling
  m.light({ at: [0, H - 0.04, -0.08], dir: [0, -0.5, -0.86], w: W - 0.4, h: 0.06, c: '#ffe6c4', power: 0.62, rays: 40 })
  m.light({ at: [0, H - 0.05, -0.65], dir: [0, -1, 0], w: 0.8, h: 0.5, c: '#ffd9a6', power: 0.35, rays: 30 })
  tape(m, boxes.find((b) => b.id === 'research').label, W, { long: 1.5, turn: 0.012, off: 0.24 })
}

export const around = (m) => niche(m, 'research')

// ------------------------------------------------------------------- the room

function room(m) {
  // green walls, a little uneven, and a cream ceiling
  // (papered: a damask of brass leaves on deep green stripes)
  const paper = m.drawing(W, H, 170, (g, a, b) => wallpaper(g, a, b), C.wall)
  m.plane(W, H, { at: [0, 0, BACK], c: '#ffffff', uv: paper, grid: 0.12 })
  const sides = m.drawing(D, H, 170, (g, a, b) => wallpaper(g, a, b, 1.06), C.wall)
  m.twice(() => m.plane(D, H, { at: [-W / 2, 0, -D / 2], ry: Math.PI / 2, c: '#ffffff', uv: sides, grid: 0.12 }))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: '#f3e6cc', grid: 0.2 })
  // a cornice and a picture rail
  const trim = { c: C.cream, r: 0.008, seg: 1, hide: 'back', grid: 0.2 }
  m.box(W, 0.06, 0.05, { ...trim, at: [0, H - 0.06, BACK + 0.025] })
  m.box(W, 0.022, 0.025, { ...trim, at: [0, 1.5, BACK + 0.0125], c: C.oakLight })
  m.twice(() => {
    m.box(D, 0.06, 0.05, { ...trim, at: [-W / 2 + 0.025, H - 0.06, -D / 2], ry: Math.PI / 2 })
    m.box(D, 0.022, 0.025, { ...trim, at: [-W / 2 + 0.0125, 1.5, -D / 2], ry: Math.PI / 2, c: C.oakLight })
  })
  // oak panelling up to RAIL, with raised panels
  const panels = (long, place) => {
    const n = Math.round(long / 0.42), w = long / n
    place(() => {
      m.box(long, RAIL, 0.03, { c: C.oakDark, r: 0.005, seg: 1, hide: 'back', at: [0, 0, 0.015], grid: 0.2 })
      for (let i = 0; i < n; i++) m.box(w - 0.07, RAIL - 0.16, 0.022, { c: C.oak, r: 0.012, seg: 2, at: [-long / 2 + w * (i + 0.5), 0.09, 0.035], gloss: 0.3, vary: 0.05 })
      m.box(long, 0.035, 0.06, { c: C.oakLight, r: 0.012, seg: 2, at: [0, RAIL - 0.02, 0.03], gloss: 0.4 })
      m.box(long, 0.07, 0.05, { c: shade(C.oakDark, 0.85), r: 0.008, seg: 1, at: [0, 0, 0.025] })
    })
  }
  panels(W, (fn) => m.at([0, 0, BACK], {}, fn))
  m.twice(() => panels(D, (fn) => m.at([-W / 2, 0, -D / 2], { ry: Math.PI / 2 }, fn)))
  // a herringbone floor, and a worn rug in the middle
  const floor = m.drawing(W, D, 150, (g, a, b) => herringbone(g, a, b), C.oakLight)
  m.floor(W, D, { at: [0, 0, -D / 2], c: '#ffffff', uv: floor, bounce: C.oakLight, gloss: 0.35, grid: 0.25 })
  const rug = m.drawing(1.5, 0.78, 200, (g, a, b) => carpet(g, a, b), C.red)
  m.floor(1.5, 0.78, { at: [0.02, 0.004, -0.6], c: '#ffffff', uv: rug, bounce: C.red, grid: 0.25 })
  // the QUIET PLEASE sign, over the card catalogue
  m.part('sign', [-1.18, 1.36, BACK + 0.006], { rz: 0.015 }, () => {
    m.box(0.5, 0.11, 0.012, { mid: true, c: C.ink, r: 0.012, seg: 2, gloss: 0.5 })
    m.card(0.47, 0.085, 600, (g, a, b) => {
      g.fillStyle = C.ink
      g.fillRect(0, 0, a, b)
      g.strokeStyle = C.brass
      g.lineWidth = b * 0.06
      g.strokeRect(b * 0.09, b * 0.09, a - b * 0.18, b * 0.82)
      letter(g, words.quiet, a / 2, b / 2, b * 0.48, C.brass, { caps: true, track: 0.2, weight: 700, max: a * 0.84 })
    }, { at: [0, 0, 0.0065], c: C.ink })
  })
}

function wallpaper(g, a, b, light = 1) {
  const u = a / (a > b * 1.2 ? W : D) // pixels to a room unit
  g.fillStyle = shade(C.wall, light)
  g.fillRect(0, 0, a, b)
  // wide stripes, a shade apart, with a thin line of brass between
  const band = 0.2 * u
  for (let x = 0, i = 0; x < a; x += band, i++) {
    if (i % 2) {
      g.fillStyle = shade(C.wallHigh, light * 0.97)
      g.fillRect(x, 0, band, b)
    }
    g.fillStyle = 'rgba(224, 179, 78, 0.18)'
    g.fillRect(x - 0.6, 0, 1.2, b)
  }
  // a small flower, in rows, staggered: five round petals and a dot
  const leafy = (cx, cy, r) => {
    g.fillStyle = 'rgba(232, 196, 110, 0.17)'
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * Math.PI * 2 - Math.PI / 2
      g.beginPath()
      g.arc(cx + Math.cos(t) * r * 0.42, cy + Math.sin(t) * r * 0.42, r * 0.34, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = 'rgba(240, 206, 120, 0.4)'
    g.beginPath()
    g.arc(cx, cy, r * 0.18, 0, Math.PI * 2)
    g.fill()
  }
  for (let row = 0, y = 0.08 * u; y < b; y += 0.17 * u, row++)
    for (let x = (row % 2 ? 0.1 : 0.0) * u + band / 2; x < a + band; x += band * 2) leafy(x + (row % 2 ? band : 0) - band, y, 0.045 * u)
  // darker up by the ceiling and down by the panelling, where the lamps don't reach
  const fade = g.createLinearGradient(0, 0, 0, b)
  fade.addColorStop(0, 'rgba(10, 30, 22, 0.42)')
  fade.addColorStop(0.35, 'rgba(10, 30, 22, 0)')
  fade.addColorStop(0.75, 'rgba(10, 30, 22, 0)')
  fade.addColorStop(1, 'rgba(10, 30, 22, 0.25)')
  g.fillStyle = fade
  g.fillRect(0, 0, a, b)
}

function herringbone(g, a, b) {
  const rand = mulberry(5)
  const L = a / 16, T = L / 3.2, s = Math.SQRT1_2
  g.fillStyle = '#7a4a24'
  g.fillRect(0, 0, a, b)
  g.lineWidth = Math.max(1, T * 0.08)
  g.strokeStyle = 'rgba(60, 30, 10, 0.45)'
  // boards at 45°, each column a zigzag of left- and right-leaning ones
  for (let col = -1; col * L * s * 2 < a + L; col++)
    for (let row = -2; row * T * 2 * s < b + L; row++)
      for (const side of [0, 1]) {
        g.save()
        g.translate(col * L * s * 2 + side * L * s, row * T * 2 * s + side * T * s)
        g.rotate(side ? -Math.PI / 4 : Math.PI / 4)
        g.fillStyle = mix('#b47a42', '#d6a066', rand())
        g.fillRect(0, 0, L, T)
        g.strokeRect(0, 0, L, T)
        g.restore()
      }
}

// an old rug: a red field, a border, a medallion
function carpet(g, a, b) {
  const s = b / 10
  g.fillStyle = '#8f2f2c'
  g.fillRect(0, 0, a, b)
  g.fillStyle = '#e7c98a'
  g.fillRect(s * 0.35, s * 0.35, a - s * 0.7, b - s * 0.7)
  g.fillStyle = '#28406b'
  g.fillRect(s * 0.6, s * 0.6, a - s * 1.2, b - s * 1.2)
  g.fillStyle = '#b8433a'
  g.fillRect(s * 1.2, s * 1.2, a - s * 2.4, b - s * 2.4)
  // little diamonds round the border
  g.fillStyle = '#e7c98a'
  for (let x = s * 1.3; x < a - s; x += s * 0.6)
    for (const y of [s * 0.9, b - s * 0.9]) {
      g.beginPath()
      g.moveTo(x, y - s * 0.18)
      g.lineTo(x + s * 0.14, y)
      g.lineTo(x, y + s * 0.18)
      g.lineTo(x - s * 0.14, y)
      g.fill()
    }
  // the medallion
  for (const [r, c] of [[3.1, '#e7c98a'], [2.6, '#28406b'], [1.9, '#e9a24a'], [1.2, '#8f2f2c'], [0.5, '#e7c98a']]) {
    g.fillStyle = c
    g.beginPath()
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2, k = i % 2 ? 0.72 : 1
      g.lineTo(a / 2 + Math.cos(t) * r * s * 1.5 * k, b / 2 + Math.sin(t) * r * s * k)
    }
    g.fill()
  }
  // and wear: paler where feet go
  const worn = g.createRadialGradient(a / 2, b * 0.4, 0, a / 2, b * 0.4, a * 0.45)
  worn.addColorStop(0, 'rgba(255, 230, 200, 0.16)')
  worn.addColorStop(1, 'rgba(255, 230, 200, 0)')
  g.fillStyle = worn
  g.fillRect(0, 0, a, b)
}

// ---------------------------------------------------------- the card catalogue

// Oak, on a stand, with rows of small drawers: brass label holders and cup
// pulls. The first drawers hold the exhibitions and the talks.
const CAT = { w: 0.78, h: 0.66, d: 0.4, legs: 0.3, cols: 3, rows: 5 }
export const DRAWERS = [] // where each drawer is (for play): { name, x, y, w, h, label }
function catalogue(m) {
  const { w, h, d, legs, cols, rows } = CAT
  const wood = { c: C.oak, r: 0.01, seg: 1, gloss: 0.35, grid: 0.15 }
  // the stand: four legs and a rail
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.cyl(0.026, 0.02, legs, { at: [x * (w / 2 - 0.05), 0, z * (d / 2 - 0.05)], c: C.oakDark, sides: 8, r: 0.006, seg: 1 })
  m.box(w - 0.04, 0.05, d - 0.04, { ...wood, c: C.oakDark, at: [0, legs - 0.05, 0] })
  // the case
  m.at([0, legs, 0], {}, () => {
    m.box(w, h, d, { ...wood, hide: 'front' })
    m.box(w + 0.05, 0.035, d + 0.04, { ...wood, c: C.oakLight, at: [0, h, 0.01], r: 0.012, seg: 2 })
    m.box(w + 0.03, 0.03, d + 0.02, { ...wood, c: C.oakDark, at: [0, -0.015, 0.005] })
    const [dw, dh] = [(w - 0.06) / cols, (h - 0.06) / rows]
    m.box(w, h, 0.02, { ...wood, c: C.oakDark, at: [0, 0, d / 2 - 0.03] })
    const labels = [words.drawers.exhibition, words.drawers.talk]
    const az = ['A – C', 'D – F', 'G – I', 'J – L', 'M – O', 'P – R', 'S – U', 'V – X', 'Y – Z', 'MAPS', 'PRINTS', 'MISC.', 'NOTES']
    let n = 0
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const x = -w / 2 + 0.03 + dw * (c + 0.5), y = h - 0.03 - dh * (r + 0.5)
        const mine = n < labels.length
        const label = mine ? labels[n] : az[n - labels.length] ?? ''
        const name = mine ? 'drawer-' + n : null
        const front = () => drawer(m, dw - 0.012, dh - 0.012, label, mine)
        if (name) m.part(name, [x, y, d / 2 - 0.02], {}, front)
        else m.at([x, y, d / 2 - 0.02], {}, front)
        DRAWERS.push({ name, x, y: legs + y, w: dw, h: dh, label })
        n++
      }
    // on top: the banker's lamp, a box of blank cards and a little bell
    m.part('lamp', [-0.17, h + 0.035, 0.02], { ry: 0.3 }, () => bankersLamp(m))
    m.light({ at: [-0.17, h + 0.155, 0.04], r: 0.03, c: '#ffd58a', power: 0.32, rays: 60, halo: 0.22 })
    m.at([0.2, h + 0.035, 0.05], { ry: -0.25 }, () => {
      m.box(0.16, 0.05, 0.11, { c: C.oakDark, r: 0.006, seg: 1, hide: 'top' })
      for (let i = 0; i < 9; i++) m.box(0.145, 0.08 + (i % 3) * 0.004, 0.002, { c: i % 4 ? C.cream : '#f6c9cf', at: [0, 0.005, -0.045 + i * 0.011], r: 0, rx: 0.08 })
    })
    m.part('bell', [0.31, h + 0.035, -0.08], {}, () => {
      m.cyl(0.03, 0.03, 0.008, { c: C.ink, sides: 12, r: 0.003, seg: 1 })
      m.lathe([[0.026, 0.008], [0.024, 0.016], [0.016, 0.03], [0.006, 0.036], [0, 0.037]], { c: C.brass, sides: 12, gloss: 0.9, flat: true })
      m.cyl(0.004, 0.004, 0.012, { at: [0, 0.036, 0], c: C.brass, sides: 6, r: 0 })
    })
  })
}

// one drawer front, standing out from (0, 0, 0)
function drawer(m, w, h, label, mine) {
  m.box(w, h, 0.03, { mid: true, c: (x, y) => mix(C.oakLight, C.oak, 0.5 + 0.5 * Math.sin(x * 40 + y * 9)), r: 0.008, seg: 1, gloss: 0.4, at: [0, 0, 0.015] })
  // the label holder: a brass frame with a typed card in it
  m.at([0, h * 0.16, 0.031], {}, () => {
    m.frame(w * 0.62, h * 0.32, 0.006, 0.004, { c: C.brass, gloss: 0.9, round: 0.004, round2: 0.002 })
    m.card(w * 0.62 - 0.012, h * 0.32 - 0.012, 1400, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      letter(g, label, a / 2, b / 2, b * 0.56, mine ? C.ink : '#6d6658', { caps: true, track: 0.1, weight: mine ? 700 : 600, max: a * 0.88 })
    }, { at: [0, 0, 0.001], c: C.cream })
  })
  // a cup pull
  m.at([0, -h * 0.2, 0.031], {}, () => m.extrude([...circle(0.02, 10, Math.PI, Math.PI * 2), [0.02, 0.004], [-0.02, 0.004]], 0.012, { c: C.brass, gloss: 0.9, r: 0.002, seg: 1 }))
}

// green glass on a brass stand: it glows
function bankersLamp(m) {
  m.cyl(0.05, 0.05, 0.012, { c: C.brass, sides: 14, r: 0.004, seg: 1, gloss: 0.85 })
  m.cyl(0.007, 0.007, 0.12, { at: [0, 0.01, 0], c: C.brass, sides: 6, r: 0, gloss: 0.85 })
  m.at([0, 0.13, 0.015], { rx: -0.12 }, () => {
    // the shade: half a tube, green outside and lit inside
    m.skin(10, 4, (u, v) => {
      const a = Math.PI * (1 - u)
      return [lerp(-0.085, 0.085, v), Math.sin(a) * 0.04, Math.cos(a) * 0.045]
    }, { c: '#1f7a4a', flat: true, gloss: 0.9, glow: 0.25 })
    m.skin(10, 4, (u, v) => {
      const a = Math.PI * u
      return [lerp(-0.08, 0.08, v), Math.sin(a) * 0.036, Math.cos(a) * 0.041]
    }, { c: '#fff1c6', glow: 1.6 })
    m.twice(() => m.cyl(0.042, 0.042, 0.006, { at: [0.087, 0, 0], rz: Math.PI / 2, c: C.brass, sides: 10, r: 0, flat: true }))
  })
}

// ------------------------------------------------------------------ the works

// Hung salon style: [x, y (middle), width, height, how wide the frame is]
const HANG = [
  [0.1, 1.02, 0.6, 0.46, 0.045], // the big one, in the middle
  [-0.48, 1.06, 0.34, 0.42, 0.03],
  [0.62, 1.16, 0.3, 0.3, 0.03],
  [0.62, 0.72, 0.26, 0.24, 0.03],
]
const FRAMES = { gold: ['#e3b24b', '#fbe39b'], black: ['#23232b', '#4a4a58'], oak: ['#a5713e', '#d09a5c'], white: ['#f6f1e6', '#ffffff'] }
export const HUNG = [] // where each work is, for play
function gallery(m) {
  kind('work').forEach((e, i) => {
    const [x, y, w, h, k] = HANG[i % HANG.length]
    const [c, edge] = FRAMES[e.frame] ?? FRAMES.oak
    m.part('work-' + i, [x, y, BACK + 0.004], {}, () => {
      m.frame(w, h, k, 0.03, { c: (px, py, pz) => (pz > 0.026 ? edge : c), r: 0.006, seg: 2, gloss: e.frame === 'gold' ? 0.9 : 0.5, flat: true, round: 0.006, round2: 0.003 })
      const mat = e.frame === 'white' ? 0.035 : 0
      if (mat) m.box(w - k * 2, h - k * 2, 0.006, { mid: true, c: '#fffdf7', r: 0, at: [0, 0, 0.012] })
      m.card(w - k * 2 - mat * 2, h - k * 2 - mat * 2, 420, (g, a, b) => painting(g, a, b, i), { at: [0, 0, 0.016], c: '#d8b88a' })
    })
    HUNG.push({ x, y, w, h })
    // its label, typed, beside it
    const lx = i >= 2 ? x - w / 2 - 0.075 : x + w / 2 + 0.07, ly = y - h / 2 + 0.04
    m.at([lx, ly, BACK + 0.004], {}, () => {
      m.box(0.1, 0.065, 0.004, { mid: true, c: '#fffdf6', r: 0.001, seg: 1 })
      m.card(0.094, 0.06, 2000, (g, a, b) => museumLabel(g, a, b, e), { at: [0, 0, 0.0022], c: '#fffdf6' })
    })
  })
  // brass picture lights over the two biggest
  for (const i of [0, 1]) {
    const [x, y, , h] = HANG[i]
    const top = y + h / 2 + 0.06
    m.at([x, top, BACK], {}, () => {
      m.box(0.05, 0.03, 0.012, { mid: true, c: C.brass, r: 0.004, seg: 1, gloss: 0.9, at: [0, 0, 0.006] })
      m.tube([[0, 0, 0.01], [0, 0.03, 0.05], [0, 0.03, 0.09]], 0.004, { c: C.brass, sides: 5, n: 6 })
      m.at([0, 0.03, 0.095], { rx: 0.9 }, () => {
        m.cyl(0.022, 0.022, i ? 0.16 : 0.24, { mid: true, rz: Math.PI / 2, c: C.brass, sides: 10, r: 0.004, seg: 1, gloss: 0.9 })
        m.box(i ? 0.15 : 0.23, 0.004, 0.016, { mid: true, at: [0, -0.016, 0.006], c: '#fff3cf', glow: 2, r: 0 })
      })
    })
    m.light({ at: [x, top, BACK + 0.09], dir: [0, -0.62, -0.78], w: i ? 0.14 : 0.22, h: 0.02, c: '#ffe2a8', power: 0.38, rays: 40 })
  }
}

// A stand-in for each work until its photo comes: a little landscape, shapes,
// leaves, a wave.
function painting(g, a, b, i) {
  const fill = (c, f) => {
    g.fillStyle = c
    g.beginPath()
    f()
    g.fill()
  }
  if (i % 4 === 0) {
    const sky = g.createLinearGradient(0, 0, 0, b)
    sky.addColorStop(0, '#f6c28b')
    sky.addColorStop(0.6, '#f3e1c0')
    g.fillStyle = sky
    g.fillRect(0, 0, a, b)
    fill('#f08a5d', () => g.arc(a * 0.68, b * 0.36, b * 0.12, 0, 7))
    fill('#7d9c8c', () => (g.moveTo(0, b * 0.62), g.quadraticCurveTo(a * 0.3, b * 0.38, a * 0.62, b * 0.6), g.quadraticCurveTo(a * 0.8, b * 0.5, a, b * 0.56), g.lineTo(a, b), g.lineTo(0, b)))
    fill('#4f7364', () => (g.moveTo(0, b * 0.78), g.quadraticCurveTo(a * 0.45, b * 0.6, a, b * 0.8), g.lineTo(a, b), g.lineTo(0, b)))
  } else if (i % 4 === 1) {
    g.fillStyle = '#efe6d4'
    g.fillRect(0, 0, a, b)
    fill('#d9493e', () => g.arc(a * 0.4, b * 0.4, a * 0.26, 0, 7))
    fill('#2f5aa8', () => g.rect(a * 0.38, b * 0.48, a * 0.42, b * 0.34))
    fill('#f2c14e', () => g.arc(a * 0.72, b * 0.3, a * 0.12, 0, 7))
    g.fillStyle = '#1d1d26'
    g.fillRect(a * 0.12, b * 0.86, a * 0.76, b * 0.02)
  } else if (i % 4 === 2) {
    g.fillStyle = '#1f3d34'
    g.fillRect(0, 0, a, b)
    for (let k = 0; k < 9; k++) {
      g.save()
      g.translate(a * 0.5, b * 0.95)
      g.rotate(-1.2 + k * 0.3)
      fill(k % 2 ? '#7fbf8c' : '#a6d6a0', () => (g.moveTo(0, 0), g.quadraticCurveTo(a * 0.18, -b * 0.4, 0, -b * 0.78), g.quadraticCurveTo(-a * 0.18, -b * 0.4, 0, 0)))
      g.restore()
    }
  } else {
    g.fillStyle = '#f7f3ea'
    g.fillRect(0, 0, a, b)
    g.strokeStyle = '#26315e'
    g.lineCap = 'round'
    for (let k = 0; k < 4; k++) {
      g.lineWidth = b * (0.05 - k * 0.009)
      g.beginPath()
      for (let x = 0; x <= a; x += a / 40) g.lineTo(x, b * (0.35 + k * 0.13) + Math.sin((x / a) * 7 + k) * b * 0.06)
      g.stroke()
    }
  }
}

// a museum label: the title in bold, then the year, what it is made of and how
// big it is (what is still to come is a grey line)
function museumLabel(g, a, b, e) {
  g.fillStyle = '#fffdf6'
  g.fillRect(0, 0, a, b)
  const line = (text, y, size, o = {}) => {
    if (todo(text)) {
      g.fillStyle = '#d8d2c6'
      g.fillRect(a * 0.08, y - size * 0.3, a * (o.long ?? 0.6), size * 0.6)
    } else letter(g, text, a * 0.08, y, size, C.ink, { align: 'left', max: a * 0.84, ...o })
  }
  line(e.title, b * 0.24, b * 0.14, { weight: 700, long: 0.7 })
  line(e.when, b * 0.47, b * 0.11, { long: 0.3 })
  line(e.medium, b * 0.66, b * 0.11, { long: 0.55 })
  line(e.size, b * 0.84, b * 0.11, { long: 0.4 })
}

// ------------------------------------------------------------ the publications

// A tall oak bookcase: the publications stand face out on the top shelves,
// each with a manila library pocket and its card; the rest of it is books.
const CASE = { w: 0.6, h: 1.46, d: 0.32, shelves: [0.06, 0.4, 0.74, 1.08] }
export const PUBS = [] // where each one stands, for play
function bookcase(m) {
  const { w, h, d, shelves } = CASE
  const wood = { c: C.oak, r: 0.008, seg: 1, gloss: 0.35, grid: 0.2 }
  m.box(w, h, 0.02, { ...wood, c: C.oakDark, at: [0, 0, -d / 2 + 0.01] })
  m.twice(() => m.box(0.035, h, d, { ...wood, at: [w / 2 - 0.0175, 0, 0] }))
  m.box(w + 0.05, 0.04, d + 0.03, { ...wood, c: C.oakLight, at: [0, h, 0.01], r: 0.012, seg: 2 })
  m.box(w, 0.06, d, { ...wood, c: C.oakDark, at: [0, 0, 0] })
  for (const y of shelves.slice(1)) m.box(w - 0.07, 0.025, d - 0.02, { ...wood, at: [0, y - 0.025, 0] })
  // a little brass rail on the two top shelves, so what stands face out can't slip
  for (const y of shelves.slice(2)) m.box(w - 0.07, 0.006, 0.006, { c: C.brass, r: 0, at: [0, y + 0.05, d / 2 - 0.02], gloss: 0.9 })
  // the publications, face out, two to a shelf from the top
  const pubs = kind('publication')
  const colours = [['#2f4d8f', '#f2c14e'], ['#8f2f3a', '#f3e1c0'], ['#2e6b52', '#f3e1c0'], ['#5a3f8a', '#f2c14e']]
  pubs.forEach((e, i) => {
    const row = shelves[3 - Math.floor(i / 2)], x = (i % 2 ? 1 : -1) * 0.125
    const [cover, ink] = colours[i % colours.length]
    m.part('pub-' + i, [x, row, d / 2 - 0.09], { rx: -0.16 }, () => publication(m, e, i, cover, ink))
    PUBS.push({ x, y: row })
  })
  // and books, spines out, on the rest
  const rand = mulberry(11)
  const tones = ['#2f4d8f', '#8f2f3a', '#2e6b52', '#c98a3c', '#5a3f8a', '#e2d2b0', '#3f6f8a', '#a24a3a', '#2b2b3a']
  const full = 4 - Math.ceil(pubs.length / 2)
  for (const [k, y] of shelves.entries()) {
    if (k >= full) continue
    const list = Array.from({ length: 13 }, (_, j) => ({ c: tones[Math.floor(rand() * tones.length)], w: 0.03 + rand() * 0.014, h: 0.76 + rand() * 0.2, lean: j === 9 ? -0.25 : 0, band: rand() < 0.5 ? C.brass : '#f3e1c0' }))
    m.at([-w / 2 + 0.045, y, 0.0], {}, () => books(m, k ? list : list.slice(0, 11), { h: 0.3, d: 0.2 }))
  }
}

// a slim book, face out, with a manila pocket on its cover and a card in that
function publication(m, e, i, cover, ink) {
  const [w, h] = [0.2, 0.27]
  m.box(w, h, 0.03, { c: cover, r: 0.006, seg: 1, gloss: 0.3 })
  m.box(w - 0.012, h - 0.008, 0.026, { c: '#f8f0dc', r: 0.002, seg: 1, at: [0.004, 0.004, 0] })
  m.card(w - 0.02, h - 0.02, 900, (g, a, b) => {
    g.fillStyle = cover
    g.fillRect(0, 0, a, b)
    g.strokeStyle = ink
    g.lineWidth = a * 0.012
    g.strokeRect(a * 0.06, a * 0.06, a * 0.88, b - a * 0.12)
    if (todo(e.title))
      for (const [y, l] of [[0.16, 0.7], [0.24, 0.5]]) {
        g.fillStyle = shade(cover, 1.45)
        g.fillRect(a * (0.5 - l / 2), b * y, a * l, b * 0.035)
      }
    else {
      // the title (or its short cover title), on as many lines as it needs, three at most
      const lines = wrap(e.cover ?? e.title, 17).slice(0, 3), size = b * (lines.length > 2 ? 0.058 : 0.072)
      lines.forEach((l, k) => letter(g, l, a / 2, b * 0.14 + k * size * 1.18, size, ink, { max: a * 0.8, weight: 700 }))
    }
  }, { at: [0, h / 2, 0.0155], c: cover })
  // its card, standing up out of the pocket
  m.part('card-' + i, [0, 0.03, 0.019], {}, () =>
    m.card(0.12, 0.14, 1200, (g, a, b) => {
      g.fillStyle = C.cream
      g.fillRect(0, 0, a, b)
      g.fillStyle = '#d9534f'
      g.fillRect(0, b * 0.14, a, b * 0.012)
      g.fillStyle = '#9fb7d9'
      for (let k = 0; k < 8; k++) g.fillRect(0, b * (0.25 + k * 0.09), a, b * 0.006)
      letter(g, words.dateDue, a / 2, b * 0.07, b * 0.06, C.ink, { caps: true, track: 0.2, weight: 700, max: a * 0.8 })
    }, { at: [0, 0.07, 0], c: C.cream }),
  )
  // the pocket, low on the cover
  m.at([0, 0.025, 0.024], {}, () => {
    m.box(0.14, 0.09, 0.006, { c: C.manila, r: 0.002, seg: 1 })
    m.card(0.132, 0.05, 1200, (g, a, b) => {
      g.fillStyle = C.manila
      g.fillRect(0, 0, a, b)
      letter(g, words.dateDue, a / 2, b * 0.34, b * 0.26, '#7a5a2a', { caps: true, track: 0.2, weight: 700, max: a * 0.8 })
      g.fillStyle = 'rgba(122, 90, 42, 0.45)'
      for (const y of [0.62, 0.8]) g.fillRect(a * 0.1, b * y, a * 0.8, b * 0.03)
    }, { at: [0, 0.055, 0.0035], c: C.manila })
  })
}

// words into lines of about `n` letters each
const wrap = (text, n) =>
  text.split(' ').reduce((lines, w) => {
    const last = lines[lines.length - 1]
    if (last && (last + ' ' + w).length <= n) lines[lines.length - 1] = last + ' ' + w
    else lines.push(w)
    return lines
  }, [])

// --------------------------------------------------------------- and the rest

// ---- the new things
const PENDANT = { drop: 0.3 } // how far a lamp hangs from the ceiling, to its shade
const PENDANTS = [[-0.62, -0.66], [0.66, -0.66]]
const GLOBE = { x: -0.62, z: -0.26, y: 0.52, r: 0.105, tilt: 0.41 }
const CLOCK = { x: 1.18, z: -D + 0.2, s: 0.8 }
const KILLUA = { x: -0.22, y: 0.262, z: -0.55 } // on the bench, at its left end

// a schoolhouse lamp: a cord, a brass cap and a milky glass globe, lit
function pendant(m) {
  const d = PENDANT.drop
  m.cyl(0.045, 0.03, 0.022, { at: [0, -0.022, 0], c: C.brass, sides: 12, r: 0.004, seg: 1, gloss: 0.9 })
  m.tube([[0, -0.02, 0], [0, -d + 0.03, 0]], 0.0045, { c: '#2b2420', sides: 5, n: 2 })
  m.cyl(0.024, 0.042, 0.05, { at: [0, -d - 0.02, 0], c: C.brass, sides: 12, r: 0.006, seg: 1, gloss: 0.9 })
  m.cyl(0.044, 0.044, 0.012, { at: [0, -d - 0.03, 0], c: shade(C.brass, 0.8), sides: 12, r: 0.004, seg: 1, gloss: 0.9 })
  m.ball([0.078, 0.07, 0.078], { at: [0, -d - 0.085, 0], c: '#fff4dc', glow: 1.7, detail: 2 })
}

// a globe on a three-legged stand, with a brass ring round it pole to pole
function globeStand(m) {
  const { y, r, tilt } = GLOBE
  const wood = { c: C.oakDark, sides: 6, n: 6 }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.5
    m.tube([[Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13], [Math.cos(a) * 0.09, 0.16, Math.sin(a) * 0.09], [Math.cos(a) * 0.05, y - r - 0.07, Math.sin(a) * 0.05]], 0.011, wood)
    m.ball(0.016, { at: [Math.cos(a) * 0.13, 0.01, Math.sin(a) * 0.13], c: C.brass, detail: 1, gloss: 0.8 })
  }
  m.cyl(0.06, 0.04, 0.03, { at: [0, y - r - 0.08, 0], c: C.oak, sides: 10, r: 0.008, seg: 1, gloss: 0.4 })
  m.cyl(0.012, 0.012, 0.04, { at: [0, y - r - 0.05, 0], c: C.brass, sides: 6, r: 0.002, seg: 1 })
  // the ring, a little away from the globe, from below it round one side to the top
  m.at([0, y, 0], { rz: tilt }, () => {
    const ring = Array.from({ length: 19 }, (_, i) => {
      const t = -Math.PI / 2 + (i / 18) * Math.PI
      return [Math.cos(t) * (r + 0.018), Math.sin(t) * (r + 0.018), 0]
    }).map(([x, yy, z]) => [-x, yy, z])
    m.tube(ring, 0.006, { c: C.brass, sides: 5, n: 36, gloss: 0.9 })
    for (const s of [-1, 1]) m.ball(0.01, { at: [0, s * (r + 0.018), 0], c: C.brass, detail: 1, gloss: 0.9 })
  })
}

// the globe itself: seas, and lands made up from a few waves on the sphere
function globe(m) {
  const { r } = GLOBE
  const land = (x, y, z) => {
    // (as the room has it, so taken back to the globe's own middle)
    if (Math.hypot(x, y, z) > r * 1.6) [x, y, z] = [x - GLOBE.x, y - GLOBE.y, z - GLOBE.z]
    const l = Math.hypot(x, y, z) || 1
    const [a, b, c] = [x / l, y / l, z / l]
    if (Math.abs(b) > 0.86) return '#f4f1ea'
    const v = Math.sin(a * 3.3 + 1.2) * Math.cos(b * 2.6 - 0.4) + 0.8 * Math.sin(c * 4.1 + a * 1.7 + 0.6) + 0.45 * Math.sin(b * 6.3 + c * 2.2)
    if (v > 0.1) return mix('#8fbf6a', '#d9c27f', Math.min(1, (v - 0.1) * 1.1 + Math.abs(b) * 0.3))
    return mix('#3f86c8', '#2c6aa8', 0.5 + 0.5 * Math.sin(a * 9 + c * 7))
  }
  m.ball(r, { c: land, flat: true, detail: 3, gloss: 0.6 })
  m.cyl(0.006, 0.006, r * 2 + 0.03, { mid: true, c: C.brass, sides: 5, r: 0 })
}

// a mantel clock on top of the bookcase: an arched oak case and a cream face;
// its hands keep the real time
function mantelClock(m) {
  const wood = { c: C.oakDark, r: 0.01, seg: 2, gloss: 0.5 }
  m.part('clock', [0, 0, 0], {}, () => {
    m.box(0.22, 0.02, 0.1, { ...wood, c: C.oak })
    m.box(0.19, 0.12, 0.085, { ...wood, at: [0, 0.02, 0] })
    m.cyl(0.095, 0.095, 0.085, { at: [0, 0.135, -0.0425], rx: Math.PI / 2, c: C.oakDark, sides: 16, r: 0.008, seg: 1, gloss: 0.5 })
    m.ball(0.014, { at: [0, 0.235, 0], c: C.brass, detail: 1, gloss: 0.9 })
    m.cyl(0.072, 0.072, 0.006, { at: [0, 0.12, 0.043], rx: Math.PI / 2, c: C.brass, sides: 18, r: 0.002, seg: 1, gloss: 0.9 })
    m.card(0.12, 0.12, 900, (g, a, b) => clockFace(g, a, b), { at: [0, 0.12, 0.05], c: '#fff6e2' })
    for (const s of [-1, 1]) m.ball([0.016, 0.01, 0.016], { at: [s * 0.08, -0.004, 0.03], c: C.brass, detail: 1, gloss: 0.8 })
  })
  m.part('clock-hour', [0, 0.12, 0.054], {}, () => m.box(0.008, 0.036, 0.003, { at: [0, -0.006, 0], c: C.ink, r: 0.001, seg: 1 }))
  m.part('clock-minute', [0, 0.12, 0.057], {}, () => m.box(0.005, 0.05, 0.003, { at: [0, -0.008, 0], c: C.ink, r: 0.001, seg: 1 }))
  m.ball(0.006, { at: [0, 0.12, 0.06], c: C.brass, detail: 1 })
}

function clockFace(g, a, b) {
  const cx = a / 2, cy = b / 2, R = a * 0.48
  g.fillStyle = C.brass
  g.fillRect(0, 0, a, b)
  g.fillStyle = '#fff6e2'
  g.beginPath()
  g.arc(cx, cy, R, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = C.ink
  for (let i = 0; i < 60; i++) {
    const t = (i / 60) * Math.PI * 2, big = i % 5 === 0
    g.lineWidth = big ? a * 0.022 : a * 0.008
    g.beginPath()
    g.moveTo(cx + Math.sin(t) * R * (big ? 0.78 : 0.86), cy - Math.cos(t) * R * (big ? 0.78 : 0.86))
    g.lineTo(cx + Math.sin(t) * R * 0.93, cy - Math.cos(t) * R * 0.93)
    g.stroke()
  }
  g.fillStyle = C.ink
  g.font = `700 ${a * 0.13}px "Shelf Print", serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [n, t] of [[12, 0], [3, 0.25], [6, 0.5], [9, 0.75]]) g.fillText(String(n), cx + Math.sin(t * Math.PI * 2) * R * 0.6, cy - Math.cos(t * Math.PI * 2) * R * 0.6)
}

// Killua, small and black, curled up asleep at one end of the bench. The head
// and the eyelids move, so they are parts of their own.
const FUR = '#2c2a36'
function sleepingCat(m) {
  const { x, y, z } = KILLUA
  const f = { c: FUR, flat: true, chip: 0.03 }
  m.part('killua', [x, y, z], { cast: false }, () => {
    m.ball([0.125, 0.07, 0.095], { ...f, at: [0.01, 0.052, -0.005], detail: 2, warp: (px, py, pz) => [px, Math.max(py, -0.05), pz] })
    m.ball([0.06, 0.055, 0.07], { ...f, at: [0.075, 0.055, -0.02], detail: 1 })
    m.tube([[0.12, 0.02, -0.04], [0.14, 0.018, 0.04], [0.07, 0.016, 0.1], [-0.03, 0.016, 0.105], [-0.1, 0.02, 0.085]], (t) => lerp(0.02, 0.014, t), { ...f, sides: 6, n: 14 })
    for (const px of [-0.085, -0.045]) m.ball([0.024, 0.017, 0.03], { ...f, at: [px, 0.016, 0.07], detail: 1 })
  })
  // (the head a size up from life: a big head is a cute one)
  m.part('killua-head', [x - 0.095, y + 0.075, z + 0.035], { cast: false, s: 1.2 }, () => {
    m.ball([0.068, 0.058, 0.062], { ...f, detail: 2, warp: (px, py, pz) => [px * (1 + 0.12 * Math.exp(-(((py + 0.015) / 0.025) ** 2))), py, pz] })
    m.ball([0.03, 0.022, 0.022], { ...f, c: '#3a3846', at: [0, -0.018, 0.05], detail: 1 })
    m.ball([0.0085, 0.006, 0.005], { at: [0, -0.008, 0.07], c: '#e898aa', detail: 1, gloss: 0.4 })
    for (const s of [-1, 1]) {
      m.at([s * 0.036, 0.04, -0.005], { rz: -s * 0.38 }, () => {
        m.cyl(0.028, 0, 0.05, { sides: 4, r: 0, flat: true, c: FUR, s: [1, 1, 0.62] })
        m.cyl(0.016, 0, 0.032, { sides: 4, r: 0, flat: true, c: '#b9798a', s: [1, 1, 0.62], at: [0, 0.006, 0.008] })
      })
      // open eyes: big and gold, round pupils, a catchlight
      m.at([s * 0.026, 0.006, 0.05], { ry: s * 0.38 }, () => {
        m.ball([0.0155, 0.017, 0.008], { c: '#f2c14e', glow: 0.25, detail: 2 })
        m.ball([0.009, 0.0115, 0.004], { at: [0, -0.001, 0.0062], c: '#141218', detail: 1 })
        m.ball([0.0036, 0.004, 0.002], { at: [-s * 0.004, 0.005, 0.0095], c: '#ffffff', glow: 0.3, detail: 1 })
      })
      // a little blush, pink on the black
      m.ball([0.011, 0.0065, 0.004], { at: [s * 0.042, -0.016, 0.046], ry: s * 0.75, c: '#e58fa6', glow: 0.1, detail: 1 })
    }
  })
  // eyelids: black, over the eyes, with the closed line pale on them
  m.part('killua-lids', [x - 0.095, y + 0.075, z + 0.035], { cast: false, s: 1.2 }, () => {
    for (const s of [-1, 1]) m.at([s * 0.026, 0.006, 0.052], { ry: s * 0.38 }, () => {
      m.ball([0.0175, 0.019, 0.01], { c: FUR, flat: true, detail: 1 })
      // the shut eye: a soft curve, down in the middle
      m.tube([-0.012, -0.006, 0, 0.006, 0.012].map((px) => [px, -0.001 - 0.005 * (1 - (px / 0.012) ** 2), 0.0095 - 0.002 * (px / 0.012) ** 2]), 0.0013, { c: '#a19dbd', sides: 4, n: 8 })
    })
  })
}

function ladder(m) {
  const wood = { c: C.oakLight, r: 0.006, seg: 1, gloss: 0.4 }
  // leaning back on the bookcase
  m.at([0, 0, 0], { rx: -0.27 }, () => {
    m.twice(() => m.box(0.03, 1.45, 0.03, { ...wood, at: [0.13, 0, 0] }))
    for (let k = 1; k < 7; k++) m.cyl(0.012, 0.012, 0.26, { at: [0, k * 0.2, 0], rz: Math.PI / 2, mid: true, c: C.oak, sides: 7, r: 0 })
    m.twice(() => m.cyl(0.018, 0.018, 0.02, { at: [0.13, 0.01, 0], rz: Math.PI / 2, mid: true, c: C.brass, sides: 10, r: 0.004, seg: 1 }))
  })
}

// a padded gallery bench, buttoned green velvet on oak
function bench(m) {
  const [w, d, h] = [0.86, 0.26, 0.2]
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(0.035, h - 0.03, 0.035, { c: C.oakDark, r: 0.008, seg: 1, at: [x * (w / 2 - 0.05), 0, z * (d / 2 - 0.04)] })
  m.box(w - 0.06, 0.03, d - 0.05, { c: C.oak, r: 0.008, seg: 1, at: [0, h - 0.06, 0] })
  m.box(w, 0.035, d, { c: C.oak, r: 0.01, seg: 2, at: [0, h - 0.035, 0], gloss: 0.4 })
  m.box(w - 0.02, 0.06, d - 0.02, { c: C.velvet, r: 0.025, seg: 3, at: [0, h, 0], grid: 0.05, gloss: 0.15 })
  for (let i = 0; i < 5; i++) for (const z of [-0.06, 0.06]) m.ball(0.008, { at: [-0.32 + i * 0.16 + (z > 0 ? 0.08 : 0), h + 0.058, z], c: shade(C.velvet, 0.7), detail: 1 })
}

function plant(m) {
  m.at([0, 0, 0], { s: 1.6 }, () => pot(m, 0.16, 0.22, { c: '#e9dcc4', rim: '#c98a3c' }))
  m.at([0, 0.32, 0], {}, () => bigPlant(m, { h: 0.85, c: '#3f8f5a', n: 13 }))
  m.at([0.1, 0.36, 0.05], { ry: 0.9, rx: -0.2 }, () => leaf(m, 0.3, 0.22, { c: '#4fa46b', bend: 0.7 }))
}

// a stack of books by the bench, with one open on top
function floorBooks(m) {
  let y = 0
  ;['#2f4d8f', '#c98a3c', '#8f2f3a', '#2e6b52'].forEach((c, i) => {
    const t = 0.035 + (i % 2) * 0.01
    m.at([0, y, 0], { ry: i % 2 ? 0.18 : -0.1 }, () => {
      m.box(0.24, t, 0.17, { c, r: 0.004, seg: 1 })
      m.box(0.228, t - 0.008, 0.162, { c: '#f8f0dc', r: 0.002, seg: 1, at: [0.008, 0.004, 0] })
    })
    y += t
  })
  m.at([0, y, 0], { ry: 0.3 }, () => {
    for (const s of [-1, 1]) m.at([0, 0, 0], { rz: s * 0.12 }, () => m.box(0.13, 0.008, 0.17, { at: [s * 0.065, 0, 0], c: '#fbf4e2', r: 0.002, seg: 1 }))
    m.box(0.008, 0.003, 0.15, { at: [0.02, 0.012, 0], c: C.red, r: 0 })
  })
}

// ---------------------------------------------------------------- decorations

const IVY = ['#4f8f45', '#5f9f4e', '#73b25a', '#8cc46a'] // (lighter than the wall, so they show)
const LEDGE = { x: -0.06, w: 0.92, y: 0.515, z: BACK + 0.045 }
const GLASS = { x: 0.3, y: LEDGE.y + 0.012, z: BACK + 0.05, mid: 0.062 } // the hourglass, and how high its middle is
const TEA = { x: 0.31, y: 0.26, z: -0.55 } // on the bench, at its right end

// a line of points sagging between hooks
function swags(hooks, sag, z) {
  const line = []
  for (let i = 0; i + 1 < hooks.length; i++)
    for (let k = i ? 1 : 0; k <= 10; k++) {
      const t = k / 10
      line.push([lerp(hooks[i][0], hooks[i + 1][0], t), lerp(hooks[i][1], hooks[i + 1][1], t) - sag * 4 * t * (1 - t), z])
    }
  return line
}
// Ivy leaves along a vine, hanging down and facing out. `every` is how far
// apart they are; `s` how big.
function ivy(m, line, { every = 0.032, s = 1, sides = 1.1 } = {}) {
  m.tube(line, 0.0038, { c: '#5a6b3a', sides: 4, n: line.length * 2 })
  let long = 0, before = line[0], next = every / 2, k = 0
  for (let i = 1; i <= 300; i++) {
    const p = curve(line, i / 300)
    long += Math.hypot(p[0] - before[0], p[1] - before[1], p[2] - before[2])
    before = p
    if (long < next) continue
    next += every * (0.8 + m.rand() * 0.4)
    const side = k++ % 2 ? 1 : -1
    const size = s * (0.75 + m.rand() * 0.45)
    m.at(p, { rz: side * (0.5 + m.rand() * sides) }, () =>
      m.at([0, 0, 0.004], { rx: 1.05 + m.rand() * 0.45 }, () => leaf(m, 0.058 * size, 0.05 * size, { c: IVY[Math.floor(m.rand() * IVY.length)], bend: 0.5, fold: 0.22, n: 4 })),
    )
  }
}

// a swag of ivy along the picture rail, over the works, with a few strands hanging
function garland(m) {
  const z = BACK + 0.035
  const hooks = [[-0.9, 1.495], [-0.3, 1.495], [0.3, 1.495], [0.88, 1.495]]
  ivy(m, swags(hooks, 0.06, z), { every: 0.021, s: 1.15 })
  ivy(m, swags(hooks, 0.045, z + 0.006), { every: 0.04, s: 0.95 })
  for (const [x, y, long] of [[-0.6, 1.435, 0.16], [0.0, 1.435, 0.11], [0.6, 1.435, 0.17], [-0.3, 1.49, 0.08], [0.3, 1.49, 0.07]])
    ivy(m, [[x, y, z + 0.002], [x + 0.012, y - long * 0.5, z + 0.006], [x - 0.006, y - long, z + 0.008]], { every: 0.024, s: 0.9, sides: 0.4 })
  for (const [x, y] of hooks) m.ball(0.008, { at: [x, y + 0.004, BACK + 0.026], c: C.brass, gloss: 0.9, detail: 1 })
}

// the top works hang from the picture rail on two brass cords each
function cords(m) {
  kind('work').slice(0, 3).forEach((_, i) => {
    const [x, y, w, h] = HANG[i]
    const top = y + h / 2 - 0.012
    for (const s of [-1, 1]) {
      const from = [x + s * w * 0.26, 1.49, BACK + 0.012], to = [x + s * w * 0.36, top, BACK + 0.01]
      m.tube([from, to], 0.0018, { c: '#c9a14a', sides: 4, n: 2 })
      m.ball(0.0055, { at: from, c: C.brass, gloss: 0.9, detail: 0 })
    }
  })
}

// A ledge on top of the panelling, behind the bench: two little framed prints
// leaning on the wall, a jug of dried flowers, a few books between brass
// bookends, and (made apart) an hourglass.
function ledge(m) {
  const { x, w, y, z } = LEDGE
  m.box(w, 0.012, 0.09, { at: [x, y, z], c: C.oakLight, r: 0.004, seg: 1, gloss: 0.4 })
  m.box(w, 0.012, 0.008, { at: [x, y + 0.012, z + 0.041], c: C.oak, r: 0.002, seg: 1 })
  // the prints
  const print = (px, pw, ph, frame, draw, turn) =>
    m.at([px, y + 0.012, z - 0.012], { rx: -0.16, ry: turn }, () => {
      m.box(pw, ph, 0.012, { c: frame, r: 0.003, seg: 1, gloss: 0.5 })
      m.card(pw - 0.018, ph - 0.018, 900, draw, { at: [0, ph / 2, 0.0065], c: '#f6efe0' })
    })
  print(-0.45, 0.125, 0.16, C.oakDark, (g, a, b) => {
    // a pressed flower
    g.fillStyle = '#f6efe0'
    g.fillRect(0, 0, a, b)
    g.strokeStyle = '#6f8f4f'
    g.lineWidth = a * 0.025
    g.beginPath(), g.moveTo(a * 0.5, b * 0.9), g.quadraticCurveTo(a * 0.42, b * 0.6, a * 0.52, b * 0.32), g.stroke()
    g.fillStyle = '#7f9f5a'
    for (const [lx, ly, r] of [[0.38, 0.66, -0.6], [0.6, 0.56, 0.6]]) g.save(), g.translate(a * lx, b * ly), g.rotate(r), g.beginPath(), g.ellipse(0, 0, a * 0.1, a * 0.04, 0, 0, Math.PI * 2), g.fill(), g.restore()
    g.fillStyle = '#e88aa0'
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * Math.PI * 2
      g.beginPath(), g.arc(a * 0.52 + Math.cos(t) * a * 0.09, b * 0.28 + Math.sin(t) * a * 0.09, a * 0.08, 0, Math.PI * 2), g.fill()
    }
    g.fillStyle = '#f2c14e'
    g.beginPath(), g.arc(a * 0.52, b * 0.28, a * 0.05, 0, Math.PI * 2), g.fill()
  }, 0.12)
  print(-0.31, 0.1, 0.12, '#23232b', (g, a, b) => {
    // circles and a line, after the Bauhaus
    g.fillStyle = '#f3ead8'
    g.fillRect(0, 0, a, b)
    g.fillStyle = '#d4553f'
    g.beginPath(), g.arc(a * 0.4, b * 0.38, a * 0.24, 0, Math.PI * 2), g.fill()
    g.fillStyle = '#2f4d8f'
    g.fillRect(a * 0.45, b * 0.5, a * 0.34, b * 0.3)
    g.fillStyle = '#22263f'
    g.fillRect(a * 0.15, b * 0.84, a * 0.7, b * 0.025)
  }, -0.1)
  // the jug
  m.at([-0.15, y + 0.012, z], {}, () =>
    m.lathe([[0, 0], [0.026, 0], [0.03, 0.016], [0.029, 0.045], [0.02, 0.062], [0.022, 0.072], [0.019, 0.075], [0.016, 0.07]], { c: (px, py) => (py > 0.03 && py < 0.038 ? '#3f6fb0' : '#eef2f7'), sides: 14, flat: true, gloss: 0.6 }),
  )
  m.part('posy', [-0.15, y + 0.08, z], { cast: false }, () => posy(m))
  // the books, between bookends
  const rand = mulberry(5)
  const list = ['#8f2f3a', '#2e6b52', '#e2d2b0', '#2f4d8f', '#c98a3c'].map((c) => ({ c, w: 0.022 + rand() * 0.01, h: 0.74 + rand() * 0.24, lean: 0, band: rand() < 0.5 ? C.brass : '#f3e1c0' }))
  m.at([0.02, y + 0.012, z - 0.03], {}, () => {
    const long = books(m, list, { h: 0.13, d: 0.07 })
    for (const bx of [-0.004, (long ?? 0.13) + 0.004]) {
      m.box(0.004, 0.075, 0.055, { at: [bx, 0, 0.035], c: C.brass, gloss: 0.9, r: 0.001 })
      m.box(0.03, 0.003, 0.055, { at: [bx + (bx > 0 ? -0.013 : 0.013), 0, 0.035], c: C.brass, gloss: 0.9, r: 0 })
    }
  })
}

// an old map in a dark frame, on the left wall, over the plant
function oldMap(m) {
  const [w, h] = [0.44, 0.33]
  m.at([-W / 2 + 0.004, 1.12, -0.52], { ry: Math.PI / 2 }, () => {
    m.frame(w, h, 0.028, 0.026, { c: C.oakDark, r: 0.005, seg: 1, gloss: 0.5, round: 0.004, round2: 0.002 })
    m.card(w - 0.056, h - 0.056, 700, (g, a, b) => chart(g, a, b), { at: [0, 0, 0.014], c: '#e8d3a2' })
  })
}
// parchment, a coast with islands, a dotted way across the sea, a compass rose
function chart(g, a, b) {
  const rand = mulberry(23)
  g.fillStyle = '#ead7a8'
  g.fillRect(0, 0, a, b)
  const edge = g.createRadialGradient(a / 2, b / 2, b * 0.2, a / 2, b / 2, a * 0.62)
  edge.addColorStop(0, 'rgba(255, 245, 215, 0)')
  edge.addColorStop(1, 'rgba(140, 95, 40, 0.45)')
  g.fillStyle = edge
  g.fillRect(0, 0, a, b)
  const land = (cx, cy, r, n) => {
    g.beginPath()
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * Math.PI * 2, rr = r * (0.7 + rand() * 0.5)
      const [x, y] = [cx + Math.cos(t) * rr * 1.3, cy + Math.sin(t) * rr]
      k ? g.lineTo(x, y) : g.moveTo(x, y)
    }
    g.closePath()
    g.fillStyle = '#c9b27a'
    g.fill()
    g.strokeStyle = '#7a5a30'
    g.lineWidth = b * 0.006
    g.stroke()
  }
  land(a * 0.18, b * 0.35, b * 0.2, 22)
  land(a * 0.78, b * 0.68, b * 0.17, 20)
  land(a * 0.58, b * 0.2, b * 0.06, 10)
  land(a * 0.4, b * 0.8, b * 0.05, 9)
  // the way across, dotted, and an X at the end
  g.strokeStyle = '#9a3a2c'
  g.lineWidth = b * 0.008
  g.setLineDash([b * 0.02, b * 0.018])
  g.beginPath(), g.moveTo(a * 0.27, b * 0.45), g.bezierCurveTo(a * 0.42, b * 0.62, a * 0.52, b * 0.4, a * 0.7, b * 0.6), g.stroke()
  g.setLineDash([])
  const [ex, ey, e] = [a * 0.72, b * 0.62, b * 0.025]
  g.beginPath(), g.moveTo(ex - e, ey - e), g.lineTo(ex + e, ey + e), g.moveTo(ex + e, ey - e), g.lineTo(ex - e, ey + e), g.stroke()
  // a compass rose
  const [cx, cy, r] = [a * 0.85, b * 0.22, b * 0.12]
  g.fillStyle = '#7a5a30'
  for (let k = 0; k < 8; k++) {
    const t = (k / 8) * Math.PI * 2, long = k % 2 ? r * 0.55 : r
    g.beginPath(), g.moveTo(cx, cy), g.lineTo(cx + Math.cos(t - 0.18) * long * 0.3, cy + Math.sin(t - 0.18) * long * 0.3), g.lineTo(cx + Math.cos(t) * long, cy + Math.sin(t) * long), g.closePath(), g.fill()
  }
  g.strokeStyle = '#7a5a30'
  g.lineWidth = b * 0.005
  g.beginPath(), g.arc(cx, cy, r * 0.7, 0, Math.PI * 2), g.stroke()
  // a few lines of latitude, faint
  g.strokeStyle = 'rgba(122, 90, 48, 0.25)'
  for (let k = 1; k < 4; k++) g.beginPath(), g.moveTo(0, (b * k) / 4), g.lineTo(a, (b * k) / 4), g.stroke()
}

// dried flowers: lavender, a few little roses and some bunny-tail grass
function posy(m) {
  const stems = [[-0.02, 0.15, '#8a73c9', 'lav'], [0.012, 0.17, '#8a73c9', 'lav'], [0.03, 0.13, '#e8a0a8', 'rose'], [-0.035, 0.12, '#f3e6c8', 'tail'], [0.0, 0.12, '#e8a0a8', 'rose'], [0.04, 0.16, '#f3e6c8', 'tail'], [-0.008, 0.185, '#8a73c9', 'lav']]
  for (const [lean, h, c, type] of stems) {
    const tip = [lean * 2.2, h - 0.07, lean * 0.6]
    m.tube([[0, -0.02, 0], [lean * 0.8, h * 0.4 - 0.04, 0], tip], 0.0018, { c: '#7f8f5a', sides: 3, n: 5 })
    if (type === 'lav') for (let k = 0; k < 6; k++) m.ball([0.006, 0.009, 0.006], { at: [tip[0] - lean * 0.08 * k, tip[1] - k * 0.009, tip[2]], c: shade(c, 0.9 + (k % 2) * 0.15), detail: 0 })
    if (type === 'rose') m.ball(0.011, { at: tip, c, detail: 1, flat: true })
    if (type === 'tail') m.ball([0.009, 0.014, 0.009], { at: [tip[0], tip[1] + 0.006, tip[2]], c, detail: 1 })
  }
}

// An hourglass in an oak frame. Its middle is its pivot, so it can turn over;
// the sand in each half is a part of its own, to run.
function hourglass(m) {
  const { x, y, z, mid } = GLASS
  const at = [x, y + mid, z]
  m.part('hourglass', at, {}, () => {
    for (const py of [-mid, mid - 0.008]) m.cyl(0.033, 0.033, 0.008, { at: [0, py, 0], c: C.oakDark, sides: 12, r: 0.002, seg: 1, gloss: 0.4 })
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5
      m.cyl(0.0035, 0.0035, mid * 2 - 0.016, { at: [Math.cos(a) * 0.027, -mid + 0.008, Math.sin(a) * 0.027], c: C.oak, sides: 5, r: 0 })
    }
  })
  m.part('hourglass-glass', at, { ghost: 0.14, cast: false }, () =>
    m.lathe([[0.002, -0.054], [0.02, -0.05], [0.024, -0.034], [0.017, -0.014], [0.0035, 0], [0.017, 0.014], [0.024, 0.034], [0.02, 0.05], [0.002, 0.054]], { c: '#e6f0ff', sides: 14 }),
  )
  const sand = '#e2b66a'
  m.part('sand-top', at, { cast: false }, () => m.lathe([[0.003, 0], [0.012, 0.01], [0.019, 0.022], [0.021, 0.03], [0, 0.031]], { c: sand, sides: 12, flat: true }))
  m.part('sand-bottom', [x, y + 0.008, z], { cast: false }, () => m.lathe([[0, 0], [0.021, 0], [0.019, 0.01], [0.01, 0.02], [0, 0.025]], { c: sand, sides: 12, flat: true }))
  m.part('sand-stream', at, { cast: false }, () => m.cyl(0.0012, 0.0012, mid - 0.01, { at: [0, -(mid - 0.01), 0], c: sand, sides: 4, r: 0 }))
}

// a little pot of ivy on top of the bookcase, trailing down its front corner
function ivyPot(m) {
  const [cx, , cz] = CASE_AT
  const [x, y, z] = [cx + 0.18, CASE.h + 0.04, cz + 0.02]
  m.at([x, y, z], {}, () => pot(m, 0.05, 0.07, { c: '#c9694a', rim: '#b85a3c' }))
  const front = cz + CASE.d / 2 + 0.03, edge = cx + CASE.w / 2 + 0.012
  ivy(m, [[x + 0.02, y + 0.07, z + 0.03], [x + 0.08, y + 0.06, front - 0.02], [edge, y + 0.01, front], [edge + 0.004, y - 0.12, front + 0.004], [edge - 0.004, y - 0.27, front + 0.006]], { every: 0.03 })
  ivy(m, [[x - 0.03, y + 0.07, z + 0.03], [x - 0.08, y + 0.05, front - 0.01], [x - 0.12, y + 0.0, front + 0.002], [x - 0.13, y - 0.07, front + 0.006]], { every: 0.03, s: 0.9 })
  for (let k = 0; k < 5; k++) m.at([x + (k - 2) * 0.016, y + 0.09 + (k % 2) * 0.012, z], { ry: k * 1.3, rx: -0.5 }, () => leaf(m, 0.05, 0.044, { c: IVY[k % IVY.length], bend: 0.6, n: 4 }))
}

// a cup of tea on a saucer (the cup lifts off it), and the book that was being read, face down
function tea(m) {
  const { x, y, z } = TEA
  m.cyl(0.042, 0.036, 0.006, { at: [x, y, z], c: '#f4f6fb', sides: 16, r: 0.002, seg: 1, gloss: 0.6 })
  m.part('tea', [x, y, z], {}, () => {
    m.lathe([[0, 0.006], [0.018, 0.006], [0.026, 0.016], [0.03, 0.04], [0.031, 0.046], [0.028, 0.046], [0.026, 0.018], [0, 0.012]], { c: (px, py) => (py > 0.03 && py < 0.036 ? '#3f6fb0' : '#f4f6fb'), sides: 16, flat: true, gloss: 0.6 })
    m.cyl(0.027, 0.027, 0.002, { at: [0, 0.038, 0], c: '#9a5a2c', sides: 16, r: 0, gloss: 0.8 })
    m.tube([[0.029, 0.036, 0], [0.044, 0.034, 0], [0.046, 0.022, 0], [0.03, 0.016, 0]], 0.0035, { c: '#f4f6fb', sides: 5, n: 8 })
  })
  m.at([x - 0.17, y, z - 0.01], { ry: 0.45 }, () => {
    for (const sd of [-1, 1]) m.at([0, 0.003, 0], { rz: sd * 0.32 }, () => m.box(0.075, 0.006, 0.11, { at: [sd * 0.038, 0, 0], c: '#2e6b52', r: 0.002, seg: 1 }))
    m.box(0.13, 0.012, 0.104, { at: [0, 0.006, 0], c: '#f8f0dc', r: 0.003, seg: 1 })
  })
}

// ======================================================================= play
//   a drawer      slides out, its index cards stand up, and the eye comes in to
//                 it; a card lifts out and its page comes up beside it
//   a work        the eye comes up to it, a warm light on it, and its page
//   a publication its card slides up out of the pocket, and its page
// and the banker's lamp, the bell, the sign, the ladder, the plant and the pile
// of books can be poked. On the shelf, the catalogue now and then has a drawer
// peek out by itself.
export function play(built) {
  const { parts, group, open } = built
  const still = calm()
  const puffs = floaters(group)
  const dot = new THREE.CanvasTexture(softDot())
  dot.colorSpace = THREE.SRGBColorSpace
  let now = 0, then = 0
  // (a close-up on an upright screen is narrow, so it takes in more height)
  const fit = (size) => size * Math.max(1, 0.85 / (built.camera?.aspect ?? 1.7))
  const busy = () => drawers.some((d) => d.want) || works.some((w) => w.want) || pubs.some((p) => p.want)

  // ---- the drawers, and their cards
  const SLIDE = 0.26
  const drawers = ['exhibition', 'talk'].map((k, n) => {
    const mesh = parts['drawer-' + n], rest = mesh.position.clone()
    const { w, h } = DRAWERS[n]
    mesh.add(tray(w - 0.012, h - 0.012))
    const list = kind(k)
    const cards = [{ guide: words.drawers[k] }, ...list].map((e, i) => {
      const c = indexCard(e, i, h - 0.012, dot)
      c.position.set(0, -(h - 0.012) / 2 + 0.012, -0.045 - i * 0.05)
      mesh.add(c)
      return { e, c, i, k: 0, want: 0, rest: c.position.clone() }
    })
    return { n, kind: k, mesh, rest, w, h, cards, k: 0, want: 0, peek: 0, picked: null }
  })
  const drawerAt = (d, up = 0) => [d.rest.x, d.rest.y + up, d.rest.z + SLIDE]
  function pull(d) {
    if (d.want) return
    for (const o of drawers) if (o !== d && o.want) shut(o, true)
    d.want = 1
    built.look?.(drawerAt(d, 0.1), fit(0.78), () => shut(d))
    if (!d.cards[1]) puffs.send('star', drawerAt(d, 0.1), 5, { size: 0.05, up: 0.3, wide: 0.15 })
  }
  function shut(d, quiet) {
    d.want = 0
    for (const c of d.cards) c.want = 0
    d.picked = null
    if (!quiet) built.look?.(null)
  }
  function pick(d, c) {
    for (const o of d.cards) o.want = 0
    c.want = 1
    d.picked = c
    built.look?.(drawerAt(d, 0.24 + c.rest.y), fit(0.5), () => shut(d))
    open?.entry?.(c.e, {
      onClose() {
        c.want = 0
        d.picked = null
        if (d.want) built.look?.(drawerAt(d, 0.1), fit(0.78), () => shut(d))
      },
    })
  }
  function moveDrawers(dt) {
    const f = 1 - Math.exp(-dt * (still ? 30 : 7))
    for (const d of drawers) {
      // (on the shelf, now and then, the exhibitions drawer peeks out and back)
      const idle = !still && d.n === 0 && !busy() ? Math.max(0, Math.sin(now * 0.55) - 0.93) * 3 : 0
      d.peek += ((d.want ? 0 : d.hover ? 0.5 : idle) - d.peek) * f
      const peek = d.peek
      d.k += (d.want - d.k) * f
      d.mesh.position.set(d.rest.x, d.rest.y, d.rest.z + (d.k * SLIDE + peek * 0.05))
      for (const c of d.cards) {
        // the cards lie back while the drawer is in, stand up as it comes out,
        // and the one picked lifts out and turns to the front
        const up = Math.max(0, d.k * 1.4 - 0.4) + peek * 0.5
        c.k += (c.want - c.k) * f
        const lean = lerp(-1.15, -0.14 - c.i * 0.03, Math.min(1, up))
        c.c.rotation.x = lerp(lean, 0.05, c.k)
        c.c.position.set(c.rest.x, c.rest.y + c.k * 0.2, c.rest.z + c.k * (0.12 + c.i * 0.05))
      }
    }
  }

  // ---- the works: the eye comes up to one, and a warm light warms it
  const works = kind('work').map((e, i) => {
    const { x, y, w, h } = HUNG[i]
    const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffc98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    shine.scale.set(w * 2.2, h * 2.2, 1)
    shine.position.set(x, y + h * 0.1, BACK + 0.06)
    group.add(shine)
    return { e, i, x, y, w, h, shine, it: toy(parts['work-' + i], { pivot: [0, h / 2, 0], stiff: 60, damp: 3 }), want: 0, glow: 0 }
  })
  function look(wk) {
    for (const o of works) o.want = 0
    for (const d of drawers) if (d.want) shut(d, true)
    wk.want = 1
    wk.it.push(0, 0, 0.8)
    const leave = () => ((wk.want = 0), built.look?.(null))
    built.look?.([wk.x, wk.y, BACK + 0.1], fit(Math.max(0.62, wk.h * 1.9)), leave)
    open?.entry?.(wk.e, { onClose: leave })
  }

  // ---- the publications: the card comes up out of its pocket
  const pubs = kind('publication').map((e, i) => {
    const card = parts['card-' + i], book = parts['pub-' + i]
    book.attach(card) // (so it goes where the book goes)
    const rest = card.position.clone(), up = new THREE.Vector3(0, 1, 0).applyQuaternion(card.quaternion)
    return { e, i, card, book, rest, up, it: toy(book, { stiff: 120, damp: 6 }), want: 0, k: 0, at: PUBS[i] }
  })
  function lend(p) {
    for (const o of pubs) o.want = 0
    for (const d of drawers) if (d.want) shut(d, true)
    p.want = 1
    p.it.push(0.6, 0, 0)
    const [x, y, z] = [CASE_AT[0] + p.at.x, p.at.y + 0.22, CASE_AT[2] + CASE.d / 2]
    const leave = () => ((p.want = 0), built.look?.(null))
    built.look?.([x, y, z], fit(0.62), leave)
    open?.entry?.(p.e, { onClose: leave })
  }
  function movePubs(dt) {
    const f = 1 - Math.exp(-dt * (still ? 30 : 6))
    for (const p of pubs) {
      p.k += (p.want - p.k) * f
      p.card.position.copy(p.rest).addScaledVector(p.up, p.k * 0.12)
    }
  }

  // ---- the little things
  const lamp = toy(parts.lamp, { stiff: 140, damp: 5 })
  const bell = toy(parts.bell, { stiff: 220, damp: 5 })
  const sign = toy(parts.sign, { pivot: [0, 0.055, 0], stiff: 24, damp: 0.9 })
  const plant = toy(parts.plant, { stiff: 50, damp: 2.5 })
  const stack = toy(parts.stack, { stiff: 160, damp: 6 })
  const ladder = { mesh: parts.ladder, rest: parts.ladder.position.clone(), x: 0, v: 0 }
  const toys = [lamp, bell, sign, plant, stack, ...works.map((w) => w.it), ...pubs.map((p) => p.it)]
  let lit = null, off = false, flick = -9
  function moveLamp() {
    if (lit === null) return
    const t = now - flick
    // (an old lamp: it flickers on)
    built.on.y = lit * (off ? Math.max(0.05, 1 - t * 9) : t < 0.07 ? 0.7 : t < 0.14 ? 0.2 : 1)
    if (!off && t > 0.3) lit = null
  }
  function rollLadder(dt) {
    // a spring back to where it leans, after a shove along the shelf (and out
    // of the way while a book is being looked at)
    const aside = pubs.some((p) => p.want) ? -0.32 : 0
    ladder.v += (-90 * (ladder.x - aside) - 3.2 * ladder.v) * dt
    ladder.x += ladder.v * dt
    if (ladder.x > 0.02) (ladder.x = 0.02), (ladder.v *= -0.4) // (the bookcase's side)
    ladder.mesh.position.set(ladder.rest.x + ladder.x, ladder.rest.y, ladder.rest.z)
  }
  const at = (p) => { const v = new THREE.Vector3(); p.getWorldPosition(v); group.worldToLocal(v); return v }
  const lampAt = at(parts.lamp), bellAt = at(parts.bell), signAt = at(parts.sign), plantAt = at(parts.plant), stackAt = at(parts.stack)
  const box = (v, size, dy = 0) => around8([v.x, v.y + dy, v.z], size)

  const free = () => !open?.isOpen?.() && !drawers.some((d) => d.want)
  const spots = [
    ...drawers.map((d) => ({
      label: d.kind === 'exhibition' ? 'exhibitions: open the drawer' : 'talks: open the drawer',
      corners: () => around8([d.mesh.position.x, d.mesh.position.y, d.mesh.position.z + 0.02], [d.w, d.h, 0.05]),
      visible: () => !d.picked,
      hover: (on) => (d.hover = on),
      press: () => (d.want ? shut(d) : pull(d)),
    })),
    ...drawers.flatMap((d) =>
      d.cards.slice(1).map((c) => ({
        label: `${words.kinds[d.kind].toLowerCase()}: ${todo(c.e.title) ? 'card ' + c.i : c.e.title}`,
        corners: () => around8([d.mesh.position.x + TABS[c.i % TABS.length] * (d.w - 0.012), d.mesh.position.y + c.rest.y + 0.135, d.mesh.position.z + c.rest.z], [0.075, 0.05, 0.03]),
        visible: () => d.k > 0.85 && !open?.isOpen?.(),
        press: () => pick(d, c),
      })),
    ),
    ...works.map((wk) => ({
      label: `${todo(wk.e.title) ? 'a work' : wk.e.title}: look closer`,
      corners: around8([wk.x, wk.y, BACK + 0.02], [wk.w, wk.h, 0.04]),
      visible: () => !wk.want,
      hover: (on) => on && wk.it.push(0, 0, 0.35),
      press: () => look(wk),
    })),
    ...pubs.map((p) => ({
      label: `${todo(p.e.title) ? 'a publication' : p.e.title}: take its card out`,
      corners: around8([CASE_AT[0] + p.at.x, p.at.y + 0.14, CASE_AT[2] + CASE.d / 2 - 0.05], [0.22, 0.3, 0.06]),
      visible: () => !p.want,
      hover: (on) => on && p.it.push(0.25, 0, 0),
      press: () => lend(p),
    })),
    { label: 'the lamp: on or off', corners: box(lampAt, [0.2, 0.2, 0.12], 0.09), visible: free, press: () => ((lit ??= built.on.y), (off = !off), (flick = now), lamp.push(0.5, 0, 0.6)) },
    { label: 'a bell: ring it', corners: box(bellAt, [0.08, 0.07, 0.08], 0.02), visible: free, press: () => (bell.hop(0.9), bell.squash(4), puffs.send('star', [bellAt.x, bellAt.y + 0.06, bellAt.z], 5, { size: 0.04, up: 0.35, wide: 0.12 })) },
    { label: 'the sign: give it a swing', corners: box(signAt, [0.5, 0.12, 0.03]), visible: free, press: () => sign.push(0, 0, 2.6 * (Math.random() < 0.5 ? -1 : 1)) },
    { label: 'the ladder: roll it', corners: around8([ladder.rest.x - 0.02, 0.75, ladder.rest.z - 0.2], [0.32, 1.45, 0.12]), visible: free, press: () => (ladder.v -= 1.2) },
    { label: 'the plant: give it a rustle', corners: box(plantAt, [0.42, 0.75, 0.3], 0.38), visible: free, press: () => (plant.push(1.6, 0, 1.2), puffs.send('leaf', [plantAt.x + 0.05, plantAt.y + 0.6, plantAt.z], 3, { size: 0.06, up: 0.1, wide: 0.25, fall: 1 })) },
    { label: 'a pile of books: hop', corners: box(stackAt, [0.28, 0.22, 0.22], 0.1), visible: free, press: () => (stack.hop(1.3), stack.spin(1, 0.7)) },
  ]

  // ---- the hanging lamps: pressed, they swing on their cords, and flicker
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const hanging = PENDANTS.map(([x, z], k) => {
    const it = toy(parts['pendant-' + k], { stiff: 9, damp: 0.45 })
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffd79a, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    halo.scale.setScalar(0.42)
    group.add(halo)
    return { it, x, z, halo, hit: -9, phase: k * 2.1 }
  })
  const bulbAt = (l) => {
    const v = V(0, -PENDANT.drop - 0.085, 0)
    l.it.mesh.localToWorld(v)
    return group.worldToLocal(v)
  }
  function swing(l, k) {
    l.it.push(0, 0, (k ? -1 : 1) * 1.5)
    l.hit = now
  }

  // ---- the globe: it turns slowly by itself, and spins when pressed
  const turning = { mesh: parts.globe, q: parts.globe.quaternion.clone(), a: 0, v: 0.22 }
  const UP = V(0, 1, 0), turnQ = new THREE.Quaternion()
  function spinGlobe() {
    turning.v += 11
    puffs.send('star', [GLOBE.x, GLOBE.y + 0.14, GLOBE.z], 3, { size: 0.04, up: 0.3, wide: 0.18 })
  }

  // ---- the clock keeps the real time; pressed, it chimes and its hands race round
  const hands = { hour: parts['clock-hour'], minute: parts['clock-minute'] }
  let chimed = -99
  function chime() {
    chimed = now
    puffs.send('star', [CLOCK.x, CASE.h + 0.25, CLOCK.z + 0.06], 4, { size: 0.035, up: 0.25, wide: 0.2 })
  }
  function moveClock() {
    const d = new Date()
    const c = now - chimed
    const extra = c < 1.8 ? 120 * (1 - (1 - c / 1.8) ** 3) : 0 // (two hours, quickly)
    const mins = ((d.getHours() % 12) * 60 + d.getMinutes() + d.getSeconds() / 60 + extra) % 720
    hands.minute.rotation.z = -((mins % 60) / 60) * Math.PI * 2
    hands.hour.rotation.z = -(mins / 720) * Math.PI * 2
  }

  // ---- Killua: asleep, breathing, a z now and then; pressed, they wake up,
  // stretch, look round at you, blink, and settle back down
  const kitty = { body: parts.killua, head: parts['killua-head'], lids: parts['killua-lids'] }
  kitty.head.attach(kitty.lids)
  const kq = kitty.head.quaternion.clone(), ks = kitty.body.scale.clone()
  const ASLEEP = [0.42, 0.1, 0.34], AWAKE = [-0.16, 0.3, -0.04]
  const pose = [...ASLEEP], poseV = [0, 0, 0]
  let woke = -99, nextZ = 2
  const AWAKE_FOR = 4.6
  function wake() {
    if (now - woke < AWAKE_FOR) {
      puffs.send('heart', [KILLUA.x - 0.1, KILLUA.y + 0.2, KILLUA.z + 0.05], 3, { size: 0.05, up: 0.25, wide: 0.12 })
      woke = Math.max(woke, now - 1.2) // (a fuss keeps them up a little longer)
      return
    }
    woke = now
  }
  function moveKillua(dt) {
    const a = now - woke, up = a < AWAKE_FOR
    const want = up ? [AWAKE[0] + 0.06 * Math.sin(a * 2.3), AWAKE[1] + (a > 1.6 ? -0.5 * Math.sin((a - 1.6) * 1.1) : 0), AWAKE[2]] : ASLEEP
    for (let n = Math.ceil(dt / 0.008), h = dt / Math.max(1, n), j = 0; j < n; j++)
      for (let k = 0; k < 3; k++) {
        poseV[k] += ((want[k] - pose[k]) * (up ? 70 : 14) - poseV[k] * (up ? 15 : 8)) * h
        pose[k] += poseV[k] * h
      }
    kitty.head.quaternion.copy(kq)
    kitty.head.rotateY(pose[1])
    kitty.head.rotateX(pose[0])
    kitty.head.rotateZ(pose[2])
    // eyes shut while asleep, opening a moment after waking, with a blink or two
    kitty.lids.visible = !up || a < 0.35 || (a > 2.2 && a < 2.33) || (a > 3.6 && a < 3.72) || a > AWAKE_FOR - 0.3
    // breathing; and on waking, a stretch
    const breath = Math.sin(now * (up ? 3 : 1.9))
    const stretch = up && a < 1 ? Math.sin((a / 1) * Math.PI) : 0
    kitty.body.scale.set(ks.x * (1 + 0.1 * stretch), ks.y * (1 + 0.035 * breath - 0.06 * stretch), ks.z * (1 + 0.015 * breath))
    if (!up && now > nextZ && !still) {
      nextZ = now + 1.5 + Math.random()
      puffs.send('zzz', [KILLUA.x - 0.07, KILLUA.y + 0.16, KILLUA.z + 0.05], 1, { size: 0.055, up: 0.11, wide: 0.04, life: 2.4 })
    }
  }

  function moveNew(dt) {
    hanging.forEach((l) => {
      if (!still) l.it.lean(Math.sin(now * 0.5 + l.phase) * 0.012)
      l.it.tick(dt)
      const f = now - l.hit
      const flicker = f < 0.5 ? (Math.sin(f * 60) > 0 ? 1 : 0.35) : 1
      l.halo.position.copy(bulbAt(l))
      l.halo.material.opacity = 0.38 * flicker * (off ? 0.6 : 1)
    })
    turning.v += (0.22 - turning.v) * (1 - Math.exp(-dt * 0.7))
    if (!still) turning.a += turning.v * dt
    turning.mesh.quaternion.copy(turning.q).multiply(turnQ.setFromAxisAngle(UP, turning.a))
    moveClock()
    moveKillua(dt)
  }

  spots.push(
    ...hanging.map((l, k) => ({ label: 'a hanging lamp: give it a swing', corners: () => around8(bulbAt(l).toArray(), [0.17, 0.2, 0.17]), visible: free, press: () => swing(l, k), sound: 'tap' })),
    { label: 'the globe: give it a spin', corners: around8([GLOBE.x, GLOBE.y, GLOBE.z], [0.27, 0.27, 0.27]), visible: free, press: spinGlobe, sound: 'whirr' },
    { label: 'the clock: hear it chime', corners: around8([CLOCK.x, CASE.h + 0.04 + 0.11 * CLOCK.s, CLOCK.z], [0.2, 0.22, 0.12]), visible: free, press: chime, sound: 'clock' },
    { label: 'Killua, asleep on the bench: say hi', corners: around8([KILLUA.x - 0.03, KILLUA.y + 0.07, KILLUA.z + 0.02], [0.32, 0.17, 0.25]), visible: free, press: wake, sound: 'mew' },
  )

  // ---- the hourglass runs (and turns itself over a while after it runs out,
  // or when pressed); steam comes off the tea; the dried flowers stir
  const glass = parts.hourglass, sandTop = parts['sand-top'], sandBottom = parts['sand-bottom'], stream = parts['sand-stream']
  for (const p of [parts['hourglass-glass'], sandTop, sandBottom, stream]) glass.attach(p)
  const glassAt = glass.position.clone()
  const sand = { t: 0.35, flipAt: -9, emptyAt: null, long: 40 }
  const flip = () => {
    if (now - sand.flipAt < 0.9) return
    sand.flipAt = now
    puffs.send('star', [GLASS.x, GLASS.y + GLASS.mid * 2 + 0.02, GLASS.z + 0.02], 3, { size: 0.03, up: 0.25, wide: 0.1 })
  }
  const cup = parts.tea, cupAt = cup.position.clone(), cupQ = cup.quaternion.clone()
  let sipAt = -9
  const steamMap = new THREE.CanvasTexture(softDot())
  steamMap.colorSpace = THREE.SRGBColorSpace
  const steam = Array.from({ length: 4 }, (_, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamMap, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, color: '#ffffff' }))
    group.add(sp)
    return { sp, off: i / 4 }
  })
  const posy = parts.posy, posyQ = posy.quaternion.clone()
  const sway = new THREE.Euler(), swayQ = new THREE.Quaternion()
  function moveDecor(time, dt) {
    // the sand: down from the top half into the bottom
    const u = (now - sand.flipAt) / 0.8
    if (u < 1) {
      const k = u < 0 ? 0 : u * u * (3 - 2 * u)
      glass.rotation.z = Math.PI * k
      glass.position.y = glassAt.y + Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * 0.05
    } else if (glass.rotation.z) {
      glass.rotation.z = 0
      glass.position.y = glassAt.y
      sand.t = 1 - sand.t
      sand.emptyAt = null
    } else if (!still) sand.t = Math.min(1, sand.t + dt / sand.long)
    if (sand.t >= 1 && sand.emptyAt === null) sand.emptyAt = now
    if (sand.emptyAt !== null && now - sand.emptyAt > 6 && u > 1) flip()
    sandTop.scale.setScalar(Math.max(0.001, (1 - sand.t) ** (1 / 3)))
    sandBottom.scale.setScalar(Math.max(0.001, sand.t ** (1 / 3)))
    stream.visible = sand.t < 0.999 && u > 1
    // the tea: a sip, now and then a wisp of steam
    const v = now - sipAt
    const lift = v < 1.6 ? Math.sin(Math.PI * Math.min(1, v / 1.6)) : 0
    cup.position.set(cupAt.x - lift * 0.02, cupAt.y + lift * 0.09, cupAt.z + lift * 0.05)
    cup.quaternion.copy(cupQ).multiply(swayQ.setFromEuler(sway.set(lift * 0.5, 0, lift * 0.25)))
    for (const w of steam) {
      const a = (time * 0.32 + w.off) % 1
      const rise = still ? 0 : a
      w.sp.position.set(cup.position.x + Math.sin(time * 1.7 + w.off * 9) * 0.012 * rise, cup.position.y + 0.05 + rise * 0.16, cup.position.z + 0.004)
      w.sp.scale.setScalar(0.04 + rise * 0.09)
      w.sp.material.opacity = still ? 0 : Math.sin(Math.PI * a) * 0.5 * (1 - lift * 0.7)
    }
    // the flowers stir a little
    posy.quaternion.copy(posyQ).multiply(swayQ.setFromEuler(sway.set(Math.sin(time * 0.8) * 0.03, 0, Math.sin(time * 1.1 + 1) * 0.04 * (still ? 0 : 1))))
  }
  spots.push(
    { label: 'the hourglass: turn it over', corners: around8([GLASS.x, GLASS.y + GLASS.mid, GLASS.z], [0.1, 0.15, 0.1]), visible: free, press: flip, sound: 'tap' },
    { label: 'a cup of tea: take a sip', corners: around8([TEA.x, TEA.y + 0.03, TEA.z], [0.11, 0.08, 0.1]), visible: free, press: () => (sipAt = now), sound: 'tap' },
  )

  // ---- a moth that loves the lamp: it loops round the shade, bumps into it
  // now and then, and goes off to sit on the wall while the lamp is out
  const moth = new THREE.Group()
  {
    const wingGeo = new THREE.CircleGeometry(0.016, 7, 0, Math.PI)
    const wingMat = new THREE.MeshBasicMaterial({ color: '#efe2c4', side: THREE.DoubleSide, toneMapped: false })
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.014, 2, 5), new THREE.MeshBasicMaterial({ color: '#6b5a44' }))
    body.rotation.x = Math.PI / 2
    moth.add(body)
    moth.wings = [-1, 1].map((sd) => {
      const pivot = new THREE.Group()
      const w = new THREE.Mesh(wingGeo, wingMat)
      w.rotation.set(-Math.PI / 2, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2)
      pivot.add(w)
      moth.add(pivot)
      return { pivot, sd }
    })
    moth.scale.setScalar(2)
    group.add(moth)
  }
  const shade = lampAt.clone().add(new THREE.Vector3(0.03, 0.2, 0.02))
  const perch = new THREE.Vector3(lampAt.x - 0.16, lampAt.y + 0.36, BACK + 0.012)
  const mothAt = perch.clone(), mothWas = new THREE.Vector3()
  let mothOff = 1
  function moveMoth(time, dt) {
    if (still) return void (moth.visible = false)
    mothOff += ((off ? 1 : 0) - mothOff) * (1 - Math.exp(-dt * 1.4))
    // a loop round the shade, wobbly, with a dart in to bump it every few seconds
    const a = time * 2.1
    const bump = Math.max(0, Math.sin(time * 0.9)) ** 8
    const r = 0.15 * (1 - 0.65 * bump) + 0.02 * Math.sin(time * 7.3)
    const around = new THREE.Vector3(shade.x + Math.cos(a) * r, shade.y + 0.04 * Math.sin(time * 3.1) + 0.03 * Math.sin(a * 0.5), shade.z + Math.sin(a) * r * 0.8 + 0.06)
    mothWas.copy(mothAt)
    mothAt.lerpVectors(around, perch, mothOff)
    moth.position.copy(mothAt)
    // facing the way it is going; on the wall it sits flat, wings open
    const resting = mothOff > 0.97
    if (!resting && dt > 0) {
      const v = mothAt.clone().sub(mothWas)
      if (v.lengthSq() > 1e-10) moth.rotation.set(0, Math.atan2(v.x, v.z), 0)
    } else if (resting) moth.rotation.set(-Math.PI / 2, 0, 0.4)
    const flap = resting ? 0.15 + 0.1 * Math.max(0, Math.sin(time * 1.3)) ** 6 : 0.25 + 0.9 * (0.5 + 0.5 * Math.sin(time * 38))
    for (const { pivot, sd } of moth.wings) pivot.rotation.z = sd * flap
  }

  return {
    tick(time) {
      const dt = then ? Math.min(0.1, Math.max(0, time - then)) : 0
      then = now = time
      moveMoth(time, dt)
      moveNew(dt)
      moveDecor(time, dt)
      if (!still) sign.lean(Math.sin(time * 0.7) * 0.01)
      for (const t of toys) t.tick(dt)
      for (const wk of works) {
        wk.glow += ((wk.want ? 1 : 0) - wk.glow) * (1 - Math.exp(-dt * 5))
        wk.shine.material.opacity = wk.glow * 0.3 * (1 + 0.6 * built.night.value)
        wk.shine.visible = wk.glow > 0.003
      }
      moveDrawers(dt)
      movePubs(dt)
      rollLadder(dt)
      moveLamp()
      puffs.tick(dt)
    },
    spots,
  }
}

const CASE_AT = [1.3, 0, BACK + 0.19] // (where the bookcase stands)
const TABS = [0, -0.28, 0, 0.28] // where each card's tab is, along it (the guide's is wide, in the middle)

// the inside of a drawer, made here (it is never seen with the drawer in, so
// there is no light worked out for it)
function tray(w, h) {
  const g = new THREE.Group()
  const wood = plainLit({ color: '#b88752' }), dark = plainLit({ color: '#8a5a30' })
  const D = 0.3, t = 0.008
  const add = (sx, sy, sz, x, y, z, m = wood) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m)
    b.position.set(x, y, z)
    g.add(b)
  }
  add(w - 0.012, t, D, 0, -h / 2 + 0.008, -D / 2, dark)
  for (const s of [-1, 1]) add(t, h * 0.72, D, s * (w / 2 - 0.01), -h * 0.12, -D / 2)
  add(w - 0.012, h * 0.72, t, 0, -h * 0.12, -D + 0.004)
  add(0.006, 0.006, D - 0.02, 0, -h / 2 + 0.016, -D / 2, plainLit({ color: '#e0b34e' })) // (the rod through the cards)
  return g
}

// An index card standing in a drawer, from its foot: a tab along the top typed
// with the year, the title typed on it (or grey lines, till there is one). The
// guide card at the front has the drawer's name, on a wide manila tab.
function indexCard(e, i, h, dot) {
  const g = new THREE.Group()
  const [w, ch] = [0.19, Math.min(0.12, h * 1.15)]
  const paper = (px, py, draw, color) => {
    const c = Object.assign(document.createElement('canvas'), { width: px, height: py })
    draw(c.getContext('2d'), px, py)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return plainLit({ map: t, color })
  }
  const plane = (pw, ph, mat, x, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat)
    m.position.set(x, y, 0)
    g.add(m)
    const back = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), plainLit({ color: '#efe3c8' }))
    back.position.set(x, y, -0.0005)
    back.rotation.y = Math.PI
    g.add(back)
  }
  const guide = !!e.guide
  plane(w, ch, paper(640, Math.round((640 * ch) / w), (c, a, b) => {
    c.fillStyle = guide ? '#f0d9a0' : '#fff6e2'
    c.fillRect(0, 0, a, b)
    if (guide) return letter(c, e.guide, a / 2, b * 0.5, b * 0.2, '#5a3f1a', { caps: true, track: 0.16, weight: 700, max: a * 0.84 })
    c.fillStyle = '#d9534f'
    c.fillRect(0, b * 0.24, a, b * 0.012)
    c.fillStyle = '#a9c0de'
    for (let k = 0; k < 5; k++) c.fillRect(0, b * (0.42 + k * 0.13), a, b * 0.008)
    const line = (text, y, size, long, o = {}) => {
      if (todo(text)) {
        c.fillStyle = '#d6cfc0'
        c.fillRect(a * 0.07, y - size * 0.35, a * long, size * 0.7)
      } else letter(c, text, a * 0.07, y, size, '#22263f', { align: 'left', max: a * 0.86, ...o })
    }
    line(e.title, b * 0.14, b * 0.12, 0.66, { weight: 700 })
    line(e.where, b * 0.37, b * 0.085, 0.46)
    line(e.what, b * 0.5, b * 0.085, 0.56)
  }, '#ffffff'), 0, ch / 2)
  // the tab
  const tw = guide ? 0.11 : 0.06, th = 0.024
  plane(tw, th, paper(320, Math.round((320 * th) / tw), (c, a, b) => {
    c.fillStyle = guide ? '#f0d9a0' : '#fff6e2'
    c.fillRect(0, 0, a, b)
    if (guide) return
    if (todo(e.when)) {
      c.fillStyle = '#d6cfc0'
      c.fillRect(a * 0.2, b * 0.32, a * 0.6, b * 0.36)
    } else letter(c, e.when, a / 2, b * 0.55, b * 0.5, '#22263f', { max: a * 0.86 })
  }, '#ffffff'), TABS[i % TABS.length] * w * 1.2, ch + th / 2 - 0.001)
  return g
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
