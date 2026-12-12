// Her two cats, life-size next to the shelf. Pieni is white, with a tabby cap
// from ear to ear and a dark, ringed tail. The other one is ginger, with a white
// face, chest and paws. Both look at you; their heads and tails are parts of
// their own, so that they can move. (props.js has Pieni at the size of a toy.)
import { clamp, lerp, smooth } from './kit.js'

const WHITE = '#fffaf3'
const PINK = '#f3a7a3'
const DARK = '#2b1f1b'

export const PIENI = {
  lid: '#fbf1e7',
  ear: '#8a6c57',
  eye: '#a9bd62',
  tilt: 0.3, // of the ears
  // a cap that comes down to the temples, with a white blaze up the middle
  head: (x, y, z) => {
    const a = Math.abs(x)
    if (y < (z > 0.02 ? 0.335 - 0.62 * a : 0.12)) return WHITE
    return Math.sin(x * 27 + 0.6) > 0.25 ? '#57432f' : '#94755a'
  },
  tail: (t) => (t > 0.93 || Math.sin(t * 46) > -0.1 ? '#3f3129' : '#8a6d54'),
}

const FUR = '#eda558'
const BAR = '#d98a3d'
export const GINGER = {
  lid: '#e99d4e',
  ear: '#e99d4e',
  eye: '#c3bd5a',
  tilt: 0.42,
  // white around the nose and up between the eyes; an M on the forehead
  head: (x, y, z) => {
    const a = Math.abs(x)
    if (z > 0.05 && (y < 0.15 - 1.25 * a || y < -0.17)) return WHITE
    if (y < -0.24) return WHITE
    if (y > 0.17 && z > -0.1 && Math.sin(a * 34 - 0.9) > 0.35) return BAR
    if (a > 0.36 && Math.abs(y + 0.03) < 0.035) return BAR
    return FUR
  },
  tail: (t) => (t > 0.9 ? '#fff0da' : t > 0.42 && Math.sin(t * 52) > 0.1 ? '#ffe3bd' : '#e2964a'),
}

