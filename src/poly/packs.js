// The booster packs, opened. Press a glass case: its glass swings up, the pack
// comes out to the front of the box, its top rips off, and its cards jump out and
// fan out over it, the chase card last and face down till it turns itself over.
// Press a card and it comes up close with its page. The way back runs it all
// backwards. Only the browser uses this (the light baker never loads it).
import * as THREE from 'three'
import { lerp, rect, smooth } from './kit.js'
import { CARD, PICTURE, back, cardsOf, chaseOf, face } from './cards.js'
import { words } from '../data/sketches.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const near = (k, want, seconds, dt) => (want > k ? Math.min(want, k + dt / seconds) : Math.max(want, k - dt / seconds))
const ease = (k) => k * k * (3 - 2 * k)
const spring = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 // (a little past it, and back)

const STAGE = { y: 0.13, z: 0.1, tall: 0.6 } // where the pack stands, opened, and how tall it is there
const FAN = { y: 1.17, z: 0.16, s: 1.3, gap: 0.37 }
const SHEEN = { holo: 0.27, glossy: 0.14, matte: 0.05, worn: 0 }
const CUT = 0.86 // how far up a pack it rips

const FORM = rect(CARD.w, CARD.h, 0.018, 4).map(([x, y]) => new THREE.Vector2(x, y))
function side(flip) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(FORM))
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CARD.w + 0.5, p.getY(i) / CARD.h + 0.5)
  if (flip) g.rotateY(Math.PI)
  return g.translate(0, 0, flip ? -0.0072 : 0.0072)
}
let shapes = null
const forms = () => (shapes ??= { front: side(false), back: side(true), edge: new THREE.ExtrudeGeometry(new THREE.Shape(FORM), { depth: 0.014, bevelEnabled: false }).translate(0, 0, -0.007) })

