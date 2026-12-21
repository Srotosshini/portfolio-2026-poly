// Creative coding, low-poly: a little collector's cabinet. Five podiums rise from
// her first semester to the newest. Each has a booster pack under a square glass
// cover, lit from inside, with some of its cards fanned out behind it.
import * as THREE from 'three'
import { circle, lerp, rect, shade, smooth } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { planks } from '../parts.js'
import { fit, letter } from '../type.js'
import { CARD, PICTURE, cardsOf, chaseOf, pack, slab } from '../cards.js'
import { packs } from '../packs.js'
import { around8, calm, floaters, toy } from '../fun.js'
import { boxes } from '../../data/projects.js'
import { sets as SETS } from '../../data/sets.js'
import { sketches, words } from '../../data/sketches.js'

const { w: W, h: H, d: D } = cell('creative-coding')
export const atlas = 2048

const C = {
  velvet: '#1e5a63', // a jewel-box teal: dark, so every pack and card stands out
  wood: '#d9a066',
  woodDark: '#a8703f',
  ivory: '#fff4e2',
  gold: '#f2c35a',
  glass: '#cfdcff',
  ink: '#1d2a5b',
  paper: '#fffaf0',
}

const sets = [...SETS].sort((a, b) => a.order - b.order) // oldest first: the lowest podium
const n = sets.length
const STEP = 0.725
const podX = (i) => (i - (n - 1) / 2) * STEP
const podTop = (i) => 0.2 + 0.2 * i
const packH = (i) => 0.435 + 0.157 * (i / (n - 1)) ** 1.3
const packW = (i) => packH(i) * 0.66
const POD = { w: 0.62, d: 0.6, z: -0.8 }
const CASE = { w: 0.56, d: 0.52 }
const caseH = (i) => packH(i) + 0.26
const PACK_Z = POD.z + 0.07
const LEAN = -0.1
const PLAQUE = [0.46, 0.1]
const ENGRAVED = { caps: true, track: 0.12, weight: 700 }
const capital = (t) => t[0].toUpperCase() + t.slice(1)
// Cyan, lying on the floor in front of the newer packs, and a card that got away
const CYAN = { x: 0.8, z: -0.22, ry: -0.85, s: 1.25 }
const STRAY = { x: 0.47, z: -0.09, turn: 0.5, s: 0.62 }
const strayCard = (() => {
  const set = [...sets].reverse().find((t) => cardsOf(t).length > 2) ?? sets.at(-1)
  return { set, s: cardsOf(set)[2] ?? null }
})()

export function build(m) {
  frame(m)
  velvet(m)
  planks(m, W, D, '#c08b5c', { n: 12, gloss: 0.35 })
  ceiling(m)
  sets.forEach((set, i) => {
    m.at([podX(i), 0, POD.z], {}, () => podium(m, set, i))
    m.part('pack-' + i, [podX(i), podTop(i) + 0.03, PACK_Z], {}, () => m.at([0, 0, 0], { rx: LEAN }, () => pack(m, set, [packW(i), packH(i)], i)))
    cover(m, i)
  })
  sign(m)
  tent(m)
  m.part('binder', [1.47, 0, -0.27], { rx: -0.2, ry: -0.08 }, () => binder(m))
  m.at([CYAN.x, 0, CYAN.z], { ry: CYAN.ry, s: CYAN.s }, () => cyan(m))
  m.part('stray', [STRAY.x, 0.004, STRAY.z], { ry: STRAY.turn, cast: false }, () => m.at([0, 0, (CARD.h * STRAY.s) / 2], { rx: -Math.PI / 2, s: STRAY.s }, () => slab(m, strayCard.set, strayCard.s)))
  // the room's own light, from the front
  m.light({ at: [0, H - 0.04, -0.08], dir: [0, -0.5, -0.86], w: W - 0.4, h: 0.06, c: '#e3e6ff', power: 1.1, rays: 40 })
  tape(m, boxes.find((b) => b.id === 'creative-coding').label, W, { long: 1.62, turn: 0.016, off: 0.3 })
}

export const around = (m) => niche(m, 'creative-coding')

// a wooden cabinet, with a moulding along the top
function frame(m) {
  rim(m, W, H, D, C.wood)
  const z = 0.02
  m.box(W + 0.34, 0.19, 0.12, { at: [0, H - 0.04, z], c: C.wood, r: 0.03, seg: 3, grid: 0.14, gloss: 0.3 })
  m.box(W + 0.42, 0.05, 0.15, { at: [0, H + 0.15, z + 0.01], c: shade(C.wood, 1.06), r: 0.02, seg: 2, grid: 0.2, gloss: 0.3 })
  m.box(W + 0.22, 0.016, 0.014, { at: [0, H + 0.04, z + 0.062], c: C.gold, r: 0.005, seg: 1, grid: 0.3, gloss: 0.8 })
}

