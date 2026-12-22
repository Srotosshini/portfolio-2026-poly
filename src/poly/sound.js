// Little sounds, made on the spot (no files to fetch): a tick when the pointer
// finds something, a pop when it is pressed, a whoosh into a box and out, paper
// for the card, bells for the evening. Quiet till the first press or key (the
// browser's rule), and the speaker button turns them off for good.
let ctx = null, out = null, room = null, hiss = null
let muted = globalThis.localStorage?.getItem('poly-sound') === 'off' // (there is none when the light is baked, in node)
const VOLUME = 0.28

function wake() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  const squash = ctx.createDynamicsCompressor()
  squash.threshold.value = -16
  squash.ratio.value = 4
  out = ctx.createGain()
  out.gain.value = muted ? 0 : VOLUME
  out.connect(squash).connect(ctx.destination)
  // (a small room round everything: a short tail of fading noise)
  const n = Math.floor(ctx.sampleRate * 1.1), tail = ctx.createBuffer(2, n, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = tail.getChannelData(c)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3
  }
  const verb = ctx.createConvolver()
  verb.buffer = tail
  room = ctx.createGain()
  room.gain.value = 0.22
  room.connect(verb).connect(out)
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const h = hiss.getChannelData(0)
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1
}
for (const ev of ['pointerdown', 'keydown']) globalThis.addEventListener?.(ev, wake, { capture: true, passive: true })

const live = () => ctx && !muted && ctx.state === 'running'
const vary = (k = 0.06) => 1 + (Math.random() * 2 - 1) * k

// one note: a wave from one pitch to another, rising fast and dying away
function tone({ type = 'sine', from, to = from, dur = 0.15, gain = 0.1, at = 0, wet = 0.4, attack = 0.004 }) {
  const t = ctx.currentTime + at
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(out)
  if (wet) {
    const w = ctx.createGain()
    w.gain.value = wet
    g.connect(w).connect(room)
  }
  o.start(t)
  o.stop(t + dur + 0.05)
}
// a puff of noise through a filter that can sweep
function noise({ filter = 'bandpass', from = 1000, to = from, q = 1, dur = 0.2, gain = 0.1, at = 0, wet = 0.3, attack = 0.005, peak = 0 }) {
  const t = ctx.currentTime + at
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = hiss
  s.loop = true
  f.type = filter
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  if (to !== from) f.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + (peak ? dur * peak : attack))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(out)
  if (wet) {
    const w = ctx.createGain()
    w.gain.value = wet
    g.connect(w).connect(room)
  }
  s.start(t, Math.random() * 0.5)
  s.stop(t + dur + 0.05)
}
// a little bell: a note and the odd overtones a struck bar has
function bell(f, { at = 0, gain = 0.08, dur = 1.1 } = {}) {
  tone({ from: f, dur, gain, at, wet: 0.7 })
  tone({ from: f * 2.76, dur: dur * 0.45, gain: gain * 0.28, at, wet: 0.7 })
  tone({ from: f * 5.4, dur: dur * 0.2, gain: gain * 0.12, at, wet: 0.7 })
}
// (the notes the bells are tuned to: a major pentatonic, so any of them go together)
const SCALE = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093]
export const note = (i) => SCALE[((i % SCALE.length) + SCALE.length) % SCALE.length]

