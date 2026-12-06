// What more than one box is made of: floors, walls, curtains, handwriting.
import { clamp, mix, shade } from './kit.js'
import { HAND } from './props.js'

// floorboards, running towards you, up to the front edge of a box
export function planks(m, w, d, c, { n = 13, under = shade(c, 0.5), grid = 0.1, gloss = 0.3, gap = 0.007 } = {}) {
  m.floor(w, d, { at: [0, -0.02, -d / 2], c: under, grid: 0.2 })
  const bw = w / n
  for (let i = 0; i < n; i++) {
    const cut = 0.35 + m.rand() * (d - 0.7)
    let z = 0.04
    for (const len of [cut, d + 0.04 - cut]) {
      m.box(bw - gap, 0.04, len - gap, { at: [-w / 2 + bw * (i + 0.5), -0.04, z - len / 2], c, vary: 0.07, r: 0.006, seg: 1, hide: 'bottom back', gloss, grid })
      z -= len
    }
  }
}

// The inside of a box: three walls and a ceiling, plain.
export function walls(m, w, h, d, { back, side = back, ceiling = side, grid = 0.12 }) {
  m.plane(w, h, { at: [0, 0, -d], c: back, grid })
  m.twice(() => m.plane(d, h, { at: [-w / 2, 0, -d / 2], ry: Math.PI / 2, c: side, grid }))
  m.floor(w, d, { at: [0, h, -d / 2], rx: Math.PI / 2, c: ceiling, grid: grid * 1.4 })
}

// Cloth that hangs in folds, from x = 0 to `w`, standing on y = 0 and facing you.
// Its folds come `deep` forward. `low` and `high` cut a strip out of it, and
// `out` holds that strip in front of the rest.
export function drape(m, w, h, { folds = 8, deep = 0.07, c = '#c2263f', dark = shade(c, 0.6), rows = 7, low = 0, high = h, out = 0, sharp = 0.7, ...o } = {}) {
  const z = foldAt(folds, deep, sharp)
  m.skin(folds * 4, rows, (u, v) => [u * w, low + v * (high - low), z(u) + out], {
    c: (x, y, zz) => mix(dark, c, clamp((zz - out) / (deep * 0.75))),
    flat: true, chip: 0.025, ...o,
  })
}
export const foldAt = (folds, deep, sharp = 0.7) => (u) => deep * Math.abs(Math.sin(Math.PI * folds * u)) ** sharp

// her handwriting, in the middle of (x, y) and never wider than `max`
export function write(g, text, x, y, size, colour, max = x * 1.86, weight = 600) {
  g.font = `${weight} ${size}px ${HAND}`
  const long = g.measureText(text).width
  if (long > max) g.font = `${weight} ${(size * max) / long}px ${HAND}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = colour
  g.fillText(text, x, y + size * 0.04)
  g.textAlign = 'left'
}

export function roundRect(g, c, x, y, w, h, r) {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
export function disc(g, c, x, y, r, r2 = r) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, r, r2, 0, 0, 7)
  g.fill()
}
export function poly(g, c, ...pts) {
  g.fillStyle = c
  g.beginPath()
  pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
  g.closePath()
  g.fill()
}