// Tufted velvet: diamonds puffed up between buttons. (Each row of them starts
// half a diamond up from the last, so they fit together with no gaps.)
const clampTo = (v, a, b) => Math.min(b, Math.max(a, v))
function velvet(m) {
  const cells = (w, h, place) => {
    const [nx, ny] = [Math.round(w / 0.3), Math.round(h / 0.36)]
    const [dx, dy] = [w / nx, h / ny]
    for (let j = -1; j < 2 * ny; j++)
      for (let i = 0; i <= nx; i++) {
        const [x, y] = [-w / 2 + i * dx + (j & 1 ? dx / 2 : 0), (j * dy) / 2]
        if (x > w / 2 + 1e-6) continue
        const at = (a, b) => [clampTo(x + a, -w / 2, w / 2), clampTo(y + b, 0, h), 0]
        const ring = [at(0, 0), at(dx / 2, dy / 2), at(0, dy), at(-dx / 2, dy / 2)]
        const mid = [clampTo(x, -w / 2, w / 2), clampTo(y + dy / 2, 0, h), 0.034]
        if (ring.every((p) => p[1] >= h - 1e-6) || ring.every((p) => p[1] <= 1e-6)) continue
        place(() => {
          for (let k = 0; k < 4; k++) {
            const [a, b] = [ring[k], ring[(k + 1) % 4]]
            if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6) m.facets([mid, a, b], [[0, 1, 2]], { c: C.velvet, vary: 0.04 })
          }
          if (x > -w / 2 + 0.01 && x < w / 2 - 0.01 && y > 0.01 && y < h - 0.01) m.ball(0.013, { at: [x, y, 0.006], c: C.gold, detail: 0, flat: true, gloss: 0.8 })
        })
      }
  }
  cells(W, H, (fn) => m.at([0, 0, -D], {}, fn))
  m.twice(() => cells(D, H, (fn) => m.at([-W / 2, 0, -D / 2], { ry: Math.PI / 2 }, fn)))
}

// a wooden ceiling, with a little spotlight over each podium
function ceiling(m) {
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: C.woodDark, grid: 0.2 })
  sets.forEach((_, i) => {
    const [x, z] = [podX(i), -0.36]
    m.at([x, H, z], {}, () => {
      m.cyl(0.05, 0.05, 0.018, { at: [0, -0.018, 0], c: C.gold, sides: 14, r: 0.006, seg: 1, flat: true, gloss: 0.8 })
      m.cyl(0.034, 0.034, 0.004, { at: [0, -0.021, 0], c: '#fff3d4', sides: 14, r: 0, glow: 2.2 })
    })
    m.light({ at: [x, H - 0.03, z], dir: [0, -0.86, -0.5], w: 0.07, h: 0.07, c: '#ffe7bf', power: 0.32 + 0.04 * i, rays: 30, halo: 0.08, haloC: '#7a5a2a' })
  })
}

// ------------------------------------------------------------------------ podiums

// A brass plaque: the semester, engraved, and under it what else there is to
// say (where it was, or that it is lost). Every plaque has its semester at
// the same size.
function plaque(m, set) {
  const [pw, ph] = PLAQUE
  const ink = '#5a3d12'
  m.extrude(rect(pw, ph, 0.016, 2), 0.01, { c: C.gold, r: 0.004, seg: 1, gloss: 0.85 })
  m.card(pw - 0.03, ph - 0.03, 520, (g, a, b) => {
    g.fillStyle = '#f6d27a'
    g.fillRect(0, 0, a, b)
    g.strokeStyle = 'rgba(90, 61, 18, 0.45)'
    g.lineWidth = b * 0.035
    g.strokeRect(b * 0.08, b * 0.08, a - b * 0.16, b * 0.84)
    const size = fit(g, sets.map((s) => s.name), b * 0.46, a * 0.8, ENGRAVED)
    const more = set.sealed ? words.lost : set.place
    if (!more) return letter(g, set.name, a / 2, b * 0.5, size, ink, ENGRAVED)
    letter(g, set.name, a / 2, b * 0.36, size, ink, ENGRAVED)
    letter(g, more, a / 2, b * 0.72, size * 0.64, ink, { ...ENGRAVED, weight: 600, max: a * 0.8 })
  }, { at: [0, 0, 0.0105], c: '#f6d27a', gloss: 0.7 })
}

// which of a set's cards stand in its glass, and where each one is
const fanned = (cards) => [...new Set([cards[0], chaseOf(cards), cards[1]].filter(Boolean))]
function inFan(k, n) {
  const off = k - (n - 1) / 2
  return { at: [off * 0.1 + (n === 1 ? 0.06 : 0), 0.05, -0.17 + (off ? -0.01 : 0.012)], rz: -off * 0.34, rx: -0.06, s: 0.88 }
}

