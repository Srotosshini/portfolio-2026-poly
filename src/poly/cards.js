// The booster packs and the cards in them, low-poly: one pack per semester (see
// data/sets.js), puffed up and pinched at both ends, with what is printed on it
// standing out a little. Used by the display case and, later, by the counter.
import { lerp, mix, rect, rgb, shade, smooth, star } from './kit.js'
import { fit, letter } from './type.js'
import { sketches, words } from '../data/sketches.js'
import { sets } from '../data/sets.js'

const C = { ink: '#1d2a5b', paper: '#fffaf0', tape: '#ecdfb4', yellow: '#ffe04f', red: '#e0453c' }
const BACK = '#7f8de8' // the back of a card: her periwinkle, so it shows up on a dark wall
const BOLD = { weight: 700 }
const SMALL_CAPS = { caps: true, track: 0.1, weight: 700 }
export const cardsOf = (set) => sketches.filter((s) => s.set === set.id)
// ------------------------------------------------------------------------ the packs

const rainbow = ['#ff9ecb', '#ffc59b', '#fff3a3', '#a9f0cc', '#9fd8ff', '#c3b2ff', '#ff9ecb'].map(rgb)
export const holo = (t) => {
  const f = (((t % 1) + 1) % 1) * 6, i = Math.floor(f)
  return mix(rainbow[i], rainbow[i + 1], f - i)
}
// what each wrapper is printed on
const printed = {
  vintage: () => '#aeaaa0',
  matte: (set) => mix(set.color, '#ffb27c', 0.45),
  glossy: (set) => (x, y) => mix(mix(set.color, '#3fd09a', 0.2), '#a8f5d4', 0.5 * smooth(0.1, 0.42, y * 0.8 - x)),
  foil: (set) => (x, y) => mix(mix(set.color, '#7f8cff', 0.4), '#e4e8ff', 0.26 + 0.24 * Math.sin((x + y * 0.8) * 17 + 0.6)),
  holo: () => (x, y) => holo(0.1 + x * 0.9 + y * 1.25),
}
const shine = { vintage: 0.15, matte: 0.15, glossy: 0.7, foil: 0.8, holo: 0.8 }

