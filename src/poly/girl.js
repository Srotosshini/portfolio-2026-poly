// Her. Long dark hair, parted to one side and tucked behind one ear, a strand
// left out in front of it; a navy dress with puffed sleeves and buttons down
// the front; white socks, chunky trainers, a thin silver necklace.
// 1 unit tall, standing on y = 0, facing +z.
import { rect, soften, curve, clamp, lerp, mix, shade, smooth, sub, cross, dot, scale, unit } from './kit.js'

// One lock of hair: a flat-sided strand through `pts`, lying against her.
//   w  half its width, at t = 0..1 along it
function lock(m, pts, w, { n = 12, fat = 0.46, mid = [0, 0, -0.02], ...o } = {}) {
  const at = (t) => {
    const p = curve(pts, clamp(t))
    const T = unit(sub(curve(pts, Math.min(1, t + 0.02)), curve(pts, Math.max(0, t - 0.02))))
    const away = [p[0] - mid[0], (p[1] - mid[1]) * (p[1] > 0 ? 1 : 0.1), p[2] - mid[2]]
    const O = unit(sub(away, scale(T, dot(away, T))))
    return { p, O, S: cross(T, O) }
  }
  m.skin(6, n, (u, v) => {
    const { p, O, S } = at(v)
    const a = -u * Math.PI * 2
    const [k, f] = [Math.cos(a) * w(v), Math.sin(a) * w(v) * fat]
    return [p[0] + S[0] * k + O[0] * f, p[1] + S[1] * k + O[1] * f, p[2] + S[2] * k + O[2] * f]
  }, { flat: true, chip: 0.06, gloss: 0.4, ...o })
}

// a pair of sunglasses, pushed up on her head; the lenses face +z
export function shades(m, { w = 0.31, frame = '#4a2f2a', lens = '#565d78' } = {}) {
  const [lw, lh] = [w * 0.44, w * 0.3]
  const outline = (a, b) => soften([[-a * 0.46, -b * 0.42], [a * 0.4, -b * 0.5], [a * 0.5, b * 0.5], [-a * 0.5, b * 0.46]], b * 0.36, 4)
  m.twice(() => {
    m.at([w * 0.262, 0, 0], {}, () => {
      m.rim(outline(lw, lh), outline(lw * 0.84, lh * 0.78), 0.014, { c: frame, r: 0.005, gloss: 0.7 })
      m.extrude(outline(lw * 0.86, lh * 0.8), 0.006, { at: [0, 0, 0.002], c: lens, r: 0, gloss: 0.95 })
      m.box(0.009, 0.0065, 0.004, { mid: true, at: [lw * 0.43, lh * 0.37, 0.0145], r: 0.0015, seg: 1, c: '#f3c969', gloss: 0.8 })
    })
    m.tube([[w * 0.485, lh * 0.34, 0.004], [w * 0.53, lh * 0.28, -0.03], [w * 0.55, lh * 0.0, -0.1], [w * 0.55, -lh * 0.45, -0.17]], (t) => lerp(0.0075, 0.0055, t), { c: frame, sides: 6, n: 8, gloss: 0.7 })
  })
  m.box(w * 0.12, 0.012, 0.011, { mid: true, at: [0, lh * 0.22, 0.006], r: 0.004, c: frame, gloss: 0.7 })
}

