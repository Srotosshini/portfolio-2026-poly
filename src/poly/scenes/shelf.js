// The shelf itself, on its paper wall, with the loose things that stand on it
// (a jar of markers, a roll of tape) and her two cats on top. Pieni sits in the
// box that the shelf came in.
import { clamp, heart, lerp, lines, mix, shade } from '../kit.js'
import { HAND, carton, ginger, pieni } from '../props.js'
import { CREAM, DUST, WOOD, glow } from '../box.js'
import { BOARD, DEPTH, FRONT, LIP, SCALE, TOP, WIDTH, cells, shelves } from '../layout.js'
import { site } from '../../data/projects.js'

export const atlas = 1024

const WALL = -DEPTH
const OUT = WIDTH / 2 + BOARD // half as wide as all of it
const INK = '#1d2a5b'
const TAPE = '#f0e2b8'

export function build(m) {
  m.part('wall', [0, 0, 0], {}, () => wall(m)) // (its own, so the shelf can come out of its box in front of it)
  bookcase(m)
  m.at([1.82, shelves[1], -1.1], { ry: 0.3 }, () => jar(m))
  m.at([0.2, shelves[2], -0.95], { ry: 0.5 }, () => roll(m))
  m.at([-1.24, TOP, -0.63], { s: 0.86 }, () => ginger(m))
  m.at([3.75, TOP, -0.72], { s: 0.86, ry: -0.05 }, () => parcel(m))
}

// Only for working out the light: the boxes, as seen from outside. What colour
// their fronts are, and how much light comes out.
const fronts = {
  photography: ['#a3213a', 0],
  'creative-coding': ['#4a5590', 0.25, '#e6ecff'],
  games: ['#c9eee4', 0.8, '#ffe6ee'],
  about: ['#c9a79c', 1, '#ffd9c4'],
  design: ['#4d5186', 0.5, '#ffcf95'],
  research: ['#d8c3a0', 0.8, '#ffe2b4'],
}
export function around(m) {
  glow(m)
  const lip = LIP * SCALE
  for (const { id, x, y, turn, out: { w, h, d } } of cells) {
    const [c, power, light] = fronts[id]
    m.at([x, y, 0], { ry: turn }, () => {
      m.box(w, h, d + lip, { at: [0, 0, (lip - d) / 2], r: 0.12, c: (px, py, pz, nx, ny, nz) => (nz > 0.9 ? c : CREAM) })
      if (power) m.light({ at: [0, h / 2, lip + 0.012], dir: [0, 0, 1], w: w * 0.92, h: h * 0.86, c: light, power: w * h * 0.085 * power, rays: 28 })
    })
  }
}

// ---------------------------------------------------------------------- the wall

function wall(m) {
  const c = globalThis.__wall ?? '#fff3da'
  const xs = lines([-30, 30], [-OUT - 0.5, -OUT, OUT, OUT + 0.6, OUT + 1.2, OUT + 1.8, OUT + 2.4], { fine: 0.15, wide: 2.4, grow: 0.22 })
  const ys = lines([-12, 24], [-2.2, -1.6, -1, -0.4, 0, TOP - 0.3, TOP, TOP + 0.6, TOP + 1.2, TOP + 1.8], { fine: 0.15, wide: 2.4, grow: 0.22 })
  m.net(xs, ys, { at: [0, 0, WALL], c, gloss: 0.02, open: (x, y) => Math.abs(x) < OUT - 0.3 && y > 0.3 && y < TOP - 0.3 })

  // pencil lines from when it was put up: how high each board goes, and how wide it is
  const pencil = (x0, y0, x1, y1) => {
    const long = Math.hypot(x1 - x0, y1 - y0)
    const n = Math.max(1, Math.round(long / 0.9))
    for (let i = 0; i < n; i++) {
      const a = [lerp(x0, x1, i / n), lerp(y0, y1, i / n)]
      const l = long / n
      m.at([a[0], a[1], WALL + 0.004], { rz: Math.atan2(y1 - y0, x1 - x0) + (m.rand() - 0.5) * 0.012 }, () => {
        m.plane(l * (0.94 + m.rand() * 0.1), 0.018 + m.rand() * 0.014, { mid: true, at: [l / 2, (m.rand() - 0.5) * 0.014, 0], c: mix(c, '#8d8a84', 0.36 + m.rand() * 0.2) })
      })
    }
  }
  const far = OUT + 1.5
  for (const y of shelves)
    for (const s of [-1, 1]) {
      pencil(s * far, y, s * (OUT + 0.25), y)
      pencil(s * far, y - 0.14, s * far, y + 0.14)
    }
  for (const s of [-1, 1]) {
    pencil(s * OUT, TOP + 0.25, s * OUT, TOP + 0.95)
    pencil(s * OUT - 0.14, TOP + 0.95, s * OUT + 0.14, TOP + 0.95)
  }
  pencil(-OUT, TOP + 0.7, OUT, TOP + 0.7)
}