// A booster pack: puffed up, and pinched flat at both ends. Stands on y = 0.
export function pack(m, set, [w, h], i = 0) {
  const c = printed[set.wrapper](set)
  const o = { c, gloss: shine[set.wrapper], flat: true, chip: 0.05, loose: true }
  const end = 0.07 * h, fat = 0.17 * w
  const r = 0.011 // it is a little crumpled
  const wave = (u, v) => r * Math.sin(u * 9.1 + v * 13.7 + i) * Math.sin(u * 5.3 - v * 17.1)
  for (const s of [1, -1])
    m.skin(6, 8, (u, v) => {
      const a = 2 * u - 1, b = 2 * v - 1
      const puff = Math.sqrt(Math.max(0, 1 - a * a)) ** 0.9 * (1 - b ** 4) ** 0.7
      return [s * a * (w / 2) * (1 - 0.03 * (1 - b * b)), lerp(end, h - end, v), s * (0.006 + fat * puff + wave(u, v) * puff)]
    }, o)
  // the pinched ends: ridges, and a zigzag edge
  const teeth = 9
  for (const [y, up] of [[0, -1], [h - end, 1]]) {
    const top = up > 0 ? end : 0, base = end - top
    const line = []
    for (let k = 0; k <= teeth * 2; k++) line.push([lerp(-w / 2, w / 2, k / (teeth * 2)), top + up * (k % 2 ? 0 : -0.014)])
    const pts = up > 0 ? [[-w / 2, base], [w / 2, base], ...line.reverse()] : [[w / 2, base], [-w / 2, base], ...line]
    m.extrude(pts, 0.012, { at: [0, y, -0.006], c: typeof c === 'function' ? c : shade(c, 0.94), gloss: o.gloss, r: 0.002, seg: 1, back: true })
    for (let k = 0; k < 11; k++) m.box(w / 24, end * 0.62, 0.008, { at: [lerp(-w / 2, w / 2, (k + 0.5) / 11), y + end * 0.2, 0.007], c: typeof c === 'function' ? mix(set.color, '#ffffff', set.wrapper === 'holo' ? 0.75 : 0.35) : mix(c, '#ffffff', 0.25), r: 0.003, seg: 1, hide: 'back', gloss: o.gloss })
  }
  // the line to rip it along
  for (let k = 0; k < 12; k++) m.cut([[-0.006, 0], [0.006, 0], [0, 0.009]], { at: [lerp(-w / 2, w / 2, (k + 0.5) / 12), h * 0.858, 0.008 + fat * Math.sqrt(1 - (2 * ((k + 0.5) / 12) - 1) ** 2) * 0.72], c: '#ffffff' })

  // what is on it stands out a little from its belly
  const belly = fat + 0.004
  const up = set.title ? -0.035 * h : 0
  m.at([0, h * 0.585 + up, belly - 0.006], {}, () => {
    const R = w * 0.255
    m.at([0, 0, 0], { rx: Math.PI / 2 }, () => m.cyl(R, R, 0.014, { c: set.wrapper === 'foil' ? (x, y, z) => holo(0.2 + (x - z) * 2.2) : C.paper, sides: 22, r: 0.005, seg: 1, gloss: 0.3 }))
    m.at([0, 0, 0.014], { s: R * 0.84 }, () => emblem[set.era](m))
  })
  const label = [w * 0.76, h * 0.128]
  m.at([0, h * 0.3 + up * 0.6, belly], { rz: 0.03 }, () => sticker(m, ...label, (g, a, b) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, a, b)
    letter(g, set.name, a / 2, b * 0.5, fit(g, sets.map((t) => t.name), b * 0.56, a * 0.84, BOLD), C.ink, BOLD)
  }))
  const count = cardsOf(set).length
  if (count)
    m.at([w * 0.3, h * 0.145, fat * 0.86 + 0.014], {}, () => round(m, w * 0.12, C.yellow, [String(count), count === 1 ? words.card : words.cards], C.ink))
  if (set.title) {
    // the first one says so
    m.at([0, h * 0.785, belly * 0.8], {}, () => sticker(m, w * 0.8, h * 0.1, (g, a, b) => {
      g.fillStyle = '#fbf0d4'
      g.fillRect(0, 0, a, b)
      letter(g, set.title, a / 2, b * 0.5, b * 0.5, C.ink, { ...SMALL_CAPS, track: 0.14, max: a * 0.84 })
    }))
    m.at([w * 0.36, h * 0.575, belly + 0.022], { rz: -0.2 }, () => round(m, w * 0.21, C.red, set.sticker.replace(' — ', ' ').split(' '), '#fffaf0', 0.012))
  } else if (set.sticker) m.at([w * 0.36, h * 0.74, belly + 0.022], { rz: 0.2 }, () => round(m, w * 0.27, C.yellow, set.sticker.split(' '), C.ink, 0.012, true))
  // on its back: small print, and a barcode
  m.at([0, h * 0.47, -(fat + 0.016)], { ry: Math.PI }, () => sticker(m, w * 0.68, h * 0.46, (g, a, b) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, a, b)
    letter(g, set.name, a / 2, b * 0.13, b * 0.075, C.ink, { ...SMALL_CAPS, max: a * 0.8 })
    g.fillStyle = '#b9bfd8'
    for (let k = 0; k < 6; k++) g.fillRect(a * 0.12, b * (0.27 + k * 0.065), a * (k % 3 === 2 ? 0.5 : 0.76), b * 0.022)
    g.fillStyle = C.ink
    for (let x = 0.2, k = 0; x < 0.8; k++) {
      const wide = [0.012, 0.024, 0.008, 0.016][(k * 7) % 4]
      g.fillRect(a * x, b * 0.72, a * wide, b * 0.18)
      x += wide + [0.01, 0.018, 0.012][(k * 5) % 3]
    }
  }))
  if (set.sealed) {
    const [a, b] = [w * 1.34, w * 0.2]
    m.at([0, h * 0.46, belly + 0.026], { rz: -0.34 }, () => sticker(m, a, b, (g, p, q) => {
      g.fillStyle = C.tape
      g.fillRect(0, 0, p, q)
      letter(g, set.sealed, p / 2, q * 0.5, q * 0.44, C.ink, { ...SMALL_CAPS, max: p * 0.86 })
    }, C.tape))
  }
}

