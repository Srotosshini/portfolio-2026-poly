// Chengdu, the second photo: at night, watching the water come down the Tower of Vitality.
import { girl } from '../../src/poly/girl.js'
import { mix, mulberry } from '../../src/poly/kit.js'

export const atlas = 256
export const camera = { x: 0.05, y: 0.72, z: 4.3, lx: 0.05, ly: 0.9, fov: 26, day: 0.1, sun: 0 }
export const sky = ['#0b0c18', '#1c1b2c']
export const wet = { from: 0.8, how: 0.55 } // (the ground is wet: what stands above this line shows in it)
export const glow = [[0.012, 0.35], [0.045, 0.4]]
// drops on the lens
export function after(g) {
  for (const [x, y, r, a] of [[0.69, 0.11, 0.05, 0.16], [0.7, 0.36, 0.056, 0.18], [0.24, 0.44, 0.034, 0.1], [0.9, 0.3, 0.04, 0.06], [0.86, 0.7, 0.03, 0.06]]) {
    g.fillStyle = `rgba(214, 222, 240, ${a})`
    g.strokeStyle = `rgba(235, 240, 255, ${a * 0.8})`
    g.lineWidth = 0.0016
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
    g.stroke()
  }
}

export function build(m) {
  const rand = mulberry(12)
  m.box(14, 0.1, 12, { at: [0, -0.1, -4], c: '#23212b', r: 0.01, gloss: 0.9 })
  // the pool, a step up, with its curved black edge
  m.lathe([[3.4, 0], [3.46, 0.02], [3.46, 0.07], [3.4, 0.085], [3.3, 0.085], [3.28, 0.07], [0, 0.07]], { at: [0.9, 0, -4.1], c: '#181822', sides: 90, gloss: 0.9 })
  tower(m, rand, { x: 0.4, z: -2.1, r: 0.46, from: '#1f52ff', to: '#2fd4ff', rims: [0.5, 1.3, 2.1], k: 1 })
  tower(m, rand, { x: -0.72, z: -2.9, r: 0.27, from: '#ff6a1c', to: '#c8ec2c', rims: [0.42, 0.94, 1.46, 1.98, 2.5], k: 0.9 })
  tower(m, rand, { x: -1.5, z: -2.6, r: 0.3, from: '#8e42ff', to: '#cfc6ff', rims: [0.52, 1.2, 1.88, 2.56], k: 0.9 })
  tower(m, rand, { x: 1.72, z: -3.6, r: 0.26, from: '#27d06a', to: '#4fe0a0', rims: [0.5, 1.2, 1.9, 2.6], k: 0.55 })
  // lamps a long way off
  for (let i = 0; i < 16; i++) m.ball(0.012 + rand() * 0.016, { at: [-2 + rand() * 4.2, 0.14 + rand() * 0.16, -4.6 + rand() * 0.6], c: ['#ffd68a', '#fff0c8', '#ffb45c'][i % 3], glow: 1.1, detail: 1 })
  m.box(0.9, 0.018, 0.02, { at: [-0.28, 0.17, -3.9], c: '#ffe0a0', r: 0, glow: 1 })
  // light on her: warm from behind us, and what comes off the water
  m.light({ at: [-0.9, 1.7, 3.2], dir: [0.28, -0.35, -1], w: 0.9, h: 0.9, c: '#ffe6d0', power: 6.5, rays: 60 })
  m.light({ at: [0.4, 1.0, -1.5], dir: [0, -0.1, 1], w: 0.8, h: 1.6, c: '#3f86ff', power: 1.6, rays: 40 })
  m.light({ at: [-0.8, 1.0, -2.4], dir: [0.2, -0.1, 1], w: 0.5, h: 1.6, c: '#ff8a3c', power: 1.2, rays: 40 })
  m.at([0.12, 0, 0], { ry: Math.PI + 0.16 }, () => m.part('girl', [0, 0, 0], {}, () => girl(m, { wear: 'straps', dress: '#f7dfe0', arms: 'down', behind: true, glasses: false, hair: '#57382b', tips: '#7b5240', head: { rx: 0.1, ry: 0.12, rz: -0.07 } })))
}

// A dark round tower; at each of its rims water runs over a ring of light, and falls.
function tower(m, rand, { x, z, r, from, to, rims, k }) {
  m.at([x, 0, z], {}, () => {
    m.cyl(r * 0.97, r * 0.94, 3.6, { c: '#14141f', sides: 40, r: 0.01, gloss: 0.6 })
    const hue = (a) => mix(from, to, Math.sin(a) * 0.5 + 0.5)
    rims.forEach((y, j) => {
      const low = j ? rims[j - 1] : 0.08, h = y - low, n = 64
      m.lathe([[r * 0.95, y - 0.015], [r * 1.03, y - 0.015], [r * 1.03, y + 0.005], [r * 0.95, y + 0.005]], { c: '#1a1a26', sides: 40 })
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 1.1 - Math.PI * 0.55
        // brightest where the light skims past its sides
        const side = 0.5 + 0.5 * Math.abs(Math.sin(a)) ** 1.5
        const [px, pz] = [Math.sin(a) * r * 1.02, Math.cos(a) * r * 1.02], w = (r * Math.PI * 1.1) / n
        m.box(w * 1.05, 0.016, 0.012, { at: [px, y - 0.006, pz], ry: a, c: mix(hue(a), '#ffffff', 0.25), r: 0, glow: 1.5 * k * (0.5 + side * 0.5) })
        const long = h * 0.97, parts = 18, mine = 0.75 + rand() * 0.4
        for (let q = 0; q < parts; q++) {
          const t = q / parts, b = side * k * (0.72 * (1 - t) ** 3.2 + 0.03) * mine
          m.box(w * 1.06, long / parts, 0.006, { at: [px, y - 0.008 - (long * (q + 1)) / parts, pz], ry: a, c: hue(a).map((v) => v * 0.12), r: 0, glow: b / 0.12 })
        }
      }
    })
    // where it lands
    for (let i = 0; i < 90; i++) {
      const a = (rand() - 0.5) * Math.PI * 1.2, q = r * (1.03 + rand() * 0.2)
      m.ball(0.004 + rand() * 0.008, { at: [Math.sin(a) * q, 0.08 + rand() * 0.06 * rand(), Math.cos(a) * q], c: mix(hue(a), '#ffffff', 0.35), glow: 0.9 * k, detail: 1 })
    }
  })
}
