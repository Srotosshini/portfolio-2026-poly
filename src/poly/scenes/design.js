// Design, low-poly: a Christmas market at night. A snowy square under a deep
// starry sky, a little town asleep behind it, and snow falling all the time.
// Each design project is a wooden stall with its shutter propped up as an
// awning and its inside lit warm; old street lamps throw pools of light on the
// snow, strings of bulbs sag between them, and the big tree in the middle
// twinkles. Hover a stall and its awning lifts and its sign swings; press it and
// the camera steps up to its counter while its page opens on the paper card.
// The lamps swing and flicker, the tree sparkles, the snowman turns his head,
// the robin hops, and now and then a star shoots across the sky.
import * as THREE from 'three'
import { circle, clamp, lerp, mix, mulberry, rect, shade, smooth, star, unit } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { write } from '../parts.js'
import { snowfall } from '../snow.js'
import { boxes } from '../../data/projects.js'
import { stalls, words } from '../../data/design.js'

const { w: W, h: H, d: D } = cell('design')
export const atlas = 2048

const C = {
  snow: '#e6edff',
  trodden: '#c3cdf0',
  wood: '#9a6340',
  woodDark: '#6a3f27',
  roof: '#5a3423',
  warm: '#ffc45e',
  red: '#e0393e',
  green: '#2f9160',
  iron: '#232842',
  ink: '#1d2a5b',
  paper: '#fff8ea',
  gold: '#ffcf4a',
  night: '#0b1030',
  town: '#1b2252',
}
const trims = ['#f0809f', '#2fb3ae', '#f5a52f', '#3fb56c'] // (her trim colours, brighter for the dark)

// ---- where things are (the floor is y = 0, the box's opening z = 0)
const STALL = { w: 0.78, d: 0.5, wall: 0.5 } // a stall: its walls go up to y = TOP
const BASE = 0.04 // the board it stands on
const TOP = BASE + STALL.wall
const RIDGE = TOP + 0.3
const SLOPE = Math.atan2(RIDGE - TOP, STALL.w / 2)
const RUN = STALL.w / 2 + 0.07
const LONG = RUN / Math.cos(SLOPE)
const OVER = 0.1 // how far the roof reaches past the front and the back
const OPEN = { w: 0.56, y: 0.25, h: 0.22 } // the opening over the counter
const AWNING = -1.48 // how far a shutter is propped up, as it stands
// each stall: x, where its front is, and how far it is turned in toward the tree
const PLACES = [[-1.52, -0.58, 0.2], [-0.7, -0.68, 0.07], [0.7, -0.68, -0.07], [1.52, -0.58, -0.2]]
const TREE = { x: 0, z: -0.95 }
const LAMPS = [[-1.96, -0.3], [-1.1, -0.3], [1.1, -0.3], [1.96, -0.3]]
const HOOK = [0, 0.86, 0.13] // where a lamp's lantern hangs, from the foot of its post
const MOON = [1.28, 1.2]
const SNOWMAN = [-1.6, -0.2]
const SLED = [1.6, -0.2]
const BULBS = ['#ffd36b', '#ff6060', '#7ee08a', '#76b8ff', '#ff96d6']
const POND = { x: 0, z: -0.3, rx: 0.36, rz: 0.11, y: 0.048 } // a frozen pond in front of the tree
const PRESENTS = [[-0.19, -0.6, '#e0393e', '#ffcf4a', 0.3], [0.2, -0.61, '#2f7fd9', '#ffffff', -0.25], [0.02, -0.56, '#3fb56c', '#e0393e', 0.1]] // x, z, paper, ribbon, turn
const BELLS = [0.25, 0.75] // where along the middle string the bells hang

export function build(m) {
  rim(m, W, H, D)
  sky(m)
  town(m)
  ground(m)
  stalls.forEach((s, i) => {
    const [x, z, ry] = PLACES[i]
    m.at([x, 0, z], { ry }, () => hut(m, s, i))
  })
  tree(m)
  LAMPS.forEach(([x, z], k) => m.at([x, 0, z], {}, () => lamp(m, k)))
  m.at([SNOWMAN[0], 0, SNOWMAN[1]], { ry: 0.35 }, () => snowman(m))
  m.at([SLED[0], 0, SLED[1]], { ry: -0.5 }, () => sled(m))
  pond(m)
  PRESENTS.forEach(([x, z, paper, ribbon, ry], k) => m.at([x, 0, z], { ry }, () => present(m, k, paper, ribbon)))
  strings(m)
  garland(m)
  // the night: cold light from the moon's side, over everything
  m.light({ at: [0.4, H - 0.04, -0.08], dir: [-0.25, -0.62, -0.75], w: W - 0.5, h: 0.08, c: '#7a8cff', power: 0.62, rays: 44, group: 0 })
  tape(m, boxes.find((b) => b.id === 'design').label, W, { long: 1.36, up: 0.1, turn: -0.012 }) // (up, clear of the foot of the shelf)
}

export const around = (m) => niche(m, 'design')

// ----------------------------------------------------------------------- the night

function sky(m) {
  const wall = m.drawing(W, H, 120, (g, a, b) => night(g, a, b), C.night)
  m.plane(W, H, { at: [0, 0, -D], c: '#ffffff', uv: wall, glow: 1, grid: 0.3 })
  const side = (y) => mix('#2c3470', '#0c1234', smooth(0.1, 1.5, y))
  m.twice(() => m.plane(D, H, { at: [-W / 2, 0, -D / 2], ry: Math.PI / 2, c: (x, y) => side(y), glow: 0.35, grid: 0.2 }))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: C.night, glow: 0.2, grid: 0.4 })
  // the moon, and the light round it
  const [mx, my] = MOON
  m.at([mx, my, -D + 0.08], { rx: 0.3 }, () => {
    m.ball([0.13, 0.13, 0.08], { c: (x, y) => mix('#fffbe6', '#f1dc9e', smooth(0.02, 0.12, Math.hypot(x - 0.04, y + 0.05))), flat: true, chip: 0.05, detail: 2, glow: 1.2 })
    for (const [x, y, r] of [[-0.04, 0.04, 0.025], [0.045, 0.015, 0.017], [-0.008, -0.055, 0.02], [0.055, 0.065, 0.012]]) m.cut(circle(r, 7), { at: [x, y, 0.08], c: '#e6cd8f', glow: 1 })
  })
  m.light({ at: [mx, my, -D + 0.26], r: 0.12, c: '#dfe4ff', power: 0.12, rays: 16, halo: 0.7, haloC: '#3b4796', group: 0 })
}

// The sky painted on the back wall: deep blue to the town's warm haze, an
// aurora, the milky way, and a great many stars.
function night(g, a, b) {
  const k = a / W
  const s = g.createLinearGradient(0, 0, 0, b)
  s.addColorStop(0, '#050820')
  s.addColorStop(0.45, '#111a4c')
  s.addColorStop(0.8, '#2b2f6e')
  s.addColorStop(1, '#5a3f6e')
  g.fillStyle = s
  g.fillRect(0, 0, a, b)
  const rand = mulberry(77)
  // the milky way, a faint band
  g.save()
  g.translate(a * 0.35, b * 0.4)
  g.rotate(-0.35)
  const band = g.createLinearGradient(0, -b * 0.18, 0, b * 0.18)
  band.addColorStop(0, 'rgba(160, 170, 255, 0)')
  band.addColorStop(0.5, 'rgba(160, 170, 255, 0.13)')
  band.addColorStop(1, 'rgba(160, 170, 255, 0)')
  g.fillStyle = band
  g.fillRect(-a, -b * 0.18, a * 2, b * 0.36)
  g.restore()
  // the aurora: soft curtains of green and teal, high on the left
  g.globalCompositeOperation = 'lighter'
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 70; i++) {
      const u = i / 69
      const x = a * (0.02 + u * 0.62)
      const y = b * (0.2 + 0.07 * Math.sin(u * 7 + r * 2) + r * 0.05)
      const h = b * (0.16 + 0.07 * Math.sin(u * 11 + r))
      const c = g.createLinearGradient(0, y - h, 0, y)
      const tint = r === 1 ? '90, 230, 210' : '120, 255, 160'
      c.addColorStop(0, `rgba(${tint}, 0)`)
      c.addColorStop(0.8, `rgba(${tint}, ${0.05 * Math.sin(u * Math.PI) + 0.012})`)
      c.addColorStop(1, `rgba(${tint}, 0)`)
      g.fillStyle = c
      g.fillRect(x, y - h, a * 0.012, h)
    }
  }
  // stars: little dots, and a few with a glint
  for (let i = 0; i < 520; i++) {
    const x = rand() * a, y = (rand() ** 1.4) * b * 0.8
    const r = (0.6 + rand() ** 4 * 2.4) * k * 0.004
    g.fillStyle = `rgba(235, 240, 255, ${0.35 + rand() * 0.65})`
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
  }
  g.strokeStyle = 'rgba(255, 240, 210, 0.8)'
  for (let i = 0; i < 16; i++) {
    const x = rand() * a, y = rand() * b * 0.62, r = k * (0.012 + rand() * 0.016)
    g.lineWidth = Math.max(1, k * 0.0025)
    g.beginPath()
    g.moveTo(x - r, y)
    g.lineTo(x + r, y)
    g.moveTo(x, y - r)
    g.lineTo(x, y + r)
    g.stroke()
    g.fillStyle = '#fff6dc'
    g.beginPath()
    g.arc(x, y, r * 0.22, 0, 7)
    g.fill()
  }
  g.globalCompositeOperation = 'source-over'
}

