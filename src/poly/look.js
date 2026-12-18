// How the toy shelf is drawn: turns a Model (kit.js) into meshes, with one
// material for everything. Each corner carries its own colour, shine and glow,
// and the light that reaches it, which was worked out beforehand (lit.js).
import * as THREE from 'three'
import { day, fetchLight } from './lit.js'

// The drawings a scene put in its atlas, painted once.
export function paintAtlas(atlas, gl) {
  const c = document.createElement('canvas')
  c.width = c.height = atlas.size
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 16, 16) // (where everything without a drawing points)
  for (const { x, y, w, h, draw } of atlas.items) {
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    draw(g, w, h)
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.flipY = false
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = gl ? gl.capabilities.getMaxAnisotropy() : 8
  return t
}

// ------------------------------------------------------------------ the material

// The sun comes in through a window, so its light has the shape of one: two tall
// sashes, 2 x 3 panes each. Anywhere in the world, looked at along the sunbeams,
// is a place on that window; `uPane` says where its middle is.
const beams = (() => {
  const to = new THREE.Vector3(...day.sun.to)
  const side = new THREE.Vector3(0, 1, 0).cross(to).normalize()
  return { to, side, up: to.clone().cross(side) }
})()

// have the middle of the window's light fall there, `size` times as big
export function aimWindow(x, y, z, size = 1, soft = 0.1) {
  const p = new THREE.Vector3(x, y, z)
  shared.uPane.value.set(p.dot(beams.side), p.dot(beams.up), size, soft)
}

export const shared = {
  uSide: { value: beams.side },
  uUp: { value: beams.up },
  uPane: { value: new THREE.Vector4(0, 0, 1, 0.1) }, // its middle (across, up), how big, how soft its edges
  uTime: { value: 0 },
  uBreeze: { value: 0 }, // (the time too, but standing still for who wants no motion)
  uNight: { value: 0 }, // 0 by day, 1 in the evening: only the lamps, and the moon in the window
  uLeaves: { value: null }, // the tree outside it
}

// A branch across the top of the window, for its shadow: blurred, white on black.
function branch() {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  g.filter = 'blur(1.5px)'
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineCap = 'round'
  const twig = (pts, w, n, size) => {
    const p = (t) => [0, 1].map((k) => (1 - t) ** 2 * pts[0][k] + 2 * t * (1 - t) * pts[1][k] + t * t * pts[2][k])
    g.lineWidth = w
    g.beginPath()
    g.moveTo(...pts[0])
    g.quadraticCurveTo(...pts[1], ...pts[2])
    g.stroke()
    for (let i = 1; i <= n; i++) {
      const [x, y] = p(i / n), [a, b] = p(Math.max(0, i / n - 0.05))
      g.save()
      g.translate(x, y)
      g.rotate(Math.atan2(y - b, x - a) + (i === n ? 0 : i % 2 ? 0.9 : -0.9))
      g.beginPath()
      const l = size * (0.8 + ((i * 7) % 5) * 0.1)
      g.moveTo(0, 0)
      g.quadraticCurveTo(l * 0.42, -l * 0.55, l, 0)
      g.quadraticCurveTo(l * 0.42, l * 0.55, 0, 0)
      g.fill()
      g.restore()
    }
  }
  twig([[262, 40], [210, 50], [122, 108]], 5, 9, 40)
  twig([[262, 108], [226, 128], [178, 190]], 4, 6, 38)
  twig([[226, -6], [176, 14], [112, 34]], 4, 6, 36)
  const t = new THREE.CanvasTexture(c)
  t.generateMipmaps = false
  t.minFilter = THREE.LinearFilter
  return t
}