function podium(m, set, i) {
  const top = podTop(i)
  const { w, d } = POD
  // a plinth: a dark foot, an ivory body, a cap that stands out a little
  m.box(w + 0.02, 0.05, d + 0.02, { c: C.woodDark, r: 0.012, seg: 1, hide: 'bottom' })
  m.box(w, top - 0.09, d, { at: [0, 0.05, 0], c: C.ivory, r: 0.012, seg: 1, grid: 0.12, hide: 'bottom top', gloss: 0.25 })
  m.box(w + 0.04, 0.04, d + 0.04, { at: [0, top - 0.04, 0], c: C.ivory, r: 0.014, seg: 2, grid: 0.14, gloss: 0.3 })
  m.box(w + 0.02, 0.012, d + 0.02, { at: [0, top - 0.052, 0], c: C.gold, r: 0.004, seg: 1, gloss: 0.8, hide: 'top bottom' })
  // a brass plaque with the semester on it (the lowest is too low for one: it
  // leans on the podium's foot instead)
  const cards = cardsOf(set)
  if (top > 0.3) m.at([0, (0.05 + top - 0.05) / 2, d / 2 + 0.002], {}, () => plaque(m, set))
  else m.at([0, 0.05, d / 2 + 0.07], { rx: -0.6 }, () => m.at([0, PLAQUE[1] / 2, 0], {}, () => plaque(m, set)))

  m.at([0, top, 0], {}, () => {
    // the groove the glass stands in, and a velvet pad
    m.frame(CASE.w + 0.03, CASE.d + 0.03, 0.022, 0.016, { rx: -Math.PI / 2, c: C.gold, r: 0.005, seg: 1, gloss: 0.8, grid: 0.2 })
    m.box(CASE.w - 0.02, 0.008, CASE.d - 0.02, { c: shade(C.velvet, 0.8), r: 0.003, seg: 1, hide: 'bottom' })
    // what the pack stands on
    m.box(packW(i) * 1.15, 0.024, 0.12, { at: [0, 0.008, PACK_Z - POD.z], c: '#eef1ff', r: 0.008, seg: 1, gloss: 0.8 })
    // some of its cards, fanned out behind it (a lost set: two face down)
    const shown = cards.length ? fanned(cards) : [null, null]
    m.box(0.36, 0.05, 0.08, { at: [0, 0.008, -0.17], c: C.ivory, r: 0.01, seg: 1 })
    shown.forEach((s, k) => {
      const { at, ...turn } = inFan(k, shown.length)
      m.at(at, turn, () => slab(m, set, s))
    })
  })
}

// The glass, and the frame round its top: they come up together.
function cover(m, i) {
  const [w, d, h] = [CASE.w, CASE.d, caseH(i)]
  const at = [podX(i), podTop(i) + 0.014, POD.z]
  m.part('glass-' + i, at, { ghost: 0.1, cast: false }, () => {
    m.box(w, h, d, { c: C.glass, r: 0.004, seg: 1, hide: 'bottom' })
    // its four upright edges catch the light
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(0.007, h - 0.01, 0.007, { at: [x * (w / 2 - 0.0035), 0.005, z * (d / 2 - 0.0035)], c: '#f4f8ff', glow: 2, r: 0 })
    // and a gleam or two, across the front
    for (const [x, k] of [[-0.11, 0.06], [0.0, 0.022]]) m.cut(rect(k, h * 0.74, 0.008, 2), { at: [x, h * 0.5, d / 2 + 0.002], rz: -0.36, c: '#ffffff', glow: 5 })
  })
  m.part('lid-' + i, at, { cast: false }, () => {
    // a thin gold rail round its foot
    m.frame(w + 0.012, d + 0.012, 0.014, 0.016, { rx: -Math.PI / 2, c: C.gold, r: 0.004, seg: 1, gloss: 0.85, grid: 0.2 })
    m.at([0, h, 0], {}, () => {
      m.frame(w + 0.012, d + 0.012, 0.018, 0.018, { rx: -Math.PI / 2, at: [0, -0.006, 0], c: C.gold, r: 0.005, seg: 1, gloss: 0.85, grid: 0.2 })
      // the light inside, along the front of the lid
      m.box(w - 0.08, 0.012, 0.022, { at: [0, -0.012, d / 2 - 0.05], c: '#fff4d8', glow: 2, r: 0.004, seg: 1 })
    })
  })
  m.light({ at: [at[0], at[1] + h - 0.03, POD.z + CASE.d / 2 - 0.05], dir: [0, -0.8, -0.6], w: w - 0.1, h: 0.03, c: '#fff1d6', power: 0.55, rays: 30 })
}

// ------------------------------------------------------------------- around them