// A little town asleep behind the market: snowy hills, then rooftops, a church
// spire and a clock tower, with a window lit here and there.
const CHIMNEYS = [] // (where each chimney's top is: its smoke comes out there)
function town(m) {
  const z = -D + 0.03
  CHIMNEYS.length = 0
  // hills
  const hill = [[W / 2, 0]]
  for (let i = 0; i <= 40; i++) {
    const x = lerp(W / 2, -W / 2, i / 40)
    hill.push([x, 0.9 + 0.09 * Math.sin(x * 2.1 + 1) + 0.05 * Math.sin(x * 5.3)])
  }
  hill.push([-W / 2, 0])
  m.extrude(hill.reverse(), 0.01, { at: [0, 0, z - 0.02], c: '#5d6fb8', glow: 0.35 })
  // rooftops, left to right
  const rand = mulberry(31)
  let x = -W / 2
  const roofs = []
  while (x < W / 2) {
    const w = 0.16 + rand() * 0.16
    const h = 0.8 + rand() * 0.28
    roofs.push([x, w, h, rand() < 0.5])
    x += w + 0.005
  }
  const spire = (cx, top, w, base) => {
    m.extrude([[cx - w / 2, 0], [cx + w / 2, 0], [cx + w / 2, base], [cx, top], [cx - w / 2, base]], 0.016, { at: [0, 0, z], c: C.town, glow: 0.12 })
    m.extrude([[cx - 0.02, top - 0.12], [cx + 0.02, top - 0.12], [cx, top - 0.02]], 0.004, { at: [0, 0, z + 0.017], c: C.snow, glow: 0.5 })
    m.cut(rect(0.03, 0.05, 0.015, 2), { at: [cx, base - 0.08, z + 0.017], c: C.warm, glow: 1.4 })
  }
  for (const [x0, w, h, flat] of roofs) {
    const top = flat ? h : h + w * 0.45
    const outline = flat ? [[x0, 0], [x0 + w, 0], [x0 + w, h], [x0, h]] : [[x0, 0], [x0 + w, 0], [x0 + w, h], [x0 + w / 2, top], [x0, h]]
    m.extrude(outline, 0.016, { at: [0, 0, z], c: shade(C.town, 1 + rand() * 0.35), glow: 0.3 })
    // snow on the roof
    if (flat) m.box(w + 0.01, 0.018, 0.02, { at: [x0 + w / 2, h - 0.004, z + 0.008], c: C.snow, glow: 0.45, r: 0.006, seg: 1 })
    else for (const e of [-1, 1]) m.box(Math.hypot(w / 2, top - h) + 0.012, 0.016, 0.02, { mid: true, at: [x0 + w / 2 + (e * w) / 4, (h + top) / 2 + 0.006, z + 0.008], rz: -e * Math.atan2(top - h, w / 2), c: C.snow, glow: 0.45, r: 0.006, seg: 1 })
    // windows
    for (let wy = h - 0.08; wy > 0.62; wy -= 0.075)
      for (let wx = x0 + 0.04; wx < x0 + w - 0.03; wx += 0.055)
        if (rand() < 0.42) m.cut(rect(0.022, 0.032, 0.004, 1), { at: [wx, wy, z + 0.017], c: rand() < 0.7 ? '#ffcf6e' : '#ffe9b0', glow: 1.3 })
    // a chimney now and then
    if (!flat && rand() < 0.5) {
      m.box(0.025, 0.06, 0.016, { at: [x0 + w * 0.72, h + w * 0.12, z + 0.003], c: C.town, glow: 0.12, r: 0 })
      CHIMNEYS.push([x0 + w * 0.72, h + w * 0.12 + 0.065, z + 0.01])
    }
  }
  spire(-0.95, 1.42, 0.12, 1.08)
  spire(1.84, 1.3, 0.15, 1.12)
  m.ball([0.03, 0.03, 0.006], { at: [1.84, 1.2, z + 0.02], c: '#fff0c2', glow: 1.3, detail: 1 })
}

const lump = (x, z, cx, cz, rx, rz) => Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2)
function groundY(x, z) {
  let y = 0.035 + 0.01 * Math.sin(x * 3.1 + 1) * Math.sin(z * 7 + x) + 0.007 * Math.sin(x * 7.3 + z * 4)
  y += 0.09 * smooth(W / 2 - 0.35, W / 2, Math.abs(x)) // drifts against the walls
  y += 0.05 * smooth(-D + 0.4, -D, z)
  for (const [px, pz] of PLACES) for (const e of [-1, 1]) y += 0.04 * lump(x, z, px + e * 0.43, pz - 0.05, 0.08, 0.1)
  for (const [lx, lz] of LAMPS) y += 0.04 * lump(x, z, lx, lz, 0.07, 0.07)
  y += 0.06 * lump(x, z, TREE.x, TREE.z + 0.25, 0.3, 0.1)
  return y
}
// trodden down along the front, where people walk between the stalls
const path = (x, z) => smooth(0.12, 0.02, Math.abs(z + 0.3 + 0.05 * Math.sin(x * 2.2)))

function ground(m) {
  m.floor(W, D, { at: [0, 0, -D / 2], c: '#8a93c4', grid: 0.3 })
  m.skin(80, 18, (u, v) => {
    const x = lerp(-W / 2, W / 2, u)
    const z = lerp(0.03, -D, v ** 1.3)
    const y = groundY(x, z) * (1 - 0.45 * path(x, z)) * Math.sqrt(smooth(0.03, -0.02, z))
    return [x, y - 0.002, z]
  }, { c: (x, y, z) => mix(C.snow, C.trodden, path(x, z) * 0.8), flat: true, chip: 0.025, loose: true, gloss: 0.3 })
  // footprints along the path
  for (let i = 0; i < 26; i++) {
    const x = lerp(-1.9, 1.9, i / 25) + (i % 2 ? 0.03 : -0.03)
    if (Math.abs(x - POND.x) < POND.rx + 0.06) continue
    const z = -0.3 - 0.05 * Math.sin(x * 2.2) + (i % 2 ? 0.035 : -0.035)
    m.ball([0.02, 0.004, 0.032], { at: [x, groundY(x, z) * 0.55 + 0.001, z], ry: Math.PI / 2 + 0.2, c: '#aab5e0', detail: 1 })
  }
}

// ---------------------------------------------------------------------- the stalls

function hut(m, s, i) {
  const { w, d, wall } = STALL
  const trim = trims[i % trims.length]
  const plank = { c: C.wood, vary: 0.12, r: 0.004, seg: 1, gloss: 0.15 }
  // the board it stands on, its walls and corner posts
  m.box(w + 0.05, BASE, d + 0.05, { at: [0, 0, -d / 2], c: C.woodDark, r: 0.008, seg: 1 })
  m.box(w, wall, 0.024, { ...plank, at: [0, BASE, -d + 0.012], grid: 0.2 })
  m.twice(() => {
    m.box(0.024, wall, d, { ...plank, at: [w / 2 - 0.012, BASE, -d / 2], grid: 0.2 })
    for (const z of [-0.016, -d + 0.016]) m.box(0.04, wall + 0.01, 0.04, { at: [w / 2 - 0.014, BASE, z], c: C.woodDark, r: 0.008, seg: 1 })
  })
  for (const z of [0, -d + 0.026]) m.extrude([[-w / 2, TOP], [w / 2, TOP], [0, RIDGE]], 0.026, { ...plank, at: [0, 0, z - 0.026], grid: 0.2 })
  // the front: a painted panel under the counter, posts either side, a header over it
  const side = (w - OPEN.w) / 2
  m.box(w, OPEN.y - BASE, 0.026, { at: [0, BASE, -0.013], c: shade(trim, 0.8), r: 0.006, seg: 1, grid: 0.2 })
  m.frame(w - 0.08, OPEN.y - BASE - 0.05, 0.022, 0.012, { at: [0, (BASE + OPEN.y) / 2, 0.004], c: C.paper, r: 0.004, seg: 1 })
  m.twice(() => m.box(side, OPEN.h, 0.026, { ...plank, at: [w / 2 - side / 2, OPEN.y, -0.013] }))
  m.box(w, TOP - OPEN.y - OPEN.h, 0.026, { ...plank, at: [0, OPEN.y + OPEN.h, -0.013] })
  // the counter
  m.box(OPEN.w + 0.1, 0.026, 0.14, { at: [0, OPEN.y - 0.013, 0.02], c: '#c38a57', r: 0.008, seg: 1, gloss: 0.3 })
  // inside: lit warm, with shelves of things
  m.plane(w - 0.05, wall, { at: [0, BASE, -d + 0.026], c: (x, y) => mix('#ffe7a8', '#e48a3a', smooth(0.05, 0.42, Math.hypot(x, y - 0.38))), glow: 1.1, grid: 0.1 })
  for (const y of [0.36, 0.45]) m.box(w - 0.08, 0.012, 0.07, { at: [0, y, -d + 0.06], c: C.woodDark, r: 0.003, seg: 1 })
  const rand = mulberry(40 + i)
  for (const y of [0.372, 0.462]) for (let k = 0; k < 8; k++) {
    const x = lerp(-0.3, 0.3, k / 7) + (rand() - 0.5) * 0.02
    const c = [trim, '#fff1d4', '#ffcf4a', '#8fd0ff', '#f58fb4'][Math.floor(rand() * 5)]
    if (rand() < 0.5) m.box(0.035, 0.03 + rand() * 0.03, 0.035, { at: [x, y, -d + 0.06], c, r: 0.005, seg: 1, glow: 0.15 })
    else m.ball([0.018, 0.022, 0.018], { at: [x, y + 0.02, -d + 0.06], c, flat: true, detail: 1, gloss: 0.8, glow: 0.2 })
  }
  m.at([0, OPEN.y, 0.0], { s: 1.35 }, () => goods[s.interiorType]?.(m, trim))
  m.light({ at: [0, TOP - 0.06, -0.06], dir: [0, -0.4, -1], w: 0.5, h: 0.05, c: '#ffc070', power: 0.28, rays: 20 })
  // its light out over the counter onto the snow
  m.light({ at: [0, OPEN.y + OPEN.h / 2, 0.03], dir: [0, -0.5, 0.86], w: OPEN.w * 0.9, h: OPEN.h * 0.8, c: '#ffb650', power: 0.6, rays: 30, halo: 0.35, haloC: '#7a4810' })
  // the shutter, propped up as an awning: striped on its outside
  m.part('shutter-' + i, [0, OPEN.y + OPEN.h + 0.004, 0.016], { ry: 0, rx: AWNING }, () => {
    const [sw, sh] = [OPEN.w + 0.06, OPEN.h + 0.05]
    m.box(sw, sh, 0.018, { at: [0, -sh, -0.009], c: C.wood, r: 0.005, seg: 1 })
    const n = 7
    for (let k = 0; k < n; k++) m.box(sw / n - 0.002, sh - 0.012, 0.004, { at: [-sw / 2 + ((k + 0.5) * sw) / n, -sh + 0.006, 0.002], c: k % 2 ? C.paper : trim, r: 0.002, seg: 1 })
    // a scalloped edge
    for (let k = 0; k < n; k++) m.extrude(circle(sw / n / 2, 8, Math.PI, Math.PI * 2), 0.01, { at: [-sw / 2 + ((k + 0.5) * sw) / n, -sh, -0.003], c: k % 2 ? C.paper : trim, r: 0.002, seg: 1 })
  })
  // what hangs under the counter
  decor[s.decoration]?.(m, trim)
  // a little lantern on the front corner
  m.at([-w / 2 - 0.035, OPEN.y + 0.07, 0.03], {}, () => {
    m.box(0.05, 0.01, 0.012, { at: [0.022, 0.12, 0], c: C.iron, r: 0.002, seg: 1 })
    m.cyl(0.022, 0.028, 0.06, { at: [0, 0.035, 0], c: '#ffe6a0', sides: 4, r: 0, glow: 1.8, flat: true })
    m.lathe([[0.034, 0.093], [0.012, 0.115], [0, 0.118]], { c: C.iron, sides: 4 })
    m.cyl(0.03, 0.02, 0.01, { at: [0, 0.028, 0], c: C.iron, sides: 4, r: 0 })
  })
  m.light({ at: [-w / 2 - 0.035, OPEN.y + 0.14, 0.08], r: 0.03, c: '#ffc770', power: 0.02, rays: 8, halo: 0.18, haloC: '#7e5418' })
  roof(m, trim, i)
  sign(m, s, trim, i)
}

// Each slope has its own directions: x runs down it from the ridge, y stands on it.
const slope = (m, side, fn) => m.at([0, RIDGE, 0], { rz: -side * SLOPE, s: [side, 1, 1] }, fn)

