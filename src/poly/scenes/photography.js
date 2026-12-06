// Photography, low-poly: the velvet reel room. Red curtains across the front,
// and behind them two reels with a strip of film between them, a projector, and
// the paper screen it throws a photo on.
import { clamp, lerp, mix, shade, smooth } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { drape, foldAt, write } from '../parts.js'
import { boxes } from '../../data/projects.js'

const { w: W, h: H, d: D } = cell('photography')
export const atlas = 1024

const C = {
  velvet: '#d02a44',
  crease: '#7d1428',
  wall: '#a22540',
  wallDark: '#6d1529',
  gold: '#f5b942',
  goldDark: '#dd9330',
  white: '#fff9ee',
  blue: '#8fa8f8',
  pink: '#ff6fa8',
  lime: '#dff05a',
  film: '#2a2634',
  navy: '#27336e',
}

const FRONT = -0.2 // where the curtains hang
const PLEATS = 10
const FILM = { y: 0.62, z: -1.12, h: 0.42, step: 0.49 }
const REEL = { x: 1.56, r: 0.38 }
const SCREEN = { w: 1.84, h: 1.22, y: 1.6, z: 0.1 - D }
export const tones = ['#c9cdea', '#e6d3a8', '#cdb5b5', '#bbcfbb', '#efe4cc', '#aab3d6', '#d9c4a0', '#c4cbc2']

export function build(m) {
  rim(m, W, H, D)
  room(m)
  screen(m)
  film(m)
  for (const s of [-1, 1]) m.at([s * REEL.x, 0, FILM.z], {}, () => reel(m, s))
  m.at([-1.42, 0, -0.6], { ry: 0.42 }, () => projector(m))
  const [a, b, y, z] = [SCREEN.w * 0.43, SCREEN.h * 0.4, SCREEN.y, SCREEN.z + 0.04]
  m.beam({ from: m.spots.lens.at, to: [[-a, y - b, z], [a, y - b, z], [a, y + b, z], [-a, y + b, z]], c: '#ffeec2', power: 0.75 })
  curtains(m)
  valance(m)
  // lamps you do not see, behind the valance
  m.light({ at: [0, H - 0.1, -0.42], dir: [0, -0.85, -0.5], w: W * 0.9, h: 0.1, c: '#ffc9a8', power: 1.5, rays: 40 })
  tape(m, boxes.find((b) => b.id === 'photography').label, W, { turn: 0.012 })
}

export const around = (m) => niche(m, 'photography')

function room(m) {
  const o = { c: C.wall, dark: C.wallDark, sharp: 0.9, rows: 14 }
  m.at([-W / 2, 0, 0.01 - D], {}, () => drape(m, W, H, { ...o, folds: 13, deep: 0.07 }))
  m.twice(() => m.at([-W / 2, 0, 0], { ry: Math.PI / 2 }, () => drape(m, D, H, { ...o, folds: 6, deep: 0.05 })))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: '#6d1529', grid: 0.16 })
  m.floor(W, D + 0.04, { at: [0, 0, 0.02 - D / 2], c: '#b02c46', grid: 0.11 })
}

