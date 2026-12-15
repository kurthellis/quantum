import {
  C,
  A,
  V,
  W,
  L,
  M,
  P,
  G,
  PI,
  TAU,
  abs,
  min,
  max,
  sin,
  cos,
  sqrt,
  fmt,
  seq,
  clamp,
  hypot,
  add,
  scale,
  surface,
  exp,
  random,
} from './draw.js'
import { drop, tensor, bend, kpc, lens } from './physics.js'
function tides(d, s, p, t) {
  const { w, H, top, X, Y, label, project, line, path, dot, mesh, arrow, rect } = d
  const stop = ((0.88 * PI) / 2) * sqrt((p.r - p.size) ** 3 / (2 * p.mu))
  const q = (s.offset ?? 0) + t * 0.48,
    time = min(1, (q / stop) % 1.22) * stop
  const r = drop(p.r, p.mu, time)
  const radial = (drop(p.r + p.size, p.mu, time) - drop(p.r - p.size, p.mu, time)) / (2 * p.size)
  const transverse = drop(hypot(p.r, p.size), p.mu, time) / hypot(p.r, p.size)
  if (!p.lab) {
    const map = (...v) => project(...scale(v, 0.39 / p.size))
    const point = (u, v) => {
      const vec = [p.r + p.size * cos(v), p.size * sin(v) * cos(u), p.size * sin(v) * sin(u)]
      const initial = hypot(...vec),
        item = scale(vec, drop(initial, p.mu, time) / initial)
      return map(item[0] - r, item[1], item[2])
    }
    if (s.grid)
      mesh(
        (u, v) =>
          map(
            p.size * cos(PI * v),
            p.size * sin(PI * v) * cos(TAU * u),
            p.size * sin(PI * v) * sin(TAU * u),
          ),
        18,
        12,
        M,
        0.25,
      )
    for (let j = 0; j <= 20; j++) {
      const a = (j / 20) * PI
      const row = seq(49, (i) => point((i * TAU) / 48, a)),
        k = abs(cos(a)) > 0.61 ? C : A
      path(row, k + '55', 1)
      for (let i = 0; i < 48; i++) dot(row[i], 1.5, k)
    }
    dot([X, Y], 4, W)
    // The direction to the source is −x in the falling frame.
    // Show the rotated projection at a fixed location, even when zoomed in.
    const { yaw, pitch } = s.camera
    const dx = -cos(yaw),
      dy = sin(yaw) * sin(pitch),
      dz = sin(yaw) * cos(pitch)
    const cx = w * 0.15,
      cy = top + H * 0.155,
      radius = min(w * 0.084, H * 0.072)
    if (hypot(dx, dy) > 0.15) {
      arrow([cx - dx * radius, cy - dy * radius], [cx + dx * radius, cy + dy * radius], V, 2)
    } else {
      d.circle([cx, cy], 8, V)
      if (dz > 0) dot([cx, cy], 2, V)
      else {
        line([cx - 5, cy - 5], [cx + 5, cy + 5], V, 2)
        line([cx - 5, cy + 5], [cx + 5, cy - 5], V, 2)
      }
    }
    label('Toward mass', cx, top + H * 0.04, V)
    label('t = ' + fmt(time) + ' s', w * 0.797, top + 0.1 * H, W, 15)
    label('Radial stretch', w * 0.35, top + 0.938 * H, C, 14)
    label('Lateral squeeze', w * 0.66, top + 0.938 * H, A, 14)
  } else {
    const a = p.mu / p.r ** 2,
      tau = (t * 0.5) % sqrt(0.8 / a),
      dy = 0.5 * a * tau * tau
    for (let i = 0; i < 2; i++) {
      const x = w * (i ? 0.72 : 0.28),
        y = top + H * 0.27,
        b = w * 0.27,
        h = H * 0.485
      rect(x - b / 2, y, b, h, '#102039ab')
      path(
        [
          [x - b / 2, y],
          [x + b / 2, y],
          [x + b / 2, y + h],
          [x - b / 2, y + h],
          [x - b / 2, y],
        ],
        i ? C : A,
        2,
      )
      if (s.grid)
        for (let k = 1; k < 10; k++)
          line([x - b / 2, y + (h * k) / 10], [x - b * 0.41, y + (h * k) / 10], M)
      label(i ? 'Free fall' : 'Accelerating up', x, y - 26, i ? C : A, 15)
      for (const side of [-1, 1]) {
        const x0 = x + side * b * 0.21,
          base = y + h * 0.32
        line([x0, base], [x0, base + h * dy * 1.55], L, 1, false, [3, 4])
        dot([x0, base + (i ? 0 : h * dy * 1.55)], 5, i ? C : A)
      }
      label(i ? 'Weightless' : 'Relative drop', x, y + h + 28, W, 13)
    }
    label('Local uniform-field limit   ·   ' + fmt(a, 3) + ' m/s²', X, top + H * 0.94, M)
  }
  return p.lab
    ? [
        {
          'Free lab': '0 m/s²',
          'Lift drop':
            fmt(0.5 * (p.mu / p.r ** 2) * ((t * 0.5) % sqrt((0.8 * p.r ** 2) / p.mu)) ** 2, 3) + ' m',
          'Lift acceleration': fmt(p.mu / p.r ** 2, 3),
          Tides: 'Ignored',
        },
        'g = ' + p.mu + ' / ' + p.r + '² = ' + fmt(p.mu / p.r ** 2, 4) + ' m/s²',
      ]
    : [
        {
          'Radial ratio': fmt(radial, 3),
          Transverse: fmt(transverse, 3),
          'Center radius': fmt(r, 3) + ' m',
          'Tidal scale': fmt(p.mu / r ** 3, 4) + ' s⁻²',
        },
        'μ / r³ = ' + p.mu + ' / ' + fmt(r, 3) + '³ = ' + fmt(p.mu / r ** 3, 4) + ' s⁻²',
      ]
}
function tensors(d, s, p, t) {
  const { w, H, top, project, mesh, label, line, dot, arrow, path } = d
  const theta = (p.deg * PI) / 180,
    phi = (p.vec * PI) / 180
  const [xx, xy, yy] = tensor(p.a, p.b, theta)
  const v = [cos(phi), sin(phi), 0],
    Tv = [v[0] * p.a, v[1] * p.b, 0]
  const map = (...vec) =>
    project(...scale(vec, 0.48), min(w * 0.316, H * 0.48), w * 0.37, top + H * 0.46)
  const o = map(0, 0, 0)
  mesh(
    (u, q) => map(p.a * sin(PI * q) * cos(TAU * u), p.b * sin(PI * q) * sin(TAU * u), p.c * cos(PI * q)),
    44,
    26,
    C,
    0.34,
  )
  for (const [vec, name, k] of [
    [[p.a, 0, 0], 'λ₁', C],
    [[0, p.b, 0], 'λ₂', A],
    [[0, 0, p.c], 'λ₃', V],
  ]) {
    const b = map(...vec)
    line(map(...scale(vec, -1)), b, k, 1.8)
    dot(b, 3, k)
    label(name, b[0] + 10, b[1] - 9, k, 14)
  }
  if (s.grid)
    for (let i = 0; i <= 1; i++) {
      const angle = theta + (PI / 2) * i,
        vec = [1.86 * cos(angle), 1.86 * sin(angle), 0],
        b = map(...vec)
      line(map(...scale(vec, -1)), b, W, 1.4, false, [5, 5])
      label(i ? 'y′' : 'x′', b[0] + 10, b[1], W, 16)
    }
  arrow(o, map(...v), G, 2.7)
  arrow(o, map(...Tv), P, 2.7)
  label('v', w * 0.275, top + 0.925 * H, G, 17)
  label('Tv', w * 0.432, top + 0.925 * H, P, 17)
  const cx = w * 0.785,
    cy = top + H * 0.377,
    dx = w * 0.061
  label('T′ = Qᵀ T Q', cx, cy - 72, W, 18, 'center', 'Georgia')
  for (const [i, row] of [
    [0, [xx, xy, 0]],
    [1, [xy, yy, 0]],
    [2, [0, 0, p.c]],
  ]) {
    row.forEach((n, j) =>
      label(
        n.toFixed(2),
        cx + (j - 1) * dx,
        cy + (i - 1) * 28,
        i === j ? [C, A, V][i] : M,
        min(15, w * 0.015),
        'center',
        'Consolas',
      ),
    )
  }
  for (let f of [-1, 1]) {
    const x = cx + 1.52 * dx * f
    path(
      [
        [x - 6 * f, cy - 43],
        [x, cy - 43],
        [x, cy + 43],
        [x - 6 * f, cy + 43],
      ],
      M,
      1.5,
    )
  }
  label('v′ in rotated axes', cx, cy + 85, M)
  label('(' + fmt(cos(phi - theta)) + ', ' + fmt(sin(phi - theta)) + ', 0)', cx, cy + 109, G, 14)
  const norm = v[0] * Tv[0] + v[1] * Tv[1]
  return [
    { 'λ₁': p.a, 'λ₂': p.b, 'λ₃': p.c, vᵀTv: fmt(norm, 4) },
    'T′₁₂ = (' + p.b + ' − ' + p.a + ') sin θ cos θ = ' + fmt(xy, 3),
  ]
}

