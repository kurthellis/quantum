;async () => {
  const physics = await import('/physics.js')
  const { orbital, states, angular } = await import('/hydrogen.js')
  const { rain, distant, lapse, radiusKm } = await import('/horizon.js')
  const { random, seq } = await import('/draw.js')
  const { PI, sqrt, sin, cos, abs, hypot, max } = Math
  const {
    coefficient,
    dft,
    packet,
    diffraction,
    sampleScreen,
    spectrum,
    peak,
    radiance,
    kinetic,
    energy,
    transmission,
    scattering,
    well,
    exchange,
    spin,
    direction,
    gamma,
    proper,
    boost,
    interval,
    combine,
    field,
    tensor,
    drop,
    bend,
    kpc,
    lens,
  } = physics
  const results = {}
  function check(name, actual, expected, tolerance = 1e-9) {
    if (!Number.isFinite(actual) || abs(actual - expected) > tolerance)
      throw Error(name + ' was ' + actual + ', expected ' + expected + ' ± ' + tolerance)
    results[name] = { actual, expected, tolerance }
  }
  function integrate(fn, lo, hi, N = 10000) {
    let result = 0
    for (let i = 0; i < N; i++) result += fn(lo + ((hi - lo) * (i + 0.5)) / N)
    return (result * (hi - lo)) / N
  }
  const series = (w, x) =>
    seq(1600, (i) => coefficient(w, i + 1) * sin((i + 1) * x)).reduce((a, b) => a + b)
  check('01 square plateau', series(0, PI / 2), 1, 0.0005)
  check('01 triangle peak', series(1, PI / 2), 1, 0.0005)
  check('01 sawtooth quarter', series(2, PI / 2), 0.5, 0.0005)
  check('01 DFT first', dft(0, 1), 4 / PI, 0.00015)
  check('01 DFT even', dft(0, 4), 0)
  check(
    '02 minimum product',
    0.73 * sqrt(integrate((p) => p * p * physics.gaussian(p, 1 / 1.46), -10, 10)),
    0.5,
  )
  const { buildModes } = await import('/waves.js')
  const modes = buildModes(1, sqrt(5) / 2, 3, 2)
  const deviation = max(
    ...modes.sum.map(([x, re, im]) =>
      hypot(
        re - expEnvelope(x) * cos(3 * x + (x * x) / 2),
        im - expEnvelope(x) * sin(3 * x + (x * x) / 2),
      ),
    ),
  )
  function expEnvelope(x) {
    return Math.exp((-x * x) / 4)
  }
  check('02 quadrature pointwise error', deviation, 0, 0.0001)
  const p = { gap: 80, wave: 500, slit: 20, distance: 1, mode: 0 }
  check('03 symmetry', diffraction(-3.9, p), diffraction(3.9, p))
  check('03 first null, mm = 3.125', diffraction(3.125, p), 0)
  check('03 second null, mm = 9.375', diffraction(9.375, p), 0)
  check(
    '03 incoherent vs single',
    diffraction(3.125, { ...p, mode: 1 }),
    diffraction(3.125, { ...p, mode: 2 }),
  )
  const rng = random(199)
  check(
    '03 empirical mean, mm',
    integrate(() => sampleScreen(p, rng), 0, 1, 20000),
    0,
    0.22,
  )
  check('04 Wien peak 5772 K, nm', peak(5772), 502.04, 0.03)
  const T = 3500
  check(
    '04 integrated Planck / analytic radiance',
    integrate((x) => spectrum(x, T) * 1e-9, 10, 1e6, 200000) / radiance(T),
    1,
    1e-6,
  )
  check('05 below threshold', kinetic(500, 2.4), 0)
  check('05 above threshold eV', kinetic(900, 2.4), 1.3221009264)
  const q = energy(2, 0.8, 500)
  check('06 mass shell', q.E * q.E - q.p * q.p, 4)
  check('06 photon at 500 nm', q.light, 2.479683968)
  check(
    '07 packet norm t=0',
    integrate((x) => packet(x, 0.5, 2, 0).density, -20, 20),
    1,
  )
  check(
    '07 packet norm t=8',
    integrate((x) => packet(x, 0.5, 2, 8).density, -90, 110),
    1,
  )
  check(
    '07 mean position t=3',
    integrate((x) => x * packet(x, 0.5, 2, 3).density, -50, 50),
    6,
  )
  const psi = (x, t) => packet(x, 0.8, 2, t),
    h = 0.0001
  const er = [-2, 0, 1.5, 3].map((x) => {
    const rt = (psi(x, 1 + h).re - psi(x, 1 - h).re) / (2 * h)
    const ixx = (psi(x + h, 1).im - 2 * psi(x, 1).im + psi(x - h, 1).im) / h ** 2
    return abs(rt + ixx / 2)
  })
  check('07 Schrodinger imaginary residual', max(...er), 0, 2e-7)
  check(
    '08 well norm',
    integrate((x) => well(3, x, 4) ** 2, 0, 4),
    1,
  )
  check('08 threshold transmission', transmission(2, 2, 1), 0.5)
  check('08 resonance', transmission(3, 1, PI / 2), 1)
  for (const E of [0.2, 1.5, 2, 2.5, 4]) {
    const a = 1.3,
      U = 2,
      f = scattering(E, U, a),
      k = sqrt(2 * E)
    // Recover complex incoming-side derivative and its reflection coefficient
    // from independently sampled real oscillations.
    const [re] = f(0, 0),
      [im] = f(0, PI / (2 * E))
    const dx = (t) => (f(-h, t)[0] - f(-2 * h, t)[0]) / h
    const R = ((re - dx(PI / (2 * E)) / k) ** 2 + (im + dx(0) / k) ** 2) / 4
    check('08 flux R+T at ' + E, R + f(a + 0.71, 0)[1], 1, 5e-4)
  }
  let normErr = 0,
    angularErr = 0
  for (let i = 0; i < states.length; i++) {
    const o = orbital(i)
    normErr = max(normErr, abs(o.total - 1))
    const norm = integrate(
      (u) => integrate((phi) => angular(o.l, o.m, u, phi) ** 2, 0, 2 * PI, 24),
      -1,
      1,
      1500,
    )
    angularErr = max(angularErr, abs(norm - 1))
    if (o.peaks.length !== o.n - o.l) throw Error('Incorrect shell count for ' + i)
  }
  check('09 max radial error 14 orbitals', normErr, 0, 0.00001)
  check('09 max angular error 14 orbitals', angularErr, 0, 0.00001)
  const pts = orbital(9).sample(30000)
  let mean = 0
  for (let i = 0; i < pts.length; i += 4) mean += hypot(pts[i], pts[i + 1], pts[i + 2]) / 30000
  check('09 sampled 3d mean radius a0', mean, 10.5, 0.09)
  check('09 2s spherical node', orbital(1).psi(0, 0, 2), 0)
  check('09 3d diagonal node', orbital(9).psi(2, 2, 2), 0)
  check('10 60 degrees', spin(direction(PI / 3, 0), direction(0, 0)), 0.75)
  check('10 opposite', spin(direction(PI, 0.3), direction(0, 0)), 0)
  for (let i = 0; i < 2000; i++) {
    const chance = spin(direction(rng() * PI, rng() * 6), direction(rng() * PI, rng() * 6))
    if (!(0 <= chance && chance <= 1)) throw Error('Probability out of bounds')
  }
  check('11 exclusion', exchange(0.2, 0.4, 2, 2, false), 0)
  check(
    '11 symmetric normalization',
    integrate((x) => integrate((y) => exchange(x, y, 2, 2, true) ** 2, 0, 1, 128), 0, 1, 128),
    1,
  )
  check('11 antisymmetric sign', exchange(0.2, 0.44, 1, 3, false), -exchange(0.44, 0.2, 1, 3, false))
  check('12 moving tick', 2 * gamma(0.6), 2.5)
  check('12 diagonal path length', hypot(0.6 * 1.25, 1), 1.25)
  let maxErr = 0,
    fastest = 0
  for (let i = 0; i < 2000; i++) {
    const x = rng() * 10 - 5,
      t = rng() * 10 - 5,
      v = 1.98 * rng() - 0.99
    maxErr = max(maxErr, abs(interval(x, t) - interval(...boost(x, t, v))))
    fastest = max(fastest, abs(combine(v, 1.98 * rng() - 0.99)))
  }
  check('13 worst interval deviation', maxErr, 0, 1e-10)
  check('13 moving rod endpoint', boost(1.2, 0, 0.8)[0], 2)
  check('14 traveler years', proper(5, 0.8) + proper(5, -0.8), 6)
  check('15 result 0.9 plus 0.9', combine(0.9, 0.9), 180 / 181)
  if (!(fastest < 1)) throw Error('Superluminal')
  const [electric, magnetic] = field(0.5, 1, 0.3, 0.8)
  check(
    '16 field invariant',
    hypot(...electric) ** 2 - hypot(...magnetic) ** 2,
    1 / ((gamma(0.8) * 0.5) ** 2 + 1 + 0.09) ** 2,
  )
  check('16 co-moving B', hypot(...field(1, 1, 1, 0)[1]), 0)
  check(
    '16 orthogonality',
    electric.reduce((a, b, i) => a + b * magnetic[i], 0),
    0,
  )
  check('17 displacement at short time', drop(6, 36, 0.01), 5.99995, 1e-8)
  check('17 transverse rate', drop(6, 36, 0.01) / 6, 1 - ((36 / 6 ** 3) * 0.01 ** 2) / 2, 1e-8)
  const [xx, xy, yy] = tensor(1.7, 0.8, 0.71)
  check('18 trace', xx + yy, 2.5)
  check('18 determinant', xx * yy - xy * xy, 1.36)
  check(
    '18 metric contraction',
    xx * cos(0.71) ** 2 - 2 * xy * sin(0.71) * cos(0.71) + yy * sin(0.71) ** 2,
    1.7,
  )
  check('19 solar limb arcseconds', bend(1, 695700) * 206265, 1.751, 0.003)
  let minImpact = Infinity
  for (const mass of [0.25, 3])
    for (const D of [200, 700, 1100])
      for (const source of [-5, 0, 5]) {
        const { R, plus, minus, u, M } = lens({ mass, D, source })
        for (const x of [plus, minus]) {
          if (abs(x - (R * R) / x - u) > 1e-10) throw Error('Incorrect image root')
          minImpact = Math.min(minImpact, (abs(x) * kpc) / (M * 2.95325))
        }
      }
  if (minImpact < 1000) throw Error('Lens outside weak limit')
  check('20 horizon km', radiusKm(10), 29.5325)
  check('20 exterior rate', lapse(4 / 3), 0.5)
  check('20 far field', lapse(1e8), 1, 1e-8)
  check('20 rain crosses r=1', rain(4, 14 / 3), 1)
  check(
    '20 Schwarzschild dt/dtau',
    (distant(4, rain(4, 2 + h)) - distant(4, rain(4, 2 - h))) / (2 * h),
    1 / lapse(rain(4, 2)) ** 2,
    1e-8,
  )
  const { trace, critical } = await import('/rays.js')
  if (trace(critical - 0.001).end !== 'horizon' || trace(critical + 0.001).end !== 'escape')
    throw Error('Wrong null capture boundary')
  check('20 distant ray weak-field ratio', trace(10000).bend / (2 / 10000), 1, 0.001)
  check('20 near-critical RK step halving', trace(2.62).bend, trace(2.62, null, 0, PI / 512).bend, 1e-5)
  return results
}
