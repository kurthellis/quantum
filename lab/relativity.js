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
} from './draw.js'
import { gamma, boost, interval, combine, proper, field } from './physics.js'

function lightClock(d, s, p, t) {
  const { w, H, top, X, label, clock, line, path, dot, rect, glow } = d
  const v = p.v,
    g = gamma(v),
    period = p.height * 2,
    elapsed = t,
    local = proper(t, v)
  const radius = min(w * 0.081, H * 0.127),
    y = top + H * 0.183
  clock([w * 0.217, y], radius, elapsed, C, 'Lab time', 's')
  clock([w * 0.783, y], radius, local, A, 'Moving clock', 's')
  label('γ = ' + fmt(g, 3), X, y - 8, W, 20, 'center', 'Georgia')
  label('v = ' + fmt(v, 3) + ' c', X, y + 19, M, 13)
  // Equal pixel lengths for light-seconds along both lab axes.
  const span = w * 0.771,
    unit = min((H * 0.294) / p.height, span / (2.35 * g * p.height))
  const left = w * 0.112,
    base = top + H * 0.808,
    h = p.height * unit
  const timeX = (q) => (v === 0 ? X : left + q * v * unit),
    cycle = max(1, Math.floor(span / (unit * max(0.001, v) * period * g))) * period * g
  const now = t % cycle,
    x = timeX(now)
  const height = (q) => base - h * (1 - abs(((q / g) % period) / p.height - 1))
  if (s.grid) {
    for (let i = 0; i <= 10; i++)
      line([left + (i * span) / 10, base - h - 24], [left + (i * span) / 10, base + 24], L + '80')
    for (let i = 0; i <= 4; i++)
      line([left, base - (h * i) / 4], [left + span, base - (h * i) / 4], L + '80')
  }
  const leg = p.height * g
  for (let j = max(0, Math.floor(now / leg) - 100); j * leg < now; j++) {
    const start = j * leg,
      end = min(now, (j + 1) * leg)
    line([timeX(start), height(start)], [timeX(end), height(end)], A + 'c0', 2.3)
  }
  const center = Math.floor(now / leg) * leg
  const start = [timeX(center), height(center)],
    end = [timeX(center + leg), height(center + leg)]
  line(start, end, A + '98', 1.4, false, [4, 5])
  const copy = max(0.055 * w, 26)
  for (const yy of [base, base - h]) {
    glow([x, yy], copy, C, 0.24)
    rect(x - copy / 2, yy - 3, copy, 6, C)
    line([x - copy / 2, yy + 5], [x + copy / 2, yy + 5], M)
  }
  line([x, base], [x, base - h], C + '88', 1, false, [4, 4])
  dot([x, height(now)], 5.5, A)
  label('h = ' + p.height + ' light-s', w * 0.12, base - h - 29, C, 13, 'left')
  label('One way  ·  ' + fmt(leg, 3) + ' s', w * 0.88, base - h - 29, A, 13, 'right')
  label(
    w < 600 ? 'Lab frame  ·  light-seconds' : 'Lab frame  ·  distance in light-seconds',
    X,
    top + H * 0.961,
    M,
    13,
  )
  for (let i = 0; i <= 5; i++)
    label(fmt((span * i) / (5 * unit), 1), left + (i * span) / 5, base + 26, M, 11)
  return [
    {
      'Coordinate t': fmt(t) + ' s',
      'Proper τ': fmt(local) + ' s',
      'Lab tick': fmt(period * g) + ' s',
      'Rest tick': fmt(period) + ' s',
    },
    'γ = 1 / √(1 − ' + fmt(v, 3) + '²) = ' + fmt(g, 4),
  ]
}

