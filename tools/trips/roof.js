import { lerp } from '../../src/poly/kit.js'

// A skirt of roof round a storey: `W` across at its eaves, `w` where it meets the wall, `h` high.
export function roof(m, W, w, h, lift = 0.16, { tile = '#4f8370', rib = '#3c6a5a', edge: pale = '#e9d9bd', under = '#d9c3a0', tip = '#f0b93e' } = {}) {
  const edge = (s) => lift * Math.abs(s) ** 4
  for (let k = 0; k < 4; k++) m.at([0, 0, 0], { ry: (k * Math.PI) / 2 }, () => {
    const p = (u, v) => { const s = u * 2 - 1, q = lerp(W, w, v) / 2; return [s * q, h * v ** 1.35 + edge(s) * (1 - v) ** 2, q] }
    m.skin(Math.round(W * 9), 7, p, { c: tile, flat: true, chip: 0.08 })
    // ribs of tiles down it
    const n = Math.round(W * 4.5)
    for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * W; m.tube(Array.from({ length: 5 }, (_, j) => { const v = j / 4, q = lerp(W, w, v) / 2, s = Math.max(-1, Math.min(1, x / q)); const a = p((s + 1) / 2, v); return [a[0], a[1] + 0.008, a[2]] }), 0.018, { c: rib, sides: 5, n: 5 }) }
    // the eaves: a pale edge, and their underside
    m.tube(Array.from({ length: 15 }, (_, i) => { const a = p(i / 14, 0); return [a[0], a[1] - 0.035, a[2] - 0.01] }), 0.036, { c: pale, sides: 6, n: 28 })
    m.skin(14, 1, (u, v) => { const s = u * 2 - 1, q = lerp(w, W, v) / 2; return [s * q, -0.05 + edge(s) * v ** 2, q] }, { c: under })
    m.ball([0.05, 0.09, 0.05], { at: [W / 2 - 0.03, lift + 0.05, W / 2 - 0.03], c: tip, detail: 1, gloss: 0.8 })
  })
}