function drawn(draw, wide = 560) {
  const c = Object.assign(document.createElement('canvas'), { width: wide, height: Math.round((wide * CARD.h) / CARD.w) })
  draw(c.getContext('2d'), c.width, c.height)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
let backArt = null

// what catches the light on a card, moving as it is turned
const sheen = (k, rainbow) => new THREE.ShaderMaterial({
  uniforms: { uTilt: { value: 0 }, uK: { value: k } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform float uTilt, uK;
    varying vec2 v;
    void main() {
      float b = v.x * 0.8 + v.y * 0.5 + uTilt;
      vec3 hue = ${rainbow ? '0.55 + 0.45 * cos(6.2832 * (b * 1.6 + vec3(0.0, 0.33, 0.67)))' : 'vec3(1.0)'};
      gl_FragColor = vec4(hue * pow(0.5 + 0.5 * cos(6.2832 * b), 7.0) * uK, 1.0);
    }`,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  toneMapped: false,
})

function makeCard(set, s, loop) {
  const f = forms()
  const finish = s === chaseOf(cardsOf(set)) && set.chaseFinish ? set.chaseFinish : set.finish
  backArt ??= drawn(back)
  const it = new THREE.Group()
  const paint = [
    new THREE.MeshBasicMaterial({ map: drawn((g, a, b) => face(g, a, b, set, s)) }),
    new THREE.MeshBasicMaterial({ map: backArt }),
    new THREE.MeshBasicMaterial({ color: '#dfe5f6' }),
  ]
  it.add(new THREE.Mesh(f.front, paint[0]), new THREE.Mesh(f.back, paint[1]), new THREE.Mesh(f.edge, paint[2]))
  const shine = sheen(SHEEN[finish] ?? 0, finish === 'holo')
  const gloss = new THREE.Mesh(f.front, shine)
  gloss.position.z = 0.0006
  gloss.renderOrder = 7
  it.add(gloss)
  // (its clip, if it has one, on its picture)
  const moving = loop?.(s.video, PICTURE.w, PICTURE.h, 'creative-coding') ?? null
  if (moving) {
    moving.mesh.position.set(PICTURE.x, PICTURE.y, 0.0075)
    it.add(moving.mesh)
    paint.push(moving.mesh.material)
  }
  it.visible = false
  return { it, moving, paint, shine, base: paint.map((p) => p.color.clone()) }
}

// A pack in two pieces, what is above the line and what is below it: its
// triangles are shared out, so the edge is torn. What is stuck on it stays whole.
function tear(mesh, w, h) {
  const geo = mesh.geometry, p = geo.attributes.position
  const index = geo.index ? Array.from(geo.index.array) : Array.from({ length: p.count }, (_, i) => i)
  const parent = new Map()
  const find = (k) => {
    while (parent.get(k) !== k) k = parent.get(k)
    return k
  }
  const key = (i) => {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 5000)).join()
    if (!parent.has(k)) parent.set(k, k)
    return k
  }
  const keys = index.map(key)
  for (let t = 0; t < keys.length; t += 3) for (const o of [1, 2]) {
    const [a, b] = [find(keys[t]), find(keys[t + o])]
    if (a !== b) parent.set(a, b)
  }
  const pieces = new Map()
  for (let t = 0; t < index.length; t += 3) {
    const root = find(keys[t])
    const g = pieces.get(root) ?? { tris: [], y0: Infinity, y1: -Infinity }
    pieces.set(root, g)
    g.tris.push(t)
    for (let o = 0; o < 3; o++) (g.y0 = Math.min(g.y0, p.getY(index[t + o]))), (g.y1 = Math.max(g.y1, p.getY(index[t + o])))
  }
  const low = [], high = []
  for (const g of pieces.values())
    for (const t of g.tris) {
      const tri = [index[t], index[t + 1], index[t + 2]]
      const y = g.y1 - g.y0 > h * 0.6 ? tri.reduce((s, i) => s + p.getY(i) / 3, 0) : (g.y0 + g.y1) / 2
      ;(y > h * CUT * 0.995 ? high : low).push(...tri)
    }
  const top = new THREE.BufferGeometry()
  for (const [name, a] of Object.entries(geo.attributes)) top.setAttribute(name, a)
  geo.setIndex(low)
  top.setIndex(high)
  const strip = new THREE.Mesh(top, mesh.material)
  strip.frustumCulled = false
  // (it turns about its own middle)
  const held = new THREE.Group()
  held.position.set(0, h * 0.93, 0)
  strip.position.set(0, -h * 0.93, 0)
  held.add(strip)
  mesh.add(held)
  return held
}

// `cases`: [{ set, pack, glass, lid, w, h, deep (of the glass), tall }], the
// parts as they stand; idle(i) says how each is moving by itself just now.
export function packs(built, cases, idle) {
  const { group } = built
  const list = cases.map((c) => {
    const chase = chaseOf(cardsOf(c.set))
    const cards = cardsOf(c.set).filter((s) => s !== chase)
    if (chase) cards.push(chase)
    return {
      ...c,
      home: c.pack.position.clone(), foot: c.glass.position.clone(), strip: null,
      open: false, glassK: 0, out: 0, rip: 0, hover: 0, near: false, shakes: 0,
      cards: cards.map((s) => ({ s, chase: s === chase && cards.length > 1, k: 0, turn: 0, up: 0, over: 0, flipped: false, flip: 0, near: false, it: null })),
    }
  })
  let current = null // the one that is open
  let picked = null // the card held up close
  let now = 0, then = 0, lampsWere = null, dim = 0, calm = 0
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }
  addEventListener('pointermove', (e) => ((tilt.tx = (e.clientX / innerWidth) * 2 - 1), (tilt.ty = (e.clientY / innerHeight) * 2 - 1)))

  // ---- paper bits, when one is ripped
  const BITS = 46
  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.022, 0.034), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), BITS)
  bits.frustumCulled = false
  bits.visible = false
  group.add(bits)
  const fly = Array.from({ length: BITS }, () => ({ v: new THREE.Vector3(), at: new THREE.Vector3(), w: 0 }))
  let burst = -9
  const tmp = new THREE.Object3D(), hue = new THREE.Color()
  function throwBits(at, colors, strong = 1) {
    burst = now
    fly.forEach((b, i) => {
      b.at.copy(at)
      b.at.x += (Math.random() - 0.5) * 0.34
      b.v.set((Math.random() - 0.5) * 2.1, 1 + Math.random() * 1.9, Math.random() * 0.7).multiplyScalar(strong)
      b.w = 4 + Math.random() * 9
      bits.setColorAt(i, hue.set(colors[i % colors.length]))
    })
    bits.instanceColor.needsUpdate = true
  }

  // ---- opening and closing
  const wide = () => (built.camera?.aspect ?? 1.7) >= 1
  const perRow = (n) => (wide() ? Math.max(1, n) : Math.min(3, Math.max(1, n)))
  function look(c) {
    const a = built.camera?.aspect ?? 1.7
    const size = Math.max(wide() ? 1.62 : 2.1, (perRow(c.cards.length) * FAN.gap + 0.25) / a)
    built.look?.([0, wide() ? 0.86 : 1.0, STAGE.z], size, () => shut())
  }
  function openPack(c) {
    if (current === c) return
    if (current) shut()
    current = c
    c.open = true
    c.shakes = 0
    if (!c.strip && c.cards.length) c.strip = tear(c.pack, c.w, c.h)
    for (const k of c.cards)
      if (!k.it) {
        Object.assign(k, makeCard(c.set, k.s, built.open?.loop))
        group.add(k.it)
      }
    look(c)
  }
  function shut() {
    if (!current) return
    current.open = false
    current = null
    if (picked) {
      picked = null
      built.open?.close?.()
    }
    built.look?.(null)
  }
  function pick(card) {
    const c = current
    if (!c) return
    if (picked === card) return void (card.flipped = !card.flipped)
    picked = card
    card.flipped = false
    const at = c.cards.indexOf(card), n = c.cards.length
    built.open?.sketch?.(card.s, {
      first: at === 0,
      last: at === n - 1,
      chase: card.chase,
      turn: (d) => c.cards[at + d] && pick(c.cards[at + d]),
      onClose: () => picked === card && (picked = null),
    })
  }

  // ---- what moves
  const from = new THREE.Vector3(), to = new THREE.Vector3(), mouth = new THREE.Vector3(), stage = new THREE.Vector3()
  function moveCase(c, i, dt) {
    const it = idle(i)
    // (the rest keep still while one is open)
    for (const m of ['up', 'hop', 'spin']) it[m] *= 1 - calm
    const cardsIn = c.cards.every((k) => k.k === 0)
    // each thing waits for the one before it, both ways
    const quick = c.open ? 1 : 0.6
    c.glassK = near(c.glassK, c.open || c.out > 0.3 ? 1 : 0, 0.55 * quick, dt)
    c.out = near(c.out, (c.open && c.glassK > 0.6) || (!c.open && c.rip > 0) ? 1 : 0, 0.95 * quick, dt)
    if (c.out === 1 && c.open) c.shakes += dt
    else if (!c.open) c.shakes = 0
    const before = c.rip
    c.rip = near(c.rip, c.cards.length && ((c.open && c.shakes > 0.45) || (!c.open && !cardsIn)) ? 1 : 0, 0.6 * quick, dt)
    c.hover += ((c.near && !current ? 1 : 0) - c.hover) * (1 - Math.exp(-dt * 10))

    // the glass: up, and back on its hinge
    const g = ease(c.glassK), a = 0.5 * g
    const up = Math.max(it.up * (1 - g), c.hover * 0.1) + 0.3 * g
    for (const m of [c.glass, c.lid]) {
      m.position.set(c.foot.x, c.foot.y + up + (-c.deep / 2) * Math.sin(a), c.foot.z - (c.deep / 2) * (1 - Math.cos(a)))
      m.rotation.x = -a
    }

    // the pack: over to the front, turning right round on the way
    const k = ease(c.out), s = lerp(1, STAGE.tall / c.h, k)
    stage.set(0, STAGE.y, STAGE.z)
    c.pack.position.copy(c.home).lerp(stage, k)
    c.pack.position.y += it.hop * (1 - k) + 0.16 * Math.sin(k * Math.PI)
    // (on display, it floats a little and turns to and fro, as if on a slow stand)
    const show = 1 - k
    c.pack.position.y += show * 0.014 * Math.sin(now * 1.1 + i * 1.3)
    // it rattles before it goes (and one with nothing in it yet does only that)
    const rattle = c.out === 1 && (c.cards.length ? c.rip < 0.2 : c.shakes < 0.9) ? Math.sin(now * 46) * 0.05 : 0
    const thump = c.rip > 0 ? Math.sin(clamp(c.rip, 0, 1) * Math.PI) : 0
    c.pack.rotation.set(0.1 * k, it.spin * (1 - k) + Math.PI * 2 * k * (c.out < 1 ? 1 : 0) + tilt.x * 0.16 * k + show * 0.16 * Math.sin(now * 0.45 + i * 1.9), rattle)
    c.pack.scale.set(s * it.sx * (1 + 0.05 * thump), s * it.sy * (1 - 0.05 * thump), s)

    // its top comes off along the line, left to right, and drops away
    if (c.strip) {
      const r = c.rip
      c.strip.position.set(c.w * 1.1 * r * r, c.h * 0.93 + Math.sin(r * Math.PI * 0.8) * 0.2 - 0.25 * r * r, 0.16 * r)
      c.strip.rotation.set(1.2 * r * r, 0.8 * r, -2.6 * r * r)
      c.strip.scale.setScalar(1 - smooth(0.62, 1, r))
      c.strip.visible = r < 1
    }
    mouth.set(0, STAGE.y + STAGE.tall * 0.82, STAGE.z)
    if (c.open && before < 0.22 && c.rip >= 0.22) throwBits(mouth, [c.set.color, '#ffe04f', '#fffaf0', '#ff9ecb', '#9fd8ff'])

    // its cards
    const n = c.cards.length, row = perRow(n), rows = Math.ceil(n / row)
    const rest = c.cards.every((q) => q.chase || q.k > 0.95)
    c.cards.forEach((q, j) => {
      if (!q.it) return
      const mine = c.open ? c.rip > 0.3 + 0.1 * Math.min(j, 6) && (!j || c.cards[j - 1].k > 0.16) : false
      q.k = near(q.k, mine ? 1 : 0, 0.75 * (c.open ? 1 : 0.55), dt)
      q.it.visible = q.k > 0 || (c.open && c.rip > 0.2)
      if (!q.it.visible) return
      q.moving?.live()
      // the chase card turns over once the others are out
      const was = q.turn
      q.turn = near(q.turn, !q.chase || (rest && q.k === 1) ? 1 : 0, q.chase ? 0.7 : 0.01, dt)
      if (c.open && q.chase && was < 0.5 && q.turn >= 0.5) throwBits(from.copy(q.it.position), ['#ffe04f', '#ffc2dd', '#c3b2ff', '#a9f0cc', '#9fd8ff'], 0.8)
      q.up += ((q.near && !picked ? 1 : 0) - q.up) * (1 - Math.exp(-dt * 12))
      q.over += ((picked === q ? 1 : 0) - q.over) * (1 - Math.exp(-dt * 6))
      q.flip += ((q.flipped ? 1 : 0) - q.flip) * (1 - Math.exp(-dt * 8))

      // where it goes in the fan
      const line = Math.floor(j / row), inRow = Math.min(row, n - line * row)
      const x = (j % row) - (inRow - 1) / 2, bend = inRow > 1 ? x / ((inRow - 1) / 2) : 0
      const rise = smooth(0, 0.42, q.k), off = q.k < 0.36 ? 0 : spring((q.k - 0.36) / 0.64)
      from.set(0, lerp(STAGE.y + 0.28, STAGE.y + STAGE.tall + 0.2, rise), STAGE.z - 0.004 + 0.002 * j)
      to.set(x * FAN.gap, FAN.y + (rows - 1 - line) * 0.55 - 0.1 * bend * bend + 0.012 * Math.sin(now * 1.5 + j * 0.9) + 0.06 * q.up, FAN.z + 0.004 * j + 0.1 * q.up)
      const at = q.it.position.copy(from).lerp(to, off)
      let size = lerp(0.95, FAN.s * (1 + 0.1 * q.up), clamp(off, 0, 1.1))
      // (held up close: in front of the rest, and it leans to the pointer)
      const o = ease(clamp(q.over, 0, 1)), big = wide() ? 2.75 : 2.1
      at.lerp(to.set(0, wide() ? 0.86 : 1.04, 0.6), o)
      size = lerp(size, big, o)
      q.it.scale.setScalar(size)
      const face = (1 - ease(q.turn)) * Math.PI + ease(clamp(q.flip, 0, 1)) * Math.PI
      const lean = 0.1 + 0.22 * Math.max(o, q.up)
      q.it.rotation.set(tilt.y * lean, face + tilt.x * lean + Math.PI * 2 * smooth(0.36, 1, q.k) * (q.chase ? 0 : 1), -bend * 0.14 * clamp(off, 0, 1) * (1 - o))
      q.shine.uniforms.uTilt.value = tilt.x * 0.5 + tilt.y * 0.3 + now * 0.035 + j * 0.17
      // the rest go dim behind the one held up
      const light = 0.96 - 0.5 * dim * (1 - o)
      q.paint.forEach((p, m) => p.color.copy(q.base[m]).multiplyScalar(light))
    })
  }

  function tick(time) {
    const dt = then ? clamp(time - then, 0, 0.1) : 0
    then = now = time
    tilt.x += (tilt.tx - tilt.x) * (1 - Math.exp(-dt * 7))
    tilt.y += (tilt.ty - tilt.y) * (1 - Math.exp(-dt * 7))
    dim += ((picked ? 1 : 0) - dim) * (1 - Math.exp(-dt * 6))
    calm += ((current ? 1 : 0) - calm) * (1 - Math.exp(-dt * 6))
    list.forEach((c, i) => moveCase(c, i, dt))
    // the cabinet's lights go down a little for it
    const most = Math.max(...list.map((c) => c.out))
    if (most > 0) {
      lampsWere ??= [built.on.x, built.on.y]
      built.on.x = lampsWere[0] * (1 - 0.45 * ease(most))
      built.on.y = lampsWere[1] * (1 - 0.5 * ease(most))
    } else if (lampsWere) ([built.on.x, built.on.y] = lampsWere), (lampsWere = null)
    const age = now - burst
    bits.visible = age < 1.8
    if (bits.visible) {
      fly.forEach((b, i) => {
        const slow = (1 - Math.exp(-2.2 * age)) / 2.2
        tmp.position.set(b.at.x + b.v.x * slow, b.at.y + b.v.y * slow - 0.75 * age * age, b.at.z + b.v.z * slow)
        tmp.rotation.set(age * b.w, i, age * b.w * 0.7)
        tmp.scale.setScalar(1 - smooth(1.2, 1.8, age))
        tmp.updateMatrix()
        bits.setMatrixAt(i, tmp.matrix)
      })
      bits.instanceMatrix.needsUpdate = true
    }
  }

  // ---- what can be pressed
  const box8 = ([x, y, z], [w, h, d]) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => [x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2])))
  const p = new THREE.Vector3()
  const cardCorners = (q) => () => {
    q.it.updateMatrix()
    return [-1, 1].flatMap((a) => [-1, 1].map((b) => p.set((a * CARD.w) / 2, (b * CARD.h) / 2, 0).applyMatrix4(q.it.matrix).toArray()))
  }
  const spots = list.flatMap((c) => [
    {
      label: c.cards.length ? `${c.set.name}, a pack of ${c.cards.length} ${c.cards.length === 1 ? words.card : words.cards}: open it` : `${c.set.name}: ${c.set.sealed ?? words.lost}`,
      corners: box8([c.foot.x, c.foot.y + c.tall / 2, c.foot.z], [c.deep + 0.04, c.tall, c.deep]),
      hover: (on) => (c.near = on),
      press: () => openPack(c),
      visible: () => !current,
    },
    {
      label: c.cards.length ? `${c.set.name}: put the cards back in the pack` : `${c.set.name}: give it a shake`,
      corners: box8([0, STAGE.y + STAGE.tall / 2, STAGE.z], [(STAGE.tall * c.w) / c.h, STAGE.tall, 0.05]),
      press: () => (c.cards.length ? shut() : (c.shakes = 0)),
      visible: () => current === c && c.out === 1 && !picked,
    },
    ...c.cards.map((q) => ({
      label: `${q.s.title}, a card: see it up close`,
      corners: cardCorners(q),
      hover: (on) => (q.near = on),
      press: () => pick(q),
      visible: () => current === c && !!q.it && q.k === 1 && q.turn === 1 && (!picked || picked === q),
    })),
  ])
  return { tick, spots }
}
