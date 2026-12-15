import {
  C,
  A,
  V,
  G,
  P,
  W,
  M,
  L,
  PI,
  TAU,
  fmt,
  abs,
  sin,
  cos,
  sqrt,
  min,
  max,
  exp,
  seq,
  clamp,
  random,
  surface,
} from './draw.js'
import {
  coefficient,
  dft,
  target,
  gaussian,
  diffraction,
  sampleScreen,
  spectrum,
  peak,
  radiance,
} from './physics.js'

// Store probe values in physical coordinates so a resize or a new
// experiment setting leaves the sampled frequency, position or wavelength fixed.
function inspect(s, x, y, start) {
  const b = s.region
  if (!b) return false
  if (start && (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h)) {
    delete s.read
    s.repaint()
    return false
  }
  s.read = b.value(clamp((x - b.x) / b.w), clamp((y - b.y) / b.h))
  s.repaint()
  return true
}

function fourier(d, s, p, t) {
  const { w, H, top, label, graph, path, line, circle, dot, arrow, rect, glow, g } = d
  const phase = t * 1.35 + 0.36,
    x = w * 0.227,
    y = top + H * 0.32
  const terms = seq(p.N, (i) => coefficient(p.wave, i + 1))
  const r = min(w * 0.108, H * 0.16, (w * 0.203) / terms.reduce((v, b) => v + abs(b), 0))
  const N = [16, 32, 64, 128][p.samples],
    bins = p.mode ? min(p.N, N / 2 - 1) : p.N
  if (s.read > bins) delete s.read
  const selected = s.read
  const sum = (q) => terms.reduce((z, b, i) => z + b * sin((i + 1) * q), 0)
  const color = (i) => [C, V, A, G, P][i % 5]
  const left = 0.445 * w,
    right = 0.94 * w,
    origin = [x, y]
  let q = origin,
    j = 0
  if (s.grid) {
    line([w * 0.04, y], [w * 0.41, y], L)
    line([x, y - 1.6 * r], [x, y + 1.6 * r], L)
  }
  terms.forEach((b, i) => {
    if (!b) return
    const a = phase * (i + 1),
      k = selected === i + 1 ? G : color(j),
      next = [q[0] + r * b * cos(a), q[1] - r * b * sin(a)]
    j++
    circle(q, abs(b) * r, k + '73', false, 1.3)
    arrow(q, next, k, selected === i + 1 ? 3.4 : 1.8, min(7, r * abs(b) * 0.4))
    dot(next, 2, k)
    q = next
  })
  glow(q, 38, C, 0.6)
  dot(q, 4, W)
  const chart = graph([left, y - r * 1.52, right - left, 3.04 * r], 0, TAU * 1.25, -1.52, 1.52)
  chart.plot((a) => target(p.wave, phase - a), M, 1.5, false, 720, [4, 5])
  chart.plot((a) => sum(phase - a), C, 2.6, false, 720)
  if (p.mode) {
    for (let i = 0; i < 3 * N; i++) {
      const phaseAtSample = (TAU * (i + 0.5)) / N,
        age = (phase % TAU) + 2 * TAU - phaseAtSample
      if (age < 0 || age > 1.25 * TAU) continue
      circle(chart.at(age, target(p.wave, phaseAtSample)), N <= 32 ? 2.7 : 1.4, A, A, 0)
    }
  }
  line(q, [left, q[1]], C, 1, false, [4, 4])
  dot([left, q[1]], 4, C)
  label('Rotating amplitudes', x, top + 12, W, 14)
  label('Σ  Partial sum', w * 0.57, top + 12, C, 14)
  label('Target', w * 0.856, top + 12, M, 13)
  const base = top + H * 0.95,
    bh = H * 0.215,
    barW = (right - left) / max(15, bins)
  s.region = {
    x: left,
    y: base - bh - 10,
    w: barW * bins,
    h: bh + 30,
    value: (u) => min(bins, 1 + Math.floor(u * bins)),
  }
  if (selected) {
    const bx = left + (selected - 0.5) * barW
    rect(bx - 0.5 * barW, base - bh, barW, bh, G + '15')
    line([bx, base - bh], [bx, base], G, 1, false, [3, 3])
  }
  label(
    p.mode ? 'DFT  ·  ' + N + ' samples' : 'Harmonic amplitudes',
    left,
    base - bh - 24,
    A,
    13,
    'left',
  )
  label(
    selected ? 'k = ' + selected : 'Components',
    w * 0.06,
    base - bh - 24,
    selected ? G : W,
    13,
    'left',
  )
  const sampled = (s.cache.dft ??= seq(p.N, (i) => dft(p.wave, i + 1, N)))
  let lineIndex = 0
  const rows = min(j, 5)
  terms.forEach((b, i) => {
    const k = i + 1,
      x = left + barW * (i + 0.5),
      amp = p.mode ? sampled[i] : abs(b),
      height = (bh * amp) / 1.35
    if (k <= bins)
      rect(x - barW * 0.27, base - height, barW * 0.54, height, selected === k ? G : A + 'a3')
    if (k <= bins && height > 1) {
      line([x - barW * 0.27, base - height], [x + barW * 0.27, base - height], A, 2)
      glow([x, base - height], barW, A, 0.34)
    }
    if (k <= bins && (i === 0 || k % (bins > 20 ? 5 : 3) === 0)) label(k, x, base + 16, M, 11)
    if (selected) {
      if (k === selected) {
        const middle = base - bh * 0.5
        line([w * 0.06, middle], [w * 0.383, middle], L)
        path(
          seq(680, (m) => [
            w * (0.06 + (0.323 * m) / 679),
            middle - bh * 0.35 * b * sin(k * (phase - (TAU * m) / 679)),
          ]),
          G,
          1.9,
        )
        label('bₖ = ' + fmt(b, 4), w * 0.22, base + 14, G, 12)
      }
      return
    }
    if (!b || lineIndex >= rows) return
    const yy = base - bh + ((lineIndex + 0.5) * bh) / rows,
      hh = (bh / rows) * 0.37
    label(k + '×', w * 0.06, yy, M, 12)
    path(
      seq(400, (m) => [
        w * (0.088 + (0.29 * m) / 399),
        yy - hh * b * sin(k * (phase - (TAU * m) / 399)),
      ]),
      color(lineIndex),
      1.7,
    )
    lineIndex++
  })
  line([left, base], [right, base], L)
  label('k', right + 10, base + 10, M)
  return [
    {
      Sum: fmt(sum(phase), 3),
      Fundamental: fmt(p.mode ? sampled[0] : terms[0], 4),
      'Nonzero terms': j,
      Phase: fmt(phase % TAU) + ' rad',
    },
    selected
      ? 'k = ' +
        selected +
        '   ·   bₖ = ' +
        fmt(terms[selected - 1], 5) +
        (p.mode
          ? '   ·   2|Xₖ|/N = ' + fmt(sampled[selected - 1], 5)
          : '   ·   term = ' + fmt(terms[selected - 1] * sin(selected * phase), 4))
      : 'k ≤ ' + p.N + '   →   S = ' + fmt(sum(phase), 4) + '   ·   b₁ = ' + fmt(terms[0], 4),
  ]
}
export function buildModes(dx, dp, k, chirp) {
  const components = [],
    sum = seq(481, (i) => [(11 * i) / 480 - 5.5, 0, 0])
  const step = (12 * dp) / 161,
    phase0 = Math.atan(chirp) / 2
  for (let i = -80; i <= 80; i++) {
    const dk = i * step,
      amp = exp(-0.25 * (dk / dp) ** 2),
      phase = phase0 - 0.25 * chirp * (dk / dp) ** 2
    const show = i % 6 === 0 && abs(i) <= 36,
      row = []
    for (const sample of sum) {
      const x = sample[0],
        a = (k + dk) * x + phase,
        re = amp * cos(a),
        im = amp * sin(a)
      if (show) row.push([x, re, im])
      sample[1] += re
      sample[2] += im
    }
    if (show) components.push(row)
  }
  const center = sum[240][1]
  for (const v of sum) {
    v[1] /= center
    v[2] /= center
  }
  return { components, sum }
}
function uncertainty(d, s, p, t) {
  const { w, H, top, label, graph, dot, path, line, project, axes, mesh } = d
  const dx = p.dx,
    dp = sqrt(1 + p.chirp ** 2) / (2 * dx)
  for (const [idx, width, k, name] of [
    [0, dx, C, 'Position  ·  x'],
    [1, dp, A, 'Momentum  ·  p − k'],
  ]) {
    const left = w * (0.055 + idx * 0.49),
      ww = w * 0.39,
      y = top + H * 0.68
    const chart = graph([left, y, ww, H * 0.22], -6, 6, 0, 1.16 * gaussian(0, width))
    chart.plot((x) => gaussian(x, width), k, 2, true)
    label(name, left, y - 18, k, 14, 'left')
    for (const x of [-width, width]) {
      line(chart.at(x, 0), chart.at(x, gaussian(0, width)), k, 1, false, [3, 4])
      dot(chart.at(x, gaussian(0, width)), 3, k)
    }
    label('± ' + fmt(width, 3), left + ww * 0.5, y + H * 0.22 + 16, W)
  }
  if (p.parts) {
    // Reconstruct the continuous state by midpoint integration over its
    // complex Gaussian spectrum. Use a fixed ±6 Δp interval and 161 modes.
    const bank = (s.cache.bank ??= buildModes(dx, dp, p.k, p.chirp))
    const chart = graph([0.065 * w, top + 0.093 * H, 0.86 * w, 0.42 * H], -5.5, 5.5, -1.2, 1.2)
    const a = cos(t * 1.7),
      b = sin(t * 1.7)
    for (const [j, component] of bank.components.entries()) {
      path(
        component.map(([x, re, im]) => chart.at(x, 0.45 * (a * re + b * im))),
        j % 2 ? A + '68' : V + '7a',
        1,
      )
    }
    path(
      bank.sum.map(([x, re, im]) => chart.at(x, a * re + b * im)),
      C,
      2.6,
    )
    label('161 waves  ·  13 components shown', w * 0.5, top + 16, W, 13)
    label('Coherent sum  ·  Re ψ', w * 0.5, top + H * 0.566, C, 13)
  } else {
    const map = (x, y, z) => project(x, y, z, min(w * 0.386, H * 0.61), w * 0.5, top + H * 0.321)
    axes(map, 0.64, ['x', 'Re', 'Im'])
    const point = (x, f = 1) => {
      const phase = p.k * x + (p.chirp * x * x) / (4 * dx * dx) - t * 1.7
      const radius = 0.308 * exp((-x * x) / (4 * dx * dx)) * f
      return map(x / 7, radius * cos(phase), radius * sin(phase))
    }
    for (let i = 0; i < 30; i++)
      path(
        seq(360, (j) => point((j / 359 - 0.5) * 14, i / 30)),
        V + '42',
        1.1,
      )
    path(
      seq(720, (j) => point((j / 719 - 0.5) * 14)),
      C,
      2.5,
    )
    for (let i = 0; i < 30; i++) dot(point((i / 30 - 0.5) * dx * 4), 1.7, C)
    label('Complex amplitude  ·  common phase rotation', w * 0.5, top + 10, M, 12)
  }
  return [
    { Δx: fmt(dx, 3), Δp: fmt(dp, 3), Product: fmt(dx * dp, 3) + ' ħ', Bound: '0.5 ħ' },
    fmt(dx) + ' × ' + fmt(dp, 3) + ' = ' + fmt(dx * dp, 3) + ' ħ',
  ]
}

