// Guangzhou: on the shopping street, with the tree that is clipped into a heart.
import { girl } from '../../src/poly/girl.js'
import { heart, mulberry } from '../../src/poly/kit.js'

export const atlas = 1024
export const camera = { x: 0, y: 0.72, z: 3.3, lx: 0, ly: 0.92, fov: 27, day: 0.95, sun: 1.6 }

export function build(m) {
  const rand = mulberry(4)
  // the paving, and the bumpy line through it
  m.box(12, 0.1, 12, { at: [0, -0.1, -5], c: '#aeb4bd', r: 0.01 })
  for (let j = 0; j < 22; j++) for (let i = 0; i < 12; i++) m.box(0.245, 0.006, 0.195, { at: [-1.9 + i * 0.25 + (j % 2) * 0.12, 0, 0.4 - j * 0.2], c: ['#b6bcc5', '#a7adb7', '#bfc4cc'][Math.floor(rand() * 3)], r: 0.003, seg: 1 })
  heartTree(m, rand)
  // paler trees along the street
  for (const [x, z, s] of [[-1.5, -4.6, 1], [-0.95, -5.2, 1.1], [1.12, -4.1, 0.85], [-1.95, -3.9, 0.9]]) m.at([x, 0, z], { s }, () => {
    m.cyl(0.06, 0.045, 0.6, { c: '#8a6a50', sides: 8 })
    for (let i = 0; i < 12; i++) m.ball(0.16 + rand() * 0.09, { at: [(rand() - 0.5) * 0.62, 0.72 + rand() * 0.55, (rand() - 0.5) * 0.4], c: ['#9ccb5f', '#86bb54', '#b2d873'][i % 3], detail: 1, flat: true, chip: 0.06 })
  })
  m.at([0.95, 0, -5], { ry: -0.42 }, () => arcade(m))
  m.at([1.72, 0, -3.3], { ry: -0.5 }, () => block(m))
  signs(m)
  car(m)
  // a dark fence, and roses in stone pots
  m.at([1.0, 0, -1.25], { ry: 1.0 }, () => {
    for (const y of [0.1, 0.32, 0.42]) m.box(2.6, 0.022, 0.02, { at: [0.2, y, 0], c: '#2f323c', r: 0.004 })
    for (let i = 0; i < 27; i++) m.box(0.014, 0.34, 0.014, { at: [-1.1 + i * 0.1, 0.08, 0], c: '#2f323c', r: 0 })
    for (let i = 0; i < 5; i++) (m.box(0.06, 0.5, 0.06, { at: [-1.1 + i * 0.65, 0, 0], c: '#2f323c', r: 0.008 }), m.ball(0.04, { at: [-1.1 + i * 0.65, 0.53, 0], c: '#2f323c', detail: 1 }))
  })
  for (const [x, z, s] of [[0.78, -0.35, 1], [0.8, -1.25, 0.9]]) m.at([x, 0, z], { s }, () => {
    m.lathe([[0.1, 0], [0.11, 0.03], [0.07, 0.06], [0.08, 0.1], [0.17, 0.17], [0.21, 0.24], [0.225, 0.245], [0.225, 0.275], [0.19, 0.28], [0, 0.27]], { c: '#d3b7a4', sides: 22 })
    for (let i = 0; i < 16; i++) m.ball(0.06 + rand() * 0.04, { at: [(rand() - 0.5) * 0.3, 0.3 + rand() * 0.15, (rand() - 0.5) * 0.28], c: ['#4f9048', '#63a755', '#3f7c3d'][i % 3], detail: 1, flat: true })
    for (let i = 0; i < 9; i++) { const a = rand() * 6.28; m.ball(0.026, { at: [Math.cos(a) * 0.17, 0.34 + rand() * 0.16, Math.sin(a) * 0.12 + 0.08], c: ['#f0503f', '#ff8a6a', '#ef3f58'][i % 3], detail: 1, flat: true }) }
  })
  // people out shopping
  for (const [x, z, top, legs, s, hat] of [[-1.08, -1.2, '#4d8fe0', '#3a5fae', 1, 0], [-0.74, -1.75, '#33363f', '#3c5070', 0.98, '#8a8f62'], [-0.92, -2.15, '#4b6a4c', '#3a3f4c', 1, '#b8b48e'], [-0.2, -2.0, '#b9a6ea', '#5d6b8a', 0.95, 0], [-0.46, -2.6, '#33497a', '#b9b4ab', 1, 0], [-1.3, -3.2, '#e59ab0', '#59627a', 0.95, 0], [0.42, -3.1, '#f2c95a', '#4c5a7a', 0.95, 0]])
    m.at([x, 0, z], { s: s * 0.9, ry: rand() - 0.5 }, () => {
      m.twice((side) => (m.tube([[0.038, 0.28, 0], [0.042, 0.14, side * 0.02], [0.042, 0.03, side * 0.05]], 0.033, { c: legs, sides: 8, n: 4 }), m.ball([0.035, 0.022, 0.055], { at: [0.043, 0.02, side * 0.05 + 0.015], c: '#f3f1ec', detail: 1 }), m.tube([[0.075, 0.5, 0], [0.115, 0.4, -side * 0.02], [0.11, 0.3, -side * 0.04]], 0.026, { c: top, sides: 8, n: 4 }), m.ball(0.023, { at: [0.11, 0.275, -side * 0.045], c: '#dfae8c', detail: 1 })))
      m.cyl(0.085, 0.075, 0.28, { at: [0, 0.26, 0], c: top, sides: 12, r: 0.04 })
      m.ball(0.082, { at: [0, 0.625, 0], c: '#e2b290', detail: 2 })
      m.ball([0.088, 0.066, 0.088], { at: [0, 0.655, -0.014], c: hat || '#2a201e', detail: 2 })
      if (hat) m.ball([0.06, 0.012, 0.05], { at: [0, 0.64, 0.075], c: hat, detail: 1 })
    })
  m.at([0.26, -0.11, 0.24], { ry: -0.1, s: 1.12 }, () => girl(m, { wear: 'cardigan', dress: '#2c3a6e', arms: 'heart', head: { ry: -0.04, rx: 0, rz: 0.12 } }))
}