export const windowLight = /* glsl */ `
uniform vec3 uSide, uUp;
uniform vec4 uPane;
uniform float uBreeze;
uniform sampler2D uLeaves;
float bar(float x, float half_, float soft) { return smoothstep(half_ + soft, half_ - soft, abs(x)); }
float windowLight(vec3 p) {
  vec2 q = (vec2(dot(p, uSide), dot(p, uUp)) - uPane.xy) / uPane.z;
  float soft = uPane.w;
  // (the leaves move with the breeze, the ones further out on the branch more)
  vec2 t = q / vec2(-5.4, 4.7) + vec2(0.45, 0.5);
  float far = 1.0 - t.x;
  t += vec2(sin(uBreeze * 0.9 + t.y * 5.0) * 0.012, (sin(uBreeze * 0.7) * 0.035 + sin(uBreeze * 1.9 + t.x * 9.0) * 0.014)) * (0.35 + far);
  float leaves = texture2D(uLeaves, t).r;
  q.x = abs(q.x) - 1.72; // two of them
  float w = bar(q.x, 1.3, soft) * bar(q.y, 2.1, soft);
  w *= 1.0 - bar(q.x, 0.045, soft);
  w *= 1.0 - bar(abs(q.y) - 0.7, 0.045, soft);
  return w * (1.0 - 0.88 * leaves);
}`

// Little bulbs in a row (what is made with `group: 2`): how far along x they are
// switched on, and whether they chase one another, every third one off for a moment.
const bulbs = /* glsl */ `
uniform vec2 uBulbs;
uniform float uTime;
float bulb(float x) {
  float chase = 0.3 + 0.7 * smoothstep(0.31, 0.36, fract(x * 1.1783 - uTime * 0.9));
  float lately = (uBulbs.x - x) * 5.0;
  return x < uBulbs.x ? mix(1.0, chase, uBulbs.y) + 1.5 * exp(-lately * lately) : 0.0;
}`

export function litMaterial(map, most = [1, 1, 1]) {
  shared.uLeaves.value ??= branch()
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      map: { value: map },
      uMost: { value: new THREE.Vector3(...most) },
      uOn: { value: new THREE.Vector3(1, 1, 1) }, // how bright: the day, the lamps, the sun
      uBulbs: { value: new THREE.Vector2(99, 0) },
    },
    vertexShader: /* glsl */ `
      attribute vec4 tint;
      attribute vec3 glow, lit0, lit1, lit2;
      uniform vec3 uMost, uOn;
      uniform float uNight;
      ${bulbs}
      varying vec2 vUv;
      varying vec3 vTint, vLight, vSun, vGlow, vN, vP;
      varying float vShine;
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        vP = p.xyz;
        vN = mat3(modelMatrix) * normal;
        vUv = uv;
        vTint = tint.rgb * tint.rgb;
        vShine = tint.a;
        vLight = lit0 * lit0 * (uMost.x * uOn.x) * mix(vec3(1.0), vec3(0.2, 0.23, 0.42), uNight) + lit1 * lit1 * (uMost.y * uOn.y * (1.0 + 0.45 * uNight));
        vSun = lit2 * lit2 * (uMost.z * uOn.z) * mix(vec3(1.0), vec3(0.1, 0.15, 0.32), uNight);
        vec3 g = glow * glow * 6.0;
        float on = bulb(position.x);
        vGlow = vec3(g.x + (g.y + g.z * on) * (0.25 + 0.75 * uOn.y));
        if (g.z > 0.0) vTint *= 0.16 + 0.84 * min(1.0, on); // (one that is off is dull)
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      varying vec2 vUv;
      varying vec3 vTint, vLight, vSun, vGlow, vN, vP;
      varying float vShine;
      ${windowLight}
      // what shiny things see: a bright window, a softer one, a dim room
      vec3 around(vec3 r) {
        float a = smoothstep(0.62, 0.8, dot(r, vec3(-0.588, 0.49, 0.643)));
        float b = smoothstep(0.86, 0.96, dot(r, vec3(0.81, 0.25, 0.53)));
        return vec3(1.0, 0.97, 0.92) * (a * 1.5) + vec3(0.72, 0.8, 1.0) * (b * 0.5) + mix(vec3(0.1, 0.08, 0.1), vec3(0.42, 0.46, 0.62), smoothstep(-0.4, 0.8, r.y)) * 0.6;
      }
      void main() {
        vec3 c = vTint * texture2D(map, vUv).rgb;
        vec3 light = vLight + vSun * windowLight(vP);
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        float f = 1.0 - clamp(dot(n, v), 0.0, 1.0);
        f *= f * f * f * f;
        float seen = clamp(dot(light, vec3(0.5)), 0.0, 1.0);
        vec3 col = c * light + c * vGlow + around(reflect(-v, n)) * (seen * (vShine * vShine * (0.05 + 0.5 * f) + 0.03 * f));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // (a grain too fine to see, so soft shadows have no steps in them)
        gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
      }`,
  })
}

