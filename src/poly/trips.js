// The pictures on the polaroids of trips whose photos are in: her in the same
// place and the same clothes, one for each photo, in the same order. They are
// little 3D scenes (tools/trips), photographed, in public/about/cards:
//   <slug>-1.webp, -2 …   900 px, for the polaroid when it is picked up
//   <slug>-small.webp     the first of them at 256 px, for the one on the board
export const trips = { beijing: 2, chengdu: 2, chongqing: 1, guangzhou: 1, lijiang: 1, osaka: 3, kyoto: 4, nara: 1, tokyo: 2, 'mount-fuji': 1 }

const here = {}, asked = {}
const get = (name) =>
  (asked[name] ??= new Promise((done) => {
    const img = new Image()
    img.onload = () => ((here[name] = img), done(true))
    img.onerror = () => done(false)
    img.src = `about/cards/${name}.webp`
  }))

// the small ones, before the board is painted
export const ready = () => Promise.all(Object.keys(trips).map((slug) => get(`${slug}-small`)))
// a sharp one: true once it can be drawn, or nothing when there is none to wait for
export const sharp = (slug, n) => (n < (trips[slug] ?? 0) && !here[`${slug}-${n + 1}`] ? get(`${slug}-${n + 1}`) : null)
// the best there is so far
export const drawn = (slug, n) => (n < (trips[slug] ?? 0) ? (here[`${slug}-${n + 1}`] ?? here[`${slug}-small`]) : null)