// ------------------------------------------------------------------ the bookcase

function bookcase(m) {
  const z = FRONT - DEPTH / 2
  // a grain that runs along each board, and a lighter edge in front
  const wood = (along, off) => (x, y, zz, nx, ny, nz) => {
    const [l, a] = along === 'x' ? [x, y + zz] : [y, x + zz]
    const c = mix(WOOD, '#dcae78', clamp(0.35 + 0.35 * Math.sin(l * 1.6 + off + Math.sin(l * 0.6 + a * 6 + off) * 2) + 0.12 * Math.sin(l * 4.9 + off * 3)))
    return nz > 0.5 ? mix(c, '#fbe0b4', 0.62) : c
  }
  const o = { r: 0.04, seg: 2, grid: 0.2, gloss: 0.3, bounce: DUST }
  shelves.forEach((y, i) => {
    const whole = i === 0 || i === shelves.length - 1
    if (whole) m.box(OUT * 2 + 0.06, BOARD, DEPTH, { ...o, at: [0, y - BOARD, z + 0.02], c: wood('x', i * 2.1 + 0.4) })
    else m.box(WIDTH + 0.02, BOARD, DEPTH, { ...o, at: [0, y - BOARD, z - 0.01], c: wood('x', i * 2.1 + 0.4), hide: 'left right back' })
  })
  for (const s of [-1, 1]) m.box(BOARD, TOP - BOARD + 0.04, DEPTH, { ...o, at: [s * (OUT - BOARD / 2), -0.02, z], c: wood('y', 3 + s), hide: 'top bottom back' })

  // its back: boards side by side (not where a box hides them)
  const back = FRONT - DEPTH + 0.02
  m.plane(WIDTH, TOP - BOARD, { at: [0, 0, back], c: '#a5794f', bounce: DUST })
  const n = 13, w = WIDTH / n
  const ys = lines([0, TOP - BOARD], shelves.flatMap((y) => [y, y - BOARD]), { fine: 0.14, wide: 0.4, grow: 0.3 })
  const hidden = (x, y) => cells.some((c) => Math.abs(x - c.x) < c.out.w / 2 - 0.55 && y > c.y && y < c.y + c.out.h - 0.55)
  for (let i = 0; i < n; i++) {
    const x = -WIDTH / 2 + w * (i + 0.5)
    const h = w / 2 - 0.008
    m.net([-h, -h / 3, h / 3, h], ys, { at: [x, 0, back + 0.012], c: '#d8a97a', vary: 0.05, gloss: 0.15, bounce: DUST, open: (px, py) => hidden(x + px, py) })
  }
}

// ---------------------------------------------------------------- loose things

// markers and highlighters, in a jar
export function jar(m) {
  m.lathe([[0, 0], [0.27, 0], [0.295, 0.03], [0.312, 0.64], [0.328, 0.655], [0.33, 0.735], [0.318, 0.75], [0.29, 0.75], [0.285, 0.1], [0, 0.1]], { c: '#fffaf2', sides: 16, flat: true, chip: 0.02, gloss: 0.45 })
  m.lathe([[0.3085, 0.44], [0.314, 0.56]], { c: '#8b97e8', sides: 16, flat: true, gloss: 0.4 })
  const marker = (c, long) => {
    m.cyl(0.058, 0.058, long, { c, sides: 10, r: 0.01, seg: 1, flat: true, chip: 0.03, gloss: 0.4 })
    m.cyl(0.0605, 0.0605, 0.1, { at: [0, long * 0.44, 0], c: '#fffdf8', sides: 10, r: 0, flat: true })
    m.cyl(0.07, 0.064, 0.33, { at: [0, long - 0.04, 0], c: shade(c, 0.86), sides: 10, r: 0.016, seg: 1, flat: true, chip: 0.03, gloss: 0.5 })
    m.box(0.026, 0.2, 0.02, { at: [0, long + 0.06, 0.075], c: shade(c, 0.74), r: 0.006, seg: 1 })
  }
  ;[['#2f4096', 0.8, 0.2], ['#ff74ab', 0.78, 1.45], ['#8b97e8', 0.82, 2.75], ['#e6f24e', 0.7, 4.0], ['#4cc07a', 0.74, 5.3]].forEach(([c, long, a]) =>
    m.at([Math.sin(a) * 0.12, 0.1, Math.cos(a) * 0.12], { ry: a }, () => m.at([0, 0, 0], { rx: 0.16 }, () => marker(c, long))),
  )
}

