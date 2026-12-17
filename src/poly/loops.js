// Short silent clips that play over and over, like gifs, on things in the rooms:
// the picture on a trading card, the screen of an arcade cabinet. Each shows its
// still picture at first; the clip is only fetched once someone is in its room,
// and it stops when nothing has asked for it for a moment. With "reduce motion"
// on, the still picture stays. Only the browser uses this (built.open.loop).
import * as THREE from 'three'
import files from 'virtual:public-files'

const base = import.meta.env.BASE_URL
const still = matchMedia('(prefers-reduced-motion: reduce)')
const clips = new Map()

function clip(file) {
  if (clips.has(file)) return clips.get(file)
  const c = { file, video: null, seen: -1e9, map: null, users: [] }
  const poster = file.replace(/\.mp4$/, '.jpg')
  if (files.includes(poster)) new THREE.TextureLoader().load(base + poster, (t) => c.map || wear(c, t))
  clips.set(file, c)
  return c
}
function wear(c, map) {
  map.colorSpace = THREE.SRGBColorSpace
  c.map = map
  for (const m of c.users) (m.material.map = map), (m.material.needsUpdate = true), (m.visible = true)
}
function start(c) {
  const v = (c.video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' }))
  v.addEventListener('playing', () => wear(c, new THREE.VideoTexture(v)), { once: true })
  v.src = base + c.file
}
setInterval(() => {
  for (const c of clips.values()) if (c.video && !c.video.paused && performance.now() - c.seen > 700) c.video.pause()
}, 500)

// A flat piece w by h with the clip on it, in the middle of its own place, or
// null if there is no such clip. `room` is where it plays; call live() on every
// frame that it can be seen.
export function loop(file, w, h, room) {
  if (!file || !files.includes(file)) return null
  const c = clip(file)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: c.map, toneMapped: false }))
  mesh.visible = !!c.map
  c.users.push(mesh)
  const live = () => {
    if (still.matches || document.body.dataset.paused || document.body.dataset.open !== room) return
    c.seen = performance.now()
    if (!c.video) start(c)
    if (c.video.paused) c.video.play().catch(() => {})
  }
  return { mesh, live }
}
