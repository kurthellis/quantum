import {
  G,
  C,
  A,
  V,
  P,
  W,
  M,
  L,
  seq,
  fmt,
  surface,
  min,
  max,
  abs,
  clamp,
  sqrt,
  cos,
  sin,
  TAU,
} from './draw.js'
import { orbital, names } from './hydrogen.js'

function cloud(d, s, p, o) {
  const { g, w, H, X, Y, top, project, axes } = d,
    { cache, camera } = s
  const iso = p.mode === 2,
    slice = p.mode >= 3
  const size = min(w * 0.48, H * (iso ? 0.45 : [2, 5, 7, 11].includes(p.state) ? 0.465 : 0.565)),
    r = size / o.size
  const map = (x, y, z) => project(x / o.size, y / o.size, z / o.size, size)
  const width = Math.ceil(w),
    height = Math.ceil(H)
  if (cache.width !== width || cache.height !== height) {
    cache.layer = surface(width, height)
    cache.width = width
    cache.height = height
    cache.bins = new Float32Array(width * height * 2)
    cache.image = cache.layer.createImageData(width, height)
  }
  const { layer, image, bins } = cache
  const rasterKey = [
    width,
    height,
    camera.zoom,
    p.light,
    p.mode,
    p.slice,
    p.state,
    p.level,
    ...(slice ? [] : [camera.yaw, camera.pitch]),
  ].join('/')
  if (cache.rasterKey !== rasterKey) {
    cache.rasterKey = rasterKey
    bins.fill(0)
    if (slice) {
      let peakRatio = 0
      const off = (p.slice * o.size) / 100
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const a = (x - X) / r / camera.zoom,
            b = (H / 2 - y) / r / camera.zoom
          const val =
            p.mode === 3 ? o.psi(a, off, b) : p.mode === 4 ? o.psi(a, b, off) : o.psi(off, a, b)
          const ratio = (val / o.maxPsi) ** 2
          peakRatio = max(peakRatio, ratio)
          bins[2 * (y * width + x) + (val < 0 ? 1 : 0)] = 12 * ratio
        }
      cache.nodePlane = p.slice === 0 && peakRatio < 1e-24
    } else {
      const pts = (cache.points ??= iso ? o.iso(p.level / 100) : o.sample(w < 600 ? 75000 : 128000))
      const { yaw, pitch, zoom } = camera,
        sy = sin(yaw),
        cy = cos(yaw),
        sp = sin(pitch),
        cp = cos(pitch)
      for (let i = 0; i < pts.length; i += 4) {
        const x = pts[i],
          y = pts[i + 1],
          z = pts[i + 2],
          a = cy * z - sy * x
        const dep = a * cp + y * sp,
          den = 1 - (dep * zoom) / (6 * o.size)
        if (den <= 0) continue
        const f = (zoom * r) / den,
          xx = X + (cy * x + sy * z) * f,
          yy = H / 2 - (cp * y - sp * a) * f
        const u = xx | 0,
          v = yy | 0
        if (xx < 0 || u >= width - 1 || yy < 0 || v >= height - 1) continue
        const j = 2 * (v * width + u) + (pts[i + 3] < 0 && p.mode !== 1 ? 1 : 0)
        const dx = xx - u,
          dy = yy - v,
          k = (iso ? 2 : 1) * clamp(1.3 + dep / o.size, 0.3, 2.1)
        bins[j] += k * (1 - dx) * (1 - dy)
        bins[j + 2] += k * dx * (1 - dy)
        bins[j + 2 * width] += k * (1 - dx) * dy
        bins[j + 2 * width + 2] += k * dx * dy
      }
    }
    const data = image.data
    for (let j = 0, i = 0; j < bins.length; j += 2, i += 4) {
      const a = bins[j],
        b = bins[j + 1],
        v = ((a + b) * p.light) / (w < 600 ? 190 : 154)
      if (v === 0) {
        data[i + 3] = 0
        continue
      }
      const t = b / (a + b),
        k = v / (v + 1.7),
        shine = clamp((v - 3) / 15)
      data[i] = k * (30 + 420 * t) + 100 * shine
      data[i + 1] = k * (326 - 152 * t) + 88 * shine
      data[i + 2] = k * (510 - 449 * t) + 110 * shine
      data[i + 3] = 255 * clamp(min(i / 4 / width, height - i / 4 / width) / 36)
    }
    layer.putImageData(image, 0, 0)
    if (
      !cache.halo ||
      cache.halo.canvas.width !== Math.ceil(width / 5) ||
      cache.halo.canvas.height !== Math.ceil(height / 5)
    )
      cache.halo = surface(Math.ceil(width / 5), Math.ceil(height / 5))
    const halo = cache.halo
    halo.clearRect(0, 0, width, height)
    halo.drawImage(layer.canvas, 0, 0, halo.canvas.width, halo.canvas.height)
  }
  const halo = cache.halo
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.66
  g.drawImage(halo.canvas, 0, top, width, height)
  g.globalAlpha = 1
  g.drawImage(layer.canvas, 0, top)
  g.restore()
  if (slice && cache.nodePlane) {
    d.label('Nodal plane  ·  ψ = 0', X, Y - 14, V, 19)
    d.label('Move the section offset to either side.', X, Y + 17, W, 13)
  }
  if (s.probe !== undefined) {
    const r = o.size * 1.25 * s.probe
    if (slice) {
      const a = (p.slice / 100) * o.size
      if (r > abs(a)) d.circle([X, Y], (camera.zoom * size * sqrt(r * r - a * a)) / o.size, G + 'b0')
    } else {
      d.mesh(
        (u, v) =>
          map(
            r * sin(v * Math.PI) * cos(TAU * u),
            r * cos(v * Math.PI),
            r * sin(v * Math.PI) * sin(TAU * u),
          ),
        24,
        14,
        G,
        0.32,
      )
    }
  }
  if (!slice && p.nodes) {
    // The selected real harmonics have |m| meridian planes and
    // l−|m| cones (including the equator) in addition to spherical zeros.
    const edge = 0.67 * o.size
    for (const [a] of o.peaks.slice(1)) {
      d.mesh(
        (u, v) =>
          map(
            a * sin(v * Math.PI) * cos(TAU * u),
            a * cos(v * Math.PI),
            a * sin(v * Math.PI) * sin(TAU * u),
          ),
        20,
        12,
        G,
        0.44,
      )
    }
    const j = abs(o.m)
    for (let i = 0; i < j; i++) {
      const phi = (Math.PI * (i + (o.m > 0 ? 0.5 : 0))) / j
      d.mesh(
        (u, v) =>
          map(edge * (2 * u - 1) * cos(phi), edge * (v - 0.5) * 1.8, edge * (2 * u - 1) * sin(phi)),
        10,
        9,
        V,
        0.52,
      )
    }
    const conical = [
      [],
      [0],
      o.l === 3 ? [-1 / sqrt(5), 1 / sqrt(5)] : [-1 / sqrt(3), 1 / sqrt(3)],
      [-sqrt(0.6), 0, sqrt(0.6)],
    ]
    for (const u of conical[o.l - j]) {
      const h = sqrt(1 - u * u)
      d.mesh(
        (a, v) => map(edge * v * h * cos(TAU * a), edge * v * u, edge * v * h * sin(TAU * a)),
        24,
        8,
        V,
        0.48,
      )
    }
    d.label('Radial ' + (o.n - o.l - 1), w * 0.87, top + 18, G, 13)
    d.label('Angular ' + o.l, w * 0.87, top + 40, V, 13)
  }
  if (!slice && camera.zoom < 1.5) axes(map, o.size * 0.71, ['x', 'z', 'y'])
  else if (s.grid) {
    d.line([0.12 * w, Y], [0.88 * w, Y], L)
    d.line([X, top + 20], [X, top + H - 20], L)
  }
}

