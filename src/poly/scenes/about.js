// Her room, low-poly. The same things as in the paper one: the pinboard with a
// polaroid for every city, her camera taking her photo, her pennants, her desk
// (lamp, laptop, notebook, envelope, cards, CV), the violin, the suitcase, the
// window with a city outside, and her cat on the rug. What each of them does when
// it is pressed is in ../room.js.
import * as THREE from 'three'
import { circle, rect, star, heart, soften, curve, clamp, lerp, smooth } from '../kit.js'
import { girl, cat, leaf, pot, bigPlant, cactus, books, fairyLights, HAND } from '../props.js'
import { land, onMap } from '../land.js'
import { niche, rim, tape } from '../box.js'
import { places, windowViews } from '../../data/places.js'
import { drawn, ready } from '../trips.js'
import { about, boxes } from '../../data/projects.js'
import { live } from '../room.js'

export const W = 3.2
export const H = 2.3
export const D = 1.6
const BACK = -D

const C = {
  cream: '#fff2dd',
  wall: '#a9b8f7',
  side: '#b4c1fa',
  petal: '#e4eaff',
  panel: '#f7f5ff',
  floor: '#eab987',
  wood: '#d3986a',
  light: '#f3c795',
  cork: '#dcae7f',
  blue: '#4a78e6',
  navy: '#27336e',
  butter: '#ffd066',
  coral: '#ff9a85',
  red: '#ea4f56',
  mint: '#a6dcbc',
  white: '#fffaf3',
}

// the window's hole in the back wall
const WIN = { x: 0.92, y: 1.34, w: 0.86, h: 0.74 }
const PIN = { x: -0.86, y: 1.35, w: 1.2, h: 0.82 }
const DESK = { x: 0.96, z: BACK + 0.3, w: 1.2, d: 0.48, y: 0.6 }
const DOT = [0.15, 0.024, -0.37]
const LAMP = [DESK.x - 0.44, DESK.y + 0.335, DESK.z + 0.04]
const LANTERN = [-0.16, 2.02, -0.66]
const KEYS = { x: -0.43, z: BACK + 0.22, ry: 0.04, n: 17, w: 0.58 } // her keyboard, on a stand under the pinboard

// Something that moves, made where it stands: it turns about `at`.
const held = (m, name, at, fn, o = {}) => m.part(name, at, o, () => m.at(at.map((v) => -v), {}, fn))

export function build(m) {
  shell(m)
  windowAndCity(m)
  m.at([PIN.x, PIN.y, BACK], {}, () => pinboard(m))
  m.at([-0.15, 1.66, BACK + 0.012], { rz: -0.07 }, () => m.part('pennant-0', [0, 0, 0], {}, () => pennant(m, 'NYU Abu Dhabi', '#6a1aa0', '#ffffff')))
  m.at([-0.15, 1.45, BACK + 0.012], { rz: 0.04 }, () => m.part('pennant-1', [0, 0, 0], {}, () => pennant(m, 'NYU Shanghai', '#7c3ab4', '#ffd45e')))
  m.at([0.07, 1.16, BACK + 0.004], { rz: 0.04 }, () => held(m, 'wall-note', [0, 0.115, 0.004], () => wallNote(m)))
  m.at([DESK.x, 0, DESK.z], {}, () => desk(m))
  m.at([DESK.x + 0.06, 0, DESK.z + 0.5], { ry: -0.42 }, () => m.part('chair', [0, 0, 0], {}, () => chair(m)))
  m.at([-0.02, 0, -0.56], {}, () => rug(m))
  m.at([0.0, 0.016, -0.84], { ry: -0.16 }, () => m.part('girl', [0, 0, 0], {}, () => girl(m, { waves: true })))
  m.at([-0.92, 0, -0.8], { ry: 1.16 }, () => camera(m))
  m.at([-1.24, 0, -0.5], { ry: 0.72, rx: -0.14 }, () => violin(m))
  m.at([KEYS.x, 0, KEYS.z], { ry: KEYS.ry }, () => keyboard(m))
  m.at([1.25, 0, -0.3], { ry: -0.36, s: 0.86 }, () => m.part('suitcase', [0, 0, 0], {}, () => suitcase(m)))
  m.at([0.46, 0.018, -0.42], { ry: -0.66, s: 0.86 }, () => m.part('cat', [0, 0, 0], { cast: false }, () => cat(m, { look: -0.12 })))
  m.at([-1.34, 0, -1.34], { ry: 0.4 }, () => {
    pot(m, 0.13, 0.2, { c: C.white, rim: '#eef0ff' })
    m.part('plant', [0, 0.18, 0], {}, () => bigPlant(m, { h: 0.62 }))
  })
  lantern(m)
  fairyLights(m, [[-1.57, 1.9, BACK + 0.03], [-0.85, 1.9, BACK + 0.03], [-0.1, 1.91, BACK + 0.03], [0.62, 1.9, BACK + 0.03], [1.57, 1.9, BACK + 0.03]], { sag: 0.07, gap: 0.12 })
  // the little red dot the cat is watching
  m.part('dot', DOT, { cast: false }, () => m.ball([0.02, 0.004, 0.02], { c: '#ff1420', glow: 1.1, detail: 2 }))
  m.at([-W / 2, 1.2, -0.86], { ry: Math.PI / 2 }, () => wallShelf(m))
  m.at([-0.93, 0.0, -0.2], { ry: 0.45, s: 1.25 }, () => m.part('gamepad', [0, 0, 0], {}, () => gamepad(m)))
  nightStars(m)
  tape(m, boxes.find((b) => b.id === 'about').label, W, { turn: 0.016 })
}

export { ready } // (pictures to have before the board is painted)
export const play = (built) => {
  const moves = live(built, { PIN, WIN, DESK, LAMP, LANTERN, DOT, BACK, W, H, D, postcard, write })
  const sky = outside(built)
  const piano = keys(built)
  return { ...moves, tick: (t) => (moves.tick(t), sky(t), piano.tick(t)), spots: [...moves.spots, piano.spot] }
}

// Her keyboard: pressed, it plays a little tune, a key going down for each
// note, and music notes float up off it.
const TUNES = [
  [[2, 0.22], [4, 0.22], [5, 0.22], [7, 0.44], [5, 0.22], [4, 0.22], [2, 0.5]],
  [[0, 0.2], [4, 0.2], [7, 0.2], [4, 0.2], [5, 0.2], [2, 0.2], [4, 0.5]],
  [[7, 0.2], [6, 0.2], [4, 0.2], [5, 0.4], [3, 0.2], [2, 0.2], [0, 0.55]],
]
function keys(built) {
  const { parts, group } = built
  const pressed = Array.from({ length: 8 }, (_, i) => ({ mesh: parts['key-' + i], down: 0 }))
  const kw = KEYS.w / KEYS.n
  const keyAt = (i) => new THREE.Vector3(-KEYS.w / 2 + kw * (i + 7.5), 0.6, 0.06).applyAxisAngle(new THREE.Vector3(0, 1, 0), KEYS.ry).add(new THREE.Vector3(KEYS.x, 0, KEYS.z))
  // the notes that float up: a little drawing of one, in a few colours
  const art = (c, two) => {
    const g = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
    const x = g.getContext('2d')
    x.fillStyle = c
    x.strokeStyle = c
    x.lineWidth = 5
    x.beginPath()
    x.ellipse(20, 48, 11, 8, -0.4, 0, Math.PI * 2)
    x.fill()
    x.beginPath()
    x.moveTo(29, 46)
    x.lineTo(29, 10)
    if (two) {
      x.ellipse(48, 42, 11, 8, -0.4, 0, Math.PI * 2)
      x.fill()
      x.moveTo(57, 40)
      x.lineTo(57, 6)
      x.moveTo(29, 12)
      x.lineTo(57, 6)
      x.lineWidth = 8
    } else x.quadraticCurveTo(46, 18, 44, 30)
    x.stroke()
    return new THREE.CanvasTexture(g)
  }
  const maps = [art('#ff7fa5'), art('#4a78e6', true), art('#ffb020'), art('#7b5cff', true)]
  const notes = Array.from({ length: 10 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[i % maps.length], transparent: true, depthWrite: false, toneMapped: false }))
    s.visible = false
    group.add(s)
    return { s, born: -99, from: new THREE.Vector3(), sway: 0 }
  })
  let next = 0, song = null, turn = 0, now = 0
  function play() {
    if (song && now - song.from < song.long) return
    const tune = TUNES[turn++ % TUNES.length]
    let at = 0
    song = { from: now, notes: tune.map(([k, d]) => ((at += d), { k, at: at - d, hit: false })), long: at }
  }
  return {
    spot: { label: 'keyboard: play a little tune', corners: [-1, 1].flatMap((sx) => [0.42, 0.66].flatMap((y) => [-0.1, 0.18].map((z) => [KEYS.x + sx * (KEYS.w / 2 + 0.05), y, KEYS.z + z]))), press: play },
    tick(t) {
      const dt = Math.min(0.1, Math.max(0, t - now))
      now = t
      if (song) {
        for (const n of song.notes) {
          if (n.hit || now - song.from < n.at) continue
          n.hit = true
          pressed[n.k].down = 1
          built.sfx?.piano?.(n.k)
          const h = notes[next++ % notes.length]
          h.born = now
          h.from.copy(keyAt(n.k))
          h.sway = Math.random() * 6
        }
      }
      for (const p of pressed) {
        if (!p.mesh) continue
        p.down = Math.max(0, p.down - dt * 5)
        p.mesh.rotation.x = 0.07 * Math.min(1, p.down * 1.6)
      }
      for (const h of notes) {
        const age = now - h.born
        h.s.visible = age > 0 && age < 1.8
        if (!h.s.visible) continue
        h.s.position.copy(h.from)
        h.s.position.x += Math.sin(age * 3 + h.sway) * 0.04
        h.s.position.y += age * 0.22
        h.s.scale.setScalar(0.07 * Math.min(1, age * 5))
        h.s.material.opacity = 1 - smooth(1.1, 1.8, age)
      }
    },
  }
}

// Out of the window, now and then: a plane going over with its lights blinking,
// and a shooting star.
function outside(built) {
  const { x, y, w, h } = WIN
  const z = BACK - 0.08 // (just behind the wall, so only the window shows them)
  const dot = (c, size) => {
    const g = Object.assign(document.createElement('canvas'), { width: 32, height: 32 })
    const cx = g.getContext('2d'), r = cx.createRadialGradient(16, 16, 0, 16, 16, 16)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.3, 'rgba(255,255,255,0.6)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    cx.fillStyle = r
    cx.fillRect(0, 0, 32, 32)
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(g), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    sp.scale.setScalar(size)
    return sp
  }
  // the plane: a dark little shape, a red light and a white one that blink in turn
  const plane = new THREE.Group()
  const ink = new THREE.MeshBasicMaterial({ color: '#2a2350' })
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), ink)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.06), ink)
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.004), ink)
  tail.position.set(-0.03, 0.01, 0)
  const red = dot('#ff5a6e', 0.05), white = dot('#ffffff', 0.04)
  red.position.set(0, 0, 0.02)
  white.position.set(-0.035, 0.012, 0)
  plane.add(body, wing, tail, red, white)
  plane.visible = false
  const star = dot('#fff6d8', 0.05)
  const trail = Array.from({ length: 6 }, (_, i) => dot('#ffe9b0', 0.04 - i * 0.005))
  for (const s of [star, ...trail]) (s.visible = false), built.group.add(s)
  built.group.add(plane)
  const [x0, x1] = [x - w / 2 - 0.1, x + w / 2 + 0.1]
  let flight = { from: 3, dir: 1, y: y + h * 0.28 }, fall = { from: 9 }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (t) => {
    if (still) return
    // a plane every 18 seconds or so, one way or the other, a little higher or lower
    const f = (t - flight.from) / 11
    if (f > 1.6) flight = { from: t, dir: Math.random() < 0.5 ? 1 : -1, y: y + h * (0.2 + Math.random() * 0.18) }
    plane.visible = f >= 0 && f <= 1
    if (plane.visible) {
      plane.position.set(flight.dir > 0 ? lerp(x0, x1, f) : lerp(x1, x0, f), flight.y + f * 0.02, z)
      plane.scale.set(1.5 * flight.dir, 1.5, 1.5)
      red.material.opacity = (t * 1.3) % 1 < 0.12 ? 1 : 0.15
      white.material.opacity = (t * 1.3 + 0.5) % 1 < 0.08 ? 1 : 0
    }
    // a shooting star now and then, down across the sky
    const k = (t - fall.from) / 0.7
    if (k > 20 + Math.random() * 10) fall = { from: t, x: x - w * 0.3 + Math.random() * w * 0.5, y: y + h * 0.42 }
    const on = k >= 0 && k <= 1 && fall.x !== undefined
    star.visible = on
    trail.forEach((s, i) => {
      const kk = k - (i + 1) * 0.05
      s.visible = on && kk > 0
      if (s.visible) s.position.set(fall.x + kk * 0.32, fall.y - kk * 0.2, z), (s.material.opacity = (1 - kk) * 0.7)
    })
    if (on) star.position.set(fall.x + k * 0.32, fall.y - k * 0.2, z), (star.material.opacity = Math.sin(k * Math.PI))
  }
}

