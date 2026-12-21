// Creative coding, low-poly: a little collector's cabinet. Five podiums rise from
// her first semester to the newest. Each has a booster pack under a square glass
// cover, lit from inside, with some of its cards fanned out behind it.
import * as THREE from 'three'
import { circle, lerp, rect, shade, smooth } from '../kit.js'
import { niche, rim, tape } from '../box.js'
import { cell } from '../layout.js'
import { planks } from '../parts.js'
import { fit, letter } from '../type.js'
import { CARD, PICTURE, cardsOf, chaseOf, pack, slab } from '../cards.js'
import { packs } from '../packs.js'
import { around8, toy } from '../fun.js'
import { boxes } from '../../data/projects.js'
import { sets as SETS } from '../../data/sets.js'
import { sketches, words } from '../../data/sketches.js'

const { w: W, h: H, d: D } = cell('creative-coding')
export const atlas = 2048

const C = {
  velvet: '#1e5a63', // a jewel-box teal: dark, so every pack and card stands out
  wood: '#d9a066',
  woodDark: '#a8703f',
  ivory: '#fff4e2',
  gold: '#f2c35a',
  glass: '#cfdcff',
  ink: '#1d2a5b',
  paper: '#fffaf0',
}

const sets = [...SETS].sort((a, b) => a.order - b.order) // oldest first: the lowest podium
const n = sets.length
const STEP = 0.725
const podX = (i) => (i - (n - 1) / 2) * STEP
const podTop = (i) => 0.2 + 0.2 * i
const packH = (i) => 0.435 + 0.157 * (i / (n - 1)) ** 1.3
const packW = (i) => packH(i) * 0.66
const POD = { w: 0.62, d: 0.6, z: -0.8 }
const CASE = { w: 0.56, d: 0.52 }
const caseH = (i) => packH(i) + 0.26
const PACK_Z = POD.z + 0.07
const LEAN = -0.1
const PLAQUE = [0.46, 0.1]
const ENGRAVED = { caps: true, track: 0.12, weight: 700 }
const capital = (t) => t[0].toUpperCase() + t.slice(1)

export function build(m) {
  frame(m)
  velvet(m)
  planks(m, W, D, '#c08b5c', { n: 12, gloss: 0.35 })
  ceiling(m)
  sets.forEach((set, i) => {
    m.at([podX(i), 0, POD.z], {}, () => podium(m, set, i))
    m.part('pack-' + i, [podX(i), podTop(i) + 0.03, PACK_Z], {}, () => m.at([0, 0, 0], { rx: LEAN }, () => pack(m, set, [packW(i), packH(i)], i)))
    cover(m, i)
  })
  sign(m)
  tent(m)
  m.part('binder', [1.47, 0, -0.27], { rx: -0.2, ry: -0.08 }, () => binder(m))
  // the room's own light, from the front
  m.light({ at: [0, H - 0.04, -0.08], dir: [0, -0.5, -0.86], w: W - 0.4, h: 0.06, c: '#e3e6ff', power: 1.1, rays: 40 })
  tape(m, boxes.find((b) => b.id === 'creative-coding').label, W, { long: 1.62, turn: 0.016, off: 0.3 })
}

export const around = (m) => niche(m, 'creative-coding')

// a wooden cabinet, with a moulding along the top
function frame(m) {
  rim(m, W, H, D, C.wood)
  const z = 0.02
  m.box(W + 0.34, 0.19, 0.12, { at: [0, H - 0.04, z], c: C.wood, r: 0.03, seg: 3, grid: 0.14, gloss: 0.3 })
  m.box(W + 0.42, 0.05, 0.15, { at: [0, H + 0.15, z + 0.01], c: shade(C.wood, 1.06), r: 0.02, seg: 2, grid: 0.2, gloss: 0.3 })
  m.box(W + 0.22, 0.016, 0.014, { at: [0, H + 0.04, z + 0.062], c: C.gold, r: 0.005, seg: 1, grid: 0.3, gloss: 0.8 })
}

