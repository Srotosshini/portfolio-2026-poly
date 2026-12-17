// The About room, live: everything in it does something when it is pressed.
//   pinboard   the camera comes in close; a polaroid comes off it, big, with its page
//   camera     3, 2, 1, flash: a photo slides out, develops, and flies to the board
//   desk       laptop (GitHub), notebook (bio), envelope (email), cards (LinkedIn),
//              folder (CV), lamp (lights out, and the stickers glow)
//   window     the blind comes down, and goes up on another city
//   rug        the red dot follows the pointer, and the cat goes after it
//   the rest   violin, pennants, suitcase, lantern, duck, goo, chair, plant …
// The room itself is built in scenes/about.js, which hands over where things are.
// Only the browser runs this (the light baker loads it, but never calls it).
import * as THREE from 'three'
import { clamp, lerp, smooth } from './kit.js'
import { places, windowViews } from '../data/places.js'
import { sharp, trips } from './trips.js'
import { about } from '../data/projects.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1)
const ease = (k) => k * k * (3 - 2 * k)
const span = (t, a, b) => clamp((t - a) / (b - a))
const pulse = (t, long) => (t > 0 && t < long ? Math.sin((t / long) * Math.PI) : 0)
const spring = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2 // (a little past it, and back)
const round = (a) => Math.atan2(Math.sin(a), Math.cos(a)) // an angle, the short way round
const rest = (mesh) => ({ mesh, p: mesh.position.clone(), q: mesh.quaternion.clone(), s: mesh.scale.clone() })
const spun = new THREE.Quaternion()
const turned = (q, axis, a) => q.multiply(spun.setFromAxisAngle(axis, a))
const box8 = ([x, y, z], [w, h, d]) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => [x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2])))

const PW = 0.138, PH = PW * 1.2 // a polaroid, as scenes/about.js makes them

// ---------------------------------------------------------------- little pictures

function picture(w, h, draw) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const badge = (n) => (g, w, h) => {
  g.fillStyle = '#fff6e0'
  g.beginPath()
  g.arc(w / 2, h / 2, w * 0.46, 0, 7)
  g.fill()
  g.font = `700 ${w * 0.66}px "Shelf Print"`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#ea4f56'
  g.fillText(n, w / 2, h * 0.54)
}
function heartShape(g, w, h) {
  g.fillStyle = '#ff6f8d'
  g.beginPath()
  g.moveTo(w * 0.5, h * 0.86)
  g.bezierCurveTo(w * -0.1, h * 0.45, w * 0.16, h * 0.06, w * 0.5, h * 0.32)
  g.bezierCurveTo(w * 0.84, h * 0.06, w * 1.1, h * 0.45, w * 0.5, h * 0.86)
  g.fill()
}
const noteShape = (two) => (g, w, h) => {
  g.fillStyle = g.strokeStyle = '#fff3c4'
  g.lineWidth = w * 0.07
  g.lineCap = 'round'
  const head = (x, y) => (g.beginPath(), g.ellipse(x, y, w * 0.14, w * 0.105, -0.4, 0, 7), g.fill())
  const line = (...p) => (g.beginPath(), p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)), g.stroke())
  if (two) {
    head(w * 0.28, h * 0.76)
    head(w * 0.7, h * 0.68)
    line([w * 0.4, h * 0.74], [w * 0.4, h * 0.24], [w * 0.82, h * 0.16], [w * 0.82, h * 0.66])
  } else {
    head(w * 0.38, h * 0.76)
    line([w * 0.5, h * 0.74], [w * 0.5, h * 0.2], [w * 0.72, h * 0.36])
  }
}
function soft(g, w, h) {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
  r.addColorStop(0, 'rgba(255, 255, 255, 1)')
  r.addColorStop(0.25, 'rgba(255, 255, 255, 0.5)')
  r.addColorStop(1, 'rgba(255, 255, 255, 0)')
  g.fillStyle = r
  g.fillRect(0, 0, w, h)
}
function burstShape(g, w, h) {
  soft(g, w, h)
  g.fillStyle = 'rgba(255, 255, 255, 0.85)'
  g.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, r = (i % 2 ? 0.07 : i % 4 ? 0.32 : 0.49) * w
    g[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r)
  }
  g.fill()
}

// ------------------------------------------------------------------------ the room