// An enamel sign, gold on navy, hung from the ceiling on two chains
function sign(m) {
  const [x, z] = [-1.08, -1.2]
  const [w, h, drop] = [0.92, 0.3, 0.2]
  m.part('sign', [x, H, z], { cast: false }, () => {
    m.twice(() => {
      for (let k = 0; k < 6; k++) m.at([w * 0.38, -0.02 - k * 0.034, 0], { ry: k % 2 ? Math.PI / 2 : 0 }, () => m.tube(circle(0.013, 8).map(([a, b]) => [0, a * 1.4, b]), 0.0042, { c: C.gold, sides: 4, n: 8, closed: true, gloss: 0.8 }))
      m.cyl(0.02, 0.016, 0.014, { at: [w * 0.38, -0.012, 0], c: C.gold, sides: 8, r: 0.003, seg: 1 })
    })
    m.at([0, -drop - h / 2, 0], { rz: -0.02 }, () => {
      m.box(w, h, 0.03, { mid: true, c: C.ink, r: 0.02, seg: 2, gloss: 0.6 })
      m.frame(w - 0.03, h - 0.03, 0.012, 0.006, { at: [0, 0, 0.015], c: C.gold, r: 0.003, seg: 1, gloss: 0.85, round: 0.018, round2: 0.01 })
      m.card(w - 0.08, h - 0.08, 460, (g, a, b) => {
        g.fillStyle = C.ink
        g.fillRect(0, 0, a, b)
        letter(g, `Collect all ${sketches.length}`, a / 2, b * 0.4, b * 0.44, '#f6d27a', { max: a * 0.86, weight: 700 })
        letter(g, 'a new set every semester', a / 2, b * 0.8, b * 0.14, '#c3cbff', { max: a * 0.86, caps: true, track: 0.16, weight: 600 })
      }, { at: [0, 0, 0.0155], c: C.ink })
    })
  })
}

// "pick a pack and rip it open", folded like a little tent on the floor
function tent(m) {
  const [w, h] = [0.46, 0.2]
  m.part('tent', [0.04, 0, -0.2], { ry: -0.08 }, () => {
    for (const s of [1, -1])
      m.at([0, 0, s * 0.036], { rx: s * 0.33 }, () => {
        m.box(w, h, 0.008, { c: s > 0 ? C.paper : shade(C.paper, 0.92), r: 0.003, seg: 1 })
        if (s > 0)
          m.card(w - 0.04, h - 0.05, 420, (g, a, b) => {
            g.fillStyle = C.paper
            g.fillRect(0, 0, a, b)
            const [one, two] = capital(words.pick).split(' and ')
            const size = fit(g, [one, 'and ' + two], b * 0.32, a * 0.84)
            letter(g, one, a / 2, b * 0.33, size, C.ink)
            letter(g, 'and ' + two, a / 2, b * 0.7, size, C.ink)
          }, { at: [0, h / 2 + 0.004, 0.0045], c: C.paper })
      })
  })
}

// her binder, leaning on the last podium
function binder(m) {
  const [w, h, d] = [0.32, 0.4, 0.07]
  m.box(w, h, d, { at: [0, 0, -d / 2], c: '#3e56c9', r: 0.014, seg: 2, gloss: 0.4, grid: 0.12 })
  m.box(0.03, h - 0.01, d + 0.012, { at: [-w / 2 + 0.012, 0.005, -d / 2], c: '#2f43a6', r: 0.012, seg: 1 })
  m.card(w * 0.72, 0.11, 420, (g, a, b) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, a, b)
    letter(g, capital(words.binder), a / 2, b * 0.38, b * 0.34, C.ink, { max: a * 0.84, weight: 700 })
    letter(g, words.collected(0, sketches.length), a / 2, b * 0.74, b * 0.17, '#5560b8', { max: a * 0.84, caps: true, track: 0.1 })
  }, { at: [0.015, h * 0.68, 0.002], c: C.paper })
  m.extrude(rect(0.05, 0.05, 0.01, 2), 0.008, { at: [0.015, h * 0.42, 0.001], rz: 0.785, c: '#ffe04f', r: 0.003, seg: 1 })
}