// masking tape, what the labels are made of
export function roll(m) {
  const [R, r, w] = [0.34, 0.185, 0.17]
  m.at([0, R, 0], { rx: Math.PI / 2 }, () => {
    const o = { sides: 28, flat: true, chip: 0.015 }
    m.lathe([[0.155, -w], [r, -w], [r, w], [0.155, w], [0.155, -w]], { ...o, c: '#c08a55' })
    const rings = [r, 0.235, 0.25, 0.3, 0.312, R]
    for (let i = 0; i + 1 < rings.length; i++) {
      const c = i % 2 ? shade(TAPE, 0.9) : TAPE
      m.lathe([[rings[i], -w], [rings[i + 1], -w]], { ...o, c })
      m.lathe([[rings[i + 1], w], [rings[i], w]], { ...o, c })
    }
    m.lathe([[R, -w], [R, w]], { ...o, c: TAPE })
  })
  // its end, come loose
  m.skin(6, 1, (u, v) => [0.02 + u * 0.36, 0.012 + 0.05 * Math.sin(u * 2.6), w - v * w * 2], { c: TAPE, flat: true, two: true, thick: 0.008 })
}

// The box the shelf came in. Pieni moved in at once.
export function parcel(m) {
  const [w, h, d] = [2.12, 0.82, 1.36]
  carton(m, {
    w, h, d, t: 0.035, c: '#dcae7c', px: 190, long: 0.56,
    flaps: { left: 122, right: 114, back: 12 },
    draw: (g, a, b) => {
      // tape
      g.fillStyle = '#e9c897'
      g.fillRect(a * 0.46, 0, a * 0.08, b)
      // the label
      const [x, y, lw, lh] = [a * 0.05, b * 0.2, a * 0.37, b * 0.68]
      g.save()
      g.translate(x, y)
      g.rotate(-0.02)
      g.fillStyle = '#fffdf6'
      g.beginPath()
      g.roundRect(0, 0, lw, lh, 5)
      g.fill()
      g.textBaseline = 'middle'
      g.fillStyle = INK
      // as big as fits
      const line = (text, size, most, tx, ty) => {
        g.font = `600 ${size}px ${HAND}`
        const long = g.measureText(text).width
        if (long > most) g.font = `600 ${(size * most) / long}px ${HAND}`
        g.fillText(text, tx, ty)
        return Math.min(long, most)
      }
      const end = line('to: you', lh * 0.32, lw * 0.6, lw * 0.07, lh * 0.2)
      line('from: ' + site.name.toLowerCase(), lh * 0.24, lw * 0.86, lw * 0.07, lh * 0.5)
      g.fillStyle = '#ef6f8f'
      const p = new Path2D()
      heart(lh * 0.26).forEach(([hx, hy], i) => p[i ? 'lineTo' : 'moveTo'](lw * 0.07 + end + lh * 0.24 + hx, lh * 0.18 - hy))
      g.fill(p)
      g.fillStyle = '#23232e'
      for (let k = 0, at = lw * 0.07; at < lw * 0.9; k++) {
        const t = 1 + ((k * 7) % 4)
        g.fillRect(at, lh * 0.67, t, lh * 0.24)
        at += t + 1.5 + ((k * 5) % 3)
      }
      g.restore()
      // the stamp
      g.save()
      g.translate(a * 0.765, b * 0.56)
      g.rotate(-0.07)
      g.strokeStyle = g.fillStyle = '#d2463f'
      g.lineWidth = 3
      g.beginPath()
      g.roundRect(-a * 0.17, -b * 0.23, a * 0.34, b * 0.46, 6)
      g.stroke()
      g.textAlign = 'center'
      line('FRAGILE', b * 0.25, a * 0.3, 0, -b * 0.07)
      line('handmade', b * 0.15, a * 0.3, 0, b * 0.125)
      g.textAlign = 'left'
      g.restore()
    },
  })
  m.at([0.06, 0, 0], {}, () => pieni(m, { h, z: d / 2 }))
}