// ---------------------------------------------------------------------- meshes

const byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v)))

// `light` is what lit.js unpacked; the spots of this mesh start at `from` in it.
export function litGeometry(f, light, from) {
  const n = f.count
  const g = new THREE.BufferGeometry()
  const nor = new Int8Array(n * 4), tint = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), glow = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) {
    const a = i * 3, b = i * 4
    nor[b] = Math.round(f.nor[a] * 127), nor[b + 1] = Math.round(f.nor[a + 1] * 127), nor[b + 2] = Math.round(f.nor[a + 2] * 127)
    tint[b] = byte(Math.sqrt(f.alb[a])), tint[b + 1] = byte(Math.sqrt(f.alb[a + 1])), tint[b + 2] = byte(Math.sqrt(f.alb[a + 2])), tint[b + 3] = byte(f.gloss[i])
    glow[b] = byte(Math.sqrt(f.glow[a] / 6)), glow[b + 1] = byte(Math.sqrt(f.glow[a + 1] / 6)), glow[b + 2] = byte(Math.sqrt(f.glow[a + 2] / 6))
    uv[i * 2] = Math.round(f.uv[i * 2] * 65535), uv[i * 2 + 1] = Math.round(f.uv[i * 2 + 1] * 65535)
  }
  g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true))
  g.setAttribute('tint', new THREE.BufferAttribute(tint, 4, true))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true))
  g.setAttribute('glow', new THREE.BufferAttribute(glow, 4, true))
  for (let s = 0; s < 3; s++) {
    const out = new Uint8Array(n * 4)
    if (light) {
      const words = new Uint32Array(light.sets[s].buffer), to = new Uint32Array(out.buffer)
      for (let i = 0; i < n; i++) to[i] = words[from + f.lit[i]]
    } else out.fill(s ? 0 : 220)
    g.setAttribute('lit' + s, new THREE.BufferAttribute(out, 4, true))
  }
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? f.idx : Uint16Array.from(f.idx), 1))
  return g
}

// A whole model: what stands still in one mesh, and each moving part in its own.
// `url` is its light (public/lit/…).
export async function assemble(model, gl, url) {
  const light = url ? await fetchLight(url).catch((e) => console.warn(e.message)) : null
  const made = [{ geo: model.main }, ...model.parts].map((p) => ({ ...p, f: p.geo.finish() }))
  const spots = made.reduce((s, p) => s + p.f.spots, 0)
  const fits = light && light.count === spots
  if (light && !fits) console.warn(`${url} is for a model with ${light.count} spots of light, this one has ${spots}: run tools/bake.mjs again`)
  const material = litMaterial(paintAtlas(model.atlas, gl), fits ? light.most : [1, 1, 1])
  const group = new THREE.Group()
  const parts = {}
  let from = 0
  for (const p of made) {
    const mesh = new THREE.Mesh(litGeometry(p.f, fits ? light : null, from), p.ghost ? ghost(p.ghost) : material)
    if (p.ghost) mesh.renderOrder = 6
    from += p.f.spots
    const r = p.geo.rest
    mesh.applyMatrix4(new THREE.Matrix4().set(r[0], r[3], r[6], r[9], r[1], r[4], r[7], r[10], r[2], r[5], r[8], r[11], 0, 0, 0, 1))
    group.add(mesh)
    if (p.name) parts[p.name] = mesh
  }
  const glowing = halos(model.lights.filter((l) => l.halo), material.uniforms)
  if (glowing) group.add(glowing)
  const air = dustyAir(model.beams, material.uniforms.uOn)
  if (air) group.add(air)
  return { group, parts, air, material, on: material.uniforms.uOn.value, spots: model.spots, corners: made.reduce((s, p) => s + p.f.count, 0) }
}