// --------------------------------------------------------------------------- Cyan
// Calico: a black head with a white muzzle that sweeps up one cheek and a thin
// white stripe up beside the nose, white underneath, orange and black patches
// on top, a ringed tail, and a hot pink collar. Lying down, facing +z, about
// 0.5 long. The head, its eyelids, the tail and the front paw nearest the card
// are parts of their own, so they can move.
const CAT = { white: '#f4f0e8', orange: '#dd8740', black: '#2c2a31', brown: '#7c4a2a', eye: '#b8a64a', pink: '#ff2f9c' }
const HEAD_AT = [0, 0.24, 0.032]
const EYE = [0.047, 0.004, 0.0815]
// (a colour function is handed points from the middle of its own ball)
function patches(x, y, z) {
  const n = Math.sin(x * 21 + 1.1) + Math.sin(z * 17 - 0.7) + 0.8 * Math.sin(y * 27 + x * 11 + z * 6)
  return n > 0.55 ? CAT.orange : n < -0.45 ? CAT.black : n < -0.25 ? CAT.brown : CAT.white
}
// white underneath and on the chest, patches on top
const coat = (x, y, z) => (y < -0.02 || (z > 0.12 && y < 0.07) ? CAT.white : patches(x, y, z))
const face = (x, y, z) => {
  if (y < -0.07) return CAT.white // the throat
  if (z > 0.03 && y < -0.012 + Math.max(0, x) * 0.5 && x > -0.035 && x < 0.1) return CAT.white // muzzle, up one cheek
  if (z > 0.07 && y < 0.07 && x > -0.004 && x < 0.024 - y * 0.2) return CAT.white // the stripe beside the nose
  return CAT.black
}
function cyan(m) {
  const f = { flat: true, chip: 0.035 }
  m.part('cyan', [0, 0, 0], { cast: false }, () => {
    m.ball([0.125, 0.112, 0.19], { ...f, c: coat, at: [0, 0.1, -0.12], detail: 2, warp: (x, y, z) => [x, Math.max(y, -0.098), z] })
    m.twice(() => {
      m.ball([0.062, 0.082, 0.092], { ...f, c: coat, at: [0.088, 0.078, -0.2], detail: 1 })
      m.ball([0.036, 0.026, 0.056], { ...f, c: CAT.white, at: [0.1, 0.026, -0.118], detail: 1 })
    })
    // the front paw on the far side (the near one moves)
    m.ball([0.034, 0.03, 0.072], { ...f, c: CAT.white, at: [0.052, 0.03, 0.06], detail: 1 })
    m.ball([0.092, 0.1, 0.082], { ...f, c: CAT.white, at: [0, 0.115, 0.0], detail: 2 })
    // the collar, with a bell
    m.at([0, 0.172, 0.018], { rx: 0.35 }, () => {
      m.tube([[0.076, 0, 0], [0, 0, 0.07], [-0.076, 0, 0], [0, 0, -0.07]], 0.0125, { closed: true, n: 20, sides: 6, c: CAT.pink, gloss: 0.4 })
      m.ball(0.0185, { at: [0, -0.018, 0.076], c: '#ffc94f', gloss: 0.8, detail: 1 })
    })
  })
  m.part('cyan-paw', [-0.052, 0.05, 0.0], { cast: false }, () => {
    m.ball([0.034, 0.03, 0.072], { ...f, c: CAT.white, at: [0, -0.02, 0.06], detail: 1 })
    for (const x of [-0.011, 0.011]) m.box(0.0045, 0.016, 0.006, { at: [x, -0.028, 0.125], r: 0.002, c: '#e9b9ad' })
  })
  m.part('cyan-tail', [0.02, 0.05, -0.27], { cast: false }, () =>
    m.tube([[0, 0, -0.01], [0.11, -0.016, -0.04], [0.18, -0.018, 0.07], [0.176, -0.016, 0.19]], (t) => lerp(0.03, 0.022, t), { ...f, sides: 7, n: 12, c: (x, y, z) => (Math.sin(Math.atan2(z - 0.06, x - 0.05) * 9) > 0 ? CAT.orange : CAT.black) }),
  )
  m.part('cyan-head', HEAD_AT, { cast: false }, () => {
    m.ball([0.116, 0.098, 0.096], { ...f, chip: 0.03, detail: 2, c: face })
    m.twice((side) => {
      m.at([0.066, 0.06, 0.0], { rz: -0.42, rx: 0.06, ry: 0.2 }, () => {
        m.cyl(0.045, 0, 0.082, { sides: 4, r: 0, flat: true, c: CAT.black, s: [1, 1, 0.62] })
        m.cyl(0.026, 0, 0.056, { sides: 4, r: 0, flat: true, c: '#f6a6a6', s: [1, 1, 0.62], at: [0, 0.008, 0.0125] })
      })
      // round green-gold eyes, with tall pupils and a catchlight
      m.at(EYE, { ry: 0.42 }, () => {
        m.ball([0.019, 0.023, 0.009], { c: CAT.eye, gloss: 0.6, detail: 2 })
        m.ball([0.0085, 0.019, 0.004], { at: [0, 0, 0.007], c: '#15100e', gloss: 0.9, detail: 1 })
        m.ball([0.0058, 0.0066, 0.004], { at: [-0.006, 0.009, 0.0095], c: '#ffffff', glow: 0.15, detail: 1 })
      })
      m.ball([0.026, 0.019, 0.017], { at: [0.0185, -0.032, 0.085], c: CAT.white, detail: 1 })
      m.ball([0.016, 0.0095, 0.005], { at: [0.074, -0.026, 0.0725], ry: 0.75, c: '#ffc2ba', detail: 1 })
      for (const [y, lift] of [[-0.03, 0.03], [-0.04, -0.01]]) m.tube([[0.04, y, 0.092], [0.1, y + lift * 0.7, 0.085], [0.16, y + lift, 0.06]], (t) => lerp(0.0028, 0.0012, t), { c: '#ffffff', sides: 3, n: 4 })
    })
    m.ball([0.0115, 0.0085, 0.008], { at: [0, -0.0185, 0.1005], c: '#f08a8c', detail: 1, gloss: 0.4 })
  })
  // eyelids, to blink with: hidden while the eyes are open
  m.part('cyan-lids', [HEAD_AT[0], HEAD_AT[1] + EYE[1], HEAD_AT[2] + EYE[2]], { cast: false }, () =>
    m.twice(() => m.at([EYE[0], 0, 0.001], { ry: 0.42 }, () => m.ball([0.0215, 0.025, 0.011], { c: CAT.black, detail: 2 }))),
  )
}