// Tufted velvet: diamonds puffed up between buttons. (Each row of them starts
// half a diamond up from the last, so they fit together with no gaps.)
const clampTo = (v, a, b) => Math.min(b, Math.max(a, v))
function velvet(m) {
  const cells = (w, h, place) => {
    const [nx, ny] = [Math.round(w / 0.3), Math.round(h / 0.36)]
    const [dx, dy] = [w / nx, h / ny]
    for (let j = -1; j < 2 * ny; j++)
      for (let i = 0; i <= nx; i++) {
        const [x, y] = [-w / 2 + i * dx + (j & 1 ? dx / 2 : 0), (j * dy) / 2]
        if (x > w / 2 + 1e-6) continue
        const at = (a, b) => [clampTo(x + a, -w / 2, w / 2), clampTo(y + b, 0, h), 0]
        const ring = [at(0, 0), at(dx / 2, dy / 2), at(0, dy), at(-dx / 2, dy / 2)]
        const mid = [clampTo(x, -w / 2, w / 2), clampTo(y + dy / 2, 0, h), 0.034]
        if (ring.every((p) => p[1] >= h - 1e-6) || ring.every((p) => p[1] <= 1e-6)) continue
        place(() => {
          for (let k = 0; k < 4; k++) {
            const [a, b] = [ring[k], ring[(k + 1) % 4]]
            if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6) m.facets([mid, a, b], [[0, 1, 2]], { c: C.velvet, vary: 0.04 })
          }
          if (x > -w / 2 + 0.01 && x < w / 2 - 0.01 && y > 0.01 && y < h - 0.01) m.ball(0.013, { at: [x, y, 0.006], c: C.gold, detail: 0, flat: true, gloss: 0.8 })
        })
      }
  }
  cells(W, H, (fn) => m.at([0, 0, -D], {}, fn))
  m.twice(() => cells(D, H, (fn) => m.at([-W / 2, 0, -D / 2], { ry: Math.PI / 2 }, fn)))
}

// a wooden ceiling, with a little spotlight over each podium
function ceiling(m) {
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: C.woodDark, grid: 0.2 })
  sets.forEach((_, i) => {
    const [x, z] = [podX(i), -0.36]
    m.at([x, H, z], {}, () => {
      m.cyl(0.05, 0.05, 0.018, { at: [0, -0.018, 0], c: C.gold, sides: 14, r: 0.006, seg: 1, flat: true, gloss: 0.8 })
      m.cyl(0.034, 0.034, 0.004, { at: [0, -0.021, 0], c: '#fff3d4', sides: 14, r: 0, glow: 2.2 })
    })
    m.light({ at: [x, H - 0.03, z], dir: [0, -0.86, -0.5], w: 0.07, h: 0.07, c: '#ffe7bf', power: 0.32 + 0.04 * i, rays: 30, halo: 0.08, haloC: '#7a5a2a' })
  })
}

// ------------------------------------------------------------------------ podiums

// A brass plaque: the semester, engraved, and under it what else there is to
// say (where it was, or that it is lost). Every plaque has its semester at
// the same size.
function plaque(m, set) {
  const [pw, ph] = PLAQUE
  const ink = '#5a3d12'
  m.extrude(rect(pw, ph, 0.016, 2), 0.01, { c: C.gold, r: 0.004, seg: 1, gloss: 0.85 })
  m.card(pw - 0.03, ph - 0.03, 520, (g, a, b) => {
    g.fillStyle = '#f6d27a'
    g.fillRect(0, 0, a, b)
    g.strokeStyle = 'rgba(90, 61, 18, 0.45)'
    g.lineWidth = b * 0.035
    g.strokeRect(b * 0.08, b * 0.08, a - b * 0.16, b * 0.84)
    const size = fit(g, sets.map((s) => s.name), b * 0.46, a * 0.8, ENGRAVED)
    const more = set.sealed ? words.lost : set.place
    if (!more) return letter(g, set.name, a / 2, b * 0.5, size, ink, ENGRAVED)
    letter(g, set.name, a / 2, b * 0.36, size, ink, ENGRAVED)
    letter(g, more, a / 2, b * 0.72, size * 0.64, ink, { ...ENGRAVED, weight: 600, max: a * 0.8 })
  }, { at: [0, 0, 0.0105], c: '#f6d27a', gloss: 0.7 })
}

// which of a set's cards stand in its glass, and where each one is
const fanned = (cards) => [...new Set([cards[0], chaseOf(cards), cards[1]].filter(Boolean))]
function inFan(k, n) {
  const off = k - (n - 1) / 2
  return { at: [off * 0.1 + (n === 1 ? 0.06 : 0), 0.05, -0.17 + (off ? -0.01 : 0.012)], rz: -off * 0.34, rx: -0.06, s: 0.88 }
}

