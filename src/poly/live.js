// The low-poly try-out, moving: the whole shelf (poly.html), or one box on its
// own (?room=about). Its light was worked out beforehand, so it runs smoothly.
import * as THREE from 'three'
import { Model, Atlas, lerp } from './kit.js'
import { SCALE, cells, cell, place } from './layout.js'
import { aimWindow, assemble, shared } from './look.js'
import * as card from './card.js'
import { makeDock } from './dock.js'
import { icons } from './icons.js'
import { FLOOR, VIEW, SUN } from './scenes/delivery.js'
import { site, boxes } from '../data/projects.js'
import { sfx, isMuted, setMuted, soundOf, play } from './sound.js'
import { motes } from './motes.js'

const q = new URLSearchParams(location.search)
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d)
const room = q.get('room')
const t0 = performance.now()
document.body.classList.toggle('is-bare', !!room || q.has('bare'))

const canvas = document.getElementById('scene')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = num('exposure', 1.15)
const scene = new THREE.Scene()
if (q.has('debug')) window.__scene = scene
if (q.has('wall')) globalThis.__wall = '#' + q.get('wall')
scene.background = new THREE.Color(q.has('bg') ? '#' + q.get('bg') : room ? '#a9b7f3' : innerWidth <= innerHeight ? '#e5d7d5' : '#f2e9da')

// (the lettering drawn into the rooms needs her two fonts; a slow one only holds
// the page up a moment, and the rooms, made while the delivery box drops in, wait a little longer for it)
const fonts = Promise.all([document.fonts.load('600 40px "Shelf Hand"'), document.fonts.load('700 40px "Shelf Print"')]).catch(() => {})
const fontsWithin = (ms) => Promise.race([fonts, new Promise((r) => setTimeout(r, ms))])
await fontsWithin(2000)

// ---- the models, and the light on them
const scenes = import.meta.glob('./scenes/*.js')
let corners = 0, modelMs = 0
const made = {} // what show() has built, by name
const players = [] // what moves in each box: called with the time, in seconds
async function show(name, at = [0, 0, 0], size = 1, turn = 0, parent = scene) {
  const module = await scenes[`./scenes/${name}.js`]()
  if (name !== 'delivery') await fontsWithin(8000)
  await module.ready?.()
  const t = performance.now()
  const model = new Model({ seed: module.seed ?? 11, atlas: new Atlas(module.atlas ?? 2048) })
  module.build(model)
  modelMs += performance.now() - t
  const built = await assemble(model, renderer, `lit/${name}.bin`)
  built.group.position.set(...at)
  built.group.rotation.y = turn
  built.group.scale.setScalar(size)
  built.on.set(num('day', 0.78), num('lamps', 0.9), num('sun', 1.15))
  parent.add(built.group)
  corners += built.corners
  // what moves: a function of the time, or { tick, spots } when it can be poked too
  built.open = card // so a box can open a page on the paper card
  built.name = name
  built.only = !!room // the one box on the page
  built.look = looker(built.group) // so it can have the camera come in close
  built.camera = camera // (so a cat can look at where you point)
  built.night = shared.uNight // how far into the evening it is, 0 to 1
  built.evening = () => (setEvening(!evening), sfx.chime(evening))
  built.sfx = sfx // (so a box can make its own sounds)
  made[name] = built
  built.viewH = viewH // (how tall the picture is, in pixels: for things drawn as dots)
  const moves = module.play?.(built)
  // (and specks of light drifting in its air)
  const air = AIR[name], inside = cell(name)
  if (air && inside) players.push(motes(built, { w: inside.w, h: inside.h, d: inside.d, ...air[1] }, air[0]))
  if (typeof moves === 'function') players.push((built.tick = moves))
  else if (moves) {
    players.push((built.tick = moves.tick))
    for (const s of moves.spots ?? []) press(built.group, s, name)
  }
  return { module, built }
}

// what drifts in the air of each room
const AIR = {
  'creative-coding': ['glitter', {}],
  games: ['neon', {}],
  about: ['cozy', {}],
  research: ['dust', { n: 45 }],
}
const viewH = { value: innerHeight }

