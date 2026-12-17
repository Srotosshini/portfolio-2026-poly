// What every box on the shelf has: a thick, soft rim, open at the front, and its
// name on a strip of masking tape. The floor of a box is at y = 0, its opening
// at z = 0.
import { rect } from './kit.js'
import { HAND } from './props.js'
import { BOARD, DEPTH, FRONT, LIP, SCALE, T, TOP, WIDTH, cell, cells, place, shelves } from './layout.js'

export const CREAM = '#fff2dd'
export const WOOD = '#ecc798' // the shelf
export const DUST = '#d9c5ad' // (and what it adds to light that bounces off it: less orange)

export function rim(m, w, h, d, c = CREAM) {
  const depth = d + T + LIP
  m.rim(rect(w + T * 2, h + T * 2, 0.15, 8), rect(w + 0.012, h + 0.012, 0.02, 8), depth, { at: [0, h / 2, -d - T], c, r: 0.032, seg: 3, width: T - 0.006, floor: depth - 0.1, deep: 6 })
}

// its name, over the bottom edge on the left
export function tape(m, text, w, { c = '#ecdfb4', ink = '#1d2a5b', long = 1.5, h = 0.36, off = 0.22, up = 0, turn = 0.014 } = {}) {
  const ends = 8
  const end = (side) => Array.from({ length: ends + 1 }, (_, i) => [side * (long / 2 + (i % 2 ? 0.011 : -0.013)), side * h * (i / ends - 0.5)])
  const r = 0.003
  const uv = m.drawing(long, h, 330, (g, a, b) => {
    for (let i = 0; i < a; i += 3) {
      g.fillStyle = `rgba(120, 84, 20, ${0.03 + ((i * 7919) % 17) / 190})`
      g.fillRect(i, 0, 1 + ((i * 31) % 3), b)
    }
    const size = b * 0.62, most = a * 0.86
    g.font = `600 ${size}px ${HAND}`
    const l = g.measureText(text).width
    if (l > most) g.font = `600 ${(size * most) / l}px ${HAND}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = ink
    g.fillText(text, a / 2, b / 2 + size * 0.04)
    g.textAlign = 'left'
  })
  m.extrude([...end(1), ...end(-1)], 0.014, { at: [-w / 2 - T + long / 2 + off, -T - 0.045 + up, LIP + 0.03], rz: turn, c, r, seg: 1, uv, crease: 1 })
}

// ---- only for working out the light

// The shelf's own boards, plainly.
export function carcass(m) {
  const z = FRONT - DEPTH / 2
  const o = { r: 0, c: DUST }
  for (const y of shelves) m.box(WIDTH + BOARD * 2, BOARD, DEPTH, { ...o, at: [0, y - BOARD, z] })
  for (const s of [-1, 1]) m.box(BOARD, TOP, DEPTH, { ...o, at: [(s * (WIDTH + BOARD)) / 2, 0, z] })
  m.plane(WIDTH, TOP, { at: [0, 0, FRONT - DEPTH + 0.02], c: DUST })
}

// A warm light under every board, so that it is not gloomy in there.
export function glow(m) {
  for (const y of shelves.slice(1)) m.light({ at: [0, y - BOARD - 0.02, -0.5], dir: [0, -0.75, -0.66], w: WIDTH - 0.4, h: 0.3, c: '#ffd9a8', power: 3.4, rays: 40 })
}

// The place a box stands in, around its own 0, 0, 0: the shelf, and the other boxes.
export function niche(m, id) {
  const me = cell(id)
  m.at(place(me).map((v) => -v / SCALE), { s: 1 / SCALE }, () => {
    carcass(m)
    glow(m)
    for (const c of cells) if (c !== me && c.y === me.y) m.box(c.out.w, c.out.h, c.out.d, { at: [c.x, c.y, -c.out.d / 2], r: 0, c: CREAM })
  })
}