// Only for working out the light: no daylight gets in behind the window.
export function around(m) {
  niche(m, 'about')
  const [w, h, far] = [1.5, 1.7, 1.02]
  m.at([WIN.x - 0.05, 0.5, BACK], {}, () => {
    const c = '#2a2f6a'
    m.plane(w, h, { at: [0, 0, -far], c })
    m.twice(() => m.plane(far, h, { at: [-w / 2, 0, -far / 2], ry: Math.PI / 2, c }))
    m.floor(w, far, { at: [0, 0, -far / 2], c })
    m.floor(w, far, { at: [0, h, -far / 2], rx: Math.PI / 2, c })
  })
}

// ------------------------------------------------------------------- the box

function shell(m) {
  rim(m, W, H, D)

  // floorboards, running towards you
  m.floor(W, D, { at: [0, -0.02, -D / 2], c: '#9d6a40', grid: 0.2 })
  const n = 13
  const bw = W / n
  for (let i = 0; i < n; i++) {
    const cut = 0.35 + m.rand() * 0.9
    let z = 0.04
    for (const len of [cut, D + 0.04 - cut]) {
      m.box(bw - 0.007, 0.04, len - 0.007, { at: [-W / 2 + bw * (i + 0.5), -0.04, z - len / 2], c: C.floor, vary: 0.07, r: 0.006, seg: 1, hide: 'bottom back', gloss: 0.3, grid: 0.085 })
      z -= len
    }
  }

  // walls (the back one around the window)
  const [x0, x1, y0, y1] = [WIN.x - WIN.w / 2, WIN.x + WIN.w / 2, WIN.y - WIN.h / 2, WIN.y + WIN.h / 2]
  const piece = (a, b, c, d) => m.plane(b - a, d - c, { at: [(a + b) / 2, c, BACK], c: C.wall, grid: 0.1 })
  piece(-W / 2, x0, 0, H)
  piece(x1, W / 2, 0, H)
  piece(x0, x1, 0, y0)
  piece(x0, x1, y1, H)
  m.twice(() => m.plane(D, H, { at: [-W / 2, 0, -D / 2], ry: Math.PI / 2, c: C.side, grid: 0.1 }))
  m.floor(W, D, { at: [0, H, -D / 2], rx: Math.PI / 2, c: '#dfe4ff', grid: 0.16 })

  // daisies on the wallpaper
  const flower = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * Math.PI * 2
    const r = 0.036 * (0.74 + 0.26 * Math.cos(a * 5))
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  const bloom = (x, y) => {
    m.cut(flower, { at: [x, y, 0.0014], rz: (x * 7 + y * 3) % 1, c: C.petal })
    m.cut(circle(0.0095, 7), { at: [x, y, 0.0024], c: C.butter })
  }
  const dx = 0.24, dy = 0.21
  for (let j = 0; j < 6; j++) {
    const y = 0.8 + j * dy
    for (let i = 0; i < 15; i++) {
      const x = -W / 2 + 0.1 + (i + (j % 2) * 0.5) * dx
      const inside = (r, k) => Math.abs(x - r.x) < r.w / 2 + k && Math.abs(y - r.y) < r.h / 2 + k
      if (x > W / 2 - 0.04 || inside(WIN, 0.1) || inside(PIN, 0.02)) continue
      m.at([0, 0, BACK], {}, () => bloom(x, y))
    }
    for (let i = 0; i < 7; i++) {
      const z = 0.08 + (i + (j % 2) * 0.5) * dx
      if (z < D - 0.05) m.at([-W / 2, 0, -z], { ry: Math.PI / 2 }, () => bloom(0, y))
    }
  }

  // white boards below, with a rail and a skirting
  const boards = (len, at, ry) =>
    m.at(at, { ry }, () => {
      const k = Math.round(len / 0.16)
      m.plane(len, 0.6, { at: [0, 0.02, 0.01], c: '#c9cdea', grid: 0.2 })
      for (let i = 0; i < k; i++) m.box(len / k - 0.005, 0.57, 0.02, { at: [-len / 2 + (len / k) * (i + 0.5), 0.05, 0.006], r: 0.006, seg: 1, c: C.panel, hide: 'back bottom top', grid: 0.1 })
      m.box(len, 0.045, 0.05, { at: [0, 0.61, 0.018], r: 0.014, c: '#ffffff', hide: 'back', grid: 0.12 })
      m.box(len, 0.09, 0.034, { at: [0, 0, 0.012], r: 0.01, c: '#ffffff', hide: 'back bottom', grid: 0.12 })
    })
  boards(W, [0, 0, BACK], 0)
  m.twice(() => boards(D, [-W / 2, 0, -D / 2], Math.PI / 2))
}

// Stickers that shine in the dark: you see them once the lights are out.
function nightStars(m) {
  m.part('stars', [0, 0, 0], { ghost: 1, cast: false }, () => {
    const one = (x, y, i) => m.cut(star(5, 0.018 + (i % 3) * 0.008, 0.45, 0), { at: [x, y, 0.004], rz: i * 1.3, c: i % 4 ? '#c9ffb0' : '#fff3a8', glow: 0.5, group: 0 })
    const spread = (n, w, h) => Array.from({ length: n }, (_, i) => [((i * 0.7549 + 0.3) % 1 - 0.5) * w, ((i * 0.5698 + 0.1) % 1 - 0.5) * h])
    m.at([0, H - 0.005, -D / 2], { rx: Math.PI / 2 }, () => spread(34, W - 0.2, D - 0.2).forEach(([x, y], i) => one(x, y, i)))
    m.at([0, 2.08, BACK + 0.002], {}, () => spread(22, W - 0.2, 0.3).forEach(([x, y], i) => one(x, y, i)))
    m.at([0.36, 1.35, BACK + 0.002], {}, () => spread(6, 0.2, 1).forEach(([x, y], i) => one(x, y, i)))
    for (const side of [-1, 1]) m.at([side * (W / 2 - 0.003), 1.62, -D / 2], { ry: (-side * Math.PI) / 2 }, () => spread(20, D - 0.2, 1.1).forEach(([x, y], i) => one(x, y, i)))
  })
}

// ------------------------------------------------------- the window, and a city

function windowAndCity(m) {
  const { x, y, w, h } = WIN
  m.at([x, y, BACK], {}, () => {
    m.rim(rect(w + 0.13, h + 0.13, 0.035, 3), rect(w, h, 0.02, 3), 0.055, { c: '#ffffff', r: 0.016, width: 0.065, floor: -0.12 })
    m.box(0.032, h, 0.034, { at: [0, -h / 2, -0.03], c: '#ffffff', r: 0.01 })
    m.box(w, 0.03, 0.032, { at: [0, 0.06, -0.03], c: '#ffffff', r: 0.01 })
    m.box(w + 0.24, 0.045, 0.17, { at: [0, -h / 2 - 0.095, 0.085], c: '#ffffff', r: 0.016 })
    m.at([0.31, -h / 2 - 0.05, 0.09], {}, () => cactus(m, 0.92))
    m.at([-0.33, -h / 2 - 0.05, 0.09], { ry: 0.4 }, () => {
      // a tiny duck keeps watch
      m.part('duck', [0, 0, 0], {}, () => {
        m.ball([0.038, 0.03, 0.044], { at: [0, 0.028, 0], c: '#ffd957', flat: true, detail: 1 })
        m.ball(0.026, { at: [0, 0.07, 0.016], c: '#ffd957', flat: true, detail: 1 })
        m.box(0.018, 0.008, 0.02, { at: [0, 0.061, 0.042], c: '#ff9447', r: 0.003, seg: 1 })
        m.twice(() => m.ball(0.0042, { at: [0.011, 0.078, 0.038], c: '#1c1513', detail: 1 }))
      })
    })

    // curtains, on a rail
    m.tube([[-0.58, h / 2 + 0.15, 0.09], [0.58, h / 2 + 0.15, 0.09]], 0.0115, { c: C.wood, sides: 8, n: 2 })
    m.twice(() => m.ball(0.024, { at: [0.585, h / 2 + 0.15, 0.09], c: C.wood, detail: 1 }))
    m.twice(() => {
      const top = h / 2 + 0.158, tie = -0.1, low = -h / 2 - 0.06
      m.skin(22, 12, (u, v) => {
        const yy = lerp(low, top, v)
        const pinch = Math.exp(-(((yy - tie) / 0.13) ** 2))
        const inner = lerp(0.4, 0.23, smooth(tie - 0.02, top, yy)) - pinch * -0.045 - smooth(tie, low, yy) * 0.035
        const outer = 0.565 - pinch * 0.03
        const xx = lerp(inner, outer, u)
        return [xx, yy, 0.088 + (0.024 - pinch * 0.008) * Math.sin(u * Math.PI * 7.5) - pinch * 0.004]
      }, { c: '#fff0e0', flat: true, two: true, thick: 0.004 })
      m.tube([[0.43, tie + 0.012, 0.11], [0.49, tie - 0.004, 0.135], [0.55, tie + 0.012, 0.1], [0.56, tie + 0.02, 0.03]], 0.0125, { c: C.butter, sides: 6, n: 8 })
    })
    // a blind, which comes down while the city outside is changed
    m.part('blind', [0, h / 2, 0.006], { cast: false }, () => m.card(w, h, 420, blind, { at: [0, -h / 2, 0], c: '#ffd98c', glow: 0.62, group: 0 }))
  })

  m.light({ at: [x, y, BACK + 0.01], dir: [0, 0, 1], w: w * 0.9, h: h * 0.9, c: '#c79af0', power: 0.05, group: 0, rays: 24 })

  // and outside: a city, in one piece each, so it can be changed (data/places.js says which)
  windowViews.forEach((slug, i) => m.part('view-' + i, [x, 0, BACK], { cast: false }, () => cities[slug]?.(m)))
}

