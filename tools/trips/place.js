// Where in the scene something has to stand to be seen at a place in the picture.
//   on(camera)(x, y, z)   x across and y down the picture, 0 to 1, at depth z;
//                         gives [x, y, z], and as a fourth how big the whole
//                         picture is at that depth
export const on = ({ x, y, z, lx, ly, fov = 26 }) => {
  const l = Math.hypot(lx - x, ly - y, -z)
  const f = [(lx - x) / l, (ly - y) / l, -z / l]
  const k = Math.hypot(f[0], f[2])
  const r = [-f[2] / k, 0, f[0] / k]
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  const h = Math.tan((fov * Math.PI) / 360)
  return (px, py, depth) => {
    const [a, b] = [(2 * px - 1) * h, (1 - 2 * py) * h]
    const d = [0, 1, 2].map((i) => f[i] + r[i] * a + u[i] * b)
    const t = (depth - z) / d[2]
    return [x + d[0] * t, y + d[1] * t, depth, 2 * h * t]
  }
}