function podium(m, set, i) {
  const top = podTop(i)
  const { w, d } = POD
  // a plinth: a dark foot, an ivory body, a cap that stands out a little
  m.box(w + 0.02, 0.05, d + 0.02, { c: C.woodDark, r: 0.012, seg: 1, hide: 'bottom' })
  m.box(w, top - 0.09, d, { at: [0, 0.05, 0], c: C.ivory, r: 0.012, seg: 1, grid: 0.12, hide: 'bottom top', gloss: 0.25 })
  m.box(w + 0.04, 0.04, d + 0.04, { at: [0, top - 0.04, 0], c: C.ivory, r: 0.014, seg: 2, grid: 0.14, gloss: 0.3 })
  m.box(w + 0.02, 0.012, d + 0.02, { at: [0, top - 0.052, 0], c: C.gold, r: 0.004, seg: 1, gloss: 0.8, hide: 'top bottom' })
  // a brass plaque with the semester on it (the lowest is too low for one: it
  // leans on the podium's foot instead)
  const cards = cardsOf(set)
  if (top > 0.3) m.at([0, (0.05 + top - 0.05) / 2, d / 2 + 0.002], {}, () => plaque(m, set))
  else m.at([0, 0.05, d / 2 + 0.07], { rx: -0.6 }, () => m.at([0, PLAQUE[1] / 2, 0], {}, () => plaque(m, set)))

  m.at([0, top, 0], {}, () => {
    // the groove the glass stands in, and a velvet pad
    m.frame(CASE.w + 0.03, CASE.d + 0.03, 0.022, 0.016, { rx: -Math.PI / 2, c: C.gold, r: 0.005, seg: 1, gloss: 0.8, grid: 0.2 })
    m.box(CASE.w - 0.02, 0.008, CASE.d - 0.02, { c: shade(C.velvet, 0.8), r: 0.003, seg: 1, hide: 'bottom' })
    // what the pack stands on
    m.box(packW(i) * 1.15, 0.024, 0.12, { at: [0, 0.008, PACK_Z - POD.z], c: '#eef1ff', r: 0.008, seg: 1, gloss: 0.8 })
    // some of its cards, fanned out behind it (a lost set: two face down)
    const shown = cards.length ? fanned(cards) : [null, null]
    m.box(0.36, 0.05, 0.08, { at: [0, 0.008, -0.17], c: C.ivory, r: 0.01, seg: 1 })
    shown.forEach((s, k) => {
      const { at, ...turn } = inFan(k, shown.length)
      m.at(at, turn, () => slab(m, set, s))
    })
  })
}

// The glass, and the frame round its top: they come up together.
function cover(m, i) {
  const [w, d, h] = [CASE.w, CASE.d, caseH(i)]
  const at = [podX(i), podTop(i) + 0.014, POD.z]
  m.part('glass-' + i, at, { ghost: 0.1, cast: false }, () => {
    m.box(w, h, d, { c: C.glass, r: 0.004, seg: 1, hide: 'bottom' })
    // its four upright edges catch the light
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(0.007, h - 0.01, 0.007, { at: [x * (w / 2 - 0.0035), 0.005, z * (d / 2 - 0.0035)], c: '#f4f8ff', glow: 2, r: 0 })
    // and a gleam or two, across the front
    for (const [x, k] of [[-0.11, 0.06], [0.0, 0.022]]) m.cut(rect(k, h * 0.74, 0.008, 2), { at: [x, h * 0.5, d / 2 + 0.002], rz: -0.36, c: '#ffffff', glow: 5 })
  })
  m.part('lid-' + i, at, { cast: false }, () => {
    // a thin gold rail round its foot
    m.frame(w + 0.012, d + 0.012, 0.014, 0.016, { rx: -Math.PI / 2, c: C.gold, r: 0.004, seg: 1, gloss: 0.85, grid: 0.2 })
    m.at([0, h, 0], {}, () => {
      m.frame(w + 0.012, d + 0.012, 0.018, 0.018, { rx: -Math.PI / 2, at: [0, -0.006, 0], c: C.gold, r: 0.005, seg: 1, gloss: 0.85, grid: 0.2 })
      // the light inside, along the front of the lid
      m.box(w - 0.08, 0.012, 0.022, { at: [0, -0.012, d / 2 - 0.05], c: '#fff4d8', glow: 2, r: 0.004, seg: 1 })
    })
  })
  m.light({ at: [at[0], at[1] + h - 0.03, POD.z + CASE.d / 2 - 0.05], dir: [0, -0.8, -0.6], w: w - 0.1, h: 0.03, c: '#fff1d6', power: 0.55, rays: 30 })
}

// ------------------------------------------------------------------- around them