// a card in its clear plastic slab, standing on y = 0 (`s` null: face down)
export function slab(m, set, s) {
  const uv = m.drawing(CARD.w - 0.012, CARD.h - 0.012, 430, (g, a, b) => (s ? face(g, a, b, set, s) : back(g, a, b)), s ? '#e9eefb' : BACK)
  m.extrude(rect(CARD.w, CARD.h, 0.018, 3), 0.018, { at: [0, CARD.h / 2, 0], c: '#ffffff', bounce: s ? '#cfd6ea' : BACK, uv, r: 0.006, seg: 1, gloss: 0.5, back: true })
}

function sticker(m, w, h, draw, c = C.paper) {
  m.extrude(rect(w, h, 0.006, 2), 0.008, { c: '#ffffff', bounce: c, uv: m.drawing(w, h, 700, draw, c), r: 0.003, seg: 1 })
}

// a round one; `lines` go on it one under the other
function round(m, R, c, lines, ink, thick = 0.01, burst = false) {
  const draw = (g, a) => {
    const number = /^d+$/.test(lines[0])
    const sizes = lines.map((_, k) => (number ? (k ? a * 0.2 : a * 0.42) : (a * 0.5) / lines.length))
    let y = a / 2 - sizes.reduce((s, v) => s + v * 0.6, 0)
    lines.forEach((t, k) => {
      y += sizes[k] * 0.6
      letter(g, t, a / 2, y, sizes[k], ink, { ...BOLD, max: a * (k === 0 || k === lines.length - 1 ? 0.6 : 0.74) })
      y += sizes[k] * 0.6
    })
  }
  const uv = m.drawing(R * 2, R * 2, 620, draw, c)
  const edge = burst ? star(14, R, 0.84, 0) : star(20, R, 0.985, 0)
  m.extrude(edge, thick, { c: '#ffffff', bounce: c, uv, r: 0.003, seg: 1 })
}

