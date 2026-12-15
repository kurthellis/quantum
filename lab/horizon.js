import { optics } from './optics.js'
import {
  C,
  A,
  V,
  P,
  G,
  W,
  M,
  L,
  seq,
  scale,
  fmt,
  clamp,
  random,
  cos,
  sin,
  sqrt,
  min,
  max,
  TAU,
  exp,
  surface,
} from './draw.js'
// Radii in Schwarzschild radii, times in rs/c. Radial release at rest at infinity.
export const radiusKm = (mass) => 2.95325 * mass
export const lapse = (r) => sqrt(1 - 1 / r)
export const rain = (r0, t) => max(0, r0 ** 1.5 - 1.5 * t) ** (2 / 3)
export function distant(r0, r) {
  const F = (x) => (2 / 3) * x ** 1.5 + 2 * sqrt(x) + Math.log((sqrt(x) - 1) / (sqrt(x) + 1))
  return F(r0) - F(r)
}
function fall(d, s, p, t) {
  const { w, X, Y, H, top, label, graph, dot, line, rect, path } = d
  const x0 = 4,
    end = x0 ** 1.5 / 1.5,
    T = 1.65 * end,
    now = (p.offset + t * 0.69) % end
  const box = [w * 0.1, top + 0.14 * H, w * 0.79, H * 0.7],
    chart = graph(box, 0, 4.5, 0, T)
  const { px, py, at } = chart
  rect(px(0), py(T), px(1) - px(0), T * (py(0) - py(1)), P + '13')
  line(at(1, 0), at(1, T), P, 1.4, false, [4, 5])
  for (let i = 0; i <= 4; i++) label(i, px(i), py(0) + 15, W)
  for (let i = 0; i < T; i += 2) label(i, px(0) - 14, py(i), M)
  label('Radius  /  rₛ', X, py(0) + 38, W, 14)
  label('Time  /  (rₛ/c)', px(0), py(T) - 15, W, 13, 'left')
  label('Horizon', px(1) - 6, py(T) + 15, P, 12, 'right')
  const r = rain(x0, now)
  path(
    seq(321, (i) => at(rain(x0, (i / 320) * end), (i / 320) * end)),
    C,
    2.6,
  )
  path(
    seq(401, (i) => {
      const x = 1 + 3 * exp(-i * 0.03)
      return at(x, distant(x0, x))
    }).filter((point) => point[1] >= py(T)),
    A,
    2.3,
  )
  dot(at(r, now), 5, C)
  if (r > 1 && distant(x0, r) < T) dot(at(r, distant(x0, r)), 4, A)
  if (p.view === 2) {
    for (let i = 0.36; i <= 4.4; i += 0.47)
      for (let j = 0.6; j < T - 0.25; j += 1.1) {
        const v = -1 / sqrt(i)
        path(
          [at(i + 0.115 * (v - 1), j + 0.115), at(i, j), at(i + 0.115 * (v + 1), j + 0.115)],
          V + 'bd',
          1.5,
        )
      }
  }
  label('Free fall  τ', w * 0.44, top + 9, C, 13)
  label('Distant  t', w * 0.66, top + 9, A, 13)
  label(
    'r = ' + fmt(r) + ' rₛ    ·    τ = ' + fmt(now) + ' rₛ/c',
    X,
    top + H - 5,
    W,
    13,
    'center',
    'Consolas',
  )
  return [
    {
      'Rain time τ': fmt(now, 3),
      'Distant t': r > 1 ? fmt(distant(x0, r), 3) : 'No exterior t',
      Radius: fmt(r, 3) + ' rₛ',
      Horizon: fmt(radiusKm(p.mass)) + ' km',
    },
    'r/rₛ = (8 − 1.5 × ' +
      fmt(now, 3) +
      ')^(2/3) = ' +
      fmt(r, 3) +
      '   ·   1 rₛ/c = ' +
      fmt((radiusKm(p.mass) / 299792.458) * 1e6) +
      ' µs',
  ]
}
function exterior(d, s, p, t) {
  const { g, w, X, Y, H, top, project, label, glow, line, path, dot, clock } = d
  const scale = min(w * 0.081, H * 0.139),
    flat = p.view === 0
  const map = (r, theta, z = 0) =>
    project(
      (r * cos(theta)) / 6,
      (z + (flat ? 0 : 2 * sqrt(r - 1) - 2.5)) / 6,
      (r * sin(theta)) / 6,
      6 * scale,
      X,
      Y + (flat ? 0 : H * 0.03),
    )
  const ring = (r, count = 144) => seq(count + 1, (i) => map(r, (i * TAU) / count))
  const center = map(1, 0).map((x, i) => (x + map(1, Math.PI)[i]) / 2)
  const size = scale * s.camera.zoom
  const key = [w, H, s.camera.zoom, s.camera.yaw, s.camera.pitch, s.grid].join(',')
  if (s.cache.key === key) {
    g.drawImage(s.cache.frame, 0, 0, w, d.h)
  } else {
    glow(center, 5.3 * size, '#ff6327', 0.44)
    // Concentric outlines on the equatorial slice. In embedding view z is proper geometry.
    g.save()
    g.globalCompositeOperation = 'lighter'
    if (s.grid || !flat) {
      for (let i = 0; i < 64; i++) {
        const a = (i * TAU) / 64
        path(
          seq(65, (j) => map(1 + 5.2 * (j / 64) ** 2, a)),
          i % 4 ? C + '28' : C + '60',
          0.85,
        )
      }
      for (let i = 0; i < 40; i++) path(ring(1 + 5.2 * (i / 40) ** 2), C + '40', 0.8)
    }
    for (let i = 0; i < 135; i++) {
      const r = 1.02 + 4.6 * (i / 135) ** 1.8
      g.globalAlpha = 0.04 + 0.47 * exp(-1.9 * (r - 1)) * (0.6 + 0.35 * sin(i * 7))
      path(ring(r), i % 4 ? '#ff772a' : '#fff2c9', 1.35)
    }
    g.globalAlpha = 1
    const rng = random(771)
    for (let i = 0; i < 5500; i++) {
      const r = 1 + 4.8 * rng() ** 2,
        a = TAU * rng(),
        z = (rng() - 0.5) * (flat ? 0.082 : 0.017)
      const pt = map(r, a, z)
      g.fillStyle = i % 5 ? '#ff9955' : '#fff5cf'
      g.globalAlpha = rng() * 0.7
      g.fillRect(pt[0], pt[1], 1.25, 1.25)
    }
    g.restore()
    path(ring(1), A, 2.2, '#02030a')
    if (flat) {
      // Coordinate sphere, intentionally no ray-traced shadow or accretion physics.
      const rr = size / sqrt(max(0.1, 1 - (s.camera.zoom / 36) ** 2))
      const grd = g.createRadialGradient(X, Y, rr * 0.87, X, Y, rr * 1.72)
      for (const [u, c] of [
        [0, '#000104'],
        [0.13, '#050206'],
        [0.15, '#ffe09e'],
        [0.18, '#ff762cc9'],
        [0.29, '#fb4a1a59'],
        [1, '#ff622300'],
      ])
        grd.addColorStop(u, c)
      d.circle([X, Y], rr * 1.72, W, grd, 0)
      d.circle([X, Y], rr, '#ffcf86', '#010207', 1.4)
      label('rₛ', X, Y, A, 17)
    }
    const copy = surface(g.canvas.width, g.canvas.height)
    copy.drawImage(g.canvas, 0, 0)
    s.cache.frame = copy.canvas
    s.cache.key = key
  }
  for (const [r, c, side, name] of [
    [p.inner, C, -1, 'Clock A'],
    [p.outer, V, 1, 'Clock B'],
  ]) {
    const theta = (side === 1 ? 0 : Math.PI) + s.camera.yaw
    const q = map(r, theta)
    path(ring(r), c, 1.3, false, [3, 5])
    const R = min(w * 0.074, H * 0.096),
      x = X + side * w * 0.361,
      y = top + H * 0.235
    line([x, y + R], q, c + '88', 1, false, [3, 5])
    dot(q, 4, c)
    clock([x, y], R, t * lapse(r), c, name + '  ·  ' + fmt(r) + ' rₛ', 's')
  }
  label(
    flat ? 'Schwarzschild radius  ·  schematic' : 'Flamm embedding  ·  exterior equatorial space',
    X,
    top + H - 15,
    A,
    13,
  )
  label('At infinity   ' + t.toFixed(1) + ' s', X, top + 17, W, 14, 'center', 'Consolas')
}
function draw(d, s, p, t) {
  if (p.view === 4) optics(d, s, p, t, lapse)
  else if (p.view < 2) exterior(d, s, p, t)
  else return fall(d, s, p, t)
  const a = lapse(p.inner)
  return [
    {
      'A / infinity': fmt(a, 4),
      Horizon: fmt(radiusKm(p.mass)) + ' km',
      'B / infinity': fmt(lapse(p.outer), 4),
      'Redshift A → ∞': fmt(1 / a - 1, 4),
    },
    '√(1 − 1 / ' +
      p.inner +
      ') = ' +
      fmt(a, 4) +
      '  ·  1 rₛ/c = ' +
      fmt((radiusKm(p.mass) / 299792.458) * 1e6) +
      ' µs',
  ]
}
export const horizon = {
  20: {
    title: 'The Edge of Time',
    question: 'How much time passes on a clock held just outside the horizon?',
    camera: [-0.32, 0.34, 1],
    kind: 'Schwarzschild',
    orbit: 0,
    inputs: {
      view: [
        'Geometry',
        ['Horizon', 'Embedding', 'Rain coordinates', 'Compare times', 'Lensed disk'],
        4,
      ],
      mass: ['Mass', 1, 80, 1, 12, ' M☉'],
      inner: ['Clock A radius', 1.01, 4, 0.01, 1.18, ' rₛ'],
      outer: ['Clock B radius', 2, 6, 0.05, 4.6, ' rₛ'],
      offset: ['Fall time offset', 0, 5.33, 0.01, 0, ' rₛ/c'],
    },
    presets: {
      'Distant sky': {},
      'Near horizon': { view: 0 },
      'Spatial slice': { view: 1, inner: 1.55 },
      Crossing: { view: 2, offset: 4.3 },
      'Equal rates': { inner: 3, outer: 3 },
    },
    change(s, k) {
      if (k === 'offset') {
        s.t = 0
        if (s.p.view !== 3) s.p.view = 2
      }
      if ((k === 'inner' || k === 'outer') && [2, 3].includes(s.p.view)) s.p.view = 0
      document.querySelector('#iview').value = s.p.view
    },
    equations(p) {
      return [2, 3].includes(p.view)
        ? '[R] = (8 − 3[τ]/2)<sup>2/3</sup><br>d[t] / d[τ] = 1 / (1 − 1/[R])<br>[rₛ] = 2[G][M] / [c]²'
        : null
    },
    eq: '[rₛ] = 2[G][M] / [c]²<br>[dτ] / [dt] = √(1 − [rₛ] / [r])<br>1 + [z] = [dt] / [dτ]',
    symbols: {
      R: 'Falling radius|rₛ|Distance in horizon radii. The cyan marker starts at 4 and can cross 1. This is an areal coordinate.',
      τ: 'Infall proper time|rₛ/c|Time accumulated since crossing 4 rₛ, for a fall starting at rest at infinity. It stays finite at the horizon.',
      t: 'Exterior Schwarzschild time|rₛ/c|The amber curve uses the same radius while R > 1. Its slope diverges at R = 1 and the exterior time readout ends.',
      dτ: 'Proper time|seconds|Time measured locally on the held clock. Its ticks set the cyan readout. Each local observer experiences normal ticking.',
      rₛ: 'Schwarzschild radius|km|The horizon scales linearly with mass. Radii here are measured in multiples of this radius.',
      r: 'Areal radius|km|A circle at this radius has circumference 2πr. Both held clocks must stay outside the horizon.',
      z: 'Redshift to infinity|dimensionless|A wavelength received far away is stretched by 1 + z. Compare the reciprocal of A’s rate.',
      G: 'Gravitational constant|m³ kg⁻¹ s⁻²|Sets the coupling of mass to geometry. It enters the conversion from solar masses to the horizon size.',
      M: 'Central mass|kg|The slider uses solar masses. Double it and the same diagram spans twice the distance.',
      c: 'Vacuum light speed|m/s|Sets the conversion from length to time. In the falling chart each time unit equals rₛ/c.',
      dt: 'Distant time|seconds|Schwarzschild coordinate time coincides with proper time for a stationary observer at infinity. Compare with the two dials.',
    },
    notes: [
      'Carry two identical clocks to different radii, support them there and compare their ticks by radio. The deeper clock sends a lower frequency to infinity. Each works normally in its own surroundings.|Holding still requires ever more acceleration near the horizon. At or inside it there is no stationary clock. A freely falling clock crosses in finite proper time.|Distant sky traces rays backward to an ideal thin disk. The dark region is a shadow, larger than the horizon. Drag vertically to see the far side lifted above the hole. Switch to Horizon to see the actual clock positions. The two dials are independent held-clock readouts.',
      'Exact exterior Schwarzschild vacuum, zero spin and charge. Set dr = dθ = dφ = 0 in the metric to get the lapse for r > rₛ. Rings locate static radii. In Horizon and Embedding views the glow and flecks are decorative. This is a coordinate illustration, not a view through a telescope.|Embedding shows only the equatorial, constant Schwarzschild time spatial metric, with height 2√[rₛ(r − rₛ)]. The height is an auxiliary dimension. The Horizon sphere shows areal radius, not the optical shadow.|For Distant sky let u = rₛ/r and measure impact b in rₛ. We integrate u″ + u = 3u²/2 from u(0) = 0, u′(0) = 1/b by RK4 in orbital angle. We shade the first equatorial intersection between 3 and 10 rₛ, up to four half-turns. The ring guide marks the critical impact 3√3/2. Emissivity, asymmetry, color and bloom are artistic. No radiative transfer or observed clock signals are simulated.',
      'Switch to Rain coordinates. Lengths use rₛ and times rₛ/c. Start the plot at r = 4 on a geodesic falling from rest at infinity. Integrate dr/dτ = −1/√r to obtain r = (8 − 3τ/2)^(2/3). Painlevé–Gullstrand time equals proper time along that fall up to a constant. Violet marks show radial null slopes dr/dT = −1/√r ± 1 in these coordinates.|The amber curve uses a different vertical coordinate, Schwarzschild t, obtained from dt/dτ = 1/(1−1/r). It diverges at the horizon. The two dots mark the same event when both fit. This is a coordinate comparison, not the arrival times of photographs. Both plotted time coordinates are measured in rₛ/c. Use Fall time offset to inspect either side of the horizon. The chart always starts at four radii and repeats up to the singularity.',
    ],
    sources: [
      [
        'Real-time Interactive Gravitational Lensing · Orbital equation',
        'https://citeseerx.ist.psu.edu/document?doi=cdb4ca3a33c18c232f0307cda356ba34d5b7d37c&repid=rep1&type=pdf#page=5',
      ],
      [
        'Luminet · Image of a spherical black hole',
        'https://articles.adsabs.harvard.edu/pdf/1979A%26A....75..228L',
      ],
      ['Princeton · Schwarzschild geometry', 'https://assets.press.princeton.edu/chapters/s4-10772.pdf'],
      [
        'Hamilton · General Relativity, Black Holes and Cosmology',
        'https://jila.colorado.edu/~ajsh/courses/astr5770_25/grbook.pdf',
      ],
    ],
    draw,
  },
}