// a cat's face on it, to look at meanwhile
function blind(g, a, b) {
  g.fillStyle = '#ffd98c'
  g.fillRect(0, 0, a, b)
  g.fillStyle = '#ffcf73'
  for (let i = 0; i < 9; i += 2) g.fillRect(0, (b * i) / 9, a, b / 9)
  const [x, y, k] = [a / 2, b * 0.56, b * 0.2]
  const spot = (c, dx, dy, r, r2) => ((g.fillStyle = c), g.beginPath(), g.ellipse(x + dx * k, y + dy * k, r * k, r2 * k, 0, 0, 7), g.fill())
  g.fillStyle = '#fffaf0'
  g.beginPath()
  for (const [i, [px, py]] of [[-1.2, -0.1], [-1.2, -1.5], [-0.35, -0.9], [0.35, -0.9], [1.2, -1.5], [1.2, -0.1]].entries()) g[i ? 'lineTo' : 'moveTo'](x + px * k, y + py * k)
  g.fill()
  spot('#fffaf0', 0, 0, 1.28, 1)
  for (const q of [-0.5, 0.5]) spot('#34428c', q, -0.1, 0.13, 0.18)
  spot('#f08a8c', 0, 0.2, 0.11, 0.08)
}

// All of them at that blue moment around sunset. x = 0 is the middle of the
// window, z = 0 the wall; they reach back to -0.86.
const FAR = -0.86
const EDGES = [0.5, 1.0, 1.13, 1.25, 1.37, 1.5, 1.66, 1.97]
const lit = (c, glow = 0.8) => ({ c, glow, group: 0 })
function sky(m, bands, { stars = 0 } = {}) {
  bands.forEach((c, i) => m.plane(1.24, EDGES[i + 1] - EDGES[i], { at: [-0.06, EDGES[i], FAR], ...lit(c, 0.82) }))
  for (let i = 0; i < stars; i++) {
    const r = 0.004 + m.rand() * 0.005
    m.cut(star(4, r * 1.8, 0.4, 0), { at: [-0.06 + (m.rand() - 0.5) * 1.2, 1.28 + m.rand() * 0.4, FAR + 0.02], ...lit('#fff6d8', 1.4) })
  }
}
// a block of flats, some of its windows lit
function flats(m, bx, w, h, z, c, some, hues = ['#ffe29a', '#ffd06e', '#ffb3c8', '#bfe6ff']) {
  m.box(w, h, 0.1, { at: [bx, 0.4, -z], r: 0, hide: 'back bottom', ...lit(c, 0.62) })
  const nx = Math.max(2, Math.round(w / 0.034)), ny = Math.round(h / 0.048)
  for (let j = 2; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if (m.rand() > some) continue
      m.plane(0.014, 0.02, { at: [bx - w / 2 + (w / nx) * (i + 0.5), 0.4 + (h / ny) * (j + 0.2), -z + 0.052], ...lit(hues[Math.floor(m.rand() * hues.length)], 1.1) })
    }
}
const hill = (m, z, c, pts, glow = 0.7) => m.cut([[-0.7, 0.4], [0.62, 0.4], ...pts.map(([x, y]) => [x, y]).reverse()], { at: [0, 0, z], ...lit(c, glow) })
const arch = (w, h, n = 7) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI) * (w / 2), h - w / 2 + Math.sin((i / n) * Math.PI) * (w / 2)])]

const cities = {
  shanghai(m) {
    sky(m, ['#ffb08c', '#f58fa6', '#c078c4', '#8666c9', '#5a55bd', '#3c429f', '#2a3283'], { stars: 26 })
    for (let i = 0; i < 8; i++) flats(m, -0.6 + i * 0.145 + m.rand() * 0.03, 0.09 + m.rand() * 0.05, 0.64 + m.rand() * 0.26, 0.74, '#5d56b4', 0.22)
    for (let i = 0; i < 6; i++) flats(m, -0.52 + i * 0.18 + m.rand() * 0.04, 0.09 + m.rand() * 0.05, 0.54 + m.rand() * 0.2, 0.5, '#3d4098', 0.5)
    // the Shanghai Tower, with its twist
    m.lathe([[0.085, 0.4], [0.082, 0.8], [0.07, 1.15], [0.05, 1.42], [0.03, 1.5], [0, 1.5]], {
      at: [0.2, 0.14, -0.62], c: (px, py) => (Math.floor(py * 26) % 2 ? '#8fb6ff' : '#5e79dc'), sides: 5, flat: true, glow: 0.55, group: 0,
      warp: (px, py, pz) => [px * Math.cos(py * 1.3) - pz * Math.sin(py * 1.3), py, px * Math.sin(py * 1.3) + pz * Math.cos(py * 1.3)],
    })
    // the Oriental Pearl
    m.at([-0.17, 0.14, -0.36], {}, () => {
      const pink = { c: '#ff5f9e', glow: 0.85, group: 0, flat: true, detail: 1 }
      for (const a of [0.5, 2.6, 4.7]) m.tube([[Math.sin(a) * 0.13, 0.5, Math.cos(a) * 0.13], [0, 0.86, 0]], 0.0135, { c: '#b9a6f2', glow: 0.45, group: 0, sides: 6, n: 2 })
      m.cyl(0.026, 0.02, 0.62, { at: [0, 0.8, 0], c: '#b9a6f2', glow: 0.5, group: 0, sides: 8, r: 0 })
      m.ball(0.082, { ...pink, at: [0, 0.94, 0] })
      m.ball(0.052, { ...pink, at: [0, 1.33, 0] })
      m.ball(0.02, { ...pink, at: [0, 1.47, 0] })
      m.cyl(0.007, 0.002, 0.24, { at: [0, 1.47, 0], c: '#ffc3dc', glow: 1, group: 0, sides: 5, r: 0 })
    })
  },

  // home: the parliament house over its lake, a wooden boat, a palm, a low gold sun
  dhaka(m) {
    sky(m, ['#ffd98a', '#ffc079', '#ff9f7c', '#f1858b', '#cf78a4', '#9a6cb6', '#6a5fb4'])
    m.cut(circle(0.085, 18), { at: [0.2, 1.16, FAR + 0.015], ...lit('#fff3c0', 1.2) })
    m.at([0, 0.16, 0], {}, () => {
      for (let i = 0; i < 7; i++) flats(m, -0.6 + i * 0.18, 0.11 + m.rand() * 0.05, 0.62 + m.rand() * 0.16, 0.76, '#b06a92', 0.3)
      const wall = (x, w, h, z, hole) => {
        m.box(w, h, 0.07, { at: [x, 0.62, -z], r: 0, hide: 'back bottom', ...lit('#c9b4bf', 0.66) })
        for (let k = 1; k < 5; k++) m.plane(w, 0.005, { at: [x, 0.62 + (h * k) / 5, -z + 0.037], ...lit('#f6e6e0', 0.8) })
        hole?.(x, -z + 0.039)
      }
      const dark = lit('#5d3c66', 0.6)
      wall(-0.1, 0.22, 0.66, 0.5, (x, z) => m.cut(circle(0.066, 18), { at: [x, 1.1, z], ...dark }))
      for (const [x, h] of [[-0.29, 0.54], [0.09, 0.54]]) wall(x, 0.14, h, 0.45, (x2, z) => m.cut([[-0.045, 0], [0.045, 0], [0, 0.15]], { at: [x2, 0.94, z], ...dark }))
      for (const [x, h] of [[-0.41, 0.44], [0.21, 0.44]]) wall(x, 0.09, h, 0.42, (x2, z) => m.plane(0.03, 0.14, { at: [x2, 0.88, z], ...dark }))
      m.plane(1.2, 0.36, { at: [0, 0.5, -0.36], ...lit('#8d7cc4', 0.72) })
      for (let i = 0; i < 14; i++) m.plane(0.06 + m.rand() * 0.09, 0.005, { at: [-0.5 + m.rand(), 0.7 + m.rand() * 0.15, -0.355], ...lit(i % 2 ? '#ffd79a' : '#b9a5e2', 0.95) })
      m.at([0.1, 0.865, -0.3], {}, () => {
        m.cut([[-0.1, 0.018], [-0.14, 0.05], [-0.07, 0.006], [0.07, 0.006], [0.15, 0.06], [0.09, 0.03], [0.03, 0.026], [-0.06, 0.026]].reverse(), lit('#3a2444', 0.6))
        m.cut(arch(0.075, 0.062).map(([x, y]) => [x - 0.01, y + 0.022]), { at: [0, 0, 0.002], ...lit('#a4503f', 0.8) })
      })
      m.tube([[-0.4, 0.7, -0.24], [-0.385, 1.05, -0.24], [-0.35, 1.32, -0.24]], 0.0095, { sides: 6, n: 6, ...lit('#4a2c44', 0.5) })
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        m.tube([[-0.35, 1.32, -0.24], [-0.35 + Math.cos(a) * 0.09, 1.35 + Math.sin(a) * 0.035, -0.24 + Math.sin(a) * 0.03], [-0.35 + Math.cos(a) * 0.16, 1.28 + Math.sin(a) * 0.05, -0.24 + Math.sin(a) * 0.05]], (t) => lerp(0.013, 0.002, t), { sides: 4, n: 5, flat: true, ...lit(i % 2 ? '#2f6b58' : '#3f7f5e', 0.55) })
      }
    })
  },

  // the white mosque, its domes and four minarets, dunes behind, a thin moon
  'abu-dhabi'(m) {
    sky(m, ['#ffc7a8', '#ffb0a4', '#e79ab8', '#b186cb', '#7d73c6', '#5560ae', '#3a4690'], { stars: 14 })
    m.cut(circle(0.045, 18), { at: [0.13, 1.5, FAR + 0.02], ...lit('#fff5cf', 1.3) })
    m.cut(circle(0.04, 18), { at: [0.148, 1.512, FAR + 0.022], ...lit('#5560ae', 0.82) })
    hill(m, -0.8, '#d98a72', [[-0.7, 1.0], [-0.45, 1.09], [-0.2, 1.02], [0.05, 1.1], [0.35, 1.02], [0.62, 1.08]])
    hill(m, -0.72, '#eda878', [[-0.7, 0.94], [-0.4, 0.9], [-0.1, 0.97], [0.25, 0.9], [0.62, 0.98]])
    const white = lit('#fff4ea', 0.78), gold = lit('#ffd06a', 1.1)
    const dome = (x, y, z, r) => {
      m.lathe([[r * 0.86, -0.04], [r * 0.9, 0], [r * 1.04, r * 0.36], [r * 0.92, r * 0.8], [r * 0.5, r * 1.2], [r * 0.12, r * 1.44], [0, r * 1.5]], { at: [x, y, z], sides: 14, flat: true, chip: 0.03, ...white })
      m.cyl(0.004, 0.002, r * 0.5, { at: [x, y + r * 1.46, z], sides: 5, r: 0, ...gold })
    }
    const body = (x, w, h, z) => {
      m.box(w, h, 0.1, { at: [x, 0.6, z], r: 0, hide: 'back bottom', ...lit('#f3dfe2', 0.74) })
      const n = Math.max(1, Math.round(w / 0.07))
      for (let i = 0; i < n; i++) m.cut(arch(0.036, 0.1), { at: [x - w / 2 + (w / n) * (i + 0.5), 0.6 + h - 0.15, z + 0.052], ...lit('#ffc27a', 1) })
    }
    body(-0.06, 0.34, 0.56, -0.5)
    dome(-0.06, 1.19, -0.5, 0.12)
    for (const x of [-0.27, 0.15]) body(x, 0.16, 0.46, -0.46), dome(x, 1.08, -0.46, 0.062)
    body(-0.06, 1.1, 0.35, -0.4)
    for (const x of [-0.46, -0.36, 0.24, 0.34]) dome(x, 0.965, -0.4, 0.034)
    for (const x of [-0.415, 0.3]) {
      m.lathe([[0.026, 0.6], [0.026, 1.14], [0.034, 1.15], [0.034, 1.165], [0.019, 1.17], [0.018, 1.33], [0.025, 1.34], [0.025, 1.352], [0.012, 1.357], [0.012, 1.42], [0.018, 1.432], [0, 1.47]], { at: [x, 0, -0.36], sides: 8, flat: true, ...white })
      m.ball(0.008, { at: [x, 1.485, -0.36], detail: 0, ...gold })
    }
    m.plane(1.2, 0.3, { at: [0, 0.58, -0.3], ...lit('#6f8fd8', 0.7) })
    for (let i = 0; i < 12; i++) m.plane(0.05 + m.rand() * 0.08, 0.005, { at: [-0.5 + m.rand(), 0.76 + m.rand() * 0.11, -0.295], ...lit(i % 3 ? '#ffe3c8' : '#9fc0ff', 0.95) })
  },

  // the red tower among lit-up blocks, Fuji far off
  tokyo(m) {
    sky(m, ['#ff9fa8', '#e683b4', '#a868c6', '#6f55bb', '#4a45a6', '#333789', '#232a6c'], { stars: 22 })
    hill(m, -0.82, '#7a66b8', [[-0.7, 0.98], [-0.42, 1.02], [-0.24, 1.2], [-0.2, 1.21], [-0.14, 1.21], [-0.1, 1.2], [0.1, 1.02], [0.62, 0.98]], 0.75)
    m.cut([[-0.3, 1.14], [-0.262, 1.165], [-0.22, 1.135], [-0.17, 1.17], [-0.12, 1.14], [-0.08, 1.165], [-0.04, 1.13], [-0.1, 1.2], [-0.14, 1.21], [-0.2, 1.21], [-0.24, 1.2]], { at: [0, 0, -0.815], ...lit('#f4e6ff', 0.95) })
    for (let i = 0; i < 8; i++) flats(m, -0.6 + i * 0.15, 0.1 + m.rand() * 0.05, 0.56 + m.rand() * 0.24, 0.74, '#4b45a0', 0.4)
    m.at([0.14, 0, -0.52], {}, () => {
      const [red, white] = [lit('#ff5a3c', 0.95), lit('#fff0e2', 0.95)]
      const leg = (y) => 0.145 * (1 - smooth(0.55, 1.46, y)) ** 1.7 + 0.012
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) m.tube(Array.from({ length: 9 }, (_, i) => [sx * leg(0.55 + i * 0.115), 0.55 + i * 0.115, sz * leg(0.55 + i * 0.115)]), 0.0085, { sides: 4, n: 12, ...red })
      for (let i = 0; i < 9; i++) {
        const y = 0.62 + i * 0.095, r = leg(y), r2 = leg(y + 0.095)
        m.box(r * 2, 0.008, r * 2, { at: [0, y, 0], r: 0, ...(i % 3 === 1 ? white : red) })
        if (i < 8) for (const s2 of [1, -1]) m.tube([[-r * s2, y, r], [r2 * s2, y + 0.095, r2]], 0.0038, { sides: 4, n: 2, ...red })
      }
      m.box(0.11, 0.045, 0.11, { at: [0, 1.06, 0], r: 0.006, seg: 1, ...white })
      m.box(0.05, 0.03, 0.05, { at: [0, 1.34, 0], r: 0.004, seg: 1, ...white })
      m.cyl(0.008, 0.002, 0.2, { at: [0, 1.46, 0], sides: 5, r: 0, ...red })
    })
    for (const [x, w, h, c] of [[-0.48, 0.16, 0.66, '#3a3690'], [-0.3, 0.13, 0.56, '#443d9c'], [-0.13, 0.12, 0.7, '#352f84'], [0.36, 0.15, 0.62, '#3a3690']]) flats(m, x, w, h, 0.4, c, 0.55, ['#ffe29a', '#8ff0ff', '#ff9ad0'])
    // signs, one above the other
    for (const [x, y, w, h, c] of [[-0.3, 0.82, 0.03, 0.12, '#ff4f8f'], [-0.095, 0.96, 0.024, 0.14, '#4fe0ff'], [-0.46, 0.98, 0.07, 0.05, '#ffd84a'], [0.32, 0.88, 0.03, 0.13, '#ff6a4a']]) m.box(w, h, 0.02, { at: [x, y, -0.335], r: 0.003, seg: 1, ...lit(c, 1.2) })
  },

  // a pagoda among red maples, hills and a low sun
  kyoto(m) {
    sky(m, ['#ffe3b8', '#ffd0a6', '#ffb79f', '#f59ea6', '#d58db6', '#a77fc0', '#7f74bd'])
    m.cut(circle(0.1, 20), { at: [0.2, 1.3, FAR + 0.015], ...lit('#ffefc8', 1.15) })
    hill(m, -0.8, '#b187b8', [[-0.7, 1.12], [-0.5, 1.2], [-0.25, 1.1], [0.0, 1.17], [0.3, 1.08], [0.62, 1.2]])
    hill(m, -0.72, '#8f6da6', [[-0.7, 1.0], [-0.4, 1.06], [-0.1, 0.98], [0.22, 1.05], [0.62, 0.97]])
    m.at([-0.1, 0.62, -0.5], {}, () => {
      let y = 0
      for (let k = 0; k < 5; k++) {
        const w = 0.2 - k * 0.022, roof = w * 0.98
        m.box(w, 0.11, w * 0.7, { at: [0, y, 0], r: 0, ...lit('#b4553f', 0.66) })
        m.plane(w * 0.7, 0.05, { at: [0, y + 0.03, w * 0.352], ...lit('#ffd690', 1.05) })
        for (const q of [-0.2, 0, 0.2]) m.plane(0.007, 0.05, { at: [w * q, y + 0.03, w * 0.354], ...lit('#7a3428', 0.6) })
        // its roof, turned up at the corners
        m.lathe([[roof, 0], [roof * 0.96, 0.014], [roof * 0.6, 0.05], [0.03, 0.075], [0, 0.075]], { at: [0, y + 0.1, 0], ry: Math.PI / 4, sides: 4, flat: true, s: [1, 1, 0.86], warp: (x, yy, z) => [x, yy + 0.16 * Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - roof * 0.72), z], ...lit('#4f4a74', 0.6) })
        y += 0.162 - k * 0.004
      }
      m.cyl(0.006, 0.003, 0.17, { at: [0, y, 0], sides: 5, r: 0, ...lit('#ffcf7a', 1) })
      for (let i = 0; i < 4; i++) m.cyl(0.015 - i * 0.002, 0.015 - i * 0.002, 0.006, { at: [0, y + 0.04 + i * 0.026, 0], sides: 8, r: 0, ...lit('#ffcf7a', 1) })
    })
    const reds = ['#ff6f4f', '#ff9248', '#f2504f', '#ffb04a']
    const tree = (x, y, z, s) => {
      m.tube([[x, 0.6, z], [x + 0.01, y, z]], 0.011, { sides: 5, n: 2, ...lit('#5a3440', 0.5) })
      for (let i = 0; i < 7; i++) m.ball([s * (0.6 + m.rand() * 0.4), s * (0.45 + m.rand() * 0.3), s * 0.5], { at: [x + (m.rand() - 0.5) * s * 2.2, y + (m.rand() - 0.35) * s * 1.5, z + (m.rand() - 0.5) * 0.05], flat: true, chip: 0.08, detail: 1, ...lit(reds[i % 4], 0.72) })
    }
    tree(-0.42, 1.0, -0.34, 0.085)
    tree(0.3, 0.98, -0.36, 0.1)
    tree(0.1, 0.86, -0.28, 0.06)
    tree(-0.28, 0.85, -0.26, 0.055)
    m.plane(1.2, 0.3, { at: [0, 0.54, -0.22], ...lit('#c65a4c', 0.62) })
  },
}

