// What the rooms use to make a thing feel alive when it is pressed: a springy
// hop, little things that float off, and a light for what is made on the page
// (and so has none worked out beforehand).
import * as THREE from 'three'
import { heart } from './kit.js'
import { shared } from './look.js'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// A part that can be poked. It stays where it was made, and moves about that:
//   hop(v)          up at that speed, down again with a bounce
//   push(x, y, z)   a shove that tips it; it swings back upright
//   spin(turns, s)  right round, about `axis`
//   lean(z)         held tipped over that far, till told otherwise
// `pivot` is what it tips about, in its own terms (its foot, if not told).
export function toy(mesh, { pivot = [0, 0, 0], stiff = 130, damp = 6, gravity = 9, give = 1, axis = [0, 1, 0] } = {}) {
  const p0 = mesh.position.clone(), q0 = mesh.quaternion.clone(), s0 = mesh.scale.clone()
  const tip = new THREE.Vector3(), v = new THREE.Vector3(), want = new THREE.Vector3()
  const at = new THREE.Vector3(...pivot), off = new THREE.Vector3(), q = new THREE.Quaternion(), round = new THREE.Quaternion(), e = new THREE.Euler()
  const ax = new THREE.Vector3(...axis)
  let y = 0, vy = 0, air = false, sq = 0, vs = 0, turn = null, moved = false
  const self = {
    mesh,
    get up() { return y },
    hop(speed = 1.5) {
      vy = speed
      air = true
      vs += 2.2 * give
    },
    push(x = 0, yy = 0, z = 0) {
      v.x += x
      v.y += yy
      v.z += z
    },
    squash(k = 3) {
      vs -= k * give
    },
    lean(z) {
      want.z = z
    },
    spin(turns = 1, seconds = 0.8) {
      turn ??= { t: 0, turns, seconds }
    },
    tick(dt) {
      const quiet = !air && !turn && v.lengthSq() < 1e-6 && tip.distanceToSquared(want) < 1e-8 && Math.abs(vs) < 1e-3 && Math.abs(sq) < 1e-4
      if (quiet && !moved) return
      // (small steps, so a slow frame can't throw it)
      for (let left = Math.min(dt, 0.1); left > 0; left -= 0.012) {
        const d = Math.min(left, 0.012)
        for (const k of ['x', 'y', 'z']) {
          v[k] += ((want[k] - tip[k]) * stiff - v[k] * damp) * d
          tip[k] += v[k] * d
        }
        if (air) {
          vy -= gravity * d
          y += vy * d
          if (y <= 0) {
            y = 0
            vs += vy * 1.3 * give
            if (vy < -0.5) vy *= -0.38
            else (air = false), (vy = 0)
          }
        }
        vs += (-sq * 420 - vs * 13) * d
        sq += vs * d
      }
      if (turn) {
        turn.t += dt / turn.seconds
        const k = Math.min(1, turn.t)
        round.setFromAxisAngle(ax, turn.turns * Math.PI * 2 * (1 - (1 - k) ** 3))
        if (k >= 1) (turn = null), round.identity()
      }
      const s = Math.max(-0.4, Math.min(0.4, sq))
      q.setFromEuler(e.set(tip.x, tip.y, tip.z)).multiply(round)
      mesh.quaternion.copy(q0).multiply(q)
      mesh.scale.copy(s0).multiply(off.set(1 - s * 0.5, 1 + s, 1 - s * 0.5))
      // (so that the pivot stays put)
      off.copy(at).sub(at.clone().applyQuaternion(q)).multiply(s0).applyQuaternion(q0)
      mesh.position.copy(p0).add(off)
      mesh.position.y += y
      moved = !quiet
    },
  }
  return self
}

