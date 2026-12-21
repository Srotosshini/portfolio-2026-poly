// Specks of light in the air of a room, drifting: dust in the projector's beam,
// glitter round the glass cases, little neon twinkles in the arcade. All of
// their moving is worked out on the graphics card, so they cost next to nothing.
import * as THREE from 'three'

const STYLES = {
  // slow, warm dust, drifting up through the light
  dust: { n: 70, size: 0.055, colors: ['#ffe2a8', '#fff3d6'], rise: 0.025, sway: 0.05, twinkle: 0.4, glow: 0.75 },
  // gold glitter that winks on and off
  glitter: { n: 55, size: 0.085, colors: ['#ffd766', '#fff1b8', '#ffe9a0'], rise: 0.012, sway: 0.03, twinkle: 1, glow: 1, star: 1 },
  // neon specks in three colours, bobbing
  neon: { n: 85, size: 0.09, colors: ['#ff7fd0', '#7fe8ff', '#ffe066', '#b69bff'], rise: 0.02, sway: 0.06, twinkle: 0.85, glow: 1 },
  // the last of the evening light in her room: soft, and few
  cozy: { n: 40, size: 0.05, colors: ['#ffe6c4', '#ffd2e4', '#fff8e8'], rise: 0.018, sway: 0.05, twinkle: 0.5, glow: 0.65 },
}

// where: { w, h, d } (the inside of the room: x across its middle, y up from the
// floor, z back from the front), and optionally `in` [x0, x1, y0, y1, z0, z1] to
// keep them to one part of it (a beam of light, say)
export function motes(built, where, style = 'dust', extra = {}) {
  const s = { ...STYLES[style], ...extra }
  const [x0, x1, y0, y1, z0, z1] = where.in ?? [-where.w / 2, where.w / 2, 0.05, where.h, -where.d, -0.05]
  const pos = new Float32Array(s.n * 3), col = new Float32Array(s.n * 3), seed = new Float32Array(s.n * 2)
  const c = new THREE.Color()
  for (let i = 0; i < s.n; i++) {
    pos.set([x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0), z0 + Math.random() * (z1 - z0)], i * 3)
    c.set(s.colors[i % s.colors.length])
    col.set([c.r, c.g, c.b], i * 3)
    seed.set([Math.random() * 100, 0.6 + Math.random() * 0.8], i * 2)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 2))
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: s.size },
      uView: built.viewH ?? { value: innerHeight },
      uNight: built.night ?? { value: 0 },
      uBox: { value: new THREE.Vector4(y0, y1 - y0, s.rise, s.sway) },
      uTwinkle: { value: s.twinkle },
      uGlow: { value: s.glow },
      uStar: { value: s.star ?? 0 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute vec2 seed;
      uniform float uTime, uSize, uView, uTwinkle;
      uniform vec4 uBox;
      varying vec3 vColor;
      varying float vLight;
      void main() {
        float t = uTime * seed.y;
        vec3 p = position;
        // up through the room, and round again from the floor
        p.y = uBox.x + mod(p.y - uBox.x + t * uBox.z, uBox.y);
        p.x += sin(t * 0.7 + seed.x) * uBox.w;
        p.z += cos(t * 0.5 + seed.x * 1.3) * uBox.w * 0.6;
        // (faded in at the bottom and out at the top, so they never pop)
        float edge = smoothstep(0.0, 0.12, (p.y - uBox.x) / uBox.y) * (1.0 - smoothstep(0.82, 1.0, (p.y - uBox.x) / uBox.y));
        float wink = mix(1.0, 0.5 + 0.5 * sin(uTime * (1.5 + seed.y * 2.5) + seed.x * 7.0), uTwinkle);
        vLight = edge * wink;
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * seed.y * projectionMatrix[1][1] * uView * 0.5 / max(0.1, -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGlow, uStar, uNight;
      varying vec3 vColor;
      varying float vLight;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = length(q);
        // a soft dot, and for glitter a little four-pointed star round it
        float a = exp(-r * r * 7.0) * 1.3;
        a += uStar * 0.7 * exp(-abs(q.x) * 14.0) * exp(-abs(q.y) * 3.0);
        a += uStar * 0.7 * exp(-abs(q.y) * 14.0) * exp(-abs(q.x) * 3.0);
        a *= vLight * uGlow * (0.75 + 0.45 * uNight);
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor * a, a);
      }`,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.renderOrder = 5
  built.group.add(points)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (time) => {
    if (!still) mat.uniforms.uTime.value = time
  }
}