// ------------------------------------------------------------- on the back wall

function pinboard(m) {
  const { w, h } = PIN
  m.frame(w + 0.1, h + 0.1, 0.055, 0.05, { c: C.wood, r: 0.016, round: 0.04, round2: 0.012, gloss: 0.25 })
  m.plane(w, h, { mid: true, at: [0, 0, 0.016], c: C.cork, grid: 0.12 })
  // specks in the cork
  for (let i = 0; i < 150; i++) {
    const [x, y] = [(m.rand() - 0.5) * (w - 0.04), (m.rand() - 0.5) * (h - 0.04)]
    m.cut(circle(0.004 + m.rand() * 0.005, 5), { at: [x, y, 0.0168], rz: m.rand() * 3, c: m.rand() > 0.5 ? '#c28b55' : '#f0c592' })
  }
  // the map
  const MW = w * 0.9, MH = h * 0.86
  m.at([0, 0, 0.017], { rz: 0.012 }, () => {
    m.box(MW, MH, 0.005, { mid: true, at: [0, 0, 0.0025], c: '#cfe4ff', r: 0, hide: 'back', grid: 0.11 })
    const [lw, lh] = [MW - 0.02, MH - 0.02]
    for (const outline of land) m.extrude(outline.map(([x, y]) => [(x - 0.5) * lw, (y - 0.5) * lh]), 0.009, { at: [0, 0, 0.005], c: '#b4e0b6', r: 0.003, seg: 1, flat: true })
  })

  // a polaroid for every city, in four loose rows, to and fro in the order of
  // the trip, so each can be seen whole and the string never crosses itself
  // (a little to the right: the shelf on the side wall is in front of the left edge)
  const PW = 0.138, PH = PW * 1.2 // (room.js has the same)
  const rows = [6, 5, 6, 5]
  const spots = rows.flatMap((n, r) => Array.from({ length: n }, (_, k) => [((r % 2 ? n - 1 - k : k) - (n - 1) / 2) * 0.173 + 0.07, (1.5 - r) * 0.192]))
  const at = places.map((_, i) => {
    const [x, y] = spots[i] ?? [0, 0]
    return [x + (m.rand() - 0.5) * 0.016, y + (m.rand() - 0.5) * 0.01]
  })
  const pins = []
  places.forEach((p, i) => {
    const turn = (m.rand() - 0.5) * 0.13
    m.part('photo-' + i, [at[i][0], at[i][1], 0.03 + i * 0.0006], { rz: turn, cast: false }, () => {
      m.box(PW, PH, 0.005, { mid: true, c: '#ffffff', r: 0, hide: 'back' })
      m.card(PW * 0.84, PW * 0.84, 1000, (g, s) => postcard(g, s, p), { at: [0, PH * 0.07, 0.0032], c: '#9fb0d8' })
    })
    const pin = [at[i][0] - Math.sin(turn) * PH * 0.44, at[i][1] + Math.cos(turn) * PH * 0.44, 0.04 + i * 0.0006]
    pins.push(pin)
    m.ball(0.0095, { at: pin, c: [C.red, C.butter, C.blue][i % 3], detail: 1, gloss: 0.6 })
  })
  // the red string, from home to everywhere, hanging a little behind the polaroids
  for (let i = 0; i + 1 < pins.length; i++) {
    const [a, b] = [pins[i], pins[i + 1]]
    m.tube([[a[0], a[1], 0.0275], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.014, 0.0275], [b[0], b[1], 0.0275]], 0.0024, { c: C.red, sides: 4, n: 6 })
  }
}