// The little picture on a pack, 1 in radius.
const emblem = {
  stamp(m) {
    m.frame(1.9, 1.9, 0.09, 0.06, { c: C.ink, round: 0.94, round2: 0.85, r: 0.02, seg: 1 })
    m.frame(1.46, 1.46, 0.06, 0.05, { c: C.ink, round: 0.72, round2: 0.66, r: 0.02, seg: 1 })
    m.card(1.06, 0.56, 90, (g, a, b) => letter(g, '1st', a / 2, b / 2, b * 0.8, C.ink, { ...BOLD, max: a * 0.92 }), { at: [0, 0, 0.012], c: C.paper })
    for (const y of [-0.46, 0.46]) m.extrude(star(5, 0.16, 0.45, 0), 0.05, { at: [0, y, 0], c: C.ink, r: 0.02, seg: 1 })
  },
  dune(m) {
    m.extrude(star(16, 0.27, 0.96, 0), 0.07, { at: [0.44, 0.42, 0], c: '#ffd23f', r: 0.03, seg: 1 })
    m.extrude([[-0.86, -0.42], [-0.62, -0.7], [0.62, -0.7], [0.86, -0.42], [0.45, -0.26], [0.1, -0.38], [-0.34, -0.16]], 0.1, { c: '#f7c97e', r: 0.03, seg: 1 })
    m.tube([[-0.22, -0.28, 0.1], [-0.18, 0.1, 0.12], [-0.08, 0.4, 0.14]], (t) => lerp(0.075, 0.05, t), { c: '#a5683f', sides: 6, flat: true, n: 7, chip: 0.06 })
    for (const [a, l] of [[0.3, 0.52], [1.1, 0.5], [2.1, 0.5], [2.95, 0.5], [-0.35, 0.44], [3.6, 0.4]])
      m.at([-0.08, 0.42, 0.14], { rz: a }, () => m.facets([[0, 0, 0.02], [l * 0.45, 0.1, 0.0], [l, -0.06, -0.03], [l * 0.45, -0.07, 0.0], [l * 0.45, 0.02, 0.07]], [[0, 4, 1], [4, 2, 1], [0, 3, 4], [4, 3, 2]], { c: a > 2 ? '#2f9a62' : '#42b273' }))
  },
  moon(m) {
    const outer = [], inner = []
    for (let a = 50; a <= 310; a += 20) outer.push([-0.08 + 0.74 * Math.cos((a * Math.PI) / 180), 0.74 * Math.sin((a * Math.PI) / 180)])
    for (let a = 300; a >= 60; a -= 20) inner.push([0.2 + 0.56 * Math.cos((a * Math.PI) / 180), 0.06 + 0.56 * Math.sin((a * Math.PI) / 180)])
    m.extrude([...outer, ...inner], 0.14, { c: '#ffd23f', r: 0.06, seg: 2, gloss: 0.4 })
    for (const [x, y, r] of [[0.48, 0.5, 0.2], [0.58, -0.16, 0.14], [0.22, 0.06, 0.1]]) m.extrude(star(5, r, 0.46, 0), 0.08, { at: [x, y, 0], c: C.ink, r: 0.03, seg: 1 })
  },
  leaf(m) {
    const top = [0.22, 0.84], foot = [-0.16, -0.86]
    const left = [[-0.46, -0.36], [-0.56, 0.06], [-0.3, 0.5]], right = [[0.36, -0.46], [0.56, 0.02], [0.5, 0.48]]
    const spine = [[-0.1, -0.4, 0.16], [0.0, 0.02, 0.2], [0.12, 0.46, 0.15]]
    const pts = [[...foot, 0.02], ...spine, [...top, 0.02], ...left.map((p) => [...p, 0.02]), ...right.map((p) => [...p, 0.02])]
    const faces = (a) => [[0, 1, a], [1, 2, a + 1], [1, a + 1, a], [2, 3, a + 2], [2, a + 2, a + 1], [3, 4, a + 2]]
    m.facets(pts, faces(5), { c: '#57c98a' })
    m.facets(pts, faces(8).map((f) => [...f].reverse()), { c: '#2fa56c' })
    m.tube([[-0.2, -0.95, 0.04], [-0.1, -0.4, 0.18], [0, 0.02, 0.22], [0.12, 0.46, 0.17]], 0.035, { c: '#1f7d52', sides: 5, n: 8 })
  },
  skyline(m) {
    const t = (x, w, h, c, d = 0.12) => m.box(w, h, d, { at: [x, -0.62, d / 2], c, r: 0.02, seg: 1, hide: 'back' })
    t(-0.66, 0.2, 0.56, '#8f9bf0')
    t(-0.4, 0.22, 0.86, '#6f7de0')
    t(0.66, 0.2, 0.92, '#8f9bf0')
    m.facets([[0.26, -0.62, 0.02], [0.36, -0.62, 0.16], [0.5, -0.62, 0.02], [0.37, 0.5, 0.06]], [[0, 1, 3], [1, 2, 3]], { c: '#5a68d0' })
    // the Pearl Tower
    for (const s of [-1, 1]) m.tube([[s * 0.13, -0.62, 0.08], [s * 0.03, -0.14, 0.1]], 0.03, { c: '#5a68d0', sides: 5, n: 2 })
    m.tube([[0, -0.1, 0.1], [0, 0.84, 0.1]], (q) => lerp(0.045, 0.016, q), { c: '#5a68d0', sides: 5, n: 4 })
    m.ball(0.17, { at: [0, -0.08, 0.1], c: '#ff5fa2', flat: true, detail: 1 })
    m.ball(0.11, { at: [0, 0.36, 0.1], c: '#ff5fa2', flat: true, detail: 1 })
    m.box(1.7, 0.05, 0.1, { at: [0, -0.67, 0.05], c: C.ink, r: 0.02, seg: 1, hide: 'back' })
  },
}

// ------------------------------------------------------------------------ the cards

export const CARD = { w: 0.27, h: 0.376 }
// where its picture is on it: across and down its middle, and how big
export const PICTURE = { x: 0, y: CARD.h * -0.03, w: CARD.w * 0.64, h: CARD.h * 0.4 }
export const chaseOf = (list) => list.find((s) => s.chase) ?? list.at(-1)

// a few from each pack, in their plastic, fanned out behind it

