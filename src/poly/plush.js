// The stuffed toys in the claw machine: the characters from her games. The heist
// crew of SnikiSnak (a raccoon, a chameleon and a hamster), the patchwork
// caterpillar, the duck in its boat, and the kitten with lightning in its eyes.
// Each is about 1 high, stands on y = 0 and faces +z. (?only=plush shows them all.)
import { clamp, shade, star, lerp } from './kit.js'
import { daisy } from './props.js'

const DARK = '#1f1719'
const CREAM = '#f9ecd9'
const FELT = '#4c4a80'
const SCARF = '#7d78c4'
const soft = { flat: true, chip: 0.035 }

function eye(m, side, x, y, z, r, turn = 0.3) {
  m.at([x, y, z], { ry: turn }, () => {
    m.ball([r, r * 1.1, r * 0.6], { c: DARK, gloss: 0.9, detail: 1 })
    m.ball([r * 0.34, r * 0.36, r * 0.25], { at: [side * -r * 0.28, r * 0.4, r * 0.45], c: '#ffffff', glow: 0.25, detail: 1 })
  })
}
const blush = (m, x, y, z, turn = 0.7) => m.ball([0.04, 0.024, 0.012], { at: [x, y, z], ry: turn, c: '#f59a9a', detail: 1 })
const smile = (m, y, z, w = 0.03, c = DARK) => m.tube([[-w * 1.6, y, z - 0.008], [-w * 0.8, y - w * 0.75, z], [0, y, z + 0.004], [w * 0.8, y - w * 0.75, z], [w * 1.6, y, z - 0.008]], 0.0065, { c, sides: 4, n: 10 })

// the heist crew all wear the same: a tunic, a belt, a scarf, a satchel
function outfit(m, skin, paw) {
  m.ball([0.235, 0.21, 0.185], { ...soft, at: [0, 0.255, 0], c: FELT, detail: 2 })
  m.twice(() => {
    m.ball([0.088, 0.055, 0.115], { ...soft, at: [0.1, 0.052, 0.09], c: paw, detail: 1 })
    m.ball([0.068, 0.12, 0.072], { ...soft, at: [0.232, 0.3, 0.03], rz: 0.5, c: skin, detail: 1 })
    m.ball([0.052, 0.046, 0.054], { ...soft, at: [0.286, 0.2, 0.05], c: paw, detail: 1 })
  })
  m.lathe([[0.222, -0.024], [0.238, 0], [0.222, 0.024]], { at: [0, 0.2, 0], s: [1, 1, 0.81], sides: 14, flat: true, c: '#7a5238' })
  m.box(0.06, 0.05, 0.02, { at: [0, 0.176, 0.188], c: '#f0dca4', r: 0.006, seg: 1, gloss: 0.5 })
  m.tube([[-0.17, 0.4, 0.06], [-0.08, 0.36, 0.17], [0.08, 0.27, 0.195], [0.2, 0.19, 0.13]], 0.015, { c: '#9a6440', sides: 5, n: 10 })
  m.at([0.2, 0.09, 0.15], { ry: 0.55, rz: -0.06 }, () => {
    m.box(0.15, 0.12, 0.06, { c: '#9a6440', r: 0.018, seg: 1 })
    m.box(0.16, 0.06, 0.07, { at: [0, 0.068, 0.002], c: '#b98054', r: 0.016, seg: 1 })
    m.ball(0.013, { at: [0, 0.074, 0.04], c: '#f0dca4', detail: 1 })
  })
  m.tube([[0.2, 0.432, 0], [0, 0.415, 0.185], [-0.2, 0.432, 0], [0, 0.45, -0.16]], 0.052, { ...soft, closed: true, c: SCARF, sides: 6, n: 16 })
  m.box(0.075, 0.15, 0.035, { at: [-0.125, 0.26, 0.165], rz: 0.12, ry: -0.3, c: shade(SCARF, 0.9), r: 0.012, seg: 1 })
}

// rings of colour along a tail
function ringed(m, pts, r, colour, { sides = 7, n = 16 } = {}) {
  let k = 0
  m.tube(pts, r, { ...soft, sides, n, c: () => colour(clamp((Math.floor(k++ / (sides + 1)) - 1.5) / n)) })
}

const HEAD = { at: [0, 0.68, 0], r: [0.325, 0.275, 0.265] }