// its middle is at 0, 0, 0
export function head(m, coat) {
  const f = { flat: true, chip: 0.025 }
  m.ball([0.5, 0.42, 0.43], {
    ...f,
    detail: 3,
    c: coat.head,
    // round cheeks, a small chin, a flat top
    warp: (x, y, z) => [
      x * (1 + 0.1 * Math.exp(-(((y + 0.1) / 0.17) ** 2)) - 0.3 * smooth(-0.16, -0.42, y)),
      y > 0.26 ? 0.26 + (y - 0.26) * 0.7 : y,
      z > 0.26 ? 0.26 + (z - 0.26) * 0.82 : z,
    ],
  })
  m.twice((side) => {
    // ears
    m.at([0.3, 0.2, -0.03], { rz: -coat.tilt, rx: 0.04, ry: 0.3 }, () => {
      const ear = (k) => [[0.215, 0], [0.19, 0.1], [0.145, 0.2], [0.085, 0.29], [0.03, 0.345], [0, 0.352]].map(([r, y]) => [r * k, y * k])
      m.lathe(ear(1), { ...f, sides: 10, c: coat.ear, s: [1, 1, 0.46], crease: 80 })
      m.lathe(ear(0.74), { ...f, chip: 0.015, sides: 10, c: PINK, s: [1, 1, 0.42], at: [0.002, 0.03, 0.05], crease: 80 })
    })
    // eyes: wide pupils, lids a third of the way down, not impressed
    m.at([0.208, 0.015, 0.35], { ry: 0.36, rx: -0.03 }, () => {
      m.ball([0.107, 0.102, 0.032], { c: DARK, detail: 2 })
      m.ball([0.093, 0.089, 0.039], { at: [-0.003, 0, 0], c: coat.eye, detail: 2, gloss: 0.4 })
      m.ball([0.06, 0.074, 0.0445], { at: [-0.01, -0.004, 0], c: '#120d0c', detail: 2, gloss: 0.9 })
      m.ball([0.023, 0.026, 0.01], { at: [side * -0.026 - 0.008, 0.018, 0.041], c: '#ffffff', glow: 0.25, detail: 2 })
      m.ball([0.011, 0.012, 0.006], { at: [side * 0.022 - 0.008, -0.036, 0.0415], c: '#ffffff', glow: 0.15, detail: 1 })
      m.at([0, 0.002, 0], { rz: 0.02 }, () => {
        const y0 = 0.05
        m.ball([0.117, 0.113, 0.054], { c: coat.lid, detail: 2, warp: (x, y, z) => [x, Math.max(y, y0), z] })
        m.tube([-0.104, -0.075, -0.04, 0, 0.04, 0.075, 0.104].map((x) => [x, y0, 0.054 * Math.sqrt(Math.max(0, 1 - (x / 0.117) ** 2 - (y0 / 0.113) ** 2)) - 0.001]), 0.0095, { c: DARK, sides: 5, n: 14 })
      })
    })
    m.ball([0.118, 0.088, 0.085], { ...f, at: [0.076, -0.16, 0.345], c: WHITE, detail: 2 })
    m.tube([[0, -0.122, 0.43], [0.004, -0.17, 0.43], [0.045, -0.204, 0.424], [0.095, -0.19, 0.4], [0.125, -0.158, 0.385]], 0.0075, { c: '#a8706a', sides: 4, n: 10 })
    m.ball([0.06, 0.034, 0.014], { at: [0.3, -0.115, 0.318], ry: 0.78, c: '#ffc3b8', detail: 2 })
    // whiskers
    for (const [y, z, lift] of [[-0.14, 0.4, 0.07], [-0.165, 0.4, -0.03], [-0.19, 0.39, -0.13]]) m.tube([[0.14, y, z], [0.36, y + lift * 0.7, z - 0.03], [0.6, y + lift, z - 0.12]], (t) => lerp(0.0075, 0.003, t), { c: '#ffffff', sides: 4, n: 5 })
  })
  m.ball([0.085, 0.055, 0.06], { ...f, at: [0, -0.245, 0.315], c: WHITE, detail: 2 })
  m.ball([0.05, 0.034, 0.028], { at: [0, -0.098, 0.428], c: '#ee8f90', detail: 2, gloss: 0.4, warp: (x, y, z) => [x * (y < 0 ? 1 + y * 12 : 1), y, z] })
}

// a paw at 0, 0, 0 with its toes towards +z
function paw(m, s = 1) {
  m.at([0, 0, 0], { s }, () => {
    m.ball([0.135, 0.1, 0.17], { c: WHITE, flat: true, chip: 0.025, detail: 2, at: [0, 0.095, 0] })
    for (const x of [-0.044, 0.044]) m.tube([[x, 0.135, 0.15], [x, 0.095, 0.163], [x, 0.056, 0.15]], 0.007, { c: '#dcb3a9', sides: 4, n: 4 })
  })
}

export function tail(m, pts, r, coat, n = 26) {
  // the tube's corners come ring by ring, so count along
  const sides = 8
  let k = 0
  m.tube(pts, r, { flat: true, chip: 0.03, sides, n, c: () => coat.tail(clamp((Math.floor(k++ / (sides + 1)) - 1.5) / n)) })
}

// ---- stretched out along x, its head to the left, its tail over the edge in
// front: 3.1 long, and the edge is at z = 0.83