// Beams of light: a few hollow pyramids inside one another, brightest at the lens.
function dustyAir(list, uOn) {
  if (!list.length) return null
  const at = [], far = [], hue = [], lamp = []
  const layers = 5
  for (const { from, to, color, power, which } of list) {
    const within = (pts, s) => {
      const mid = [0, 1, 2].map((k) => pts.reduce((sum, p) => sum + p[k] / 4, 0))
      return pts.map((p) => p.map((v, k) => mid[k] + (v - mid[k]) * s))
    }
    for (let j = 1; j <= layers; j++) {
      const [a, b] = [within(from, j / layers), within(to, j / layers)]
      for (let i = 0; i < 4; i++) {
        const q = (i + 1) % 4
        for (const [p, k] of [[a[i], 0], [b[i], 1], [b[q], 1], [a[i], 0], [b[q], 1], [a[q], 0]]) at.push(...p), far.push(k), lamp.push(which), hue.push(...color.map((v) => (v * power) / layers))
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('far', new THREE.Float32BufferAttribute(far, 1))
  g.setAttribute('lamp', new THREE.Float32BufferAttribute(lamp, 1))
  g.setAttribute('hue', new THREE.Float32BufferAttribute(hue, 3))
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uOn, uPower: { value: 1 }, uEach: { value: new Float32Array(8).fill(1) } },
    vertexShader: `
      attribute float far, lamp;
      uniform float uEach[8];
      attribute vec3 hue;
      uniform vec3 uOn;
      varying float k;
      varying vec3 vHue;
      void main() {
        k = far;
        vHue = hue * uOn.y * uEach[int(lamp + 0.5)];
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uPower;
      varying float k;
      varying vec3 vHue;
      void main() { gl_FragColor = vec4(vHue * uPower * (0.22 + 0.78 * pow(1.0 - k, 1.6)), 1.0); }`,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcColorFactor,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  return mesh
}

// Glass: only the shine on it, in its own colour, and more of it where you look
// along it (its edges). (A part with `ghost`: how strong it is. What glows on it,
// a gleam, say, shines that much more.)
function ghost(power) {
  return new THREE.ShaderMaterial({
    uniforms: { uPower: { value: power } },
    vertexShader: `
      attribute vec4 tint;
      attribute vec3 glow;
      varying vec3 c;
      varying float f;
      void main() {
        c = tint.rgb * tint.rgb * (1.0 + glow.x * glow.x * 6.0);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        float d = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz)));
        f = 0.35 + 3.0 * pow(1.0 - d, 3.0);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: 'uniform float uPower; varying vec3 c; varying float f; void main() { gl_FragColor = vec4(c * uPower * f, 1.0); }',
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcColorFactor,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
}

// The soft shine in the air around each bulb.
function halos(lights, { uOn, uBulbs, uTime }) {
  if (!lights.length) return null
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(Float32Array.from(lights.flatMap((l) => [...l.at, l.halo])), 4))
  const c = new THREE.Color()
  g.setAttribute('hue', new THREE.InstancedBufferAttribute(Float32Array.from(lights.flatMap((l) => (l.haloC ? c.set(l.haloC).toArray() : l.color))), 3))
  g.setAttribute('kind', new THREE.InstancedBufferAttribute(Float32Array.from(lights.map((l) => (l.group === 2 ? 1 : 0))), 1))
  g.instanceCount = lights.length
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uOn, uBulbs, uTime, uNight: shared.uNight },
    vertexShader: /* glsl */ `
      uniform float uNight;
      attribute vec4 spot;
      attribute vec3 hue;
      attribute float kind;
      uniform vec3 uOn;
      ${bulbs}
      varying vec2 q;
      varying vec3 vHue;
      void main() {
        q = position.xy;
        vHue = hue * uOn.y * (1.0 + 0.8 * uNight) * (kind > 0.5 ? bulb(spot.x) : 1.0);
        vec4 p = modelViewMatrix * vec4(spot.xyz, 1.0);
        float s = length(modelMatrix[0].xyz) * spot.w;
        p.xyz += normalize(-p.xyz) * s * 0.35;
        p.xy += position.xy * s;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 q;
      varying vec3 vHue;
      void main() {
        float d = max(0.0, 1.0 - dot(q, q));
        gl_FragColor = vec4(vHue * (d * d * d * 0.26 + pow(d, 14.0) * 0.2), 1.0);
      }`,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcColorFactor, // (brighter, never burnt out)
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  return mesh
}