function sky(p) {
  const { R, M: mass, u, plus, minus } = lens(p)
  const size = 560,
    ctx = surface(size, size),
    img = ctx.createImageData(size, size)
  const rng = random(814),
    extent = max(1.63 * R, abs(plus) * 1.2, abs(minus) * 1.2)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((2 * i) / size - 1) * extent,
        y = ((2 * j) / size - 1) * extent,
        b = hypot(x, y)
      if (b < (1000 * 2.95325 * mass) / kpc) continue
      // Inverse thin-lens map. Surface brightness is conserved.
      const f = 1 - (R / b) ** 2,
        sx = ((x * f - u) * 1400) / p.D,
        sy = (y * f * 1400) / p.D
      const r = hypot(sx, sy / 0.65),
        a = Math.atan2(sy / 0.65, sx)
      const light = exp(-r / 0.65) * (0.32 + 0.68 * cos(a + 4.8 * r) ** 6) * (0.61 + 0.86 * rng())
      const core = exp((-r * r) / 0.022)
      const idx = (j * size + i) * 4
      img.data[idx] = 130 * light + 440 * core
      img.data[idx + 1] = 422 * light + 310 * core
      img.data[idx + 2] = 735 * light + 240 * core
      img.data[idx + 3] = min(255, light * 5000 + core * 255)
    }
  ctx.putImageData(img, 0, 0)
  // Reference knots in the same source plane. Map both image roots
  // and use the inverse lens Jacobian for a first-order shape estimate.
  const unit = size / (2 * extent)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 2450; i++) {
    const a = rng() * TAU,
      delta = (sqrt(rng()) * 22 * p.D) / 1400,
      bright = rng() ** 6
    const q = sqrt(delta * delta + 4 * R * R)
    for (const b of [(delta + q) / 2, (delta - q) / 2]) {
      if (abs(b) > extent * 0.99 || abs(b) < (1000 * 2.95325 * mass) / kpc) continue
      const f = (R / b) ** 2,
        dr = 1 / (1 + f),
        dt = 1 / abs(1 - f)
      const rad = ((0.4 + bright * 1.6) * unit * p.D) / 70000
      ctx.globalAlpha = (0.18 + 0.77 * bright) * clamp((extent - abs(b)) / (extent * 0.19))
      ctx.fillStyle = i % 4 ? C : A
      ctx.beginPath()
      ctx.ellipse(
        size / 2 + b * unit * cos(a),
        size / 2 + b * unit * sin(a),
        min(3, rad * dr),
        min(13, rad * dt),
        a,
        0,
        TAU,
      )
      ctx.fill()
    }
  }
  ctx.restore()
  return { canvas: ctx.canvas, extent }
}
function lensing(d, s, p, t) {
  const { w, H, top, X, Y, g, label, project, glow, path, line, dot, circle, mesh } = d
  const { R, plus, minus, M: mass, Ds, u } = lens(p),
    angle = bend(mass, p.b * kpc)
  const layer = (s.cache.sky ??= sky(p))
  const only = p.mode === 1,
    cx = only ? X : w * 0.73,
    cy = only ? Y : top + H * 0.456,
    r = min(w * (only ? 0.41 : 0.218), H * 0.421) * (only ? s.camera.zoom : 1)
  if (!only) {
    const extent = max(abs(plus), abs(minus), R * 1.6, abs(p.source), p.b)
    const map = (z, x, y = 0) =>
      project(
        (z / 700 - 1) * 0.945,
        (x / extent) * 0.61,
        (y / extent) * 0.61,
        min(w * 0.236, H * 0.4),
        w * 0.267,
        top + H * 0.48,
      )
    const observer = map(0, 0),
      source = map(Ds, p.source),
      center = map(p.D, 0)
    if (s.grid) {
      mesh((i, j) => map(p.D, (i - 0.5) * 2.3 * extent, (j - 0.5) * 2.3 * extent), 10, 10, M, 0.25)
      line(map(0, 0), map(Ds, 0), M, 1, false, [5, 5])
    }
    glow(center, 40, A, 0.8)
    dot(center, 5, A)
    for (const [x, k] of [
      [plus, C],
      [minus, V],
      [p.b, P],
    ]) {
      const test = k === P
      const target = ((x - (R * R) / x) * Ds) / p.D
      const length =
        test && abs(target) > extent ? clamp((Math.sign(target) * extent - x) / (target - x)) : 1
      const end = test ? map(p.D + (Ds - p.D) * length, x + (target - x) * length) : source,
        mid = map(p.D, x)
      path([observer, mid, end], k, 1.9, false, k === P ? [5, 5] : [])
      const q = (t * 0.32) % 1,
        at =
          q < p.D / Ds
            ? map(q * Ds, (x * q * Ds) / p.D)
            : add(mid, scale(add(end, scale(mid, -1)), (q * Ds - p.D) / (Ds - p.D)))
      dot(at, 2.8, k)
    }
    dot(observer, 3, W)
    dot(source, 4, C)
    label('Eye', observer[0], observer[1] + 19, W, 13)
    label('Source', source[0], source[1] - 19, C, 13)
    label('Ray construction', w * 0.247, top + 0.084 * H, W, 14)
    label('Test ray  ·  ' + fmt(angle * 206265, 3) + '″', w * 0.247, top + 0.855 * H, P, 13)
  }
  const unit = r / layer.extent
  g.drawImage(layer.canvas, cx - r, cy - r, r * 2, r * 2)
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.35
  g.drawImage(layer.canvas, cx - r - 0.75, cy - r - 0.75, 2 * r + 1.5, 2 * r + 1.5)
  g.restore()
  glow([cx, cy], r * 0.31, A, 0.85)
  dot([cx, cy], 3, A)
  if (s.grid) {
    circle([cx, cy], R * unit, A + '87', false, 1)
    for (const [x, k] of [
      [plus, C],
      [minus, V],
    ])
      circle([cx + x * unit, cy], 8, k)
    circle([cx + u * unit, cy], 4, M)
  }
  label(
    (w < 600 ? 'θᴱ = ' : 'Observer sky  ·  θᴱ = ') + fmt((R / p.D) * 206.265, 3) + '″',
    cx,
    top + H * 0.916,
    A,
    14,
  )
  return [
    {
      'Image +': fmt(plus, 3) + ' kpc',
      'Einstein radius': fmt(R, 3) + ' kpc',
      'Image −': fmt(minus, 3) + ' kpc',
      'Test bend': fmt(angle * 206265, 3) + '″',
    },
    'α = 4GM / bc² = ' + fmt(angle, 6) + ' rad',
  ]
}
export const gravity = {
  17: {
    title: 'When Gravity Becomes Geometry',
    question: 'Can nearby objects detect gravity while each falls freely?',
    kind: 'Newtonian tides',
    camera: [-0.43, 0.27, 1],
    inputs: {
      lab: ['Experiment', ['Falling swarm', 'Local elevators']],
      mu: ['GM', 5, 80, 1, 28, ' m³/s²'],
      r: ['Release radius', 4, 12, 0.1, 6, ' m'],
      size: ['Swarm radius', 0.05, 0.45, 0.01, 0.25, ' m'],
    },
    presets: {
      'Radial stretch': {},
      'Strong gradient': { r: 4, mu: 64, size: 0.44 },
      'Tiny lab': { lab: 1 },
    },
    action: [
      'Release again',
      (s) => {
        s.t = 0
      },
    ],
    equations(p) {
      return p.lab ? '[g] = [μ] / |[r]|²<br>[h] = [g] [t]² / 2' : null
    },
    eq: '[a] = −[μ][r] / |[r]|³<br>[δa] ≈ [μ] (2[ξᵣ] − [ξₜ]) / |[r]|³',
    symbols: {
      g: 'Uniform acceleration|m/s²|The local field magnitude at release. The left cabin accelerates upward at this rate. The sketch ignores gradients.',
      h: 'Drop relative to the lift|m|In the accelerating frame the beads appear to fall. On the right, the cabin and beads share the same free fall.',
      t: 'Elapsed time|s|The interval since release in this repeating local experiment. Double this interval and the separation from the release point quadruples.',
      ξᵣ: 'Radial separation|m|The component of a small displacement along the direction to the center. The cyan ends separate.',
      ξₜ: 'Transverse separation|m|The component across the field. Its negative tidal acceleration squeezes the amber belt.',
      a: 'Free-fall acceleration|m/s²|All particles accelerate toward the same source, but from different radii and directions.',
      δa: 'Relative acceleration|m/s²|Subtract the central acceleration. A uniform contribution cancels, leaving a gradient across the swarm.',
      μ: 'Gravitational parameter|m³/s²|Newton’s G times source mass. It controls the strength and time scale of the fall.',
      r: 'Radius vector|m|From the point source to a test particle. The central distance shrinks while the gradient grows.',
    },
    notes: [
      'In a falling elevator an object floats beside you. Make that elevator large enough and the directions toward the planet differ across it. The swarm stretches along the fall and narrows sideways.',
      'Each point starts at rest on a small sphere. For Newtonian point gravity, r = r₀ cos²η with t = √(r₀³/2μ)(η + sin η cos η). Bisection inverts time. Subtracting the falling center reveals relative motion. The translucent grid marks the initial shape. The direction arrow turns with the camera. A dot inside a circle indicates toward you, a cross away from you. The loop stops before collision.|The second equation is the first-order tidal approximation. General relativity describes relative acceleration of neighboring geodesics with spacetime curvature. This experiment models the Newtonian limit, without solving Einstein’s equations.',
      'Compare the local elevators. In a uniformly accelerating lift in empty space, released objects drop by gt²/2 relative to the floor, just as in a supported laboratory in a uniform gravitational field. In the freely falling lab they float. Both sketches neglect gradients.|Return to the swarm and halve release radius. The initial tidal coefficient increases eightfold. How much survives as the lab shrinks?',
    ],
    sources: [
      [
        'Rice · Free fall from rest',
        'https://www.ruf.rice.edu/~baring/astr350/astr350_2021_lec_1028.pdf#page=4',
      ],
      [
        'UC San Diego · Tides and the tidal tensor',
        'https://courses.physics.ucsd.edu/2019/Winter/physics141/Lectures/Lecture14/renaud_thesis.pdf#page=32',
      ],
      [
        'Hamilton · General relativity',
        'https://jila.colorado.edu/~ajsh/courses/astr5770_25/grbook.pdf',
      ],
    ],
    draw: tides,
  },
  18: {
    title: 'What on Earth Is a Tensor?',
    question: 'Can every entry change while the physical relationship stays put?',
    kind: 'Basis rotation',
    camera: [-0.57, 0.25, 1],
    orbit: 0.038,
    inputs: {
      deg: ['Basis rotation', 0, 360, 1, 31, '°'],
      vec: ['Vector direction', 0, 360, 1, 67, '°'],
      a: ['Eigenvalue 1', 0.25, 1.85, 0.05, 1.7],
      b: ['Eigenvalue 2', 0.25, 1.85, 0.05, 0.8],
      c: ['Eigenvalue 3', 0.25, 1.85, 0.05, 1.15],
    },
    presets: {
      'Principal stretch': {},
      Isotropic: { a: 1, b: 1, c: 1 },
      Diagonal: { deg: 0 },
      'Quarter turn': { deg: 90 },
    },
    eq: '[T′] = [Q]ᵀ [T] [Q]<br>[T] [eᵢ] = [λᵢ] [eᵢ]<br>[ds²] = [v]ᵀ [T] [v]',
    symbols: {
      T: 'Symmetric tensor|dimensionless|A positive linear map in Euclidean coordinates. The blue mesh is the image of the unit sphere. Each column tells where a basis vector goes.',
      Q: 'Rotation matrix|dimensionless|Its columns are the new basis vectors in old coordinates. The dashed axes rotate about the third principal axis.',
      λᵢ: 'Eigenvalue|stretch factor|The scale applied along eigenvector i. Each value is a semiaxis length.',
      'T′': 'Components in new basis|dimensionless|Row i is the output component and column j labels the input direction. Each index brings one rotation factor.',
      v: 'Test vector|unit displacement|The green arrow is the input, pink is Tv. Their dot product is unchanged under basis rotation.',
      eᵢ: 'Eigenvector|unit direction|One of three orthogonal directions that the tensor stretches without turning.',
      'ds²':
        'Metric squared length|squared coordinate units|Using this positive symmetric form as a metric defines a length. For the displayed displacement it is the invariant vᵀTv.',
    },
    notes: [
      'Think of a device that takes an arrow and stretches different directions by different amounts. Rotate your rulers and its table of numbers changes. The same input still produces the same physical output.',
      'The example is a symmetric positive definite map on Euclidean 3-space with an orthonormal basis. Input components change as v′ = Qᵀv. Requiring T′v′ = QᵀTv gives the two rotation factors. Here Q rotates the first two axes only, so the third row and column stay fixed.|The mesh depicts T applied to a sphere. A unit-distance surface for the metric interpretation would instead have semiaxes 1/√λᵢ.',
      'Set all eigenvalues equal and turn the axes. Why does every basis now diagonalize T? Restore unequal values, rotate through 45°, and check the off-diagonal entry. Try rotating the vector separately to see what can change vᵀTv.',
    ],
    sources: [
      [
        'Princeton · Coordinate transformations and tensors',
        'https://assets.press.princeton.edu/chapters/s10790.pdf#page=15',
      ],
    ],
    draw: tensors,
  },
  19: {
    title: 'Gravity Bends Light',
    question: 'How can one source make two images, or even a luminous ring?',
    kind: 'Thin lens',
    camera: [0.34, 0.21, 1],
    inputs: {
      mass: ['Lens mass', 0.25, 3, 0.05, 1.55, ' ×10¹¹ M☉'],
      D: ['Observer to lens', 200, 1100, 10, 620, ' Mpc'],
      source: ['Source offset', -5, 5, 0.05, 1.25, ' kpc'],
      b: ['Test impact', 0.65, 6, 0.05, 3, ' kpc'],
      mode: ['View', ['Rays + sky', 'Sky only']],
    },
    presets: {
      'Two arcs': {},
      'Einstein ring': { source: 0, mode: 1 },
      'Large offset': { source: 3.5 },
      'Small mass': { mass: 0.4 },
    },
    eq: '[α] ≈ 4[G][M] / ([b][c]²)<br>[u] = [x] − [Rᴱ]² / [x]',
    symbols: {
      x: 'Image coordinate|kpc|Signed ray intersection in the lens plane. The two roots give the cyan and violet images. Angular position is x divided by lens distance.',
      Rᴱ: 'Einstein radius|kpc|The amber reference circle is the image of an exactly aligned point. Its angular radius changes with observer distance.',
      u: 'Unlensed offset|kpc|Source position projected into the lens plane. The gray marker shows where the center would appear with no lens.',
      α: 'Weak deflection|radians|Bend of the independent pink test ray at the lens. The sidebar also converts this to arcseconds.',
      G: 'Gravitational constant|m³ kg⁻¹ s⁻²|With mass it sets the length scale GM/c². The ring radius grows as its square root.',
      M: 'Lens mass|solar masses|A compact point lens. Doubling mass doubles the test deflection at fixed impact.',
      b: 'Impact parameter|kpc|Distance of the test ray from the lens center. It need not land on the luminous source.',
      c: 'Vacuum light speed|m/s|Enters the conversion from mass to length. The deflection is twice the Schwarzschild radius divided by b.',
    },
    notes: [
      'Trace rays backward from the eye. A ray passing on either side of the lens can meet the same source. The sky view maps an extended source through this geometry. When centered, every azimuth can contribute.',
      'First-order weak-field thin lens with Euclidean distances and a point mass. Source distance Dₛ = 1400 Mpc. At lens distance D, Rᴱ² = (4GM/c²)D(Dₛ−D)/Dₛ. Surface brightness is evaluated by the inverse 2D lens map for an illustrative spiral profile. Background knots lie on the same source plane. Their two centers use the same lens equation. A local inverse Jacobian approximates their shapes, with display sizes capped near the caustic. The central glow marks the lens. Sky scale adapts to the images.|The ray diagram exaggerates transverse distances. Its moving markers trace a construction, not light travel times. The pink test path varies independently. Strong-field sky samples inside 1000 Schwarzschild radii are omitted. No numerical geodesics, cosmological expansion or time delays.',
      'Move the source through zero and watch the images trade sides. Multiply their two signed impact parameters. The quadratic gives −Rᴱ² regardless of source position. Try changing only the test impact. Halving it doubles the bend.',
    ],
    sources: [
      [
        'Kavli Institute · Gravitational lensing theory',
        'https://online.kitp.ucsb.edu/online/lens06/wambsganss/pdf/Wambsganss_GravLens_KITP.pdf',
      ],
    ],
    draw: lensing,
  },
}
