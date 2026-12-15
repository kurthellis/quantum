// Distances in a0. Real, orthonormal tesseral harmonics. The sign of
// the order selects the sine or cosine combination of ±|m>.
import { PI, TAU, abs, cos, sin, sqrt, max, exp, seq, random } from './draw.js'
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1))
export function radial(n, l, r) {
  const x = (2 * r) / n,
    k = n - l - 1,
    a = 2 * l + 1
  let prev = 0,
    L = 1
  for (let i = 1; i <= k; i++) [prev, L] = [L, ((2 * i - 1 + a - x) * L - (i - 1 + a) * prev) / i]
  return sqrt(((2 / n) ** 3 * fact(k)) / (2 * n * fact(n + l))) * exp(-x / 2) * x ** l * L
}
export function angular(l, m, u, phi) {
  const j = abs(m)
  let prev = 0,
    p = 1
  for (let i = 1; i <= j; i++) p *= (2 * i - 1) * sqrt(max(0, 1 - u * u))
  for (let i = j + 1; i <= l; i++) [prev, p] = [p, ((2 * i - 1) * u * p - (i + j - 1) * prev) / (i - j)]
  return (
    sqrt(((((2 * l + 1) / (4 * PI)) * fact(l - j)) / fact(l + j)) * (j ? 2 : 1)) *
    p *
    (m < 0 ? sin(j * phi) : cos(j * phi))
  )
}
export const states = [
  [1, 0, 0],
  [2, 0, 0],
  [2, 1, 0],
  [2, 1, 1],
  [3, 0, 0],
  [3, 1, 0],
  [3, 1, -1],
  [3, 2, 0],
  [3, 2, 1],
  [3, 2, 2],
  [3, 2, -2],
  [4, 3, 0],
  [4, 3, -3],
  [4, 3, 2],
]
export const names = [
  '1s',
  '2s',
  '2pᶻ',
  '2pˣ',
  '3s',
  '3pᶻ',
  '3pʸ',
  '3d · z²',
  '3d · xz',
  '3d · x²−y²',
  '3d · xy',
  '4f · m = 0',
  '4f · m = −3',
  '4f · m = 2',
]
export function orbital(index) {
  const [n, l, m] = states[index],
    size = n * n * 2.5 + 1
  const R = (r) => radial(n, l, r),
    Y = (u, phi) => angular(l, m, u, phi)
  const psi = (x, y, z) => {
    const r = sqrt(x * x + y * y + z * z)
    return R(r) * Y(r === 0 ? 1 : z / r, Math.atan2(y, x))
  }
  const P = (r) => (r * R(r)) ** 2
  const dr = (n * n) / 900,
    cdf = [],
    peaks = []
  let total = 0,
    peak = 0,
    last = 0,
    peakR = 0,
    start = 0
  // The radial probability includes the spherical Jacobian.
  for (let i = 0; i <= 9900; i++) {
    const r = i * dr,
      v = R(r),
      p = (r * v) ** 2
    total += p * dr
    cdf.push(total)
    if (p > peak) {
      peak = p
      peakR = r
    }
    if (last * v < 0) {
      peaks.push([start, r - dr / 2])
      start = r - dr / 2
    }
    last = v || last
  }
  peaks.push([start, dr * 9900])
  for (const pair of peaks) {
    let [a, b] = pair
    for (let i = 0; i < 50; i++) {
      const x = (2 * a + b) / 3,
        y = (a + 2 * b) / 3
      if (abs(R(x)) > abs(R(y))) b = y
      else a = x
    }
    pair.push((a + b) / 2)
  }
  let maxY = 0
  for (let i = 0; i <= 500; i++) maxY = max(maxY, abs(Y(i / 250 - 1, m < 0 ? PI / (2 * abs(m)) : 0)))
  const maxPsi = maxY * max(...peaks.map((p) => abs(R(p[2]))))
  function sample(count) {
    const rng = random(21),
      pts = new Float32Array(4 * count)
    for (let i = 0; i < pts.length; i += 4) {
      const q = rng() * total
      let a = 0,
        b = cdf.length - 1
      while (b - a > 1) {
        const j = (a + b) >> 1
        if (cdf[j] > q) b = j
        else a = j
      }
      const r = dr * (a + rng()),
        v = R(r)
      let u, phi, y
      do {
        u = rng() * 2 - 1
        phi = TAU * rng()
        y = Y(u, phi)
      } while ((rng() * (2 * l + 1)) / (4 * PI) > y * y)
      const s = r * sqrt(1 - u * u)
      pts.set([s * cos(phi), r * u, s * sin(phi), Math.sign(v * y)], i)
    }
    return pts
  }
  // Find both crossings of a density level within each radial lobe.
  // The resulting surface is sampled in solid angle, not in probability.
  function iso(fraction) {
    const out = [],
      level = maxPsi * sqrt(fraction)
    for (let i = 0; i < 52000; i++) {
      const u = 1 - (2 * (i + 0.5)) / 52000,
        phi = i * 2.399963229728653,
        s = sqrt(1 - u * u),
        y = Y(u, phi)
      for (const [a, b, c] of peaks) {
        if (abs(R(c) * y) < level) continue
        for (let lo of [a, b]) {
          if (abs(R(lo) * y) >= level) continue
          let hi = c
          for (let j = 0; j < 18; j++) {
            const mid = (lo + hi) / 2
            if (abs(R(mid) * y) > level) hi = mid
            else lo = mid
          }
          out.push(hi * s * cos(phi), hi * u, hi * s * sin(phi), Math.sign(R(hi) * y))
        }
      }
    }
    return Float32Array.from(out)
  }
  const enclosed = (r) => cdf[Math.min(cdf.length - 1, Math.max(0, Math.round(r / dr)))] / total
  return { n, l, m, size, psi, P, peak, peakR, peaks, maxPsi, sample, iso, total, enclosed }
}
