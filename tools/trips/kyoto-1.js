// Kyoto: in the mirrored room full of lamps at teamLab, taking a picture of herself.
import { girl } from '../../src/poly/girl.js'
import { mix, mulberry, smooth } from '../../src/poly/kit.js'
import { on } from './place.js'

export const atlas = 64
export const camera = { x: 0, y: 0.74, z: 4.2, lx: 0, ly: 0.72, fov: 26, day: 0.05, sun: 0 }
export const sky = ['#0d0403', '#1d0a05']
export const glow = [[0.006, 0.22], [0.03, 0.34]]
const at = on(camera)

export function build(m) {
  const rand = mulberry(31)
  // everything there is hangs over a mirror: it is all there again, upside down
  const both = (fn) => (fn(), m.at([0, 0, 0], { s: [1, -1, 1] }, fn))
  const lamps = []
  // far away, in rows upon rows
  for (let z = -0.9; z > -17; z -= 0.42 + -z * 0.028) {
    const wide = (4.2 - z) * 0.27, step = 0.46 + -z * 0.018
    for (let x = -wide; x < wide; x += step) {
      for (let n = 0; n < (z < -5 ? 3 : 2); n++) {
        const p = [x + (rand() - 0.5) * 0.5, 0.2 + rand() * (1.4 + -z * 0.12), z + (rand() - 0.5) * 0.5]
        if (p[2] > -2.6 && Math.abs(p[0]) < 0.42 && p[1] < 1.25) continue
        lamps.push([p, 0.075 + rand() * 0.018, Math.min(1, rand() ** 2.1 * 1.1)])
      }
    }
  }
  for (const [p, r, lit] of lamps) both(() => lamp(m, p, r, lit, p[2] > -4 ? 18 : 10))
  // and the ones close by
  for (const [x, y, z, r, lit] of [[0.1, 0.19, 1.5, 0.2, 0.2], [0.92, 0.06, 1.3, 0.17, 0.14], [0.82, 0.19, 0.5, 0.13, 0.2], [0.73, 0.23, 0.1, 0.11, 0.2], [0.66, 0.135, -0.6, 0.085, 0.95], [0.53, 0.07, -0.8, 0.09, 0.6], [0.27, 0.105, -0.5, 0.09, 0.5], [0.3, 0.385, 0.2, 0.085, 0.5], [0.255, 0.53, 0.1, 0.075, 0.42], [0.7, 0.535, 0.25, 0.08, 1], [0.8, 0.46, -0.1, 0.1, 0.45], [0.9, 0.57, 0.3, 0.085, 0.4], [0.1, 0.56, 0.2, 0.09, 0.3], [0.19, 0.66, -0.2, 0.08, 0.5]]) {
    const p = at(x, y, z)
    lamp(m, p.slice(0, 3), r, lit, 30)
    if (z < 0.4) m.at([0, 0, 0], { s: [1, -1, 1] }, () => lamp(m, p.slice(0, 3), r, lit, 24))
    if (lit > 0.4) m.light({ at: [p[0], p[1] - r * 0.7, p[2]], r: r * 0.8, c: '#ff9a5c', power: 1.1 * lit, rays: 30 })
  }
  // a dark post, and the edges of the mirrors
  both(() => m.cyl(0.035, 0.035, 2.6, { at: [-0.95, 0, -1.4], c: '#140806', sides: 10 }))
  for (const z of [-1, -2.6, -5]) m.box(9, 0.004, 0.006, { at: [0, 0, z], c: '#a8512e', r: 0, glow: 0.25, group: 0 })
  // what lights her
  m.light({ at: [0.9, 1.3, 2.2], dir: [-0.4, -0.25, -1], w: 0.8, h: 0.9, c: '#ffa873', power: 4.2, rays: 60 })
  m.light({ at: [-1.1, 0.9, 1.8], dir: [0.6, -0.1, -1], w: 0.6, h: 0.9, c: '#ff8a52', power: 2.4, rays: 50 })
  m.light({ at: [0.2, 1.7, -1.2], dir: [-0.1, -0.6, 1], w: 1, h: 0.5, c: '#ffc090', power: 3, rays: 50 })
  const me = () => girl(m, { wear: 'bows', dress: '#5a4c48', arms: 'camera', boots: '#1f1718', glasses: false, head: { ry: 0.02, rx: 0.06, rz: 0.1 } })
  m.at([0, 0, 0], { ry: -0.08 }, () => both(me))
}

// A lamp on its cord: a black cap, and frosted glass that goes clear at the bottom.
function lamp(m, [x, y, z], r, lit, sides) {
  const hot = mix(mix('#8f3f24', '#ff9a60', smooth(0, 0.6, lit)), '#ffe9cc', smooth(0.55, 1, lit))
  const glass = mix('#2a0f09', hot, 0.22)
  const tone = (a, b, c) => mix(glass, hot, smooth(-1.5 * r, -0.95 * r, b))
  m.at([x, y, z], {}, () => {
    const o = { c: tone, sides, glow: 0.2 + 0.95 * lit, group: 0, gloss: 0.9 }
    if (sides < 12) m.lathe([[r * 0.5, -r * 1.75], [r * 0.95, -r * 1.55], [r * 0.9, -r * 1.2], [r * 0.82, -r * 0.8], [r * 0.7, 0]], { ...o, crease: 180 })
    else m.lathe([[0, -r * 1.8], [r * 0.6, -r * 1.79], [r * 0.86, -r * 1.7], [r * 0.95, -r * 1.55], [r * 0.93, -r * 1.35], [r * 0.9, -r * 1.2], [r * 0.87, -r * 1.05], [r * 0.83, -r * 0.8], [r * 0.79, -r * 0.5], [r * 0.7, 0]], { ...o, crease: 180 })
    if (sides >= 12) m.lathe([[r * 0.9, -r * 1.68], [r * 0.975, -r * 1.56], [r * 0.93, -r * 1.5]], { c: '#ffc89c', sides, glow: 0.35 + 0.5 * lit, group: 0 })
    m.lathe([[r * 0.73, -r * 0.02], [r * 0.73, r * 0.08], [r * 0.6, r * 0.3], [r * 0.3, r * 0.48], [r * 0.08, r * 0.54], [r * 0.05, r * 0.8], [0, r * 0.8]], { c: '#150a09', sides, gloss: 0.5 })
    if (sides >= 12) m.cyl(0.0035, 0.0035, 2.6, { at: [0, r * 0.7, 0], c: '#2a120c', sides: 4, r: 0 })
  })
}