export function ginger(m) {
  const f = { flat: true, chip: 0.025 }
  const coat = (x, y) => {
    if (y < 0.2 + 0.05 * Math.sin(x * 5)) return WHITE
    return y > 0.34 && Math.sin(x * 11 + Math.sin(y * 6) * 0.6) > 0.5 ? BAR : FUR
  }
  m.part('ginger', [0, 0, 0], {}, () => {
    const [L, at] = [1.2, [0.28, 0.5, -0.02]]
    m.ball([L, 0.5, 0.45], {
      ...f, at, detail: 4,
      c: (x, y) => coat(x + at[0], y + at[1]),
      // blunt at both ends, higher at the hips and the shoulders, flat below
      warp: (x, y, z) => {
        const u = x / L
        const k = Math.min(1.45, Math.max(0.02, 1 - u * u) ** -0.17)
        const up = 0.97 + 0.16 * Math.exp(-(((u - 0.52) / 0.27) ** 2)) + 0.1 * Math.exp(-(((u + 0.62) / 0.25) ** 2))
        return [x, Math.max(y * k * (y > 0 ? up : 1), -0.494), z * k]
      },
    })
    // the thigh and foot on your side, the shoulder, the arms
    m.ball([0.45, 0.43, 0.26], { ...f, at: [0.9, 0.44, 0.31], detail: 3, c: (x, y) => coat(x + 0.9, y + 0.5) })
    m.ball([0.3, 0.1, 0.14], { ...f, at: [0.66, 0.1, 0.52], c: WHITE, detail: 2 })
    m.at([0.42, 0, 0.55], { ry: -1.3 }, () => paw(m, 1.08))
    m.ball([0.34, 0.39, 0.23], { ...f, at: [-0.5, 0.42, 0.28], detail: 3, c: (x, y) => (y < -0.05 || x < -0.18 ? WHITE : coat(x - 0.5, y + 0.5)) })
    m.tube([[-0.42, 0.2, 0.4], [-0.82, 0.125, 0.52], [-1.16, 0.115, 0.56]], (t) => lerp(0.16, 0.105, t), { ...f, c: WHITE, sides: 9, n: 9 })
    m.at([-1.28, 0, 0.57], { ry: -1.3 }, () => paw(m, 1.08))
    m.tube([[-0.6, 0.2, 0.02], [-0.95, 0.125, 0.14], [-1.24, 0.115, 0.18]], (t) => lerp(0.15, 0.105, t), { ...f, c: WHITE, sides: 9, n: 8 })
    m.at([-1.36, 0, 0.19], { ry: -1.5 }, () => paw(m, 1.08))
    // the neck, white in front
    m.ball([0.43, 0.52, 0.4], { ...f, at: [-0.76, 0.74, 0.1], rz: 0.35, detail: 3, c: (x, y, z) => (x < -0.06 + y * 0.2 || (z > 0.16 && x < 0.12) ? WHITE : FUR) })
  })
  m.part('ginger-head', [-0.95, 1.02, 0.18], { ry: -0.18, rz: 0.05, s: 1.1 }, () => m.at([0, 0.14, 0.1], {}, () => head(m, GINGER)))
  m.part('ginger-tail', [1.42, 0.12, 0.84], {}, () => tail(m, [[-0.34, 0.2, -0.82], [-0.04, 0.07, -0.5], [0.03, 0.0, -0.1], [0.03, -0.08, 0.15], [0.02, -0.42, 0.22], [-0.02, -0.85, 0.21], [0.07, -1.16, 0.22]], (t) => lerp(0.15, 0.095, t), GINGER))
}

// ---- sitting in a box that is `h` high, with its chin on the edge in front (at z)

export function pieni(m, { h = 0.8, z = 0.68 } = {}) {
  const f = { flat: true, chip: 0.025, c: WHITE }
  m.part('pieni', [0, 0, 0], {}, () => {
    m.ball([0.74, 0.5, 0.46], { ...f, at: [0.24, h - 0.24, z - 0.86], detail: 3 })
    m.ball([0.4, 0.4, 0.34], { ...f, at: [0, h - 0.18, z - 0.5], detail: 2 })
    for (const [x, a] of [[-0.56, 0.1], [0.56, -0.1]]) m.at([x, h - 0.075, z - 0.035], { ry: a, rx: 0.5 }, () => paw(m, 1.08))
  })
  m.part('pieni-head', [0, h - 0.02, z - 0.36], { rz: -0.07, ry: -0.12, s: 1.1 }, () => m.at([0, 0.26, 0.08], {}, () => head(m, PIENI)))
  m.part('pieni-tail', [0.78, h - 0.2, z - 1.0], {}, () => tail(m, [[-0.1, -0.1, 0], [0.02, 0.2, 0], [0.12, 0.52, 0.02], [0.04, 0.82, 0.04], [-0.16, 0.9, 0.05]], (t) => lerp(0.12, 0.085, t), PIENI, 22))
}