export function raccoon(m) {
  const grey = '#aaa6b4', dark = '#4a4152'
  ringed(m, [[0.12, 0.12, -0.14], [0.34, 0.12, -0.16], [0.46, 0.3, -0.12], [0.44, 0.56, -0.08]], (t) => lerp(0.07, 0.1, Math.sin(t * 2.6)), (t) => (t > 0.86 || Math.floor(t * 7) % 2 ? dark : grey))
  outfit(m, grey, dark)
  m.ball(HEAD.r, { ...soft, at: HEAD.at, c: grey, detail: 2 })
  m.ball([0.17, 0.105, 0.11], { ...soft, at: [0, 0.595, 0.195], c: CREAM, detail: 2 })
  m.twice((side) => {
    m.ball([0.135, 0.072, 0.06], { ...soft, at: [0.138, 0.69, 0.2], ry: 0.52, rz: -0.12, c: dark, detail: 2 })
    m.ball([0.095, 0.03, 0.034], { ...soft, at: [0.13, 0.776, 0.198], ry: 0.5, rz: -0.2, c: CREAM, detail: 1 })
    eye(m, side, 0.112, 0.69, 0.256, 0.042)
    blush(m, 0.205, 0.605, 0.205)
    m.at([0.205, 0.86, 0], { rz: -0.42, ry: 0.2 }, () => {
      m.cyl(0.11, 0.012, 0.17, { ...soft, c: grey, sides: 6, r: 0, s: [1, 1, 0.62] })
      m.cyl(0.07, 0.008, 0.12, { ...soft, c: CREAM, sides: 6, r: 0, s: [1, 1, 0.5], at: [0, 0.014, 0.036] })
    })
  })
  m.ball([0.042, 0.028, 0.03], { at: [0, 0.636, 0.298], c: DARK, detail: 1, gloss: 0.7 })
  smile(m, 0.59, 0.302)
}

export function chameleon(m) {
  const green = '#7ecb88', pale = '#cdeaa6', hood = '#45417a'
  m.tube([[0.1, 0.12, -0.12], [0.34, 0.1, -0.12], [0.46, 0.22, -0.08], [0.42, 0.37, -0.06], [0.31, 0.35, -0.05], [0.31, 0.26, -0.05], [0.37, 0.25, -0.05]], (t) => lerp(0.06, 0.03, t), { ...soft, c: green, sides: 6, n: 24 })
  outfit(m, green, pale)
  m.ball([0.335, 0.295, 0.275], { ...soft, at: [0, 0.68, -0.025], c: hood, detail: 2 })
  m.ball([0.25, 0.212, 0.13], { ...soft, at: [0, 0.665, 0.16], c: green, detail: 2 })
  m.ball([0.17, 0.07, 0.08], { ...soft, at: [0, 0.58, 0.225], c: pale, detail: 2 })
  for (const [x, h] of [[-0.075, 0.1], [0, 0.14], [0.075, 0.1]]) m.cyl(0.045, 0.006, h, { ...soft, at: [x, 0.95 - Math.abs(x) * 0.3, -0.02], rz: -x * 3, c: green, sides: 5, r: 0 })
  m.twice((side) => {
    m.ball([0.09, 0.087, 0.05], { ...soft, at: [0.108, 0.705, 0.25], ry: 0.3, c: '#fff0cf', detail: 2 })
    eye(m, side, 0.108, 0.705, 0.283, 0.052, 0.25)
    blush(m, 0.19, 0.6, 0.23)
  })
  m.tube([[-0.085, 0.6, 0.29], [0, 0.565, 0.31], [0.085, 0.6, 0.29]], 0.0075, { c: '#2f5a3c', sides: 4, n: 8 })
}