function heartTree(m, rand) {
  const S = 2.04, edge = heart(S, 60)
  const deepIn = (x, y) => {
    let d = 9, is = false
    edge.forEach(([ax, ay], i) => {
      const [bx, by] = edge[(i + 1) % edge.length], [ex, ey] = [bx - ax, by - ay]
      const t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
      d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t))
      if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) is = !is
    })
    return is ? d : -d
  }
  m.at([-0.2, 1.56, -2.7], {}, () => {
    m.extrude(heart(S * 0.97, 60), 0.26, { at: [0, 0, -0.1], c: '#2f6230', r: 0.05 })
    const leaves = (x, y, d, r) => {
      const z = 0.1 + 0.4 * Math.min(1, d / 0.42) ** 0.5, up = y * 0.42 + 0.5 + (rand() - 0.5) * 0.42
      m.ball([r, r * 0.88, r], { at: [x, y, z * (0.86 + rand() * 0.2)], ry: rand() * 6, c: up > 0.82 ? '#82bf55' : up > 0.55 ? '#63a649' : up > 0.28 ? '#4b8c3f' : '#3a7437', detail: 1, flat: true, chip: 0.1, vary: 0.1 })
    }
    // round its edge first, evenly, so the heart is clear; then all over
    for (let i = 0; i < 150; i++) {
      const [a, b, t] = [edge[Math.floor((i / 150) * 60)], edge[(Math.floor((i / 150) * 60) + 1) % 60], ((i / 150) * 60) % 1]
      leaves(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.02, 0.055 + rand() * 0.018)
    }
    for (let n = 0; n < 620; ) {
      const x = (rand() - 0.5) * S, y = (rand() - 0.58) * S, d = deepIn(x, y)
      if (d > 0.035) (leaves(x, y, d, 0.06 + rand() * 0.035), n++)
    }
  })
  m.at([-0.18, 0, -2.75], {}, () => {
    const bark = { c: '#6b5242', sides: 9, n: 8, flat: true, chip: 0.08 }
    m.tube([[-0.02, 0, 0], [-0.05, 0.4, 0], [-0.16, 0.85, 0.05]], (t) => 0.13 - 0.05 * t, bark)
    m.tube([[0.05, 0, 0.03], [0.06, 0.4, 0.04], [0.17, 0.85, 0.05]], (t) => 0.12 - 0.045 * t, bark)
    m.tube([[-0.15, 0, 0.05], [-0.1, 0.3, 0.04], [-0.03, 0.8, 0.08]], (t) => 0.07 - 0.02 * t, bark)
    m.cyl(0.36, 0.34, 0.05, { c: '#c2b6a8', sides: 24, r: 0.015 })
  })
}