// the paper screen, held up by two bits of tape
function screen(m) {
  const { w, h, y, z } = SCREEN
  m.at([0, y, z], {}, () => {
    m.box(w, h, 0.04, { mid: true, c: C.white, r: 0.018, grid: 0.15, glow: 0.12 })
    const [pw, ph] = [w * 0.86, h * 0.8]
    // a photo for each turn of the loop; only one of them shows
    for (let i = 0; i < 3; i++)
      m.part('photo-' + i, [0, 0, 0.024 + i * 0.0004], { cast: !i }, () =>
        m.card(pw, ph, 190, (g, a, b) => {
          const s = g.createRadialGradient(a / 2, b / 2, b * 0.1, a / 2, b / 2, b)
          const c = tones[[3, 0, 1][i]]
          s.addColorStop(0, '#ffffff')
          s.addColorStop(0.45, c)
          s.addColorStop(1, '#6f7a88')
          g.globalAlpha = 0.9
          g.fillStyle = s
          g.fillRect(0, 0, a, b)
          g.globalAlpha = 1
          g.strokeStyle = 'rgba(60, 62, 70, 0.35)'
          g.lineWidth = 2
          g.strokeRect(a * 0.035, b * 0.05, a * 0.93, b * 0.9)
          write(g, ['04', '01', '02'][i], a / 2, b / 2, b * 0.3, '#3b4680')
        }, { c: '#e8f2e0', glow: 0.85, grid: 0.3 }),
      )
    for (const s of [-1, 1]) m.box(0.34, 0.15, 0.008, { mid: true, at: [s * (w / 2 - 0.06), h / 2 - 0.02, 0.026], rz: s * -0.72, c: '#f3e6bd', glow: 0.1, r: 0.003, seg: 1 })
  })
  m.light({ at: [0, y, z + 0.05], dir: [0, 0, 1], w: w * 0.8, h: h * 0.75, c: '#fff3d6', power: 0.62, rays: 56 })
}

function film(m) {
  const { y, z, h, step } = FILM
  m.box(REEL.x * 2, h, 0.014, { mid: true, at: [0, y, z], c: C.film, r: 0.003, seg: 1, grid: 0.2, gloss: 0.5 })
  const n = 25
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) m.box(0.055, 0.042, 0.004, { mid: true, at: [(i - (n - 1) / 2) * 0.1225, y + s * (h / 2 - 0.036), z + 0.0085], c: '#f7d9d6', r: 0.002, seg: 1, hide: 'back' })
  m.part('film', [0, y, z + 0.008], () => {
    for (let i = -2; i <= 2; i++) {
      m.at([i * step, 0, 0], {}, () => {
        m.box(0.42, 0.285, 0.012, { mid: true, at: [0, 0, 0.003], c: '#ffffff', r: 0.004, seg: 1 })
        m.card(0.38, 0.245, 300, (g, a, b) => {
          g.fillStyle = tones[(i + 10) % 8]
          g.fillRect(0, 0, a, b)
          g.strokeStyle = 'rgba(60, 62, 70, 0.3)'
          g.strokeRect(5, 5, a - 10, b - 10)
          write(g, String(i + 3).padStart(2, '0'), a / 2, b / 2, b * 0.4, '#3b4680')
        }, { at: [0, 0, 0.0095], c: tones[(i + 10) % 8] })
        // photo corners
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const [x, yy] = [a * 0.206, b * 0.139]
          const pts = [[x, yy], [x - a * 0.07, yy], [x, yy - b * 0.07]]
          m.cut(a * b > 0 ? pts : pts.reverse(), { at: [0, 0, 0.0115], c: C.navy })
        }
      })
    }
  })
}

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
    ], 0.024, { ...o, r: 0, back: true })
  }
}

