// Her. Long dark hair, parted to one side and tucked behind one ear, a strand
// left out in front of it; a navy dress with puffed sleeves and buttons down
// the front; white socks, chunky trainers, a thin silver necklace.
// 1 unit tall, standing on y = 0, facing +z.
import { rect, heart, soften, curve, clamp, lerp, mix, shade, smooth, sub, cross, dot, scale, unit } from './kit.js'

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

// a plain dark shoe with a strap
function shoe(m, c) {
  m.box(0.082, 0.026, 0.15, { at: [0, 0, 0.016], c: shade(c, 0.6), r: 0.012 })
  m.ball([0.041, 0.034, 0.048], { at: [0, 0.034, 0.052], c, gloss: 0.7 })
  m.ball([0.038, 0.04, 0.042], { at: [0, 0.038, -0.02], c, gloss: 0.7 })
  m.tube([[-0.036, 0.05, 0.01], [-0.022, 0.078, 0.018], [0.022, 0.078, 0.018], [0.036, 0.05, 0.01]], 0.0065, { c, sides: 6, n: 9, gloss: 0.7 })
}

export function girl(m, { skin = '#bf866a', hair = '#2b1d1a', tips = '#4f352a', dress = '#404b85', glasses = true, waves = false, wear = 'dress', arms = 'peace', head = {}, pandas = false, behind = false, tied = false, kick = false, shoes = null, boots = null, band = null } = {}) {
  // (`behind`: she is seen from the back, so the hair there has to face that way)
  // (`tied`: hair gathered at her neck; `kick`: one foot up behind her; `shoes`, `boots`: their colour, if not her trainers; `band`: a hairband's)
  // (`wear`: her navy dress, or what she has on in one of her trip photos)
  const tang = wear === 'tang', checks = wear === 'gingham', straps = wear === 'straps', frills = wear === 'frills', cardigan = wear === 'cardigan', robe = wear === 'robe', bows = wear === 'bows', plaid = wear === 'plaid', layers = wear === 'layers'
  const cloth = plaid ? { c: '#ffffff', bounce: dress, uv: tartan(m, 1.1, 1, 11), chip: 0 } : frills ? { c: '#ffffff', bounce: dress, uv: dotted(m, dress), chip: 0 } : checks ? { c: '#ffffff', bounce: '#dbe7fb', uv: gingham(m, 1.1, 1, 54), chip: 0 } : {}
  const white = '#fffaf2'
  const navy = '#1f2754'
  const trim = tang ? mix(dress, '#8a6a4a', 0.16) : mix(dress, '#93a4f2', 0.12)
  const gold = '#f0c468'
  const nail = '#9c5b7c'

  // ---- legs, socks, trainers
  m.twice((side) => {
    const leg = (fn) => (kick && side > 0 ? m.at([0.004, 0.25, 0], { rx: 0.95, rz: -0.12 }, () => m.at([0, -0.25, 0], {}, fn)) : fn())
    if (boots) {
      m.cyl(0.046, 0.054, 0.2, { at: [0.058, 0.13, 0], c: skin, sides: 14, r: 0.01 })
      m.lathe([[0.034, 0.03], [0.042, 0.06], [0.05, 0.11], [0.056, 0.165], [0.057, 0.178], [0.05, 0.18], [0, 0.17]], { at: [0.058, 0, 0], c: boots, sides: 18, gloss: 0.75 })
      m.at([0.061, 0, 0], { ry: 0.2 }, () => {
        m.box(0.078, 0.022, 0.15, { at: [0, 0, 0.016], c: shade(boots, 0.6), r: 0.01 })
        m.ball([0.038, 0.036, 0.062], { at: [0, 0.036, 0.034], c: boots, gloss: 0.75 })
      })
      return
    }
    leg(() => {
    m.cyl(0.043, 0.049, 0.13, { at: [0.058, 0.13, 0], c: skin, sides: 12, r: 0.01 })
    m.lathe([[0.038, 0.06], [0.0435, 0.09], [0.0445, 0.098], [0.0435, 0.106], [0.0455, 0.118], [0.0455, 0.13], [0.0485, 0.134], [0.049, 0.144], [0.0465, 0.148], [0.04, 0.148]], { at: [0.058, 0, 0], c: '#ffffff', sides: 14, crease: 70 })
    m.at([0.061, 0, side > 0 ? 0.006 : -0.004], { ry: side > 0 ? 0.34 : 0.14 }, () => (shoes ? shoe(m, shoes) : trainer(m)))
    })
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
  if (tang) tulle(m, { round, gather })
  else if (cardigan) jeans(m, { round })
  else if (layers) {
    // a pleated skirt, and the end of her shirt over it
    m.lathe([[0.1, 0.252], [0.214, 0.243], [0.218, 0.249], [0.194, 0.3], [0.16, 0.345], [0.12, 0.385], [0.1, 0.398]], { c: shade(dress, 0.6), sides: 44, s: round, flat: true, chip: 0.05, warp: gather(22, 0.07, 0.42, 0.33) })
    const dip = (x, y, z) => [x, y + (0.04 * Math.exp(-((x / 0.03) ** 2)) * smooth(0, 0.06, z) - 0.012 * Math.exp(-(((Math.abs(x) - 0.055) / 0.03) ** 2)) * smooth(0, 0.06, z)) * smooth(0.37, 0.328, y), z]
    m.lathe([[0.193, 0.322], [0.198, 0.327], [0.186, 0.348], [0.158, 0.377], [0.122, 0.402]], { c: '#c3d9f6', sides: 80, s: round, crease: 180, warp: dip })
  }
  else if (bows) m.lathe([[0.1, 0.262], [0.222, 0.252], [0.226, 0.258], [0.205, 0.3], [0.168, 0.35], [0.126, 0.39], [0.108, 0.402]], { c: '#fff4e8', sides: 120, s: round, crease: 120, warp: gather(17, 0.07, 0.4, 0.29) })
  else if (robe) striped(m, { round, gather })
  else if (frills) peplum(m, { round, gather, cloth })
  else if (straps) m.lathe([[0.232, 0.212], [0.222, 0.25], [0.196, 0.305], [0.163, 0.352], [0.126, 0.39], [0.108, 0.402]], { c: dress, sides: 110, s: round, crease: 180, warp: gather(9, 0.065, 0.4, 0.28) })
  else {
  m.lathe([[0, 0.246], [0.186, 0.238], [0.205, 0.224]], { ...skirt, c: shade(dress, 0.7), warp: gather(16, 0.05, 0.4, 0.26) })
  m.lathe([[0.205, 0.222], [0.197, 0.262], [0.178, 0.318], [0.152, 0.366], [0.122, 0.398], [0.108, 0.402]], { ...skirt, c: dress, chip: 0.03, warp: gather(16, 0.05, 0.41, 0.28), ...cloth })
  }
  // a fitted waist, coming to a soft point in front
  const point = (x, y, z) => [x, y - 0.014 * smooth(0.05, 0.11, z) * smooth(0.43, 0.395, y), z]
  const waist = [[0.112, 0.388], [0.116, 0.396], [0.113, 0.42], [0.119, 0.452]]
  m.lathe(waist, { c: dress, sides: 24, s: round, flat: true, chip: 0.015, warp: point, ...cloth })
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
  if (straps) strapped(m, { dress, skin, round })
  else {
  m.lathe(chest, { c: dress, sides: 44, s: round, flat: true, chip: 0.03, warp: neck, ...cloth })
  m.tube(Array.from({ length: 24 }, (_, i) => {
    const q = (i / 24) * Math.PI * 2
    return [Math.sin(q) * 0.112, 0.496 + 0.024 * Math.sin(q) ** 2, Math.cos(q) * 0.112 * round[2]]
  }), (t) => 0.0078 + 0.0014 * Math.cos(t * Math.PI * 2 * 30), { closed: true, n: 90, sides: 6, c: trim })
  }
  // buttons
  if (tang) tangTop(m, { dress, round })
  else if (checks) bow(m, dress)
  else if (frills) ruffles(m, dress)
  else if (robe) robes(m, { dress, round })
  else if (plaid) collar(m)
  else if (layers) scooped(m, { dress, round, top: [[0.107, 0.496], [0.105, 0.505], [0.1015, 0.512], [0.097, 0.518], [0.085, 0.528], [0.07, 0.536], [0.056, 0.546]] })
  else if (cardigan || bows) knit(m, { dress, round, ribbons: bows, blue: bows ? '#fbe6d2' : '#cfe0f6', top: [[0.107, 0.496], [0.105, 0.505], [0.1015, 0.512], [0.097, 0.518], [0.085, 0.528], [0.07, 0.536], [0.056, 0.546]] })
  else if (!straps) for (const [y, r] of [[0.484, 0.1245], [0.461, 0.1225], [0.436, 0.109], [0.412, 0.1085]]) m.ball([0.0078, 0.0078, 0.0045], { at: [0, y, r * 0.93 + 0.002], c: navy, detail: 1, gloss: 0.7 })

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
  if (!straps && !frills && !cardigan && !robe && !bows && !layers) m.twice(() => {
    m.at([0.119, 0.492, 0], { rz: 0.72 }, () => {
      const puff = (x, y, z) => {
        const k = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 9) * (1 - (y / 0.05) ** 2 * 0.4)
        return [x * k, y, z * k]
      }
      if (checks || plaid) m.skin(28, 10, (u, v) => {
        const a = -u * Math.PI * 2, [r, y] = curve([[0.004, 0.05], [0.044, 0.043], [0.066, 0.016], [0.066, -0.012], [0.05, -0.036], [0.036, -0.046]].map((p) => [p[0], p[1], 0]), 1 - v)
        return puff(Math.cos(a) * r, y, Math.sin(a) * r)
      }, { ...cloth, uv: plaid ? tartan(m, 0.4, 0.15, 4) : gingham(m, 0.4, 0.15, 20) })
      else m.lathe([[0, 0.05], [0.022, 0.048], [0.044, 0.042], [0.06, 0.022], [0.064, 0.0], [0.058, -0.024], [0.044, -0.04], [0.036, -0.044]].reverse(), { c: dress, sides: 27, flat: true, chip: 0.04, warp: puff })
      m.lathe([[0.0385, -0.053], [0.0425, -0.05], [0.0425, -0.042], [0.0385, -0.039]], { c: trim, sides: 16, crease: 80 })
    })
  })
  // (or both out to her sides, hands on a railing behind her)
  // ('rest': only one of them, the other hanging)
  const leaning = () => {
    arm([[0.138, 0.468, 0.002], [0.235, 0.405, -0.02], [0.335, 0.365, -0.062]])
    m.at([0.36, 0.36, -0.068], { rz: -0.12, ry: 0.15 }, () => {
      m.ball([0.034, 0.02, 0.027], { c: skin })
      for (const [z, l] of [[-0.018, 0.05], [-0.005, 0.058], [0.008, 0.056], [0.02, 0.046]]) {
        m.tube([[0.018, 0.002, z], [0.018 + l * 0.6, 0.0, z * 1.25], [0.018 + l, -0.014, z * 1.35]], 0.0092, { c: skin, sides: 7, n: 5 })
        m.ball([0.0075, 0.004, 0.0062], { at: [0.02 + l, -0.0085, z * 1.35], rz: -0.6, c: '#8d2836', gloss: 0.9, detail: 1 })
      }
      m.tube([[0.004, 0, 0.018], [0.026, -0.002, 0.04], [0.04, -0.01, 0.046]], 0.0095, { c: skin, sides: 7, n: 4 })
    })
  }
  // ('lap': hands together in front of her; 'down': both just hanging)
  const hanging = () => {
    arm([[0.138, 0.468, 0.002], [0.184, 0.386, 0.008], [0.206, 0.3, 0.026]])
    m.at([0.209, 0.278, 0.03], { rz: 0.16 }, () => {
      m.ball([0.024, 0.034, 0.028], { c: skin })
      for (const z of [-0.014, 0, 0.014]) m.tube([[0.004, -0.014, z], [0.004, -0.046, z * 1.1]], 0.0088, { c: skin, sides: 7, n: 2 })
      m.ball([0.0105, 0.0185, 0.0115], { at: [-0.006, -0.002, 0.026], c: skin, detail: 1 })
    })
  }
  const folded = (side) => {
    arm([[0.138, 0.468, 0.002], [0.196, 0.385, 0.052], [0.15, 0.325, 0.15], [0.052, 0.298, 0.212]])
    m.at([0.026, 0.292 + side * 0.009, 0.222 + side * 0.012], { rz: 0.2, ry: 0.2 }, () => {
      m.ball([0.034, 0.021, 0.024], { c: skin })
      for (const y of [-0.015, -0.003, 0.009]) {
        m.tube([[-0.014, y, 0.01], [-0.044, y - 0.008, 0.012], [-0.06, y - 0.016, 0.002]], 0.0086, { c: skin, sides: 7, n: 5 })
        m.ball([0.005, 0.0052, 0.0035], { at: [-0.058, y - 0.014, 0.009], c: '#8d2836', gloss: 0.9, detail: 1 })
      }
    })
  }
  // ('heart': one hand up, making a little heart with two fingers; the other held out. Long sleeves)
  const sleeve = (pts) => {
    const [a, b] = pts.slice(-2), way = unit(sub(b, a)), on = (k) => b.map((v, i) => v + way[i] * k)
    m.tube(pts, (t) => lerp(0.049, 0.037, t), { c: dress, sides: 12, n: 14 })
    m.tube([on(-0.004), on(0.034)], (t) => lerp(0.037, 0.046, t), { c: '#cfe0f6', sides: 14, n: 2, cap: 0.2 })
  }
  const hearts = (side) => {
    if (side > 0) {
      sleeve([[0.126, 0.478, 0.002], [0.19, 0.395, 0.012], [0.252, 0.318, 0.04]])
      m.at([0.293, 0.272, 0.058], { rz: -0.75, ry: -0.2 }, () => {
        m.ball([0.034, 0.018, 0.027], { c: skin })
        for (const [z, l] of [[-0.02, 0.044], [-0.007, 0.054], [0.007, 0.054], [0.02, 0.044]]) m.tube([[0.016, 0, z], [0.02 + l * 0.6, 0.004, z * 1.5], [0.02 + l, 0.014, z * 1.8]], 0.0088, { c: skin, sides: 7, n: 5 })
        m.tube([[0.0, 0, 0.018], [0.02, 0.006, 0.04], [0.032, 0.014, 0.048]], 0.0095, { c: skin, sides: 7, n: 4 })
      })
      return
    }
    // (mirrored, so x is still away from her)
    sleeve([[0.126, 0.478, 0.002], [0.222, 0.388, 0.06], [0.236, 0.43, 0.14], [0.208, 0.49, 0.18]])
    m.at([0.19, 0.556, 0.203], { rz: 0.2 }, () => {
      m.ball([0.033, 0.034, 0.026], { c: skin })
      for (const x of [-0.016, 0.003, 0.021]) m.ball([0.0115, 0.0165, 0.012], { at: [x, -0.004, 0.02], c: shade(skin, 0.95), detail: 1 })
      m.tube([[-0.012, 0.018, 0.012], [-0.012, 0.042, 0.016], [0.01, 0.064, 0.018]], 0.0105, { c: skin, sides: 8, n: 6 })
      m.tube([[0.02, 0.014, 0.016], [0.016, 0.04, 0.024], [-0.008, 0.062, 0.026]], 0.0105, { c: skin, sides: 8, n: 6 })
      m.ball([0.0062, 0.0075, 0.004], { at: [-0.009, 0.062, 0.035], c: '#e9b9c4', gloss: 0.9, detail: 1 })
      m.at([0, 0.108, 0.02], { rz: 0.12 }, () => m.extrude(heart(0.062), 0.014, { at: [0, 0, -0.007], c: '#ff5f86', r: 0.006, gloss: 0.7, glow: 0.15, group: 0 }))
    })
  }
  // ('bridle': one hand up, holding on to a horse; wide sleeves, with fur round the ends)
  const reins = (side) => {
    if (side > 0) {
      m.tube([[0.122, 0.478, 0.002], [0.2, 0.39, 0.012], [0.236, 0.3, 0.04]], (t) => lerp(0.053, 0.068, t), { c: dress, sides: 14, n: 12, cap: 0.3 })
      m.tube([[0.212, 0.365, 0.02], [0.23, 0.318, 0.034]], 0.0705, { c: '#e2763f', sides: 14, n: 2, cap: 0.2 })
      fur(m, ring([0.24, 0.288, 0.044], 0.066, [0.36, -0.86, 0.28]), 0.024, 34, 3)
      m.ball([0.026, 0.034, 0.028], { at: [0.247, 0.25, 0.056], c: skin, detail: 2 })
      return
    }
    m.tube([[0.122, 0.478, 0.002], [0.2, 0.415, 0.07], [0.262, 0.42, 0.13]], (t) => lerp(0.053, 0.082, t), { c: dress, sides: 14, n: 12, cap: 0.2 })
    fur(m, ring([0.27, 0.425, 0.14], 0.08, [0.62, 0.2, 0.75]), 0.028, 46, 5)
    m.tube([[0.25, 0.42, 0.12], [0.31, 0.49, 0.19], [0.345, 0.6, 0.2], [0.372, 0.69, 0.195]], (t) => lerp(0.036, 0.027, t), { c: skin, sides: 10, n: 12 })
    m.at([0.378, 0.722, 0.196], { rz: -0.15 }, () => {
      m.ball([0.034, 0.036, 0.028], { c: skin })
      for (const y of [-0.021, -0.006, 0.009, 0.023]) m.tube([[-0.026, y, 0.014], [0.0, y + 0.002, 0.034], [0.028, y + 0.002, 0.02]], 0.0098, { c: skin, sides: 7, n: 5 })
      m.tube([[-0.02, 0.016, 0.02], [-0.01, 0.04, 0.026], [0.012, 0.046, 0.026]], 0.0105, { c: skin, sides: 7, n: 5 })
    })
  }
  // ('camera': one hand holding a camera up to her face, its elbow out; the other on her skirt)
  const snapping = (side) => {
    if (side < 0) {
      m.tube([[0.122, 0.478, 0.002], [0.192, 0.4, 0.03], [0.176, 0.325, 0.1]], (t) => lerp(0.05, 0.038, t), { c: dress, sides: 12, n: 14 })
      m.at([0.162, 0.293, 0.128], { rz: -0.45, rx: -0.3 }, () => {
        m.ball([0.026, 0.034, 0.02], { c: skin })
        for (const x of [-0.016, -0.005, 0.006, 0.017]) m.tube([[x, -0.016, 0.004], [x * 1.2, -0.05, 0.006]], 0.0085, { c: skin, sides: 7, n: 2 })
      })
      return
    }
    m.tube([[0.122, 0.478, 0.002], [0.232, 0.556, 0.05], [0.336, 0.66, 0.1], [0.29, 0.755, 0.165], [0.212, 0.782, 0.215]], (t) => lerp(0.05, 0.037, t), { c: dress, sides: 12, n: 22 })
    m.at([0.168, 0.79, 0.238], { rz: 0.1, ry: -0.35 }, () => {
      m.ball([0.034, 0.023, 0.027], { c: skin })
      for (const [z, l] of [[-0.016, 0.05], [-0.004, 0.058], [0.008, 0.058], [0.02, 0.05]]) m.tube([[-0.016, 0.004, z], [-0.016 - l * 0.7, -0.002, z + 0.006], [-0.02 - l, -0.026, z + 0.008]], 0.0095, { c: skin, sides: 7, n: 6 })
    })
    m.at([0.064, 0.672, 0.226], { rz: 0.06, ry: 0.06 }, () => {
      m.box(0.15, 0.088, 0.05, { c: '#2a2527', r: 0.014, gloss: 0.6 })
      m.box(0.05, 0.022, 0.036, { at: [-0.005, 0.084, 0.004], c: '#2a2527', r: 0.008, gloss: 0.6 })
      m.box(0.03, 0.06, 0.03, { at: [-0.066, 0.012, 0.02], c: '#3a3335', r: 0.012 })
      m.cyl(0.042, 0.04, 0.05, { at: [0.008, 0.044, 0.02], rx: Math.PI / 2, c: '#1c191b', sides: 26, r: 0.004, gloss: 0.7 })
      m.cyl(0.033, 0.033, 0.004, { at: [0.008, 0.044, 0.069], rx: Math.PI / 2, c: '#3a2230', sides: 24, r: 0.001, gloss: 1 })
      m.ball([0.01, 0.007, 0.003], { at: [-0.006, 0.058, 0.074], c: '#ffd9b4', glow: 0.5, detail: 1 })
    })
  }
  // ('cuffs': both hanging, in long sleeves with a frill of shirt at the ends)
  const frilled = (side) => {
    m.tube([[0.122, 0.478, 0.002], [0.188, 0.395, 0.012], [0.232, 0.315, 0.034]], (t) => lerp(0.05, 0.036, t), { c: dress, sides: 12, n: 14 })
    m.at([0.232, 0.315, 0.034], { rz: 0.5, rx: -0.24 }, () => {
      const wave = (x, y, z) => { const q = Math.atan2(z, x), k = 1 + 0.12 * Math.cos(q * 8) * smooth(0, -0.045, y); return [x * k, y, z * k] }
      m.lathe([[0.03, -0.046], [0.064, -0.05], [0.062, -0.044], [0.046, -0.016], [0.037, 0.004]], { c: '#c3d9f6', sides: 60, crease: 100, warp: wave })
    })
    m.at([0.262, 0.249, 0.05], { rz: 0.34 }, () => {
      m.ball([0.023, 0.034, 0.027], { c: skin })
      for (const z of [-0.016, -0.004, 0.008, 0.02]) m.tube([[0.002, -0.016, z], [0.006, -0.052, z * 1.25]], 0.0086, { c: skin, sides: 7, n: 2 })
      m.tube([[-0.006, 0.004, 0.02], [-0.014, -0.022, 0.034]], 0.0095, { c: skin, sides: 7, n: 2 })
    })
  }
  // ('wide': both flung out, one lower than the other)
  const flung = (side) => {
    const [a, b, turn] = side > 0 ? [[0.245, 0.4, 0.012], [0.338, 0.318, 0.03], -0.62] : [[0.265, 0.452, 0.01], [0.388, 0.428, 0.02], -0.14]
    arm([[0.138, 0.468, 0.002], a, b])
    m.at(b, { rz: turn }, () => {
      m.ball([0.034, 0.024, 0.026], { at: [0.022, 0, 0], c: skin })
      for (const [y, l] of [[-0.017, 0.044], [-0.006, 0.054], [0.005, 0.054], [0.016, 0.046]]) m.tube([[0.036, y, 0], [0.036 + l * 0.6, y * 1.5, -0.002], [0.036 + l, y * 2, 0.004]], 0.0088, { c: skin, sides: 7, n: 5 })
      m.tube([[0.012, 0.014, 0.004], [0.03, 0.034, 0.008], [0.044, 0.044, 0.01]], 0.0095, { c: skin, sides: 7, n: 4 })
    })
  }
  const both = { wide: flung, camera: snapping, cuffs: frilled, bridle: reins, rail: leaning, lap: folded, down: hanging, heart: hearts }[arms]
  if (both) m.twice(both)
  else arm([[-0.138, 0.468, 0.002], [-0.176, 0.386, 0.016], [-0.172, 0.31, 0.058]])
  if (!both) m.at([-0.171, 0.29, 0.066], { rz: 0.1 }, () => {
    m.ball([0.029, 0.035, 0.026], { c: skin })
    m.ball([0.0105, 0.0185, 0.0115], { at: [0.021, -0.002, 0.018], rz: 0.5, c: skin, detail: 1 })
  })
  // (waves: that arm is a part of its own, turning at the shoulder: 'girl-arm')
  const at = [0.138, 0.468, 0.004]
  const held = (fn) => (waves ? m.part('girl-arm', at, {}, () => m.at(at.map((v) => -v), {}, fn)) : fn())
  if (arms === 'rest') leaning()
  else if (!both) held(() => {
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
  m.at([0, 0.722, 0.004], { rz: 0.045, ...head }, () => {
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
    const fall = tied ? [[0.199, 0.02, 0.012], [0.176, 0.1, 0.096], [0.105, 0.184, 0.178], [0.0, 0.204, 0.204], [-0.085, 0.165, 0.18], [-0.15, 0.062, 0.135], [-0.2, 0.058, 0.142], [-0.27, 0.07, 0.172], [-0.34, 0.058, 0.2], [-0.41, 0.026, 0.222]] : band ? [[0.199, 0.02, 0.012], [0.176, 0.1, 0.096], [0.105, 0.184, 0.178], [0.0, 0.206, 0.206], [-0.13, 0.2, 0.2], [-0.27, 0.196, 0.23], [-0.41, 0.19, 0.275], [-0.53, 0.165, 0.31]] : [[0.199, 0.02, 0.012], [0.176, 0.1, 0.096], [0.105, 0.184, 0.178], [0.0, 0.206, 0.206], [-0.12, 0.198, 0.186], [-0.23, 0.19, 0.166], [-0.32, 0.19, 0.178], [-0.4, 0.178, 0.206]]
    m.skin(40, 10, (u, v) => {
      if (behind) u = 1 - u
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
    const strand = (pts, w, o = {}) => {
      if (band && pts[0][2] > 0.06) return // (held back by it)
      if (tied) {
        if (pts[0][2] > 0.06) return
        const side = Math.sign(pts.at(-1)[0])
        pts = [...pts.filter((p) => p[1] > -0.04), [side * 0.15, -0.085, -0.105], [side * 0.05, -0.14, -0.142]]
      }
      lock(m, pts, taper(w, o.a, o.b), { c: tone, n: 14, ...o })
    }
    // on the left it falls over her ear, and a strand of it over her shoulder
    strand([[-0.04, 0.192, 0.0], [-0.146, 0.144, 0.026], [-0.196, 0.03, 0.01], [-0.198, -0.1, -0.03], [-0.19, -0.22, -0.088], [-0.176, -0.37, -0.098]], 0.054)
    strand([[-0.042, 0.194, 0.048], [-0.126, 0.152, 0.09], [-0.186, 0.04, 0.066], [-0.198, -0.09, 0.034], [-0.2, -0.2, -0.016], [-0.2, -0.335, -0.05]], 0.046)
    strand([[-0.04, 0.188, 0.08], [-0.1, 0.153, 0.13], [-0.157, 0.05, 0.12], [-0.17, -0.07, 0.096], [-0.17, -0.17, 0.1], [-0.158, -0.25, 0.122], [-0.12, -0.3, 0.14], [-0.076, -0.292, 0.146]], 0.037, { n: 18, b: 0.6 })
    strand([[-0.1, 0.14, 0.12], [-0.17, 0.02, 0.1], [-0.184, -0.1, 0.082], [-0.188, -0.19, 0.084], [-0.182, -0.27, 0.1], [-0.194, -0.325, 0.112]], 0.026, { n: 14, b: 0.5 })
    // on the right it goes back behind her ear
    strand([[-0.036, 0.197, 0.0], [0.1, 0.17, 0.016], [0.184, 0.076, -0.022], [0.194, -0.04, -0.084], [0.186, -0.2, -0.112], [0.176, -0.372, -0.108]], 0.056)
    strand([[-0.038, 0.196, 0.046], [0.082, 0.172, 0.088], [0.168, 0.1, 0.066], [0.202, 0.034, -0.012], [0.2, -0.07, -0.07], [0.202, -0.2, -0.09], [0.206, -0.335, -0.072]], 0.04)
    // and the long strand in front of it (kept behind her shoulder when there is stitching to see)
    if (!tang && !robe) strand([[-0.036, 0.189, 0.08], [0.038, 0.172, 0.138], [0.106, 0.096, 0.154], [0.138, -0.02, 0.134], [0.14, -0.135, 0.118], [0.146, -0.225, 0.126], [0.126, -0.315, 0.142], [0.078, -0.362, 0.15], [0.034, -0.352, 0.152]], 0.031, { n: 20, b: 0.62 })
    strand([[0.05, 0.164, 0.136], [0.122, 0.07, 0.142], [0.152, -0.05, 0.116], [0.156, -0.15, 0.106], [0.166, -0.23, 0.118], [0.16, -0.29, 0.128]], 0.02, { n: 14, b: 0.5 })

    if (robe) {
      // what she wears on her forehead: gold, with coral and turquoise, and drops hanging from it
      const beads = ['#e8433a', '#f39a35', '#35b3ae', '#f6cf5a', '#d8344c', '#4fc3c0']
      for (let i = 0; i < 15; i++) {
        const x = -0.104 + i * 0.0149, y = 0.101 - 3.1 * x * x * 0.6
        on(x, y, 0.004, () => {
          m.ball([0.0095, 0.0095, 0.006], { c: gold, gloss: 0.85, detail: 1 })
          m.ball(0.0068, { at: [0, 0.0015, 0.006], c: beads[(i * 5) % 6], gloss: 0.8, detail: 1 })
          m.ball(0.0056, { at: [0.004, 0.0135, 0.003], c: beads[(i * 5 + 2) % 6], gloss: 0.8, detail: 1 })
          if (i % 2 === 0) {
            const l = 0.012 + 0.016 * Math.exp(-((x / 0.04) ** 2))
            m.tube([[0, -0.006, 0.003], [0, -0.006 - l, 0.005]], 0.0018, { c: gold, sides: 5, n: 1 })
            m.ball([0.0048, 0.0058, 0.0048], { at: [0, -0.01 - l, 0.005], c: beads[(i + 1) % 6], gloss: 0.8, detail: 1 })
          }
        })
      }
      on(0.0, 0.112, 0.006, () => {
        for (let i = 0; i < 8; i++) m.ball([0.0085, 0.0085, 0.005], { at: [Math.cos(i * 0.785) * 0.0145, Math.sin(i * 0.785) * 0.0145, 0], c: gold, gloss: 0.9, detail: 1 })
        m.ball([0.0115, 0.0115, 0.008], { at: [0, 0, 0.003], c: '#f0862d', gloss: 0.85, detail: 2 })
      })
      // paint on her cheeks
      m.twice(() => { for (const y of [-0.049, -0.06]) on(0.108, y, 0.0006, () => m.box(0.03, 0.0042, 0.0016, { mid: true, c: '#c8403c', r: 0.0007, seg: 1 })) })
      // an earring with a tassel, and a plait with ribbons in it
      m.at([0.196, -0.06, 0.012], {}, () => {
        for (const [y, c] of [[0, gold], [-0.013, '#e8433a'], [-0.026, gold], [-0.038, '#35b3ae']]) m.ball(0.0072, { at: [0, y, 0], c, gloss: 0.8, detail: 1 })
        m.lathe([[0.0165, -0.094], [0.0125, -0.066], [0.006, -0.048], [0, -0.046]], { c: '#7fb0a4', sides: 9, flat: true, chip: 0.1 })
      })
      const plait = [[-0.168, 0.0, 0.085], [-0.196, -0.12, 0.09], [-0.2, -0.21, 0.105], [-0.2, -0.3, 0.12], [-0.196, -0.42, 0.13], [-0.19, -0.54, 0.135]]
      for (let i = 0; i < 25; i++) {
        const t = i / 24, [x, y, z] = curve(plait, t), w = 0.031 * (1 - 0.35 * t)
        m.ball([w, w * 0.72, w * 0.8], { at: [x + (i % 2 ? 1 : -1) * w * 0.4, y, z + 0.002 * (i % 2)], rz: (i % 2 ? -1 : 1) * 0.75, c: mix(hair, tips, t * 0.6), detail: 2, gloss: 0.5 })
      }
      for (const [dx, c, l] of [[0.03, '#ef3f86', 0.6], [0.037, '#4fa9dd', 0.52], [0.044, '#e8433a', 0.64], [0.051, '#b65bd0', 0.48]])
        m.tube(Array.from({ length: 9 }, (_, i) => { const p = curve(plait, (i / 8) * l); return [p[0] + dx * (0.75 + i * 0.03), p[1], p[2] + 0.014 + 0.005 * Math.sin(i * 2 + dx * 90)] }), 0.0042, { c, sides: 5, n: 22 })
    }
    if (band) m.tube(Array.from({ length: 15 }, (_, i) => { const a = -1.62 + (i / 14) * 3.24; return [Math.sin(a) * 0.212, Math.cos(a) * 0.207 + 0.004, 0.03 + 0.02 * Math.cos(a)] }), 0.0115, { c: band, sides: 8, n: 40 })
    // a headband with two little pandas on it
    if (pandas) {
      m.tube(Array.from({ length: 13 }, (_, i) => { const a = -1.45 + (i / 12) * 2.9; return [Math.sin(a) * 0.211, Math.cos(a) * 0.208 + 0.004, 0.03] }), 0.0075, { c: '#1b1a20', sides: 6, n: 30 })
      for (const x of [-0.092, 0.092]) m.at([x, 0.222, 0.045], { rz: -x * 3, ry: x * 2, rx: -0.1 }, () => {
        m.ball([0.047, 0.043, 0.04], { c: '#ffffff', detail: 2 })
        m.twice(() => {
          m.ball([0.0175, 0.0175, 0.013], { at: [0.036, 0.036, 0], c: '#1b1a20', detail: 2 })
          m.ball([0.0125, 0.0065, 0.005], { at: [0.0165, 0.006, 0.0375], rz: -0.5, c: '#1b1a20', detail: 1 })
        })
        m.ball([0.0065, 0.0048, 0.005], { at: [0, -0.009, 0.0405], c: '#1b1a20', detail: 1 })
      })
    }
    if (glasses) m.at([0.004, 0.193, 0.083], { rx: -0.98, rz: 0.03 }, () => shades(m, { w: 0.3 }))
  })
}

// Her black top from Beijing: a stand-up collar, a slanted row of gold buttons, a
// silver fan stitched on one shoulder, a point at the front.
function tangTop(m, { dress, round }) {
  const gold = '#f3c860', thread = '#d8cfae'
  m.lathe([[0.1125, 0.488], [0.112, 0.5], [0.1065, 0.515], [0.09, 0.53], [0.066, 0.5415], [0.05, 0.552], [0.0475, 0.556], [0.048, 0.584], [0.044, 0.586]], { c: dress, sides: 32, s: round, crease: 60, gloss: 0.25 })
  m.tube(Array.from({ length: 20 }, (_, i) => [Math.sin((i / 20) * 6.2832) * 0.0475, 0.5845, Math.cos((i / 20) * 6.2832) * 0.0475 * 0.9]), 0.0026, { closed: true, n: 40, sides: 5, c: gold, gloss: 0.7 })
  // how far out her front is, at this height
  const out = (y) => lerp(0.05, 0.1235, smooth(0.578, 0.478, y)) - 0.0115 * smooth(0.45, 0.415, y)
  const front = (x, y, lift = 0.002) => [x, y, Math.sqrt(Math.max(0, (out(y) + 0.004) ** 2 - x * x)) * 0.9 + lift]
  // (the hem, over the skirt)
  const hem = (x, y, z) => {
    const k = Math.exp(-((x / 0.06) ** 2)) * smooth(0, 0.08, z) * smooth(0.4, 0.345, y)
    return [x, y - 0.05 * k, z * (1 + 0.42 * k)]
  }
  m.lathe([[0.176, 0.342], [0.182, 0.346], [0.158, 0.367], [0.132, 0.389], [0.118, 0.404], [0.114, 0.416]], { c: dress, sides: 40, s: round, flat: true, chip: 0.02, warp: hem, gloss: 0.25 })
  const line = [[0, 0.566], [-0.012, 0.53], [-0.02, 0.495], [-0.008, 0.455], [0.004, 0.42], [0.006, 0.39]]
  m.tube(line.map(([x, y]) => front(x, y)), 0.0022, { n: 24, sides: 5, c: thread, gloss: 0.6 })
  for (const [x, y] of line.slice(0, 5)) m.ball([0.0078, 0.0078, 0.005], { at: front(x, y, 0.004), c: gold, detail: 1, gloss: 0.8 })
  for (let i = 0; i < 11; i++) {
    const a = -1.5 + i * 0.3, l = 0.066 - Math.abs(i - 5) * 0.0022
    const [x, y] = [0.046, 0.468]
    m.tube([0, 0.5, 1].map((t) => front(x + Math.cos(a) * l * t * 0.72, y + Math.sin(a) * l * t, 0.0035)), (t) => lerp(0.0014, 0.0038, t), { n: 5, sides: 5, c: i % 2 ? '#efe7cd' : thread, gloss: 0.5 })
  }
}
// and the white tulle skirt under it: three layers, each a little shorter
function tulle(m, { round, gather }) {
  for (const [r, low, c, n, turn] of [[0.262, 0.218, '#e9ebf4', 19, 0.3], [0.252, 0.246, '#f6f6fb', 17, 0], [0.232, 0.276, '#ffffff', 18, 0.7]])
    m.lathe([[r, low], [r * 0.92, low + 0.04], [0.176, 0.318], [0.142, 0.35], [0.115, 0.385], [0.106, 0.402]], { c, sides: 120, s: round, ry: turn, crease: 180, warp: gather(n, 0.06, 0.345, 0.25) })
}

// Her clothes from Lijiang: a red robe with one black side, fur down the front of
// it, round the sleeves and for a belt, strings of beads, a striped skirt.
const ring = (at, r, way) => {
  const n = unit(way), s = unit(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), u = cross(n, s)
  return (t) => at.map((v, i) => v + (s[i] * Math.cos(t * 6.2832) + u[i] * Math.sin(t * 6.2832)) * r)
}
function fur(m, along, r, n, seed, colours = ['#cf9f63', '#b98550', '#dfb881', '#a8764a', '#e8cda0']) {
  const at = (k) => (((Math.sin(k * 127.1 + seed * 311.7) * 43758.5) % 1) + 1) % 1
  for (let i = 0; i < n; i++) {
    const p = along(i / n), q = [at(i) - 0.5, at(i + 0.3) - 0.5, at(i + 0.6) - 0.5]
    m.ball(r * 0.72, { at: p, c: colours[3], detail: 1 })
    // tufts all round it, hanging a little
    for (let h = 0; h < 7; h++) {
      const g = i * 7 + h, w = unit([at(g + 0.11) - 0.5, at(g + 0.37) - 0.62, at(g + 0.71) - 0.3]), l = r * (0.9 + at(g + 0.9) * 0.6)
      m.tube([0.3, 0.75, 1.15].map((k, j) => p.map((v, a) => v + q[a] * r * 0.5 + w[a] * l * k - (a === 1 ? l * 0.22 * j * j * 0.5 : 0))), (t) => r * 0.34 * (1 - t * 0.85), { c: colours[g % 5], sides: 5, n: 4 })
    }
  }
}
function striped(m, { round, gather }) {
  const uv = m.drawing(1.1, 1, 1000, (g, W, H) => {
    const s = ['#f3e7d2', '#2b2430', '#d2503a', '#2b2430', '#f3e7d2', '#3f8fc4', '#c93a55', '#f0d9b8', '#4a3548', '#4a3548', '#e9b0a0', '#3f8fc4']
    const w = W / 48
    for (let i = 0; i < 48; i++) (g.fillStyle = s[i % 12], g.fillRect(i * w, 0, w + 1, H))
  }, '#c9a596')
  m.lathe([[0.232, 0.06], [0.224, 0.14], [0.2, 0.25], [0.16, 0.35], [0.118, 0.402]], { c: '#ffffff', uv, sides: 96, s: round, ry: 0.4, crease: 180, warp: gather(12, 0.04, 0.4, 0.28) })
}
function robes(m, { dress, round }) {
  const black = '#2a2732', teal = '#3fb0b0'
  // how far out her front is at this height
  const out = (y) => lerp(0.058, 0.137, smooth(0.585, 0.475, y)) - 0.014 * smooth(0.45, 0.41, y)
  const front = (x, y, lift = 0) => [x, y, Math.sqrt(Math.max(0, out(y) ** 2 - x * x)) * 0.9 + lift]
  m.lathe([[0.121, 0.4], [0.124, 0.43], [0.134, 0.465], [0.1335, 0.485], [0.12, 0.51], [0.095, 0.53], [0.072, 0.543], [0.058, 0.553]], { c: (x, y, z) => rgbOf(x > 0.012 && z > -0.02 ? black : dress), sides: 72, s: round, crease: 180 })
  m.twice(() => m.ball([0.055, 0.052, 0.05], { at: [0.117, 0.476, 0.001], c: dress, detail: 3 }))
  // a pale yoke on one shoulder, a patterned piece under her chin
  m.skin(14, 6, (u, v) => { const x = lerp(-0.115, -0.02, u), y = lerp(0.505, 0.548, v) - 0.01 * (1 - u); return front(x * (1 - 0.45 * v), y, 0.0045) }, { c: '#f1e2c6', two: true, thick: 0.001 })
  m.lathe([[0.0545, 0.548], [0.053, 0.572], [0.047, 0.578]], { c: teal, sides: 28, s: [1, 1, 0.9], crease: 180 })
  const bib = m.drawing(0.1, 0.1, 2600, (g, W, H) => {
    g.fillStyle = '#c93a55'; g.fillRect(0, 0, W, H * 0.36)
    g.fillStyle = '#f6e2b8'
    for (let i = 0; i < 6; i++) (g.beginPath(), g.moveTo((i / 6) * W, H * 0.3), g.lineTo(((i + 0.5) / 6) * W, H * 0.08), g.lineTo(((i + 1) / 6) * W, H * 0.3), g.fill())
    g.fillStyle = '#3f7fc4'; g.fillRect(0, H * 0.36, W, H * 0.42)
    g.strokeStyle = '#f6f1e4'; g.lineWidth = W * 0.04
    g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo((i / 6) * W, H * (i % 2 ? 0.44 : 0.7)); g.stroke()
    g.fillStyle = '#f1e2c6'; g.fillRect(0, H * 0.78, W, H * 0.22)
  }, '#9c5a78')
  m.skin(12, 8, (u, v) => front(lerp(-0.044, 0.044, u), lerp(0.475, 0.553, v), 0.006), { c: '#ffffff', uv: bib, two: true, thick: 0.001 })
  // the fur: from behind her neck down one side, and across to her waist
  const path = [[0.075, 0.553, -0.02], [0.082, 0.54, 0.05], front(0.07, 0.505, 0.012), front(0.05, 0.465, 0.014), front(0.012, 0.43, 0.014), front(-0.03, 0.405, 0.014)]
  fur(m, (t) => curve(path, t), 0.031, 62, 1)
  fur(m, (t) => [Math.sin(t * 6.2832) * 0.126, 0.397, Math.cos(t * 6.2832) * 0.114], 0.0175, 64, 2, ['#8d7562', '#a58a70', '#77604f', '#bda184', '#695445'])
  // beads
  const colours = ['#e8303c', '#35b3ae', '#f4b63a', '#ef4f86', '#9fc6e8', '#e8303c', '#f3a12f']
  for (const [drop, wide, n, big] of [[0.425, 0.062, 25, 0.0095], [0.462, 0.054, 23, 0.0072]])
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * 2 - 1, y = lerp(drop, 0.552, Math.abs(a) ** 2.1), x = a * wide * (1 - 0.25 * Math.abs(a) ** 6)
      const k = big * (0.72 + 0.55 * (1 - Math.abs(a)) * (i % 3 === 0 ? 1.5 : 0.8))
      const [px, py, pz] = front(x, y, 0.012 + k * 0.6 + 0.02 * smooth(-0.02, 0.05, x) * smooth(0.56, 0.5, y))
      m.ball(k, { at: [px, py, pz], c: colours[i % 7], gloss: 0.85, detail: 2 })
    }
}

// Her navy cardigan from Guangzhou, a pale blue shirt collar over it, and jeans.
function jeans(m, { round }) {
  const c = '#7fa6d4'
  m.lathe([[0, 0.17], [0.118, 0.175], [0.142, 0.215], [0.145, 0.27], [0.136, 0.325], [0.118, 0.385]], { c, sides: 40, s: round, crease: 70 })
  m.twice(() => {
    m.cyl(0.062, 0.074, 0.2, { at: [0.062, 0.04, 0], c, sides: 16, r: 0.01 })
    m.tube([[0.03, 0.342, 0.12], [0.08, 0.327, 0.104], [0.117, 0.338, 0.066]], 0.0024, { c: '#5c84b6', sides: 5, n: 10 })
  })
  m.tube([[0, 0.36, 0.114], [0, 0.29, 0.1295], [0, 0.2, 0.128]], 0.0028, { c: '#5c84b6', sides: 5, n: 10 })
}
function knit(m, { dress, round, top, blue, ribbons, yoke = dress }) {
  const up = top.map(([r, y], i) => [r + 0.0055, y + 0.004 * (i / 6)])
  m.lathe([[0.121, 0.478], ...up], { c: yoke, sides: 32, s: [1, 1, 0.88], crease: 180 })
  m.twice(() => m.ball([0.052, 0.05, 0.047], { at: [0.117, 0.478, 0.001], c: dress, detail: 3 }))
  // open a little at the hem, in front
  const open = (x, y, z) => [x, y + 0.028 * Math.exp(-((x / 0.022) ** 2)) * smooth(0, 0.06, z) * smooth(0.4, 0.35, y), z]
  m.lathe([[0.146, 0.342], [0.15, 0.346], [0.147, 0.366], [0.13, 0.388], [0.115, 0.402], [0.112, 0.412]], { c: dress, sides: 60, s: round, crease: 180, warp: open })
  // (from Kyoto: tied shut with little ribbons)
  if (ribbons) for (const [y, z] of [[0.515, 0.101], [0.478, 0.114], [0.438, 0.112], [0.398, 0.117]]) m.at([0, y, z], { rx: y > 0.5 ? -0.5 : 0, s: 0.62 }, () => m.at([0, -0.484, -0.121], {}, () => bow(m, blue)))
  m.lathe([[0.054, 0.546], [0.052, 0.566], [0.046, 0.572]], { c: blue, sides: 28, s: [1, 1, 0.9], crease: 180 })
  m.twice(() => m.skin(10, 5, (u, v) => {
    // a wing of it, from beside her neck to a point in front
    const a = lerp(0.12, 1.75, u), w = lerp(0.052, 0.01, smooth(0.25, 1, u)) * v
    const r = 0.053 + w * 0.95
    return [Math.sin(a) * r + 0.01 * v * (1 - u), 0.569 - w * 0.78 - 0.004 * v, Math.cos(a) * r * 0.9 + 0.008 * v * (1 - u)]
  }, { c: blue, two: true, thick: 0.003 }))
}

// The same from Shibuya, but cut low and round at the front over a striped blue shirt.
function scooped(m, { dress, round, top }) {
  knit(m, { dress, round, top, blue: '#c3d9f6', yoke: '#c3d9f6' })
  m.lathe([[0.189, 0.347], [0.194, 0.352], [0.178, 0.374], [0.15, 0.398], [0.125, 0.426]], { c: dress, sides: 60, s: round, crease: 180 })
  const r = (y) => lerp(0.1345, 0.114, smooth(0.474, 0.512, y)) + 0.004
  const low = (a) => 0.452 + 0.046 * Math.abs(a / 0.86) ** 2.4
  const on = (a, y, out = 0) => [Math.sin(a) * (r(y) + out), y, Math.cos(a) * (r(y) + out) * 0.9]
  const uv = m.drawing(0.24, 0.07, 2400, (g, w, h) => {
    g.fillStyle = '#c3d9f6'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#86abdf'
    for (let x = 0; x < w; x += w / 30) g.fillRect(x, 0, w / 100, h)
  }, '#c3d9f6')
  m.skin(24, 8, (u, v) => { const a = (u * 2 - 1) * 0.86; return on(a, lerp(low(a), 0.512, v)) }, { c: '#ffffff', uv, bounce: '#c3d9f6' })
  m.tube(Array.from({ length: 21 }, (_, i) => { const a = (i / 10 - 1) * 0.9; return on(a, low(a) - 0.001, 0.003) }), 0.0062, { c: shade(dress, 0.86), sides: 7, n: 40 })
  // its buttons, and a little tie
  for (const y of [0.497, 0.475]) m.ball([0.0052, 0.0052, 0.003], { at: on(0, y, 0.001), c: '#e7c983', detail: 1, gloss: 0.9 })
  for (const [y, z] of [[0.425, 0.116], [0.398, 0.137], [0.37, 0.164]]) m.ball([0.006, 0.006, 0.004], { at: [0.004, y, z], c: '#e7b95a', detail: 1, gloss: 0.9 })
  m.at([0.006, 0.446, 0.122], { s: 0.75, rx: 0.25 }, () => m.at([0, -0.484, -0.121], {}, () => bow(m, shade(dress, 0.8))))
}

// Her red top from Chongqing: little dots, a frill round her shoulders, another
// tumbling down the front, and one at the hem; jeans under it.
function dotted(m, red) {
  return m.drawing(1.1, 1, 1000, (g, W, H) => {
    g.fillStyle = red
    g.fillRect(0, 0, W, H)
    const s = W / 34
    for (let j = 0; j * s < H; j++)
      for (let i = 0; i < 34; i++) {
        g.fillStyle = (i + j * 2) % 5 ? '#f58a8e' : '#3a0d14'
        if ((i + j) % 2) (g.beginPath(), g.arc((i + 0.5) * s, (j + 0.5) * s, s * 0.13, 0, 7), g.fill())
      }
  }, red)
}
function peplum(m, { round, gather, cloth }) {
  m.lathe([[0.15, 0.2], [0.152, 0.3], [0.13, 0.36], [0.108, 0.4]], { c: '#5d7fae', sides: 32, s: round })
  for (const [r, low, n, turn] of [[0.206, 0.292, 10, 0.4], [0.188, 0.322, 9, 0]])
    m.lathe([[r, low], [r * 0.93, low + 0.026], [0.146, 0.365], [0.118, 0.394], [0.108, 0.404]], { ...cloth, sides: 120, s: round, ry: turn, crease: 180, warp: gather(n, 0.085, 0.39, 0.31) })
}
function ruffles(m, red) {
  const wavy = (n, deep, a, b) => (x, y, z) => {
    const q = Math.atan2(z, x), t = smooth(a, b, y)
    return [x * (1 + deep * t * Math.cos(q * n)), y + 0.008 * t * Math.sin(q * n + 0.6), z * (1 + deep * t * Math.cos(q * n))]
  }
  for (const [pts, n, c, turn] of [
    [[[0.162, 0.442], [0.158, 0.46], [0.141, 0.488], [0.118, 0.507], [0.11, 0.509]], 13, shade(red, 0.86), 0.2],
    [[[0.152, 0.468], [0.148, 0.482], [0.134, 0.5], [0.117, 0.513], [0.108, 0.512]], 12, red, 0],
  ]) m.lathe(pts, { c, sides: 120, s: [1.2, 1, 0.94], ry: 0, crease: 180, warp: wavy(n, 0.06, 0.505, 0.45) })
  // the one down the front: folds from side to side as it falls
  const front = (x, y) => Math.sqrt(Math.max(0, lerp(0.117, 0.133, smooth(0.43, 0.475, y)) ** 2 - x * x)) * 0.9 + 0.2 * Math.max(0, 0.395 - y)
  for (const [x0, way, c] of [[-0.03, -1, red], [-0.022, 1, shade(red, 0.9)]])
    m.skin(6, 60, (u, v) => {
      const y = lerp(0.478, 0.33, v), w = 0.03 + 0.012 * Math.sin(v * 9)
      const x = x0 + way * u * w
      return [x, y + 0.012 * u * Math.sin(v * 44), front(x, y) + 0.006 + u * (0.012 + 0.013 * Math.sin(v * 44 + way))]
    }, { c, two: true, thick: 0.0015 })
}

// Her pale pink dress from Chengdu: a plain top, cut straight across, on wide straps.
function strapped(m, { dress, skin, round }) {
  m.lathe([[0.118, 0.448], [0.13, 0.464], [0.1315, 0.478], [0.126, 0.494], [0.1165, 0.5065], [0.107, 0.507]], { c: dress, sides: 40, s: round, crease: 70 })
  m.twice(() => {
    m.ball([0.036, 0.034, 0.034], { at: [0.124, 0.482, 0.001], c: skin, detail: 2 })
    const over = [[0.08, 0.482, 0.094], [0.08, 0.504, 0.077], [0.081, 0.5235, 0.047], [0.082, 0.537, 0.0], [0.081, 0.5235, -0.047], [0.08, 0.504, -0.077], [0.08, 0.482, -0.094]]
    m.skin(4, 24, (u, v) => {
      const [x, y, z] = curve(over, v)
      const s = u * 2 - 1
      return [x + s * 0.0185, y - 0.009 * s * Math.abs(s) * 0.6 + 0.002 * (1 - s * s), z]
    }, { c: dress, two: true, thick: 0.003 })
  })
}

// Her checked dress from Universal Studios: the cloth (`across` checks over a
// piece `w` by `h`), and the bow at the neck of it.
function gingham(m, w, h, across) {
  return m.drawing(w, h, w > 1 ? 1000 : 1500, (g, W, H) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(96, 146, 232, 0.5)'
    const s = W / across
    for (let x = 0; x < W; x += s) g.fillRect(x, 0, s / 2, H)
    for (let y = 0; y < H; y += s) g.fillRect(0, y, W, s / 2)
  }, '#dbe7fb')
}
// Her tartan dress from Shinjuku, `across` checks over a piece `w` by `h`; and its wide white collar.
function tartan(m, w, h, across) {
  return m.drawing(w, h, w > 1 ? 1000 : 1500, (g, W, H) => {
    g.fillStyle = '#26407c'
    g.fillRect(0, 0, W, H)
    const s = W / across
    const stripes = (k, c) => {
      g.fillStyle = c
      for (const [a, b] of k) {
        for (let x = 0; x < W; x += s) g.fillRect(x + a * s, 0, b * s, H)
        for (let y = 0; y < H; y += s) g.fillRect(0, y + a * s, W, b * s)
      }
    }
    stripes([[0.52, 0.4]], 'rgba(14, 24, 60, 0.5)')
    stripes([[0.1, 0.05], [0.3, 0.05]], 'rgba(158, 196, 240, 0.75)')
    stripes([[0.7, 0.035]], 'rgba(158, 196, 240, 0.45)')
  }, '#26407c')
}
function collar(m) {
  m.lathe([[0.1, 0.508], [0.1, 0.516], [0.094, 0.522]], { c: '#fffdf8', sides: 30, s: [1, 1, 0.9], crease: 180 })
  m.twice(() => m.skin(22, 6, (u, v) => {
    const a = lerp(0.1, 1.9, u), w = 0.078 * v * (1 - 0.3 * Math.exp(-((u / 0.08) ** 2))), lace = 0.005 * v * v * Math.cos(u * 70)
    const r = 0.094 + w * 0.92 + lace
    return [Math.sin(a) * r, 0.534 - w * 0.66 - 0.008 * v * v, Math.cos(a) * r * 0.9]
  }, { c: '#fffdf8', two: true, thick: 0.004 }))
}
function bow(m, c) {
  m.at([0, 0.484, 0.121], { rx: -0.1 }, () => {
    m.twice(() => {
      m.tube([[0.002, 0, 0.002], [0.02, 0.014, 0.008], [0.04, 0.012, 0.006], [0.038, -0.006, 0.006], [0.018, -0.006, 0.006]], 0.0042, { closed: true, n: 24, sides: 6, c })
      m.tube([[0.001, 0, 0.004], [0.012, -0.022, 0.006], [0.015, -0.05, -0.003]], (t) => lerp(0.004, 0.003, t), { n: 8, sides: 6, c })
    })
    m.ball([0.0075, 0.0075, 0.006], { at: [0, 0.001, 0.005], c, detail: 2 })
  })
}

const rgbOf = (c) => mix(c, c, 0)
