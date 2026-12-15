import {
  C,
  A,
  V,
  P,
  G,
  W,
  L,
  M,
  TAU,
  PI,
  sin,
  cos,
  abs,
  min,
  max,
  hypot,
  exp,
  sqrt,
  fmt,
  clamp,
  seq,
  scale,
  add,
  random,
} from './draw.js'
import {
  photon,
  kinetic,
  energy,
  packet,
  gaussian,
  scattering,
  well,
  transmission,
  spin,
  direction,
  exchange,
} from './physics.js'
function emission(d, s, p, t) {
  const { w, H, X, Y, top, g, label, line, path, mesh, project, dot, glow } = d
  const E = photon(p.f),
    K = kinetic(p.f, p.phi),
    color = p.f > 745 ? V : p.f > 550 ? C : p.f > 480 ? A : P
  const map = (x, y, z) => project(x, y, z, min(w * 0.39, H * 0.54), X, Y)
  const base = -0.39
  path(
    [map(-1, base, -0.6), map(1, base, -0.6), map(1, base, 0.6), map(-1, base, 0.6)],
    L,
    1,
    '#1b354acc',
  )
  if (s.grid) mesh((u, v) => map(2 * u - 1, base, 1.2 * v - 0.6), 22, 13, C, 0.32)
  for (let i = 0; i < 23; i++)
    for (let j = 0; j < 14; j++) {
      const q = map(i / 11 - 1, base, (1.2 * j) / 13 - 0.6)
      d.circle(q, 2, L, C + 'ae')
    }
  const rng = random(875),
    N = Math.floor(p.flux * 3)
  for (let i = 0; i < N; i++) {
    const x = 1.37 * rng() - 0.58,
      z = 0.98 * rng() - 0.49,
      phase = (rng() + t * 0.39) % 1,
      a = TAU * rng()
    const hit = map(x, base, z)
    const ray = (h) => map(x - 0.4 * h, base + h, z - 0.15 * h)
    if (phase < 0.5) {
      const v = (0.5 - phase) * 2.05
      line(hit, ray(1.03), color + '32')
      path(
        seq(32, (k) =>
          map(
            x - 0.4 * (v + k * 0.005),
            base + v + k * 0.005,
            z - 0.15 * (v + k * 0.005) + 0.028 * sin((k * 0.2 * p.f) / 450),
          ),
        ),
        color,
        1.5,
      )
      dot(ray(v), 2.8, color)
    } else {
      const h = phase - 0.5
      if (h < 0.06) glow(hit, 23, color, (0.06 - h) * 15)
      if (K > 0) {
        const electron = (q) => map(x + q * 0.27 * cos(a), base + q, z + q * 0.27 * sin(a))
        const q = h * sqrt(K) * 1.17
        line(hit, electron(q), A + '50', 1.3)
        dot(electron(q), 3.7, A)
      }
    }
  }
  label('Photons  ·  ' + fmt(E, 3) + ' eV', w * 0.24, top + 20, color, 14)
  label(K ? 'Electrons  ·  Kₘₐₓ' : 'Below threshold', w * 0.74, top + 20, A, 14)
  const left = 0.17 * w,
    baseY = top + 0.93 * H,
    unit = (0.65 * w) / 5.2
  d.rect(left, baseY, unit * 5.2, 5, L)
  d.rect(left, baseY, unit * E, 5, color)
  if (K > 0) d.rect(left + unit * p.phi, baseY, unit * K, 5, A)
  const xx = left + unit * p.phi
  line([xx, baseY - 8], [xx, baseY + 12], W, 2)
  label('Φ = ' + fmt(p.phi) + ' eV', xx, baseY - 22, W, 13)
  return [
    {
      'Photon energy': fmt(E, 3) + ' eV',
      Kₘₐₓ: fmt(K, 3) + ' eV',
      Threshold: fmt(p.phi / photon(1), 1) + ' THz',
      Emission: K ? 'Allowed' : 'None',
    },
    fmt(E, 3) + ' − ' + p.phi + ' = ' + fmt(E - p.phi, 3) + ' eV' + (K ? '' : ' ≤ 0'),
  ]
}
function massShell(d, s, p, t) {
  const { w, H, top, X, Y, label, line, dot, mesh, project, arrow, graph } = d
  const { g, E, rest, K, light, p: q } = energy(p.mass, p.speed, p.nm),
    lim = max(3, E, light) * 1.08
  const angle = (p.azimuth * PI) / 180
  const map = (q, u, a) =>
    project(
      (q * cos(a)) / lim,
      u / lim,
      (q * sin(a)) / lim,
      min(w * 0.38, H * 0.395),
      X,
      top + H * 0.593,
    )
  const origin = map(0, 0, 0)
  if (s.grid) {
    for (let i = 0; i < 12; i++) line(origin, map(lim, 0, (i * PI) / 6), L)
    arrow(origin, map(0, lim * 1.08, 0), M)
  }
  for (const [m, k] of [
    [0, A],
    [p.mass, C],
  ]) {
    mesh((u, v) => map(lim * v, hypot(lim * v, m), TAU * u), 36, 18, k, 0.26)
  }
  for (const [r, y, a, k] of [
    [light, light, angle + PI, A],
    [q, E, angle, C],
  ]) {
    const tip = map(r, y, a),
      foot = map(r, 0, a)
    arrow(origin, foot, k, 2)
    line(foot, tip, k, 1.5, false, [4, 5])
    dot(tip, 5, k)
    label(k === A ? 'photon' : 'massive', tip[0], tip[1] - 17, k, 13)
  }
  const chart = graph(
    [w * 0.08, top + H * 0.735, w * 0.35, H * 0.195],
    0,
    lim,
    0,
    max(lim, hypot(lim, p.mass)),
  )
  chart.plot((x) => x, A)
  chart.plot((x) => hypot(x, p.mass), C)
  dot(chart.at(q, E), 3, C)
  dot(chart.at(light, light), 3, A)
  label('E  against  |p|c  ·  eV', w * 0.08, top + H * 0.69, W, 13, 'left')
  label('Photon  ·  ' + fmt(light, 3) + ' eV', w * 0.74, top + H * 0.88, A, 14)
  label('p = ' + fmt(light, 3) + ' eV/c', w * 0.74, top + H * 0.93, M)
  return [
    {
      'Massive E': fmt(E, 3) + ' eV',
      'Photon E': fmt(light, 3) + ' eV',
      'Massive p': fmt(q, 3) + ' eV/c',
      'γ   /   K (eV)': fmt(g, 3) + ' / ' + fmt(K, 3),
    },
    fmt(E ** 2, 3) + ' = ' + fmt(q ** 2, 3) + ' + ' + fmt(rest ** 2, 3) + ' eV²',
  ]
}
const hues = seq(48, (i) => 'hsl(' + i * 7.5 + ' 92% 68%)')
function complex(d, s, p, t) {
  const { w, H, X, top, label, graph, project, path, line, dot, axes, g } = d
  const time = (p.time + t * 0.58) % 10,
    fn = (x) => packet(x, p.width, p.k, time)
  const width = fn(0).width,
    center = p.k * time,
    span = max(8, 3.7 * width),
    norm = sqrt(gaussian(0, p.width))
  const map = (x, re, im) => project(x, re, im, min(0.409 * w, 0.622 * H), X, top + H * 0.33)
  axes(map, 0.65, ['x', 'Re', 'Im'])
  const points = seq(721, (i) => {
    const a = i / 360 - 1,
      x = center + a * span,
      { re, im, phase } = fn(x)
    return {
      base: map(a, 0, 0),
      pt: map(a, (0.36 * re) / norm, (0.36 * im) / norm),
      hue: ((Math.round((phase * 48) / TAU) % 48) + 48) % 48,
    }
  })
  const groups = seq(48, () => [])
  for (let i = 1; i < points.length; i++) groups[points[i].hue].push(i)
  g.globalAlpha = 0.23
  for (const [k, indices] of groups.entries()) {
    g.beginPath()
    for (const i of indices) {
      const a = points[i - 1],
        b = points[i]
      g.moveTo(a.base[0], a.base[1])
      g.lineTo(a.pt[0], a.pt[1])
      g.lineTo(b.pt[0], b.pt[1])
      g.lineTo(b.base[0], b.base[1])
      g.closePath()
    }
    g.fillStyle = hues[k]
    g.fill()
  }
  g.globalAlpha = 1
  for (const [k, indices] of groups.entries())
    d.strokes(
      indices.map((i) => [points[i - 1].pt, points[i].pt]),
      hues[k],
      2.5,
    )
  label('Phase  ·  arg ψ', w * 0.13, top + 20, W, 13)
  hues.forEach((color, i) => d.rect(w * 0.07 + i * w * 0.0025, top + 35, w * 0.0025 + 1, 4, color))
  label('t = ' + fmt(time), w * 0.84, top + 20, W, 14)
  const left = center - span,
    right = center + span
  const y = top + H * 0.72,
    h = H * 0.189
  const wave = graph([w * 0.045, y, w * 0.415, h], left, right, -norm, norm)
  wave.plot((x) => fn(x).re, C)
  wave.plot((x) => fn(x).im, A)
  const diff = sqrt(p.width ** 2 + 2 * p.D * time)
  const density = graph([w * 0.53, y, w * 0.39, h], left, right, 0, gaussian(0, min(width, diff)) * 1.1)
  density.plot((x) => fn(x).density, V, 2, true)
  density.plot((x) => gaussian(x - center, diff), G, 1.8, false, 240, [4, 4])
  label('Real', w * 0.142, y - 18, C, 13)
  label('Imaginary', w * 0.329, y - 18, A, 13)
  label('|ψ|²', w * 0.62, y - 18, V, 14)
  label('Diffusion', w * 0.801, y - 18, G, 13)
  label('Moving window  ·  x = ' + fmt(left, 1) + ' … ' + fmt(right, 1), X, top + H - 12, M)
  return [
    {
      'Re ψ at center': fmt(fn(center).re, 3),
      'Im ψ at center': fmt(fn(center).im, 3),
      'Quantum σ': fmt(width, 3),
      '∫ |ψ|² dx': '1 (analytic)',
    },
    'σ = ' + p.width + ' √(1 + ' + fmt(time / (2 * p.width ** 2)) + '²) = ' + fmt(width, 3),
  ]
}
function barrier(d, s, p, t) {
  const { w, H, top, label, line, path, dot, rect, graph } = d
  const T = transmission(p.E, p.U, p.a),
    r = 1 - T
  const scatter = scattering(p.E, p.U, p.a)
  const left = w * 0.082,
    ww = w * 0.83
  const levels = graph([left, top + H * 0.08, ww, H * 0.29], 0, p.L, -4, 40)
  for (let n = 1; n <= 6; n++) {
    const en = n * n
    line(levels.at(0, en), levels.at(p.L, en), n === p.n ? C : L)
    label(n, left - 16, levels.py(en), n === p.n ? C : M)
  }
  levels.plot(
    (x) =>
      p.n ** 2 +
      3.7 * well(p.n, x, p.L) * sqrt(p.L / 2) * cos((t * p.n ** 2 * PI ** 2) / (2 * p.L ** 2)),
    C,
  )
  levels.plot((x) => p.n ** 2 + well(p.n, x, p.L) ** 2 * p.L * 1.65, V, 1.4)
  label('Box  ·  Re ψ', left, top + 13, C, 14, 'left')
  label('Density', w * 0.42, top + 13, V, 13)
  label('Eₙ = ' + fmt(((p.n * PI) / p.L) ** 2 / 2), w * 0.88, top + 13, W, 14, 'right')
  const chart = graph([left, top + H * 0.52, ww, H * 0.39], -7, 7 + p.a, -2.2, 4.2)
  rect(chart.px(0), chart.py(p.U), chart.px(p.a) - chart.px(0), chart.py(0) - chart.py(p.U), A + '42')
  line(chart.at(0, p.U), chart.at(p.a, p.U), A, 2)
  line(chart.at(-7, p.E), chart.at(7 + p.a, p.E), G, 1, false, [5, 5])
  chart.plot((x) => scatter(x, t)[1], V, 1.8, true, 600)
  chart.plot((x) => scatter(x, t)[0], C, 2, false, 600)
  label('Barrier  ·  U', left, top + H * 0.455, A, 14, 'left')
  label('Energy  ·  E', w * 0.425, top + H * 0.455, G, 13)
  label('T = ' + fmt(100 * T, 3) + '%', w * 0.88, top + H * 0.455, W, 14, 'right')
  label('Incoming + reflected', w * 0.263, top + H * 0.954, M)
  label('Transmitted', w * 0.75, top + H * 0.954, M)
  return [
    {
      'Box energy': fmt(((p.n * PI) / p.L) ** 2 / 2, 3),
      Transmission: fmt(T, 5),
      Reflection: fmt(r, 5),
      'R + T': fmt(r + T),
    },
    'T = ' + fmt(T, 6) + '   ·   R = ' + fmt(r, 6),
  ]
}
function directions(p) {
  return [
    direction((p.theta * PI) / 180, (p.phi * PI) / 180),
    direction((p.axis * PI) / 180, (p.az * PI) / 180),
  ]
}
function measure(s) {
  const chance = spin(...directions(s.p))
  const batch = Array.from({ length: 100 }, () => Math.random() < chance)
  s.cache.shots = batch
  s.cache.up = (s.cache.up || 0) + batch.filter(Boolean).length
  s.cache.trials = (s.cache.trials || 0) + batch.length
}
function bloch(d, s, p, t) {
  const { w, H, top, project, label, mesh, arrow, circle, dot, line, path, axes } = d
  const [a, b] = directions(p),
    chance = spin(a, b),
    r = min(w * 0.245, H * 0.346),
    x = w * 0.352,
    y = top + H * 0.49
  const map = (...args) => project(...args, r, x, y)
  const origin = map(0, 0, 0)
  d.glow(origin, r * 1.55, '#386afd', 0.46)
  mesh((u, v) => map(...direction(v * PI, u * TAU)), 36, 24, C, 0.21)
  axes(map, 1.25, ['x', 'z', 'y'])
  path(
    seq(101, (i) => map(...direction(PI / 2, (i * TAU) / 100))),
    C + '98',
    1.4,
  )
  for (const [vec, k, name] of [
    [b, A, 'axis'],
    [a, C, 'state'],
  ]) {
    const end = map(...vec)
    if (vec === b) line(map(...scale(b, -1)), end, k, 1.3, false, [4, 4])
    arrow(origin, end, k, 2.5, 10)
    dot(end, 5, k)
    label(name, end[0], end[1] + (vec === a ? -19 : 19), k, 13)
  }
  const sx = w * 0.78,
    sy = top + H * 0.285,
    R = min(w * 0.088, H * 0.151),
    angle = (p.turn * PI) / 360
  circle([sx, sy], R, L, false, 1.5)
  line([sx - R, sy], [sx + R, sy], L)
  line([sx, sy - R], [sx, sy + R], L)
  const q = [sx + R * cos(angle), sy - R * sin(angle)]
  arrow([sx, sy], q, V, 2.2)
  dot(q, 4, V)
  label('Spinor  ·  θ/2', sx, sy - R - 22, V, 14)
  label('−1', sx - R - 14, sy, M)
  label('+1', sx + R + 14, sy, M)
  const bright = (1 + cos(angle)) / 2
  const bar = w * 0.082
  const fy = sy + R + 22
  d.rect(sx - bar, fy, bar * 2, 4, L)
  d.rect(sx - bar, fy, 2 * bar * bright, 4, V)
  label('Port A  ·  ' + fmt(bright * 100, 1) + '%', sx, fy + 18, V, 12)
  const shots = s.cache.shots || [],
    up = s.cache.up || 0,
    trials = s.cache.trials || 0
  const pad = w * 0.107
  label('Stern–Gerlach', sx, top + H * 0.575, W, 14)
  d.rect(sx - pad, top + H * 0.63, 2 * pad, 5, P)
  d.rect(sx - pad, top + H * 0.63, 2 * pad * chance, 5, C)
  shots.forEach((yes, i) => {
    const xx = sx + ((i % 20) / 19 - 0.5) * 2 * pad,
      yy = top + H * (0.69 + Math.floor(i / 20) * 0.033)
    d.circle([xx, yy], min(pad / 25, 3.4), W, yes ? C : P, 0)
  })
  label(
    shots.length ? '↑ ' + up + '    ↓ ' + (trials - up) : 'Run a measurement',
    sx,
    top + H * 0.89,
    M,
    13,
  )
  return [
    {
      'P(↑)': fmt(chance * 100, 2) + '%',
      Trials: trials,
      'Overlap Re': fmt(cos(angle), 3),
      'P(↓)': fmt((1 - chance) * 100, 2) + '%',
    },
    '(1 + ' + fmt(chance * 2 - 1, 3) + ') / 2 = ' + fmt(chance, 4),
  ]
}
function pauli(d, s, p, t) {
  const { w, H, top, X, project, path, label, line, circle } = d
  const fn = (x, y) => exchange(x, y, p.a, p.b, p.swap === 1)
  const map = (x, y, z) =>
    project((x - 0.5) * 1.44, z * 0.215, (y - 0.5) * 1.44, min(w * 0.396, H * 0.506), X, top + H * 0.48)
  if (s.grid)
    for (let i = 0; i <= 12; i++) {
      line(map(i / 12, 0, 0), map(i / 12, 1, 0), L)
      line(map(0, i / 12, 0), map(1, i / 12, 0), L)
    }
  const batches = { [C]: [], [A]: [], [L]: [] }
  const res = 56
  for (let j = 0; j <= res; j++) {
    const y = j / res
    let a = map(0, y, 0)
    for (let i = 0; i < res; i++) {
      const x = (i + 1) / res,
        z = fn(x, y),
        b = map(x, y, z)
      batches[abs(z) < 0.05 ? L : z > 0 ? C : A].push([a, b])
      a = b
    }
  }
  for (const k of [L, C, A]) d.strokes(batches[k], k + 'a0', 1.25)
  line(map(0, 0, 0), map(1, 1, 0), P, 1.5, false, [4, 5])
  for (const [x, y, txt] of [
    [1, 0, 'x₁'],
    [0, 1, 'x₂'],
  ]) {
    const q = map(x, y, 0)
    label(txt, q[0], q[1] + 14, W, 16)
  }
  const blocked = p.a === p.b && !p.swap
  s.slots = [w, top + 0.902 * H]
  label(
    blocked
      ? 'Zero vector  ·  state forbidden'
      : 'Joint amplitude  ·  ' + (p.swap ? 'symmetric' : 'antisymmetric'),
    X,
    top + 16,
    W,
    15,
  )
  label('Select a level to move B', X, top + H * 0.79, M, 12)
  for (let i = 1; i <= 4; i++) {
    const x = w * (0.2 + 0.2 * (i - 1)),
      y = top + 0.902 * H
    line([x - w * 0.065, y], [x + w * 0.065, y], L, 2)
    label('n = ' + i, x, y + 19, M)
    if (i === p.a) label('↑', x - 8, y - 17, C, 24)
    if (i === p.b) label(p.swap ? '↓' : '↑', x + 8, y - 17, blocked ? P : A, 24)
  }
  return [
    {
      'Orbital A': p.a,
      'Orbital B': p.b,
      'Norm squared': blocked ? 0 : 1,
      Occupancy: blocked ? 'Excluded' : 'Allowed',
    },
    'Ψ(0.3, 0.3) = ' + fmt(fn(0.3, 0.3), 4),
  ]
}
export const quantum = {
  5: {
    title: 'Light Comes in Quanta',
    question: 'Can a brighter beam make up for a photon with too little energy?',
    camera: [0.31, 0.34, 1],
    kind: 'Single photon',
    inputs: {
      f: ['Frequency', 300, 1200, 5, 865, ' THz'],
      flux: ['Intensity at fixed f', 1, 20, 1, 9, '×'],
      phi: ['Work function', 1.5, 5, 0.05, 2.4, ' eV'],
    },
    presets: {
      'Above threshold': {},
      'Bright but red': { f: 420, flux: 20 },
      'High work function': { phi: 4.6, f: 1150 },
    },
    eq: '[E] = [h][f]<br>[K] = [h][f] − [Φ]   ( [E] ≥ [Φ] )',
    symbols: {
      E: 'Photon energy|eV|The incoming packet budget. Watch the colored bar cross the white threshold.',
      K: 'Maximum kinetic energy|eV|The fastest ejected electrons take the leftover energy. The amber segment shows it.',
      Φ: 'Work function|eV|Minimum energy needed to leave this surface. The threshold marker shifts with the material.',
      h: 'Planck constant|eV s|About 4.136 × 10⁻¹⁵ eV s. Its value fixes the slope of energy against frequency.',
      f: 'Light frequency|THz|Oscillations per second in trillions. Increasing this changes the energy of each packet.',
    },
    notes: [
      'A single photon pays the escape cost for a single electron. Below the threshold, sending more photons simply produces more unsuccessful attempts.',
      'Ideal ordinary single-photon photoemission. The frequency threshold is Φ/h. At equality there is no outgoing kinetic energy. Below it the display gives zero and no emission.|The intensity slider scales photon flux at fixed frequency. Every successful absorption is drawn at maximum energy with exit speed proportional to √K. Positions, directions and colors are schematic. Real efficiencies, energy distributions and multiphoton effects are omitted.',
      'Use Bright but red. Lower intensity first, then raise frequency until emission begins. At fixed material, plotting maximum kinetic energy against frequency would recover Planck’s constant from the slope.',
    ],
    sources: [
      [
        'OpenStax · Photoelectric effect',
        'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect',
      ],
    ],
    draw: emission,
  },
  6: {
    title: 'Energy Without Rest Mass',
    question: 'How can light carry momentum if its rest mass is zero?',
    camera: [0.22, 0.31, 1],
    orbit: 0.055,
    kind: 'Energy surface',
    inputs: {
      mass: ['Rest mass', 0.1, 3, 0.05, 1.6, ' eV/c²'],
      speed: ['Speed', 0, 0.99, 0.01, 0.73, ' c'],
      nm: ['Photon wavelength', 240, 1200, 5, 530, ' nm'],
      azimuth: ['Momentum direction', 0, 360, 1, 25, '°'],
    },
    presets: { 'Two shells': {}, 'At rest': { speed: 0 }, 'Almost light': { speed: 0.99, mass: 0.55 } },
    eq: '[E]² = ([p][c])² + ([m][c]²)²<br>[E] = [γ][m][c]²   ·   [K] = [E] − [m][c]²<br>[Eγ] = [h][c] / [λ]',
    symbols: {
      E: 'Total energy|eV|The height on the massive surface. At zero momentum it starts at the rest energy.',
      Eγ: 'Photon energy|eV|Height on the amber cone. The subscript denotes a photon. Its energy equals pc.',
      p: 'Momentum magnitude|eV/c|The horizontal vector length in units scaled by c. Its direction can rotate independently.',
      m: 'Rest mass|eV/c²|Sets the gap between the massive surface and the origin. Photons lie on the zero-mass cone.',
      γ: 'Lorentz factor|dimensionless|1/√(1−v²/c²) multiplies rest energy for massive particles only. Watch the height climb near c.',
      c: 'Light speed|m/s|Multiplying momentum by c expresses it in energy units. This sets the cone slope.',
      K: 'Kinetic energy|eV|The difference between total energy and the bottom of the cyan surface.',
      h: 'Planck constant|eV s|Converts the photon frequency c/λ into energy. Shorter waves climb the amber cone.',
      λ: 'Wavelength|nm|Controls the photon marker through the inverse relation p = h/λ.',
    },
    notes: [
      'Imagine a landscape where moving sideways adds momentum and climbing adds energy. A massive particle has a starting height even at rest. The photon landscape reaches the origin, but a photon with energy travels at c and has no rest frame.',
      'Positive energy shells with two momentum components. Horizontal coordinates are pₓc and pᵧc. Vertical height is E. The inset collapses all directions to the magnitude. For a massive particle p = γmv. The illustrative masses are given in energy-equivalent units.',
      'Place the massive marker at rest, then approach c. The surface approaches the photon cone as pc dominates mc². Rotate the momentum direction. Why does the point in the inset stay fixed?',
    ],
    sources: [
      [
        'UC San Diego · Energy and momentum',
        'https://courses.physics.ucsd.edu/2010/Fall/physics200a/LECTURES/CH11.pdf#page=30',
      ],
    ],
    draw: massShell,
  },
  7: {
    title: 'Why the Universe Needs Imaginary Numbers',
    question: 'What changes when a wave rotates into an invisible direction?',
    camera: [-0.34, 0.25, 1],
    kind: 'Free evolution',
    inputs: {
      width: ['Initial width', 0.35, 2, 0.05, 0.65],
      k: ['Mean momentum', 0, 6, 0.1, 3.5],
      time: ['Time offset', 0, 9.9, 0.1, 0],
      D: ['Diffusivity', 0.1, 2, 0.1, 0.5],
    },
    presets: {
      'Free packet': {},
      'No drift': { k: 0, width: 0.5 },
      'Late time': { time: 6, width: 0.55 },
    },
    eq: '[i][ħ] ∂[ψ]/∂[t] = −([ħ]²/2[m]) ∂²[ψ]/∂[x]²<br>[ρ] = |[ψ]|²',
    symbols: {
      ψ: 'Complex amplitude|length⁻¹ᐟ²|The ribbon projects onto the cyan real and amber imaginary curves. Its angle is phase.',
      i: 'Imaginary unit|dimensionless|Multiplication by i turns a complex number a quarter turn. This couples the two real projections during evolution.',
      ρ: 'Probability density|length⁻¹|Add the squares of the projections. The violet curve integrates to one on the full line.',
      ħ: 'Reduced Planck constant|J s|Converts energy to angular frequency. It sets the wavepacket spreading time together with mass and width.',
      t: 'Elapsed time|scaled time|Controls both phase and broadening. The window follows the packet and loops at ten time units.',
      m: 'Mass|scaled mass|Fixed at one. Larger mass would slow spreading for the same initial width.',
      x: 'Position|scaled length|The coordinate along the helix. Both lower graphs show the same moving interval.',
    },
    notes: [
      'A height alone cannot say which way a complex amplitude points. Watch the real and imaginary curves exchange strength. Their squared sum gives the chance of finding the particle in each neighborhood.',
      'Exact one-dimensional free Schrödinger evolution with m = ħ = 1. Start with a Gaussian of position deviation s, mean momentum k. Write a = t/(2s²). Its width is s√(1+a²) and its phase is kx − k²t/2 + a(x−kt)²/[4s²(1+a²)] − atan(a)/2.|The dashed green density diffuses in the same moving frame with width √(s²+2Dt). Both full-line integrals equal one. Graphs show a finite, automatically scaled window.',
      'Set the momentum to zero. Fourier components still rotate at different rates proportional to the square of their wave number. At late times the quantum width grows linearly, while diffusion grows like √t. Pause and change the time offset.',
    ],
    sources: [['MIT · Free Gaussian packet', 'https://web.mit.edu/6.728/www/Q1.pdf']],
    draw: complex,
  },
  8: {
    title: 'The Quantum Barrier',
    question: 'What survives on the far side of a classically forbidden region?',
    kind: 'Square potential',
    inputs: {
      n: ['Box state', 1, 6, 1, 3],
      L: ['Box length', 3, 10, 0.1, 6],
      a: ['Barrier width', 0.1, 4, 0.05, 1.1],
      U: ['Height', 0.2, 4, 0.05, 1.8],
      E: ['Incident energy', 0.1, 4, 0.05, 1.15],
    },
    presets: {
      Tunneling: {},
      'Thin wall': { a: 0.25 },
      'At threshold': { U: 2, E: 2 },
      'Above barrier': { E: 3.4, U: 1.1 },
    },
    eq: '[Eₙ] = [n]²π² / (2[L]²)<br>[T] = (1 + [U]²[F]² / (2[E]))⁻¹<br>[R] = 1 − [T]',
    symbols: {
      Eₙ: 'Box energy|scaled energy|Allowed levels grow as n². The upper scale uses units of the ground energy.',
      T: 'Transmission|fraction|Flux emerging on the right divided by incident flux. Read the outgoing density against unit incident density.',
      R: 'Reflection|fraction|Flux returning to the left. Interference with the incoming wave produces the ripples there.',
      U: 'Potential height|scaled energy|The amber region opposes propagation. Compare its top with the green energy line.',
      E: 'Beam energy|scaled energy|Above the barrier the interior oscillates. Below it the interior combines growing and decaying exponentials.',
      n: 'State index|integer|The nth box state fits n half wavelengths and has n−1 internal nodes.',
      L: 'Box length|scaled length|The upper graph always spans the entire box. Doubling the width quarters each energy.',
      F: 'Barrier factor|scaled length|For width a and κ = √(2|U−E|), use sinh(κa)/κ below, sin(κa)/κ above and a at equality. Watch the transmitted amplitude.',
    },
    notes: [
      'A wave trapped between infinite walls must join smoothly to zero at both ends. A finite wall allows a tail. If the wall ends soon enough the tail connects to an outgoing wave.',
      'Two independent exact 1D stationary problems with ħ = m = 1. The box has ψₙ = √(2/L) sin(nπx/L) exp(−iEₙt). Each violet density is stationary while cyan shows the rotating real part.|Below, match ψ and its derivative at each edge of the rectangular barrier. Incoming amplitude has unit modulus. Purple is relative density, not a normalized position distribution. Wave heights and energies use separate display scales.',
      'Set E = U. The apparent division by zero disappears because sin x and sinh x both approach x. Raise E above U and look for widths where the interior fits a whole number of half wavelengths. Reflection vanishes there.',
    ],
    sources: [
      [
        'UT Austin · Square potential barrier',
        'https://farside.ph.utexas.edu/teaching/315/Waveshtml/node120.html',
      ],
      [
        'Illinois Tech · Infinite well',
        'https://phys.iit.edu/~segre/phys405/20F/modules_03.pdf#page=112',
      ],
    ],
    draw: barrier,
  },
  10: {
    title: 'The Strange World of Quantum Spin',
    question: 'How often will an analyzer report spin up?',
    camera: [-0.49, 0.28, 1],
    orbit: 0.058,
    kind: 'Bloch sphere',
    inputs: {
      theta: ['State polar angle', 0, 180, 1, 60, '°'],
      phi: ['State azimuth', 0, 360, 1, 20, '°'],
      axis: ['Analyzer polar angle', 0, 180, 1, 0, '°'],
      az: ['Analyzer azimuth', 0, 360, 1, 0, '°'],
      turn: ['Spinor rotation', 0, 720, 5, 360, '°'],
    },
    presets: {
      'Three to one': {},
      Aligned: { theta: 0, turn: 0 },
      'Right angle': { theta: 90 },
      'Full return': { turn: 720 },
    },
    action: ['Measure 100 prepared spins', measure],
    eq: '[P]↑ = (1 + [s] · [a]) / 2<br>[U]([θ]) = [I] cos([θ]/2) − [i][σ] sin([θ]/2)<br>[Pₐ] = (1 + cos([θ]/2)) / 2',
    symbols: {
      Pₐ: 'Interferometer probability|fraction|With a spin rotation in one arm, the ideal bright port records the real overlap between rotated and unrotated spinors. A 360° rotation makes port A dark.',
      P: 'Up probability|fraction|The cyan proportion predicts the upper beam. Each dot samples a fresh preparation.',
      a: 'Analyzer direction|unit vector|The amber arrow defines up. Its projection onto the preparation sets the odds.',
      s: 'Bloch vector|unit vector|The cyan arrow gives the pure state orientation. Opposite points represent orthogonal states.',
      θ: 'Independent rotation|degrees in UI|The purple dial uses half this angle. A full spatial turn changes a spinor’s sign.',
      U: 'Spin rotation|unitary operator|Acts on a two-component spinor. Two complete turns restore the identity.',
      I: 'Identity matrix|dimensionless|Leaves the state unchanged. At 360° the operator is minus this matrix.',
      i: 'Imaginary unit|dimensionless|With the Pauli matrix it generates a norm-preserving rotation. Follow the dial around its circle.',
      σ: 'Pauli matrix along rotation axis|dimensionless|Squares to I. Its ±1 eigenvalues produce opposite half-angle phases.',
    },
    notes: [
      'The sphere describes possible preparations of a two-outcome system. A Stern–Gerlach analyzer tests the state along a chosen direction. Each batch here uses fresh copies. The sphere is a state space, with no spinning material surface.',
      'For a pure spin-½ state, the dot product is cos α where α separates the arrows. Thus P↑ = cos²(α/2). Shots are independent Bernoulli trials. Changing controls clears the sample.|The purple port assumes a balanced two-path interferometer with zero initial path phase. Projecting (I + U)ψ/2 gives Pₐ = (1 + cos(θ/2))/2. The separate dial plots the coefficients (cos θ/2, sin θ/2) of I and −iσ for a rotation. It illustrates the operator independently of the measured state.',
      'Compare 0°, 360° and 720°. At one full turn every spinor acquires a minus sign. A global sign alone changes no probability. Rotate only one coherent interferometer arm and that sign becomes a relative phase that can swap bright and dark outputs.',
    ],
    sources: [
      [
        'Southern Illinois · Measurement probabilities',
        'https://www2.physics.siu.edu/~shajesh/rp/files/QM-lnotes.pdf#page=22',
      ],
      [
        'Princeton · Spin rotations and SU(2)',
        'https://bernevig.lab.princeton.edu/teaching/phy505-week06.pdf',
      ],
      [
        'JILA · Bloch sphere',
        'https://jila.colorado.edu/sites/default/files/2024-05/Schlossberger-thesis.pdf#page=22',
      ],
    ],
    draw: bloch,
  },
  11: {
    title: 'Why We Cannot Walk Through Walls',
    question: 'What vanishes when two fermions try to share a complete state?',
    camera: [-0.54, 0.47, 1],
    orbit: 0.083,
    kind: 'Exchange symmetry',
    probe(s, x, y, start, update) {
      if (!s.slots) return false
      const [w, base] = s.slots,
        i = Math.round((x * 5) / w)
      if (i < 1 || i > 4 || abs(y - base) > 27) return false
      if (s.p.b !== i) update('b', i)
      return true
    },
    inputs: {
      a: ['First orbital', 1, 4, 1, 1],
      b: ['Second orbital', 1, 4, 1, 2],
      swap: ['Spatial state', ['Antisymmetric', 'Symmetric']],
    },
    presets: { 'Parallel spins': {}, Forbidden: { a: 1, b: 1 }, Singlet: { a: 1, b: 1, swap: 1 } },
    eq: '[Ψ] = ([a]₁[b]₂ [±] [b]₁[a]₂) / [N]',
    symbols: {
      Ψ: 'Two-body amplitude|length⁻¹|Height over two positions. Cyan and amber show opposite signs. Reflection across the pink line exchanges the particles.',
      a: 'First orbital|length⁻¹ᐟ²|A normalized box sine wave chosen by the first slider. Its subscript says which position to evaluate.',
      b: 'Second orbital|length⁻¹ᐟ²|Exchange compares the two possible assignments of orbitals to positions. Choose the same orbital to test cancellation.',
      '±': 'Exchange symmetry|choice of sign|Minus reverses the sign across the diagonal. Plus preserves it. Choose a spatial state to see the difference.',
      N: 'Normalization|dimensionless|√2 for distinct orthogonal orbitals, 2 for the same symmetric pair. The forbidden zero vector has no normalization.',
    },
    notes: [
      'Each point of this surface specifies two positions at once. Across the diagonal those positions trade places. For the minus sign, identical assignments cancel everywhere. The empty surface means that no such normalized state exists.',
      'Unit box orbitals √2 sin(nπx). The total fermion state must be antisymmetric. Parallel spins have symmetric spin, requiring antisymmetric space. The plus option uses a spin singlet, abbreviated ↑↓ in the occupancy diagram. Its spin part is antisymmetric, so the spatial part can be symmetric.|This is a configuration-space amplitude. Ordinary resistance to overlap involves electromagnetic forces and the energy cost of rearranging fermion states. Exclusion alone is not a full model of solids.',
      'Choose the same orbital twice. Switch between parallel spin and singlet. The plus state permits double occupancy because the full one-particle spin states differ. For distinct orbitals the minus state still vanishes along x₁ = x₂.',
    ],
    sources: [
      [
        'University of Washington · Composite systems',
        'https://faculty.washington.edu/seattle/physics441/online/visual%203.pdf#page=265',
      ],
    ],
    draw: pauli,
  },
}
