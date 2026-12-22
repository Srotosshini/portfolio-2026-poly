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
// where the eyes are in a head (from its middle), for pupils added afterwards
export const EYES = { at: [0.2, 0.004, 0.352], ry: 0.34, rx: -0.03, r: [0.134, 0.141] } // (r: the eye's size, rim and all)

export function head(m, coat, { pupils = true } = {}) {
  const f = { flat: true, chip: 0.025 }
  m.ball([0.5, 0.42, 0.43], {
    ...f,
    detail: 3,
    c: coat.head,
    // round cheeks, a small chin, a flat top
    warp: (x, y, z) => [
      x * (1 + 0.13 * Math.exp(-(((y + 0.1) / 0.17) ** 2)) - 0.3 * smooth(-0.16, -0.42, y)),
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
    // eyes: big and round, dark pupils wide open, two catchlights each (big
    // eyes and big pupils are most of what makes a face cute)
    m.at(EYES.at, { ry: EYES.ry, rx: EYES.rx }, () => {
      m.ball([...EYES.r, 0.034], { c: DARK, detail: 2 })
      m.ball([0.119, 0.126, 0.041], { c: coat.eye, detail: 2, gloss: 0.5 })
      // (pupils: false leaves them out, for a cat whose eyes move: the room adds them, see EYES)
      if (pupils) m.ball([0.104, 0.113, 0.047], { at: [-0.004, -0.007, 0], c: '#140e0d', detail: 2, gloss: 0.9 })
      m.ball([0.041, 0.045, 0.012], { at: [side * -0.027 - 0.013, 0.037, 0.046], c: '#ffffff', glow: 0.4, detail: 2 })
      m.ball([0.019, 0.02, 0.007], { at: [side * 0.034 - 0.004, -0.047, 0.0475], c: '#ffffff', glow: 0.3, detail: 1 })
      // a soft lash line along the top, flicking out at the corner
      const top = [-0.11, -0.077, -0.038, 0, 0.038, 0.077, 0.11].map((x) => [x, 0.141 * Math.sqrt(Math.max(0, 1 - (x / 0.137) ** 2)) - 0.006, 0.03])
      m.tube(top, 0.008, { c: DARK, sides: 5, n: 14 })
      m.tube([[side > 0 ? 0.108 : -0.108, 0.075, 0.03], [side > 0 ? 0.143 : -0.143, 0.11, 0.025]].map(([x, y, z]) => [Math.abs(x), y, z]), (t) => lerp(0.008, 0.003, t), { c: DARK, sides: 4, n: 3 })
    })
    m.ball([0.112, 0.084, 0.085], { ...f, at: [0.074, -0.162, 0.345], c: WHITE, detail: 2 })
    m.tube([[0, -0.122, 0.43], [0.004, -0.17, 0.43], [0.045, -0.204, 0.424], [0.095, -0.19, 0.4], [0.125, -0.158, 0.385]], 0.0075, { c: '#a8706a', sides: 4, n: 10 })
    // a rosy blush
    m.ball([0.1, 0.058, 0.02], { at: [0.29, -0.148, 0.318], ry: 0.72, c: '#ffa3b5', detail: 2, glow: 0.12 })
    // whiskers
    for (const [y, z, lift] of [[-0.14, 0.4, 0.07], [-0.165, 0.4, -0.03], [-0.19, 0.39, -0.13]]) m.tube([[0.14, y, z], [0.36, y + lift * 0.7, z - 0.03], [0.6, y + lift, z - 0.12]], (t) => lerp(0.0075, 0.003, t), { c: '#ffffff', sides: 4, n: 5 })
  })
  m.ball([0.085, 0.055, 0.06], { ...f, at: [0, -0.245, 0.315], c: WHITE, detail: 2 })
  m.ball([0.044, 0.03, 0.028], { at: [0, -0.1, 0.428], c: '#ee8f90', detail: 2, gloss: 0.4, warp: (x, y, z) => [x * (y < 0 ? 1 + y * 12 : 1), y, z] })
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

export function ginger(m, { pupils = true } = {}) {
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
  m.part('ginger-head', [-0.95, 1.02, 0.18], { ry: -0.18, rz: 0.05, s: 1.22 }, () => m.at([0, 0.14, 0.1], {}, () => head(m, GINGER, { pupils })))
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

// ---- Pieni, all of her, standing (for the shelf, where she gets about). She
// is in pieces that bend at real joints, each a part of its own (pc-…) at its own
// pivot: her back half and front half (meeting in the middle of her back, so it
// can arch and stretch), her head (at the neck), five bits of tail, and each leg
// in two (shoulder or hip, then elbow or hock). She faces +z; her feet are on
// y = 0. shelf.js puts the pieces back together and moves them.
export const RIG = {
  mid: [0, 0.8, 0],
  hip: [0, 0.74, -0.42],
  neck: [0, 1.06, 0.58],
  tail: [0, 0.9, -0.7],
  link: 0.23, // how long a bit of tail is
  front: [0.19, 0.68, 0.42],
  back: [0.2, 0.72, -0.42],
  upper: 0.34, // shoulder to elbow, and hip to hock
}
// Just her head, at her neck, for the shelf (where her body is made as she
// moves: see pieni.js)
export function pieniHead(m) {
  m.part('pc-head', RIG.neck, { cast: false }, () => m.at([0, 0.3, 0.14], {}, () => head(m, PIENI)))
}

export function pieniRig(m) {
  const f = { flat: true, chip: 0.025, c: WHITE }
  const o = { cast: false }
  m.part('pc-hips', RIG.mid, o, () => {
    m.ball([0.3, 0.3, 0.3], { ...f, at: [0, -0.02, 0.04], detail: 2 })
    m.ball([0.33, 0.35, 0.46], { ...f, at: [0, -0.04, -0.32], detail: 3, warp: (x, y, z) => [x, Math.max(y, -0.29), z] })
    m.twice(() => m.ball([0.18, 0.31, 0.3], { ...f, at: [0.16, -0.1, -0.42], detail: 2 }))
  })
  m.part('pc-chest', RIG.mid, o, () => {
    m.ball([0.32, 0.36, 0.4], { ...f, at: [0, 0.02, 0.3], detail: 3, warp: (x, y, z) => [x, Math.max(y, -0.3), z] })
    m.ball([0.27, 0.3, 0.22], { ...f, at: [0, -0.06, 0.56], detail: 2 })
    m.twice(() => m.ball([0.14, 0.22, 0.18], { ...f, at: [0.17, -0.06, 0.42], detail: 2 }))
  })
  m.part('pc-head', RIG.neck, o, () => {
    m.ball([0.2, 0.24, 0.2], { ...f, at: [0, -0.02, 0], detail: 2 })
    m.at([0, 0.3, 0.14], {}, () => head(m, PIENI))
  })
  const [tx, ty, tz] = RIG.tail, L = RIG.link
  for (let i = 0; i < 5; i++) {
    const [r0, r1] = [lerp(0.105, 0.072, i / 5), lerp(0.105, 0.072, (i + 1) / 5)]
    m.part('pc-t' + i, [tx, ty, tz - L * i], o, () => {
      m.tube([[0, 0, 0.04], [0, 0, -L / 2], [0, 0, -L - 0.01]], (t) => lerp(r0, r1, t), { flat: true, chip: 0.03, sides: 8, n: 4, c: (x, y, z) => PIENI.tail(clamp((i - z / L) / 5)) })
      if (i === 4) m.ball(r1, { at: [0, 0, -L], c: PIENI.tail(1), flat: true, detail: 1 })
    })
  }
  const U = RIG.upper
  for (const s of [-1, 1]) {
    const [fx, fy, fz] = RIG.front, [bx, by, bz] = RIG.back
    const side = s < 0 ? 'r' : 'l'
    m.part('pc-f' + side, [s * fx, fy, fz], o, () => {
      m.ball([0.13, 0.18, 0.15], { ...f, at: [0, -0.03, 0], detail: 2 })
      m.tube([[0, -0.04, 0], [0, -U / 2, 0.01], [0, -U, 0]], (t) => lerp(0.1, 0.085, t), { ...f, sides: 8, n: 4 })
    })
    m.part('pc-f' + side + '2', [s * fx, fy - U, fz], o, () => {
      m.ball(0.085, { ...f, detail: 1 })
      m.tube([[0, 0, 0], [0, -0.14, 0.01], [0, -0.26, 0.02]], (t) => lerp(0.085, 0.07, t), { ...f, sides: 8, n: 4 })
      m.at([0, -(fy - U), 0.04], {}, () => paw(m, 0.84))
    })
    m.part('pc-b' + side, [s * bx, by, bz], o, () => {
      m.ball([0.17, 0.29, 0.25], { ...f, at: [0, -0.1, 0.02], detail: 2 })
      m.tube([[0, -0.2, 0.05], [0, -U, 0]], (t) => lerp(0.1, 0.08, t), { ...f, sides: 8, n: 4 })
    })
    m.part('pc-b' + side + '2', [s * bx, by - U, bz], o, () => {
      m.ball(0.08, { ...f, detail: 1 })
      m.tube([[0, 0, 0], [0, -0.15, -0.01], [0, -0.28, 0.0]], (t) => lerp(0.08, 0.068, t), { ...f, sides: 8, n: 4 })
      m.at([0, -(by - U), 0.03], {}, () => paw(m, 0.84))
    })
  }
}