function pennant(m, text, felt, ink) {
  const draw = (g, w, h) => {
    g.fillStyle = felt
    g.fillRect(0, 0, w, h)
    g.fillStyle = ink
    g.globalAlpha = 0.95
    // the school's torch, on a patch at the wide end
    const S = h * 0.5
    torch(g, w * 0.085, h * 0.25, S, ink, felt)
    g.fillStyle = ink
    // smaller and smaller, like the pennant itself
    g.textBaseline = 'middle'
    const letters = [...text].map((ch, i) => {
      const size = h * lerp(0.3, 0.15, i / (text.length - 1))
      g.font = `700 ${size}px ${HAND}`
      return { ch, size, wide: g.measureText(ch).width * 0.97 }
    })
    const fit = Math.min(1, (w * 0.56) / letters.reduce((s, l) => s + l.wide, 0))
    let at = w * 0.085 + S + w * 0.03
    for (const l of letters) {
      g.font = `700 ${l.size * fit}px ${HAND}`
      g.fillText(l.ch, at, h * 0.52)
      at += l.wide * fit
    }
    g.globalAlpha = 1
    g.fillRect(0, 0, w * 0.055, h)
  }
  const uv = m.atlas.add(560, 246, draw)
  const wave = (x, y, z) => [x, y, z + 0.012 * Math.sin(x * 13) * smooth(0, 0.2, x) + 0.006]
  m.extrude(soften([[0, -0.1], [0.46, -0.004], [0.46, 0.004], [0, 0.1]], 0.008, 2), 0.007, { c: '#ffffff', uv, bounce: felt, r: 0.002, seg: 1, warp: wave })
  m.box(0.022, 0.23, 0.018, { mid: true, at: [-0.008, 0, 0.01], c: C.butter, r: 0.006 })
}

// The NYU torch, in a square patch with a stitched edge: a flame, a cup, and a
// handle that tapers to a knob, in the felt's colour on the ink's.
function torch(g, x, y, S, patch, flame) {
  g.save()
  g.globalAlpha = 1
  g.fillStyle = patch
  g.beginPath()
  g.roundRect(x, y, S, S, S * 0.06)
  g.fill()
  g.strokeStyle = flame
  g.lineWidth = S * 0.025
  g.setLineDash([S * 0.06, S * 0.045])
  g.beginPath()
  g.roundRect(x + S * 0.06, y + S * 0.06, S * 0.88, S * 0.88, S * 0.04)
  g.stroke()
  g.setLineDash([])
  const cx = x + S / 2, top = y + S * 0.1
  g.fillStyle = flame
  // (a touch bigger than drawn below, so it reads from across the room)
  g.translate(cx, y + S * 0.5)
  g.scale(1.1, 1.06)
  g.translate(-cx, -(y + S * 0.5))
  // the flame, leaning a little, with a tongue curling off it
  g.beginPath()
  g.moveTo(cx + S * 0.02, top)
  g.bezierCurveTo(cx + S * 0.2, top + S * 0.12, cx + S * 0.15, top + S * 0.27, cx, top + S * 0.29)
  g.bezierCurveTo(cx - S * 0.15, top + S * 0.27, cx - S * 0.13, top + S * 0.12, cx - S * 0.03, top + S * 0.05)
  g.quadraticCurveTo(cx - S * 0.02, top + S * 0.13, cx + S * 0.03, top + S * 0.15)
  g.quadraticCurveTo(cx - S * 0.03, top + S * 0.07, cx + S * 0.02, top)
  g.fill()
  // the cup
  g.beginPath()
  g.moveTo(cx - S * 0.15, top + S * 0.32)
  g.lineTo(cx + S * 0.15, top + S * 0.32)
  g.lineTo(cx + S * 0.09, top + S * 0.41)
  g.lineTo(cx - S * 0.09, top + S * 0.41)
  g.closePath()
  g.fill()
  // the handle, with two bands
  g.beginPath()
  g.moveTo(cx - S * 0.08, top + S * 0.43)
  g.lineTo(cx + S * 0.08, top + S * 0.43)
  g.lineTo(cx + S * 0.045, top + S * 0.7)
  g.lineTo(cx - S * 0.045, top + S * 0.7)
  g.closePath()
  g.fill()
  g.fillStyle = patch
  for (const k of [0.52, 0.6]) g.fillRect(cx - S * 0.09, top + S * k, S * 0.18, S * 0.022)
  g.fillStyle = flame
  g.beginPath()
  g.arc(cx, top + S * 0.72, S * 0.05, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

function wallNote(m) {
  m.box(0.36, 0.23, 0.004, { mid: true, at: [0, 0, 0.004], c: '#fff0a8', r: 0.002, seg: 1 })
  m.card(0.345, 0.2, 1100, (g, w, h) => {
    const words = about.hello.split(' ')
    const lines = ['']
    for (const word of words) {
      if ((lines[lines.length - 1] + word).length > 16) lines.push('')
      lines[lines.length - 1] += word + ' '
    }
    lines.forEach((t, i) => write(g, t.trim(), w / 2, (h * (i + 0.5)) / lines.length, (h / lines.length) * 0.74, '#1d2a5b'))
  }, { at: [0, -0.008, 0.0068], c: '#fff0a8' })
  m.box(0.1, 0.034, 0.003, { mid: true, at: [0, 0.115, 0.0075], rz: -0.06, c: '#bcd0ff', r: 0.001, seg: 1 })
}

// --------------------------------------------------------------------- her desk

function desk(m) {
  const { w, d, y } = DESK
  m.box(w, 0.045, d, { at: [0, y - 0.045, 0], c: C.light, r: 0.018, gloss: 0.3, grid: 0.07 })
  m.at([-w / 2 + 0.22, 0, 0], {}, () => {
    m.box(0.36, y - 0.075, d - 0.07, { at: [0, 0.03, 0], c: '#ffffff', r: 0.016, grid: 0.1 })
    m.twice(() => m.cyl(0.018, 0.022, 0.035, { at: [0.14, 0, 0.16], c: C.wood, sides: 8, r: 0.004 }))
    for (let i = 0; i < 3; i++) {
      m.box(0.305, 0.14, 0.022, { at: [0, 0.058 + i * 0.156, d / 2 - 0.034], c: ['#f3f1ff', '#e6ebff', '#f3f1ff'][i], r: 0.01, grid: 0.1 })
      m.ball(0.017, { at: [0, 0.128 + i * 0.156, d / 2 - 0.004], c: C.blue, detail: 1, gloss: 0.5 })
    }
  })
  for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) m.cyl(0.018, 0.028, y - 0.04, { at: [w / 2 - 0.07, 0, z], c: C.wood, sides: 8, r: 0.005 })

  m.at([0, y, 0], {}, () => {
    // the lamp
    m.at([LAMP[0] - DESK.x, 0, -0.06], {}, () => {
      m.cyl(0.074, 0.062, 0.022, { c: C.butter, sides: 16, r: 0.009, gloss: 0.4 })
      m.tube([[-0.02, 0.02, 0], [-0.066, 0.17, 0], [-0.052, 0.34, 0.02], [0, 0.4, 0.075], [0, 0.385, 0.1]], 0.0095, { c: C.butter, sides: 7, n: 18, gloss: 0.4 })
      m.at([0, 0.315, 0.104], { rx: -0.16 }, () => {
        m.lathe([[0.112, 0], [0.104, 0.034], [0.07, 0.078], [0.03, 0.1], [0, 0.104]], { c: C.butter, sides: 14, flat: true, chip: 0.03, glow: 0.34 })
        m.lathe([[0, 0.098], [0.026, 0.094], [0.066, 0.072], [0.099, 0.03], [0.112, 0]], { c: '#fff3cf', sides: 14, glow: 1.2 })
        m.ball(0.034, { at: [0, 0.034, 0], c: '#fff2c4', glow: 3.4, detail: 1 })
        m.light({ at: [0, 0.03, 0], r: 0.038, c: '#ffb659', power: 0.3, rays: 72, halo: 0.5 })
      })
    })
    laptop(m)
    notebook(m)
    // a mug of pens
    m.at([0.5, 0, -0.14], {}, () => {
      m.lathe([[0, 0], [0.034, 0], [0.038, 0.008], [0.038, 0.082], [0.032, 0.082], [0.032, 0.05]], { c: '#8fa8f8', sides: 12, flat: true })
      ;[['#ff9a85', 0.2, 0.1], [C.butter, -0.24, 0.5], ['#7fd0b0', 0.1, -0.5], ['#ffffff', -0.05, -0.1]].forEach(([c, a, b], i) => {
        m.at([0, 0.02, 0], { rz: a, rx: b * 0.3 }, () => {
          m.cyl(0.0062, 0.0062, 0.12 + i * 0.01, { c, sides: 6, r: 0 })
          m.cyl(0.0062, 0, 0.016, { at: [0, 0.12 + i * 0.01, 0], c: '#ffe3bd', sides: 6, r: 0 })
        })
      })
    })
    // the CV, in its folder, against the wall
    m.part('folder', [0.33, 0, -0.17], { ry: -0.14, rx: -0.12 }, () => {
      m.box(0.19, 0.245, 0.018, { c: '#ffb66b', r: 0.008 })
      m.box(0.07, 0.03, 0.016, { at: [-0.05, 0.235, 0], c: '#ffb66b', r: 0.006 })
      m.box(0.17, 0.02, 0.01, { at: [0.0, 0.236, -0.002], c: '#ffffff', r: 0.002, seg: 1 })
      m.card(0.1, 0.055, 1000, (g, w2, h2) => {
        g.fillStyle = '#fffaf0'
        g.fillRect(0, 0, w2, h2)
        write(g, 'cv', w2 / 2, h2 / 2, h2 * 0.85, '#1d2a5b')
      }, { at: [0, 0.13, 0.0095], c: '#fffaf0' })
    })
    // the envelope, with a heart on it
    m.at([-0.17, 0.004, 0.15], { ry: 0.2 }, () => {
      m.box(0.17, 0.012, 0.11, { c: '#ffe6ea', r: 0.004, seg: 1 })
      // (its flap opens about the far edge, and the letter comes up out of it)
      held(m, 'flap', [0, 0.013, -0.053], () => {
        m.extrude([[-0.083, 0.053], [0, -0.012], [0.083, 0.053]], 0.004, { at: [0, 0.012, 0], rx: -Math.PI / 2, c: '#ffd3db', r: 0.001, seg: 1 })
        m.extrude(heart(0.034, 16), 0.006, { at: [0, 0.015, 0.004], rx: -Math.PI / 2, c: C.red, r: 0.002, seg: 1 })
      })
      m.part('letter', [0, 0.007, 0], { rx: -Math.PI / 2, cast: false }, () => {
        m.box(0.15, 0.094, 0.003, { mid: true, c: C.white, r: 0.001, seg: 1 })
        m.card(0.145, 0.09, 1500, (g, w2, h2) => {
          g.fillStyle = '#fffaf3'
          g.fillRect(0, 0, w2, h2)
          write(g, 'write to me!', w2 / 2, h2 * 0.5, h2 * 0.3, '#34428c')
        }, { at: [0, 0, 0.0018], c: C.white })
      })
    })
    // the card holder
    m.at([0.49, 0, 0.12], { ry: -0.3 }, () => {
      m.box(0.12, 0.034, 0.05, { c: '#8fa8f8', r: 0.008 })
      for (const z of [-0.012, 0.012]) m.box(0.1, 0.066, 0.004, { at: [0, 0.014, z], rx: -0.2, c: '#ffffff', r: 0.001, seg: 1 })
      m.part('bizcard', [0, 0.014, 0], { rx: -0.2, cast: false }, () => {
        m.box(0.1, 0.066, 0.004, { c: '#ffffff', r: 0.001, seg: 1, glow: 0.6, group: 0 })
        m.card(0.094, 0.06, 1800, (g, w2, h2) => {
          g.fillStyle = '#ffffff'
          g.fillRect(0, 0, w2, h2)
          g.fillStyle = '#4a78e6'
          g.fillRect(0, 0, w2, h2 * 0.2)
          write(g, 'srotosshini', w2 / 2, h2 * 0.5, h2 * 0.26, '#1d2a5b')
          write(g, 'linkedin', w2 / 2, h2 * 0.78, h2 * 0.17, '#4a78e6')
        }, { at: [0, 0.033, 0.0024], c: '#ffffff', glow: 0.6, group: 0 })
      })
    })
  })
}

function laptop(m) {
  m.at([-0.035, 0, -0.04], { ry: 0.06 }, () => {
    m.box(0.35, 0.017, 0.235, { at: [0, 0, 0.02], c: '#dfe3f8', r: 0.007, gloss: 0.5 })
    for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) m.box(0.022, 0.004, 0.02, { at: [-0.14 + i * 0.028, 0.0155, -0.052 + j * 0.026], c: '#8d99d8', r: 0, hide: 'bottom back' })
    m.box(0.1, 0.002, 0.056, { at: [0, 0.0165, 0.098], c: '#c3cbf0', r: 0.0005, seg: 1 })
    m.part('lid', [0, 0.014, -0.098], { rx: -0.3 }, () => {
      m.box(0.35, 0.235, 0.013, { c: '#dfe3f8', r: 0.006, gloss: 0.5 })
      m.card(0.325, 0.206, 1100, screen, { at: [0, 0.12, 0.0075], c: '#4a5bc0', glow: 0.95, gloss: 0.5 })
      m.light({ at: [0, 0.12, 0.012], dir: [0, 0, 1], w: 0.3, h: 0.19, c: '#8ea6ff', power: 0.02, rays: 24 })
    })
  })
}