// ---- things you can point at and press: a real button laid over each, so the
// mouse, touch, the keyboard and screen readers all work the same.
//   spot: { label, corners, hover(on), press() }, and if it likes:
//     corners   8 points in the box's own terms, or a function giving them (for
//               something that moves)
//     visible() whether it can be pressed just now
//     drag      { span: [a, b] (two points, so a move can be told in the box's
//               own units), move(d), end() }: a press that slides along drags
//     wheel(dy) the mouse wheel over it
const layer = Object.assign(document.createElement('div'), { className: 'spots' })
document.body.append(layer)
const pressable = []
// what a thing is, on a little paper tag over it while the pointer (or the keyboard) is on it
const tag = Object.assign(document.createElement('p'), { id: 'tag', className: 'hand', hidden: true })
tag.setAttribute('aria-hidden', 'true') // (the button says it already)
document.body.append(tag)
let tagged = null
function placeTag() {
  if (tagged && (tagged.hidden || !tagged.isConnected)) tagged = null
  if (tag.hidden === !!tagged) tag.hidden = !tagged
  if (!tagged) return
  const text = tagged.getAttribute('aria-label')
  if (tag.dataset.text !== text) {
    // (its name, and after a colon what pressing it does, on a line of its own)
    tag.dataset.text = text
    const cut = text.lastIndexOf(': ')
    const what = Object.assign(document.createElement('span'), { className: 'what', textContent: cut > 0 ? text.slice(0, cut) : text })
    const how = Object.assign(document.createElement('span'), { className: 'how', textContent: cut > 0 ? text.slice(cut + 2) : '' })
    tag.replaceChildren(what, how)
  }
  const r = tagged.getBoundingClientRect(), w = tag.offsetWidth, h = tag.offsetHeight
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))
  const y = Math.max(8, Math.min(innerHeight - h - 8, r.top - h - 12))
  tag.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
}
const v3 = (p) => new THREE.Vector3(...p)
let held = null, swallow = false // a drag going on, and the click that ends it
function press(group, spot, name) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'spot' })
  b.setAttribute('aria-label', spot.label)
  b.dataset.box = name
  const on = (v) => (e) => {
    spot.hover?.(v)
    // (not on a touch screen: a finger would be on top of it)
    if (e.pointerType === 'touch' || (e.type === 'focus' && !b.matches(':focus-visible'))) return
    if (v) tagged = b
    else if (tagged === b) tagged = null
  }
  b.addEventListener('pointerenter', on(true))
  b.addEventListener('pointerleave', on(false))
  b.addEventListener('focus', on(true))
  b.addEventListener('blur', on(false))
  b.addEventListener('click', () => {
    if (swallow) return void (swallow = false)
    if (name !== 'door') play(spot.sound ?? soundOf(spot.label))
    spot.press?.()
  })
  if (spot.drag) {
    b.style.touchAction = 'none'
    b.addEventListener('pointerdown', (e) => {
      if (e.button === 0) held = { id: e.pointerId, x: e.clientX, gone: 0, moved: false, group, drag: spot.drag }
    })
  }
  if (spot.wheel)
    b.addEventListener('wheel', (e) => {
      e.preventDefault()
      spot.wheel(e.deltaY)
    }, { passive: false })
  layer.append(b)
  pressable.push({ b, group, spot, name, corners: typeof spot.corners === 'function' ? null : spot.corners.map(v3) })
}
// how far in the box's own units one pixel across the screen is, along a span
const ends = [new THREE.Vector3(), new THREE.Vector3()]
function unitsPerPixel(group, [a, b]) {
  ends[0].set(...a).applyMatrix4(group.matrixWorld).project(camera)
  ends[1].set(...b).applyMatrix4(group.matrixWorld).project(camera)
  const px = Math.hypot((ends[1].x - ends[0].x) * innerWidth, (ends[1].y - ends[0].y) * innerHeight) / 2
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, px)
}
addEventListener('pointermove', (e) => {
  if (!held || e.pointerId !== held.id) return
  let dx = e.clientX - held.x
  held.x = e.clientX
  held.gone += dx
  if (!held.moved && Math.abs(held.gone) > 6) {
    held.moved = true
    dx = held.gone
  }
  if (held.moved) held.drag.move(dx * unitsPerPixel(held.group, held.drag.span))
})
const letGo = (e) => {
  if (!held || e.pointerId !== held.id) return
  if (held.moved) {
    swallow = true // the click this press ends in is not a press
    setTimeout(() => (swallow = false))
    held.drag.end?.()
  }
  held = null
}
addEventListener('pointerup', letGo)
addEventListener('pointercancel', letGo)

// ---- a box can ask the camera to come in close on something, and let it go:
//   built.look([x, y, z], size)  its middle, in the box's own terms, and how
//                                high a piece of it to see
//   built.look([x, y, z], size, back)  the same, with a way back of its own: the
//                                tape and Escape call back() (a page has the card's)
//   built.look(null)             back out again
// While the paper card is open, what it looks at moves left, out from under it.
// Two of them can be wanted at once: a box opened on the shelf (box), and
// something in it a box asked for (item); the item wins, and when it is let go
// the camera goes back to the box, not all the way out.
const close = {
  k: 0, // 0 out, 1 in
  aside: 0, // how far left, as a share of the view
  above: 0, // or how far up, where the card comes in from below (an upright screen)
  at: new THREE.Vector3(), // (where it is looking now, eased toward what is wanted)
  size: 1,
  item: null, // { at, size }
  box: null, // the cell of the box that is open
  inBox: 0, // how far into the open box the eye has come, 0 to 1
  eased: 0,
  boxed: 0,
  goal() {
    if (this.item) return this.item
    if (!this.box) return null
    const c = this.box
    // all of the box, with a little of the shelf round it, and room for the dock under it
    return { at: new THREE.Vector3(c.x, c.y + c.out.h / 2 - 0.2, 0), size: Math.max(c.out.h * 1.4, (c.out.w * 1.14) / camera.aspect) }
  },
  ease(dt) {
    const g = this.goal(), f = 1 - Math.exp(-dt * 3.2)
    this.eased += ((g ? 1 : 0) - this.eased) * f
    this.k = this.eased < 0.0005 ? 0 : this.eased * this.eased * (3 - 2 * this.eased)
    if (g) {
      // (from all the way out it starts where it is going; from one close-up to another it glides)
      if (this.eased < 0.02) this.at.copy(g.at), (this.size = g.size)
      else this.at.lerp(g.at, f * 1.3), (this.size *= Math.pow(g.size / this.size, f * 1.3))
    }
    this.boxed += ((this.box ? 1 : 0) - this.boxed) * f
    this.inBox = this.boxed < 0.0005 ? 0 : this.boxed * this.boxed * (3 - 2 * this.boxed)
    const upright = camera.aspect <= 1, g2 = 1 - Math.exp(-dt * 4)
    this.aside += ((card.isOpen() && !upright ? 0.2 : 0) - this.aside) * g2
    this.above += ((card.isOpen() && upright ? 0.26 : 0) - this.above) * g2
  },
}
function looker(group) {
  return (p, size = 1, back = null) => {
    if (!p) return void (close.item = null)
    group.updateMatrixWorld(true)
    const at = new THREE.Vector3(...p).applyMatrix4(group.matrixWorld)
    close.item = { at, size: size * new THREE.Vector3().setFromMatrixScale(group.matrixWorld).y, back }
  }
}