// An enamel sign, gold on navy, hung from the ceiling on two chains
function sign(m) {
  const [x, z] = [-1.08, -1.2]
  const [w, h, drop] = [0.92, 0.3, 0.2]
  m.part('sign', [x, H, z], { cast: false }, () => {
    m.twice(() => {
      for (let k = 0; k < 6; k++) m.at([w * 0.38, -0.02 - k * 0.034, 0], { ry: k % 2 ? Math.PI / 2 : 0 }, () => m.tube(circle(0.013, 8).map(([a, b]) => [0, a * 1.4, b]), 0.0042, { c: C.gold, sides: 4, n: 8, closed: true, gloss: 0.8 }))
      m.cyl(0.02, 0.016, 0.014, { at: [w * 0.38, -0.012, 0], c: C.gold, sides: 8, r: 0.003, seg: 1 })
    })
    m.at([0, -drop - h / 2, 0], { rz: -0.02 }, () => {
      m.box(w, h, 0.03, { mid: true, c: C.ink, r: 0.02, seg: 2, gloss: 0.6 })
      m.frame(w - 0.03, h - 0.03, 0.012, 0.006, { at: [0, 0, 0.015], c: C.gold, r: 0.003, seg: 1, gloss: 0.85, round: 0.018, round2: 0.01 })
      m.card(w - 0.08, h - 0.08, 460, (g, a, b) => {
        g.fillStyle = C.ink
        g.fillRect(0, 0, a, b)
        letter(g, `Collect all ${sketches.length}`, a / 2, b * 0.4, b * 0.44, '#f6d27a', { max: a * 0.86, weight: 700 })
        letter(g, 'a new set every semester', a / 2, b * 0.8, b * 0.14, '#c3cbff', { max: a * 0.86, caps: true, track: 0.16, weight: 600 })
      }, { at: [0, 0, 0.0155], c: C.ink })
    })
  })
}

// "pick a pack and rip it open", folded like a little tent on the floor
function tent(m) {
  const [w, h] = [0.46, 0.2]
  m.part('tent', [0.04, 0, -0.2], { ry: -0.08 }, () => {
    for (const s of [1, -1])
      m.at([0, 0, s * 0.036], { rx: s * 0.33 }, () => {
        m.box(w, h, 0.008, { c: s > 0 ? C.paper : shade(C.paper, 0.92), r: 0.003, seg: 1 })
        if (s > 0)
          m.card(w - 0.04, h - 0.05, 420, (g, a, b) => {
            g.fillStyle = C.paper
            g.fillRect(0, 0, a, b)
            const [one, two] = capital(words.pick).split(' and ')
            const size = fit(g, [one, 'and ' + two], b * 0.32, a * 0.84)
            letter(g, one, a / 2, b * 0.33, size, C.ink)
            letter(g, 'and ' + two, a / 2, b * 0.7, size, C.ink)
          }, { at: [0, h / 2 + 0.004, 0.0045], c: C.paper })
      })
  })
}

// her binder, leaning on the last podium
function binder(m) {
  const [w, h, d] = [0.32, 0.4, 0.07]
  m.box(w, h, d, { at: [0, 0, -d / 2], c: '#3e56c9', r: 0.014, seg: 2, gloss: 0.4, grid: 0.12 })
  m.box(0.03, h - 0.01, d + 0.012, { at: [-w / 2 + 0.012, 0.005, -d / 2], c: '#2f43a6', r: 0.012, seg: 1 })
  m.card(w * 0.72, 0.11, 420, (g, a, b) => {
    g.fillStyle = C.paper
    g.fillRect(0, 0, a, b)
    letter(g, capital(words.binder), a / 2, b * 0.38, b * 0.34, C.ink, { max: a * 0.84, weight: 700 })
    letter(g, words.collected(0, sketches.length), a / 2, b * 0.74, b * 0.17, '#5560b8', { max: a * 0.84, caps: true, track: 0.1 })
  }, { at: [0.015, h * 0.68, 0.002], c: C.paper })
  m.extrude(rect(0.05, 0.05, 0.01, 2), 0.008, { at: [0.015, h * 0.42, 0.001], rz: 0.785, c: '#ffe04f', r: 0.003, seg: 1 })
}

// ------------------------------------------------------------------------ it moves
// One after another, from the first semester up: its glass comes up, the pack
// hops and turns right round, and the glass comes down again. Press one and it
// opens (packs.js).
const LOOP = 8.25, FIRST = 0.4, NEXT = 0.9
const LIFT = 0.17