function notebook(m) {
  m.at([0.285, 0.004, 0.09], { ry: -0.2 }, () => {
    m.box(0.31, 0.008, 0.215, { c: C.blue, r: 0.003, seg: 1 })
    m.twice((side) => {
      const uv = m.atlas.add(150, 200, (g, w, h) => {
        g.fillStyle = '#fffaf0'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#b9c6ee'
        g.lineWidth = 2
        for (let i = 1; i < 11; i++) {
          g.beginPath()
          g.moveTo(10, (h * i) / 11)
          g.lineTo(w - 10, (h * i) / 11)
          g.stroke()
        }
        g.strokeStyle = '#34428c'
        g.lineWidth = 3.4
        for (let i = 1; i < (side > 0 ? 8 : 10); i++) {
          g.beginPath()
          for (let k = 0; k <= 22; k++) {
            const x = 14 + (k / 22) * (w - 32) * (0.82 + ((i * 37) % 10) / 55)
            g[k ? 'lineTo' : 'moveTo'](x, (h * i) / 11 - 5 + Math.sin(k * 2.1 + i * 3) * 3.4 * (k % 5 ? 1 : 0.2))
          }
          g.stroke()
        }
      })
      m.skin(8, 1, (u, v) => [0.004 + u * 0.144, 0.008 + 0.016 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.8, 0.1 - v * 0.2], { c: '#ffffff', uv, bounce: '#fffaf0', two: true, thick: 0.01 })
    })
    // a page that turns
    m.part('leaf', [0, 0.012, 0], { cast: false }, () => {
      const uv = m.atlas.add(150, 200, (g, w, h) => {
        g.fillStyle = '#fffaf0'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#b9c6ee'
        g.lineWidth = 2
        for (let i = 1; i < 11; i++) g.strokeRect(10, (h * i) / 11, w - 20, 0.01)
      })
      m.skin(8, 1, (u, v) => [0.004 + u * 0.142, 0.014 * Math.sin(Math.PI * u), 0.098 - v * 0.196], { c: '#ffffff', uv, bounce: '#fffaf0', two: true, thick: 0.002 })
    })
    m.part('pencil', [0.12, 0.03, 0.03], { ry: 0.7, rz: Math.PI / 2 - 0.06 }, () => {
      m.cyl(0.0062, 0.0062, 0.13, { c: C.coral, sides: 6, r: 0.002 })
      m.cyl(0.0062, 0.001, 0.018, { at: [0, 0.13, 0], c: '#ffe3bd', sides: 6, r: 0 })
    })
  })
}

// what is on her laptop: a year of little squares
function screen(g, w, h) {
  g.fillStyle = '#1c2560'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#2b378a'
  g.fillRect(0, 0, w, h * 0.13)
  ;['#ff8f85', '#ffd066', '#8fe0b4'].forEach((c, i) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(h * 0.07 + i * h * 0.075, h * 0.065, h * 0.024, 0, 7)
    g.fill()
  })
  write(g, 'github', w * 0.5, h * 0.068, h * 0.085, '#dfe6ff')
  const k = h * 0.085
  const shades = ['#2a3580', '#4a63c8', '#6f93f2', '#a9c6ff', '#e2edff']
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 7; j++) {
      const v = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1
      g.fillStyle = shades[Math.floor(v * v * 4.99)]
      g.beginPath()
      g.roundRect(w * 0.06 + i * k * 1.1, h * 0.22 + j * k * 1.1, k * 0.9, k * 0.9, k * 0.2)
      g.fill()
    }
}

function chair(m) {
  const c = C.butter
  m.box(0.36, 0.06, 0.34, { at: [0, 0.33, 0], c, r: 0.028, seg: 3, grid: 0.1 })
  m.twice(() => {
    for (const z of [-0.12, 0.12]) m.tube([[0.135, 0.34, z], [0.165, 0, z * 1.35]], (t) => lerp(0.019, 0.013, t), { c: C.wood, sides: 7, n: 2 })
    m.tube([[0.12, 0.36, 0.145], [0.125, 0.5, 0.17]], 0.013, { c: C.wood, sides: 7, n: 2 })
  })
  // its back has cat ears
  m.at([0, 0.43, 0.15], { rx: 0.12 }, () => {
    const back = soften([[-0.17, 0], [0.17, 0], [0.185, 0.2], [0.172, 0.34], [0.1, 0.262], [-0.1, 0.262], [-0.172, 0.34], [-0.185, 0.2]], 0.05, 4)
    m.extrude(back, 0.05, { c, r: 0.02, seg: 3, back: true })
  })
}

// ------------------------------------------------------------------ on the floor

function rug(m) {
  const ring = (from, to, c, o = {}) => {
    const n = Math.ceil((from - to) / 0.075)
    const pts = Array.from({ length: n + 1 }, (_, i) => [lerp(from, to, i / n) * 0.8, 0.012 + (1 - lerp(from, to, i / n)) * 0.008])
    m.lathe(o.edge ? [[from * 0.8, 0], ...pts] : pts, { c, sides: 54, s: [1, 1, 0.625], ...o })
  }
  ring(1, 0.86, C.white, {
    edge: true,
    warp: (x, y, z) => {
      const k = 1 + 0.028 * Math.cos(Math.atan2(z, x) * 18) * smooth(0.7, 0.8, Math.hypot(x, z))
      return [x * k, y, z * k]
    },
  })
  ring(0.86, 0.79, '#7f97f0')
  ring(0.79, 0.7, C.white)
  ring(0.7, 0.52, '#ffc9bd')
  ring(0.52, 0.46, C.white)
  ring(0.46, 0, '#9db0f8')
}

// an instant camera on its tripod, its lens to the front
export function camera(m) {
  const top = 0.5
  m.tube([[0, top - 0.17, 0], [0, top + 0.02, 0]], 0.016, { c: '#6b5a8a', sides: 8, n: 2 })
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI
    m.tube([[Math.sin(a) * 0.02, top - 0.03, Math.cos(a) * 0.02], [Math.sin(a) * 0.19, 0.012, Math.cos(a) * 0.19]], (t) => lerp(0.0155, 0.0115, t), { c: C.wood, sides: 7, n: 2 })
    m.ball(0.018, { at: [Math.sin(a) * 0.19, 0.016, Math.cos(a) * 0.19], c: '#6b5a8a', detail: 1 })
  }
  m.cyl(0.05, 0.055, 0.03, { at: [0, top, 0], c: '#6b5a8a', sides: 12, r: 0.008 })
  m.part('camera', [0, top + 0.03, 0], {}, () => {
    m.box(0.32, 0.24, 0.17, { c: '#9cc6ff', r: 0.04, seg: 3, gloss: 0.35 })
    m.box(0.326, 0.075, 0.176, { c: C.white, r: 0.034, seg: 3, gloss: 0.35 })
    ;['#ff8f7d', '#ffc95c', '#8fdcae'].forEach((c, i) => m.box(0.018, 0.078, 0.006, { at: [-0.018 + i * 0.018, 0.0, 0.088], c, r: 0.002, seg: 1 }))
    // the lens
    m.at([0, 0.135, 0.08], { rx: Math.PI / 2 }, () => {
      m.lathe([[0.09, 0], [0.09, 0.022], [0.084, 0.03], [0.074, 0.03], [0.074, 0.05], [0.068, 0.056], [0.054, 0.056], [0.05, 0.034]], { c: '#ffffff', sides: 22, gloss: 0.4 })
      m.lathe([[0.051, 0.036], [0.03, 0.044], [0, 0.047]], { c: '#222b63', sides: 18, gloss: 1 })
    })
    m.ball([0.016, 0.02, 0.004], { at: [-0.022, 0.158, 0.1265], rz: 0.6, c: '#cfe0ff', detail: 1, glow: 0.3 })
    // flash, viewfinder, button
    m.box(0.072, 0.044, 0.02, { at: [-0.108, 0.172, 0.08], c: '#fff6d6', r: 0.008, glow: 0.5 })
    m.box(0.044, 0.036, 0.02, { at: [0.112, 0.176, 0.08], c: '#27336e', r: 0.008, gloss: 0.8 })
    m.cyl(0.019, 0.019, 0.016, { at: [0.11, 0.236, 0.02], c: C.red, sides: 12, r: 0.005 })
    // the strap
    m.tube([[0.16, 0.19, 0], [0.235, 0.12, 0.02], [0.225, -0.02, 0.03], [0.185, -0.07, 0.02], [0.165, 0.03, 0.0]], 0.0085, { c: C.coral, sides: 6, n: 20 })
    // the photo, coming out of the top
    m.box(0.17, 0.008, 0.026, { at: [-0.02, 0.235, -0.015], c: '#27336e', r: 0.003, seg: 1 })
    m.part('print', [-0.02, 0.3, -0.015], { rx: -0.08, rz: 0.03 }, () => {
      m.box(0.125, 0.15, 0.005, { mid: true, c: '#ffffff', r: 0.002, seg: 1 })
      m.card(0.105, 0.105, 1000, (g, s) => postcard(g, s, places.find((p) => p.slug === 'shanghai') ?? places[0]), { at: [0, 0.011, 0.0032], c: '#7f83c8' })
    })
  })
}