function reel(m, side) {
  const { y } = FILM
  const R = REEL.r
  // the stand
  const foot = [[-0.34, 0], [0.34, 0], [0.16, y + 0.06], [-0.16, y + 0.06]]
  m.rim(foot, [[-0.2, 0.1], [0.2, 0.1], [0.085, y - 0.2], [-0.085, y - 0.2]], 0.07, { at: [0, 0, -0.13], c: C.blue, r: 0.014, grid: 0.12, gloss: 0.3, width: 0.1 })
  m.box(0.74, 0.04, 0.3, { at: [0, 0, -0.09], c: shade(C.blue, 0.82), r: 0.016 })
  // the reel, with what film is on it
  m.part(side < 0 ? 'reel-left' : 'reel-right', [0, y, 0], () => {
    const roll = side < 0 ? 0.2 : 0.3
    m.at([0, 0, -0.055], {}, () => flange(m, R, { c: shade(C.white, 0.94), gloss: 0.4 }))
    m.at([0, 0, -0.03], { rx: Math.PI / 2 }, () => {
      m.cyl(roll, roll, 0.066, { c: C.film, sides: 26, r: 0, flat: true, chip: 0.06, gloss: 0.5 })
    })
    m.at([0, 0, 0.036], {}, () => flange(m, R, { c: C.white, gloss: 0.4 }))
    m.at([0, 0, 0.03], { rx: Math.PI / 2 }, () => {
      m.cyl(0.092, 0.085, 0.06, { c: C.pink, sides: 14, r: 0.012, flat: true, gloss: 0.4 })
      m.cyl(0.022, 0.022, 0.07, { c: C.navy, sides: 8, r: 0.004, flat: true })
    })
    if (side > 0) {
      // the crank
      m.at([0, 0, 0.098], { rz: 3.75 }, () => {
        m.box(0.3, 0.052, 0.02, { mid: true, at: [0.13, 0, 0], c: C.white, r: 0.01 })
        m.at([0.265, 0, 0.005], { rx: Math.PI / 2 }, () => m.cyl(0.03, 0.038, 0.075, { c: C.lime, sides: 12, r: 0.012, flat: true, gloss: 0.4 }))
      })
    }
  })
}

function projector(m) {
  for (const [x, z] of [[-0.17, 0.1], [0.17, 0.1], [-0.17, -0.1], [0.17, -0.1]]) m.cyl(0.028, 0.034, 0.06, { at: [x, 0, z], c: C.navy, sides: 8, r: 0.006 })
  m.at([0, 0.05, 0], {}, () => {
    m.box(0.5, 0.34, 0.3, { c: C.blue, r: 0.04, seg: 3, gloss: 0.35, grid: 0.12 })
    m.box(0.506, 0.1, 0.306, { at: [0, 0.03, 0], c: C.white, r: 0.03, seg: 2, gloss: 0.3 })
    // the tray for the slides
    m.box(0.26, 0.08, 0.18, { at: [-0.06, 0.33, 0], c: C.white, r: 0.016 })
    for (let i = 0; i < 6; i++) m.box(0.018, 0.05, 0.15, { at: [-0.155 + i * 0.038, 0.385, 0], c: i % 2 ? C.pink : '#fff3d0', r: 0.004, seg: 1 })
    // vents, and a knob
    for (let i = 0; i < 3; i++) m.box(0.15, 0.016, 0.01, { at: [-0.13, 0.19 + i * 0.038, 0.15], c: C.navy, r: 0.004, seg: 1 })
    m.at([0.1, 0.23, 0.148], { rx: Math.PI / 2 }, () => m.cyl(0.056, 0.048, 0.03, { c: C.white, sides: 14, r: 0.008, flat: true }))
    m.box(0.012, 0.05, 0.008, { mid: true, at: [0.112, 0.242, 0.18], rz: -0.7, c: C.navy, r: 0.003, seg: 1 })
    // the lens, pointing up at the screen
    m.at([0.22, 0.24, 0], { rz: -Math.PI / 2 + 0.36 }, () => {
      m.cyl(0.1, 0.1, 0.1, { c: C.navy, sides: 16, r: 0.01, flat: true, gloss: 0.5 })
      m.cyl(0.082, 0.092, 0.13, { at: [0, 0.08, 0], c: C.white, sides: 16, r: 0.012, flat: true, gloss: 0.4 })
      m.lathe([[0.076, 0.212], [0.05, 0.224], [0, 0.23]], { c: '#fff6cf', sides: 14, glow: 2.6 })
    })
  })
  m.at([-0.1, 0.02, 0.2], {}, () => {
    // its cord
    m.tube([[-0.16, 0.06, -0.05], [-0.3, 0.02, 0.02], [-0.42, 0.012, -0.08], [-0.62, 0.012, -0.06]], 0.011, { c: C.navy, sides: 6, n: 16 })
  })
  m.light({ at: [0.5, 0.44, 0], r: 0.05, c: '#fff0c4', power: 0.05, halo: 0.42, rays: 12 })
  m.spot('lens', [0.46, 0.415, 0])
}