function roof(m, trim, i) {
  const { d } = STALL
  const [back, front] = [-d - OVER, OVER]
  for (const side of [-1, 1]) {
    slope(m, side, () => {
      m.box(LONG, 0.024, front - back, { at: [LONG / 2, 0, (front + back) / 2], c: C.woodDark, r: 0.006, seg: 1, grid: 0.2 })
      for (let k = 0; k < 6; k++) m.box(LONG / 6 + 0.02, 0.016, front - back + 0.01, { at: [((k + 0.5) * LONG) / 6 + 0.006, 0.018, (front + back) / 2], rz: -0.07, c: C.roof, vary: 0.13, r: 0.004, seg: 1, grid: 0.22, hide: 'bottom' })
      // the gingerbread trim along the front edge
      m.box(LONG - 0.02, 0.04, 0.016, { at: [LONG / 2, -0.04, front - 0.008], c: trim, r: 0.006, seg: 1, grid: 0.2 })
      for (let k = 0; k < 9; k++) m.extrude(circle(0.026, 10), 0.012, { at: [0.04 + k * ((LONG - 0.06) / 8), -0.04, front - 0.014], c: trim, r: 0.004, seg: 1 })
      // bulbs along it
      for (let k = 0; k < 8; k++) m.ball(0.0115, { at: [0.05 + k * ((LONG - 0.08) / 7), -0.075, front + 0.004], c: BULBS[(k + i + (side > 0 ? 3 : 0)) % BULBS.length], glow: 2.4, group: 2, detail: 1 })
      // snow lying thick on it, rolling off the edge, with icicles
      const o = { c: C.snow, flat: true, chip: 0.02, loose: true, gloss: 0.3 }
      const r = i * 2 + (side + 1) / 2
      const thick = (u, v) => 0.05 + 0.012 * Math.sin(u * 6 + r * 2) + 0.009 * Math.sin(v * 9 + u * 4 + r)
      m.skin(10, 8, (u, v) => {
        const x = lerp(-0.03, LONG + 0.02, u), t = thick(u, v)
        const round = Math.sqrt(Math.max(0, 1 - smooth(0.85, 1, u) ** 2))
        return [x, 0.03 + t * round - 0.014 * (1 - round), lerp(front + 0.018, back - 0.005, v)]
      }, o)
      const low = (u) => 0.012 - 0.026 * Math.abs(Math.sin(u * 15 + r)) * (0.55 + 0.45 * Math.sin(u * 7 + r * 3))
      m.skin(22, 3, (u, v) => {
        const x = lerp(-0.03, LONG + 0.012, u)
        return [x, lerp(low(u), 0.03 + thick(u, 0) * Math.sqrt(Math.max(0, 1 - smooth(0.88, 1, u) ** 2)), v), front + 0.018 + 0.014 * Math.sin(Math.PI * Math.min(1, v + 0.12))]
      }, o)
      for (let k = 0; k < 9; k++) {
        const u = (k + 0.35 + 0.4 * Math.abs(Math.sin(k * 5 + r))) / 9
        const l = 0.026 + 0.036 * Math.abs(Math.sin(k * 2.3 + r * 1.7))
        m.at([u * LONG, low(u) + 0.006, front + 0.022], { rz: SLOPE + Math.PI }, () => m.cyl(0.0075, 0.0008, l, { c: '#d5e6ff', sides: 5, r: 0, flat: true, gloss: 0.8, glow: 0.25 }))
      }
    })
  }
  m.box(0.05, 0.03, front - back, { at: [0, RIDGE + 0.006, (front + back) / 2], c: C.woodDark, r: 0.01, seg: 1 })
  // a star on the ridge, at the front
  m.extrude(star(5, 0.035, 0.5, 0.1), 0.012, { at: [0, RIDGE + 0.09, front - 0.01], c: C.gold, r: 0.005, seg: 1, glow: 1.3, back: true })
}

// her lettering on a board on the gable; it swings from two little chains
function sign(m, s, trim, i) {
  const [w, h] = [0.5, 0.12]
  m.part('sign-' + i, [0, TOP + 0.2, OVER + 0.035], {}, () => {
    for (const e of [-1, 1]) m.box(0.004, 0.035, 0.004, { at: [e * w * 0.35, -0.035, 0], c: C.gold, r: 0 })
    m.at([0, -0.035 - h / 2, 0], { rz: [0.02, -0.012, 0.01, -0.016][i % 4] }, () => {
      m.box(w, h, 0.024, { mid: true, c: trim, r: 0.01, seg: 2, grid: 0.12 })
      m.card(w - 0.04, h - 0.04, 520, (g, p, q) => {
        g.fillStyle = C.paper
        g.fillRect(0, 0, p, q)
        write(g, s.stallSign, p * 0.5, q * 0.5, q * 0.74, C.ink, p * 0.9)
      }, { at: [0, 0, 0.0125], c: C.paper, glow: 0.35 })
      // a dusting of snow on top
      m.box(w - 0.02, 0.012, 0.03, { at: [0, h / 2 - 0.002, 0], c: C.snow, r: 0.006, seg: 1 })
    })
  })
}

// What stands on each counter (y = 0 is its top).
const goods = {
  jewelry(m) {
    m.box(0.24, 0.022, 0.06, { at: [0, 0, 0.02], c: '#c8365f', r: 0.008, seg: 1 })
    m.at([-0.07, 0.05, 0.02], {}, () => ring(m, 0.022))
    m.ball([0.02, 0.034, 0.014], { at: [0.0, 0.05, 0.016], c: '#8a2f4d', flat: true, detail: 1 })
    m.extrude(star(4, 0.014, 0.6, 0), 0.007, { at: [0.0, 0.044, 0.03], c: '#8fe0ff', r: 0.003, seg: 1, gloss: 0.9 })
    for (const x of [0.06, 0.092]) m.ball([0.01, 0.015, 0.01], { at: [x, 0.036, 0.02], c: '#57d0c0', flat: true, detail: 0, gloss: 0.9 })
  },
  resin(m) {
    ;['#48c2c0', '#ffd65a', '#f27ea9', '#8f7df0', '#6fd08c'].forEach((c, k) => m.ball([0.02, 0.016 + (k % 2) * 0.007, 0.016], { at: [-0.1 + k * 0.05, 0.018, 0.02], c, flat: true, detail: 1, gloss: 0.9, glow: 0.25 }))
  },
  workshop(m) {
    m.at([-0.03, 0.002, 0.02], { s: 0.8 }, () => {
      for (const x of [-0.058, 0.058]) m.at([x, 0.045, 0], {}, () => ringOf(m, 0.04, 0.0055, C.ink))
      for (const [a, b] of [[[-0.058, 0.045], [-0.02, 0.103]], [[-0.02, 0.103], [0.035, 0.097]], [[0.058, 0.045], [0.03, 0.115]], [[0.0, 0.041], [0.035, 0.097]], [[0.0, 0.041], [-0.026, 0.111]], [[-0.058, 0.045], [0.0, 0.041]]]) m.tube([[...a, 0], [...b, 0]], 0.0048, { c: C.ink, sides: 5, n: 1 })
    })
    // a mug of something hot (it steams, from play)
    m.at([0.09, 0, 0.04], {}, () => {
      m.cyl(0.017, 0.019, 0.036, { c: C.red, sides: 12, r: 0.004, seg: 1, flat: true, gloss: 0.5 })
      m.at([0.021, 0.018, 0], {}, () => ringOf(m, 0.01, 0.003, C.red))
    })
  },
  classroom(m) {
    for (const [x, rz] of [[-0.08, 0.1], [0, -0.05], [0.08, 0.08]]) {
      m.box(0.06, 0.006, 0.08, { at: [x, 0, 0.02], ry: rz, c: '#ffffff', r: 0.002, seg: 1 })
      for (let k = 0; k < 3; k++) m.box(0.04 - k * 0.008, 0.002, 0.005, { at: [x, 0.006, 0.004 + k * 0.014], ry: rz, c: ['#3fb56c', '#b9bfd8', '#b9bfd8'][k], r: 0 })
    }
  },
}

function ringOf(m, R, r, c, n2 = 14) {
  m.tube(circle(R, n2).map(([x, y]) => [x, y, 0]), r, { c, sides: 5, n: n2, closed: true, gloss: 0.5 })
}
function ring(m, R) {
  ringOf(m, R, R * 0.17, C.gold)
  m.facets([[-0.5, 0.3, 0], [0.5, 0.3, 0], [0, -0.45, 0], [-0.28, 0.6, 0], [0.28, 0.6, 0], [0, 0.2, 0.35]].map(([x, y, z]) => [x * R, (y + 1.5) * R, z * R]), [[2, 1, 5], [1, 4, 5], [4, 3, 5], [3, 0, 5], [0, 2, 5]], { c: '#8fe0ff', gloss: 0.9, glow: 0.2 })
}
function wheel(m, R) {
  ringOf(m, R, R * 0.11, '#39405f', 20)
  ringOf(m, R * 0.86, R * 0.045, '#eef1ff', 20)
  for (let k = 0; k < 6; k++) m.box(R * 1.74, R * 0.035, R * 0.035, { mid: true, rz: (k * Math.PI) / 6, c: '#eef1ff', r: 0 })
  m.at([0, 0, -0.004], { rx: Math.PI / 2 }, () => m.cyl(R * 0.16, R * 0.16, R * 0.16, { c: C.gold, sides: 8, r: 0.003, seg: 1, flat: true }))
}

// what hangs from the front edge of the counter, over the painted panel
const EDGE = OPEN.y - 0.026
const decor = {
  bunting(m, trim) {
    const y = (x) => EDGE - 0.022 * (1 - (x / 0.33) ** 2)
    m.tube(Array.from({ length: 9 }, (_, k) => lerp(-0.33, 0.33, k / 8)).map((x) => [x, y(x), 0.092]), 0.0035, { c: '#fff3dd', sides: 5, n: 14 })
    for (let k = 0; k < 8; k++) {
      const x = lerp(-0.29, 0.29, k / 7)
      m.extrude([[-0.032, 0.002], [0.001, -0.07], [0.032, 0.002]], 0.006, { at: [x, y(x), 0.09], rz: x * 0.13, c: k % 2 ? C.paper : trim, r: 0.002, seg: 1 })
    }
  },
  ornaments(m) {
    ;[[-0.27, '#3fc3c4'], [-0.16, '#f58fb4'], [-0.05, '#ffbd45'], [0.06, '#8d7bf2'], [0.17, '#6fd08c'], [0.28, '#ff8f6b']].forEach(([x, c], k) => {
      const y = EDGE - 0.05 - (k % 2) * 0.03
      m.box(0.003, EDGE - y, 0.003, { at: [x, y, 0.085], c: '#f3ead8', r: 0 })
      m.ball(0.024, { at: [x, y - 0.012, 0.085], c, flat: true, detail: 1, gloss: 0.9, glow: 0.15 })
    })
  },
  wheel(m) {
    m.at([0, EDGE - 0.1, 0.06], {}, () => {
      wheel(m, 0.075)
      // a wreath round it
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2
        m.ball([0.02, 0.013, 0.012], { at: [Math.cos(a) * 0.084, Math.sin(a) * 0.084, -0.004], rz: a, c: k % 3 ? '#2b8a58' : '#3aa56b', flat: true, detail: 0 })
      }
      m.ball(0.012, { at: [0.06, -0.06, 0.006], c: C.red, detail: 1, gloss: 0.6 })
    })
  },
  lanterns(m) {
    for (const [x, c] of [[-0.24, '#f0473c'], [0.24, '#f0473c'], [0, '#37b271']]) {
      m.box(0.003, 0.03, 0.003, { at: [x, EDGE - 0.03, 0.09], c: '#f3ead8', r: 0 })
      m.at([x, EDGE - 0.075, 0.09], {}, () => {
        m.lathe([[0.02, -0.04], [0.044, -0.025], [0.055, 0], [0.044, 0.025], [0.02, 0.04]], { c, sides: 12, flat: true, chip: 0.04, glow: 0.7 })
        for (const e of [-1, 1]) m.cyl(0.022, 0.022, 0.009, { at: [0, e * 0.043 - 0.004, 0], c: C.gold, sides: 10, r: 0.003, seg: 1, gloss: 0.6 })
      })
    }
  },
}

