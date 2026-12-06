// Snow in the air: flat little stars that fall, sway and turn. The graphics card
// moves them, so they cost next to nothing.
import * as THREE from 'three'
import { mulberry, star } from './kit.js'
import { shared } from './look.js'

// Fills a box `w` wide and `d` deep, standing on y = 0 with its front at z = 0.
// Hands back how hard it snows: { value: 0 to 1 }.
export function snowfall(group, { w, h, d, count = 150, seed = 5, c = '#f3f6ff' }) {
  const rand = mulberry(seed)
  const g = new THREE.InstancedBufferGeometry()
  const flake = star(6, 1, 0.4, 0)
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...flake.flatMap(([x, y]) => [x, y, 0])], 3))
  g.setIndex(flake.flatMap((_, i) => [0, i + 1, ((i + 1) % flake.length) + 1]))
  const from = [], how = []
  for (let i = 0; i < count; i++) {
    const size = [0.007, 0.011, 0.018][i % 6 < 3 ? 0 : i % 6 < 5 ? 1 : 2]
    from.push((rand() - 0.5) * (w - 0.08), rand() * h, -0.04 - rand() * (d - 0.1), i / count)
    how.push(size, 0.12 + rand() * 0.14 + size * 4, rand() * 6.28, (rand() - 0.5) * 2)
  }
  g.setAttribute('from', new THREE.InstancedBufferAttribute(new Float32Array(from), 4))
  g.setAttribute('how', new THREE.InstancedBufferAttribute(new Float32Array(how), 4)) // size, speed, where it is in its sway, spin
  g.instanceCount = count
  const snow = { value: 1 }
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uSnow: snow, uHigh: { value: h }, uColor: { value: new THREE.Color(c) } },
    vertexShader: /* glsl */ `
      attribute vec4 from, how;
      uniform float uTime, uSnow, uHigh;
      varying float vFade;
      void main() {
        float y = mod(from.y - uTime * how.y, uHigh);
        // (it thins out flake by flake, and none of them pops in or out)
        float s = how.x * smoothstep(0.0, 0.12, uSnow * 1.12 - from.w) * smoothstep(0.0, 0.05, uHigh - y) * smoothstep(0.0, 0.04, y);
        float a = how.z + uTime * how.w;
        vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * s;
        vec3 p = vec3(from.x + sin(uTime * 0.7 + how.z) * 0.06, y, from.z);
        vFade = 0.75 + 0.25 * sin(how.z * 9.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p + vec3(q, 0.0), 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vFade;
      void main() {
        gl_FragColor = vec4(uColor * vFade, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
    toneMapped: false,
  }))
  mesh.frustumCulled = false
  group.add(mesh)
  return snow
}