// ------------------------------------------------------------------- in front

function curtains(m) {
  const across = W / 2 + 0.015
  const high = H - 0.02
  for (const s of [-1, 1])
    m.part(s < 0 ? 'curtain-left' : 'curtain-right', [(s * W) / 2, -0.02, FRONT], { cast: false }, () =>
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

// the short one along the top, with a tassel where it is gathered up
function valance(m) {
  const n = 6, sag = 0.2, top = H + 0.01, joint = H - 0.12
  const x = (i) => lerp(-W / 2 + 0.06, W / 2 - 0.06, i / n)
  const z0 = -0.07
  m.box(W, 0.07, 0.05, { at: [0, H - 0.065, z0 - 0.02], c: shade(C.velvet, 0.8), r: 0.01, seg: 1, hide: 'top back' })
  for (let i = 0; i < n; i++) {
    const low = (u) => joint - sag * Math.sin(Math.PI * u) ** 0.85
    m.skin(12, 6, (u, v) => {
      const k = Math.sin(Math.PI * u)
      return [lerp(x(i), x(i + 1), u), lerp(low(u), top, v), z0 + 0.012 + k * (0.05 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) + 0.016 * Math.sin(v * Math.PI * 5))]
    }, { c: (px, y, z) => mix(C.crease, C.velvet, clamp(0.35 + (z - z0) * 14)), flat: true, chip: 0.03, gloss: 0.2 })
    m.tube(Array.from({ length: 9 }, (_, k) => [lerp(x(i), x(i + 1), k / 8), low(k / 8), z0 + 0.03 + 0.022 * Math.sin((Math.PI * k) / 8)]), 0.0175, { c: C.gold, sides: 6, n: 16, gloss: 0.5 })
  }
  for (let i = 0; i <= n; i++)
    m.at([x(i), joint, z0 + 0.045], {}, () => {
      m.ball(0.036, { c: C.gold, flat: true, detail: 1, gloss: 0.5 })
      m.lathe([[0, -0.2], [0.046, -0.2], [0.04, -0.1], [0.02, -0.048], [0.026, -0.036], [0, -0.03]], { c: C.gold, sides: 10, flat: true, chip: 0.08, gloss: 0.4 })
      m.lathe([[0.034, -0.085], [0.037, -0.065], [0.03, -0.055]], { c: C.goldDark, sides: 10, flat: true })
    })
}


// ------------------------------------------------------------------- it moves
// As on the paper shelf: the curtains close, the slide changes behind them, and
// they open again on another photo.
const LOOP = 9.5, SHUT = 1.3, SWAP = 1.5, PART = 2.5, OPENED = 4
const GATHERED = 0.16

export function play({ parts, air }) {
  let photo = -1
  const ease = (t) => smooth(0, 1, t)
  return (t) => {
    const turn = Math.floor((t - SWAP) / LOOP)
    const now = (((turn % 3) + 3) % 3)
    if (now !== photo) for (let i = 0; i < 3; i++) parts['photo-' + i].visible = i === (photo = now)
    const s = t % LOOP
    const k = s < SHUT ? ease(s / SHUT) : s < PART ? 1 : s < OPENED ? 1 - ease((s - PART) / (OPENED - PART)) : 0
    for (const side of ['curtain-left', 'curtain-right']) {
      parts[side].scale.x = lerp(GATHERED, 1, k)
      parts[side].scale.z = lerp(1.35, 1, k) // (deeper folds, drawn back)
    }
    for (const reel of ['reel-left', 'reel-right']) parts[reel].rotation.z = -t * 0.25
    air.material.uniforms.uPower.value = 0.95 + 0.05 * Math.sin(t * 23) * Math.sin(t * 7.1) // an old lamp
  }
}