let lastTick = 0
export const sfx = {
  // the pointer has found something to press
  tick() {
    if (!live() || ctx.currentTime - lastTick < 0.06) return
    lastTick = ctx.currentTime
    tone({ from: 1750 * vary(), to: 1500, dur: 0.045, gain: 0.03, wet: 0.2 })
  },
  // something in a box is pressed: a round little pop, never quite the same
  pop() {
    if (!live()) return
    const k = vary(0.14)
    tone({ from: 560 * k, to: 190 * k, dur: 0.13, gain: 0.22, wet: 0.25 })
    tone({ type: 'triangle', from: 1120 * k, to: 640 * k, dur: 0.05, gain: 0.05, wet: 0 })
    noise({ filter: 'highpass', from: 3500, dur: 0.018, gain: 0.04, wet: 0 })
  },
  // a sticker button
  tap() {
    if (!live()) return
    const k = vary(0.04)
    tone({ type: 'triangle', from: 760 * k, to: 540 * k, dur: 0.07, gain: 0.12, wet: 0.15 })
    tone({ from: 1520 * k, dur: 0.04, gain: 0.03, wet: 0 })
  },
  // into a box (1), or back out to the shelf (-1)
  whoosh(dir = 1) {
    if (!live()) return
    const [a, b] = dir > 0 ? [320, 2600] : [2400, 300]
    noise({ from: a, to: b, q: 1.4, dur: 0.5, gain: 0.08, peak: 0.45, wet: 0.3 })
    tone({ from: dir > 0 ? 220 : 440, to: dir > 0 ? 470 : 200, dur: 0.42, gain: 0.04, attack: 0.12, wet: 0.5 })
  },
  // the paper card slides in (1) or out (-1)
  paper(dir = 1) {
    if (!live()) return
    for (let i = 0; i < 4; i++) noise({ from: 2400 + Math.random() * 3000, q: 0.8, dur: 0.05 + Math.random() * 0.05, gain: 0.05 + Math.random() * 0.04, at: i * 0.045 + Math.random() * 0.02, wet: 0.15 })
    noise({ from: dir > 0 ? 900 : 3000, to: dir > 0 ? 3000 : 900, q: 0.6, dur: 0.28, gain: 0.05, peak: 0.5, wet: 0.2 })
  },
  // the lamp goes on (evening) or the sun comes back
  chime(evening) {
    if (!live()) return
    const notes = evening ? [8, 6, 4, 2] : [2, 4, 6, 8]
    notes.forEach((n, i) => bell(note(n), { at: i * 0.09, gain: 0.06, dur: 1.3 }))
  },
  // one bell of the scale (the lights coming on, box by box)
  bell(i, o) {
    if (live()) bell(note(i), o)
  },
  // a press on nothing: the paper stars
  twinkle() {
    if (!live()) return
    for (let i = 0; i < 3; i++) bell(note(6 + Math.floor(Math.random() * 5)), { at: i * 0.05, gain: 0.025, dur: 0.5 })
  },
  // something heavy lands
  thud(k = 1) {
    if (!live()) return
    tone({ from: 150, to: 48, dur: 0.28, gain: 0.4 * k, wet: 0.2 })
    noise({ filter: 'lowpass', from: 700, to: 200, dur: 0.16, gain: 0.16 * k, wet: 0.2 })
  },
  // the box shakes, building up to the burst
  rumble(dur = 0.85) {
    if (!live()) return
    noise({ filter: 'lowpass', from: 140, to: 420, q: 3, dur, gain: 0.2, peak: 0.95, wet: 0.2 })
    tone({ type: 'triangle', from: 70, to: 140, dur, gain: 0.08, attack: dur * 0.9, wet: 0 })
    for (let i = 0; i < 8; i++) noise({ filter: 'bandpass', from: 380 + i * 30, q: 2, dur: 0.05, gain: 0.03 + i * 0.012, at: i * dur * 0.11, wet: 0 })
  },
  // and bursts open: a boom, a rush of air, and a run of bells going up
  burst() {
    if (!live()) return
    tone({ from: 120, to: 40, dur: 0.5, gain: 0.45, wet: 0.3 })
    noise({ filter: 'highpass', from: 600, to: 5000, dur: 0.7, gain: 0.16, wet: 0.5 })
    for (let i = 0; i < 7; i++) bell(note(3 + i), { at: 0.08 + i * 0.07, gain: 0.05, dur: 1.4 })
  },
  // tape being pulled off
  rip() {
    if (!live()) return
    for (let i = 0; i < 6; i++) noise({ from: 1800 + Math.random() * 2000, q: 2, dur: 0.03, gain: 0.07, at: i * 0.028, wet: 0 })
  },
  // a click, like a shutter or a switch
  click() {
    if (!live()) return
    noise({ filter: 'highpass', from: 2500, dur: 0.025, gain: 0.12, wet: 0.1 })
    tone({ type: 'square', from: 2200, to: 900, dur: 0.02, gain: 0.03, wet: 0, at: 0.05 })
    noise({ filter: 'highpass', from: 3000, dur: 0.03, gain: 0.1, wet: 0.1, at: 0.06 })
  },
  // a coin into a slot
  coin() {
    if (!live()) return
    tone({ type: 'square', from: 988, dur: 0.07, gain: 0.05, wet: 0.2 })
    tone({ type: 'square', from: 1319, dur: 0.3, gain: 0.05, at: 0.07, wet: 0.3 })
  },
  // a cat, pleased
  mew() {
    if (!live()) return
    const k = vary(0.1)
    tone({ type: 'sawtooth', from: 520 * k, to: 820 * k, dur: 0.16, gain: 0.025, attack: 0.04, wet: 0.2 })
    tone({ type: 'sawtooth', from: 820 * k, to: 480 * k, dur: 0.32, gain: 0.025, at: 0.15, wet: 0.3 })
    tone({ from: 1040 * k, to: 1500 * k, dur: 0.18, gain: 0.03, attack: 0.04, wet: 0.2 })
    tone({ from: 1500 * k, to: 900 * k, dur: 0.3, gain: 0.03, at: 0.15, wet: 0.3 })
  },
  // a little fanfare (something won)
  win() {
    if (!live()) return
    ;[0, 2, 4, 7].forEach((n, i) => tone({ type: 'square', from: note(n + 3), dur: i === 3 ? 0.4 : 0.1, gain: 0.04, at: i * 0.1, wet: 0.3 }))
  },
  // a spring, boing
  boing() {
    if (!live()) return
    const k = vary(0.1)
    tone({ type: 'triangle', from: 180 * k, to: 520 * k, dur: 0.25, gain: 0.12, wet: 0.2 })
  },
}