// White, with brick pillars, and shops under the first floor.
function arcade(m) {
  const W = 4.4
  m.box(W, 1.15, 0.8, { at: [0, 0.6, -0.4], c: '#f6efe6', r: 0.01 })
  m.box(W, 0.6, 0.5, { at: [0, 0, -0.6], c: '#8f7a72', r: 0.005 })
  m.box(W + 0.06, 0.05, 0.9, { at: [0, 1.72, -0.38], c: '#fffaf2', r: 0.01 })
  m.box(W + 0.02, 0.05, 0.06, { at: [0, 1.22, 0.01], c: '#e6d9ca', r: 0.006 })
  for (let i = 0; i < 11; i++) {
    const x = -2.1 + i * 0.42
    m.box(0.085, 0.62, 0.12, { at: [x, 0, 0], c: '#c96a4e', r: 0.008 })
    m.box(0.06, 0.6, 0.05, { at: [x, 0.62, 0.01], c: '#c96a4e', r: 0.006 })
    for (const q of [0.14, 0.28]) m.box(0.1, 0.24, 0.03, { at: [x + q, 0.84, 0], c: '#7f99a8', r: 0.004, seg: 1, gloss: 0.8, vary: 0.15 })
    m.box(0.26, 0.05, 0.07, { at: [x + 0.21, 0.74, 0.02], c: '#fbf7ef', r: 0.008, seg: 1 })
    m.box(0.07, 0.11, 0.03, { at: [x + 0.21, 1.42, 0], c: '#a58f80', r: 0.004, seg: 1 })
    m.box(0.3, 0.12, 0.03, { at: [x + 0.21, 0.44, -0.33], c: ['#e8443f', '#f2b53c', '#4f9fd0', '#f27f9c'][i % 4], r: 0.006 })
  }
}
function block(m) {
  m.box(1.5, 3.6, 1.6, { at: [0.35, 0, -0.8], c: '#f7f0e6', r: 0.01 })
  for (let j = 0; j < 6; j++) {
    const y = 0.75 + j * 0.46
    m.box(1.56, 0.1, 0.14, { at: [0.35, y - 0.14, 0.02], c: '#fffaf2', r: 0.01 })
    for (let i = 0; i < 6; i++) m.box(0.12, 0.23, 0.03, { at: [-0.3 + i * 0.2, y, 0], c: '#6f8496', r: 0.004, seg: 1, gloss: 0.8, vary: 0.15 })
  }
  for (let i = 0; i < 5; i++) m.box(0.1, 0.55, 0.12, { at: [-0.34 + i * 0.34, 0, 0.03], c: '#e9ddd0', r: 0.01 })
}
function signs(m) {
  const c = '#39414f'
  m.at([-1.08, 0, -2.5], {}, () => {
    m.cyl(0.022, 0.018, 1.5, { c, sides: 10, r: 0.004 })
    m.ball([0.035, 0.05, 0.035], { at: [0.01, 1.52, 0], c, detail: 2 })
    for (const [text, y, w, h, x] of [['Teemall', 0.96, 0.46, 0.115, 0.12], ['步行街', 0.8, 0.36, 0.09, 0.08], ['天河城', 1.2, 0.5, 0.2, -0.26]]) {
      const uv = m.drawing(w, h, 620, (g, W, H) => {
        g.fillStyle = c
        g.fillRect(0, 0, W, H)
        g.fillStyle = '#e9edf4'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `800 ${H * (text === 'Teemall' ? 0.78 : 0.7)}px "Microsoft YaHei", "Noto Sans SC", sans-serif`
        g.fillText(text, W / 2, H * 0.52, W * 0.88)
      }, c)
      m.box(w, h, 0.03, { at: [x, y, 0.01], c, r: 0.006 })
      m.skin(1, 1, (u, v) => [x - w / 2 + 0.006 + u * (w - 0.012), y + 0.006 + v * (h - 0.012), 0.0262 + 0.001], { c: '#ffffff', uv })
    }
    m.box(0.16, 0.16, 0.16, { at: [0, 0, 0], c: '#2f323c', r: 0.015 })
    for (let i = 0; i < 7; i++) m.ball(0.065, { at: [((i * 37) % 10) * 0.012 - 0.05, 0.2 + i * 0.03, ((i * 53) % 10) * 0.012 - 0.04], c: '#5c9d45', detail: 1, flat: true })
  })
}
function car(m) {
  m.at([0.98, 0, -2.45], { ry: -0.95 }, () => {
    m.box(0.78, 0.2, 0.36, { at: [0, 0.07, 0], c: '#f7f8f6', r: 0.05, seg: 3, gloss: 0.6 })
    m.box(0.66, 0.22, 0.33, { at: [-0.05, 0.24, 0], c: '#f7f8f6', r: 0.06, seg: 3, gloss: 0.6 })
    m.box(0.03, 0.13, 0.27, { at: [0.275, 0.29, 0], rz: 0.12, c: '#8fb0c0', r: 0.01, gloss: 0.9 })
    for (const z of [0.168, -0.168]) m.box(0.42, 0.11, 0.012, { at: [-0.04, 0.31, z], c: '#8fb0c0', r: 0.005, gloss: 0.9 })
    m.box(0.5, 0.045, 0.37, { at: [-0.06, 0.18, 0], c: '#46b98a', r: 0.005 })
    for (const x of [-0.24, 0.24]) for (const z of [0.16, -0.16]) m.cyl(0.07, 0.07, 0.06, { at: [x, 0.07, z - 0.03], rx: Math.PI / 2, c: '#2b2d35', sides: 14, r: 0.012 })
    for (const z of [0.12, -0.12]) m.ball([0.015, 0.025, 0.032], { at: [0.39, 0.17, z], c: '#fff3c8', detail: 1, gloss: 0.9 })
  })
}
