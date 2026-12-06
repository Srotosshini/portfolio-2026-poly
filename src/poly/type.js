// Lettering on things, in two voices: `print`, for whatever was printed or
// engraved (plaques, signs, what is on a pack), and `hand`, for what she wrote
// herself. The first name in each is a font of our own, when there is one.
import { HAND } from './props.js'

export const FONT = {
  print: '"Shelf Print", Georgia, "Times New Roman", serif',
  hand: HAND,
}

const use = (g, size, { font = 'print', weight = 600 } = {}) => (g.font = `${weight} ${size}px ${FONT[font] ?? font}`)

// how wide a line is: `track` is the space between letters, as a share of the size
function wide(g, text, size, o) {
  use(g, size, o)
  return g.measureText(text).width + (o.track ?? 0) * size * Math.max(0, [...text].length - 1)
}
const cased = (text, o) => (o.caps ? text.toUpperCase() : text)

// The biggest size, up to `size`, at which every one of `texts` is no wider
// than `max`: so labels that sit side by side can all share one.
export function fit(g, texts, size, max, o = {}) {
  return Math.min(size, ...texts.map((t) => (size * max) / wide(g, cased(t, o), size, o)))
}

// One line with the middle of its capitals on (x, y), never wider than `max`.
//   caps   in capitals     track  space between letters, a share of the size
//   align  'center', 'left' or 'right' of x
export function letter(g, text, x, y, size, colour, o = {}) {
  text = cased(text, o)
  if (o.max) size = Math.min(size, (size * o.max) / wide(g, text, size, o))
  use(g, size, o)
  const track = (o.track ?? 0) * size
  const across = wide(g, text, size, o)
  const base = y + g.measureText('H').actualBoundingBoxAscent / 2
  let at = o.align === 'left' ? x : o.align === 'right' ? x - across : x - across / 2
  g.fillStyle = colour
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
  if (!track) g.fillText(text, at, base)
  else
    for (const ch of text) {
      g.fillText(ch, at, base)
      at += g.measureText(ch).width + track
    }
  return size
}