export function hamster(m) {
  const orange = '#eda25c'
  outfit(m, orange, CREAM)
  m.ball(HEAD.r, { ...soft, at: HEAD.at, c: orange, detail: 2 })
  m.ball([0.235, 0.175, 0.14], { ...soft, at: [0, 0.625, 0.148], c: CREAM, detail: 2 })
  m.twice((side) => {
    m.ball([0.12, 0.105, 0.1], { ...soft, at: [0.15, 0.582, 0.165], c: CREAM, detail: 2 })
    m.ball([0.092, 0.09, 0.055], { ...soft, at: [0.2, 0.905, -0.01], c: orange, detail: 1 })
    m.ball([0.056, 0.055, 0.035], { ...soft, at: [0.2, 0.905, 0.03], c: '#f7a9a4', detail: 1 })
    // flying goggles, pushed up
    m.at([0.112, 0.812, 0.2], { ry: 0.34, rx: -0.42 }, () => {
      m.at([0, 0, 0], { rx: Math.PI / 2 }, () => m.cyl(0.085, 0.09, 0.05, { c: '#3d3856', sides: 12, r: 0.012, seg: 1, flat: true }))
      m.ball([0.062, 0.062, 0.028], { at: [0, 0, 0.045], c: '#8fdcff', gloss: 0.9, detail: 2, glow: 0.1 })
      m.ball([0.02, 0.013, 0.008], { at: [-side * 0.022, 0.024, 0.068], c: '#ffffff', glow: 0.3, detail: 1 })
    })
    eye(m, side, 0.098, 0.668, 0.27, 0.036, 0.25)
    blush(m, 0.185, 0.602, 0.242, 0.55)
  })
  m.lathe([[0.296, -0.032], [0.316, 0], [0.288, 0.032]], { at: [0, 0.79, 0], s: [1, 1, 0.82], sides: 16, flat: true, c: '#3d3856' })
  m.ball([0.024, 0.018, 0.018], { at: [0, 0.632, 0.292], c: '#f2888a', detail: 1 })
  smile(m, 0.604, 0.292, 0.024)
}

export function blob(m) {
  const check = (a, b) => (x, y, z) => ((Math.floor(x * 15) + Math.floor(y * 15) + Math.floor(z * 15)) & 1 ? a : b)
  for (const [x, y, r, c] of [[-0.42, 0.16, 0.15, '#c3abe6'], [-0.22, 0.19, 0.175, check('#f7b7ba', '#ffe3e0')], [0.0, 0.215, 0.2, '#a9cdf2']]) {
    m.ball([r * 0.92, r, r * 0.95], { ...soft, at: [x, y, -0.03], c, detail: 2 })
    for (const z of [-0.1, 0.08]) m.ball([0.04, 0.034, 0.045], { ...soft, at: [x + 0.01, 0.032, z], c: CREAM, detail: 1 })
  }
  m.at([0.0, 0.27, 0.142], { rx: -0.25 }, () => daisy(m, 0.062, { petal: '#fffaf0', eye: '#ffcf5c', n: 5 }))
  m.at([0.3, 0.31, 0.03], { ry: -0.08 }, () => {
    m.ball([0.245, 0.23, 0.22], { ...soft, c: CREAM, detail: 2 })
    m.twice((side) => {
      eye(m, side, 0.088, 0.01, 0.195, 0.038, 0.35)
      blush(m, 0.15, -0.055, 0.168)
      // the sprout
      m.ball([0.095, 0.02, 0.05], { ...soft, at: [0.088, 0.335, 0], rz: 0.42, c: side > 0 ? '#a2d67e' : '#8cc96c', detail: 1 })
    })
    m.tube([[0, 0.2, 0], [0.006, 0.31, 0]], 0.012, { c: '#79a858', sides: 5, n: 3 })
    smile(m, -0.045, 0.214, 0.026)
    // an ear that is a button
    m.at([-0.205, 0.1, 0.085], { ry: -0.9 }, () => m.at([0, 0, 0], { rx: Math.PI / 2 }, () => {
      m.cyl(0.062, 0.062, 0.026, { c: '#b98457', sides: 12, r: 0.008, seg: 1, flat: true })
      for (const x of [-0.018, 0.018]) m.cyl(0.011, 0.011, 0.029, { at: [x, 0, 0], c: '#5d3c28', sides: 6, r: 0 })
    }))
  })
}

