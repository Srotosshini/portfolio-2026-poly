// The shelf, measured like the paper one (src/shelf.js): three rows, and which
// box stands where in them. Also what every box has: a soft rim, and its name
// on a strip of masking tape.
export const WIDTH = 13 // between the uprights
export const BOARD = 0.2
export const DEPTH = 3.1
export const FRONT = 0.06 // the boards stand out this far in front of the boxes
export const HEADROOM = 0.45 // between a row's tallest box and the board above

// The rooms are built in units of their own (she is 1 tall). On the shelf they are this big.
export const SCALE = 1.15
export const T = 0.1 // how thick the card of a box is, in those units
export const LIP = 0.05 // how far its rim stands out in front

// from the top down: [which, where its middle is, how wide, high and deep, how far from straight]
const rows = [
  [['photography', -3.2, 5.0, 3.0, 2.2, 0.011], ['creative-coding', 3.0, 4.6, 2.6, 1.9, -0.016]],
  [['games', -2.65, 7.2, 3.2, 2.6, 0.006], ['about', 4.3, 3.91, 2.875, 1.955, -0.018]],
  [['design', -2.9, 5.0, 2.1, 1.6, -0.01], ['research', 3.6, 4.0, 2.3, 1.6, 0.014]],
]

export const shelves = [0] // how high the boards are, from the bottom one up
export const cells = []
for (const row of [...rows].reverse()) {
  const y = shelves.at(-1)
  const tall = Math.max(...row.map((b) => b[3]))
  for (const [id, x, w, h, d, turn] of row) {
    cells.push({
      id, x, y, turn,
      out: { w, h, d }, // all of it, on the shelf
      w: w / SCALE - T * 2, h: h / SCALE - T * 2, d: d / SCALE - T, // inside, in its own units
    })
  }
  shelves.push(y + tall + HEADROOM + BOARD)
}
export const TOP = shelves.at(-1)
export const cell = (id) => cells.find((c) => c.id === id)
// where a room's own 0, 0, 0 is on the shelf: in the middle of its floor, at the front
export const place = (c) => [c.x, c.y + T * SCALE, 0]