// a few more, for particular things in the rooms
Object.assign(sfx, {
  // a neon tube flickering
  buzz() {
    if (!live()) return
    tone({ type: 'sawtooth', from: 120, dur: 0.35, gain: 0.03, attack: 0.01, wet: 0.1 })
    for (let i = 0; i < 3; i++) noise({ filter: 'bandpass', from: 240, q: 6, dur: 0.05, gain: 0.05, at: i * 0.09 + Math.random() * 0.04, wet: 0 })
  },
  // the projector starting up
  whirr() {
    if (!live()) return
    noise({ filter: 'bandpass', from: 180, to: 700, q: 4, dur: 1.2, gain: 0.08, peak: 0.4, wet: 0.2 })
    for (let i = 0; i < 14; i++) noise({ filter: 'highpass', from: 2000, dur: 0.015, gain: 0.03, at: 0.1 + i * 0.075, wet: 0 })
  },
  // something rolling along
  roll() {
    if (!live()) return
    noise({ filter: 'lowpass', from: 300, to: 160, q: 2, dur: 0.7, gain: 0.12, peak: 0.3, wet: 0.2 })
    for (let i = 0; i < 6; i++) tone({ from: 90 + i * 4, dur: 0.06, gain: 0.04, at: i * 0.1, wet: 0 })
  },
  // a mantel clock: four soft notes, down and up again
  clock() {
    if (!live()) return
    ;[4, 2, 3, 0].forEach((n, i) => bell(note(n), { at: i * 0.34, gain: 0.06, dur: 1.5 }))
  },
  // a bell rung by hand: two notes, the second a little after
  ring() {
    if (!live()) return
    const n = 5 + Math.floor(Math.random() * 3)
    bell(note(n), { gain: 0.09, dur: 1.6 })
    bell(note(n + 2), { at: 0.12, gain: 0.06, dur: 1.5 })
  },
  // four notes on the violin: a saw wave, bowed in, with a little vibrato
  violin() {
    if (!live()) return
    const tune = [[0, 0.32], [2, 0.32], [4, 0.32], [7, 0.8]], start = Math.floor(Math.random() * 3)
    let at = 0
    for (const [n, dur] of tune) {
      const t = ctx.currentTime + at, f = note(n + start) / 2
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain()
      o.type = 'sawtooth'
      o.frequency.value = f
      lfo.frequency.value = 5.5
      depth.gain.setValueAtTime(0, t)
      depth.gain.linearRampToValueAtTime(f * 0.012, t + dur * 0.6)
      lfo.connect(depth).connect(o.frequency)
      lp.type = 'lowpass'
      lp.frequency.value = 2600
      lp.Q.value = 2
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.05, t + 0.07)
      g.gain.setValueAtTime(0.05, t + dur - 0.05)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15)
      o.connect(lp).connect(g).connect(out)
      const w = ctx.createGain()
      w.gain.value = 0.6
      g.connect(w).connect(room)
      for (const x of [o, lfo]) x.start(t), x.stop(t + dur + 0.2)
      at += dur
    }
  },
  // a rubber duck, or something squeezy
  squeak() {
    if (!live()) return
    const k = vary(0.1)
    tone({ type: 'triangle', from: 900 * k, to: 1500 * k, dur: 0.09, gain: 0.08, wet: 0.1 })
    tone({ type: 'triangle', from: 1500 * k, to: 1100 * k, dur: 0.12, gain: 0.07, at: 0.08, wet: 0.2 })
  },
  // a soft throw (a snowball, a paper plane)
  swish() {
    if (!live()) return
    noise({ from: 700, to: 2600, q: 1.2, dur: 0.28, gain: 0.08, peak: 0.6, wet: 0.2 })
  },
  // a few pops in a row (popcorn, bubble wrap)
  pops(n = 4) {
    if (!live()) return
    for (let i = 0; i < n; i++) {
      const k = vary(0.25), at = i * 0.07 + Math.random() * 0.05
      tone({ from: 900 * k, to: 300 * k, dur: 0.06, gain: 0.12, at, wet: 0.15 })
      noise({ filter: 'highpass', from: 3000, dur: 0.015, gain: 0.05, at, wet: 0 })
    }
  },
  // a laser pointer's dot: a silly little pew
  pew() {
    if (!live()) return
    tone({ type: 'square', from: 1800, to: 500, dur: 0.12, gain: 0.025, wet: 0.2 })
  },
})

