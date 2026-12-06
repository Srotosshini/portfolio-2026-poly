// The light that tools/bake.mjs works out, and how it is kept in a file.
//
// For every spot on a model there are three lights, so that each can be turned
// up and down on its own:   0  the day (the sky, and sunlight that has bounced)
//                           1  the lamps in the box
//                           2  the sun itself (the window's shape is cut out of
//                              it when drawing, see look.js)
// A light is what a white surface there would send back: 1 is as bright as paper
// in the open.
export const SETS = 3

// Outside the boxes: where the sun is, and what you would see looking away from
// the shelf. `lobes` are brighter places in that: [direction, how tight, colour].
export const day = {
  sun: { to: unit([-0.56, 0.6, 0.86]), soft: 0.055, color: [1, 0.86, 0.66], bounce: 0.34 },
  sky: {
    up: [0.86, 0.9, 1.06],
    level: [0.74, 0.76, 0.94],
    down: [0.62, 0.5, 0.46],
    lobes: [[unit([-0.75, 0.42, 0.75]), 5, [0.95, 0.92, 0.95]], [unit([0.7, 0.3, 0.9]), 4, [0.16, 0.2, 0.36]]],
  },
}

function unit(v) {
  const l = Math.hypot(...v)
  return v.map((x) => x / l)
}

export function skyLight(x, y, z, out, { up, level, down, lobes } = day.sky) {
  const t = Math.min(1, Math.abs(y) * 1.5) ** 0.8
  const b = y > 0 ? up : down
  out[0] = level[0] + (b[0] - level[0]) * t
  out[1] = level[1] + (b[1] - level[1]) * t
  out[2] = level[2] + (b[2] - level[2]) * t
  for (const [d, k, c] of lobes) {
    const e = Math.max(0, x * d[0] + y * d[1] + z * d[2])
    if (!e) continue
    const p = e ** k
    out[0] += c[0] * p
    out[1] += c[1] * p
    out[2] += c[2] * p
  }
  return out
}

// ---- in a file: how many spots, the brightest of each set, then one byte per
// colour. Bytes are square roots (dark things keep their detail), green first
// and red and blue as their distance from it, each as the step from the last:
// that leaves mostly zeros and ones for gzip.

export function pack(data, count) {
  const head = new ArrayBuffer(8 + SETS * 4)
  const view = new DataView(head)
  view.setUint32(0, 0x3154494c, true) // 'LIT1'
  view.setUint32(4, count, true)
  const body = new Uint8Array(count * SETS * 3)
  let at = 0
  for (let s = 0; s < SETS; s++) {
    const all = []
    for (let i = 0; i < count; i++) all.push(Math.max(data[i * SETS * 3 + s * 3], data[i * SETS * 3 + s * 3 + 1], data[i * SETS * 3 + s * 3 + 2]))
    all.sort((a, b) => a - b)
    const most = Math.max(1e-4, all[Math.floor(count * 0.9992)] ?? 0)
    view.setFloat32(8 + s * 4, most, true)
    const q = [0, 1, 2].map((c) => Uint8Array.from({ length: count }, (_, i) => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, data[i * SETS * 3 + s * 3 + c]) / most)))))
    for (const pick of [(i) => q[1][i], (i) => q[0][i] - q[1][i], (i) => q[2][i] - q[1][i]]) {
      let last = 0
      for (let i = 0; i < count; i++) {
        const v = pick(i) & 255
        body[at++] = (v - last) & 255
        last = v
      }
    }
  }
  const out = new Uint8Array(head.byteLength + body.length)
  out.set(new Uint8Array(head))
  out.set(body, head.byteLength)
  return out
}

// back to bytes a graphics card can use: for each spot, r g b _ for each set
export function unpack(buffer) {
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== 0x3154494c) throw new Error('not a light file')
  const count = view.getUint32(4, true)
  const most = Array.from({ length: SETS }, (_, s) => view.getFloat32(8 + s * 4, true))
  const body = new Uint8Array(buffer, 8 + SETS * 4)
  const sets = []
  let at = 0
  for (let s = 0; s < SETS; s++) {
    const rgb = new Uint8Array(count * 4)
    for (const c of [1, 0, 2]) {
      let last = 0
      for (let i = 0; i < count; i++) {
        last = (last + body[at++]) & 255
        rgb[i * 4 + c] = c === 1 ? last : (last + rgb[i * 4 + 1]) & 255
      }
    }
    sets.push(rgb)
  }
  return { count, most, sets }
}

export async function fetchLight(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  return unpack(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