// ---- opening a box on the shelf: press it and the camera comes in to it, and
// what is in it can be pressed; the tape, Escape, a press on the shelf round it
// or the browser's back button put it back.
const toShelf = Object.assign(document.createElement('button'), { id: 'to-shelf', type: 'button', className: 'way-back hand', hidden: true })
document.body.append(toShelf)
let hovered = null // the box the pointer is on, from the shelf
let pushed = false // whether opening it put a step in the browser's history (or it was opened by its address)
function openBox(id, { push = true } = {}) {
  const c = cell(id), was = close.box
  if (!c || was === c) return
  card.close()
  close.item?.back?.()
  close.item = null
  close.box = c
  sfx.whoosh(1)
  hovered = null
  document.body.dataset.open = id
  // (from one box straight to another is not a step further: the way back is still the shelf)
  if (push) history[was ? 'replaceState' : 'pushState']({ box: id }, '', '#' + id)
  pushed = push && (was ? pushed : true)
  // (the keyboard goes on into the box: its first button, once there is one)
  setTimeout(() => pressable.find((p) => p.name === id && !p.b.hidden)?.b.focus({ preventScroll: true }), 700)
}
function closeBox({ pop = false } = {}) {
  if (!close.box) return
  const id = close.box.id
  sfx.whoosh(-1)
  card.close()
  close.item?.back?.()
  close.item = null
  close.box = null
  delete document.body.dataset.open
  // (back a step if opening it took one; if it came by its address, just drop that)
  if (!pop && pushed) history.back()
  else if (!pop) history.replaceState(null, '', location.pathname + location.search)
  pushed = false
  setTimeout(() => pressable.find((p) => p.name === 'door' && p.spot.id === id)?.b.focus({ preventScroll: true }), 50)
}
// one step back: out of what is open in the box, or out of the box
const stepBack = () => (close.item?.back ? close.item.back() : closeBox())
toShelf.addEventListener('click', stepBack)
addEventListener('popstate', () => {
  const id = location.hash.slice(1)
  if (cell(id)) openBox(id, { push: false })
  else closeBox({ pop: true })
})
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !card.isOpen() && (close.item?.back || (close.box && !close.item))) stepBack()
})
// where on the screen eight points are (a box's own, or the world's)
function onScreen(corners, group) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const c of corners) {
    corner.copy(c).applyMatrix4(group.matrixWorld).project(camera)
    const x = (corner.x + 1) * 0.5 * innerWidth, y = (1 - corner.y) * 0.5 * innerHeight
    ;[x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)]
  }
  return [x0, y0, x1, y1]
}
const dock = makeDock(openBox)
// (with a box open, the rest of the shelf dims a little round it, like a spotlight on it)
const spotlight = Object.assign(document.createElement('div'), { id: 'spotlight' })
spotlight.setAttribute('aria-hidden', 'true')
canvas.after(spotlight)
let lit = -1
function aimSpotlight() {
  const k = close.box ? close.inBox : 0
  if (k < 0.01) {
    if (lit !== 0) (spotlight.style.opacity = '0'), (lit = 0)
    return
  }
  const [x0, y0, x1, y1] = onScreen(front(close.box), scene)
  const st = spotlight.style
  st.opacity = (k * (evening ? 1 : 0.85)).toFixed(3)
  st.setProperty('--x', ((x0 + x1) / 2).toFixed(0) + 'px')
  st.setProperty('--y', ((y0 + y1) / 2).toFixed(0) + 'px')
  st.setProperty('--w', ((x1 - x0) * 0.86).toFixed(0) + 'px')
  st.setProperty('--h', ((y1 - y0) * 0.92).toFixed(0) + 'px')
  lit = 1
}
const front = (c) => [-1, 1].flatMap((sx) => [0, 1].flatMap((sy) => [0, 0.12].map((z) => v3([c.x + (sx * c.out.w) / 2, c.y + sy * c.out.h, z]))))
// a press round the open box: back out to the shelf
// (the canvas lets presses through, so they land on the page itself)
addEventListener('click', (e) => {
  if (e.target !== document.body && e.target !== document.documentElement && e.target !== canvas) return
  if (card.isOpen()) return
  if (close.item?.back) return stepBack()
  if (!close.box || close.item || close.inBox < 0.9) return
  const [x0, y0, x1, y1] = onScreen(front(close.box), scene)
  if (e.clientX < x0 || e.clientX > x1 || e.clientY < y0 || e.clientY > y1) closeBox()
})
// each box on the shelf, as a button of its own (the boxes slide out a little to the pointer)
function doors(world) {
  for (const c of cells) {
    if (!made[c.id]) continue
    const label = boxes.find((b) => b.id === c.id)?.label ?? c.id
    press(world, { id: c.id, label: `${label}: open the box`, corners: front(c).map((p) => p.toArray()), hover: (on) => (hovered = on ? c.id : hovered === c.id ? null : hovered), press: () => openBox(c.id) }, 'door')
  }
  const id = location.hash.slice(1)
  if (cell(id) && made[id]) {
    openBox(id, { push: false })
  }
}
const pulled = {}, rock = {} // (and they rock a little as they come)
// (left alone on the shelf for a while, a box comes out by itself now and then, as if to say: me!)
let busy = performance.now() / 1000, invite = { id: null, until: 0, next: 0 }
const waving = {} // (and when they all wave, by the cheat code: till when each is out)
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(ev, () => (busy = performance.now() / 1000), { passive: true })
function invitation(now) {
  if (still || !ready || unpacking || close.box || hovered || now - busy < 6 || now < invite.next) return
  const ids = cells.filter((c) => made[c.id] && c.id !== invite.id).map((c) => c.id)
  invite = { id: ids[Math.floor(Math.random() * ids.length)], until: now + 0.85, next: now + 3.4 + Math.random() * 1.6 }
}
function slideBoxes(dt) {
  const now = performance.now() / 1000
  invitation(now)
  for (const c of cells) {
    const g = made[c.id]?.group
    if (!g) continue
    const want = (hovered === c.id || (invite.id === c.id && now < invite.until) || now < (waving[c.id] ?? 0)) && !close.box ? 1 : 0
    pulled[c.id] = (pulled[c.id] ?? 0) + (want - (pulled[c.id] ?? 0)) * (1 - Math.exp(-dt * 12))
    g.position.z = 0.16 * pulled[c.id]
    g.position.y = place(c)[1] + 0.03 * pulled[c.id]
    const r = (rock[c.id] ??= { a: 0, v: 0, on: 0 })
    if (want && !r.on && !still) r.v = 0.36 * (tx * 8 > c.x ? -1 : 1)
    r.on = want
    r.v += (-r.a * 190 - r.v * 6) * Math.min(dt, 0.03)
    r.a += r.v * Math.min(dt, 0.03)
    g.rotation.z = r.a
  }
}