// a key on her keyboard: C to C, a soft electric piano
const KEY_HZ = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3]
sfx.piano = (k) => {
  if (!live()) return
  const f = KEY_HZ[k] ?? 440
  tone({ type: 'triangle', from: f, dur: 0.9, gain: 0.1, wet: 0.5, attack: 0.006 })
  tone({ from: f * 2, dur: 0.4, gain: 0.03, wet: 0.5 })
  tone({ from: f * 3.01, dur: 0.15, gain: 0.012, wet: 0.3 })
}

// What a thing in a room sounds like, going by what it is called
const BY_NAME = [
  [/camera|shutter/i, 'click'],
  [/fairy|christmas tree/i, 'twinkle'],
  [/violin/i, 'violin'],
  [/cat|pieni|tigger|piku|killua|fizzy|miwa|cyan|kitten/i, 'mew'],
  [/bell/i, 'ring'],
  [/claw|cabinet|coin/i, 'coin'],
  [/high score|present/i, 'win'],
  [/popcorn|bubble/i, 'pops'],
  [/seat|spring/i, 'boing'],
  [/duck/i, 'squeak'],
  [/stamp|delivery box/i, 'thud'],
  [/lamp|lights|switch/i, 'click'],
]
export function soundOf(label = '') {
  for (const [re, name] of BY_NAME) if (re.test(label)) return name
  return null // (anything else is quiet)
}
export const play = (name, ...a) => name && sfx[name]?.(...a)

export const isMuted = () => muted
export function setMuted(v) {
  muted = v
  localStorage.setItem('poly-sound', v ? 'off' : 'on')
  if (out) out.gain.setTargetAtTime(v ? 0 : VOLUME, ctx.currentTime, 0.05)
}
export const state = () => (ctx ? ctx.state : 'asleep') // (for checking)