export function play(built) {
  const { parts } = built
  const cases = sets.map((set, i) => ({ set, pack: parts['pack-' + i], glass: parts['glass-' + i], lid: parts['lid-' + i], w: packW(i), h: packH(i), deep: CASE.d, tall: caseH(i) }))
  let t = 0
  const idle = (i) => {
    const s = t - FIRST - i * NEXT
    const k = Math.max(0, Math.min(1, (s - 0.32) / 0.85))
    // (it lands with a little squash)
    const land = s > 1.17 && s < 1.4 ? Math.sin(((s - 1.17) / 0.23) * Math.PI) : 0
    return { up: LIFT * smooth(0, 0.35, s) * (1 - smooth(1.15, 1.5, s)), hop: Math.sin(Math.PI * k) * 0.12, spin: Math.PI * 2 * smooth(0, 1, k), sx: 1 + 0.04 * land, sy: 1 - 0.06 * land }
  }
  const { tick, spots } = packs(built, cases, idle)
  // the clips of those that stand in the glass, on their pictures
  const clips = sets.flatMap((set, i) => {
    const shown = fanned(cardsOf(set))
    return shown.map((s, k) => {
      const clip = built.open?.loop?.(s.video, PICTURE.w, PICTURE.h, 'creative-coding')
      if (!clip) return null
      const { at: [x, y, z], rx, rz, s: size } = inFan(k, shown.length)
      const it = clip.mesh
      it.rotation.set(rx, 0, rz, 'YXZ')
      it.scale.setScalar(size)
      it.position.set(PICTURE.x, CARD.h / 2 + PICTURE.y, 0.0215).multiplyScalar(size).applyEuler(it.rotation)
      it.position.add({ x: podX(i) + x, y: podTop(i) + y, z: POD.z + z })
      built.group.add(it)
      return clip
    }).filter(Boolean)
  })
  // a shine of light sweeps across each case's glass in turn, like a shop window's
  const shine = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'attribute float aI; varying vec2 vUv; varying float vI; void main() { vUv = uv; vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vI;
      void main() {
        float k = fract((uTime - vI * 0.55) / 7.0) * 7.0 / 1.1; // (once every 7 seconds, one case after another)
        float at = mix(-0.6, 1.9, k);
        float d = vUv.x + vUv.y * 0.55 - at;
        float a = exp(-d * d / 0.004) * 0.75 + exp(-pow(d + 0.09, 2.0) / 0.0008) * 0.4;
        a *= step(k, 1.0) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.88) * a, a);
      }`,
  })
  cases.forEach((c, i) => {
    const g = new THREE.PlaneGeometry(CASE.w, caseH(i))
    g.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(4).fill(i), 1))
    const pane = new THREE.Mesh(g, shine)
    pane.position.set(0, caseH(i) / 2, CASE.d / 2 + 0.004)
    pane.renderOrder = 6
    c.glass.add(pane)
  })
  // the sign on its chains, the folded card and the binder: each can be poked
  const free = spots[0].visible // (not while a pack is open)
  const sign = toy(parts.sign, { stiff: 34, damp: 0.9 }), tent = toy(parts.tent, { stiff: 150, damp: 5 }), binder = toy(parts.binder, { stiff: 150, damp: 6 })
  let then = 0
  return {
    tick(time) {
      t = time % LOOP
      const dt = then ? Math.min(0.1, Math.max(0, time - then)) : 0
      then = time
      tick(time)
      shine.uniforms.uTime.value = time
      for (const c of clips) c.live()
      sign.lean(Math.sin(time * 0.9) * 0.012)
      for (const it of [sign, tent, binder]) it.tick(dt)
    },
    spots: [
      ...spots,
      { label: 'the sign: give it a swing', corners: around8([-1.08, H - 0.35, -1.2], [0.94, 0.32, 0.06]), visible: free, hover: (on) => on && sign.push(0.25, 0, 0.2), press: () => sign.push(1.6, 0, 1.5) },
      { label: 'a little card: boop', corners: around8([0.04, 0.1, -0.2], [0.48, 0.22, 0.12]), visible: free, press: () => (tent.hop(1.5), tent.spin(1, 0.75)) },
      { label: 'my binder: give it a nudge', corners: around8([1.47, 0.2, -0.3], [0.34, 0.42, 0.1]), visible: free, hover: (on) => on && binder.push(0, 0, 0.4), press: () => (binder.hop(1.5), binder.push(0, 0, 1.8)) },
    ],
  }
}
