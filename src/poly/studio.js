// One low-poly thing by itself, to look at while modelling it: poly.html?only=girl
//
// Its light is not worked out beforehand (tools/bake.mjs), so every picture is
// the average of many: each has its lights moved a little, which makes shadows
// soft and corners dark. yaw, pitch, dist, x, y, z and fov move the camera.
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Model, Atlas } from './kit.js'
import { paintAtlas } from './look.js'

const q = new URLSearchParams(location.search)
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d)
const BACKDROP = q.has('bg') ? '#' + q.get('bg') : '#a9b7f3'

document.body.classList.add('is-bare')
const canvas = document.getElementById('scene')
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = num('exposure', 1.15)
const scene = new THREE.Scene()
scene.background = new THREE.Color(BACKDROP)
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = num('env', 0.2)

// ---- the thing: from props.js, or from a scene (?only=violin&from=about)
const only = q.get('only')
const shelfOf = q.has('from') ? await import(`./scenes/${q.get('from')}.js`) : await import('./props.js')
const model = new Model({ seed: 11, atlas: new Atlas(1024) })
shelfOf[only](model)
const material = new THREE.MeshPhysicalMaterial({ map: paintAtlas(model.atlas, renderer), vertexColors: true, roughness: 1 })
material.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float shine;\nattribute vec3 glow;\nvarying float vShine;\nvarying vec3 vGlow;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShine = shine;\nvGlow = glow;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vShine;\nvarying vec3 vGlow;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(1.0, 0.12, vShine);')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * dot(vGlow, vec3(1.0));')
}
let corners = 0
for (const { geo } of [{ geo: model.main }, ...model.parts]) {
  const f = geo.finish()
  corners += f.count
  const g = new THREE.BufferGeometry()
  for (const [k, data, size] of [['position', f.pos, 3], ['normal', f.nor, 3], ['color', f.alb, 3], ['uv', f.uv, 2], ['shine', f.gloss, 1], ['glow', f.glow, 3]]) g.setAttribute(k, new THREE.BufferAttribute(data, size))
  g.setIndex(new THREE.BufferAttribute(f.idx, 1))
  const mesh = new THREE.Mesh(g, material)
  const r = geo.rest
  mesh.applyMatrix4(new THREE.Matrix4().set(r[0], r[3], r[6], r[9], r[1], r[4], r[7], r[10], r[2], r[5], r[8], r[11], 0, 0, 0, 1))
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
}

// ---- the lights: a sky in front of it, and a sun
scene.add(new THREE.HemisphereLight('#e9edff', '#d8b49c', 0.8))
const reach = num('reach', 1.3)
const middle = new THREE.Vector3(0, reach * 0.4, 0)
function parallel(color, power) {
  const l = new THREE.DirectionalLight(color, power)
  l.castShadow = true
  l.shadow.mapSize.set(2048, 2048)
  l.shadow.normalBias = 0.006
  l.shadow.bias = -0.0002
  Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 14 })
  l.target.position.copy(middle)
  scene.add(l, l.target)
  return l
}
const sky = parallel('#e9edff', 1.5)
const sun = parallel('#fff0dc', 1.7)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: BACKDROP, roughness: 1 }))
ground.receiveShadow = true
scene.add(ground)
scene.fog = new THREE.Fog(BACKDROP, 14, 26) // (so the table has no edge)

// ---- the camera
const camera = new THREE.PerspectiveCamera(num('fov', 24), 1, 0.1, 60)
const look = new THREE.Vector3(num('x', 0), num('y', 0.5), num('z', 0))
const orbit = { yaw: num('yaw', 18), pitch: num('pitch', 8), dist: num('dist', 3.4) }
function aim(yaw, pitch) {
  const [a, b] = [(yaw * Math.PI) / 180, (pitch * Math.PI) / 180]
  camera.position.set(look.x + Math.sin(a) * Math.cos(b) * orbit.dist, look.y + Math.sin(b) * orbit.dist, look.z + Math.cos(a) * Math.cos(b) * orbit.dist)
  camera.lookAt(look)
}

// ---- averaging
const one = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
const mean = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, depthBuffer: false }))
const blend = new FullScreenQuad(
  new THREE.ShaderMaterial({
    uniforms: { map: { value: one.texture }, before: { value: null }, k: { value: 1 } },
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D map, before; uniform float k; varying vec2 u; void main() { gl_FragColor = vec4(mix(texture2D(before, u).rgb, min(texture2D(map, u).rgb, vec3(30.0)), k), 1.0); }',
    blending: THREE.NoBlending,
    depthTest: false,
    depthWrite: false,
  }),
)
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }))
const result = new TexturePass(mean[0].texture)
composer.addPass(result)
composer.addPass(new OutputPass())

// evenly spread numbers: the i-th point of a sequence that never clumps
const halton = (i, b) => {
  let [f, r] = [1, 0]
  for (i++; i > 0; i = Math.floor(i / b)) (f /= b), (r += f * (i % b))
  return r
}
const disc = (u, v) => [Math.sqrt(u) * Math.cos(v * Math.PI * 2), Math.sqrt(u) * Math.sin(v * Math.PI * 2)]
const N = num('n', 160)
const from = new THREE.Vector3()
function sample(i, yaw, pitch) {
  // the sky: from anywhere in front and above
  const [sx, sy] = disc(halton(i, 2), halton(i, 3))
  from.set(sx, 0, 0).addScaledVector(new THREE.Vector3(0, 0.82, -0.57), sy).addScaledVector(new THREE.Vector3(0, 0.57, 0.82), Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy)))
  sky.position.copy(middle).addScaledVector(from, 7)
  // the sun, as wide as a window
  const [wx, wy] = disc(halton(i, 5), halton(i, 7))
  sun.position.set(-2 + wx, 3.4 + wy, 3).setLength(7).add(middle)
  aim(yaw, pitch)
  const [w, h] = [one.width, one.height]
  camera.setViewOffset(w, h, halton(i, 2) - 0.5, halton(i, 3) - 0.5, w, h)
  renderer.toneMapping = THREE.NoToneMapping
  renderer.setRenderTarget(one)
  renderer.render(scene, camera)
  renderer.toneMapping = THREE.NeutralToneMapping
  mean.reverse()
  blend.material.uniforms.k.value = 1 / (i + 1)
  blend.material.uniforms.before.value = mean[1].texture
  renderer.setRenderTarget(mean[0])
  blend.render(renderer)
  renderer.setRenderTarget(null)
  result.map = mean[0].texture
}

let done = 0
function resize() {
  const [w, h] = [innerWidth, innerHeight]
  renderer.setPixelRatio(devicePixelRatio)
  renderer.setSize(w, h, false)
  one.setSize(w * devicePixelRatio, h * devicePixelRatio)
  for (const t of mean) t.setSize(w * devicePixelRatio, h * devicePixelRatio)
  composer.setPixelRatio(devicePixelRatio)
  composer.setSize(w, h)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  done = 0
}
addEventListener('resize', resize)
resize()

renderer.setAnimationLoop(() => {
  if (done >= N) return
  for (let k = 0; k < 8 && done < N; k++) sample(done++, orbit.yaw, orbit.pitch)
  composer.render()
  if (done >= N) window.__poly = { corners }
})