// ---- little pictures that float up, or flutter down, and fade
const art = (w, h, draw) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const drawings = {
  heart: () => art(64, 64, (g) => {
    g.fillStyle = '#ff6f96'
    g.beginPath()
    heart(52).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](32 + x, 32 - y))
    g.fill()
  }),
  leaf: () => art(64, 64, (g) => {
    g.fillStyle = '#62b276'
    g.beginPath()
    g.moveTo(32, 4)
    g.bezierCurveTo(62, 18, 54, 46, 32, 60)
    g.bezierCurveTo(10, 46, 2, 18, 32, 4)
    g.fill()
    g.fillStyle = '#4f9e64'
    g.beginPath()
    g.moveTo(32, 4)
    g.bezierCurveTo(62, 18, 54, 46, 32, 60)
    g.fill()
  }),
  zzz: () => art(64, 64, (g) => {
    g.fillStyle = '#e4e8ff'
    g.font = '700 54px "Shelf Hand", sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('z', 32, 34)
  }),
  star: () => art(64, 64, (g) => {
    g.fillStyle = '#ffd766'
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5, r = i % 2 ? 13 : 29
      g.lineTo(32 + Math.sin(a) * r, 33 - Math.cos(a) * r)
    }
    g.fill()
  }),
}
const maps = {}
export function floaters(group) {
  const pool = []
  return {
    // `n` of them, from about there: how big, how fast up, how far apart
    send(kind, at, n = 4, { size = 0.2, up = 0.55, wide = 0.4, fall = 0, life = 1.3, every = 0.09 } = {}) {
      for (let i = 0; i < n; i++) {
        let s = pool.find((x) => x.age > x.life)
        if (!s) {
          s = { sp: new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false })), p: new THREE.Vector3(), v: new THREE.Vector3() }
          pool.push(s)
          group.add(s.sp)
        }
        s.sp.material.map = maps[kind] ??= drawings[kind]()
        s.p.set(at[0] + (Math.random() - 0.5) * wide, at[1] + (Math.random() - 0.5) * wide * 0.4, at[2] + (Math.random() - 0.5) * wide * 0.3)
        s.v.set((Math.random() - 0.5) * wide, up * (0.75 + Math.random() * 0.5), 0)
        Object.assign(s, { age: -i * every, life: life * (0.8 + Math.random() * 0.4), size: size * (0.7 + Math.random() * 0.6), fall, sway: Math.random() * 7 })
      }
    },
    tick(dt) {
      for (const s of pool) {
        if (s.age > s.life) {
          s.sp.visible = false
          continue
        }
        s.age += dt
        s.sp.visible = s.age > 0 && s.age <= s.life
        if (!s.sp.visible) continue
        s.v.y -= s.fall * dt
        if (s.fall) s.v.y = Math.max(s.v.y, -s.fall * 0.8) // (it flutters, it doesn't drop)
        s.p.addScaledVector(s.v, dt)
        const k = s.age / s.life
        s.sp.position.copy(s.p)
        s.sp.position.x += Math.sin(s.age * 4 + s.sway) * s.size * (s.fall ? 0.9 : 0.35)
        s.sp.scale.setScalar(s.size * Math.min(1, k * 7))
        s.sp.material.rotation = Math.sin(s.age * 3.4 + s.sway) * (s.fall ? 1.1 : 0.25)
        s.sp.material.opacity = Math.min(1, (1 - k) * 3)
      }
    },
  }
}

// A light for things made on the page: the same sun and sky, worked out as it goes.
export function plainLit({ map = null, color = '#ffffff' } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: shared.uNight, uMap: { value: map }, uHas: { value: map ? 1 : 0 }, uColor: { value: new THREE.Color(color) }, uKey: { value: new THREE.Vector3(-0.47, 0.5, 0.72).normalize() } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uKey;
      uniform sampler2D uMap;
      uniform float uHas, uNight;
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vec3 c = uColor * mix(vec3(1.0), texture2D(uMap, vUv).rgb, uHas);
        vec3 n = normalize(vN);
        float w = clamp((dot(n, uKey) + 0.45) / 1.45, 0.0, 1.0);
        vec3 light = mix(vec3(0.42, 0.34, 0.33), vec3(0.8, 0.8, 0.86), n.y * 0.5 + 0.5) * 0.8 + vec3(0.62, 0.54, 0.42) * w;
        gl_FragColor = vec4(c * light * mix(vec3(1.0), vec3(0.42, 0.4, 0.55), uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// the eight corners of a box round `at`, for a spot
export const around8 = ([x, y, z], [w, h, d]) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => [x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2])))