export function live(built, R) {
  const { parts, group, on } = built
  const { PIN, WIN, DESK, LAMP, LANTERN, DOT, BACK } = R
  const page = built.open
  const words = about.words
  const wide = () => (built.camera?.aspect ?? 1.7) >= 1
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  // what hangs on what
  group.updateWorldMatrix(true, true)
  for (const [outer, inner] of [['girl', 'girl-arm'], ['cat', 'cat-head'], ['cat', 'cat-tail'], ['camera', 'print']]) parts[outer].attach(parts[inner])
  group.updateWorldMatrix(true, true)

  let now = 0, then = 0
  const tmp = V(), aim = new THREE.Quaternion(), aim2 = new THREE.Quaternion()
  const tex = {
    heart: picture(96, 96, heartShape),
    noteA: picture(96, 96, noteShape(false)),
    noteB: picture(96, 96, noteShape(true)),
    spark: picture(64, 64, soft),
    burst: picture(256, 256, burstShape),
    count: ['3', '2', '1'].map((n) => picture(128, 128, badge(n))),
  }

  // ---- where a thing is: the eight corners of it, for its button
  const inGroup = new THREE.Matrix4()
  function corners(mesh, pad = 0) {
    mesh.geometry.computeBoundingBox()
    const { min, max } = mesh.geometry.boundingBox
    inGroup.copy(group.matrixWorld).invert().multiply(mesh.matrixWorld)
    return [min.x - pad, max.x + pad].flatMap((x) => [min.y - pad, max.y + pad].flatMap((y) => [min.z, max.z].map((z) => V(x, y, z).applyMatrix4(inGroup).toArray())))
  }

  // ---- coming in close on one thing, with its page; one at a time
  let focus = null
  const at = (name) => focus?.name === name
  const free = () => !focus
  function visit(name, where, size, open) {
    if (focus) return
    const me = (focus = { name })
    const leave = () => {
      if (focus !== me) return
      focus = null
      built.look?.(null)
      page?.close?.()
    }
    built.look?.(where, wide() ? size : size * 1.25, leave)
    setTimeout(() => focus === me && open({ onClose: leave }), still ? 0 : 520)
  }

  // ---- things that float off: hearts, notes, sparkles
  const puffs = Array.from({ length: 28 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.spark, transparent: true, depthWrite: false, toneMapped: false }))
    s.visible = false
    s.renderOrder = 8
    group.add(s)
    return { s, born: -99, life: 1, v: V(), from: V(), size: 0.1, sway: 0 }
  })
  let nextPuff = 0
  function puff(kind, from, { size = 0.09, life = 1.6, v = [0, 0.4, 0.05], sway = 0.03 } = {}) {
    const p = puffs[nextPuff++ % puffs.length]
    p.s.material.map = tex[kind]
    p.s.material.blending = kind === 'spark' ? THREE.AdditiveBlending : THREE.NormalBlending
    Object.assign(p, { born: now, life, size, sway })
    p.from.set(...from)
    p.v.set(...v)
  }
  const some = (n, kind, [x, y, z], spread, o) => {
    for (let i = 0; i < n; i++) setTimeout(() => puff(kind, [x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread * 0.5, z], { ...o, v: [(Math.random() - 0.5) * 0.25, 0.3 + Math.random() * 0.25, 0.08] }), i * 130)
  }
  function movePuffs() {
    for (const p of puffs) {
      const t = now - p.born, k = t / p.life
      p.s.visible = k >= 0 && k < 1
      if (!p.s.visible) continue
      p.s.position.copy(p.from).addScaledVector(p.v, t)
      p.s.position.x += Math.sin(t * 4 + p.size * 90) * p.sway
      p.s.scale.setScalar(p.size * (k < 0.18 ? spring(k / 0.18) : 1))
      p.s.material.opacity = 1 - smooth(0.6, 1, k)
    }
  }

  // ---- the light: the lamp puts it out, the camera's flash fills the room
  // (it is left alone otherwise: the shelf fades it in)
  let night = false, dark = 0, flash = 0, base = null
  function moveLight(dt) {
    dark += ((night ? 1 : 0) - dark) * (1 - Math.exp(-dt * 5))
    if (!night && dark < 0.004) dark = 0
    flash = flash < 0.01 ? 0 : flash * Math.exp(-dt * 6)
    parts.stars.visible = dark > 0
    if (dark) parts.stars.material.uniforms.uPower.value = dark * (0.5 + 0.09 * Math.sin(now * 1.7))
    if (!dark && !flash) {
      if (base) on.copy(base), (base = null)
      return
    }
    base ??= on.clone()
    on.x = lerp(base.x, 0.2, dark) + flash * 1.5
    on.y = lerp(base.y, 0.16, dark) + flash * 0.4
    on.z = lerp(base.z, 0.04, dark)
  }

  // ---- the polaroids --------------------------------------------------------------
  const paper = new THREE.MeshBasicMaterial({ color: '#f4ecdf' })
  const forms = { body: new THREE.BoxGeometry(PW, PH, 0.0035), front: new THREE.PlaneGeometry(PW, PH), photo: new THREE.PlaneGeometry(PW * 0.84, PW * 0.84) }
  // (the picture after photo `n` of that trip, and what is written under it)
  // (drawn again when the sharp one has come in)
  const printed = (city, n) => {
    const draw = (g, w, h) => {
      g.fillStyle = '#fffdf8'
      g.fillRect(0, 0, w, h)
      const s = w * 0.84
      g.save()
      g.translate(w * 0.08, h * 0.43 - s / 2)
      g.beginPath()
      g.rect(0, 0, s, s)
      g.clip()
      R.postcard(g, s, city, n)
      g.restore()
      R.write(g, city.city, w / 2, h * 0.855, h * 0.085, '#1d2a5b', w * 0.8)
      R.write(g, city.shots?.[n] ?? city.caption, w / 2, h * 0.935, h * 0.044, '#5a6396', w * 0.88)
    }
    const map = picture(700, 840, draw)
    sharp(city.slug, n)?.then((came) => came && (draw(map.image.getContext('2d'), 700, 840), (map.needsUpdate = true)))
    return map
  }
  function bigOne(s) {
    const it = new THREE.Group()
    const map = printed(s.city, s.face)
    for (let n = 1; n < (trips[s.city.slug] ?? 0); n++) sharp(s.city.slug, n) // (the next ones, ready to turn to)
    const front = new THREE.Mesh(forms.front, new THREE.MeshBasicMaterial({ map }))
    front.position.z = 0.0022
    // (what covers the picture till it has developed)
    const milk = new THREE.Mesh(forms.photo, new THREE.MeshBasicMaterial({ color: '#3d3a4c', transparent: true, opacity: 0 }))
    milk.position.set(0, PH * 0.07, 0.003)
    milk.renderOrder = 7
    it.add(new THREE.Mesh(forms.body, paper), front, milk)
    it.userData = { milk, front, face: s.face }
    group.add(it)
    return it
  }
  const shots = places.map((city, i) => ({ city, i, ...rest(parts['photo-' + i]), big: null, face: 0, turnedAt: -99, k: 0, want: 0, hover: 0, near: false, landed: -99 }))
  const bigger = (s) => (s.big ??= bigOne(s))
  function putBack(s) {
    if (s.big) {
      group.remove(s.big)
      const { front, milk } = s.big.userData
      for (const d of [front.material.map, front.material, milk.material]) d.dispose()
      s.big = null
      s.face = 0
    }
    s.mesh.visible = true
  }
  let picked = null
  // (the order they are leafed through in: the trips whose photos are in first)
  const album = [...shots.filter((s) => s.city.shots), ...shots.filter((s) => !s.city.shots)]
  const beside = (s, d) => album[(album.indexOf(s) + d + album.length) % album.length]
  // any trip at all: a light runs over the polaroids, slower and slower, and stops on one
  let roll = 0
  function lucky() {
    if (!at('board')) return
    const all = album.filter((s) => s.city.shots && s !== picked), win = all[Math.floor(Math.random() * all.length)]
    if (picked || still) return pick(win)
    const me = ++roll, path = [...Array.from({ length: 11 }, () => shots[Math.floor(Math.random() * shots.length)]), win]
    const step = (i) => {
      if (i) path[i - 1].near = false
      if (me !== roll || picked || !at('board')) return
      if (i === path.length) return pick(win)
      path[i].near = true
      some(1, 'spark', [path[i].p.x, path[i].p.y, path[i].p.z + 0.08], 0.05, { size: 0.12, life: 0.5 })
      setTimeout(step, 70 + i * i * 2.6, i + 1)
    }
    step(0)
  }
  function openBoard() {
    if (focus) return
    const me = (focus = { name: 'board' })
    built.look?.([PIN.x, PIN.y, BACK + 0.04], Math.max(1.16, 1.42 / (built.camera?.aspect ?? 1.7)), () => {
      if (focus !== me) return
      unpick()
      focus = null
      built.look?.(null)
    })
  }
  function unpick() {
    if (!picked) return
    picked.want = 0
    picked = null
    page?.close?.()
  }
  function pick(s) {
    if (shot?.s === s) return // (its photo is being taken)
    openBoard()
    if (!at('board')) return
    if (picked) picked.want = 0
    picked = s
    s.want = 1
    page?.place?.(s.city, {
      turn: (d) => pick(beside(s, d)),
      names: [beside(s, -1).city.city, beside(s, 1).city.city],
      lucky,
      draw: (g, w) => R.postcard(g, w, s.city),
      onClose: () => picked === s && ((s.want = 0), (picked = null)),
      // (another of the trip's photos is in view: it turns over to that one's picture)
      onPhoto: (n) => picked === s && n !== s.face && s.city.shots?.[n] && ((s.face = n), (s.turnedAt = now)),
    })
  }
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }
  function movePhotos(dt) {
    for (const s of shots) {
      if (shot?.s === s) continue
      s.hover += ((s.near && !picked ? 1 : 0) - s.hover) * (1 - Math.exp(-dt * 14))
      s.k = clamp(s.k + (s.want ? dt / 0.75 : -dt / 0.6))
      if (!s.k) {
        if (s.big) putBack(s)
        const lift = s.hover < 0.002 ? 0 : s.hover
        s.mesh.position.copy(s.p)
        s.mesh.position.z += 0.05 * lift
        s.mesh.quaternion.copy(s.q)
        if (lift) turned(s.mesh.quaternion, Z, Math.sin(now * 5) * 0.05 * lift)
        s.mesh.scale.setScalar(1 + 0.24 * lift + 0.2 * pulse(now - s.landed, 0.35))
        continue
      }
      s.mesh.visible = false
      const big = bigger(s), e = ease(s.k)
      tmp.set(PIN.x, PIN.y + (wide() ? -0.01 : 0.04), BACK + 0.4)
      big.position.copy(s.p).lerp(tmp, e)
      big.position.z += Math.sin(e * Math.PI) * 0.22
      aim.setFromEuler(new THREE.Euler(tilt.y * 0.14, tilt.x * 0.2, -0.025 + Math.sin(now * 0.9) * 0.012))
      big.quaternion.copy(s.q).slerp(aim, e)
      turned(big.quaternion, Y, Math.sin(e * Math.PI) * 0.7)
      const over = clamp((now - s.turnedAt) / 0.6)
      if (over < 1) turned(big.quaternion, Y, (ease(over) - (over < 0.5 ? 0 : 1)) * Math.PI)
      if (over >= 0.5 && big.userData.face !== s.face) {
        const { material } = big.userData.front
        material.map.dispose()
        material.map = printed(s.city, (big.userData.face = s.face))
      }
      big.scale.setScalar(lerp(1, wide() ? 4.1 : 4.95, e))
    }
  }

  // ---- the camera takes a photo ------------------------------------------------------
  const cam = rest(parts.camera)
  const SNAP = 1.65, FRONT = V(-0.4, 1.16, 0.02)
  let shot = null, snapped = -99, nextShot = Math.max(0, places.findIndex((p) => p.slug === 'shanghai'))
  const sprite = (map, o = {}) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...o }))
    s.renderOrder = 9
    group.add(s)
    return s
  }
  const count = sprite(tex.count[0], { depthTest: false })
  const burst = sprite(tex.burst, { blending: THREE.AdditiveBlending })
  const camSpot = (x, y, z) => V(x, y, z).applyMatrix4(parts.camera.matrix)
  function snap(from = 0) {
    if (shot) return
    let s = shots[nextShot]
    if (s.big) s = shots[(nextShot + 1) % shots.length]
    nextShot = (s.i + 1) % shots.length
    shot = { s, t0: now - from, snapped: false }
  }
  function moveShot() {
    const t = shot ? now - shot.t0 : -1
    // 3, 2, 1
    const n = Math.floor(t / 0.5)
    count.visible = t >= 0 && n < 3
    if (count.visible) {
      const k = (t / 0.5) % 1
      count.material.map = tex.count[n]
      count.position.copy(camSpot(0, 0.5, 0))
      count.scale.setScalar(0.24 * spring(clamp(k / 0.35)) * (1 - smooth(0.8, 1, k) * 0.5))
      count.material.opacity = 1 - smooth(0.8, 1, k)
    }
    if (shot && !shot.snapped && t >= SNAP) {
      shot.snapped = true
      snapped = now
      flash = still ? 0.15 : 1
    }
    const f = now - snapped
    burst.visible = f < 0.4
    if (burst.visible) {
      burst.position.copy(camSpot(-0.108, 0.195, 0.14))
      burst.scale.setScalar(0.5 + f * 4.5)
      burst.material.opacity = 1 - f / 0.4
      burst.material.rotation = f * 0.8
    }
    // the camera fidgets while it counts, and jumps at the flash
    cam.mesh.position.copy(cam.p)
    cam.mesh.position.y += 0.05 * pulse(f, 0.3) + hop('camera')
    cam.mesh.quaternion.copy(cam.q)
    turned(cam.mesh.quaternion, X, -0.16 * pulse(f, 0.3))
    turned(cam.mesh.quaternion, Z, shot && t < SNAP ? Math.sin(t * 14) * 0.02 : 0)
    parts.print.visible = !shot || t < SNAP
    if (!shot || t < SNAP + 0.1) return

    // and out comes the photo
    const { s } = shot, a = t - SNAP - 0.1
    const big = bigger(s), { milk } = big.userData
    const size = wide() ? 3.15 : 2.75
    s.mesh.visible = false
    const out = camSpot(-0.02, 0.34, -0.015)
    if (a < 0.6) {
      big.position.lerpVectors(camSpot(-0.02, 0.17, -0.015), out, ease(a / 0.6))
      big.quaternion.copy(cam.mesh.quaternion)
      big.scale.setScalar(1)
      milk.material.opacity = 1
    } else if (a < 1.35) {
      const k = ease((a - 0.6) / 0.75)
      big.position.lerpVectors(out, FRONT, k)
      big.position.y += Math.sin(k * Math.PI) * 0.16
      big.quaternion.copy(cam.mesh.quaternion).slerp(aim.identity(), k)
      turned(big.quaternion, Z, Math.sin(k * Math.PI) * 0.4)
      big.scale.setScalar(lerp(1, size, k))
    } else if (a < 3.4) {
      // shaken, and the picture comes up
      const k = span(a, 1.35, 2.9)
      const shake = Math.sin(a * 34) * 0.07 * (1 - smooth(0.7, 1, k))
      big.position.copy(FRONT)
      big.position.x += shake * 0.12
      big.quaternion.setFromAxisAngle(Z, shake)
      big.scale.setScalar(size)
      milk.material.opacity = 1 - smooth(0.1, 1, k)
    } else if (a < 4.25) {
      const k = ease((a - 3.4) / 0.85)
      milk.material.opacity = 0
      big.position.lerpVectors(FRONT, s.p, k)
      big.position.y += Math.sin(k * Math.PI) * 0.3
      big.quaternion.identity().slerp(s.q, k)
      turned(big.quaternion, Z, Math.sin(k * Math.PI) * 0.5)
      big.scale.setScalar(lerp(size, 1, k))
    } else {
      putBack(s)
      s.landed = now
      some(4, 'spark', [s.p.x, s.p.y, s.p.z + 0.06], 0.14, { size: 0.07, life: 0.7 })
      shot = null
    }
  }

  // ---- the window ------------------------------------------------------------------------
  const views = windowViews.map((_, i) => parts['view-' + i])
  let view = 0, drawn = -99, changed = true
  views.forEach((v, i) => (v.visible = i === view))
  function otherCity() {
    if (now - drawn < 1.3) return
    drawn = now
    changed = false
  }
  function moveWindow() {
    const t = now - drawn
    const k = t < 0.4 ? ease(t / 0.4) : 1 - ease(span(t, 0.62, 1.2))
    parts.blind.visible = k > 0.01
    parts.blind.scale.y = Math.max(0.01, k)
    if (changed || t < 0.45) return
    changed = true
    view = (view + 1) % views.length
    views.forEach((v, i) => (v.visible = i === view))
    page?.toast?.(places.find((p) => p.slug === windowViews[view])?.city ?? windowViews[view])
  }

  // ---- the violin ---------------------------------------------------------------------------
  const violin = rest(parts.violin), bow = rest(parts.bow)
  let lifted = 0, lastNote = 0
  const across = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Z, X, Y)) // (the bow's hair on the strings)
  const PLAY = V(-1.0, 0.62, -0.16)
  function moveViolin(dt) {
    lifted = clamp(lifted + (at('violin') ? dt / 0.9 : -dt / 0.7))
    const e = ease(lifted)
    for (const r of [violin, bow]) r.mesh.position.copy(r.p), r.mesh.quaternion.copy(r.q), r.mesh.scale.copy(r.s)
    if (!lifted) return
    const size = 1.45, beat = now * 2.6
    aim.setFromEuler(new THREE.Euler(-0.08, 0.3, 0.12 + Math.sin(beat * 0.5) * 0.05))
    tmp.copy(PLAY)
    tmp.y += Math.sin(beat * 0.5) * 0.02
    violin.mesh.position.lerp(tmp, e)
    violin.mesh.position.z += Math.sin(e * Math.PI) * 0.15
    violin.mesh.quaternion.slerp(aim, e)
    violin.mesh.scale.multiplyScalar(lerp(1, size, e))
    // the bow goes to and fro across its strings
    const spot = V(-0.29 + Math.sin(beat) * 0.17, 0.19, 0.088).multiplyScalar(size).applyQuaternion(aim).add(tmp)
    bow.mesh.position.lerp(spot, e)
    bow.mesh.position.z += Math.sin(e * Math.PI) * 0.25
    bow.mesh.quaternion.slerp(aim2.copy(aim).multiply(across), e)
    bow.mesh.scale.multiplyScalar(lerp(1, size, e))
    if (lifted === 1 && now - lastNote > 0.42) {
      lastNote = now
      puff(Math.random() < 0.5 ? 'noteA' : 'noteB', [PLAY.x + 0.1 + (Math.random() - 0.5) * 0.3, PLAY.y + 0.5, PLAY.z + 0.16], { size: 0.12 + Math.random() * 0.05, life: 2.2, v: [0.1 + Math.random() * 0.2, 0.28, 0.02] })
    }
  }

  // ---- the desk --------------------------------------------------------------------------------
  const desk = Object.fromEntries(['lid', 'flap', 'letter', 'bizcard', 'leaf'].map((k) => [k, rest(parts[k])]))
  const open = { lid: 0, mail: 0, card: 0 }
  let nearLaptop = false, pages = -99
  const deskAt = (x, y, z) => [DESK.x + x, DESK.y + y, DESK.z + z]
  function moveDesk(dt) {
    for (const [k, want] of [['lid', nearLaptop], ['mail', at('mail')], ['card', at('card')]]) open[k] = clamp(open[k] + (want ? dt / 0.6 : -dt / 0.5))
    const { lid, flap, letter, bizcard, leaf } = desk
    for (const r of [lid, flap, letter, bizcard, leaf]) r.mesh.position.copy(r.p), r.mesh.quaternion.copy(r.q), r.mesh.scale.copy(r.s)
    turned(lid.mesh.quaternion, X, 0.2 * Math.sin(open.lid * Math.PI * 2.5) * (1 - open.lid) - 0.1 * ease(open.lid))
    // the flap goes back, then the letter comes up out of the envelope and stands there
    turned(flap.mesh.quaternion, X, -2.7 * ease(span(open.mail, 0, 0.5)))
    const l = ease(span(open.mail, 0.35, 1))
    letter.mesh.position.y += 0.1 * l
    letter.mesh.position.z += 0.05 * l
    turned(letter.mesh.quaternion, X, (Math.PI / 2 - 0.15) * l)
    letter.mesh.scale.multiplyScalar(1 + 0.75 * l)
    // a card hops up out of its holder and turns to face you
    const c = open.card ? spring(open.card) : 0
    bizcard.mesh.position.y += 0.085 * c
    bizcard.mesh.position.z += 0.045 * c
    turned(bizcard.mesh.quaternion, X, 0.2 * c)
    turned(bizcard.mesh.quaternion, Y, Math.PI * 2 * ease(open.card) + 0.25 * c)
    bizcard.mesh.scale.multiplyScalar(1 + 1.1 * c)
    // pages turning, one after another
    const t = (now - pages) / 0.42
    leaf.mesh.visible = t >= 0 && t < 4
    if (leaf.mesh.visible) turned(leaf.mesh.quaternion, Z, Math.PI * ease(t % 1))
  }

  // ---- the cat, and the red dot ------------------------------------------------------------------
  const cat = rest(parts.cat), tail = rest(parts['cat-tail']), head = parts['cat-head']
  const glow = sprite(tex.spark, { color: '#ff2a3a', blending: THREE.AdditiveBlending })
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex.spark, color: '#2b1a3a', transparent: true, depthWrite: false, toneMapped: false }))
  shade.renderOrder = 1
  group.add(shade)
  cat.mesh.rotation.order = head.rotation.order = 'YXZ'
  const puss = { x: cat.p.x, z: cat.p.z, turn: -0.66, look: 0, leap: -99, purr: -99, from: null, to: null }
  const red = { x: DOT[0], z: DOT[2], tx: DOT[0], tz: DOT[2], next: 4, fled: -99 }
  const RUG = { x: -0.02, z: -0.56, rx: 0.68, rz: 0.4 }
  const onRug = (x, z) => {
    const [a, b] = [(x - RUG.x) / RUG.rx, (z - RUG.z) / RUG.rz]
    const l = Math.max(1, Math.hypot(a, b))
    return [RUG.x + (a / l) * RUG.rx, Math.max(-0.66, RUG.z + (b / l) * RUG.rz)]
  }
  // where on the rug the pointer is
  const mouse = { x: 0, y: 0 }, ray = [V(), V()]
  function pointed() {
    if (!built.camera) return null
    ray.forEach((p, i) => group.worldToLocal(p.set(mouse.x, mouse.y, i ? 0.9 : -0.9).unproject(built.camera)))
    const k = (0.024 - ray[0].y) / (ray[1].y - ray[0].y)
    return k > 0 ? onRug(lerp(ray[0].x, ray[1].x, k), lerp(ray[0].z, ray[1].z, k)) : null
  }
  const see = (e) => {
    tilt.tx = mouse.x = (e.clientX / innerWidth) * 2 - 1
    tilt.ty = (e.clientY / innerHeight) * 2 - 1
    mouse.y = -tilt.ty
  }
  addEventListener('pointermove', see)
  addEventListener('pointerdown', see)
  let onTheRug = false
  const leaping = () => now - puss.leap < 1.35
  function pounce() {
    if (leaping()) return
    const p = onTheRug ? pointed() : null
    if (p) [red.tx, red.tz] = [red.x, red.z] = p
    const turn = Math.atan2(red.tx - puss.x, red.tz - puss.z)
    const x = clamp(red.tx - Math.sin(turn) * 0.1, -0.5, 0.56)
    const z = clamp(red.tz - Math.cos(turn) * 0.1, Math.abs(x) < 0.3 ? -0.42 : -0.58, -0.2) // (not onto anyone's feet)
    puss.leap = now
    puss.from = { x: puss.x, z: puss.z, turn: puss.turn }
    puss.to = { x, z, turn: puss.turn + round(turn - puss.turn) }
  }
  function moveCat(dt) {
    // the dot: where the pointer is, or wandering; it never quite gets caught
    if (!leaping() && now - red.fled > 0.9) {
      if (onTheRug) {
        const p = pointed()
        if (p) [red.tx, red.tz] = p
        red.next = now + 3
      } else if (now > red.next) {
        red.next = now + 3 + Math.random() * 5
        ;[red.tx, red.tz] = onRug(RUG.x + (Math.random() - 0.5) * 1.1, -0.2 - Math.random() * 0.3)
      }
    }
    const f = 1 - Math.exp(-dt * 9)
    red.x += (red.tx - red.x) * f
    red.z += (red.tz - red.z) * f
    parts.dot.position.set(red.x + Math.sin(now * 31) * 0.002, DOT[1], red.z + Math.cos(now * 27) * 0.002)
    glow.position.copy(parts.dot.position).setY(DOT[1] + 0.02)
    glow.scale.setScalar(0.2 + Math.sin(now * 9) * 0.012)

    // the leap: a wiggle, up and over, and a soft landing
    const t = now - puss.leap
    let [y, stretch, pitch, roll] = [0, 1, 0, 0]
    if (leaping() && puss.to) {
      const w = span(t, 0, 0.5), k = span(t, 0.5, 0.95)
      puss.turn = lerp(puss.from.turn, puss.to.turn, ease(w))
      puss.x = lerp(puss.from.x, puss.to.x, ease(k))
      puss.z = lerp(puss.from.z, puss.to.z, ease(k))
      if (w < 1) (stretch = 1 - 0.12 * w), (roll = Math.sin(t * 38) * 0.06 * w)
      else if (k < 1) (y = Math.sin(k * Math.PI) * 0.26), (stretch = 1.12 - 0.1 * k), (pitch = lerp(-0.4, 0.35, k))
      else stretch = 1 - 0.16 * pulse(t - 0.95, 0.3)
      if (k === 1 && now - red.fled > 1.3) {
        // and the dot is off again
        red.fled = now
        red.next = now + 4
        const away = 0.5 + Math.random() * 0.2
        ;[red.tx, red.tz] = onRug(puss.x + (puss.x > 0 ? -away : away), -0.22 - Math.random() * 0.25)
        some(3, 'spark', [puss.x, 0.06, puss.z + 0.06], 0.2, { size: 0.07, life: 0.5 })
      }
    }
    const purr = now - puss.purr, happy = purr < 2.2
    const s = cat.s.x, breath = 1 + Math.sin(now * 1.9) * 0.012 - 0.07 * pulse(purr, 0.4)
    cat.mesh.position.set(puss.x + (happy ? Math.sin(purr * 40) * 0.006 * (1 - purr / 2.2) : 0), cat.p.y + y, puss.z)
    cat.mesh.rotation.set(pitch, puss.turn, roll)
    cat.mesh.scale.set(s / Math.sqrt(stretch), s * stretch * breath, s / Math.sqrt(stretch))
    shade.position.set(puss.x - Math.sin(puss.turn) * 0.09, 0.0245, puss.z - Math.cos(puss.turn) * 0.09)
    shade.rotation.y = puss.turn
    shade.scale.set(0.5 + y * 0.6, 1, 0.72 + y * 0.6)
    shade.material.opacity = 0.6 * (1 - y * 2.2) * (1 - dark * 0.6)
    // its head follows the dot
    const want = happy ? 0 : clamp(round(Math.atan2(red.x - puss.x, red.z - puss.z) - puss.turn), -1.1, 1.1)
    puss.look += (want - puss.look) * (1 - Math.exp(-dt * 8))
    head.rotation.set(happy ? -0.18 : 0.12, puss.look, happy ? Math.sin(purr * 5) * 0.12 : 0)
    tail.mesh.quaternion.copy(tail.q)
    turned(tail.mesh.quaternion, Y, leaping() ? Math.sin(now * 11) * 0.3 : Math.sin(now * 1.6) * 0.16)
  }

  // ---- the girl waves -------------------------------------------------------------------------------
  const girl = rest(parts.girl), arm = rest(parts['girl-arm'])
  let waved = -99
  function moveGirl() {
    const t = now - waved, f = now - snapped
    const squash = 1 + Math.sin(now * 1.7) * 0.004 - 0.05 * pulse(t - 0.36, 0.14) - 0.04 * pulse(f - 0.32, 0.14)
    const busy = smooth(0, 0.2, t) * (1 - smooth(2, 2.5, t))
    girl.mesh.position.copy(girl.p)
    girl.mesh.position.y += 0.07 * pulse(t, 0.36) + 0.045 * pulse(t - 0.4, 0.3) + 0.05 * pulse(f, 0.32)
    girl.mesh.scale.set(girl.s.x / Math.sqrt(squash), girl.s.y * squash, girl.s.z / Math.sqrt(squash))
    girl.mesh.quaternion.copy(girl.q)
    turned(girl.mesh.quaternion, Z, Math.sin(t * 5) * 0.035 * busy)
    arm.mesh.quaternion.copy(arm.q)
    turned(arm.mesh.quaternion, Z, (0.12 + Math.sin(t * 13) * 0.26) * busy)
  }

  // ---- the suitcase lets a paper plane out, and it flies round the room ------------------------------------
  const plane = new THREE.Group()
  for (const [c, ...pts] of [
    ['#ffffff', [0, 0, 0.13], [-0.085, 0.02, -0.08], [0, 0.004, -0.08]],
    ['#dfe6ff', [0, 0, 0.13], [0, 0.004, -0.08], [0.085, 0.02, -0.08]],
    ['#b7c3f2', [0, 0, 0.13], [0, 0.004, -0.08], [0, -0.045, -0.07]],
  ]) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3))
    plane.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })))
  }
  plane.visible = false
  plane.rotation.order = 'YXZ'
  group.add(plane)
  const route = new THREE.CatmullRomCurve3([[1.25, 0.3, -0.3], [1.15, 0.95, 0.0], [0.45, 1.35, 0.12], [-0.5, 1.3, 0.1], [-1.2, 1.5, -0.35], [-0.95, 1.72, -1.1], [-0.1, 1.62, -1.2], [0.5, 1.5, -0.75], [0.2, 1.2, -0.05], [-0.45, 1.5, 0.0], [0.1, 1.8, -0.35], [0.95, 1.4, -0.25], [1.25, 0.8, -0.2], [1.25, 0.3, -0.3]].map((p) => V(...p)), false, 'centripetal')
  const DASH = 30, FLY = 6.4
  const dashes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), DASH)
  dashes.frustumCulled = false
  dashes.visible = false
  group.add(dashes)
  const bag = rest(parts.suitcase), seat = new THREE.Object3D(), ahead = V()
  let flown = -99
  function movePlane() {
    const t = now - flown, a = span(t, 0.45, FLY)
    bag.mesh.position.copy(bag.p)
    bag.mesh.position.y += 0.06 * pulse(t, 0.3) + 0.04 * pulse(t - 0.3, 0.24) + 0.05 * pulse(t - FLY + 0.1, 0.3) + hop('suitcase')
    bag.mesh.quaternion.copy(bag.q)
    if (t < 0.6) turned(bag.mesh.quaternion, Z, Math.sin(t * 40) * 0.05)
    plane.visible = a > 0 && a < 1
    dashes.visible = t > 0.45 && t < FLY + 1
    if (dashes.visible) {
      for (let i = 0; i < DASH; i++) {
        const u = (Math.floor(a * 70) - i - 1) / 70
        const k = u <= 0.01 ? 0 : (1 - i / DASH) * (1 - span(t, FLY, FLY + 1))
        if (k) route.getPointAt(u, seat.position)
        seat.scale.setScalar(Math.max(0.0001, k))
        seat.updateMatrix()
        dashes.setMatrixAt(i, seat.matrix)
      }
      dashes.instanceMatrix.needsUpdate = true
    }
    if (!plane.visible) return
    route.getPointAt(a, plane.position)
    route.getTangentAt(a, tmp)
    route.getTangentAt(Math.min(1, a + 0.03), ahead)
    const heading = Math.atan2(tmp.x, tmp.z), bend = round(Math.atan2(ahead.x, ahead.z) - heading)
    plane.rotation.set(-Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), heading, clamp(-bend * 1.6, -0.9, 0.9))
    plane.scale.setScalar(1.5 * smooth(0, 0.05, a) * (1 - smooth(0.96, 1, a)))
  }

  // ---- the small things: each has a little move of its own ------------------------------------------------
  const poked = {} // when each was last pressed, or come to
  const poke = (name) => (poked[name] = now)
  const since = (name) => now - (poked[name] ?? -99)
  const hop = (name) => 0.03 * pulse(since(name), 0.28)
  const moves = {
    goo: (m, t, fade, s) => {
      const k = 1 + Math.sin(t * 16) * 0.3 * fade + Math.sin(now * 2) * 0.02
      m.scale.set(s.x / Math.sqrt(k), s.y * k, s.z / Math.sqrt(k))
    },
    duck: (m, t) => {
      m.position.y += 0.05 * pulse(t, 0.25) + 0.03 * pulse(t - 0.25, 0.2)
      turned(m.quaternion, Y, Math.PI * 2 * ease(span(t, 0, 0.5)))
    },
    gamepad: (m, t) => {
      m.position.y += 0.012 * pulse(t, 0.9)
      if (t < 0.9) turned(m.quaternion, Y, Math.sin(t * 70) * 0.06)
    },
    chair: (m, t, fade) => {
      m.position.y += 0.05 * pulse(t, 0.3)
      turned(m.quaternion, Y, Math.sin(t * 9) * 0.14 * fade)
    },
    plant: (m, t, fade) => {
      turned(m.quaternion, Z, Math.sin(t * 13) * 0.12 * fade + Math.sin(now * 0.8) * 0.01)
      turned(m.quaternion, X, Math.sin(t * 10) * 0.07 * fade)
    },
    folder: (m, t, fade) => {
      m.position.y += 0.05 * pulse(t, 0.3)
      turned(m.quaternion, Z, Math.sin(t * 15) * 0.08 * fade)
    },
    'wall-note': (m, t, fade) => turned(m.quaternion, X, -Math.abs(Math.sin(t * 8)) * 0.5 * fade - 0.02 * (1 + Math.sin(now * 1.1))),
    // the pennants flutter off the wall, from the end they are fixed at
    'pennant-0': (m, t) => flutter(m, since('pennants'), 0),
    'pennant-1': (m, t) => flutter(m, since('pennants') - 0.1, 1),
    // the lantern swings from the ceiling
    lantern: (m, t) => {
      const a = Math.sin(t * 3.4) * 0.28 * Math.exp(-t * 0.7) + Math.sin(now * 0.7) * 0.012
      const cord = R.H - LANTERN[1]
      m.position.x += Math.sin(a) * cord
      m.position.y += (1 - Math.cos(a)) * cord
      turned(m.quaternion, Z, a)
    },
  }
  const flutter = (m, t, i) => turned(m.quaternion, Y, -(0.03 + 0.02 * Math.sin(now * 1.3 + i) + (0.35 + 0.35 * Math.sin(t * 12 - i)) * (t > 0 ? Math.exp(-t * 1.5) : 0)))
  const small = Object.entries(moves).map(([name, move]) => ({ name, move, ...rest(parts[name]) }))
  function moveSmall() {
    for (const { name, move, mesh, p, q, s } of small) {
      mesh.position.copy(p)
      mesh.quaternion.copy(q)
      mesh.scale.copy(s)
      const t = since(name)
      move(mesh, t, Math.exp(-t * 2.4), s)
    }
  }

  // ---- as you come in: one photo straight away, and the links along the bottom
  let greeted = false, cameIn = null
  function welcome() {
    const inside = document.body.dataset.open === built.name
    if (!inside) return void (cameIn = null)
    cameIn ??= now
    if (greeted || still || now - cameIn < 1.1) return
    greeted = true
    if (!focus) snap(SNAP - 0.5)
  }

  function tick(time) {
    const dt = then ? clamp(time - then, 0, 0.1) : 0
    then = now = time
    tilt.x += (tilt.tx - tilt.x) * (1 - Math.exp(-dt * 7))
    tilt.y += (tilt.ty - tilt.y) * (1 - Math.exp(-dt * 7))
    welcome()
    // (what can be picked, along the bottom of the board)
    page?.tray?.(at('board') && !picked, { list: album.map((s) => s.city), draw: R.postcard, pick: (i) => pick(album[i]), lucky })
    moveLight(dt)
    moveShot()
    movePhotos(dt)
    moveWindow()
    moveViolin(dt)
    moveDesk(dt)
    moveCat(dt)
    moveGirl()
    movePlane()
    moveSmall()
    movePuffs()
  }

  // ---- what can be pressed (a later one lies over an earlier one) ------------------------------------------------
  // `where`: a part of the model, or the corners
  const touch = (name, label, where, press) => ({
    label,
    corners: where.isMesh ? corners(where, 0.012) : where,
    hover: (is) => is && poke(name),
    press: () => (poke(name), press?.()),
    visible: free,
  })
  const countries = new Set(places.map((p) => p.country)).size
  const spots = [
    { label: words.rug, corners: box8([RUG.x, 0.02, -0.5], [1.5, 0.01, 0.75]), visible: free, hover: (is) => (onTheRug = is), press: pounce },
    { label: words.board, corners: box8([PIN.x, PIN.y, BACK + 0.03], [PIN.w + 0.1, PIN.h + 0.1, 0.02]), visible: free, press: openBoard },
    ...shots.map((s) => ({
      label: `${s.city.city}: ${s.city.caption}`,
      corners: corners(s.mesh, 0.002),
      hover: (is) => (s.near = is),
      press: () => pick(s),
      // (on a phone they are too small to aim at till the board is close)
      visible: () => !picked && (at('board') || (free() && wide())),
    })),
    touch('wall-note', words.note, parts['wall-note']),
    touch('lantern', words.lantern, parts.lantern),
    touch('goo', words.goo, parts.goo),
    touch('plant', words.plant, parts.plant),
    touch('pennants', words.school, box8([0.07, 1.555, BACK + 0.02], [0.5, 0.46, 0.02]), () => visit('school', [0.1, 1.52, BACK], 1.05, (o) => page?.about?.('school', o))),
    { label: words.window, corners: box8([WIN.x, WIN.y, BACK], [WIN.w, WIN.h, 0.02]), visible: free, press: otherCity },
    touch('duck', words.duck, parts.duck),
    touch('lamp', words.lamp, box8([LAMP[0], DESK.y + 0.22, LAMP[2]], [0.26, 0.44, 0.2]), () => (night = !night)),
    touch('folder', words.cv, parts.folder, () => page?.cv?.()),
    {
      label: words.laptop, corners: corners(parts.lid), visible: free,
      hover: (is) => (nearLaptop = is),
      press: () => window.open(about.contact.find((c) => c.label === 'GitHub')?.href, '_blank', 'noopener'),
    },
    {
      label: words.notebook, corners: box8(deskAt(0.285, 0.02, 0.09), [0.34, 0.04, 0.24]), visible: free,
      hover: (is) => is && now - pages > 1.8 && (pages = now),
      press: () => {
        pages = now + 0.25
        visit('book', deskAt(0.285, 0.1, 0.0), 0.85, (o) => page?.about?.('me', o))
      },
    },
    touch('mail', words.mail, parts.flap, () => visit('mail', deskAt(-0.16, 0.14, 0.15), 0.72, (o) => page?.about?.('mail', o))),
    touch('cards', words.card, parts.bizcard, () => visit('card', deskAt(0.46, 0.13, 0.12), 0.72, (o) => page?.about?.('card', o))),
    touch('chair', words.chair, box8([DESK.x + 0.06, 0.5, DESK.z + 0.52], [0.36, 0.42, 0.3])),
    touch('gamepad', words.gamepad, parts.gamepad),
    touch('violin', words.violin, corners(parts.violin, 0.04), () => visit('violin', [-0.98, 0.92, -0.2], 1.35, (o) => page?.about?.('music', o))),
    touch('camera', words.camera, parts.camera, () => snap()),
    touch('suitcase', words.suitcase, parts.suitcase, () => {
      if (now - flown < FLY + 1) return
      flown = now
      page?.toast?.(`${countries} ${words.countries}`)
    }),
    {
      label: words.girl, corners: box8([0, 0.52, -0.84], [0.42, 1.0, 0.3]), visible: free,
      press: () => {
        if (now - waved < 1.6) return
        waved = now
        some(4, 'heart', [0.16, 0.98, -0.62], 0.4, { size: 0.1 })
      },
    },
    {
      label: words.cat.replace('{name}', about.cat.name), visible: free,
      corners: () => box8([puss.x - Math.sin(puss.turn) * 0.1, 0.16, puss.z - Math.cos(puss.turn) * 0.1], [0.36, 0.32, 0.36]),
      press: () => {
        puss.purr = now
        some(5, 'heart', [puss.x, 0.42, puss.z + 0.1], 0.26, { size: 0.085 })
      },
    },
  ]
  return { tick, spots }
}
