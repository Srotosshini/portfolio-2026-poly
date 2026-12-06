// The low-poly try-out, moving: the whole shelf (poly.html), or one box on its
// own (?room=about). Its light was worked out beforehand, so it runs smoothly.
import * as THREE from 'three'
import { Model, Atlas } from './kit.js'
import { SCALE, cells, place } from './layout.js'
import { aimWindow, assemble, shared } from './look.js'
import * as card from './card.js'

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
if (q.has('wall')) globalThis.__wall = '#' + q.get('wall')
scene.background = new THREE.Color(q.has('bg') ? '#' + q.get('bg') : room ? '#a9b7f3' : '#f2e9da')

await Promise.all([document.fonts.load('600 40px "Shelf Hand"'), document.fonts.load('700 40px "Shelf Print"')]).catch(() => {})

// ---- the models, and the light on them
const scenes = import.meta.glob('./scenes/*.js')
let corners = 0, modelMs = 0
const players = [] // what moves in each box: called with the time, in seconds
async function show(name, at = [0, 0, 0], size = 1, turn = 0) {
  const module = await scenes[`./scenes/${name}.js`]()
  const t = performance.now()
  const model = new Model({ seed: module.seed ?? 11, atlas: new Atlas(module.atlas ?? 2048) })
  module.build(model)
  modelMs += performance.now() - t
  const built = await assemble(model, renderer, `lit/${name}.bin`)
  built.group.position.set(...at)
  built.group.rotation.y = turn
  built.group.scale.setScalar(size)
  built.on.set(num('day', 0.78), num('lamps', 0.9), num('sun', 0.9))
  scene.add(built.group)
  corners += built.corners
  // what moves: a function of the time, or { tick, spots } when it can be poked too
  built.open = card // so a box can open a page on the paper card
  const moves = module.play?.(built)
  if (typeof moves === 'function') players.push(moves)
  else if (moves) {
    players.push(moves.tick)
    for (const s of moves.spots ?? []) press(built.group, s)
  }
  return module
}

// ---- things you can point at and press: a real button laid over each, so the
// mouse, touch, the keyboard and screen readers all work the same.
//   spot: { label, corners (8 points in the box's own terms), hover(on), press() }
const layer = Object.assign(document.createElement('div'), { className: 'spots' })
document.body.append(layer)
const pressable = []
function press(group, spot) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'spot' })
  b.setAttribute('aria-label', spot.label)
  const on = (v) => () => spot.hover?.(v)
  b.addEventListener('pointerenter', on(true))
  b.addEventListener('pointerleave', on(false))
  b.addEventListener('focus', on(true))
  b.addEventListener('blur', on(false))
  b.addEventListener('click', () => spot.press?.())
  layer.append(b)
  pressable.push({ b, group, corners: spot.corners.map((p) => new THREE.Vector3(...p)) })
}
const corner = new THREE.Vector3()
function placeButtons() {
  for (const { b, group, corners } of pressable) {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
    for (const c of corners) {
      corner.copy(c).applyMatrix4(group.matrixWorld).project(camera)
      const x = (corner.x + 1) * 0.5 * innerWidth, y = (1 - corner.y) * 0.5 * innerHeight
      ;[x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)]
    }
    b.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px)`
    b.style.width = `${(x1 - x0).toFixed(1)}px`
    b.style.height = `${(y1 - y0).toFixed(1)}px`
  }
}
let view
if (room) {
  view = (await show(room)).view
  aimWindow(num('sx', 0.3), num('sy', 0.8), num('sz', -0.9), num('ss', 0.5), num('sw', 0.09))
} else {
  const only = q.get('boxes')?.split(',')
  await Promise.all([show('shelf'), ...cells.filter((c) => !only || only.includes(c.id)).map((c) => show(c.id, place(c), SCALE, c.turn))])
  aimWindow(num('sx', -3.4), num('sy', 5.4), num('sz', -1.9), num('ss', 1.4), num('sw', 0.07))
}

// ---- the camera
const camera = new THREE.PerspectiveCamera(num('fov', 20), 1, 0.5, 90)
let [px, py, tx, ty] = [0, 0, num('mx', 0), num('my', 0)]
addEventListener('pointermove', (e) => ([tx, ty] = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]))

function resize() {
  const [w, h] = [innerWidth, innerHeight]
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
addEventListener('resize', resize)
resize()

// The whole shelf is looked at as through a window: its front (z = 0) stays put
// on the screen, and you see into it from wherever the pointer is.
const field = { x: num('x', 0), y: num('y', 5.8), w: num('w', 14.9), h: num('h', 12.9) }
const eye = { x: num('ex', 0), y: num('ey', 6.5), z: num('ez', 23) }
function throughWindow() {
  const h = Math.max(field.h, field.w / camera.aspect), w = h * camera.aspect
  camera.position.set(eye.x + px * num('sway', 3), eye.y - py * 1.3, eye.z)
  const k = camera.near / camera.position.z
  const [l, r] = [field.x - w / 2, field.x + w / 2].map((x) => (x - camera.position.x) * k)
  const [t, b] = [field.y + h / 2, field.y - h / 2].map((y) => (y - camera.position.y) * k)
  camera.projectionMatrix.makePerspective(l, r, t, b, camera.near, camera.far, camera.coordinateSystem)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// One box: around it.
const orbit = { x: 0, y: 1.06, z: -0.5, yaw: 9, pitch: 11, dist: 9.6, ...view }
if (room) for (const k of Object.keys(orbit)) orbit[k] = num(k, orbit[k])
const look = new THREE.Vector3(orbit.x, orbit.y, orbit.z)
function around() {
  const [a, b] = [((orbit.yaw + px * num('sway', 5)) * Math.PI) / 180, ((orbit.pitch - py * 2.5) * Math.PI) / 180]
  camera.position.set(look.x + Math.sin(a) * Math.cos(b) * orbit.dist, look.y + Math.sin(b) * orbit.dist, look.z + Math.cos(a) * Math.cos(b) * orbit.dist)
  camera.lookAt(look)
}

let frames = 0, since = 0
renderer.setAnimationLoop((now) => {
  px += (tx - px) * 0.07
  py += (ty - py) * 0.07
  if (!frames) [px, py] = [tx, ty]
  const time = q.has('t') ? num('t') : now / 1000
  shared.uTime.value = time
  for (const p of players) p(time)
  if (room) around()
  else throughWindow()
  renderer.render(scene, camera)
  placeButtons()
  if (++frames === 1) {
    since = performance.now()
    window.__poly = { modelMs: Math.round(modelMs), shownMs: Math.round(since), waitedMs: Math.round(since - t0), corners, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
  }
})
window.__fps = () => ({ frames, seconds: (performance.now() - since) / 1000 })