export function duck(m) {
  const yellow = '#ffd64f'
  // the boat
  const hull = { s: [1, 1, 0.66], sides: 12, flat: true, chip: 0.05 }
  m.lathe([[0, 0], [0.27, 0], [0.34, 0.07], [0.4, 0.19]], { ...hull, c: '#a96f48' })
  m.lathe([[0.4, 0.165], [0.43, 0.17], [0.435, 0.215], [0.385, 0.215], [0.36, 0.12]], { ...hull, c: '#d29a66' })
  m.lathe([[0.37, 0.15], [0, 0.15]], { ...hull, c: '#8a5737' })
  m.ball([0.29, 0.2, 0.22], { ...soft, at: [0, 0.31, 0], c: yellow, detail: 2 })
  m.twice((side) => {
    m.ball([0.055, 0.1, 0.14], { ...soft, at: [0.27, 0.34, -0.01], rz: -0.25, c: '#f8bf39', detail: 1 })
    eye(m, side, 0.088, 0.655, 0.188, 0.036, 0.4)
    blush(m, 0.145, 0.585, 0.16)
  })
  m.ball([0.225, 0.21, 0.205], { ...soft, at: [0, 0.625, 0.01], c: yellow, detail: 2 })
  m.ball([0.1, 0.034, 0.09], { ...soft, at: [0, 0.595, 0.235], rx: -0.1, c: '#ff9a42', detail: 1 })
  m.ball([0.082, 0.026, 0.075], { ...soft, at: [0, 0.565, 0.222], rx: 0.16, c: '#ef7f2c', detail: 1 })
  for (const [x, a] of [[-0.03, 0.5], [0.006, 0.05], [0.038, -0.45]]) m.ball([0.02, 0.05, 0.018], { ...soft, at: [x, 0.858, 0], rz: a, c: yellow, detail: 1 })
}

export function kitten(m) {
  const black = '#45425a', white = '#fffaf2'
  m.tube([[0.1, 0.1, -0.14], [0.32, 0.1, -0.16], [0.42, 0.28, -0.13], [0.36, 0.5, -0.12], [0.44, 0.62, -0.12]], (t) => lerp(0.058, 0.042, t), { ...soft, c: black, sides: 7, n: 16 })
  m.ball([0.225, 0.22, 0.18], { ...soft, at: [0, 0.255, 0], c: black, detail: 2 })
  m.ball([0.125, 0.155, 0.08], { ...soft, at: [0, 0.3, 0.125], c: white, detail: 2 })
  m.twice(() => {
    m.ball([0.088, 0.055, 0.115], { ...soft, at: [0.1, 0.052, 0.09], c: white, detail: 1 })
    m.ball([0.066, 0.12, 0.07], { ...soft, at: [0.225, 0.3, 0.03], rz: 0.5, c: black, detail: 1 })
    m.ball([0.052, 0.046, 0.054], { ...soft, at: [0.28, 0.2, 0.05], c: white, detail: 1 })
  })
  m.ball(HEAD.r, { ...soft, at: HEAD.at, c: black, detail: 2 })
  const bolt = [[0.016, 0.052], [-0.03, -0.008], [-0.004, -0.008], [-0.018, -0.056], [0.032, 0.012], [0.004, 0.012]]
  m.twice((side) => {
    m.at([0.205, 0.86, -0.01], { rz: -0.36, ry: 0.2 }, () => {
      m.cyl(0.118, 0.01, 0.2, { ...soft, c: black, sides: 6, r: 0, s: [1, 1, 0.6] })
      m.cyl(0.076, 0.008, 0.14, { ...soft, c: '#f7a6b6', sides: 6, r: 0, s: [1, 1, 0.5], at: [0, 0.016, 0.038] })
    })
    m.at([0.126, 0.7, 0.232], { ry: 0.42 }, () => {
      m.ball([0.083, 0.083, 0.04], { c: '#ffdc3f', detail: 2, gloss: 0.6, glow: 0.2 })
      m.extrude(side > 0 ? bolt : bolt.map(([x, y]) => [-x, y]).reverse(), 0.006, { at: [0, 0, 0.036], c: '#221b2c', r: 0 })
      m.ball([0.015, 0.016, 0.008], { at: [side * -0.034, 0.036, 0.034], c: '#ffffff', glow: 0.25, detail: 1 })
    })
    m.ball([0.075, 0.056, 0.06], { ...soft, at: [0.045, 0.59, 0.225], c: white, detail: 1 })
    for (const [y, l] of [[0.612, 0.03], [0.585, -0.03]]) m.tube([[0.1, y, 0.25], [0.28, y + l, 0.22]], 0.004, { c: '#f2eef5', sides: 4, n: 2 })
  })
  m.ball([0.024, 0.017, 0.018], { at: [0, 0.622, 0.282], c: '#f48aa0', detail: 1 })
}

export const kinds = { raccoon, chameleon, hamster, blob, duck, kitten }

// all six side by side, to look at
export function plush(m) {
  Object.values(kinds).forEach((fn, i) => m.at([(i % 3 - 1) * 1.15, i < 3 ? 1.35 : 0, 0], {}, () => fn(m)))
  m.cut(star(5, 0.01), { c: '#ffffff' })
}