function minkowski(d, s, p, t) {
  const { w, H, top, X, label, line, dot, path, arrow, g } = d
  const v = p.v,
    k = gamma(v),
    size = min(H * 0.38, w * 0.35),
    oy = top + H * 0.422
  const at = (x, y) => [X + (x * size) / 5, oy - (y * size) / 5]
  s.eventMap = [X, oy, size / 5]
  g.save()
  g.beginPath()
  g.rect(X - size, oy - size, 2 * size, 2 * size)
  g.clip()
  if (s.grid)
    for (let i = -16; i <= 16; i++) {
      line(at(i, -5), at(i, 5), L + '6a')
      line(at(-5, i), at(5, i), L + '6a')
      line(at(-5, -5 * v + i / k), at(5, 5 * v + i / k), A + '29')
      line(at(-5 * v + i / k, -5), at(5 * v + i / k, 5), A + '29')
    }
  path([at(-5, 5), at(0, 0), at(5, 5)], V + 'ad', 1, V + '10')
  path([at(-5, -5), at(0, 0), at(5, -5)], V + 'ad', 1, V + '10')
  arrow(at(-5, 0), at(5, 0), C)
  arrow(at(0, -5), at(0, 5), C)
  arrow(at(-5, -5 * v), at(5, 5 * v), A)
  arrow(at(-5 * v, -5), at(5 * v, 5), A)
  const [xp, tp] = boost(p.x, p.time, v)
  line(at(-5, p.time), at(5, p.time), C, 1.5, false, [4, 6])
  line(at(-5, -5 * v + tp / k), at(5, 5 * v + tp / k), A, 1.6, false, [5, 5])
  const [ax, atime] = s.anchor || [0, 0]
  if (s.anchor) {
    const a = at(ax, atime),
      b = at(p.x, p.time)
    line(a, b, P, 1.6, false, [5, 4])
    dot(a, 4.5, P)
    label('A', a[0] + 13, a[1] - 12, P, 14)
    label('B', b[0] + 13, b[1] - 12, W, 14)
  }
  dot(at(p.x, p.time), 5, W)
  // Rest rod endpoints x′=0,L. The lab samples them both at t=0.
  line(at(p.len / k - 5 * v, -5), at(p.len / k + 5 * v, 5), G, 1.3)
  line(at(0, 0), at(p.len / k, 0), C, 5)
  line(at(0, 0), at(k * p.len, k * v * p.len), A, 4)
  dot(at(p.len / k, 0), 4, C)
  dot(at(k * p.len, k * v * p.len), 4, A)
  g.restore()
  for (const [name, x, y, color] of [
    ['ct', 0, 5, C],
    ['ct′', 5 * v, 5, A],
    ['x', 5, 0, C],
    ['x′', 5, 5 * v, A],
  ]) {
    const q = at(x, y)
    label(name, q[0] + (x === 5 ? 15 : -10), q[1] + (y === 5 ? -9 : 0), color, 14)
  }
  const u = (w * 0.15) / p.len
  for (const [x, length, k, name] of [
    [0.245, p.len / gamma(v), C, 'Lab'],
    [0.74, p.len, A, 'Rod frame'],
  ]) {
    const y = top + H * 0.89
    line([x * w - u * length * 0.5, y], [x * w + u * length * 0.5, y], k, 4)
    label(name + '  ·  ' + fmt(length, 3) + ' ls', x * w, y + 22, k, 13)
  }
  const [xa, ta] = boost(ax, atime, v)
  return [
    {
      'Lab interval': fmt(interval(p.x - ax, p.time - atime), 3),
      'Boosted interval': fmt(interval(xp - xa, tp - ta), 3),
      'x′': fmt(xp, 3) + ' ls',
      'ct′': fmt(tp, 3) + ' ls',
    },
    'L = ' + p.len + ' / ' + fmt(k, 3) + ' = ' + fmt(p.len / k, 3) + ' ls',
  ]
}
function place(s, x, y, update) {
  if (!s.eventMap) return
  const [cx, cy, u] = s.eventMap
  update('x', clamp(Math.round((10 * (x - cx)) / u) / 10, -4.8, 4.8))
  update('time', clamp(Math.round((10 * (cy - y)) / u) / 10, -4.8, 4.8))
}
function twins(d, s, p, t) {
  const { w, H, top, label, line, dot, clock, path, arrow } = d
  const total = p.years,
    v = p.v,
    g = gamma(v),
    now = min(1, (t / 12) % 1.16) * total,
    back = now >= total / 2
  const distance = (q) => min(q, total - q) * v,
    x = distance(now)
  const at = (x, y) => [w * (0.123 + (0.88 * x) / total), top + H * (0.888 - (0.762 * y) / total)]
  if (s.grid)
    for (let i = 0; i <= 10; i++)
      line(at(0, (total * i) / 10), at(total * 0.5, (total * i) / 10), L + '88')
  arrow(at(0, 0), at(0, total * 1.06), C)
  arrow(at(0, 0), at(total * 0.54, 0), M)
  const turn = at(distance(total / 2), total / 2),
    end = at(0, total)
  path([at(0, 0), turn, end], A + '88', 2)
  line(at(0, 0), at(0, now), C, 3)
  path([at(0, 0), ...(back ? [turn] : []), at(x, now)], A, 3)
  const assigned = now + (back ? 1 : -1) * v * x
  line(at(x, now), at(0, assigned), V, 2, false, [5, 4])
  dot(at(0, assigned), 3, V)
  dot(at(0, now), 5, C)
  dot(at(x, now), 5, A)
  label('Reunion', end[0] + 13, end[1] - 8, W, 13, 'left')
  label('Turn', turn[0] + 8, turn[1] - 15, A, 13, 'left')
  label('Distance  ·  ly', w * 0.39, top + H * 0.94, M)
  label('yr', w * 0.065, top + H * 0.061, C)
  const r = min(w * 0.09, H * 0.125)
  clock([w * 0.772, top + H * 0.215], r, now, C, 'Home', 'yr')
  clock([w * 0.772, top + H * 0.605], r, proper(now, v), A, back ? 'Inbound' : 'Outbound', 'yr')
  label('Home “now” in ship frame', w * 0.772, top + H * 0.855, V)
  label(fmt(assigned) + ' yr', w * 0.772, top + H * 0.91, W, 16)
  return [
    {
      'Home at reunion': total + ' yr',
      Traveler: fmt(total / g) + ' yr',
      'Frame jump': fmt(v * v * total) + ' yr',
      'Age gap': fmt(total - total / g) + ' yr',
    },
    '2 × ' + total / 2 + ' / ' + fmt(g, 3) + ' = ' + fmt(total / g, 3) + ' yr',
  ]
}
function speeds(d, s, p, t) {
  const { w, H, top, label, graph, path, line, dot, arrow } = d
  const u = combine(p.u, p.v),
    classical = p.u + p.v,
    g = gamma(u)
  const cx = 0.297 * w,
    cy = top + 0.544 * H,
    size = min(w * 0.209, H * 0.367)
  const at = (x, y) => [cx + size * x, cy - size * y]
  path([at(-1, 1), at(0, 0), at(1, 1)], V, 1.6, V + '25')
  path([at(-1, -1), at(0, 0), at(1, -1)], V, 1.6, V + '13')
  if (s.grid)
    for (let i = -4; i <= 4; i++) {
      line(at(-1, i / 4), at(1, i / 4), L + '82')
      line(at(i / 4, -1), at(i / 4, 1), L + '82')
    }
  arrow(at(-1.1, 0), at(1.1, 0), M)
  arrow(at(0, -1), at(0, 1.1), M)
  label('ct', cx + 16, cy - size * 1.07, M)
  label('x', cx + size * 1.13, cy - 14, M)
  const f = (t * 0.31) % 1
  for (const [v, k] of [
    [classical, P],
    [p.v, A],
    [u, C],
  ]) {
    const q = min(1, 1.1 / abs(v))
    line(at(0, 0), at(q * v, q), k, 2.6)
    dot(at(q * f * v, q * f), 4, k)
  }
  const chart = graph([w * 0.615, top + H * 0.23, w * 0.306, H * 0.49], 0, 1, 0, max(7, g * 1.08))
  chart.plot((x) => gamma(min(0.999999, x)), C, 2, true)
  dot(chart.at(abs(u), g), 4, C)
  label('Total energy  /  mc²', w * 0.767, top + H * 0.16, W, 14)
  label('0', w * 0.615, top + H * 0.755, M)
  label('c', w * 0.921, top + H * 0.755, M)
  label('|speed|', w * 0.77, top + H * 0.76, M)
  label('Frame', w * 0.15, top + 20, A, 13)
  label('Sum', w * 0.29, top + 20, C, 13)
  label('Classical', w * 0.44, top + 20, P, 13)
  label(
    abs(classical) > 1 ? 'Classical sum escapes cone' : 'Timelike result',
    w * 0.764,
    top + H * 0.875,
    abs(classical) > 1 ? P : C,
    13,
  )
  return [
    {
      Result: fmt(u, 5) + ' c',
      Frame: p.v + ' c',
      'Energy / mc²': fmt(g, 3),
      Classical: fmt(classical) + ' c',
    },
    '(' + p.u + ' + ' + p.v + ') / ' + fmt(1 + p.u * p.v, 4) + ' = ' + fmt(u, 5),
  ]
}
function fields(d, s, p, t) {
  const { w, H, top, project, axes, label, arrow, line, dot, glow } = d
  const v = combine(p.v, -p.observer),
    b = (p.angle * PI) / 180
  const position = [p.x, p.r * cos(b), p.r * sin(b)]
  const map = (...v) => project(...scale(v, 0.286))
  axes(map, 2.36)
  const batches = { [C]: [], [A]: [] }
  const drawAt = (point, probe = false) => {
    const [E, B] = field(...point, v),
      a = map(...point)
    if (probe) {
      line(map(0, 0, 0), a, W, 1, false, [4, 4])
      dot(a, 3, W)
    }
    for (const [vec, k] of [
      [E, C],
      [B, A],
    ]) {
      if ((k === C && p.show === 2) || (k === A && p.show === 1)) continue
      const mag = hypot(...vec)
      if (mag < 1e-7) continue
      const end = map(...add(point, scale(vec, (probe ? 1.22 : 0.53) / (mag + 0.48))))
      if (probe) arrow(a, end, k, 3, 9)
      else {
        const dx = end[0] - a[0],
          dy = end[1] - a[1],
          f = min(0.37, 4 / max(0.01, hypot(dx, dy)))
        const wing = (t) => [end[0] - f * (dx + t * dy), end[1] - f * (dy - t * dx)]
        batches[k].push([a, end], [wing(-0.45), end], [end, wing(0.45)])
      }
      if (probe) label(k === C ? 'E' : 'cB', end[0], end[1] - 12, k, 14)
    }
  }
  for (let i = -3; i <= 3; i++)
    for (let j = 1; j <= 3; j++)
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12
        drawAt([0.58 * i, 0.59 * j * cos(a), 0.59 * j * sin(a)])
      }
  for (const k of [C, A]) d.strokes(batches[k], k + 'b5', 1.2)
  const center = map(0, 0, 0)
  glow(center, 48, P, 0.61)
  dot(center, 8, P)
  const [E, B] = field(...position, v)
  drawAt(position, true)
  label('Electric  ·  E', w * 0.168, top + 16, C, 14)
  label('Magnetic  ·  cB', w * 0.81, top + 16, A, 14)
  label('Instantaneous field around +q   /   β = ' + fmt(v, 3), w * 0.49, top + H - 13, W, 13)
  return [
    {
      '|E|': fmt(hypot(...E), 4),
      '|cB|': fmt(hypot(...B), 4),
      'Relative β': fmt(v, 4),
      'E² − c²B²': fmt(hypot(...E) ** 2 - hypot(...B) ** 2, 4),
    },
    'β = (' + p.v + ' − ' + p.observer + ') / ' + fmt(1 - p.v * p.observer, 3) + ' = ' + fmt(v, 4),
  ]
}
const source = ['NYU · Special relativity', 'https://cosmo.nyu.edu/hogg/sr/sr.pdf']
const gammaHelp =
  'Lorentz factor|dimensionless|The ratio of coordinate time to moving proper time. It equals one at rest and grows without bound as speed approaches c.'