function slits(d, s, p, t) {
  const { w, H, top, Y, g, label, line, rect, path, glow } = d
  const k = p.wave < 470 ? V : p.wave < 560 ? G : p.wave < 615 ? A : P
  const slitX = w * 0.185,
    x1 = w * 0.64,
    y0 = top + H * 0.107,
    height = H * 0.8
  const gap = (height * 0.19 * p.gap) / 65,
    thick = (p.slit / p.gap) * gap
  const centers = p.mode === 2 ? [Y] : [Y - gap / 2, Y + gap / 2]
  const period = (height * 0.052 * p.wave) / 540
  g.save()
  g.beginPath()
  g.rect(w * 0.045, y0, x1 - w * 0.045, height)
  g.clip()
  for (let x = slitX + (t % 1) * period; x > w * 0.04; x -= period)
    if (x < slitX) line([x, y0], [x, y0 + height], k + '8a', 2)
  g.globalCompositeOperation = 'lighter'
  for (const [i, y] of centers.entries()) {
    glow([slitX, y], 45, k, 0.59)
    const phase = p.mode === 1 && i ? sin(28 * t) * 0.5 : 0
    for (let r = ((t + phase + 1) % 1) * period; r < w; r += period) {
      g.beginPath()
      g.arc(slitX, y, r, -PI / 2, PI / 2)
      g.strokeStyle = k + '55'
      g.lineWidth = 1.8
      g.stroke()
    }
  }
  g.restore()
  let prev = y0
  for (const y of centers) {
    rect(slitX - 3, prev, 6, y - thick / 2 - prev, M)
    prev = y + thick / 2
  }
  rect(slitX - 3, prev, 6, y0 + height - prev, M)
  const py = (y) => Y + (y * height) / 60
  for (let i = 0; i < height; i++) {
    const y = ((y0 + i - Y) * 60) / height
    g.globalAlpha = diffraction(y, p)
    rect(x1, y0 + i, 12, 1.2, k)
  }
  g.globalAlpha = 1
  path(
    seq(901, (i) => [w * (0.81 + 0.137 * diffraction(i / 15 - 30, p)), py(i / 15 - 30)]),
    k,
    2,
  )
  const cache = s.cache
  if (!cache.events) {
    cache.events = surface(Math.ceil(w * 0.108), Math.ceil(height))
    cache.rng = random(79)
    cache.n = 0
    cache.goal = 250
  }
  cache.goal = min(30000, cache.goal + s.dt * 250)
  cache.events.fillStyle = k + 'bd'
  while (cache.n < cache.goal) {
    const y = sampleScreen(p, cache.rng)
    cache.events.fillRect(
      cache.rng() * cache.events.canvas.width,
      (0.5 + y / 60) * cache.events.canvas.height,
      1.5,
      1.5,
    )
    cache.n++
  }
  g.drawImage(cache.events.canvas, w * 0.683, Y - height / 2, w * 0.108, height)
  label('Wavefronts  ·  schematic', w * 0.31, top + 20, W, 14)
  label('Hits', w * 0.726, top + 20, k, 13)
  label('I / I₀', w * 0.87, top + 20, W, 13)
  if (s.grid)
    for (let i = -30; i <= 30; i += 10) {
      line([x1, py(i)], [w * 0.945, py(i)], L + '92')
      label(i, w * 0.97, py(i), M, 10)
    }
  label('Screen position  ·  mm', w * 0.79, top + H - 12, M)
  const f = (p.wave * p.distance) / p.gap
  s.region = {
    x: x1 - 9,
    y: Y - height / 2,
    w: w * 0.97 - x1 + 9,
    h: height,
    value: (_, v) => 60 * v - 30,
  }
  const intensity = diffraction(s.read ?? 0, p)
  if (s.read !== undefined) {
    const y = py(s.read),
      caption = 'I / I₀ = ' + fmt(intensity, 4)
    line([x1 - 8, y], [w * 0.95, y], A, 1.5)
    d.dot([w * (0.81 + 0.137 * intensity), y], 3.5, A)
    rect(x1 - 134, y - 14, 122, 28, '#050912ed')
    label(caption, x1 - 73, y, A, 12)
  }
  const aperture = p.mode === 2 ? p.slit : p.gap + p.slit
  return [
    {
      'Fringe spacing': p.mode ? 'None' : fmt(f) + ' mm',
      'First envelope zero': fmt((p.wave * p.distance) / p.slit) + ' mm',
      Events: cache.n,
      'Fresnel number': fmt(aperture ** 2 / (1000 * p.wave * p.distance), 4),
    },
    s.read !== undefined
      ? 'y = ' + fmt(s.read, 3) + ' mm   ·   I / I₀ = ' + fmt(intensity, 5)
      : p.mode
        ? 'λL / a = ' + fmt((p.wave * p.distance) / p.slit) + ' mm'
        : 'λL / d = ' + fmt(f) + ' mm',
  ]
}
function thermal(d, s, p, t) {
  const { g, w, H, top, label, graph, glow, circle, line, dot, rect } = d
  const T = p.T,
    pk = peak(T),
    ymax = spectrum(pk, T),
    end = max(1400, pk * 3)
  // Three scaled Planck samples stand in for display RGB, not colorimetry.
  const rgb = [650, 530, 450].map((x) => spectrum(x, T))
  const color =
    '#' +
    rgb
      .map((v) =>
        Math.round(255 * (v / max(...rgb)) ** 0.62)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  const x = w * 0.216,
    y = top + H * 0.46,
    r = min(w * 0.114, H * 0.188)
  glow([x, y], r * 2.75, color, 0.72)
  const grad = g.createRadialGradient(x - r * 0.21, y - r * 0.22, 0, x, y, r)
  grad.addColorStop(0, '#fffaf1')
  grad.addColorStop(0.66, color)
  grad.addColorStop(1, color + '84')
  circle([x, y], r, color, grad)
  // Artistic granulation, intensity is reported separately in physical units.
  if (!s.cache.grains) {
    const rng = random(1856),
      tex = surface(320, 320)
    for (let i = 0; i < 3200; i++) {
      const a = TAU * rng(),
        u = 159 * sqrt(rng()),
        rad = 0.4 + 2 * rng()
      tex.fillStyle = i % 2 ? '#71260024' : '#fffbe830'
      tex.beginPath()
      tex.arc(160 + u * cos(a), 160 + u * sin(a), rad, 0, TAU)
      tex.fill()
    }
    s.cache.grains = tex.canvas
  }
  g.drawImage(s.cache.grains, x - r, y - r, r * 2, r * 2)
  for (let i = 0; i < 84; i++) {
    const a = i * 2.39996,
      f = (i * 0.097 + t * 0.23) % 1,
      b = r * (1 + f * 0.69)
    g.globalAlpha = 0.6 * (1 - f)
    line([x + b * cos(a), y + b * sin(a)], [x + (b + 5) * cos(a), y + (b + 5) * sin(a)], color)
  }
  g.globalAlpha = 1
  label(T + ' K', x, y + 1.54 * r, W, min(29, w * 0.044), 'center', 'Georgia')
  label('Display proxy', x, y + 1.54 * r + 23, M)
  const left = w * 0.403,
    width = w * 0.526,
    gy = top + H * 0.166,
    h = H * 0.625
  const { px, py, at, plot } = graph([left, gy, width, h], 0, end, 0, 1.12 * ymax)
  const band = g.createLinearGradient(px(380), 0, px(750), 0)
  ;['#762bff', '#457aff', '#34dfcc', '#80ed42', '#ffbd33', '#ff4829', '#ad192f'].forEach((c, i) =>
    band.addColorStop(i / 6, c),
  )
  g.globalAlpha = 0.18
  rect(px(380), gy, px(750) - px(380), h, band)
  g.globalAlpha = 1
  rect(px(380), gy + h, px(750) - px(380), 4, band)
  plot((nm) => spectrum(max(nm, 1), T), C, 2.6, true)
  if (p.rj) plot((nm) => min(1.3 * ymax, spectrum(max(nm, 1), T, true)), A, 2, false, 400, [6, 4])
  line(at(pk, 0), at(pk, ymax), C, 1, false, [3, 5])
  dot(at(pk, ymax), 4, C)
  label(fmt(pk, 0) + ' nm', px(pk), py(ymax) - 21, C, 14)
  for (let i = 0; i <= 4; i++) label(Math.round((i * end) / 4), px((i * end) / 4), gy + h + 20, M, 11)
  label('Wavelength  ·  nm', left + width / 2, gy + h + 48, W, 14)
  label('Planck', left, top + 20, C, 14, 'left')
  if (p.rj) label('Rayleigh–Jeans', left + width, top + 20, A, 14, 'right')
  s.region = { x: left, y: gy, w: width, h, value: (u) => max(1, Math.round(u * end)) }
  let reading
  if (s.read !== undefined) {
    const nm = s.read,
      B = spectrum(nm, T),
      RJ = spectrum(nm, T, true)
    if (nm <= end) {
      line(at(nm, 0), at(nm, ymax * 1.12), G, 1.5, false, [4, 3])
      dot(at(nm, B), 3.5, G)
      if (p.rj && RJ <= ymax * 1.12) dot(at(nm, RJ), 3, A)
    }
    label(nm + ' nm' + (nm > end ? ' · off scale' : ''), x, y - 1.38 * r, G, 13)
    reading =
      nm +
      ' nm  ·  B = ' +
      (B * 1e-9).toPrecision(6) +
      (p.rj ? '  ·  RJ = ' + (RJ * 1e-9).toPrecision(6) : '') +
      ' W m⁻² sr⁻¹ nm⁻¹'
  }
  return [
    {
      'Spectral peak': fmt(pk, 1) + ' nm',
      'Radiance (W/m² sr)': fmt(radiance(T)),
      Temperature: T + ' K',
      'Relative to Sun': fmt((T / 5772) ** 4, 3) + '×',
    },
    reading ?? '2.898 × 10⁶ / ' + T + ' = ' + fmt(pk, 1) + ' nm',
  ]
}
export const waves = {
  1: {
    title: 'The Hidden Music of Mathematics',
    question: 'How many smooth waves does it take to make a sharp corner?',
    kind: 'Fourier series',
    probe: inspect,
    hint: 'Drag across the spectrum to isolate a term',
    change(s, k) {
      if (k === 'samples') {
        s.p.mode = 1
        document.querySelector('#imode').value = 1
      }
    },
    inputs: {
      wave: ['Target', ['Square', 'Triangle', 'Sawtooth']],
      N: ['Highest harmonic', 1, 49, 1, 13],
      mode: ['Spectrum', ['Series', 'Sampled DFT']],
      samples: ['DFT sample count', ['16', '32', '64', '128'], 3],
    },
    presets: {
      'Odd harmonics': {},
      'One circle': { N: 1 },
      'Gibbs limit': { N: 49 },
      'All frequencies': { wave: 2, mode: 1, N: 28 },
      'Sparse samples': { mode: 1, samples: 0, N: 25 },
    },
    eq: '[S]([t]) = [Σ] [bₖ] sin([k][t])<br>[Xₖ] = [Σ] [xⱼ] e<sup>−[i][k][tⱼ]</sup>',
    symbols: {
      Σ: 'Sum|operation|For the partial sum add harmonics k = 1 to the cutoff. For each DFT bin add contributions from all N samples indexed from 0 through N−1.',
      S: 'Partial sum|signal units|The cyan trace follows the vertical coordinate of the last arrow. The dashed trace is the ideal target.',
      bₖ: 'Sine coefficient|signal units|Signed vector length. The amber bars show magnitudes. A negative coefficient flips its arrow.',
      k: 'Harmonic index|integer|Counts turns per base period. Higher indices draw finer features near an edge.',
      t: 'Phase time|radians|Time scaled so the fundamental completes a turn in 2π. The waveform shows its recent history.',
      Xₖ: 'Discrete transform|signal units|A complex sum over N samples. The one-sided spectrum shows 2|Xₖ|/N below the Nyquist bin.',
      xⱼ: 'Sample value|signal units|The target at the jth midpoint. These inputs determine the sampled spectrum independently of the partial sum.',
      i: 'Imaginary unit|dimensionless|Its square is −1. The exponential rotates each sample back by the test frequency. Matching phases reinforce.',
      tⱼ: 'Sample phase|radians|2π(j + ½)/N. Sampling halfway between grid points avoids the jumps. For the same sample values, measuring phase from a different origin leaves the magnitude unchanged.',
    },
    notes: [
      'Follow the white tip. Its height draws the cyan curve. The first circle supplies the broad swing, then faster circles fill in detail. Each small trace shows one contribution, up to the first five nonzero terms.|Drag across the spectrum to isolate a harmonic and highlight its arrow. A missing harmonic draws a flat line. Tap elsewhere to restore the stack.',
      'For k = 1 through the selected cutoff, the square uses 4/(πk) for odd k only. The triangle uses 8 sin(kπ/2)/(πk)². The descending sawtooth uses 2/(πk). All have zero mean and unit peak.|A Fourier series describes a periodic function. The sampled transform directly sums a finite vector. Its bars use the target samples, so high harmonics can alias. The cutoff controls how many bins are visible, up to half the sample count minus one. Amber points on the target show the midpoint samples. The cyan curve always uses the analytical series.',
      'Compare the square at cutoffs 5 and 49. The ripple narrows but the first overshoot approaches about 9% of the jump. This is the Gibbs phenomenon. Why does the triangle settle faster? Its amplitudes fall as 1/k².|Switch to Sparse samples. The rotating vectors can still include 25 harmonics. With only 16 samples, the highest unambiguous positive-frequency bin below Nyquist is 7. Compare the sampled bars at 16 and 128.',
    ],
    sources: [
      ['MathWorld · Fourier series', 'https://mathworld.wolfram.com/FourierSeries.html'],
      [
        'Stanford · The discrete Fourier transform',
        'https://see.stanford.edu/materials/lsoftaee261/book-fall-07.pdf#page=263',
      ],
    ],
    draw: fourier,
  },
  2: {
    title: 'Why Quantum Particles Are Uncertain',
    question: 'Can you squeeze a wave into one place without broadening its momentum?',
    kind: 'Gaussian state',
    camera: [-0.35, 0.22, 1],
    inputs: {
      parts: ['Display', ['Complex packet', 'Sum of waves']],
      dx: ['Position spread', 0.25, 2.5, 0.01, 0.68],
      dp: ['Momentum spread', 0.2, 4.48, 0.01, 0.74],
      chirp: ['Chirp', 0, 2, 0.05, 0],
      k: ['Mean momentum', 1, 8, 0.1, 5],
    },
    presets: {
      'Minimum spread': {},
      Squeezed: { dx: 0.25 },
      Correlated: { chirp: 2, dx: 1.2 },
      Superposition: { parts: 1 },
    },
    eq: '[Δx] [Δp] = [ħ] √(1 + [q]²) / 2<br>[Δx] [Δp] ≥ [ħ] / 2',
    symbols: {
      Δx: 'Position deviation|length|The two cyan dots mark one standard deviation either side of the mean. Bringing them together requires more wave numbers.',
      Δp: 'Momentum deviation|momentum|The amber dots show the spread about the mean. Changing this width reciprocally changes position spread at fixed chirp.',
      ħ: 'Reduced Planck constant|J s|h divided by 2π converts wave number into momentum. It sets the floor of the displayed product. Here ħ = 1.',
      q: 'Chirp|dimensionless|A quadratic phase makes local wave number vary with position. It broadens the amber curve without changing the cyan envelope.',
    },
    notes: [
      'A single wavelength stretches everywhere. Many wavelengths can line up in one region and cancel elsewhere. Localization costs bandwidth even before anyone measures the state.',
      'In scaled units ħ = 1. The amplitude is proportional to exp[−(1−iq)x²/(4Δx²) + ikx]. Its Fourier transform is another Gaussian. Taking squared magnitudes gives the two normalized densities shown with independent vertical scales. Momentum is centered on k, so its horizontal axis reads p − k.|The upper helix plots real and imaginary components against position. Only an overall phase rotates. These are snapshots of a prepared state, without free propagation.|Sum of waves numerically integrates 161 plane waves over ±6Δp. The thin curves are 13 representative components with a common display gain. The cyan real sum is normalized to unit peak magnitude. Increase Δp to see cancellation away from the center.',
      'Start with zero chirp. Halve Δx and predict the new Δp. Then raise q. The phase gradient k + qx/(2Δx²) correlates position with momentum, giving a product above the bound.',
    ],
    sources: [['MIT · Gaussian wave packets', 'https://web.mit.edu/6.728/www/Q1.pdf']],
    draw: uncertainty,
  },
  3: {
    title: 'The Double-Slit Mystery',
    question: 'Can individual hits reveal that two paths were available?',
    kind: 'Fraunhofer',
    probe: inspect,
    hint: 'Drag along the detector to sample intensity',
    equations(p) {
      return p.mode ? '[I]/[I₀] = sinc²([a][q])<br>[q] = π[y] / ([λ][L])' : null
    },
    inputs: {
      mode: ['Paths', ['Two · coherent', 'Two · incoherent', 'One slit']],
      wave: ['Wavelength', 400, 720, 5, 525, ' nm'],
      gap: ['Slit spacing', 35, 100, 1, 75, ' µm'],
      slit: ['Slit width', 6, 30, 1, 18, ' µm'],
      distance: ['Detector', 0.6, 2.5, 0.05, 1.2, ' m'],
    },
    presets: {
      Interference: {},
      'Which path?': { mode: 1 },
      'Wide aperture': { slit: 30, gap: 60 },
      'Single slit': { mode: 2 },
    },
    eq: '[I]/[I₀] = sinc²([a][q]) cos²([d][q])<br>[q] = π[y] / ([λ][L])',
    symbols: {
      I: 'Intensity|W/m²|The detector samples this pattern after normalizing over the visible window. The line is the prediction.',
      'I₀': 'Central intensity|W/m²|Each mode is normalized to its own maximum. Total throughput is not compared.',
      a: 'Slit width|length|Increasing the opening narrows the diffraction envelope. The first zero is at λL/a.',
      d: 'Separation|length|The center spacing determines path difference. Increasing d crowds the coherent fringes together.',
      q: 'Spatial phase factor|m⁻¹|Multiplying q by width or separation turns geometry into phase. Here sinc(x) means sin(x)/x.',
      y: 'Screen coordinate|mm|Distance from the center line, shared by the intensity trace and the hit strip.',
      λ: 'Wavelength|nm|Longer waves require a greater path difference for a full cycle. Look at the growing gap between maxima.',
      L: 'Screen distance|m|For small angles y/L is the direction of observation. A more distant screen stretches the pattern.',
    },
    notes: [
      'Drag up and down the detector to read the normalized intensity. Try leaving the probe at a dark fringe while switching to incoherent paths. Tap beyond the detector to clear it.|Each hit leaves one mark. After many arrivals the empty bands reveal destructive interference. With a randomized path phase those dark bands fill in.',
      'The displayed product applies to identical coherent slits in the paraxial far field. Incoherent means averaging over a uniform relative phase, so the cross term vanishes. In that case and for one slit, omit cos² after normalization.|The arc sketch exaggerates the openings and slows the fronts. It is a propagation analogy, separate from the calculated detector. Hits are rejection samples conditional on landing within ±30 mm. The screen stores up to 30,000 events.',
      'Double the spacing. In the small-angle limit the fringe period is λL/d. Compare with the first zero at λL/a. The Fresnel estimate uses (a+d)²/(λL) for two slits or a²/(λL) for one, which should be much less than one. Here even the largest aperture stays below 0.071.',
    ],
    sources: [
      [
        'Vibrations and Waves · Two-slit diffraction',
        'https://sucourse.sabanciuniv.edu/plus/syllabusdownload.php?component=mod_folder&context=679659&filearea=content&filename=Vibrations_and_Waves.pdf&filepath=%2F&itemid=0&mimetype=application%2Fpdf#page=196',
      ],
      [
        'Handbook of Optics · Interference and interferometers',
        'https://fenix.ciencias.ulisboa.pt/downloadFile/844562369087948/Bass%20M%2C%20Handbook%20of%20Optics%20%283rd%20ed%29%2C%20Vol%20I%2C%20chapter%202%20%2B%203%2C%20Interference%20and%20Interferometers.pdf',
      ],
    ],
    draw: slits,
  },
  4: {
    title: 'Why Hot Objects Glow',
    probe: inspect,
    hint: 'Drag across the spectrum to sample radiance',
    question: 'Why does hotter light shift from red toward blue?',
    kind: 'Planck spectrum',
    inputs: {
      T: ['Temperature', 1200, 12000, 10, 5770, ' K'],
      rj: ['Classical curve', ['Hidden', 'Visible'], 1],
    },
    presets: { 'Sun-like': {}, 'Warm filament': { T: 2600 }, 'Blue star': { T: 11000 } },
    eq: '[B] = (2[h][c]² / [λ]⁵) /<br>(e<sup>[h][c] / ([λ][k][T])</sup> − 1)<br>[L] = [σ][T]⁴ / π',
    symbols: {
      B: 'Spectral radiance|W m⁻³ sr⁻¹|Power per projected area, solid angle and wavelength. The cyan curve follows this quantity with a rescaled vertical axis.',
      λ: 'Wavelength|m|Read in nm across the plot. The colored strip marks roughly 380–750 nm.',
      h: 'Planck constant|J s|Sets photon energy hc/λ. It makes high-frequency modes expensive, suppressing the left side.',
      c: 'Light speed|m/s|Converts wavelength to frequency c/λ and sets the scale of the emitted spectrum.',
      k: 'Boltzmann constant|J/K|Turns temperature into the thermal energy kT. Compare that energy with the cost of a photon.',
      T: 'Absolute temperature|K|Heating shifts the maximum to shorter wavelengths while increasing the total area.',
      L: 'Integrated radiance|W m⁻² sr⁻¹|Integrating the spectrum over all wavelengths gives the sidebar value. It grows as the fourth power of T.',
      σ: 'Stefan–Boltzmann constant|W m⁻² K⁻⁴|Links temperature to hemispherical exitance. Dividing by π gives radiance for an ideal diffuse emitter.',
    },
    notes: [
      'Drag across the graph and choose a wavelength. Change the temperature to compare the two predictions there. The probe reports radiance per nanometer. Tap elsewhere to clear it.|The oven can excite many long waves, but short waves demand larger energy packets. Their competition creates a peak. The visible band catches only part of this light.',
      'Ideal equilibrium blackbody. The amber classical limit 2ckT/λ⁴ agrees at long wavelengths and diverges at short wavelengths. Its peak is clipped by the graph. The integral uses the full analytical law.|The display normalizes the plot to the peak and approximates hue from three samples at 650, 530 and 450 nm. The glow and moving ticks cannot reproduce physical brightness or full spectral color.',
      'Compare 3000 K with 6000 K. Wien’s law halves the peak wavelength. Integrating with the substitution x = hc/(λkT) leaves a constant integral times T⁴, so the total radiance increases sixteenfold.',
    ],
    sources: [
      [
        'UC Santa Barbara · Spectrum of a radiating body',
        'https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/92.25.html',
      ],
    ],
    draw: thermal,
  },
}
