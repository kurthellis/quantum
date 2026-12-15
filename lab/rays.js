// Schwarzschild null rays. Work in each ray's orbital plane, using
// inverse areal radius u = rs/r and angle phi measured from the observer.
const { PI, sin, cos, atan2, sqrt, abs, exp, max, min, floor } = Math
const STEPS = 256,
  DPHI = PI / STEPS,
  N = STEPS * 4 + 1
export const critical = 1.5 * sqrt(3)
const acceleration = (u) => 1.5 * u * u - u

// Fourth-order Runge-Kutta, starting at infinity. Stop at the horizon,
// an outward return to infinity, or four half-orbits.
export function trace(b, target = new Float32Array(N), offset = 0, step = DPHI) {
  let u = 0,
    v = 1 / b
  for (let j = 1; j * step <= 4 * PI; j++) {
    const a1 = acceleration(u)
    const v2 = v + (a1 * step) / 2,
      a2 = acceleration(u + (v * step) / 2)
    const v3 = v + (a2 * step) / 2,
      a3 = acceleration(u + (v2 * step) / 2)
    const v4 = v + a3 * step,
      a4 = acceleration(u + v3 * step)
    const old = u
    u += (step * (v + 2 * v2 + 2 * v3 + v4)) / 6
    v += (step * (a1 + 2 * a2 + 2 * a3 + a4)) / 6
    if (u >= 1) return { end: 'horizon' }
    if (u <= 0) return { end: 'escape', bend: step * (j - 1 + old / (old - u)) - PI }
    if (target) target[offset + j] = u
  }
  return { end: 'cutoff' }
}

// Spherical symmetry allows a lookup by impact parameter for every
// azimuth and camera orientation. Values are stored as inverse radii.
let table
const PER_UNIT = 258,
  BMAX = 15
function rays() {
  if (table) return table
  table = new Float32Array((BMAX * PER_UNIT + 1) * N)
  for (let i = 1; i <= BMAX * PER_UNIT; i++) trace(i / PER_UNIT, table, i * N)
  return table
}

export function photograph({ w, h, pitch, yaw, zoom }) {
  const data = new Uint8ClampedArray(w * h * 4),
    lookup = rays()
  const scale = min(w / 23, h / 14.7) * zoom
  const angle = max(0.012, abs(pitch)),
    a = sin(angle),
    c = cos(angle)
  for (let j = 0, idx = 0; j < h; j++) {
    const y = (h / 2 - j) / scale
    for (let i = 0; i < w; i++, idx += 4) {
      const x = (i - w / 2) / scale,
        b = sqrt(x * x + y * y)
      if (b >= BMAX || b < 0.01) continue
      const off = Math.round(b * PER_UNIT) * N
      // Positive solution of sin(pitch) cos(phi) + y/b cos(pitch) sin(phi) = 0.
      const phi = atan2(a, (-y * c) / b),
        sample = phi / DPHI,
        n = floor(sample),
        f = sample - n
      let u = 0,
        image = 0
      for (; image < 4; image++) {
        const k = off + image * STEPS + n
        if (!lookup[k + 1] && lookup[k] > 0.65) continue
        u = lookup[k] * (1 - f) + lookup[k + 1] * f
        if (u >= 1 / 10 && u <= 1 / 3) break
      }
      const edge = abs(b - critical)
      if (image === 4 && edge > 0.065) {
        if (b < critical) data[idx + 3] = 255
        continue
      }
      let lum = 0
      if (image !== 4) {
        const r = 1 / u,
          angle = phi + image * PI
        const az = atan2((x * sin(angle)) / b, c * cos(angle) - (a * y * sin(angle)) / b) + yaw
        // A stylized warm emitter. No temperature, Doppler or transfer
        // calculation is inferred from this texture.
        const texture =
          0.68 +
          0.125 * sin(33 * r + 3 * az + sin(11 * r)) +
          0.09 * sin(89 * r - az) +
          0.08 * sin(147 * r + 4 * az) +
          0.045 * sin(271 * r)
        const grains = sin(782.1 * az + 471 * r) * sin(1761.2 * az - 724 * r)
        const rim = min(1, (10 - r) * 0.75) * min(1, (r - 3) * 5)
        lum = max(0, (texture + grains * 0.12) * rim * exp(-0.47 * (r - 3)) * (1.45 - (0.64 * x) / b))
      }
      const halo = 0.62 * exp(-edge * 130)
      lum += halo
      data[idx] = min(255, 463 * lum ** 0.53)
      data[idx + 1] = min(255, 231 * lum ** 0.77)
      data[idx + 2] = min(255, 146 * lum ** 1.32 + 12 * lum)
      data[idx + 3] = b < critical ? 255 : min(255, 4100 * lum)
    }
  }
  return data
}