const betaHelp =
  'Relative velocity / c|dimensionless|The signed fraction of light speed. This sets the tilt between the two coordinate systems.'
const speedHelp =
  'Vacuum light speed|m/s|Converts time to distance. In light-seconds per second it equals one, so light has equal space and time increments.'
export const relativity = {
  12: {
    title: 'The Impossible Clock',
    question: 'If the light always moves at c, how long does the diagonal take?',
    kind: 'Light clock',
    inputs: {
      v: ['Clock velocity', 0, 0.98, 0.001, 0.72, ' c'],
      height: ['Mirror separation', 0.25, 2, 0.05, 1, ' ls'],
    },
    presets: {
      'In motion': {},
      'Side by side': { v: 0 },
      'Double the time': { v: 0.866 },
      'Near light speed': { v: 0.97 },
    },
    eq: '[γ] = 1 / √(1 − [v]²/[c]²)<br>[Δt] = [γ][Δτ] = 2[γ][h] / [c]',
    symbols: {
      Δt: 'Lab tick|seconds|Time for a full return in the stationary frame. The diagonal path is longer by the factor γ.',
      Δτ: 'Proper tick|seconds|The interval between two returns to the same moving mirror. In its frame the path length is simply twice the separation.',
      γ: gammaHelp,
      v: 'Clock velocity|m/s|Sets horizontal displacement during each leg. The slider uses multiples of c.',
      c: speedHelp,
      h: 'Mirror spacing|light-seconds|Measured perpendicular to motion. Both observers agree on this height.',
    },
    notes: [
      'Follow the amber pulse between mirrors. While it crosses the gap the mirrors move sideways. The light speed is fixed, so the longer path requires more lab time. A clock traveling with the mirrors measures the shorter interval.',
      'Ideal perpendicular mirrors in inertial motion. For one leg lasting t in the lab, (ct)² = h² + (vt)². Solving gives t = γh/c. Both dials use a ten-second revolution. The track scrolls back at complete ticks and the dials keep counting.|All co-moving clocks measure the same proper time, regardless of their mechanism. The picture uses coordinate positions with no light-travel delay to your eyes.',
      'Use Double the time. At v = √3 c/2 the diagonal is twice the vertical distance. Double the gap. Which quantities double, and which ratio stays fixed?',
    ],
    sources: [
      source,
      [
        'Monash · Time dilation and length contraction',
        'https://www.monash.edu/student-academic-success/physics/relativity/time-dilation-and-length-contraction',
      ],
    ],
    draw: lightClock,
  },
  13: {
    title: 'Space and Time Disagree',
    question: 'Drag the white event. Which observers agree that two events are simultaneous?',
    kind: 'Lorentz boost',
    hint: 'Drag to place an event',
    place,
    still: true,
    action: [
      'Pin current event as A',
      (s, button) => {
        if (s.anchor) {
          delete s.anchor
          button.textContent = 'Pin current event as A'
        } else {
          s.anchor = [s.p.x, s.p.time]
          button.textContent = 'Use origin as reference'
        }
      },
    ],
    inputs: {
      v: ['Relative velocity', -0.85, 0.85, 0.01, 0.55, ' c'],
      x: ['Event x', -4.8, 4.8, 0.1, 2, ' ls'],
      time: ['Event ct', -4.8, 4.8, 0.1, 3, ' ls'],
      len: ['Rod rest length', 0.4, 2.5, 0.1, 2, ' ls'],
    },
    presets: {
      'Two clocks': {},
      'Simultaneous here': { time: 0, x: -3 },
      'On the light cone': { x: 3, time: 3 },
    },
    eq: '[x′] = [γ]([x] − [β][ct])<br>[ct′] = [γ]([ct] − [β][x])<br>[s²] = (Δ[ct])² − (Δ[x])²   ·   [L] = [L₀]/[γ]',
    symbols: {
      x: 'Lab position|light-seconds|The white point’s horizontal coordinate. The cyan segment samples rod endpoints at the same lab time.',
      'x′': 'Moving position|light-seconds|The position read on the tilted amber grid. Its units are Lorentz-calibrated, not screen distances.',
      's²': 'Squared interval|light-seconds²|Time separation squared less distance separation squared from the reference event. The two numerical readings should agree.',
      ct: 'Lab time times c|light-seconds|The vertical coordinate. The horizontal dashed line contains simultaneous lab events.',
      'ct′': 'Moving time times c|light-seconds|Points on the tilted amber dashed line share this time.',
      γ: gammaHelp,
      β: betaHelp,
      L: 'Lab rod length|light-seconds|The cyan lower bar uses the two endpoint events at t = 0.',
      'L₀': 'Rest length|light-seconds|The amber lower bar uses endpoints at t′ = 0. Each end stays at fixed x′.',
    },
    notes: [
      'Treat the diagram as a map of events. The amber axes describe a moving observer. A horizontal line and a tilted line through one event collect different sets of events happening “now.”',
      'Flat spacetime in one space dimension. Purple diagonals are light rays. The left end of the rod follows the ct′ axis and its right end follows the parallel green line. Thick segments choose simultaneous endpoints in each system. The bars below compare calibrated lengths.|A moving endpoint at x′ = L₀ satisfies x = vt + L₀/γ. Its lab position at t = 0 gives the contracted length. This is a coordinate measurement, independent of how a photograph would look.',
      'Pin A, then drag B. The two interval values now use A as their reference, while x′ and ct′ give B’s coordinates. Return to the origin reference. Place the point on a light ray and vary β. The interval stays zero. Now choose an event outside the cone and find the boost that reverses the sign of its time coordinate. Why can’t you do the same inside the cone?',
    ],
    sources: [source],
    draw: minkowski,
  },
  14: {
    title: 'The Twin Paradox',
    question: 'Same departure, same reunion. How can the elapsed years differ?',
    kind: 'Proper time',
    inputs: {
      v: ['Cruise speed', 0.05, 0.98, 0.01, 0.8, ' c'],
      years: ['Round trip', 2, 40, 1, 10, ' yr'],
    },
    presets: {
      'Return journey': {},
      'Long flight': { v: 0.95, years: 32 },
      'Slow cruise': { v: 0.15, years: 8 },
    },
    eq: '[τ] = ∫ √(1 − [β]²) [dt]<br>[τ] = [T] / [γ]',
    symbols: {
      T: 'Home duration|years|Vertical separation between departure and reunion. Both halves last T/2 in the home frame.',
      τ: 'Traveling proper time|years|Sum of the two leg durations measured by the traveling clock. The amber path changes direction once.',
      β: 'Leg velocity / c|dimensionless|Changes sign at the turn. The rate depends on its square, but the line of simultaneity depends on its sign.',
      dt: 'Coordinate time step|years|A tiny vertical increment on the home plot. Accumulating weighted steps along the journey gives the traveler’s age gain.',
      γ: gammaHelp,
    },
    notes: [
      'Both twins meet at the start and end. Home follows one inertial path. The traveler switches inertial frames at the turn. The two histories have different spacetime lengths.',
      'Ideal instantaneous turnaround in flat spacetime. Integrate dτ = dt √(1−β²) on each constant-speed leg. The clock hands complete one turn in ten years. The animation holds briefly at reunion, then repeats.|The violet line links the traveler to the event at home simultaneous in the current ship frame. In c = 1 units that time is t − vx. It jumps by β²T on reversing velocity. The actual home clock is continuous.',
      'Try 10 years at 0.8c. The traveler accrues three years on each leg. Watch the purple point at turnaround. It represents a new assignment of distant simultaneity, not a sudden change of someone’s biological age.',
    ],
    sources: [
      source,
      [
        'MIT · Worldlines and proper time',
        'https://ocw.mit.edu/courses/8-224-exploring-black-holes-general-relativity-astrophysics-spring-2003/3982882af388dae3407906357a419cba_coordsproptime.pdf',
      ],
    ],
    draw: twins,
  },
  15: {
    title: 'Why Nothing Massive Reaches Light Speed',
    question: 'What does a fast launch from a fast ship look like from home?',
    kind: 'Velocity addition',
    inputs: {
      v: ['Ship velocity', -0.99, 0.99, 0.01, 0.72, ' c'],
      u: ['Launch in ship', -0.99, 0.99, 0.01, 0.68, ' c'],
    },
    presets: { 'Chasing light': {}, 'Cancel motion': { u: -0.72 }, 'Two nineties': { u: 0.9, v: 0.9 } },
    eq: '[w] = ([u] + [v]) / (1 + [u][v]/[c]²)<br>[E] = [m][c]² / √(1 − [w]²/[c]²)',
    symbols: {
      w: 'Lab velocity|m/s|The cyan worldline stays inside the light cone. The red one uses classical addition.',
      v: 'Ship speed|m/s|The amber worldline. The launch is specified in this frame.',
      E: 'Total energy|joules|Includes the rest energy. The cyan curve is expressed in units of mc² and rises sharply at c.',
      u: 'Launch velocity|m/s|Motion in the moving frame along the same axis. A negative setting reverses the launch.',
      c: speedHelp,
      m: 'Invariant mass|kg|Fixes the energy scale. For any positive mass the required energy diverges at light speed.',
    },
    notes: [
      'Distance and time both change under a boost. Adding distances while treating the clocks as identical misses the denominator. The cone shows how far a light signal can go in the same time.',
      'Collinear special-relativistic velocities. Transform dx and dt from the ship, then divide. The factors γ cancel but the simultaneity term remains. The graph uses |w|/c and E/(mc²). Dots trace directions and repeat at the plot boundary.',
      'Try u = v = 0.9c, then reverse one. In units of c, subtract the squared numerator from the squared denominator. You get (1−u²)(1−v²), positive whenever both inputs are subluminal.',
    ],
    sources: [
      [
        'Oregon State · Adding velocities',
        'https://sites.science.oregonstate.edu/physics/coursewikis/GSR/book/gsr/paddition.html',
      ],
      source,
    ],
    draw: speeds,
  },
  16: {
    title: 'How Motion Creates Magnetism',
    question: 'Find the frame in which the magnetic field disappears.',
    camera: [-0.56, 0.245, 1],
    orbit: 0.055,
    kind: 'Boosted fields',
    inputs: {
      v: ['Charge velocity', -0.95, 0.95, 0.01, 0.8, ' c'],
      observer: ['Observer velocity', -0.95, 0.95, 0.01, 0, ' c'],
      x: ['Probe x', -2, 2, 0.05, 0.45],
      r: ['Probe radius', 0.3, 2, 0.05, 1.4],
      angle: ['Probe azimuth', 0, 360, 5, 55, '°'],
      show: ['Field', ['Both', 'Electric', 'Magnetic']],
    },
    presets: {
      'Moving charge': {},
      'Co-moving': { observer: 0.8 },
      Transverse: { x: 0, v: 0.94 },
      Overtake: { v: 0.4, observer: 0.9 },
    },
    eq: '[E] = [γ][R] / ([γ]²[x]² + [ρ]²)<sup>3/2</sup><br>[cB] = [β] × [E]',
    symbols: {
      E: 'Electric field|scaled V/m|Cyan arrows point along displacement but have a direction-dependent magnitude. Compare transverse and axial probes.',
      cB: 'Magnetic field times c|scaled V/m|Amber arrows follow the cross product. The factor c gives both fields comparable units.',
      β: 'Relative velocity vector / c|dimensionless|Points along the x axis. Combining charge and negative observer velocity sets the strength and sign of the magnetic field.',
      γ: 'Relative Lorentz factor|dimensionless|Amplifies transverse E and contracts the axial component at fixed distance. It uses the relative velocity.',
      R: 'Probe displacement|length units|Measured from the present charge position in the selected frame. The white point moves on a cylinder.',
      x: 'Longitudinal offset|length units|Distance along the velocity axis. It enters the boosted distance as γx.',
      ρ: 'Transverse radius|length units|Perpendicular distance to the motion axis. Kept positive to exclude the singular charge.',
    },
    notes: [
      'The charge has a radial electric field in its own frame. In another frame the field is strongest to the sides, and a magnetic component appears. Move with the charge and the amber arrows disappear.',
      'Exact uniform straight motion without radiation. We take q/(4πε₀) = 1 in scaled units. In the rest frame the simultaneous observation event maps to displacement (γx,y,z). Boost the Coulomb field with E parallel unchanged and E transverse multiplied by γ. The result gives B = v × E/c².|The camera orbits an instantaneous charge-centered snapshot. Arrows use a saturating length scale. Probe values are uncompressed. The two velocities are collinear.',
      'Try overtaking. The circulation reverses. E² − c²B² is invariant at a single event. To compare that event across frames transform its displacement too. Changing velocity while holding the probe coordinates fixed generally selects another event.',
    ],
    sources: [
      [
        'Princeton · Fields of a uniformly moving charge',
        'https://kirkmcd.princeton.edu/examples/ph501set9.pdf#page=11',
      ],
      ['Princeton · Electric and magnetic fields', 'https://kirkmcd.princeton.edu/examples/dedt.pdf'],
    ],
    draw: fields,
  },
}