// the right shoe, its ankle at x = 0
function trainer(m) {
  const [mesh, panel] = ['#c9b9b1', '#f7f0ea']
  const sole = soften([[0.034, 0.06], [-0.034, 0.06], [-0.044, 0.0], [-0.054, -0.06], [-0.036, -0.112], [0.022, -0.116], [0.051, -0.074], [0.042, 0.0]], 0.03, 3)
  const up = (x, y, z) => [x, y, z + 0.015 * smooth(0.055, 0.118, -y) + 0.006 * smooth(0.03, 0.06, y)]
  m.extrude(sole, 0.031, { rx: -Math.PI / 2, c: '#ffffff', r: 0.011, warp: up, back: true })
  m.extrude(sole.map(([x, y]) => [x * 1.012, y * 1.008]), 0.006, { at: [0, 0.011, 0], rx: -Math.PI / 2, c: mesh, r: 0.002, seg: 1, warp: up })
  // the upper, high at the heel and low at the toes
  const low = (x, y, z) => [x * lerp(0.9, 1.08, smooth(-0.04, 0.05, z)), y * lerp(1.3, 0.62, smooth(-0.04, 0.085, z)), z]
  m.box(0.076, 0.05, 0.15, { at: [0, 0.028, 0.022], r: 0.024, seg: 3, grid: 0.05, c: mesh, warp: low })
  m.ball([0.044, 0.02, 0.026], { at: [-0.002, 0.034, 0.088], rx: 0.1, c: panel, detail: 2 }) // toe cap
  m.twice(() => m.extrude(soften([[-0.052, 0], [0.04, 0], [0.028, 0.02], [-0.03, 0.034], [-0.052, 0.03]], 0.008, 2), 0.007, { at: [0.0335, 0.03, 0.012], ry: Math.PI / 2, rx: 0.08, c: panel, r: 0.003 }))
  m.tube([[0.034, 0, 0.03], [0.036, 0, -0.026], [0, 0, -0.046], [-0.036, 0, -0.026], [-0.034, 0, 0.03], [0, 0, 0.04]], 0.0095, { at: [0, 0.084, -0.004], rx: 0.14, closed: true, n: 18, sides: 6, c: panel }) // round her ankle
  m.box(0.036, 0.038, 0.012, { at: [0, 0.068, 0.038], rx: -0.5, r: 0.005, c: panel }) // tongue
  for (const [y, z] of [[0.0765, 0.0465], [0.0685, 0.0595], [0.0605, 0.0725]]) m.tube([[-0.021, y - 0.007, z], [0, y, z + 0.003], [0.021, y - 0.007, z]], 0.0042, { c: '#ffffff', sides: 5, n: 4 })
}