// --------------------------------------------------------------------- the far end

// the big tree in the square, between the two middle stalls; its lights are
// put on it in play (treeLights says where)
const TIERS = [[0.18, 0.34, 0.42], [0.46, 0.28, 0.38], [0.72, 0.22, 0.34], [0.96, 0.15, 0.3], [1.17, 0.09, 0.22]] // y, radius, height
function tree(m) {
  const baubles = ['#f0473c', '#ffcf4a', '#8fa8f8', '#f58fb4', '#ffffff', '#62d3c4']
  m.at([TREE.x, 0, TREE.z], {}, () => {
    m.cyl(0.05, 0.045, 0.22, { c: C.woodDark, sides: 7, r: 0, flat: true })
    // a red tub, with snow round it
    m.cyl(0.13, 0.11, 0.12, { at: [0, 0.0, 0], c: C.red, sides: 12, r: 0.01, flat: true, gloss: 0.4 })
    m.cyl(0.135, 0.135, 0.02, { at: [0, 0.11, 0], c: C.gold, sides: 12, r: 0.006, flat: true, gloss: 0.6 })
    TIERS.forEach(([y, r, h], k) => {
      const sides = 14
      m.skin(sides * 2, 3, (u, v) => {
        const a = -u * Math.PI * 2 + k * 0.4
        const tip = Math.round(u * sides * 2) % 2 ? 0.84 : 1
        const q = r * (1 - v) ** 0.9 * lerp(tip, 1, v)
        return [Math.cos(a) * q, y + v * h + (tip < 1 ? 0.03 : 0) * (1 - v), Math.sin(a) * q]
      }, { c: (x, yy, z) => (yy - y > h * 0.55 && (x * 13 + z * 7) % 1 > 0.2 && Math.sin(x * 40 + z * 31) > 0.35 ? C.snow : mix('#1f6e47', '#3aa56b', clamp((yy - y) / h + 0.15))), flat: true, chip: 0.07, loose: true })
      m.lathe([[0, 0.03], [r * 0.88, 0.02]], { at: [0, y, 0], c: '#164f33', sides })
      for (let j = 0; j < 8 - k; j++) {
        const a = (j / (8 - k)) * Math.PI * 2 + k * 0.5, v = 0.16 + 0.3 * ((j * 3 + k) % 3) * 0.5
        const q = r * (1 - v) ** 0.9 + 0.006
        m.ball(0.022, { at: [Math.cos(a) * q, y + v * h, Math.sin(a) * q], c: baubles[(j * 2 + k) % 6], flat: true, detail: 1, gloss: 0.9, glow: 0.2 })
      }
    })
    m.part('star', [0, 1.43, 0], {}, () => {
      m.extrude(star(5, 0.085, 0.48, 0.08), 0.03, { at: [0, 0, -0.015], c: '#ffd650', r: 0.012, seg: 1, glow: 1.5, back: true })
    })
    m.light({ at: [0, 1.43, 0.12], r: 0.05, c: '#ffd88a', power: 0.05, rays: 14, halo: 0.45, haloC: '#8a6420' })
  })
  // the glow of its lights on the snow round it
  m.light({ at: [TREE.x, 0.55, TREE.z + 0.34], dir: [0, -0.3, 1], w: 0.4, h: 0.6, c: '#ffd890', power: 0.3, rays: 24 })
}
// where the lights on the tree are: a spiral round it, tier by tier
export function treeLights() {
  const out = []
  TIERS.forEach(([y, r, h], k) => {
    const n = 20 - k * 3
    for (let j = 0; j < n; j++) {
      const v = 0.08 + 0.7 * (j / n), a = j * 2.4 + k
      const q = r * (1 - v) ** 0.9 + 0.012
      out.push([TREE.x + Math.cos(a) * q, y + v * h, TREE.z + Math.sin(a) * q])
    }
  })
  return out
}

// An old street lamp: a post with a crook at the top, and a lantern hanging
// from it (a part, so that it can swing).
function lamp(m, k) {
  const o = { c: C.iron, flat: true, gloss: 0.55 }
  m.lathe([[0, 0], [0.05, 0], [0.046, 0.03], [0.028, 0.055], [0.024, 0.12], [0.015, 0.15], [0.013, 0.66], [0.021, 0.68], [0.014, 0.7], [0.013, 0.86], [0, 0.86]], { ...o, sides: 8 })
  m.tube([[0, 0.84, 0], [0, 0.92, 0.012], [0, 0.95, 0.06], [0, 0.93, 0.11], [0, 0.9, HOOK[2]]], 0.009, { ...o, sides: 5, n: 10 })
  m.tube([[0, 0.955, 0.03], [0, 0.965, 0.07]], 0.012, { c: C.snow, sides: 5, n: 3, flat: true }) // snow on the crook
  // a wreath on the post
  m.at([0, 0.5, 0.016], {}, () => {
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * Math.PI * 2
      m.ball([0.017, 0.011, 0.01], { at: [Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0], rz: a, c: j % 3 ? '#2b8a58' : '#3aa56b', flat: true, detail: 0 })
    }
    m.ball(0.011, { at: [0, -0.042, 0.01], c: C.red, detail: 1, gloss: 0.6 })
  })
  m.part('lamp-' + k, HOOK, {}, () => {
    m.box(0.004, 0.03, 0.004, { at: [0, -0.03, 0], c: C.iron, r: 0 })
    m.lathe([[0, -0.03], [0.012, -0.033], [0.05, -0.06], [0.054, -0.068], [0.044, -0.07]], { ...o, sides: 4, crease: 30 })
    m.ball([0.05, 0.016, 0.05], { at: [0, -0.04, 0], c: C.snow, flat: true, detail: 1, chip: 0.03 }) // snow on its cap
    m.at([0, -0.19, 0], { ry: Math.PI / 4 }, () => {
      m.cyl(0.026, 0.044, 0.12, { c: '#ffe9a8', sides: 4, r: 0, glow: 2.2, flat: true })
      for (let j = 0; j < 4; j++) m.at([0, 0, 0], { ry: (j * Math.PI) / 2 }, () => m.tube([[0.027, 0, 0], [0.046, 0.122, 0]], 0.005, { ...o, sides: 4, n: 1 }))
      m.lathe([[0, -0.03], [0.02, -0.01], [0.03, 0.0], [0, 0.0]], { ...o, sides: 4 })
    })
  })
  const at = [0, HOOK[1] - 0.13, HOOK[2]]
  m.light({ at: [at[0], at[1] + 0.02, at[2] + 0.06], r: 0.05, c: '#ffcf7a', power: 0.07, rays: 18, halo: 0.5, haloC: '#8d6222' })
  // its pool of light on the snow
  m.light({ at: [at[0], at[1] - 0.06, at[2]], dir: [0, -1, 0.15], w: 0.07, h: 0.07, c: '#ffc56a', power: 0.32, rays: 26 })
}

function snowman(m) {
  const snow = { c: '#f4f7ff', flat: true, chip: 0.03, detail: 2, gloss: 0.3 }
  m.ball(0.11, { ...snow, at: [0, 0.09, 0] })
  m.ball(0.08, { ...snow, at: [0, 0.24, 0] })
  for (const y of [0.22, 0.26, 0.3]) m.ball(0.009, { at: [0, y, 0.078], c: '#1b1820', detail: 1 })
  // a scarf, and stick arms
  m.tube(circle(0.062, 12).map(([x, z]) => [x, 0.31, z]), 0.018, { c: C.red, sides: 6, n: 12, closed: true, flat: true })
  m.tube([[0.03, 0.31, 0.055], [0.05, 0.25, 0.07], [0.055, 0.2, 0.07]], 0.014, { c: C.red, sides: 6, n: 4, flat: true })
  m.twice(() => m.tube([[0.07, 0.26, 0], [0.16, 0.32, 0.01], [0.2, 0.37, 0.0]], 0.006, { c: '#6a4428', sides: 4, n: 3 }))
  m.part('snowman-head', [0, 0.33, 0], {}, () => {
    m.ball(0.06, { ...snow, at: [0, 0.05, 0] })
    m.at([0, 0.05, 0.055], { rx: Math.PI / 2 }, () => m.cyl(0.012, 0.001, 0.06, { c: '#ff8a2a', sides: 6, r: 0, flat: true }))
    m.twice(() => m.ball(0.008, { at: [0.022, 0.07, 0.052], c: '#1b1820', detail: 1 }))
    for (let j = 0; j < 5; j++) m.ball(0.005, { at: [(j - 2) * 0.012, 0.025 - 0.006 * (1 - ((j - 2) / 2) ** 2), 0.056], c: '#1b1820', detail: 0 })
  })
  m.part('snowman-hat', [0, 0.33, 0], {}, () => {
    m.cyl(0.05, 0.05, 0.01, { at: [0, 0.098, 0], c: '#1b1820', sides: 12, r: 0.002, flat: true })
    m.cyl(0.034, 0.036, 0.06, { at: [0, 0.105, 0], c: '#1b1820', sides: 12, r: 0.004, flat: true })
    m.cyl(0.037, 0.037, 0.012, { at: [0, 0.11, 0], c: C.green, sides: 12, r: 0, flat: true })
  })
}

// the frozen pond, with snow heaped round its edge; a penguin skates on it
function pond(m) {
  const { x, z, rx, rz, y } = POND
  m.ball([rx, 0.01, rz], { at: [x, y - 0.008, z], c: (px, py, pz) => mix('#7fa6ec', '#d4e6ff', smooth(0.2, 1, Math.hypot(px / rx, pz / rz))), flat: true, chip: 0.04, detail: 3, gloss: 0.95, glow: 0.18 })
  // scratches from the skates
  for (let k = 0; k < 5; k++) m.box(0.12 + k * 0.03, 0.001, 0.002, { at: [x + Math.sin(k * 2.1) * 0.12, y + 0.0005, z + Math.cos(k * 1.7) * 0.05], ry: k * 0.9, c: '#eef4ff', r: 0 })
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    m.ball([0.035, 0.02 + 0.01 * Math.abs(Math.sin(i * 1.7)), 0.03], { at: [x + Math.cos(a) * (rx + 0.015), y - 0.004, z + Math.sin(a) * (rz + 0.012)], ry: -a, c: C.snow, flat: true, chip: 0.03, detail: 1 })
  }
  m.part('penguin', [x, y, z], {}, () => penguin(m))
}