function hydrogen(d, s, p) {
  const { w, X, Y, H, top, label, graph, dot, line, rect } = d
  const o = (s.cache.orb ??= orbital(p.state))
  cloud(d, s, p, o)
  const left = w * 0.042,
    base = top + H
  const small = w < 650
  const u = min(w * 0.26, 238),
    v = min(76, 0.13 * H),
    y = base - v - 16
  rect(left - 7, y - 24, u + 15, v + 44, '#050912ad')
  const chart = graph([left, y, u, v], 0, o.size * 1.25, 0, o.peak * 1.08)
  chart.plot(o.P, C, 1.7, true)
  s.probeBox = { left, y, u, v }
  if (s.probe !== undefined) {
    const r = o.size * 1.25 * s.probe
    line(chart.at(r, 0), chart.at(r, o.peak), G, 1.5)
    dot(chart.at(r, o.P(r)), 3, G)
    const x = left + u + 20
    rect(x - 5, base - 55, 148, 54, '#050912ce')
    label(fmt(r) + ' a₀', x, base - 42, G, 12, 'left')
    label(fmt(o.enclosed(r) * 100, 1) + '% inside', x, base - 21, W, 13, 'left')
  }
  label(small ? 'P(r)' : 'P(r)  ·  Drag to probe radius', left, y - 12, W, 12, 'left')
  for (const [a] of o.peaks.slice(1)) line(chart.at(a, 0), chart.at(a, o.peak), A, 1, false, [2, 3])
  dot(chart.at(o.peakR, o.peak), 2.7)
  label('0', left, y + v + 12, M, 11, 'left')
  label(fmt(o.size * 1.25, 1) + ' a₀', left + u, y + v + 12, M, 11, 'right')
  const info = 'n = ' + o.n + '    ℓ = ' + o.l + '    m = ' + o.m
  label(info, left, top + 15, W, 14, 'left', 'Consolas')
  if (p.mode !== 1) {
    dot([left + 4, top + 43], 3, C)
    label('+ phase', left + 14, top + 43, C, 12, 'left')
    dot([left + 4, top + 65], 3, A)
    label('− phase', left + 14, top + 65, A, 12, 'left')
  }
  if (p.mode >= 3 && s.probe === undefined)
    label('Slice at ' + fmt((p.slice * o.size) / 100) + ' a₀', X, base - 10, W)
  return [
    {
      'Radial nodes': o.n - o.l - 1,
      'Angular nodes': o.l,
      'Peak radius': fmt(o.peakR) + ' a₀',
      State: names[p.state],
    },
    'n − ℓ − 1 = ' +
      o.n +
      ' − ' +
      o.l +
      ' − 1 = ' +
      (o.n - o.l - 1) +
      (o.n - o.l - 1 === 1 ? ' radial node' : ' radial nodes'),
  ]
}
export const atoms = {
  9: {
    title: 'The Secret Shapes of Electrons',
    question: 'Where would a measurement find the electron?',
    probe(s, x, y, start) {
      if (!s.probeBox) return false
      const { left, y: top, u, v } = s.probeBox
      if (start && (x < left - 7 || x > left + u + 7 || y < top - 12 || y > top + v + 10)) {
        if (s.probe !== undefined) {
          delete s.probe
          s.repaint()
        }
        return false
      }
      s.probe = clamp((x - left) / u)
      s.repaint()
      return true
    },
    kind: 'Hydrogen · 3D',
    camera: [-0.67, 1.18, 1],
    orbit: 0.075,
    inputs: {
      state: ['Orbital', names, 9],
      nodes: ['Nodes', ['Hidden', 'Show zeros']],
      mode: [
        'View',
        ['Phase cloud', 'Density cloud', 'Isodensity', 'xz section', 'xy section', 'yz section'],
      ],
      level: ['Isodensity', 0.1, 60, 0.1, 8, '%'],
      slice: ['Section offset', -80, 80, 1, 0, '%'],
      light: ['Exposure', 30, 230, 5, 105, '%'],
    },
    presets: {
      'Four lobes': {},
      'Radial node': { state: 1, mode: 3 },
      'Twin shells': { state: 5, mode: 2, level: 1 },
      'Ground state': { state: 0, mode: 1 },
      'Six petals': { state: 12 },
      Nodes: { state: 5, nodes: 1 },
    },
    change(s, k) {
      if (k === 'state') delete s.probe
      if (k === 'state' || k === 'mode') s.camera.pitch = [9, 10, 12].includes(s.p.state) ? 1.18 : 0.22
      if (k === 'nodes' && s.p.nodes && s.p.mode >= 3) s.p.mode = 0
      if (k === 'level') s.p.mode = 2
      if (k === 'slice' && s.p.mode < 3) s.p.mode = 3
      document.querySelector('#imode').value = s.p.mode
    },
    eq: '[ψ] = [R]([r]) [Y]([θ], [φ])<br>[ρ] = |[ψ]|²   ·   [P]([r]) = [r]² |[R]|²<br>[N] = [n] − [ℓ] − 1',
    symbols: {
      ψ: 'Wavefunction|a₀⁻³ᐟ²|The amplitude at a point. Cyan and amber mark opposite signs of a real orbital at a common instant. Squaring removes this sign.',
      R: 'Radial amplitude|a₀⁻³ᐟ²|The distance factor changes sign across spherical nodes. Compare 1s with 2s in section.',
      r: 'Radius|Bohr radii a₀|Distance from the nucleus, not an orbit radius. One a₀ is about 52.9 pm. Read it across the inset.',
      Y: 'Real spherical harmonic|dimensionless|Sets the lobes and angular zeros. For nonzero order the real forms mix equal and opposite magnetic quantum numbers.',
      θ: 'Polar angle|radians|Measured from z. It controls the latitude dependence of the lobes.',
      φ: 'Azimuth|radians|Angle around z. Rotating the view reveals the sine or cosine lobes.',
      ρ: 'Probability density|a₀⁻³|Probability per volume. Cloud points sample this density. A section displays the local density with compressed brightness.',
      P: 'Radial probability density|a₀⁻¹|Probability per radial interval. A larger shell contains more volume, giving the factor r² in the inset.',
      N: 'Radial nodes|count|Spherical surfaces where R vanishes at positive finite radius. Look for minima in the plot.',
      n: 'Principal quantum number|integer|Sets the energy and typical size. Framing adjusts with n, so compare the radius scale.',
      ℓ: 'Angular momentum number|integer|The s, p, d and f families have 0, 1, 2 and 3 angular nodes. At fixed n, adding one trades a radial node for an angular one.',
    },
    notes: [
      'Think of the cloud as a record of many detections on identically prepared atoms. Each experiment contributes just one dot. Rotate it to see how the lobes fit together.|The signs are phases, not electric charges. Opposite amplitudes can cancel. Nothing here follows an electron around a path.',
      'Analytical nonrelativistic hydrogen with a fixed proton. The normalized radial function uses associated Laguerre polynomials. Real spherical harmonics use m > 0 for cosine and m < 0 for sine. These labels specify real combinations, not definite signed Lz except at zero.|The cloud uses a numerical radial CDF and angular rejection sampling. Points stay fixed while the camera turns. Isodensity samples roots of ρ as a percentage of its maximum. Section offset is a percentage of the framing radius. Glow and exposure are cosmetic. A projection can hide nodes. Show zeros overlays radial nodes in green and angular nodes in violet on the 3D views. Each guide shows only a finite patch of the zero set.',
      'Predict which is larger for 1s, the density at the nucleus or a little way out. Now compare the section with the radial peak. Drag across the radial inset. A green sphere encloses the reported probability. Click elsewhere to clear the probe. Integrating ρ over angles multiplies the normalized radial factor by r², so P(0) vanishes even for 1s.|Try 3p. Move the slice or lower the surface level to reveal the inner lobe. A slice lying on a nodal plane is completely dark.',
    ],
    sources: [
      [
        'Delaware · Orbital building blocks',
        'https://www1.udel.edu/pchem/C444/spLectures2009/04212009/04212009b.pdf',
      ],
      [
        'University of Washington · Hydrogen wavefunctions',
        'https://faculty.washington.edu/seattle/physics441/reading%202011/hydrogen-griffiths.pdf#page=9',
      ],
      [
        'Georgia State · Hydrogen radial probabilities',
        'https://www.hyperphysics.phy-astr.gsu.edu/hbase/hydwf.html',
      ],
    ],
    draw: hydrogen,
  },
}
