// Pure models shared with the numerical checks. Atomic and relativistic units
// are specified on their respective exhibits.
import { TAU, PI, seq, sin, cos, sqrt, abs, exp, max, clamp, hypot } from './draw.js'
export function coefficient(w, k) {
  if (w === 2) return 2 / (PI * k)
  if (!(k % 2)) return 0
  return w === 0 ? 4 / (PI * k) : (8 * sin((PI * k) / 2)) / (PI * k) ** 2
}
export function target(w, x) {
  return w === 0
    ? Math.sign(sin(x))
    : w === 1
      ? (2 * Math.asin(sin(x))) / PI
      : 1 - 2 * (x / TAU - Math.floor(x / TAU))
}
export function dft(w, k, N = 128) {
  // Midpoint samples avoid assigning an arbitrary side at discontinuities.
  let re = 0,
    im = 0
  for (let j = 0; j < N; j++) {
    const x = (TAU * (j + 0.5)) / N,
      y = target(w, x)
    re += y * cos(k * x)
    im -= y * sin(k * x)
  }
  return (2 * hypot(re, im)) / N
}
export const gaussian = (x, s) => exp(-0.5 * (x / s) ** 2) / (sqrt(TAU) * s)
export function packet(x, s, k, t) {
  const a = t / (2 * s * s),
    dx = x - k * t,
    width = s * hypot(1, a)
  const density = gaussian(dx, width),
    phase = k * x - (k * k * t) / 2 + (a * dx * dx) / (4 * width * width) - Math.atan(a) / 2
  return { density, phase, re: sqrt(density) * cos(phase), im: sqrt(density) * sin(phase), width }
}
export const sinc = (x) => (abs(x) < 1e-8 ? 1 : sin(x) / x)
export function diffraction(y, { wave, gap, slit, distance, mode }) {
  // y in mm, gap/slit in µm, wavelength in nm, distance in m
  const q = (PI * y) / (wave * distance)
  return sinc(q * slit) ** 2 * (mode === 0 ? cos(q * gap) ** 2 : 1)
}
export function sampleScreen(p, rng) {
  let y
  do {
    y = 60 * rng() - 30
  } while (rng() > diffraction(y, p))
  return y
}
export const h = 6.62607015e-34,
  c = 299792458,
  kB = 1.380649e-23,
  sigma = 5.670374419e-8
export function spectrum(nm, T, classical = false) {
  const l = nm * 1e-9
  return classical
    ? (2 * c * kB * T) / l ** 4
    : (2 * h * c * c) / l ** 5 / Math.expm1((h * c) / (l * kB * T))
}
export const peak = (T) => 2897771.955 / T
export const radiance = (T) => (sigma * T ** 4) / PI
export const photon = (f) => 4.135667696e-3 * f // eV, THz
export const kinetic = (f, phi) => max(0, photon(f) - phi)
export const gamma = (v) => 1 / sqrt(1 - v * v)
export const combine = (u, v) => (u + v) / (1 + u * v)
export const boost = (x, t, v) => [gamma(v) * (x - v * t), gamma(v) * (t - v * x)]
export const interval = (x, t) => t * t - x * x
export const proper = (dt, v) => dt / gamma(v)
export function energy(m, v, nm) {
  const g = gamma(v),
    rest = m,
    p = g * m * v,
    E = g * m
  return { p, E, rest, K: E - rest, g, light: 1239.841984 / nm }
}
export function transmission(E, U, a) {
  const q = 2 * (U - E),
    k = sqrt(abs(q))
  const f = k < 1e-7 ? a : q > 0 ? Math.sinh(k * a) / k : sin(k * a) / k
  return 1 / (1 + (U * U * f * f) / (2 * E))
}
export const well = (n, x, L = 1) => sqrt(2 / L) * sin((n * PI * x) / L)
export function exchange(x, y, n, m, boson) {
  const norm = n === m ? 2 : sqrt(2)
  return (well(n, x) * well(m, y) + (boson ? 1 : -1) * well(m, x) * well(n, y)) / norm
}
export const direction = (theta, phi) => [sin(theta) * cos(phi), cos(theta), sin(theta) * sin(phi)]
export const spin = (a, b) => clamp((1 + a.reduce((r, x, i) => r + x * b[i], 0)) / 2)
export function field(x, y, z, v) {
  const g = gamma(v),
    k = g / ((g * x) ** 2 + y * y + z * z) ** 1.5
  return [
    [k * x, k * y, k * z],
    [0, -v * k * z, v * k * y],
  ]
}
export function tensor(a, b, angle) {
  const c = cos(angle),
    s = sin(angle)
  return [a * c * c + b * s * s, (b - a) * s * c, a * s * s + b * c * c]
}
export const bend = (mass, b) => (2 * 2.95325 * mass) / b // masses in solar units, b in km

// Continue a unit outgoing plane wave backwards from x=a. Divide by the
// incident amplitude's modulus. A constant overall phase is immaterial.
export function scattering(E, U, a) {
  const k = sqrt(2 * E),
    q = sqrt(2 * abs(E - U)),
    T = transmission(E, U, a)
  const pair = (x) =>
    q < 1e-7 ? [1, x] : E > U ? [cos(q * x), sin(q * x) / q] : [Math.cosh(q * x), Math.sinh(q * x) / q]
  const [c0, s0] = pair(-a)
  return (x, t) => {
    let re, im
    if (x > a) {
      re = cos(k * (x - a))
      im = sin(k * (x - a))
    } else if (x >= 0) {
      const [c, s] = pair(x - a)
      re = c
      im = k * s
    } else {
      re = c0 * cos(k * x) + (2 * (U - E) * s0 * sin(k * x)) / k
      im = k * s0 * cos(k * x) + c0 * sin(k * x)
    }
    return [sqrt(T) * (re * cos(E * t) + im * sin(E * t)), T * (re * re + im * im)]
  }
}

// Exact Newtonian release from rest with numerical inversion of the
// Kepler parameter. The animation stops before the first collision.
export function drop(r0, mu, t) {
  const phase = t * sqrt((2 * mu) / r0 ** 3)
  let lo = 0,
    hi = PI / 2
  for (let i = 0; i < 30; i++) {
    const a = (lo + hi) / 2
    if (a + sin(a) * cos(a) > phase) hi = a
    else lo = a
  }
  return r0 * cos((lo + hi) / 2) ** 2
}
export const kpc = 3.08567758149e16 // km
// Distances in Mpc, lens-plane lengths in kpc. Static Euclidean thin lens.
export function lens({ mass, D, source }) {
  const Ds = 1400,
    M = mass * 1e11
  const ein2 = (bend(M, kpc) * D * 1000 * (Ds - D)) / Ds
  const u = (source * D) / Ds
  const root = sqrt(u * u + 4 * ein2)
  return { R: sqrt(ein2), plus: (u + root) / 2, minus: (u - root) / 2, u, M, Ds }
}