function penguin(m) {
  const o = { flat: true, detail: 2, chip: 0.04 }
  const dark = '#20243a', white = '#f6f6fb', orange = '#ff9a2e'
  m.ball([0.045, 0.06, 0.042], { ...o, at: [0, 0.072, 0], c: (px, py, pz) => (pz > 0.014 && py < 0.035 ? white : dark) })
  m.ball(0.034, { ...o, at: [0, 0.142, 0.004], c: (px, py, pz) => (pz > 0.012 && py < 0.012 && Math.abs(px) < 0.026 ? white : dark) })
  m.at([0, 0.138, 0.034], { rx: Math.PI / 2 }, () => m.cyl(0.009, 0.001, 0.022, { c: orange, sides: 6, r: 0, flat: true }))
  m.twice(() => {
    m.ball(0.0055, { at: [0.012, 0.15, 0.03], c: '#0e0e16', detail: 1, gloss: 0.9 })
    m.ball([0.012, 0.035, 0.022], { ...o, at: [0.046, 0.08, 0], rz: 0.35, c: dark, detail: 1 })
    m.ball([0.013, 0.006, 0.02], { at: [0.016, 0.012, 0.014], c: orange, detail: 1, flat: true })
    m.box(0.005, 0.006, 0.07, { at: [0.016, 0.0, 0.01], c: '#d7dbe8', r: 0.002, seg: 1, gloss: 0.9 })
  })
  // a red scarf, and a woolly hat with a bobble
  m.tube(circle(0.031, 12).map(([px, pz]) => [px, 0.114, pz + 0.002]), 0.008, { c: C.red, sides: 5, n: 12, closed: true, flat: true })
  m.tube([[0.018, 0.112, -0.02], [0.03, 0.09, -0.04], [0.032, 0.07, -0.045]], 0.007, { c: C.red, sides: 5, n: 4, flat: true })
  m.ball([0.032, 0.022, 0.032], { at: [0, 0.165, 0.002], c: '#2fb3ae', flat: true, detail: 1 })
  m.ball(0.011, { at: [0, 0.19, 0], c: white, flat: true, detail: 1 })
}

// a present under the tree; its lid is a part, so that it can pop off
function present(m, k, paper, ribbon) {
  const [w, h, d] = [[0.12, 0.08, 0.1], [0.1, 0.11, 0.09], [0.09, 0.06, 0.08]][k]
  m.box(w, h, d, { at: [0, 0, 0], c: paper, r: 0.006, seg: 1, gloss: 0.4 })
  m.box(0.016, h + 0.002, d + 0.004, { at: [0, 0, 0], c: ribbon, r: 0.003, seg: 1, gloss: 0.6 })
  m.box(w + 0.004, h + 0.002, 0.016, { at: [0, 0, 0], c: ribbon, r: 0.003, seg: 1, gloss: 0.6 })
  m.part('lid-' + k, [0, h, 0], {}, () => {
    m.box(w + 0.012, 0.024, d + 0.012, { at: [0, -0.008, 0], c: shade(paper, 1.1), r: 0.006, seg: 1, gloss: 0.4 })
    m.box(0.017, 0.026, d + 0.014, { at: [0, -0.008, 0], c: ribbon, r: 0.003, seg: 1, gloss: 0.6 })
    m.box(w + 0.014, 0.026, 0.017, { at: [0, -0.008, 0], c: ribbon, r: 0.003, seg: 1, gloss: 0.6 })
    m.twice(() => m.ball([0.024, 0.012, 0.014], { at: [0.018, 0.024, 0], rz: -0.5, c: ribbon, flat: true, detail: 1, gloss: 0.6 }))
    m.ball(0.009, { at: [0, 0.022, 0], c: ribbon, detail: 1 })
    m.box(w + 0.01, 0.008, d + 0.01, { at: [0, 0.016, 0], c: C.snow, r: 0.004, seg: 1 }) // a little snow on top
  })
}

// a sled in the snow with a robin on it
function sled(m) {
  for (const x of [-0.06, 0.06]) m.tube([[x, 0.004, -0.13], [x, 0.004, 0.1], [x, 0.03, 0.15], [x, 0.065, 0.13]], 0.007, { c: C.red, sides: 6, n: 10, gloss: 0.5 })
  for (const z of [-0.08, 0.0, 0.08]) for (const x of [-0.06, 0.06]) m.box(0.006, 0.04, 0.006, { at: [x, 0.004, z], c: C.red, r: 0 })
  for (let k = 0; k < 4; k++) m.box(0.15, 0.01, 0.045, { at: [0, 0.044, -0.09 + k * 0.055], c: '#e7b27a', vary: 0.05, r: 0.003, seg: 1 })
  m.box(0.16, 0.012, 0.21, { at: [0, 0.054, -0.01], c: C.snow, r: 0.006, seg: 1 })
  m.part('robin', [0.02, 0.066, 0.02], { ry: 0.6, s: 0.06 }, () => robin(m))
}

function robin(m) {
  const o = { flat: true, detail: 2, chip: 0.04 }
  m.ball([0.42, 0.4, 0.5], { ...o, at: [0, 0.42, 0], c: (x, y, z) => (z + y * 0.5 > 0.2 ? '#f2643a' : '#a87652') })
  m.ball(0.3, { ...o, at: [0, 0.86, 0.16], c: (x, y, z) => (z - y * 0.8 > 0.14 ? '#f2643a' : '#a87652') })
  m.twice(() => m.ball(0.045, { at: [0.15, 0.94, 0.39], c: '#22223a', detail: 1, gloss: 0.9 }))
  m.at([0, 0.85, 0.43], { rx: Math.PI / 2 }, () => m.cyl(0.07, 0.005, 0.16, { c: '#ffc14a', sides: 5, r: 0, flat: true }))
  m.box(0.2, 0.06, 0.4, { at: [0, 0.46, -0.6], rx: 0.45, c: '#8c5f40', r: 0.02, seg: 1 })
  m.twice(() => m.box(0.05, 0.12, 0.05, { at: [0.12, -0.04, 0.05], c: '#ffc14a', r: 0 }))
}

// ---------------------------------------------------------------------- the lights

// Strings of bulbs: sagging from lamp to lamp across the front, and from each
// lamp back up to the nearest stall's ridge.
const lampTop = ([x, z]) => [x, 0.95, z + 0.06]
const WIRES = [
  [lampTop(LAMPS[0]), lampTop(LAMPS[1]), 0.12],
  [lampTop(LAMPS[1]), lampTop(LAMPS[2]), 0.13],
  [lampTop(LAMPS[2]), lampTop(LAMPS[3]), 0.12],
  [[-W / 2 + 0.02, 1.3, -0.6], [TREE.x, 1.36, TREE.z + 0.05], 0.12],
  [[TREE.x, 1.36, TREE.z + 0.05], [W / 2 - 0.02, 1.3, -0.6], 0.12],
]
const along = ([a, b, sag]) => (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(Math.PI * t) * sag, lerp(a[2], b[2], t)]

function strings(m) {
  let k = 0
  WIRES.forEach((wire) => {
    const at = along(wire)
    m.tube(Array.from({ length: 11 }, (_, i) => at(i / 10)), 0.004, { c: C.iron, sides: 4, n: 14 })
    const [a, b] = wire
    const count = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.085))
    for (let i = 0; i < count; i++) {
      const [x, y, z] = at((i + 0.5) / count)
      const c = BULBS[k++ % BULBS.length]
      m.cyl(0.006, 0.006, 0.012, { at: [x, y - 0.014, z], c: C.iron, sides: 5, r: 0 })
      m.lathe([[0, -0.05], [0.009, -0.04], [0.014, -0.028], [0.01, -0.016], [0, -0.014]], { at: [x, y, z], c, sides: 6, flat: true, glow: 2.4, group: 2 })
      if (i % 2 === 0) m.light({ at: [x, y - 0.04, z + 0.02], r: 0.018, c: mix(c, '#ffc060', 0.5), power: 0.004, rays: 5, halo: 0.12, group: 2, haloC: mix(c, '#000000', 0.55) })
    }
  })
  // two gold bells on the middle string (parts, so that they swing)
  BELLS.forEach((t, k) => {
    const [x, y, z] = along(WIRES[1])(t)
    m.part('bell-' + k, [x, y - 0.006, z], {}, () => {
      m.tube([[0, 0, 0], [0, -0.03, 0]], 0.003, { c: C.iron, sides: 4, n: 1 })
      m.lathe([[0, -0.03], [0.012, -0.032], [0.022, -0.045], [0.026, -0.07], [0.036, -0.088], [0.04, -0.094], [0, -0.094]], { c: C.gold, sides: 12, flat: true, gloss: 0.9, glow: 0.25 })
      m.ball(0.01, { at: [0, -0.098, 0], c: shade(C.gold, 0.7), detail: 1 })
      m.at([0, -0.035, 0.02], {}, () => {
        m.twice(() => m.facets([[0, 0, 0], [0.04, 0.015, -0.005], [0.03, -0.02, 0.0]], [[0, 1, 2]], { c: C.red }))
        m.ball(0.008, { c: C.red, detail: 1 })
      })
      // holly
      for (const e of [-1, 1]) m.ball([0.016, 0.006, 0.008], { at: [e * 0.014, -0.03, 0.006], rz: e * 0.5, c: C.green, flat: true, detail: 0 })
    })
  })
  // a note hanging in the middle
  const [x, y, z] = along(WIRES[1])(0.5)
  const [w, h] = [0.5, 0.12]
  m.at([x, y - 0.05 - h / 2, z + 0.02], { rz: -0.015 }, () => {
    for (const s of [-1, 1]) m.box(0.004, 0.06, 0.004, { at: [s * w * 0.4, h / 2 - 0.012, 0], c: C.iron, r: 0 })
    m.extrude(rect(w, h, 0.012, 2), 0.012, { at: [0, 0, -0.006], c: C.paper, r: 0.004, seg: 1, back: true })
    m.card(w - 0.02, h - 0.02, 400, (g, a, b) => {
      g.fillStyle = C.paper
      g.fillRect(0, 0, a, b)
      write(g, words.inside, a / 2, b * 0.5, b * 0.6, C.ink, a * 0.92)
    }, { at: [0, 0, 0.0065], c: C.paper, glow: 0.3 })
  })
}