export function violin(m) {
  // the open case
  const shape = (k) => {
    const half = [[0, 0], [0.12, 0.005], [0.165, 0.07], [0.158, 0.2], [0.125, 0.32], [0.105, 0.5], [0.098, 0.74], [0.075, 0.82], [0, 0.835]]
    const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
    const n = 44
    return Array.from({ length: n }, (_, i) => curve(pts, i / n, true)).map(([x, y]) => [x * k, 0.42 + (y - 0.42) * (1 - (1 - k) * 0.42)])
  }
  m.rim(shape(1), shape(0.87), 0.13, { c: '#3a4da8', r: 0.02, seg: 3, width: 0.022, floor: 0.04, gloss: 0.25 })
  m.extrude(shape(0.9), 0.045, { c: '#a9b6ff', r: 0.004, seg: 1 })
  // the violin in it
  m.part('violin', [0, 0.06, 0.052], { cast: false }, () => {
    const half = [[0, 0], [0.066, 0.008], [0.102, 0.06], [0.094, 0.118], [0.064, 0.15], [0.06, 0.19], [0.078, 0.222], [0.084, 0.262], [0.064, 0.306], [0.024, 0.322], [0, 0.324]]
    const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
    const body = Array.from({ length: 48 }, (_, i) => curve(pts, i / 48, true))
    m.extrude(body, 0.04, { c: '#a8501f', r: 0.012, seg: 2, gloss: 0.7 })
    m.extrude(body.map(([x, y]) => [x * 0.93, 0.162 + (y - 0.162) * 0.955]), 0.046, { c: '#d9782f', r: 0.01, seg: 2, gloss: 0.75 })
    m.twice(() => m.tube([[0.046, 0.188, 0.0465], [0.036, 0.176, 0.0475], [0.04, 0.152, 0.0475], [0.044, 0.13, 0.0475], [0.034, 0.12, 0.0465]], 0.0034, { c: '#3a1c12', sides: 5, n: 14 }))
    m.box(0.03, 0.29, 0.014, { at: [0, 0.215, 0.05], c: '#2c2330', r: 0.005, gloss: 0.5 })
    m.box(0.026, 0.19, 0.03, { at: [0, 0.32, 0.018], c: '#b55a24', r: 0.008, gloss: 0.6 })
    m.tube([[0, 0.5, 0.034], [0, 0.565, 0.026], [0, 0.6, 0.034], [0, 0.604, 0.056], [0, 0.584, 0.062], [0, 0.578, 0.046]], (t) => lerp(0.0165, 0.01, t), { c: '#b55a24', sides: 8, n: 16, gloss: 0.6 })
    m.twice((s) => {
      for (const y of [0.528, 0.556]) m.at([0.012, y + (s > 0 ? 0.008 : 0), 0.03], { rz: -Math.PI / 2 }, () => m.cyl(0.0055, 0.009, 0.034, { c: '#2c2330', sides: 6, r: 0.002 }))
    })
    m.extrude([[-0.013, 0.085], [-0.008, 0.016], [0.008, 0.016], [0.013, 0.085]], 0.01, { at: [0, 0, 0.05], c: '#2c2330', r: 0.003 })
    m.box(0.056, 0.02, 0.006, { at: [0, 0.133, 0.05], c: '#ffe2b4', r: 0.002, seg: 1 })
    for (let i = 0; i < 4; i++) {
      const x = -0.0105 + i * 0.007
      m.tube([[x, 0.085, 0.062], [x, 0.143, 0.071], [x * 0.72, 0.5, 0.066]], 0.0011, { c: '#fff6e0', sides: 4, n: 4 })
    }
  })
  // the bow
  m.part('bow', [0.118, 0.16, 0.07], { rz: 0.085, cast: false }, () => {
    m.tube([[0, 0, 0.012], [0.004, 0.3, 0.02], [0, 0.58, 0.012]], 0.005, { c: '#7a3b22', sides: 6, n: 8 })
    m.tube([[-0.013, 0.02, 0.01], [-0.01, 0.57, 0.01]], 0.0028, { c: '#fff6e0', sides: 4, n: 2 })
    m.box(0.022, 0.045, 0.014, { at: [-0.006, 0.0, 0.01], c: '#2c2330', r: 0.004, seg: 1 })
  })
}

// A keyboard on an X stand: 17 white keys, the black ones between, a little
// glowing screen and knobs, and a sheet of music. The middle eight white keys
// are each a part of their own, so they can go down as a tune is played.
export function keyboard(m) {
  const { n, w } = KEYS, kw = w / n, top = 0.56, ink = '#262a40'
  // the stand
  for (const x of [-w / 2 + 0.07, w / 2 - 0.07]) {
    m.tube([[x, 0, -0.13], [x, top - 0.05, 0.09]], 0.011, { c: '#3b3f58', sides: 6, n: 2 })
    m.tube([[x, 0, 0.11], [x, top - 0.05, -0.11]], 0.011, { c: '#3b3f58', sides: 6, n: 2 })
    m.box(0.03, 0.012, 0.26, { at: [x, 0, 0], c: '#3b3f58', r: 0.005, seg: 1 })
  }
  // the body, and the panel along the back
  m.box(w + 0.08, 0.06, 0.25, { at: [0, top - 0.06, 0], c: ink, r: 0.02, seg: 2, gloss: 0.4 })
  m.box(w + 0.06, 0.022, 0.08, { at: [0, top, -0.08], c: '#353a57', r: 0.008, seg: 1, gloss: 0.35 })
  m.box(0.1, 0.006, 0.04, { at: [0.06, top + 0.022, -0.08], c: '#8fe9ff', glow: 1.6, r: 0.002, seg: 1 })
  for (const [i, c] of [[0, '#ff7fa5'], [1, '#ffd766'], [2, '#9edc9a']]) m.cyl(0.012, 0.012, 0.014, { at: [-w / 2 + 0.04 + i * 0.04, top + 0.022, -0.08], c, sides: 8, r: 0.003 })
  for (let i = 0; i < 6; i++) m.box(0.022, 0.006, 0.014, { at: [w / 2 - 0.1 + (i % 3) * 0.03, top + 0.022, -0.095 + Math.floor(i / 3) * 0.028], c: i % 2 ? '#c9cff0' : '#fffaf3', r: 0.002, seg: 1 })
  // a sheet of music, leaning on the back
  m.at([-0.1, top + 0.02, -0.115], { rx: -0.32 }, () => {
    m.box(0.2, 0.15, 0.005, { c: '#fffaf3', r: 0.002, seg: 1 })
    for (let r = 0; r < 3; r++) for (let l = 0; l < 5; l++) m.box(0.17, 0.0016, 0.001, { at: [0, 0.03 + r * 0.04 + l * 0.0055, 0.003], c: '#8b90b5', r: 0, seg: 1 })
  })
  // the keys: white, then black between them
  const key = (i) => m.box(kw - 0.003, 0.02, 0.13, { at: [0, -0.02, 0.065], c: '#fffaf3', r: 0.003, seg: 1, gloss: 0.3 })
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + kw * (i + 0.5)
    const at = [x, top, -0.035]
    if (i >= 7 && i < 15) m.part('key-' + (i - 7), at, {}, () => key(i))
    else m.at(at, {}, () => key(i))
    if ([0, 1, 3, 4, 5].includes(i % 7) && i < n - 1) m.box(kw * 0.56, 0.02, 0.08, { at: [x + kw / 2, top, 0.006], c: '#1d1b26', r: 0.003, seg: 1, gloss: 0.6 })
  }
}

export function suitcase(m) {
  const c = '#ff9f8a'
  const [w, h, d] = [0.56, 0.4, 0.2]
  m.twice(() => m.cyl(0.024, 0.024, 0.03, { at: [0.2, 0, 0], c: C.navy, sides: 10, r: 0.006 }))
  m.at([0, 0.026, 0], {}, () => {
    m.box(w, h, d, { c, r: 0.055, seg: 3, gloss: 0.35 })
    m.extrude(rect(w + 0.008, h + 0.008, 0.075, 6), 0.012, { at: [0, h / 2, -0.006], c: '#fff0dc', r: 0.004, seg: 1, back: true })
    for (const x of [-0.192, 0.192]) {
      m.box(0.042, h + 0.012, d + 0.012, { at: [x, -0.006, 0], c: '#9b5a3c', r: 0.02, seg: 2 })
      m.frame(0.05, 0.042, 0.01, 0.01, { at: [x, h * 0.62, d / 2 + 0.004], c: C.butter, r: 0.003, round: 0.008, gloss: 0.7 })
    }
    m.tube([[-0.075, h, 0], [-0.066, h + 0.046, 0], [0.066, h + 0.046, 0], [0.075, h, 0]], 0.0135, { c: '#9b5a3c', sides: 8, n: 16 })
    // a sticker from everywhere she has been
    const flag = (x, y, r, draw) => m.card(0.104, 0.072, 800, draw, { at: [x, y, d / 2 + 0.0018], rz: r, c: '#ffffff' })
    const fill = (g, c2, ...r) => ((g.fillStyle = c2), g.fillRect(...r))
    const dot = (g, c2, x, y, r) => ((g.fillStyle = c2), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill())
    flag(-0.085, 0.302, 0.1, (g, a, b) => (fill(g, '#0a7a5a', 0, 0, a, b), dot(g, '#f0424f', a * 0.46, b / 2, b * 0.28))) // Bangladesh
    flag(-0.07, 0.1, -0.14, (g, a, b) => (fill(g, '#ffffff', 0, 0, a, b), dot(g, '#d8283c', a / 2, b / 2, b * 0.28))) // Japan
    flag(0.06, 0.272, -0.16, (g, a, b) => (fill(g, '#e0302c', 0, 0, a, b), dot(g, '#ffde3b', a * 0.24, b * 0.34, b * 0.16), [0.12, 0.28, 0.46, 0.62].forEach((y, i) => dot(g, '#ffde3b', a * (i % 3 ? 0.54 : 0.45), b * y, b * 0.05)))) // China
    flag(-0.03, 0.2, 0.1, (g, a, b) => (fill(g, '#0b8a4b', 0, 0, a, b / 3), fill(g, '#ffffff', 0, b / 3, a, b / 3), fill(g, '#2a2a30', 0, (b * 2) / 3, a, b / 3), fill(g, '#e0302c', 0, 0, a * 0.28, b))) // UAE
    flag(0.082, 0.14, 0.14, (g, a, b) => {
      for (let i = 0; i < 14; i++) fill(g, i % 2 ? '#ffffff' : '#d8283c', 0, (b * i) / 14, a, b / 14 + 1)
      fill(g, '#203a8f', 0, 0, a * 0.5, b * 0.57)
      dot(g, '#ffd23b', a * 0.2, b * 0.28, b * 0.17)
      dot(g, '#203a8f', a * 0.25, b * 0.28, b * 0.14)
      dot(g, '#ffd23b', a * 0.36, b * 0.28, b * 0.08)
    }) // Malaysia
  })
}

// on the left wall: books, a trophy, a little goo
function wallShelf(m) {
  const w = 0.84
  m.box(w, 0.034, 0.2, { at: [0, -0.034, 0.1], c: C.light, r: 0.01 })
  m.twice(() => m.box(0.024, 0.09, 0.14, { at: [w / 2 - 0.1, -0.12, 0.075], c: '#ffffff', r: 0.008 }))
  const cols = [C.coral, C.blue, C.butter, '#7fd0b0', '#ffffff', '#8fa8f8', C.coral]
  const end = (() => {
    let at = 0
    m.at([w / 2 - 0.36, 0, 0.1], {}, () => (at = books(m, cols.map((c, i) => ({ c, band: i === 4 ? C.coral : '#fff1cf' })), { h: 0.24, d: 0.15 })))
    return w / 2 - 0.36
  })()
  m.at([end - 0.11, 0, 0.11], { ry: -1.0, s: 1.2 }, () => m.part('goo', [0, 0, 0], {}, () => goo(m)))
  m.at([-w / 2 + 0.11, 0, 0.1], {}, () => {
    pot(m, 0.052, 0.07, { c: '#8fa8f8' })
    for (let i = 0; i < 8; i++) m.at([0, 0.065, 0], { ry: i * 0.79 + 0.2, rx: -0.5 - (i % 2) * 0.35 }, () => leaf(m, 0.11, 0.04, { c: '#6cc08a', bend: 1.3 }))
  })
}

// the goo from Patchwork
function goo(m) {
  m.lathe([[0, 0], [0.066, 0.002], [0.07, 0.014], [0.054, 0.03], [0.05, 0.06], [0.038, 0.09], [0.016, 0.106], [0, 0.11]], { c: '#8fe3c0', sides: 12, flat: true, chip: 0.04, gloss: 0.6 })
  m.twice(() => m.ball([0.0075, 0.0105, 0.004], { at: [0.0175, 0.058, 0.047], c: '#1c1513', detail: 1 }))
  m.tube([[-0.008, 0.044, 0.0515], [0, 0.04, 0.0525], [0.008, 0.044, 0.0515]], 0.0022, { c: '#1c1513', sides: 4, n: 4 })
}