// ------------------------------------------------------------------------ it moves
// One after another, from the first semester up: its glass comes up, the pack
// hops and turns right round, and the glass comes down again. Press one and it
// opens (packs.js).
const LOOP = 8.25, FIRST = 0.4, NEXT = 0.9
const LIFT = 0.17

export function play(built) {
  const { parts } = built
  const cases = sets.map((set, i) => ({ set, pack: parts['pack-' + i], glass: parts['glass-' + i], lid: parts['lid-' + i], w: packW(i), h: packH(i), deep: CASE.d, tall: caseH(i) }))
  let t = 0
  const idle = (i) => {
    const s = t - FIRST - i * NEXT
    const k = Math.max(0, Math.min(1, (s - 0.32) / 0.85))
    // (it lands with a little squash)
    const land = s > 1.17 && s < 1.4 ? Math.sin(((s - 1.17) / 0.23) * Math.PI) : 0
    return { up: LIFT * smooth(0, 0.35, s) * (1 - smooth(1.15, 1.5, s)), hop: Math.sin(Math.PI * k) * 0.12, spin: Math.PI * 2 * smooth(0, 1, k), sx: 1 + 0.04 * land, sy: 1 - 0.06 * land }
  }
  const { tick, spots } = packs(built, cases, idle)
  // the clips of those that stand in the glass, on their pictures
  const clips = sets.flatMap((set, i) => {
    const shown = fanned(cardsOf(set))
    return shown.map((s, k) => {
      const clip = built.open?.loop?.(s.video, PICTURE.w, PICTURE.h, 'creative-coding')
      if (!clip) return null
      const { at: [x, y, z], rx, rz, s: size } = inFan(k, shown.length)
      const it = clip.mesh
      it.rotation.set(rx, 0, rz, 'YXZ')
      it.scale.setScalar(size)
      it.position.set(PICTURE.x, CARD.h / 2 + PICTURE.y, 0.0215).multiplyScalar(size).applyEuler(it.rotation)
      it.position.add({ x: podX(i) + x, y: podTop(i) + y, z: POD.z + z })
      built.group.add(it)
      return clip
    }).filter(Boolean)
  })
  // a shine of light sweeps across each case's glass in turn, like a shop window's
  const shine = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'attribute float aI; varying vec2 vUv; varying float vI; void main() { vUv = uv; vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vI;
      void main() {
        float k = fract((uTime - vI * 0.55) / 7.0) * 7.0 / 1.1; // (once every 7 seconds, one case after another)
        float at = mix(-0.6, 1.9, k);
        float d = vUv.x + vUv.y * 0.55 - at;
        float a = exp(-d * d / 0.004) * 0.75 + exp(-pow(d + 0.09, 2.0) / 0.0008) * 0.4;
        a *= step(k, 1.0) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.88) * a, a);
      }`,
  })
  cases.forEach((c, i) => {
    const g = new THREE.PlaneGeometry(CASE.w, caseH(i))
    g.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(4).fill(i), 1))
    const pane = new THREE.Mesh(g, shine)
    pane.position.set(0, caseH(i) / 2, CASE.d / 2 + 0.004)
    pane.renderOrder = 6
    c.glass.add(pane)
  })
  // a soft beam of light from each spot in the ceiling down onto its case,
  // brighter while the pack is pointed at or hopping
  const beams = cases.map((c, i) => {
    const from = new THREE.Vector3(podX(i), H - 0.03, -0.36), to = new THREE.Vector3(podX(i), podTop(i) + 0.02, POD.z + 0.02)
    const L = from.distanceTo(to)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uK: { value: 0 }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying float vF; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
      fragmentShader: `
        uniform float uK; uniform float uTime;
        varying vec2 vUv; varying float vF;
        void main() {
          float along = pow(sin(3.14159 * clamp(vUv.y, 0.0, 1.0)), 0.7) * (0.45 + 0.55 * vUv.y);
          float drift = 0.85 + 0.15 * sin(vUv.x * 25.0 + uTime * 0.7) * sin(vUv.y * 9.0 - uTime * 0.5);
          float a = along * pow(vF, 1.4) * drift * (0.13 + 0.3 * uK);
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.72) * a, 1.0); // (added on: so its strength counts once)
        }`,
    })
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.27, L, 28, 1, true), mat)
    cone.position.copy(from).add(to).multiplyScalar(0.5)
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize())
    cone.renderOrder = 7
    built.group.add(cone)
    return { mat, k: 0, want: 0 }
  })
  sets.forEach((set, i) => {
    const s = spots.find((x) => x.label.startsWith(set.name + ',') || x.label.startsWith(set.name + ':'))
    if (!s) return
    const was = s.hover
    s.hover = (on) => ((beams[i].want = on ? 1 : 0), was?.(on))
  })

  // ---- Cyan: watches each pack as it hops, looks at you when you point at
  // Cyan (with a slow blink), and when pressed, bats the card on the floor away
  const puffs = floaters(built.group)
  const cat = parts.cyan, head = parts['cyan-head'], lids = parts['cyan-lids'], tail = parts['cyan-tail'], paw = parts['cyan-paw']
  const headAt = head.position.clone()
  cat.attach(head), cat.attach(tail), cat.attach(paw), head.attach(lids)
  const rest = (o) => o.quaternion.clone()
  const q = { head: rest(head), tail: rest(tail), paw: rest(paw) }
  const e = new THREE.Euler(0, 0, 0, 'YXZ'), dq = new THREE.Quaternion()
  const turned = (o, rest, x, y, z) => o.quaternion.copy(rest).multiply(dq.setFromEuler(e.set(x, y, z, 'YXZ')))
  const look = { yaw: 0, pitch: 0 }
  const eye = new THREE.Vector3(), aim = new THREE.Vector3()
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  let pointed = false, blinkAt = 2, shutFrom = -9, slowAt = -9, swatAt = -9, wagAt = -9, flung = true
  // the card: where it rests, and how it slides when batted
  const card = parts.stray, home = card.position.clone(), homeQ = rest(card)
  const slide = { x: 0, z: 0, vx: 0, vz: 0, a: 0, w: 0, back: 0 }
  const swat = () => {
    if (now - swatAt < 1.2) return
    swatAt = now
    wagAt = now
    flung = false
  }
  let now = 0
  function moveCat(time, dt) {
    now = time
    const still = calm()
    // what to look at: you, the card once it is moving, or whichever pack is hopping
    let target = null
    const s = t - FIRST, hopping = Math.floor(s / NEXT)
    if (pointed || now - slowAt < 1.4) target = built.group.worldToLocal(built.camera.getWorldPosition(aim))
    else if (now - swatAt < 3.2) target = aim.set(card.position.x, 0.02, card.position.z)
    else if (hopping >= 0 && hopping < n && s - hopping * NEXT < 1.6 && free()) target = aim.set(podX(hopping), podTop(hopping) + packH(hopping) * 0.7, PACK_Z)
    else target = built.group.worldToLocal(built.camera.getWorldPosition(aim))
    eye.copy(headAt)
    const dx = target.x - eye.x, dz = target.z - eye.z
    const yaw = Math.max(-1.35, Math.min(1.35, wrap(Math.atan2(dx, dz) - CYAN.ry)))
    const pitch = Math.max(-0.45, Math.min(0.6, Math.atan2(target.y - eye.y, Math.hypot(dx, dz))))
    const k = 1 - Math.exp(-dt * (still ? 3 : 6))
    look.yaw += (yaw - look.yaw) * k
    look.pitch += (pitch - look.pitch) * k
    turned(head, q.head, -look.pitch, look.yaw, Math.sin(time * 0.7) * 0.05 + (pointed ? 0.12 : 0))
    // breathing
    cat.scale.y = 1 + (still ? 0 : 0.018 * Math.sin(time * 2.1))
    // the tail: a slow sway, quicker after a swat
    const wag = Math.max(0, 1 - (now - wagAt) / 2.5)
    turned(tail, q.tail, 0, Math.sin(time * (1.1 + wag * 5)) * (0.18 + wag * 0.3), 0)
    // blinking: now and then, and slowly (a cat's hello) when you point at Cyan
    if (now > blinkAt) (shutFrom = now), (blinkAt = now + 2.5 + Math.random() * 4)
    const v = now - shutFrom, quick = v < 0.16 ? Math.sin((Math.PI * v) / 0.16) : 0
    const u = now - slowAt
    const slow = u < 0 ? 0 : u < 0.35 ? smooth(0, 0.35, u) : u < 0.75 ? 1 : 1 - smooth(0.75, 1.25, u)
    const lid = Math.max(slow, quick)
    lids.visible = lid > 0.03
    lids.scale.set(1, Math.max(0.03, lid), 1)
    // the paw: up, and a quick swipe out
    const p = now - swatAt
    const up = p < 0.5 ? Math.sin((Math.PI * p) / 0.5) : 0
    turned(paw, q.paw, -1.1 * up, -0.5 * up * smooth(0.1, 0.3, p), 0)
    if (p > 0.2 && !flung) {
      flung = true
      // it goes off away from Cyan, to the left, spinning
      const dir = CYAN.ry - 0.55 + (Math.random() - 0.5) * 0.3, speed = 1.15 + Math.random() * 0.3
      slide.vx = Math.sin(dir) * speed
      slide.vz = Math.cos(dir) * speed
      slide.w = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 3)
      slide.back = 0
      puffs.send('star', [card.position.x, 0.06, card.position.z], 4, { size: 0.04, up: 0.3, wide: 0.15 })
    }
  }
  function moveCard(dt) {
    slide.x += slide.vx * dt
    slide.z += slide.vz * dt
    slide.a += slide.w * dt
    const drag = Math.exp(-dt * 3.4)
    slide.vx *= drag
    slide.vz *= drag
    slide.w *= Math.exp(-dt * 3)
    // it stays on the floor, in front of the podiums
    const [x0, x1] = [-W / 2 + 0.2 - home.x, W / 2 - 0.25 - home.x], [z0, z1] = [-0.42 - home.z, -0.05 - home.z]
    if (slide.x < x0 || slide.x > x1) (slide.x = Math.max(x0, Math.min(x1, slide.x))), (slide.vx *= -0.4)
    if (slide.z < z0 || slide.z > z1) (slide.z = Math.max(z0, Math.min(z1, slide.z))), (slide.vz *= -0.4)
    // and once it has stopped, Cyan hooks it back
    const moving = Math.hypot(slide.vx, slide.vz) > 0.03
    if (!moving && now - swatAt > 2.2 && (Math.abs(slide.x) > 0.002 || Math.abs(slide.z) > 0.002)) {
      slide.back = Math.min(1, slide.back + dt * 0.9)
      const k = 1 - Math.exp(-dt * 2.4)
      slide.x -= slide.x * k
      slide.z -= slide.z * k
      slide.a -= slide.a * k
    }
    card.position.set(home.x + slide.x, home.y, home.z + slide.z)
    card.quaternion.copy(homeQ).multiply(dq.setFromEuler(e.set(0, slide.a, 0, 'YXZ')))
  }

  // the sign on its chains, the folded card and the binder: each can be poked
  const free = spots[0].visible // (not while a pack is open)
  const sign = toy(parts.sign, { stiff: 34, damp: 0.9 }), tent = toy(parts.tent, { stiff: 150, damp: 5 }), binder = toy(parts.binder, { stiff: 150, damp: 6 })
  let then = 0
  return {
    tick(time) {
      t = time % LOOP
      const dt = then ? Math.min(0.1, Math.max(0, time - then)) : 0
      then = time
      tick(time)
      shine.uniforms.uTime.value = time
      beams.forEach((b, i) => {
        const hop = idle(i).up / LIFT
        b.k += (Math.max(b.want, hop * 0.5) - b.k) * (1 - Math.exp(-dt * 5))
        b.mat.uniforms.uK.value = b.k
        b.mat.uniforms.uTime.value = time
      })
      moveCat(time, dt)
      moveCard(dt)
      puffs.tick(dt)
      for (const c of clips) c.live()
      sign.lean(Math.sin(time * 0.9) * 0.012)
      for (const it of [sign, tent, binder]) it.tick(dt)
    },
    spots: [
      ...spots,
      { label: 'the sign: give it a swing', corners: around8([-1.08, H - 0.35, -1.2], [0.94, 0.32, 0.06]), visible: free, hover: (on) => on && sign.push(0.25, 0, 0.2), press: () => sign.push(1.6, 0, 1.5) },
      { label: 'a little card: boop', corners: around8([0.04, 0.1, -0.2], [0.48, 0.22, 0.12]), visible: free, press: () => (tent.hop(1.5), tent.spin(1, 0.75)) },
      {
        label: 'Cyan: play with the card',
        corners: around8([CYAN.x - 0.03, 0.2, CYAN.z + 0.02], [0.5, 0.42, 0.5]),
        visible: free,
        hover: (on) => {
          pointed = on
          if (on && now - slowAt > 2) slowAt = now + 0.35
        },
        press: () => (swat(), puffs.send('heart', [CYAN.x, 0.5, CYAN.z + 0.05], 2, { size: 0.05, up: 0.3, wide: 0.12 })),
      },
      { label: 'my binder: give it a nudge', corners: around8([1.47, 0.2, -0.3], [0.34, 0.42, 0.1]), visible: free, hover: (on) => on && binder.push(0, 0, 0.4), press: () => (binder.hop(1.5), binder.push(0, 0, 1.8)) },
    ],
  }
}