// fir branches along the top, with snow on them, berries and bows
function garland(m) {
  const bows = [-0.375, -0.125, 0.125, 0.375].map((k) => k * W)
  const y = (x) => H - 0.09 + 0.035 * Math.cos((x / W) * Math.PI * 8)
  const greens = ['#1f6e47', '#2f8d5a', '#175a3a']
  const N = 160
  for (let i = 0; i < N; i++) {
    const x = lerp(-W / 2 + 0.02, W / 2 - 0.02, (i + 0.5) / N)
    for (let k = 0; k < 4; k++) {
      const a = m.rand() * Math.PI * 2, out = 0.25 + 0.5 * m.rand()
      const d = unit([(i + k) % 2 ? 0.62 : -0.62, Math.sin(a), Math.cos(a) * 0.7 + 0.2])
      const l = 0.075 + 0.045 * m.rand(), base = 0.019
      const p = [x, y(x) + (m.rand() - 0.5) * 0.026, -0.04 + (m.rand() - 0.5) * 0.02]
      const side = unit([-d[1], d[0], 0]), up = unit([d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]])
      const on = (q) => [0, 1, 2].map((e) => p[e] + (side[e] * Math.cos(q) + up[e] * Math.sin(q)) * base)
      const tip = p.map((v, e) => v + d[e] * l * (0.8 + out * 0.3))
      m.facets([on(0), on(2.1), on(4.2), tip], [[0, 1, 3], [1, 2, 3], [2, 0, 3]], { c: d[1] > 0.5 && m.rand() < 0.6 ? C.snow : greens[(i + k) % 3], vary: 0.08 })
    }
    if (i % 4 === 1) m.ball(0.015, { at: [x, y(x) + (m.rand() - 0.5) * 0.1, 0.025], c: '#f0473c', detail: 1, flat: true, gloss: 0.8 })
    if (i % 3 === 0) m.ball([0.022, 0.01, 0.018], { at: [x, y(x) + 0.026, -0.03], c: C.snow, detail: 1, flat: true })
  }
  for (const x of bows) m.at([x, y(x) - 0.02, 0.045], { s: 1.05 }, () => bow(m))
}
function bow(m) {
  const o = { c: C.red, gloss: 0.4 }
  m.twice(() => {
    m.facets([[0, 0, 0.012], [0.075, 0.042, 0.0], [0.085, 0.0, 0.026], [0.075, -0.036, 0.0]], [[0, 2, 1], [0, 3, 2]], o)
    m.facets([[0, 0, 0.0], [0.016, -0.015, 0.01], [0.062, -0.13, 0.0], [0.04, -0.118, 0.008], [0.022, -0.132, 0.0]], [[0, 4, 3], [0, 3, 1], [1, 3, 2]], { ...o, c: shade(C.red, 0.85) })
  })
  m.ball([0.017, 0.019, 0.014], { at: [0, 0, 0.016], c: C.red, detail: 1, flat: true, gloss: 0.4 })
}

// ------------------------------------------------------------------------ it moves