export function face(g, a, b, set, s) {
  g.fillStyle = '#e6ecf8'
  g.fillRect(0, 0, a, b)
  g.fillStyle = C.paper
  g.fillRect(a * 0.08, b * 0.04, a * 0.84, b * 0.16)
  g.fillStyle = C.red
  g.fillRect(a * 0.08, b * 0.04, a * 0.05, b * 0.16)
  const name = s.title.split(' ')
  const half = s.title.length > 16 ? Math.ceil(name.length / 2) : name.length
  const lines = [name.slice(0, half).join(' '), name.slice(half).join(' ')].filter(Boolean)
  lines.forEach((t, k) => letter(g, t, a * 0.53, b * (0.12 + (k - (lines.length - 1) / 2) * 0.066), b * (lines.length > 1 ? 0.064 : 0.08), C.ink, { ...BOLD, max: a * 0.72 }))
  // the card
  const hex = (c) => `rgb(${rgb(c).map((v) => Math.round(255 * Math.sqrt(v))).join(' ')})`
  if (set.finish === 'holo') {
    const s2 = g.createLinearGradient(0, b * 0.2, a, b)
    ;['#ff9ecb', '#fff3a3', '#a9f0cc', '#9fd8ff', '#c3b2ff'].forEach((c, k) => s2.addColorStop(k / 4, c))
    g.fillStyle = s2
  } else g.fillStyle = set.color
  g.fillRect(a * 0.1, b * 0.235, a * 0.8, b * 0.73)
  g.fillStyle = '#fdf8ec'
  g.fillRect(a * 0.145, b * 0.265, a * 0.71, b * 0.67)
  g.save()
  g.beginPath()
  g.rect(a * 0.18, b * 0.33, a * 0.64, b * 0.4)
  g.clip()
  g.translate(a * 0.5, b * 0.53)
  g.fillStyle = '#1b1d3a'
  g.fillRect(-a, -b, a * 2, b * 2)
  picture(g, sketches.indexOf(s), a * 0.32, hex(mix(set.color, '#ffffff', 0.35)))
  g.restore()
  g.fillStyle = '#c9c3d6'
  for (const [y, l] of [[0.775, 0.56], [0.82, 0.6], [0.865, 0.4]]) g.fillRect(a * 0.2, b * y, a * l, b * 0.016)
}

// a stand-in for the picture on a card, until there is one: a drawing by numbers
function picture(g, k, r, c) {
  g.strokeStyle = g.fillStyle = c
  g.lineWidth = r * 0.07
  const kind = k % 6
  for (let i = 0; i < 12; i++) {
    g.beginPath()
    if (kind === 0) g.arc(Math.sin(i * 0.9) * r * 0.2, 0, (i + 1) * r * 0.12, 0, 7), g.stroke()
    else if (kind === 1) for (let x = -5; x <= 5; x++) g.moveTo(x * r * 0.2, (i - 6) * r * 0.2), g.arc(x * r * 0.2, (i - 6) * r * 0.2, r * 0.085 * (1 + Math.sin(x * 0.8 + i * 0.7)) * 0.5, 0, 7)
    else if (kind === 2) for (let x = -10; x <= 10; x++) g[x > -10 ? 'lineTo' : 'moveTo'](x * r * 0.11, (i - 5.5) * r * 0.19 + Math.sin(x * 0.6 + i * 0.5) * r * 0.1)
    else if (kind === 3) g.rect(Math.cos(i * 2.4) * Math.sqrt(i) * r * 0.27 - r * 0.07, Math.sin(i * 2.4) * Math.sqrt(i) * r * 0.2 - r * 0.07, r * 0.15, r * 0.15)
    else if (kind === 4) g.moveTo(0, 0), g.lineTo(Math.cos((i * Math.PI) / 6) * r * 1.4, Math.sin((i * Math.PI) / 6) * r * 1.4)
    else for (let q = 0; q < 12; q++) g[q ? 'lineTo' : 'moveTo'](Math.cos(i * 0.5 + q * 0.16) * r * (i * 0.09 + q * 0.01), Math.sin(i * 0.5 + q * 0.16) * r * (i * 0.09 + q * 0.01))
    if (kind === 1 || kind === 3) g.fill()
    else g.stroke()
  }
}

export function back(g, a, b) {
  g.fillStyle = BACK
  g.fillRect(0, 0, a, b)
  g.strokeStyle = '#fff2dd'
  g.lineWidth = a * 0.03
  g.strokeRect(a * 0.08, b * 0.06, a * 0.84, b * 0.88)
  g.beginPath()
  g.ellipse(a / 2, b / 2, a * 0.3, b * 0.3, 0, 0, 7)
  g.stroke()
  g.fillStyle = '#ffe04f'
  g.beginPath()
  star(5, a * 0.22, 0.45, 0).forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](a / 2 + x, b / 2 - y))
  g.fill()
}

