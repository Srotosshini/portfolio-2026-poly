// Not moved into yet: see empty.js. What is there can be poked all the same.
import { empty } from '../empty.js'
import { around8, calm, floaters, toy } from '../fun.js'

export const { build, around } = empty('research')

export function play(built) {
  const { parts, group } = built
  const still = calm()
  const carton = toy(parts.carton, { stiff: 180, damp: 7 })
  const books = Object.keys(parts).filter((k) => k.startsWith('book-')).map((k) => parts[k])
  for (const b of books) parts.carton.attach(b) // (they go with their box)
  const shown = books.map((b) => toy(b, { stiff: 150, damp: 7, gravity: 6, give: 0.4 }))
  const lamp = toy(parts.lamp, { stiff: 26, damp: 0.7 })
  const pile = toy(parts.pile, { stiff: 160, damp: 6 })
  const hills = toy(parts.hills, { stiff: 150, damp: 5 }), dots = toy(parts.dots, { stiff: 150, damp: 5 })
  const puffs = floaters(group)
  const toys = [carton, ...shown, lamp, pile, hills, dots]

  // the lamp: pressed, it goes out or comes back on, and swings
  let lit = null, off = false, now = 0, then = 0, next = 0, flick = -9
  function moveLamp() {
    if (lit === null) return
    const t = now - flick
    // (it flickers on, like an old one)
    built.on.y = lit * (off ? Math.max(0.05, 1 - t * 9) : t < 0.07 ? 0.7 : t < 0.14 ? 0.2 : 1)
    if (!off && t > 0.3) lit = null
  }

  const picture = (it) => ({ hover: (on) => on && it.push(0, 0, 0.35), press: () => (it.hop(1.1), it.push(0, 0, 1.6)) })
  return {
    tick(time) {
      const dt = then ? Math.min(0.1, Math.max(0, time - then)) : 0
      then = now = time
      if (!still) lamp.lean(Math.sin(time * 0.8) * 0.025)
      for (const t of toys) t.tick(dt)
      puffs.tick(dt)
      moveLamp()
    },
    spots: [
      { label: 'the lamp: on or off', corners: around8([0.15, 1.1, -0.7], [0.44, 0.3, 0.4]), press: () => ((lit ??= built.on.y), (off = !off), (flick = now), lamp.push(0.3, 0, 1.3)) },
      {
        label: 'books: pull one out',
        corners: around8([-0.36, 0.47, -0.8], [0.56, 0.22, 0.24]),
        hover: (on) => on && shown.forEach((b, i) => setTimeout(() => b.hop(0.5), i * 45)),
        press() {
          const b = shown[(next = (next + 3) % shown.length)]
          b.hop(2.3)
          b.spin(1, 0.75)
          puffs.send('star', [-0.36, 0.75, -0.6], 5, { size: 0.09, up: 0.5, wide: 0.5 })
        },
      },
      { label: 'a box of books: shake it', corners: around8([-0.35, 0.17, -0.55], [0.74, 0.32, 0.06]), press: () => (carton.hop(1.1), carton.push(0, 0, 1.4), shown.forEach((b) => b.hop(0.7 + Math.random() * 0.9))) },
      { label: 'a pile of books: hop', corners: around8([0.62, 0.13, -0.95], [0.46, 0.28, 0.32]), press: () => (pile.hop(1.4), pile.spin(1, 0.7)) },
      { label: 'a picture of hills', corners: around8([1.28, 0.36, -1.14], [0.58, 0.72, 0.1]), ...picture(hills) },
      { label: 'a picture of dots', corners: around8([-1.24, 0.25, -1.13], [0.52, 0.5, 0.1]), ...picture(dots) },
    ],
  }
}