export function play(built) {
  const { parts, group, material, open } = built
  const { uBulbs } = material.uniforms
  uBulbs.value.set(99, 1) // all on, and twinkling
  const falling = snowfall(group, { w: W, h: H - 0.06, d: D, count: 950 })
  const LIGHT_SNOW = 0.5
  falling.value = LIGHT_SNOW
  let flurry = -99 // when someone asked for it to snow harder
  const real = () => performance.now() / 1000
  let now = real()
  const going = []
  const tween = (seconds, fn) => new Promise((done) => going.push({ from: now, seconds, fn, done }))
  const rand = mulberry(12)
  const srgb = (t) => ((t.colorSpace = THREE.SRGBColorSpace), t)
  const dot = srgb(new THREE.CanvasTexture(softDot()))
  const glowSprite = (color, size, opacity) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    s.scale.setScalar(size)
    return s
  }

  // ---- the stalls
  const huts = stalls.map((s, i) => {
    const [x, z, ry] = PLACES[i]
    const shine = glowSprite(0xffb050, 0.55, 0.22)
    shine.position.set(x + Math.sin(ry) * 0.03, OPEN.y + OPEN.h / 2, z + Math.cos(ry) * 0.03)
    group.add(shine)
    return { s, i, x, z, ry, shutter: parts['shutter-' + i], rest: parts['shutter-' + i].quaternion.clone(), sign: parts['sign-' + i], a: AWNING, v: 0, sw: 0, swv: 0, hover: false, shine, phase: rand() * 6 }
  })
  let inside = null // the stall whose page is open
  function enter(h) {
    if (inside === h) return
    inside = h
    h.v -= 7
    h.swv += 3
    built.look?.([h.x + Math.sin(h.ry) * 0.05, OPEN.y + 0.1, h.z + Math.cos(h.ry) * 0.05], 1.1)
    open?.stall?.(h.s, { onClose: leave })
  }
  function leave() {
    inside = null
    built.look?.(null)
  }

  // ---- the lamps: halos that flicker, lanterns that swing
  const lamps = LAMPS.map((_, k) => {
    const mesh = parts['lamp-' + k]
    const halo = glowSprite(0xffc870, 0.32, 0.5)
    halo.position.set(0, -0.19 + 0.06, 0)
    mesh.add(halo)
    return { mesh, halo, a: 0, v: 0, b: 0, vb: 0, out: -99, phase: rand() * 6 }
  })
  function knock(l) {
    l.v += 2.2 * (rand() < 0.5 ? -1 : 1)
    l.vb += 1.6
    l.out = now
    const p = new THREE.Vector3(0, -0.05, 0)
    l.mesh.localToWorld(p)
    group.worldToLocal(p)
    burst(p, 14, 0xf4f7ff, 0.25, 0.6)
  }

  // ---- the tree: lights that twinkle, a sweep of light up it, a spinning star
  const spots3 = treeLights()
  const treeGeo = new THREE.BufferGeometry()
  treeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spots3.flat(), 3))
  const base = spots3.map((_, i) => new THREE.Color(BULBS[i % BULBS.length]))
  const colors = new Float32Array(spots3.length * 3)
  treeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const treeLit = new THREE.Points(treeGeo, new THREE.PointsMaterial({ map: dot, size: 0.07, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  group.add(treeLit)
  const bulbs = spots3.map(([x, y, z]) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.011, 0), new THREE.MeshBasicMaterial({ toneMapped: false }))
    b.position.set(x, y, z)
    group.add(b)
    return b
  })
  let sweep = -99, spin = 0
  const star3 = parts.star
  function sparkle() {
    sweep = now
    spin += Math.PI * 4
    burst(new THREE.Vector3(TREE.x, 1.43, TREE.z), 30, 0xffe08a, 0.5, 1)
  }

  // ---- bursts: sparkles and puffs of snow
  const MAX = 160
  const burstPos = new Float32Array(MAX * 3), burstCol = new Float32Array(MAX * 3)
  const burstGeo = new THREE.BufferGeometry()
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3))
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3))
  const bursts = new THREE.Points(burstGeo, new THREE.PointsMaterial({ map: dot, size: 0.035, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  bursts.frustumCulled = false
  group.add(bursts)
  const motes = []
  function burst(at, n, color, speed, life) {
    const c = new THREE.Color(color)
    for (let i = 0; i < n; i++) {
      if (motes.length >= MAX) motes.shift()
      const v = new THREE.Vector3(rand() - 0.5, rand() * 0.8 + 0.1, rand() - 0.5).normalize().multiplyScalar(speed * (0.4 + rand()))
      motes.push({ p: at.clone(), v, c, born: now, life: life * (0.6 + rand() * 0.6) })
    }
  }

  // ---- the snowman and the robin
  const head = parts['snowman-head'], headQ = head.quaternion.clone()
  const hat = parts['snowman-hat'], hatQ = hat.quaternion.clone(), hatAt = hat.position.clone()
  let turned = -99, knocked = -99
  const robin = parts.robin, robinAt = robin.position.clone(), robinQ = robin.quaternion.clone()
  let hopped = -99, nextHop = now + 4, flew = -99
  const perch = new THREE.Vector3(TREE.x + 0.13, 0.98, TREE.z + 0.16)

  // ---- snowballs: thrown in from where you are, onto the snow or at the snowman
  const ballGeo = new THREE.IcosahedronGeometry(0.022, 1)
  const ballMat = new THREE.MeshLambertMaterial({ color: 0xf2f5ff, flatShading: true })
  const moon = new THREE.DirectionalLight(0xc8d2ff, 1.6)
  moon.position.set(1, 3, 2)
  group.add(moon, new THREE.AmbientLight(0x8d9bd8, 1.2))
  const flying = []
  const splats = Array.from({ length: 8 }, () => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.035, 7, 4), ballMat)
    mesh.scale.set(1, 0.3, 1)
    mesh.visible = false
    group.add(mesh)
    return { mesh, born: -99 }
  })
  let nextSplat = 0
  function throwBall(to, then) {
    const from = new THREE.Vector3(to.x * 0.5 + (rand() - 0.5) * 0.6, 0.95, 0.45)
    const mesh = new THREE.Mesh(ballGeo, ballMat)
    group.add(mesh)
    flying.push({ mesh, from, to: to.clone(), born: now, time: 0.55, then })
  }
  function snowball() {
    const to = new THREE.Vector3(lerp(-1.8, 1.8, rand()), 0, lerp(-0.45, -0.08, rand()))
    to.y = groundY(to.x, to.z) * (1 - 0.45 * path(to.x, to.z)) + 0.004
    throwBall(to, () => {
      burst(to.clone().setY(to.y + 0.02), 16, 0xf2f5ff, 0.35, 0.6)
      const s = splats[nextSplat++ % splats.length]
      s.mesh.position.copy(to)
      s.mesh.rotation.y = rand() * 6
      s.born = now
    })
  }
  function hitSnowman() {
    throwBall(new THREE.Vector3(SNOWMAN[0], 0.39, SNOWMAN[1] + 0.03), () => {
      burst(new THREE.Vector3(SNOWMAN[0], 0.4, SNOWMAN[1] + 0.05), 18, 0xf2f5ff, 0.35, 0.7)
      knocked = turned = now
    })
  }
  function flyRobin() {
    if (now - flew < 4.4) return
    flew = now
  }

  // ---- the penguin skating figure eights on the pond, and its spin
  const penguin = parts.penguin
  let spun = -99
  const skate = (t) => [POND.x + Math.sin(t * 0.55) * POND.rx * 0.72, POND.z + Math.sin(t * 1.1) * POND.rz * 0.6]

  // ---- presents: the lid pops off, with confetti
  const lids = PRESENTS.map((_, k) => ({ mesh: parts['lid-' + k], at: parts['lid-' + k].position.clone(), q: parts['lid-' + k].quaternion.clone(), popped: -99, side: k % 2 ? 1 : -1 }))
  const CONFETTI = [0xff5b6b, 0xffd65a, 0x6fd08c, 0x76b8ff, 0xff96d6]
  function unwrap(l) {
    if (now - l.popped < 1.6) return
    l.popped = now
    const p = l.at.clone().setY(l.at.y + 0.03)
    for (const c of CONFETTI) burst(p, 7, c, 0.55, 1.1)
  }

  // ---- the bells: they swing, and the lights ripple off and on along the market
  const bells = BELLS.map((_, k) => ({ mesh: parts['bell-' + k], a: 0, v: 0 }))
  let rung = -99
  function ring(b) {
    b.v += 5 * (rand() < 0.5 ? -1 : 1)
    rung = now
    sweep = now
    const p = new THREE.Vector3(0, -0.08, 0)
    b.mesh.localToWorld(p)
    group.worldToLocal(p)
    burst(p, 14, 0xffe08a, 0.3, 0.7)
  }

  // ---- a shooting star, now and then (or when the moon is pressed)
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: srgb(new THREE.CanvasTexture(streakArt())), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  streak.visible = false
  group.add(streak)
  let shot = -99, nextShot = now + 6, shotFrom = [0, 0], shotDir = [1, -0.4]
  function shoot() {
    shot = now
    nextShot = now + 10 + rand() * 10
    shotFrom = [-1.6 + rand() * 1.8, 1.35 + rand() * 0.15]
    const a = -0.35 - rand() * 0.25
    shotDir = [Math.cos(a), Math.sin(a)]
  }

  // ---- a sleigh and two reindeer cross the sky every half a minute or so,
  // galloping, right past the moon, with sparkles falling off behind
  const SW = 0.56
  const sleighArt = [0, 1].map((p) => srgb(new THREE.CanvasTexture(sleighDrawing(p))))
  const sleigh = new THREE.Mesh(new THREE.PlaneGeometry(SW, SW * (160 / 512)), new THREE.MeshBasicMaterial({ map: sleighArt[0], transparent: true, depthWrite: false, toneMapped: false }))
  const sleighLamp = glowSprite(0xffd27a, 0.07, 0.95)
  sleigh.add(sleighLamp)
  sleighLamp.position.set(-SW * 0.02, -0.005, 0.01)
  sleigh.visible = false
  group.add(sleigh)
  const SLEIGH = { long: 12, every: 30 }
  let sleighFrom = now - SLEIGH.long - SLEIGH.every + 7, lastSpark = 0
  function flySleigh() {
    const k = (now - sleighFrom) / SLEIGH.long
    if (k > 1 + SLEIGH.every / SLEIGH.long) (sleighFrom = now), (lastSpark = 0)
    sleigh.visible = k >= 0 && k <= 1
    if (!sleigh.visible) return
    const x = lerp(W / 2 + 0.45, -W / 2 - 0.45, k)
    const bob = Math.sin(now * 3.2)
    const y = MOON[1] - 0.03 + (0.03 * (MOON[0] - x)) / (W / 2) + 0.022 * bob
    sleigh.position.set(x, y, -D + 0.24)
    sleigh.rotation.z = -0.05 - 0.06 * Math.cos(now * 3.2)
    sleigh.material.map = sleighArt[Math.floor(now / 0.13) % 2]
    sleighLamp.material.opacity = 0.75 + 0.2 * Math.sin(now * 13)
    if (now - lastSpark > 0.05) {
      lastSpark = now
      const back = new THREE.Vector3(SW * 0.42, -0.03, 0.02)
      sleigh.localToWorld(back)
      group.worldToLocal(back)
      burst(back, 1, rand() < 0.7 ? 0xffe08a : 0xbfe0ff, 0.05, 1.1)
    }
  }

  // ---- steam off the mug on the bike stall's counter
  const workshop = huts.find((h) => h.s.interiorType === 'workshop')
  const steam = workshop && Array.from({ length: 5 }, (_, k) => {
    const s = glowSprite(0xffffff, 0.03, 0)
    s.material.blending = THREE.NormalBlending
    group.add(s)
    return { s, phase: k / 5 }
  })

  function tick() {
    const t0 = now
    now = real()
    const dt = clamp(now - t0, 0, 0.1)
    for (let i = going.length - 1; i >= 0; i--) {
      const g = going[i]
      const k = Math.min(1, (now - g.from) / g.seconds)
      g.fn(k)
      if (k >= 1) going.splice(i, 1), g.done()
    }

    // stalls: the awning on a spring, the sign swinging, the light inside
    for (const h of huts) {
      const to = h === inside ? AWNING - 0.38 : h.hover ? AWNING - 0.28 : AWNING
      h.v += ((to - h.a) * 90 - h.v * 7) * dt
      h.a += h.v * dt
      h.shutter.quaternion.copy(h.rest)
      h.shutter.rotateX(h.a - AWNING)
      h.swv += (-h.sw * 60 - h.swv * 2.2) * dt
      h.sw += h.swv * dt
      h.sign.rotation.z = h.sw * 0.12
      const want = h === inside ? 0.6 : h.hover ? 0.45 : 0.22
      h.shine.material.opacity += (want * (0.92 + 0.08 * Math.sin(now * 9 + h.phase) * Math.sin(now * 4.1)) - h.shine.material.opacity) * Math.min(1, dt * 8)
    }

    // lamps: a little sway in the wind, a swing when knocked, a flicker
    for (const l of lamps) {
      l.v += (-l.a * 30 - l.v * 1.2) * dt
      l.a += l.v * dt
      l.vb += (-l.b * 26 - l.vb * 1.4) * dt
      l.b += l.vb * dt
      l.mesh.rotation.set(l.b * 0.5, 0, l.a * 0.35 + Math.sin(now * 0.9 + l.phase) * 0.02)
      const since = now - l.out
      const flick = since < 0.9 ? [1, 0.1, 0.8, 0, 0.5, 1, 0.2, 1][Math.floor(since * 9) % 8] : 0.9 + 0.1 * Math.sin(now * 13 + l.phase) * Math.sin(now * 5.3)
      l.halo.material.opacity = 0.5 * flick
    }

    // the tree's lights: each twinkles on its own; a sweep of white goes up it
    const up = (now - sweep) * 1.4
    spots3.forEach(([, y], i) => {
      let k = 0.55 + 0.45 * Math.sin(now * (1.3 + (i % 5) * 0.4) + i * 2.1)
      const near = Math.exp(-(((y - up) / 0.12) ** 2))
      k += near * 1.5
      const c = base[i]
      colors.set([lerp(c.r, 1, near) * k, lerp(c.g, 1, near) * k, lerp(c.b, 1, near) * k], i * 3)
      bulbs[i].material.color.setRGB(lerp(c.r, 1, near) * (0.5 + k * 0.6), lerp(c.g, 1, near) * (0.5 + k * 0.6), lerp(c.b, 1, near) * (0.5 + k * 0.6))
    })
    treeGeo.attributes.color.needsUpdate = true
    spin = Math.max(0, spin - dt * Math.max(1, spin * 2.2))
    star3.rotation.y = spin + Math.sin(now * 0.8) * 0.15
    const s = 1 + 0.06 * Math.sin(now * 2.2)
    star3.scale.setScalar(s)

    // bursts
    let n = 0
    for (let i = motes.length - 1; i >= 0; i--) {
      const p = motes[i]
      const age = now - p.born
      if (age > p.life) {
        motes.splice(i, 1)
        continue
      }
      p.v.y -= dt * 0.6
      p.p.addScaledVector(p.v, dt)
    }
    for (const p of motes) {
      const k = 1 - (now - p.born) / p.life
      burstPos.set([p.p.x, p.p.y, p.p.z], n * 3)
      burstCol.set([p.c.r * k, p.c.g * k, p.c.b * k], n * 3)
      n++
    }
    burstGeo.setDrawRange(0, n)
    burstGeo.attributes.position.needsUpdate = burstGeo.attributes.color.needsUpdate = true

    // the snowman turns his head right round; the robin hops
    const ht = now - turned
    head.quaternion.copy(headQ)
    const turn = ht < 1.6 ? smooth(0, 1.2, ht) * Math.PI * 2 : 0
    head.rotateY(turn)
    const lift = ht < 1.6 ? Math.sin(Math.min(1, ht / 0.5) * Math.PI) * 0.04 : 0
    head.position.y = hatAt.y + lift
    // his hat: knocked off by a snowball, up and round, and back down on his head
    const kt = now - knocked
    hat.position.copy(hatAt)
    hat.quaternion.copy(hatQ)
    if (kt < 1.4) {
      const k = kt / 1.4
      hat.position.y += lift + Math.sin(k * Math.PI) * 0.28
      hat.position.x += Math.sin(k * Math.PI) * 0.06
      hat.rotateZ(Math.sin(k * Math.PI * 2) * 0.6)
      hat.rotateY(k * Math.PI * 4)
    } else {
      hat.position.y += lift
      hat.rotateY(turn)
    }
    // the robin: a hop now and then; pressed, it flies up into the tree and back
    if (now > nextHop) hop()
    const rt = now - hopped
    robin.position.copy(robinAt)
    robin.quaternion.copy(robinQ)
    const ft = now - flew
    if (ft < 4.2) {
      const there = ft < 1.3 ? smooth(0, 1.3, ft) : ft < 2.9 ? 1 : 1 - smooth(2.9, 4.2, ft)
      const going = ft < 1.3 || ft >= 2.9
      robin.position.lerpVectors(robinAt, perch, there)
      robin.position.y += going ? Math.sin(there * Math.PI) * 0.25 + Math.abs(Math.sin(ft * 30)) * 0.012 : 0
      const dir = perch.clone().sub(robinAt).multiplyScalar(ft < 2.9 ? 1 : -1)
      robin.rotation.set(0, Math.atan2(dir.x, dir.z), 0)
      if (!going) robin.rotation.y = Math.sin(now * 3) * 0.6
    } else if (rt < 0.9) {
      robin.position.y += Math.abs(Math.sin(rt * Math.PI * 2.2)) * 0.035 * (1 - rt / 0.9)
      robin.rotateY(Math.sin(rt * 7) * 0.5)
    }

    // snowballs in the air, and the splats they leave
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]
      const k = (now - f.born) / f.time
      if (k >= 1) {
        group.remove(f.mesh)
        flying.splice(i, 1)
        f.then()
        continue
      }
      f.mesh.position.lerpVectors(f.from, f.to, k)
      f.mesh.position.y += Math.sin(k * Math.PI) * 0.25
      f.mesh.rotation.set(k * 9, k * 5, 0)
    }
    for (const sp of splats) {
      const age = now - sp.born
      sp.mesh.visible = age < 7
      if (sp.mesh.visible) sp.mesh.scale.set(1, 0.3, 1).multiplyScalar(age < 0.12 ? age / 0.12 : age > 6 ? 7 - age : 1)
    }

    // the penguin: round and round the pond, leaning into the turns
    const [px, pz] = skate(now)
    const [qx, qz] = skate(now + 0.05)
    penguin.position.set(px, POND.y, pz)
    const pt = now - spun
    const hop2 = pt < 0.8 ? Math.sin((pt / 0.8) * Math.PI) * 0.09 : 0
    penguin.position.y += hop2 + Math.abs(Math.sin(now * 5)) * 0.003
    penguin.rotation.set(0, Math.atan2(qx - px, qz - pz) + (pt < 0.8 ? smooth(0, 0.8, pt) * Math.PI * 4 : 0), Math.sin(now * 0.55 * 2) * 0.12 * Math.cos(now * 0.55))
    // presents
    for (const l of lids) {
      const k = (now - l.popped) / 1.5
      l.mesh.position.copy(l.at)
      l.mesh.quaternion.copy(l.q)
      if (k >= 0 && k < 1) {
        l.mesh.position.y += Math.sin(k * Math.PI) * 0.22
        l.mesh.position.x += Math.sin(k * Math.PI) * 0.05 * l.side
        l.mesh.rotateZ(Math.sin(k * Math.PI) * 0.8 * l.side)
        l.mesh.rotateY(k * Math.PI * 2)
      }
    }
    // bells
    for (const b of bells) {
      b.v += (-b.a * 40 - b.v * 1.6) * dt
      b.a += b.v * dt
      b.mesh.rotation.z = b.a * 0.4
    }
    const rw = now - rung
    uBulbs.value.x = rw < 0 || rw > 1.5 ? 99 : rw < 0.2 ? -99 : lerp(-W / 2 - 0.1, W / 2 + 0.1, (rw - 0.2) / 1.2)
    // how hard it snows
    const fl = now - flurry
    const hard = fl < 7 ? smooth(0, 1, fl) * (1 - smooth(5, 7, fl)) : 0
    falling.value = lerp(LIGHT_SNOW, 1, hard)

    // a shooting star across the sky
    const st = (now - shot) / 0.9
    streak.visible = st >= 0 && st < 1
    if (streak.visible) {
      const len = 0.5
      const [fx, fy] = [shotFrom[0] + shotDir[0] * st * 1.6, shotFrom[1] + shotDir[1] * st * 1.6]
      streak.position.set(fx - (shotDir[0] * len) / 2, fy - (shotDir[1] * len) / 2, -D + 0.07)
      streak.rotation.z = Math.atan2(shotDir[1], shotDir[0])
      streak.scale.set(len, 0.03, 1)
      streak.material.opacity = Math.sin(st * Math.PI)
    } else if (now > nextShot) shoot()

    // steam
    if (steam) {
      const { x, z, ry } = workshop
      const at = new THREE.Vector3(0.09 * 1.35, OPEN.y + 0.05, 0.04 * 1.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z))
      for (const p of steam) {
        const k = (now * 0.35 + p.phase) % 1
        p.s.position.set(at.x + Math.sin(k * 9 + p.phase * 6) * 0.012, at.y + k * 0.12, at.z)
        p.s.scale.setScalar(0.02 + k * 0.04)
        p.s.material.opacity = 0.35 * Math.sin(k * Math.PI)
      }
    }
  }
  function hop() {
    hopped = now
    nextHop = now + 5 + rand() * 6
  }

  // ---- things to press
  const box8 = ([x, y, z], [w, h, d]) => {
    const out = []
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) out.push([x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2])
    return out
  }
  const spots = [
    { label: 'The snow: throw a snowball', corners: box8([0, 0.03, -0.24], [3.9, 0.06, 0.36]), press: snowball },
    { label: 'The sky: make it snow harder', corners: box8([-0.3, 1.2, -D + 0.05], [3.2, 0.5, 0.04]), press: () => (flurry = now - (now - flurry < 6 ? 1 : 0)) },
    ...huts.map((h) => ({
      label: `${h.s.title}: go inside`,
      corners: box8([h.x, 0.43, h.z - 0.22], [0.8, 0.86, 0.5]),
      hover(on) {
        h.hover = on
        if (on) h.swv += 1.5
      },
      press: () => enter(h),
    })),
    { label: 'The Christmas tree', corners: box8([TREE.x, 0.8, TREE.z], [0.46, 1.4, 0.4]), press: sparkle },
    ...lamps.map((l, k) => ({ label: 'A street lamp', corners: box8([LAMPS[k][0], HOOK[1] - 0.12, LAMPS[k][1] + HOOK[2]], [0.13, 0.26, 0.13]), press: () => knock(l) })),
    { label: 'The moon (and a shooting star)', corners: box8([MOON[0], MOON[1], -D + 0.08], [0.3, 0.3, 0.1]), press: shoot },
    { label: 'The snowman: throw a snowball at him', corners: box8([SNOWMAN[0], 0.22, SNOWMAN[1]], [0.26, 0.46, 0.24]), press: hitSnowman },
    { label: 'A robin on a sled', corners: box8([SLED[0], 0.08, SLED[1]], [0.24, 0.16, 0.3]), press: flyRobin },
    {
      label: 'A penguin skating on the pond',
      corners: () => box8([penguin.position.x, POND.y + 0.1, penguin.position.z], [0.14, 0.22, 0.14]),
      press: () => {
        if (now - spun > 0.9) spun = now
        burst(penguin.position.clone().setY(POND.y + 0.02), 10, 0xdfeaff, 0.25, 0.5)
      },
    },
    ...lids.map((l, k) => ({ label: 'A present: open it', corners: box8([PRESENTS[k][0], 0.06, PRESENTS[k][1]], [0.14, 0.13, 0.12]), press: () => unwrap(l) })),
    ...bells.map((b) => ({ label: 'A bell: ring it', corners: () => { const p = new THREE.Vector3(0, -0.06, 0); b.mesh.localToWorld(p); group.worldToLocal(p); return box8([p.x, p.y, p.z], [0.1, 0.12, 0.08]) }, press: () => ring(b) })),
  ]
  // smoke out of the chimneys of the town behind, curling up into the night
  const puffs = CHIMNEYS.flatMap(([x, y, z], c) => Array.from({ length: 4 }, (_, k) => {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#d9d6f2', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))
    group.add(p)
    return { p, x, y, z, phase: (k / 4) + c * 0.37, speed: 0.16 + (c % 3) * 0.03 }
  }))
  const smoke = (t) => {
    for (const s of puffs) {
      const k = (t * s.speed + s.phase) % 1
      s.p.position.set(s.x + k * k * 0.16 + Math.sin(t * 1.3 + s.phase * 9) * 0.006, s.y + k * 0.2, s.z)
      s.p.scale.setScalar(0.06 + k * 0.17)
      s.p.material.opacity = Math.sin(k * Math.PI) * 0.5
    }
  }
  return { tick: (t) => (tick(t), smoke(t), flySleigh()), spots }
}