function gamepad(m) {
  const c = '#8fa8f8'
  const half = [[0, -0.034], [0.034, -0.034], [0.07, -0.066], [0.1, -0.05], [0.098, 0.0], [0.074, 0.04], [0.034, 0.044], [0, 0.04]]
  const shape = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
  m.at([0, 0.002, 0], { rx: -Math.PI / 2 }, () => {
    m.extrude(Array.from({ length: 40 }, (_, i) => curve(shape, i / 40, true)), 0.032, { c, r: 0.013, seg: 2, gloss: 0.4 })
    m.at([-0.055, 0.008, 0.031], {}, () => (m.box(0.034, 0.011, 0.007, { mid: true, c: C.navy, r: 0.002, seg: 1 }), m.box(0.011, 0.034, 0.007, { mid: true, c: C.navy, r: 0.002, seg: 1 })))
    ;[[0.055, 0.022, '#7fd0b0'], [0.07, 0.008, C.red], [0.055, -0.006, C.butter], [0.04, 0.008, C.blue]].forEach(([x, y, k]) => m.ball([0.0068, 0.0068, 0.005], { at: [x, y, 0.032], c: k, detail: 1 }))
    m.twice(() => m.at([0.026, -0.016, 0.03], { rx: Math.PI / 2 }, () => m.cyl(0.011, 0.013, 0.012, { c: '#ffffff', sides: 10, r: 0.003 })))
  })
  m.tube([[0, 0.016, -0.044], [0.03, 0.008, -0.14], [-0.1, 0.006, -0.2], [-0.2, 0.006, -0.12], [-0.3, 0.006, -0.2]], 0.0045, { c: C.navy, sides: 5, n: 30 })
}

function lantern(m) {
  const [x, y, z] = LANTERN
  m.tube([[x, H, z], [x, y + 0.1, z]], 0.004, { c: '#fff6e0', sides: 5, n: 2 })
  const rows = 9
  const pts = [[0, -0.135]]
  for (let i = 0; i <= rows * 2; i++) {
    const a = lerp(-1.22, 1.22, i / (rows * 2))
    const r = Math.cos(a) * 0.17 * (i % 2 ? 1.035 : 0.985)
    pts.push([r, Math.sin(a) * 0.145])
  }
  pts.push([0, 0.136])
  m.part('lantern', [x, y, z], { cast: false, s: 0.78 }, () => {
    m.lathe(pts, { c: '#ffeec9', sides: 16, flat: true, glow: 0.72 })
    m.cyl(0.05, 0.05, 0.018, { at: [0, 0.13, 0], c: C.wood, sides: 12, r: 0.004 })
    m.cyl(0.05, 0.05, 0.018, { at: [0, -0.148, 0], c: C.wood, sides: 12, r: 0.004 })
  })
  m.light({ at: [x, y, z], r: 0.12, c: '#ffcb80', power: 0.6, rays: 110, halo: 0.75 })
}

// --------------------------------------------------------------------- drawings

function write(g, text, x, y, size, colour, max = x * 1.86) {
  g.font = `600 ${size}px ${HAND}`
  const long = g.measureText(text).width
  if (long > max) g.font = `600 ${(size * max) / long}px ${HAND}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = colour
  g.fillText(text, x, y + size * 0.04)
  g.textAlign = 'left'
}

// A tiny picture of her in each city: flat colours, a few shapes.
// (a trip whose photos are in has a 3D one for each of them, see trips.js)
function postcard(g, s, p, n = 0) {
  const trip = drawn(p.slug, n)
  if (trip) {
    g.imageSmoothingQuality = 'high'
    return g.drawImage(trip, 0, 0, s, s)
  }
  const k = s / 100
  g.save()
  g.scale(k, k)
  const R = (c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h))
  const P = (c, ...pts) => {
    g.fillStyle = c
    g.beginPath()
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
    g.fill()
  }
  const O = (c, x, y, r, r2 = r) => ((g.fillStyle = c), g.beginPath(), g.ellipse(x, y, r, r2, 0, 0, 7), g.fill())
  const sky = (a, b, y = 68) => (R(a, 0, 0, 100, 100), R(b, 0, y, 100, 100 - y))
  const lights = (n, y0, y1) => {
    for (let i = 0; i < n; i++) R(['#ffe08a', '#ff9ac0', '#9fe0ff'][i % 3], (i * 37) % 100, y0 + ((i * 53) % (y1 - y0)), 4, 5)
  }
  let x = 50
  const at = {
    home: () => [sky('#ffe0c0', '#e8a888'), R('#7f97f0', 6, 46, 88, 34), R('#9db0f8', 0, 54, 14, 30), R('#9db0f8', 86, 54, 14, 30), O('#ffffff', 20, 60, 9, 7), O('#ffffff', 80, 60, 9, 7)],
    dunes: () => [sky('#ff9e7c', '#f7b45e', 60), O('#ffe9a8', 72, 34, 13), P('#eb9a4b', [0, 70], [40, 52], [100, 78], [100, 100], [0, 100])],
    burj: () => [sky('#ffc9b8', '#ecd2a4'), P('#9aa6d8', [74, 4], [70, 40], [66, 70], [84, 70], [79, 40]), R('#b9b4d8', 8, 40, 16, 30), R('#a7a6d0', 30, 50, 12, 20)],
    bund: () => [sky('#2a3080', '#4c56b8'), R('#ff76ac', 77, 14, 3, 56), O('#ff5f9e', 78, 48, 11), O('#ff5f9e', 78, 24, 7), R('#3c429f', 6, 34, 16, 36), R('#3c429f', 26, 44, 12, 26), lights(14, 36, 66)],
    forbidden: () => [sky('#a9d4ff', '#d9c3a0'), R('#c9443c', 0, 46, 100, 26), P('#f0b13c', [4, 46], [20, 26], [80, 26], [96, 46]), P('#f0b13c', [24, 26], [34, 14], [66, 14], [76, 26])],
    terracotta: () => [sky('#e9cfa8', '#c99a68'), ...[16, 84].map((v) => (R('#b98256', v - 9, 44, 18, 44), O('#b98256', v, 36, 9)))],
    lanterns: () => [sky('#34306e', '#6b4a6e'), ...[14, 32, 68, 86].map((v, i) => O('#ff5a4a', v, 24 + (i % 2) * 14, 9, 8))],
    moongate: () => [sky('#eef0ea', '#b9c9a8'), O('#9fd0b0', 50, 48, 40), O('#cfeadb', 50, 40, 26)],
    pandas: () => [sky('#c8efc0', '#8fcf8a'), ...[18, 82].map((v) => (O('#ffffff', v, 62, 15), O('#2b2b33', v - 10, 50, 5), O('#2b2b33', v + 10, 50, 5), O('#2b2b33', v - 5, 60, 4), O('#2b2b33', v + 5, 60, 4)))],
    hongyadong: () => [sky('#262a68', '#3b3f8f'), ...[20, 34, 48].map((v, i) => (R('#ffb04a', 6 + i * 4, v, 88 - i * 8, 11), R('#8a3a2c', 4 + i * 4, v - 3, 92 - i * 8, 4)))],
    canton: () => [sky('#ffbfd0', '#9fc0e8'), P('#ff7fae', [66, 70], [76, 34], [68, 8], [84, 8], [78, 34], [88, 70])],
    lijiang: () => [sky('#9cc9ff', '#7fae7a'), P('#7f93cc', [10, 70], [56, 12], [100, 70]), P('#ffffff', [42, 30], [56, 12], [70, 30], [60, 36], [52, 30]), P('#5a5c74', [0, 74], [18, 60], [36, 74])],
    beach: () => [sky('#8fdcff', '#ffe6a8', 72), R('#4fc0e0', 0, 54, 100, 18), O('#fff3a8', 22, 22, 11), R('#a8744a', 84, 26, 5, 48), P('#4fae6a', [86, 28], [60, 24], [74, 14]), P('#4fae6a', [86, 28], [100, 12], [100, 32])],
    ice: () => [sky('#2c3a8c', '#cfe6ff'), P('#9fe6ff', [6, 72], [6, 36], [18, 18], [30, 36], [30, 72]), P('#c6b6ff', [70, 72], [70, 30], [82, 12], [94, 30], [94, 72])],
    pillars: () => [sky('#dcebe6', '#a9c9b4'), R('#8a9f8a', 8, 22, 15, 60), R('#7a927e', 30, 38, 11, 44), R('#8a9f8a', 72, 14, 17, 66), O('#5fa06c', 15, 22, 10, 5), O('#5fa06c', 80, 14, 11, 5)],
    shibuya: () => [sky('#2a2c74', '#5a5c88'), R('#ff6fa8', 6, 14, 22, 30), R('#6fd8ff', 72, 8, 22, 34), R('#ffe06a', 34, 20, 12, 16), ...[0, 1, 2, 3, 4].map((i) => R('#f4f4ff', 4 + i * 20, 76, 11, 24))],
    gion: () => [sky('#ffd0b0', '#c9a888'), R('#7a4a36', 0, 30, 30, 44), R('#7a4a36', 70, 30, 30, 44), P('#54352c', [0, 30], [0, 22], [36, 32], [36, 36]), P('#54352c', [100, 30], [100, 22], [64, 32], [64, 36]), O('#ff6a50', 24, 46, 5, 6), O('#ff6a50', 76, 46, 5, 6)],
    dotonbori: () => [sky('#23265f', '#3a52b0'), R('#ff5a4a', 4, 12, 26, 22), R('#ffd84a', 34, 8, 20, 18), R('#4ad0c0', 72, 14, 24, 24), lights(9, 72, 96)],
    deer: () => [sky('#bfe6b0', '#8fca78'), O('#c98a50', 82, 62, 13, 9), R('#c98a50', 72, 66, 4, 18), R('#c98a50', 88, 66, 4, 18), O('#c98a50', 70, 48, 7), O('#4f9f5c', 16, 30, 18)],
    petronas: () => [sky('#8fb4ff', '#7fc08a'), ...[64, 86].map((v) => P('#e4ecff', [v - 7, 72], [v - 6, 30], [v, 6], [v + 6, 30], [v + 7, 72])), R('#e4ecff', 66, 42, 20, 4)],
    catstatue: () => [sky('#a8e0ff', '#a6d68e'), O('#ffffff', 78, 60, 16, 20), O('#ffffff', 78, 34, 13), P('#ffffff', [66, 30], [66, 14], [76, 24]), P('#ffffff', [90, 30], [90, 14], [80, 24]), O('#2b2b33', 73, 34, 2.4), O('#2b2b33', 83, 34, 2.4)],
  }
  ;(at[p.scene?.place] ?? at.home)()
  if (['burj', 'bund', 'canton', 'beach', 'petronas', 'catstatue', 'deer'].includes(p.scene?.place)) x = 38
  // her
  const [hair, skin] = ['#2b1d1a', '#bf866a']
  O(hair, x, 56, 18, 19)
  R(hair, x - 18, 56, 36, 34)
  P(['beach'].includes(p.scene?.place) ? '#ffd45e' : p.scene?.outfit === 'hanfu' ? '#f5a8bc' : p.scene?.outfit === 'coat' ? '#8fb3e6' : '#4c5cb0', [x - 9, 74], [x + 9, 74], [x + 19, 101], [x - 19, 101])
  O(skin, x, 60, 13, 13.5)
  O('#1c1210', x - 5.4, 61, 2, 2.8)
  O('#1c1210', x + 5.4, 61, 2, 2.8)
  // parted to one side, and a long strand in front
  P(hair, [x - 2, 44], [x - 16, 48], [x - 15, 70], [x - 11, 56])
  P(hair, [x - 3, 44], [x + 16, 46], [x + 15, 84], [x + 9, 90], [x + 11, 66], [x + 8, 54])
  g.restore()
}
