// Logical pixels everywhere. World space is right-handed, y up and z towards the eye.
export const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, sqrt, hypot, exp, abs, min, max, floor } = Math
export const C = '#75e4f3',
  A = '#ffbf75',
  V = '#b29aff',
  P = '#ff829c',
  G = '#8cedc0',
  W = '#eff6ff',
  M = '#9baec9',
  L = '#334462'
export const palette = [C, A, V, P, G, W]
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
export const scale = (v, k) => v.map((x) => x * k),
  add = (a, b) => a.map((x, i) => x + b[i])
export function random(seed = 42) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const fmt = (x, d = 2) =>
  typeof x != 'number'
    ? x
    : abs(x) > 99999 || (abs(x) < 0.001 && x !== 0)
      ? x.toExponential(2)
      : String(+x.toFixed(d))
export function surface(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
const sprites = new Map()
let backdrop, backKey
const stars = seq(1500, ((rng) => () => [rng(), rng(), rng(), rng()])(random()))
export function brush(canvas, state) {
  const g = canvas.getContext('2d'),
    w = canvas.clientWidth,
    h = canvas.clientHeight
  const dpr = min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const top =
    document.querySelector('#intro').offsetTop + document.querySelector('#intro').offsetHeight + 14
  const H = max(130, h - top - 78),
    X = w * 0.5,
    Y = top + H * 0.5,
    S = min(w * 0.46, H * 0.69)
  const { yaw, pitch, zoom } = state.camera
  const sy = sin(yaw),
    cy = cos(yaw),
    sp = sin(pitch),
    cp = cos(pitch)
  function project(x, y, z, s = S, ox = X, oy = Y) {
    const depth = cy * z - sy * x,
      dist = depth * cp + y * sp
    const f = zoom / max(0.09, 1 - (dist * zoom) / 6)
    return [ox + (cy * x + sy * z) * s * f, oy - (cp * y - sp * depth) * s * f, dist, f]
  }
  function rect(x, y, width, height, color) {
    g.fillStyle = color
    g.fillRect(x, y, width, height)
  }
  function path(points, color = W, width = 1, fill = false, dash = []) {
    g.beginPath()
    for (const p of points) g.lineTo(p[0], p[1])
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (width) {
      g.strokeStyle = color
      g.lineWidth = width
      g.setLineDash(dash)
      g.stroke()
      if (dash.length) g.setLineDash([])
    }
  }
  const line = (a, b, ...args) => path([a, b], ...args)
  function circle([x, y], r, color, fill = false, width = 1) {
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (width) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    }
  }
  function glow([x, y], r, color = C, strength = 0.4) {
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, color)
    grd.addColorStop(0.24, color + '66')
    grd.addColorStop(1, color + '00')
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha *= strength
    rect(x - r, y - r, 2 * r, 2 * r, grd)
    g.restore()
  }
  function dot(p, r = 3, color = C) {
    const id = color + '-' + r
    const radius = Math.ceil(r * 5)
    if (!sprites.has(id)) {
      const layer = surface(radius * 4, radius * 4)
      const half = radius * 2
      const grad = layer.createRadialGradient(half, half, 0, half, half, half)
      grad.addColorStop(0, color + 'bb')
      grad.addColorStop(0.24, color + '50')
      grad.addColorStop(1, color + '00')
      layer.fillStyle = grad
      layer.fillRect(0, 0, half * 2, half * 2)
      for (const [size, k] of [
        [r * 2, color],
        [r, W],
      ]) {
        layer.fillStyle = k
        layer.beginPath()
        layer.arc(half, half, size, 0, TAU)
        layer.fill()
      }
      if (sprites.size > 80) sprites.clear()
      sprites.set(id, layer.canvas)
    }
    g.drawImage(sprites.get(id), p[0] - radius, p[1] - radius, 2 * radius, 2 * radius)
  }
  function label(str, x, y, color = M, size = 12, align = 'center', font = 'Segoe UI') {
    g.font = size + 'px "' + font + '", sans-serif'
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillStyle = color
    g.fillText(str, x, y)
  }
  function arrow(a, b, color = C, width = 1.6, head = 7) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const arm = (d) => [b[0] - head * cos(angle + d), b[1] - head * sin(angle + d)]
    line(a, b, color, width)
    path([arm(0.44), b, arm(-0.44)], color, width, color)
  }
  function graph(box, x0, x1, y0, y1, div = 6) {
    const [x, y, u, v] = box,
      px = (t) => x + (u * (t - x0)) / (x1 - x0),
      py = (t) => y + (v * (y1 - t)) / (y1 - y0)
    if (state.grid) {
      for (let i = 0; i <= div; i++) line([x + (i * u) / div, y], [x + (i * u) / div, y + v], L + '77')
      for (let i = 0; i <= 4; i++) line([x, y + (i * v) / 4], [x + u, y + (i * v) / 4], L + '77')
    }
    if (y0 <= 0 && y1 >= 0) line([x, py(0)], [x + u, py(0)], L, 1.2)
    if (x0 <= 0 && x1 >= 0) line([px(0), y], [px(0), y + v], L)
    function plot(fn, color = C, width = 2, fill = false, n = 360, dash = []) {
      const pts = seq(n + 1, (i) => {
        const t = x0 + (i * (x1 - x0)) / n
        return [px(t), py(fn(t))]
      })
      g.save()
      g.beginPath()
      g.rect(x - 1, y - 1, u + 2, v + 2)
      g.clip()
      if (fill) {
        const grad = g.createLinearGradient(x, y, x, y + v)
        grad.addColorStop(0, color + '75')
        grad.addColorStop(1, color + '06')
        path([[x, py(0)], ...pts, [x + u, py(0)]], color, 0, grad)
      }
      path(pts, color, width, false, dash)
      g.restore()
    }
    return { px, py, plot, at: (t, q) => [px(t), py(q)] }
  }
  function axes(projector = project, r = 1, names = ['x', 'y', 'z']) {
    if (!state.grid) return
    for (let i = 0; i < 3; i++) {
      const p = (t) => projector(...seq(3, (j) => (i === j ? t : 0))),
        b = p(r)
      line(p(-r), b, L + 'cc', 1, false, [4, 5])
      label(names[i], b[0], b[1] - 10, M, 13)
    }
  }
  function mesh(fn, nu = 32, nv = 18, color = C, opacity = 0.28) {
    const points = seq(nv + 1, (j) => seq(nu + 1, (i) => fn(i / nu, j / nv)))
    g.save()
    g.globalAlpha *= opacity
    for (const row of points) path(row, color, 0.94)
    for (let i = 0; i <= nu; i++)
      path(
        points.map((row) => row[i]),
        color,
        0.94,
      )
    g.restore()
  }
  function clock(p, r, t, color, title, units = '') {
    const [x, y] = p
    glow(p, r * 1.9, color, 0.28)
    circle(p, r, color, '#081222ed', 1.5)
    const pos = (k, a) => [x + k * r * sin(a), y - k * r * cos(a)]
    for (let i = 0; i < 60; i++)
      line(pos(i % 5 ? 0.91 : 0.82, (i * TAU) / 60), pos(0.96, (i * TAU) / 60), i % 5 ? L : color)
    line(p, pos(0.74, (t * TAU) / 10), color, 2)
    dot(p, 3, color)
    label(fmt(t, 2) + ' ' + units, x, y + r * 0.43, W, max(10, min(15, r * 0.28)), 'center', 'Consolas')
    label(title, x, y - r - 16, color, 12)
  }
  const key = [w, h, dpr, top, state.spatial].join('/')
  if (backKey !== key) {
    backKey = key
    rect(0, 0, w, h, '#050912')
    glow([X, Y], max(w, H) * 0.72, '#13336b', 0.42)
    g.fillStyle = '#bdd8ff'
    for (let i = 0; i < min(1500, (w * h) / 710); i++) {
      const [x, y, r, a] = stars[i]
      g.globalAlpha = a * a * (state.spatial ? 0.62 : 0.24)
      g.fillRect(w * x, h * y, 0.45 + 1.1 * r, 0.45 + 1.1 * r)
    }
    g.globalAlpha = 1
    backdrop = surface(canvas.width, canvas.height)
    backdrop.drawImage(canvas, 0, 0)
  } else g.drawImage(backdrop.canvas, 0, 0, w, h)

  // Batch the small segments in vector fields and joint wavefunctions.
  function strokes(segments, color, width = 1) {
    g.beginPath()
    for (const [a, b] of segments) {
      g.moveTo(a[0], a[1])
      g.lineTo(b[0], b[1])
    }
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  return {
    g,
    strokes,
    w,
    h,
    top,
    H,
    X,
    Y,
    S,
    project,
    rect,
    path,
    line,
    circle,
    glow,
    dot,
    label,
    arrow,
    graph,
    axes,
    mesh,
    clock,
  }
}