// ------------------------------------------------------------------- drawn here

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

// a streak of light, bright at its head (on the right)
// A sleigh and two reindeer, flying left, as a dark shape against the sky:
// p = 0 has their legs stretched out, 1 tucked under (the two steps of a gallop).
function sleighDrawing(p) {
  const out = Object.assign(document.createElement('canvas'), { width: 512, height: 160 })
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 160 })
  const g = c.getContext('2d')
  const ink = '#141a46'
  g.fillStyle = g.strokeStyle = ink
  g.lineCap = g.lineJoin = 'round'
  const deer = (x, y, lag) => {
    const q = (p + lag) % 2 ? 1 : 0
    g.beginPath()
    g.ellipse(x, y, 34, 13, -0.08, 0, Math.PI * 2)
    g.fill()
    // neck and head, looking ahead
    g.beginPath()
    g.moveTo(x - 24, y - 8)
    g.lineTo(x - 40, y - 34)
    g.lineTo(x - 30, y - 38)
    g.lineTo(x - 14, y - 6)
    g.fill()
    g.beginPath()
    g.ellipse(x - 44, y - 36, 12, 7, 0.25, 0, Math.PI * 2)
    g.fill()
    g.beginPath()
    g.ellipse(x - 30, y - 42, 5, 3, -0.6, 0, Math.PI * 2) // (an ear)
    g.fill()
    // antlers
    g.lineWidth = 3
    g.beginPath()
    for (const [dx, sp] of [[-38, -1], [-32, 1]]) {
      g.moveTo(x + dx, y - 42)
      g.lineTo(x + dx + sp * 4, y - 62)
      g.moveTo(x + dx + sp * 2, y - 52)
      g.lineTo(x + dx + sp * 10, y - 58)
      g.moveTo(x + dx + sp * 3, y - 58)
      g.lineTo(x + dx - sp * 4, y - 66)
    }
    g.stroke()
    // legs: out front and behind, or tucked under
    g.lineWidth = 5
    g.beginPath()
    const legs = q ? [[-22, -12, 10], [-14, -4, 12], [20, 6, 12], [28, 14, 10]] : [[-24, -50, 14], [-18, -44, 18], [22, 48, 16], [28, 56, 12]]
    for (const [x0, x1, dy] of legs) {
      g.moveTo(x + x0, y + 6)
      g.lineTo(x + x1, y + 6 + dy + (q ? 8 : 4))
    }
    g.stroke()
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(x + 32, y - 4)
    g.lineTo(x + 40, y - 10) // tail
    g.stroke()
  }
  deer(78, 70, 0)
  deer(178, 76, 1)
  // the reins, to the sleigh
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(52, 64)
  g.quadraticCurveTo(170, 96, 292, 88)
  g.moveTo(152, 70)
  g.quadraticCurveTo(220, 92, 292, 92)
  g.stroke()
  // the sleigh: a curled runner, a high back, a sack, and the driver with a hat
  g.lineWidth = 6
  g.beginPath()
  g.moveTo(468, 138)
  g.lineTo(300, 138)
  g.quadraticCurveTo(268, 138, 270, 116)
  g.quadraticCurveTo(272, 102, 286, 108)
  g.stroke()
  g.lineWidth = 4
  for (const sx of [330, 430]) {
    g.beginPath()
    g.moveTo(sx, 138)
    g.lineTo(sx, 122)
    g.stroke()
  }
  g.beginPath()
  g.moveTo(292, 96)
  g.quadraticCurveTo(300, 124, 330, 124)
  g.lineTo(458, 124)
  g.quadraticCurveTo(486, 110, 476, 56)
  g.quadraticCurveTo(452, 66, 440, 92)
  g.lineTo(312, 92)
  g.closePath()
  g.fill()
  g.beginPath()
  g.ellipse(404, 70, 30, 26, 0.2, 0, Math.PI * 2) // the sack
  g.fill()
  g.beginPath()
  g.ellipse(346, 74, 19, 24, 0, 0, Math.PI * 2) // the driver
  g.fill()
  g.beginPath()
  g.arc(342, 42, 12, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.moveTo(330, 38)
  g.lineTo(356, 36)
  g.lineTo(368, 22)
  g.lineTo(374, 26)
  g.fill()
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(334, 70)
  g.lineTo(306, 86) // an arm, holding the reins
  g.stroke()
  // with a glow of moonlight round the edge, so it shows against the sky
  const o = out.getContext('2d')
  o.shadowColor = 'rgba(200, 212, 255, 0.95)'
  o.shadowBlur = 9
  o.drawImage(c, 0, 0)
  o.shadowBlur = 3
  o.drawImage(c, 0, 0)
  return out
}

function streakArt() {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 16 })
  const g = c.getContext('2d')
  const s = g.createLinearGradient(0, 0, 256, 0)
  s.addColorStop(0, 'rgba(200, 210, 255, 0)')
  s.addColorStop(0.85, 'rgba(230, 236, 255, 0.7)')
  s.addColorStop(1, 'rgba(255, 255, 255, 1)')
  g.fillStyle = s
  g.beginPath()
  g.moveTo(0, 8)
  g.lineTo(250, 2)
  g.arc(250, 8, 6, -Math.PI / 2, Math.PI / 2)
  g.closePath()
  g.fill()
  return c
}