const corner = new THREE.Vector3()
function placeButtons() {
  for (const { b, group, spot, name, corners: still } of pressable) {
    let shown = unpacking === (name === 'delivery') && (spot.visible ? !!spot.visible() : true)
    if (!room && shown) {
      if (name === 'door') shown = !close.box && ready
      else if (name === 'shelf') shown = !close.box
      else shown = close.box?.id === name && close.inBox > 0.6
    }
    if (b.hidden === shown) b.hidden = !shown
    if (!shown) continue
    const corners = still ?? spot.corners()
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
    for (const c of corners) {
      if (still) corner.copy(c)
      else corner.set(...c)
      corner.applyMatrix4(group.matrixWorld).project(camera)
      const x = (corner.x + 1) * 0.5 * innerWidth, y = (1 - corner.y) * 0.5 * innerHeight
      ;[x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)]
    }
    b.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px)`
    b.style.width = `${(x1 - x0).toFixed(1)}px`
    b.style.height = `${(y1 - y0).toFixed(1)}px`
  }
}
// ---- day and evening: the lamp on the wall, or the sun in the corner
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
let evening = q.has('evening')
const dayWall = scene.background.clone(), duskWall = new THREE.Color('#63648a')
shared.uNight.value = evening ? 1 : 0
const sky = Object.assign(document.createElement('button'), { id: 'sky', type: 'button', className: 'round' })
function setEvening(v) {
  evening = v
  sky.innerHTML = evening ? icons.sun : icons.moon
  sky.setAttribute('aria-label', evening ? 'make it day' : 'make it evening')
  document.body.dataset.sky = evening ? 'evening' : 'day'
}
setEvening(evening)
// (the name on its tape: each letter hops when it is pointed at)
for (const h of document.querySelectorAll('.masthead h1')) {
  const name = h.textContent
  h.setAttribute('aria-label', name)
  h.replaceChildren(...name.split(' ').flatMap((word, i) => {
    const w = Object.assign(document.createElement('span'), { className: 'word' })
    w.setAttribute('aria-hidden', 'true')
    w.append(...[...word].map((l) => Object.assign(document.createElement('span'), { className: 'letter', textContent: l })))
    return i ? [' ', w] : [w]
  }))
}
sky.addEventListener('click', () => (setEvening(!evening), sfx.chime(evening)))
if (!room) document.body.append(sky)
// ---- sound on or off, in the corner (it stays off once turned off)
const hush = Object.assign(document.createElement('button'), { id: 'hush', type: 'button', className: 'round' })
function showHush() {
  hush.innerHTML = isMuted() ? icons.quiet : icons.sound
  hush.setAttribute('aria-label', isMuted() ? 'turn the sound on' : 'turn the sound off')
  hush.setAttribute('aria-pressed', String(!isMuted()))
}
showHush()
hush.addEventListener('click', () => (setMuted(!isMuted()), showHush()))
document.body.append(hush)
function nightfall(dt) {
  const n = shared.uNight, to = evening ? 1 : 0
  // (above the wall, on a tall screen, there is only the background)
  if (!unpacking && !room) scene.background.lerpColors(dayWall, duskWall, n.value)
  if (n.value === to) return
  n.value = still ? to : Math.abs(to - n.value) < 0.004 ? to : n.value + (to - n.value) * (1 - Math.exp(-dt * 3.4))
}

// ---- a press on nothing in particular: a few paper stars pop out
addEventListener('pointerdown', (e) => {
  if (still || unpacking || e.button || !(e.target === canvas || e.target === document.body || e.target === document.documentElement || e.target.classList?.contains('spot'))) return
  const n = e.target.classList?.contains('spot') ? 5 : 8
  sparks(e.clientX, e.clientY, n)
})
function sparks(x, y, n, far = 1) {
  for (let i = 0; i < n; i++) {
    const s = Object.assign(document.createElement('i'), { className: 'spark' })
    const a = ((i + Math.random() * 0.6) / n) * Math.PI * 2, r = 26 + Math.random() * 30
    s.style.cssText = `left:${x}px;top:${y}px;--x:${(Math.cos(a) * r * far).toFixed(0)}px;--y:${(Math.sin(a) * r * far).toFixed(0)}px;--turn:${(Math.random() * 300 - 150).toFixed(0)}deg;--c:${['#ffd766', '#ff9cc2', '#aab4ff', '#7fd6c8', '#fffdf8'][i % 5]}`
    s.addEventListener('animationend', () => s.remove())
    document.body.append(s)
  }
}

// ---- two secrets, typed anywhere on the shelf: "meow" wakes the cats, and the
// old cheat code (up up down down left right left right b a) has every box wave
const typed = []
const CHEAT = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, [contenteditable]')) return
  typed.push(e.key.length === 1 ? e.key.toLowerCase() : e.key)
  if (typed.length > 10) typed.shift()
  if (room || unpacking || close.box) return
  if (typed.slice(-4).join('') === 'meow') {
    typed.length = 0
    for (const p of pressable) {
      if (p.name !== 'shelf' || !/^(Tigger|Pieni)/.test(p.spot.label)) continue
      setTimeout(() => {
        p.spot.press?.()
        sfx.mew()
        const r = p.b.getBoundingClientRect()
        sparks(r.left + r.width / 2, r.top + r.height / 3, 10, 1.6)
      }, /Pieni/.test(p.spot.label) ? 380 : 0)
    }
  } else if (CHEAT.every((k, i) => typed[i] === k)) {
    typed.length = 0
    sfx.win()
    const order = [...cells].filter((c) => made[c.id]).sort((a, b) => a.x - b.x)
    order.forEach((c, i) => setTimeout(() => {
      waving[c.id] = performance.now() / 1000 + 0.7
      invite.next = performance.now() / 1000 + 5
      const [x0, y0, x1] = onScreen(front(c), scene)
      sparks((x0 + x1) / 2, y0, 12, 1.8)
      sfx.bell(i + 2, { gain: 0.06 })
    }, 200 + i * 170))
  }
})

// ---- the camera
const camera = new THREE.PerspectiveCamera(num('fov', 20), 1, 0.5, 90)
let [px, py, tx, ty] = [0, 0, num('mx', 0), num('my', 0)]
let pointed = -9 // when it was last pointed at something
addEventListener('pointermove', (e) => {
  ;[tx, ty] = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]
  pointed = performance.now() / 1000
})
// (with no pointer about, on a phone, the view drifts from side to side by itself)
const noMouse = matchMedia('(hover: none)').matches && !still && !q.has('mx')
// (and on a phone that can tell how it is held, tilting it looks into the shelf from the side)
if (noMouse) {
  let rest = null
  const tilt = (e) => {
    if (e.beta == null || e.gamma == null) return
    const turned = Math.abs(screen.orientation?.angle ?? 0) === 90
    const [across, up] = turned ? [e.beta * Math.sign(screen.orientation.angle), -e.gamma * Math.sign(screen.orientation.angle)] : [e.gamma, e.beta]
    rest ??= { across, up }
    // (it settles back to however it is being held, slowly)
    rest.across += (across - rest.across) * 0.008
    rest.up += (up - rest.up) * 0.008
    tx = Math.max(-1, Math.min(1, (across - rest.across) / 16))
    ty = Math.max(-1, Math.min(1, (up - rest.up) / 16))
    pointed = performance.now() / 1000
  }
  const listen = () => addEventListener('deviceorientation', tilt)
  const ask = globalThis.DeviceOrientationEvent?.requestPermission
  if (typeof ask === 'function') addEventListener('pointerup', () => ask.call(DeviceOrientationEvent).then((r) => r === 'granted' && listen()).catch(() => {}), { once: true })
  else listen()
}
function drift(t) {
  // (in an open box, with the mouse still, the view sways slowly by itself, like a camera on a long take)
  if (!noMouse) {
    const idle = t - pointed
    if (still || !(close.box || room) || card.isOpen() || idle < 3) return
    const k = Math.min(1, (idle - 3) / 4) * 0.012
    tx += (Math.sin(t * 0.21) * 0.4 - tx) * k
    ty += (Math.sin(t * 0.15 + 1) * 0.2 - ty) * k
    return
  }
  if (t - pointed < 2.5) return
  tx += (Math.sin(t * 0.42) * 0.7 - tx) * 0.02
  ty += (Math.sin(t * 0.31) * 0.35 - ty) * 0.02
}

function resize() {
  const [w, h] = [innerWidth, innerHeight]
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(w, h, false)
  viewH.value = h * renderer.getPixelRatio()
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
addEventListener('resize', () => (resize(), ready && !unpacking && Object.assign(field, SHELF.field)))
resize()

// The whole shelf is looked at as through a window: its front (z = 0) stays put
// on the screen, and you see into it from wherever the pointer is.
const SHELF = {
  // (with a strip of floor in front, where Pieni plays, and the dock. On an
  // upright screen the floor is down at the dock and the wall goes up, with the note on it)
  get field() {
    const upright = innerWidth <= innerHeight
    const w = num('w', upright ? 14.6 : 15.6), h = num('h', 15.9)
    const tall = Math.max(h, (w * innerHeight) / innerWidth)
    const y = upright ? Math.max(4.95, tall / 2 - 3.7 - (80 / innerHeight) * tall) : 4.95
    return { x: num('x', 0), y: num('y', y), w, h }
  },
  eye: { x: num('ex', 0), y: num('ey', 6.5), z: num('ez', 23) },
}
const field = { ...SHELF.field }, eye = { ...SHELF.eye } // (where they are now: the delivery's, on the way)
let jolt = () => 0 // how hard the camera shakes (when the delivery bursts open)
function throughWindow() {
  // (coming in close on something a box asked for: a smaller window round it)
  // (in an open box the eye comes nearer too, so you see into it, and round it as the pointer moves)
  const ez = lerp(eye.z, Math.max(7, (close.box ? close.goal()?.size ?? 4 : close.size) * 2.5), close.inBox)
  // (and over towards it, though not all the way: its side still shows a little)
  const ex = lerp(eye.x, close.at.x, close.inBox * 0.65) + px * num('sway', 3) * (1 - close.k * 0.75), ey = lerp(eye.y, close.at.y + 0.6, close.inBox * 0.65) - py * 1.3 * (1 - close.k * 0.75)
  // (what is looked at, as it is seen from there on the window: z = 0)
  const s = ez / Math.max(0.5, ez - close.at.z)
  const ht = close.size * s, wt = ht * camera.aspect
  const cx = ex + (close.at.x - ex) * s, cy = ey + (close.at.y - ey) * s
  let f = close.k > 0 ? { x: lerp(field.x, cx + wt * close.aside, close.k), y: lerp(field.y, cy - ht * close.above, close.k), w: lerp(field.w, wt, close.k), h: lerp(field.h, ht, close.k) } : field
  const j = jolt(), at = performance.now() / 1000
  const [jx, jy] = j > 0.01 ? [Math.sin(at * 71) * j * 0.09, Math.cos(at * 57) * j * 0.07] : [0, 0]
  if (jx) f = { ...f, x: f.x + jx, y: f.y + jy }
  const h = Math.max(f.h, f.w / camera.aspect), w = h * camera.aspect
  camera.position.set(ex + jx, ey + jy, ez)
  const k = camera.near / camera.position.z
  const [l, r] = [f.x - w / 2, f.x + w / 2].map((x) => (x - camera.position.x) * k)
  const [t, b] = [f.y + h / 2, f.y - h / 2].map((y) => (y - camera.position.y) * k)
  camera.projectionMatrix.makePerspective(l, r, t, b, camera.near, camera.far, camera.coordinateSystem)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// One box: around it.
const orbit = { x: 0, y: 1.06, z: -0.5, yaw: 9, pitch: 11, dist: 9.6 }
const look = new THREE.Vector3()
const target = new THREE.Vector3()
function around() {
  const [a, b] = [((orbit.yaw + px * num('sway', 5) * (1 - close.k * 0.6)) * Math.PI) / 180, ((orbit.pitch - py * 2.5) * Math.PI) / 180]
  // (coming in close: nearer, on what was asked for, moved aside for the card)
  const near = close.size / (2 * Math.tan((camera.fov * Math.PI) / 360))
  const dist = lerp(orbit.dist, near, close.k)
  const across = 2 * dist * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect * close.aside
  target.copy(look).lerp(close.at, close.k)
  target.x += Math.cos(a) * across * close.k
  target.z -= Math.sin(a) * across * close.k
  camera.position.set(target.x + Math.sin(a) * Math.cos(b) * dist, target.y + Math.sin(b) * dist, target.z + Math.cos(a) * Math.cos(b) * dist)
  camera.lookAt(target)
}

let frames = 0, since = 0, then = 0
function frame(now) {
  px += (tx - px) * 0.07
  py += (ty - py) * 0.07
  if (!frames) [px, py] = [tx, ty]
  const time = q.has('t') ? num('t') : now / 1000
  const dt = Math.min(0.1, (now - (then || now)) / 1000)
  then = now
  shared.uTime.value = time
  if (!still) shared.uBreeze.value = time
  nightfall(dt)
  drift(now / 1000)
  for (const p of players) p(time)
  close.ease(dt)
  if (!room) slideBoxes(dt)
  const way = card.isOpen() ? null : close.item?.back ? (site.ui?.toRoom ?? 'back to the box') : close.box ? (site.ui?.toShelf ?? 'back to the shelf') : null
  if (toShelf.hidden === !!way) toShelf.hidden = !way
  if (way && toShelf.textContent !== way) toShelf.textContent = way
  dock(!room && ready && !unpacking && !card.isOpen() && !close.item, close.box?.id)
  if (room) around()
  else throughWindow()
  renderer.render(scene, camera)
  if (!room) aimSpotlight()
  placeButtons()
  placeTag()
  frames++
  if (!since && !unpacking && ready) {
    since = performance.now()
    window.__poly = { modelMs: Math.round(modelMs), shownMs: Math.round(since), waitedMs: Math.round(since - t0), corners, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
  }
}
window.__fps = () => ({ frames, seconds: (performance.now() - since) / 1000 })

// ---- what is shown: one box, or the shelf (out of its delivery box, the first
// time: ?skip, or reduced motion, has it there already)
let unpacking = false, ready = false
// (the page starts out as if it were being unpacked, so her name and the note never flash up first)
const settle = () => document.body.classList.remove('is-unpacking')
// (the window's light falls on the wall beside the shelf, over the cat steps, with a tree's leaves in it)
const shelfAim = [num('sx', -8.6), num('sy', 4.9), num('sz', -1.9), num('ss', 1.6), num('sw', 0.06)]
if (room) {
  const { module } = await show(room)
  Object.assign(orbit, module.view)
  for (const k of Object.keys(orbit)) orbit[k] = num(k, orbit[k])
  look.set(orbit.x, orbit.y, orbit.z)
  aimWindow(num('sx', 0.3), num('sy', 0.8), num('sz', -0.9), num('ss', 0.5), num('sw', 0.09))
  ready = true
  settle()
  renderer.setAnimationLoop(frame)
} else {
  const only = q.get('boxes')?.split(',')
  const list = [['shelf'], ...cells.filter((c) => !only || only.includes(c.id)).map((c) => [c.id, place(c), SCALE, c.turn])]
  const unbox = !q.has('skip') && !q.has('t') && !matchMedia('(prefers-reduced-motion: reduce)').matches
  const world = new THREE.Group() // the shelf and every box on it, so they can come out of the delivery together
  scene.add(world)
  if (!unbox) {
    await Promise.all(list.map((a) => show(a[0], a[1], a[2], a[3], world)))
    aimWindow(...shelfAim)
    ready = true
    doors(world)
    settle()
    renderer.setAnimationLoop(frame)
  } else await unpack(list, world)
}

// The load screen: a delivery box on the floor below the shelf (scenes/delivery.js).
// It drops in and waits while the rooms are made, its tape peeling back as they
// are; then it bursts open and the shelf comes up out of it, small and growing,
// while the camera pulls back up to it.
async function unpack(list, world) {
  unpacking = true
  // (till the shelf is up its wall is hidden: what shows is much the colour of it)
  const behind = scene.background.clone()
  scene.background.set('#e2d3c6')
  const { built: box } = await show('delivery', [0, FLOOR, 0])
  const { delivery } = box
  if (q.has('debug')) window.__delivery = delivery
  Object.assign(field, VIEW.field)
  Object.assign(eye, VIEW.eye)
  const sun = [SUN[0], SUN[1], SUN[2], SUN[3], 0.07]
  aimWindow(...sun)
  renderer.setAnimationLoop(frame)
  // (what can be fetched meanwhile is; making the rooms waits till it has landed, so its fall is smooth)
  for (const [name] of list) scenes[`./scenes/${name}.js`]()
  await new Promise((r) => setTimeout(r, 120))
  await delivery.drop()
  // the rooms, all at once; each one done is a step along
  world.visible = false
  let done = 0
  const made = await Promise.all(list.map((a) => show(a[0], a[1], a[2], a[3], world).then((m) => (delivery.progress(++done / list.length), m))))
  // the wall is the room's own: it stays put, full size, behind everything
  // (it has a hole where the shelf hangs, and the shelf's shadow on it: it is
  // hidden till the shelf is nearly there, and then fades in, over a background
  // of much its colour)
  const wall = made[0].built.parts.wall
  const fade = { value: 0 }
  if (wall) {
    scene.attach(wall)
    const own = wall.material.clone()
    own.uniforms = { ...wall.material.uniforms, uFade: fade }
    own.transparent = true
    own.customProgramCacheKey = () => 'wall-fading'
    own.onBeforeCompile = (sh) => (sh.fragmentShader = 'uniform float uFade;\n' + sh.fragmentShader.replace('gl_FragColor = vec4(col, 1.0);', 'gl_FragColor = vec4(col, uFade);'))
    wall.material = own
    wall.visible = false
  }
  // the shelf waits in the box, shrunk (and its drawing is made ready now, not halfway up)
  const S0 = 0.14
  const start = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }
  delivery.nest(S0).decompose(start.p, start.q, start.s)
  const lamps = made.map((m) => m.built.on.y)
  for (const m of made) m.built.on.y = 0 // (dark in the box: they light up once it is in its place)
  jolt = () => delivery.jolt
  world.position.copy(start.p)
  world.quaternion.copy(start.q)
  world.scale.copy(start.s)
  world.visible = true
  await renderer.compileAsync(scene, camera).catch(() => {})
  world.visible = false // (hidden in there till it opens)
  ready = true
  if (q.has('hold')) await new Promise(() => {}) // (?hold: it stays in its box, to be looked at)
  await delivery.open()
  world.visible = true
  // up out of the box, and growing, while the camera pulls back to the shelf
  const from = { field: { ...field }, eye: { ...eye } }
  const boxSun = box.on.z, shelfSun = made[0].built.on.z
  const pop = start.p.clone().add(new THREE.Vector3(0, 1.05, 0))
  const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2
  const back = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
  const ident = new THREE.Quaternion()
  await over(0.5, (k) => world.position.copy(start.p).lerp(pop, back(k)))
  await over(1.9, (k) => {
    const e = ease(k)
    world.position.copy(pop).lerp(new THREE.Vector3(), e)
    world.quaternion.slerpQuaternions(start.q, ident, e)
    world.scale.setScalar(S0 * Math.pow(1 / S0, e))
    for (const [a, b] of [[field, 'field'], [eye, 'eye']]) for (const k2 of Object.keys(a)) a[k2] = k2 === 'w' || k2 === 'h' ? from[b][k2] * Math.pow(SHELF[b][k2] / from[b][k2], e) : lerp(from[b][k2], SHELF[b][k2], e)
    // (the camera swoops round as it climbs, and the shelf leaves sparkles behind it)
    eye.x -= 3 * Math.sin(e * Math.PI)
    eye.y += 1.6 * Math.sin(e * Math.PI)
    if (e < 0.93) delivery.trail(world.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 13, Math.random() * 0.5, -1.2 * Math.random())), 3)
    // (the window's light moves over while it is off: off the box first, then on the shelf)
    const away = Math.min(1, e / 0.3)
    aimWindow(...sun.map((v, i) => lerp(v, shelfAim[i], away)))
    box.on.z = boxSun * (1 - away)
    if (box.air) box.air.material.uniforms.uPower.value = 1 - away // (the sunbeam in the air, too)
    const late = Math.max(0, Math.min(1, (e - 0.8) / 0.2)) ** 2
    for (const m of made) m.built.on.z = shelfSun * late
    if (wall) (wall.visible = e > 0.8), (fade.value = late)
    delivery.out(e)
  })
  // it lands in its place with a little give
  await over(0.35, (k) => world.scale.set(1 + 0.012 * Math.sin(k * Math.PI * 2) * (1 - k), 1 - 0.02 * Math.sin(k * Math.PI * 2) * (1 - k), 1))
  world.position.set(0, 0, 0)
  world.quaternion.identity()
  world.scale.set(1, 1, 1)
  Object.assign(field, SHELF.field)
  Object.assign(eye, SHELF.eye)
  aimWindow(...shelfAim)
  if (wall) (wall.visible = true), (fade.value = 1)
  scene.background.copy(behind)
  // the lights come on, the shelf's own first, then box by box from the top
  const order = made.map((m, i) => i).sort((a, b) => (list[a][1] ? -list[a][1][1] * 10 + list[a][1][0] : -1e9) - (list[b][1] ? -list[b][1][1] * 10 + list[b][1][0] : -1e9))
  const glowArt = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const gg = glowArt.getContext('2d'), grad = gg.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  gg.fillStyle = grad
  gg.fillRect(0, 0, 64, 64)
  const glowMap = new THREE.CanvasTexture(glowArt)
  order.forEach((i, n) => {
    const on = made[i].built.on
    const at = list[i][1]
    ;[0.55, 0.08, 0.85, 0.3, 1].forEach((k, step) => setTimeout(() => (on.y = lamps[i] * k), 120 + n * 190 + step * 65))
    setTimeout(() => sfx.bell(n + 1, { gain: 0.03, dur: 1 }), 120 + n * 190)
    if (!at) return
    // (and a soft glow blooms out of it as they do)
    const c = cells.find((c) => c.id === list[i][0])
    const bloom = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
    bloom.position.set(c.x, c.y + c.out.h / 2, 0.6)
    scene.add(bloom)
    setTimeout(() => over(0.9, (k) => {
      bloom.material.opacity = Math.sin(k * Math.PI) * 0.55
      bloom.scale.set(c.out.w * (1.1 + k * 0.6), c.out.h * (1.3 + k * 0.6), 1)
      if (k >= 1) scene.remove(bloom)
    }), 120 + n * 190 + 130)
  })
  // the delivery goes: its buttons now, the rest once its sparkles are gone
  unpacking = false
  jolt = () => 0
  settle()
  for (let i = pressable.length - 1; i >= 0; i--) if (pressable[i].name === 'delivery') pressable[i].b.remove(), pressable.splice(i, 1)
  doors(world)
  setTimeout(() => {
    scene.remove(box.group)
    players.splice(players.indexOf(box.tick), 1)
  }, 2200)
}
// a little animation, frame by frame: `fn` is told how far along it is, 0 to 1
function over(seconds, fn) {
  const from = performance.now()
  return new Promise((done) => {
    const step = () => {
      const k = Math.min(1, (performance.now() - from) / 1000 / seconds)
      fn(k)
      if (k < 1) requestAnimationFrame(step)
      else done()
    }
    step()
  })
}