export function girl(m, { skin = '#bf866a', hair = '#2b1d1a', tips = '#4f352a', dress = '#404b85', glasses = true, waves = false } = {}) {
  const white = '#fffaf2'
  const navy = '#1f2754'
  const trim = mix(dress, '#93a4f2', 0.12)
  const gold = '#f0c468'
  const nail = '#9c5b7c'

  // ---- legs, socks, trainers
  m.twice((side) => {
    m.cyl(0.043, 0.049, 0.13, { at: [0.058, 0.13, 0], c: skin, sides: 12, r: 0.01 })
    m.lathe([[0.038, 0.06], [0.0435, 0.09], [0.0445, 0.098], [0.0435, 0.106], [0.0455, 0.118], [0.0455, 0.13], [0.0485, 0.134], [0.049, 0.144], [0.0465, 0.148], [0.04, 0.148]], { at: [0.058, 0, 0], c: '#ffffff', sides: 14, crease: 70 })
    m.at([0.061, 0, side > 0 ? 0.006 : -0.004], { ry: side > 0 ? 0.34 : 0.14 }, () => trainer(m))
  })

  // ---- the dress
  const round = [1, 1, 0.9]
  const gather = (n, depth, a, b) => (x, y, z) => {
    const q = Math.atan2(z, x)
    const k = 1 + (depth * Math.cos(q * n) + depth * 0.4 * Math.cos(q * 7 + 1.3)) * smooth(a, b, y)
    return [x * k, y, z * k]
  }
  // the skirt, gathered in at her waist
  const skirt = { sides: 48, s: round, flat: true }
  m.lathe([[0, 0.246], [0.186, 0.238], [0.205, 0.224]], { ...skirt, c: shade(dress, 0.7), warp: gather(16, 0.05, 0.4, 0.26) })
  m.lathe([[0.205, 0.222], [0.197, 0.262], [0.178, 0.318], [0.152, 0.366], [0.122, 0.398], [0.108, 0.402]], { ...skirt, c: dress, chip: 0.03, warp: gather(16, 0.05, 0.41, 0.28) })
  // a fitted waist, coming to a soft point in front
  const point = (x, y, z) => [x, y - 0.014 * smooth(0.05, 0.11, z) * smooth(0.43, 0.395, y), z]
  const waist = [[0.112, 0.388], [0.116, 0.396], [0.113, 0.42], [0.119, 0.452]]
  m.lathe(waist, { c: dress, sides: 24, s: round, flat: true, chip: 0.015, warp: point })
  m.tube(Array.from({ length: 20 }, (_, i) => {
    const q = (i / 20) * Math.PI * 2
    return point(Math.sin(q) * 0.116, 0.394, Math.cos(q) * 0.116 * round[2])
  }), 0.0042, { closed: true, n: 40, sides: 5, c: shade(dress, 0.82) })
  // gathered over her chest, with a wide round neck
  const neck = (x, y, z) => {
    const [gx, , gz] = gather(22, 0.016, 0.45, 0.47)(x, y, z)
    return [gx, y + 0.026 * clamp((x / 0.12) ** 2) * smooth(0.46, 0.5, y), gz]
  }
  const chest = [[0.119, 0.45], [0.131, 0.462], [0.134, 0.475], [0.126, 0.49], [0.112, 0.497]]
  m.lathe(chest, { c: dress, sides: 44, s: round, flat: true, chip: 0.03, warp: neck })
  m.tube(Array.from({ length: 24 }, (_, i) => {
    const q = (i / 24) * Math.PI * 2
    return [Math.sin(q) * 0.112, 0.496 + 0.024 * Math.sin(q) ** 2, Math.cos(q) * 0.112 * round[2]]
  }), (t) => 0.0078 + 0.0014 * Math.cos(t * Math.PI * 2 * 30), { closed: true, n: 90, sides: 6, c: trim })
  // buttons
  for (const [y, r] of [[0.484, 0.1245], [0.461, 0.1225], [0.436, 0.109], [0.412, 0.1085]]) m.ball([0.0078, 0.0078, 0.0045], { at: [0, y, r * 0.93 + 0.002], c: navy, detail: 1, gloss: 0.7 })

  // ---- shoulders, neck, necklace
  const top = [[0.1, 0.47], [0.107, 0.496], [0.105, 0.505], [0.1015, 0.512], [0.097, 0.518], [0.085, 0.528], [0.07, 0.536], [0.046, 0.55], [0.041, 0.565], [0.041, 0.61]]
  m.lathe(top, { c: skin, sides: 24, s: [1, 1, 0.86], crease: 180 })
  const onChest = (q, lift) => {
    const y = 0.5385 - 0.0235 * Math.max(0, Math.cos(q)) ** 1.2
    const k = top.findIndex((p) => p[1] > y)
    const [a, b] = [top[k - 1], top[k]]
    const r = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) + lift
    return [Math.sin(q) * r, y, Math.cos(q) * r * 0.86]
  }
  m.tube(Array.from({ length: 24 }, (_, i) => onChest((i / 24) * Math.PI * 2, 0.0022)), 0.0019, { closed: true, n: 48, sides: 4, c: '#dfe3f0', gloss: 0.8 })
  for (const q of [-1.15, -0.58, 0, 0.58, 1.15]) {
    m.at(onChest(q, 0.004), { ry: q, rx: -0.5 }, () => {
      for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) m.ball([0.0036, 0.0036, 0.0022], { at: [x * 0.0032, y * 0.0032, 0], c: '#f4f6ff', gloss: 0.9, detail: 0 })
    })
  }

  // ---- arms: one hangs, the other makes a peace sign
  const arm = (pts) => m.tube(pts, (t) => lerp(0.034, 0.026, t), { c: skin, sides: 10, n: 10 })
  // puffed sleeves, with elastic at the ends
  m.twice(() => {
    m.at([0.119, 0.492, 0], { rz: 0.72 }, () => {
      const puff = (x, y, z) => {
        const k = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 9) * (1 - (y / 0.05) ** 2 * 0.4)
        return [x * k, y, z * k]
      }
      m.lathe([[0, 0.05], [0.022, 0.048], [0.044, 0.042], [0.06, 0.022], [0.064, 0.0], [0.058, -0.024], [0.044, -0.04], [0.036, -0.044]].reverse(), { c: dress, sides: 27, flat: true, chip: 0.04, warp: puff })
      m.lathe([[0.0385, -0.053], [0.0425, -0.05], [0.0425, -0.042], [0.0385, -0.039]], { c: trim, sides: 16, crease: 80 })
    })
  })
  arm([[-0.138, 0.468, 0.002], [-0.176, 0.386, 0.016], [-0.172, 0.31, 0.058]])
  m.at([-0.171, 0.29, 0.066], { rz: 0.1 }, () => {
    m.ball([0.029, 0.035, 0.026], { c: skin })
    m.ball([0.0105, 0.0185, 0.0115], { at: [0.021, -0.002, 0.018], rz: 0.5, c: skin, detail: 1 })
  })
  // (waves: that arm is a part of its own, turning at the shoulder: 'girl-arm')
  const at = [0.138, 0.468, 0.004]
  const held = (fn) => (waves ? m.part('girl-arm', at, {}, () => m.at(at.map((v) => -v), {}, fn)) : fn())
  held(() => {
    arm([[0.138, 0.468, 0.004], [0.222, 0.43, 0.052], [0.254, 0.53, 0.088]])
    m.at([0.258, 0.561, 0.093], { rz: -0.16, ry: -0.18 }, () => {
      m.ball([0.034, 0.034, 0.024], { c: skin })
      for (const [x, r] of [[-0.012, 0.26], [0.016, -0.24]]) {
        m.at([x, 0.024, 0.002], { rz: r }, () => {
          m.tube([[0, 0, 0], [0, 0.056, 0]], 0.0118, { c: skin, sides: 8, n: 3 })
          if (x > 0) m.lathe([[0.0118, 0.016], [0.0138, 0.0172], [0.0138, 0.0228], [0.0118, 0.024]], { c: gold, sides: 12, gloss: 0.9, crease: 80 })
        })
      }
      // the other fingers, folded over, with her nails done
      for (const x of [-0.021, 0.002, 0.021]) {
        m.ball([0.0115, 0.0135, 0.011], { at: [x, 0.004, 0.02], c: shade(skin, 0.95), detail: 1 })
        m.ball([0.0062, 0.0062, 0.003], { at: [x, -0.0015, 0.0298], rx: 0.25, c: nail, gloss: 0.9, detail: 1 })
      }
    })
  })

  // ---- her head, tilted a little
  const R = [0.181, 0.168, 0.164]
  // full cheeks, a small soft chin
  const face = (x, y, z) => {
    const t = clamp(-y / R[1])
    const cheek = 1 + 0.035 * Math.exp(-(((y + 0.062) / 0.05) ** 2))
    return [x * (1 - 0.15 * t * t) * cheek, y, z * (1 - 0.07 * t * t) + 0.009 * t]
  }
  const warm = mix(skin, '#ff6f69', 0.42)
  m.at([0, 0.722, 0.004], { rz: 0.045 }, () => {
    m.ball(R, {
      detail: 4,
      warp: face,
      gloss: 0.16,
      c: (x, y, z) => (z < 0 ? rgbOf(skin) : mix(skin, warm, Math.exp(-(((Math.abs(x) - 0.112) / 0.034) ** 2) - ((y + 0.068) / 0.024) ** 2))),
    })
    // somewhere on her face: x across, y up (measured from the middle of it)
    const on = (x, y, lift, fn) => {
      const z = R[2] * Math.sqrt(Math.max(0, 1 - (x / R[0]) ** 2 - (y / R[1]) ** 2))
      const [px, py, pz] = face(x, y, z)
      m.at([px, py, pz + lift], { ry: Math.atan2(x / R[0] ** 2, z / R[2] ** 2) * 0.9, rx: -Math.asin(clamp((y / R[1]) * 0.8, -1, 1)) }, fn)
    }
    const ink = '#1b1110'
    m.twice(() => {
      on(0.07, -0.02, -0.003, () => {
        m.ball([0.029, 0.0355, 0.011], { c: ink, gloss: 0.85, detail: 2 })
        m.ball([0.0215, 0.0195, 0.0042], { at: [0, -0.0115, 0.0078], c: '#6b3f29', gloss: 0.85, detail: 2 })
        m.ball([0.0125, 0.0145, 0.004], { at: [0, -0.0035, 0.0098], c: ink, gloss: 0.85, detail: 1 })
        m.ball([0.0098, 0.0112, 0.0042], { at: [-0.0085, 0.0125, 0.0098], c: '#ffffff', glow: 0.12, detail: 1 })
        m.ball([0.0048, 0.0052, 0.003], { at: [0.0105, -0.0135, 0.0105], c: '#ffffff', glow: 0.1, detail: 1 })
        // lashes
        m.tube([[-0.0285, 0.014, 0.003], [-0.014, 0.033, 0.007], [0.012, 0.035, 0.005], [0.0305, 0.0215, -0.001], [0.043, 0.026, -0.009]], (t) => lerp(0.0032, 0.0054, smooth(0, 0.5, t)) * (1 - smooth(0.75, 1, t) * 0.7), { c: ink, sides: 5, n: 12 })
        m.tube([[0.026, 0.027, 0.002], [0.0345, 0.0365, -0.004]], (t) => lerp(0.0036, 0.0012, t), { c: ink, sides: 5, n: 2 })
      })
      // straight, soft brows
      on(0.07, 0.0475, 0.0005, () => m.tube([[-0.025, 0.0015, 0.001], [-0.004, 0.0055, 0.0025], [0.016, 0.0035, -0.001], [0.032, -0.006, -0.0075]], (t) => lerp(0.0052, 0.0022, t * t), { c: mix(hair, tips, 0.25), sides: 6, n: 8 }))
    })
    on(0, -0.046, -0.0055, () => m.ball([0.0145, 0.0105, 0.0115], { c: mix(skin, '#ffc9a8', 0.1), detail: 2, gloss: 0.3 }))
    // a small smile
    const lips = '#9e5654'
    on(0, -0.0925, -0.0024, () => {
      m.ball([0.0225, 0.0088, 0.0058], { at: [0, -0.0086, 0], c: mix(lips, '#e08b84', 0.22), detail: 2, gloss: 0.5 })
      m.twice(() => m.ball([0.0185, 0.0052, 0.005], { at: [0.0125, 0.0032, -0.0006], rz: 0.24, c: lips, detail: 2, gloss: 0.4 }))
      m.tube([[-0.0455, 0.0195, -0.0125], [-0.0275, 0.0046, -0.0012], [0, -0.0024, 0.0036], [0.0275, 0.0046, -0.0012], [0.0455, 0.0195, -0.0125]], (t) => 0.0012 + 0.0013 * Math.sin(Math.PI * t), { c: '#5f2625', sides: 5, n: 14 })
    })
    on(0.0235, -0.0655, 0, () => m.ball([0.0034, 0.0034, 0.0016], { c: '#4a2a20', detail: 1 }))

    // the ear her hair is tucked behind
    m.at([0.182, -0.022, 0.002], { ry: 0.5, rz: -0.1, s: 1.12 }, () => {
      m.ball([0.0165, 0.036, 0.026], { c: skin, detail: 2, warp: (x, y, z) => [x, y, z * (1 + y * 6)] })
      m.ball([0.0075, 0.021, 0.0145], { at: [0.0105, 0.004, 0.004], c: shade(skin, 0.8), detail: 2 })
      m.ball(0.0062, { at: [0.0125, -0.0275, 0.006], c: '#eef0fb', gloss: 0.9, detail: 1 })
    })

    // ---- her hair
    // dark at the top, browner towards the ends
    const tone = (x, y) => mix(hair, tips, smooth(0.0, -0.4, y))
    const C = [0.201, 0.197, 0.192]
    const part = -0.2
    // how far down the hair on her head comes, all the way round
    const low = (phi) => {
      const d = phi - part
      if (d < 0) return lerp(0.66, 2.1, smooth(0, 1.15, -d)) + 0.34 * smooth(1.2, 2.2, -d)
      return lerp(0.66, 1.36, smooth(0, 1.3, d)) + 1.08 * smooth(1.82, 2.2, phi)
    }
    m.skin(26, 10, (u, v) => {
      const phi = (0.5 - u) * 4.5
      const th = v * low(phi)
      const k = 1 - 0.1 * smooth(0.82, 1, v) + 0.01 * Math.cos(phi * 11.5) * smooth(0.2, 0.7, v) - 0.035 * Math.exp(-(((phi - part) / 0.1) ** 2)) * smooth(0.05, 0.3, v)
      const s = Math.sin(th)
      return [C[0] * k * s * Math.sin(phi), C[1] * k * Math.cos(th) + 0.006, C[2] * k * s * Math.cos(phi) - 0.014]
    }, { c: tone, flat: true, chip: 0.05, gloss: 0.4 })

    // down her back: one thick sheet, with ends of its own
    const wide = 1.36 // how far round it comes, from the middle of her back
    const fall = [[0.199, 0.02, 0.012], [0.176, 0.1, 0.096], [0.105, 0.184, 0.178], [0.0, 0.206, 0.206], [-0.12, 0.198, 0.186], [-0.23, 0.19, 0.166], [-0.32, 0.19, 0.178], [-0.4, 0.178, 0.206]]
    m.skin(40, 10, (u, v) => {
      const outer = u < 0.5
      const s = outer ? u * 2 : 2 - u * 2
      const q = lerp(wide, -wide, s)
      const [y, rx, rz] = curve(fall, v)
      const ends = 1 - 0.1 * Math.abs(Math.cos(q * 5.2)) * smooth(0.75, 1, v)
      const body = 0.03 * Math.sin(Math.PI * clamp(s, 0.02, 0.98)) ** 0.5 * smooth(0.3, 0.5, v) * (1 - smooth(0.76, 1, v) * 0.96)
      const ridge = 0.0075 * Math.cos(q * 11.5) * smooth(0.0, 0.4, v) * (1 - smooth(0.9, 1, v))
      const k = outer ? 1 + ridge / 0.18 : 1 - (body + 0.012) / 0.18
      return [Math.sin(q) * rx * k, y * ends, -Math.cos(q) * rz * k - 0.01]
    }, { c: tone, flat: true, chip: 0.07, gloss: 0.4 })

    const taper = (w, a = 0.12, b = 0.6) => (t) => w * (0.35 + 0.65 * smooth(0, a * 2.4, t)) * (1 - smooth(b, 1, t) * 0.97)
    const strand = (pts, w, o = {}) => lock(m, pts, taper(w, o.a, o.b), { c: tone, n: 14, ...o })
    // on the left it falls over her ear, and a strand of it over her shoulder
    strand([[-0.04, 0.192, 0.0], [-0.146, 0.144, 0.026], [-0.196, 0.03, 0.01], [-0.198, -0.1, -0.03], [-0.19, -0.22, -0.088], [-0.176, -0.37, -0.098]], 0.054)
    strand([[-0.042, 0.194, 0.048], [-0.126, 0.152, 0.09], [-0.186, 0.04, 0.066], [-0.198, -0.09, 0.034], [-0.2, -0.2, -0.016], [-0.2, -0.335, -0.05]], 0.046)
    strand([[-0.04, 0.188, 0.08], [-0.1, 0.153, 0.13], [-0.157, 0.05, 0.12], [-0.17, -0.07, 0.096], [-0.17, -0.17, 0.1], [-0.158, -0.25, 0.122], [-0.12, -0.3, 0.14], [-0.076, -0.292, 0.146]], 0.037, { n: 18, b: 0.6 })
    strand([[-0.1, 0.14, 0.12], [-0.17, 0.02, 0.1], [-0.184, -0.1, 0.082], [-0.188, -0.19, 0.084], [-0.182, -0.27, 0.1], [-0.194, -0.325, 0.112]], 0.026, { n: 14, b: 0.5 })
    // on the right it goes back behind her ear
    strand([[-0.036, 0.197, 0.0], [0.1, 0.17, 0.016], [0.184, 0.076, -0.022], [0.194, -0.04, -0.084], [0.186, -0.2, -0.112], [0.176, -0.372, -0.108]], 0.056)
    strand([[-0.038, 0.196, 0.046], [0.082, 0.172, 0.088], [0.168, 0.1, 0.066], [0.202, 0.034, -0.012], [0.2, -0.07, -0.07], [0.202, -0.2, -0.09], [0.206, -0.335, -0.072]], 0.04)
    // and the long strand in front of it
    strand([[-0.036, 0.189, 0.08], [0.038, 0.172, 0.138], [0.106, 0.096, 0.154], [0.138, -0.02, 0.134], [0.14, -0.135, 0.118], [0.146, -0.225, 0.126], [0.126, -0.315, 0.142], [0.078, -0.362, 0.15], [0.034, -0.352, 0.152]], 0.031, { n: 20, b: 0.62 })
    strand([[0.05, 0.164, 0.136], [0.122, 0.07, 0.142], [0.152, -0.05, 0.116], [0.156, -0.15, 0.106], [0.166, -0.23, 0.118], [0.16, -0.29, 0.128]], 0.02, { n: 14, b: 0.5 })

    if (glasses) m.at([0.004, 0.193, 0.083], { rx: -0.98, rz: 0.03 }, () => shades(m, { w: 0.3 }))
  })
}

const rgbOf = (c) => mix(c, c, 0)
