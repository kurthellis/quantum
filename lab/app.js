import { highlight, symbolColor } from './links.js'
import { brush, clamp, palette, fmt } from './draw.js'
import { exhibits } from './collection.js'
const $ = (s) => document.querySelector(s)
const paths = {
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  browse: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  full: 'M9 3H3v6 M15 3h6v6 M3 15v6h6 M21 15v6h-6',
  wide: 'M3 4h18v16H3z M15 4v16',
  reset: 'M4 11a8 8 0 1 1 2 7 M4 5v6h6',
  close: 'M5 5l14 14 M5 19L19 5',
  zoomIn: 'M4 12h16 M12 4v16',
  zoomOut: 'M4 12h16',
  home: 'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  pause: 'M8 5v14 M16 5v14',
  play: 'M6 4l13 8-13 8z',
  grid: 'M4 4h16v16H4z M4 12h16 M12 4v16',
}
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
  (k === 'pause' ? 3.5 : 1.7) +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
for (const k in paths) if ($('#' + k)) $('#' + k).insertAdjacentHTML('afterbegin', icon(k))
const canvas = $('canvas'),
  book = $('#book'),
  lib = $('#library'),
  tip = $('#tip')
const galleries = [
  'The Mathematics Beneath Nature',
  'The Quantum Universe',
  'Einstein’s Universe',
  'The Geometry of Gravity',
]
const gallery = (n) => (n <= 4 ? 0 : n <= 11 ? 1 : n <= 16 ? 2 : 3)
const num = (n) => String(n).padStart(2, '0')
let n,
  e,
  state,
  drag,
  slide,
  last = 0,
  frame,
  dirty = true,
  tab = 0,
  pinned
const request = () => {
  dirty = true
  if (!frame) frame = requestAnimationFrame(tick)
}
function tick(now) {
  frame = null
  if (document.hidden || book.open || lib.open) {
    last = 0
    return
  }
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0
  const staticCamera = e.orbit && (!state.auto || (n === 9 && state.p.mode >= 3))
  const animate = state.running && !e.still && !staticCamera && !(n === 19 && state.p.mode === 1)
  if (dirty || (animate && dt >= (n === 9 ? 0.031 : 0.015))) {
    last = now
    state.dt = state.running ? dt * Number($('#speed').value) : 0
    state.t += state.dt
    if (e.orbit && state.auto && state.running) state.camera.yaw += state.dt * e.orbit
    const d = brush(canvas, state)
    d.g.save()
    d.g.beginPath()
    d.g.rect(0, d.top - 8, d.w, d.H + 16)
    d.g.clip()
    state.view = d
    const [metrics, result] = e.draw(d, state, state.p, state.t)
    d.g.restore()
    if (dirty || !state.refresh || now - state.refresh >= 90) {
      state.refresh = now
      const html = Object.entries(metrics)
        .map(
          ([name, val], i) =>
            '<div>' + name + '<b style="color:' + palette[i] + '">' + val + '</b></div>',
        )
        .join('')
      if (state.metrics !== html) {
        $('#metrics').innerHTML = html
        state.metrics = html
      }
      if (!tip.hidden && tip.querySelector('.connection')) {
        const m = $('#metrics'),
          el = m.children[m.dataset.emphasis]
        if (el)
          tip.querySelector('.connection').textContent =
            el.firstChild.textContent + '   ' + el.lastChild.textContent
      }
      if ($('#values').textContent !== result) $('#values').textContent = result
    }
    dirty = false
  }
  if (animate) frame = requestAnimationFrame(tick)
}
function camera() {
  const [yaw, pitch, zoom] = e.camera || [-0.45, 0.27, 1]
  state.camera = {
    yaw,
    pitch: n === 9 && state.p.state !== undefined && ![9, 10, 12].includes(state.p.state) ? 0.22 : pitch,
    zoom,
  }
  state.auto = true
  request()
}
function play(value) {
  state.running = value && !e.still
  last = 0
  if (value && e.orbit) state.auto = true
  $('#play').hidden = $('#speed').hidden = !!e.still
  $('#play').title = state.running ? 'Pause (Space)' : 'Play (Space)'
  $('#play').innerHTML = icon(state.running ? 'pause' : 'play')
  request()
}
function options(list) {
  return list.map((x, i) => '<option value="' + i + '">' + x + '</option>').join('')
}
function update(k, v, manual = true) {
  const [name, a, b, step, start, unit = ''] = e.inputs[k],
    el = $('#i' + k)
  state.p[k] = v
  el.value = v
  if (!Array.isArray(a)) {
    el.style.setProperty('--val', ((v - a) * 100) / (b - a) + '%')
    el.previousElementSibling.textContent = fmt(v, 4) + unit
  }
  if (n === 2 && manual && k === 'dp')
    state.p.dx = clamp(Math.sqrt(1 + state.p.chirp ** 2) / (2 * v), 0.25, 2.5)
  if (n === 2 && (manual || k === 'k')) {
    const { dx, chirp } = state.p,
      f = Math.sqrt(1 + chirp ** 2) / 2
    const dp = $('#idp')
    dp.min = f / 2.5
    dp.max = f / 0.25
    dp.step = 'any'
    for (const [key, num, low, high] of [
      ['dx', dx, 0.25, 2.5],
      ['dp', f / dx, f / 2.5, f / 0.25],
    ]) {
      const elem = $('#i' + key)
      elem.value = num
      elem.previousElementSibling.textContent = fmt(num, 3)
      elem.style.setProperty('--val', ((num - low) * 100) / (high - low) + '%')
    }
    state.p.dp = f / dx
  }
  if (manual) {
    if (n !== 9 || !['light', 'slice'].includes(k)) state.cache = {}
    $('#preset').value = -1
    if (e.change) e.change(state, k)
    syncCamera()
  }
  request()
}
function syncCamera() {
  equation()
  const p = state.p
  state.flat =
    (n === 2 && p.parts === 1) || (n === 20 && [2, 3].includes(p.view)) || (n === 17 && p.lab === 1)
  state.section = (n === 9 && p.mode >= 3) || (n === 19 && p.mode === 1)
  $('.camera').hidden = !e.camera || state.flat
  canvas.style.cursor =
    e.camera && !state.flat && !state.section ? 'grab' : e.place ? 'crosshair' : 'default'
  $('#hint').textContent = state.section
    ? 'Scroll to zoom'
    : state.flat
      ? 'Space to pause'
      : e.hint || (e.camera ? 'Drag to orbit · Scroll to zoom' : 'Space to pause')
  $('#play').hidden = $('#speed').hidden = !!e.still || state.section
}
function reset(which = 0) {
  if (e.action) $('#controls button').textContent = e.action[0]
  hideTip()
  state?.dispose?.()
  delete canvas.dataset.rays
  state = {
    repaint: request,
    t: 0,
    p: {},
    grid: e.grid ?? true,
    spatial: !!e.camera,
    cache: {},
    count: 0,
  }
  camera()
  $('#grid').classList.toggle('active', state.grid)
  $('#speed').value = 1
  $('#preset').value = which
  const pres = Object.values(e.presets)[which]
  for (const [k, [name, a, b, step, start]] of Object.entries(e.inputs))
    update(k, pres[k] ?? (Array.isArray(a) ? b || 0 : start), false)
  if (n === 9 && ![9, 10, 12].includes(state.p.state)) state.camera.pitch = 0.22
  play(!e.still && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  syncCamera()
}
function hideTip() {
  if (!tip.hidden) highlight(n)
  tip.hidden = true
  pinned = null
}
function info(el) {
  const [name, units, why] = e.symbols[el.textContent].split('|')
  const live = highlight(n, el.textContent, state.p)
  tip.innerHTML =
    '<strong style="color:' +
    el.style.color +
    '">' +
    name +
    ' · ' +
    units +
    '</strong>' +
    why +
    (live ? '<div class="connection">' + live + '</div>' : '')
  tip.hidden = false
  const r = el.getBoundingClientRect()
  tip.style.left = clamp(r.left - 90, 10, innerWidth - tip.offsetWidth - 12) + 'px'
  tip.style.top = (r.top > tip.offsetHeight + 18 ? r.top - tip.offsetHeight - 10 : r.bottom + 10) + 'px'
}
function open(id) {
  hideTip()
  drag = null
  n = id
  e = exhibits[n]
  if (!e) return
  history.replaceState(null, '', '#' + num(n))
  $('#browse b').textContent = num(n) + ' / 20'
  $('#gallery').textContent =
    'Gallery ' + ['I', 'II', 'III', 'IV'][gallery(n)] + '   /   ' + galleries[gallery(n)]
  $('h1').textContent = e.title
  $('#question').textContent = e.question
  $('#stamp').textContent = e.kind.toUpperCase()
  $('.camera').hidden = !e.camera
  canvas.style.cursor = e.camera ? 'grab' : e.place ? 'crosshair' : 'default'
  $('#hint').textContent = e.hint || (e.camera ? 'Drag to orbit · Scroll to zoom' : 'Space to pause')
  $('#preset').innerHTML =
    options(Object.keys(e.presets)) + '<option value="-1" disabled>Custom</option>'
  const controls = $('#controls')
  controls.replaceChildren()
  for (const [k, [name, a, b, step]] of Object.entries(e.inputs)) {
    const label = document.createElement('label')
    label.innerHTML =
      name +
      (Array.isArray(a)
        ? '<select id="i' + k + '">' + options(a) + '</select>'
        : '<output></output><input id="i' +
          k +
          '" type="range" min="' +
          a +
          '" max="' +
          b +
          '" step="' +
          step +
          '">')
    if (Array.isArray(a)) label.className = 'row'
    controls.append(label)
    const el = $('#i' + k)
    el.setAttribute('aria-label', name)
    el.oninput = () => update(k, +el.value)
  }
  if (e.action) {
    const btn = document.createElement('button')
    btn.textContent = e.action[0]
    btn.onclick = () => {
      e.action[1](state, btn)
      request()
    }
    controls.append(btn)
  }
  $('aside').scrollTop = 0
  reset()
}
function equation() {
  const eq = e.equations?.(state.p) || e.eq
  if (state.eq === eq) return
  state.eq = eq
  hideTip()
  $('#equations').innerHTML = eq.replace(/\[(.*?)\]/g, (_, s) => {
    if (!e.symbols[s]) throw Error('Missing symbol ' + s)
    return '<button class="symbol" style="color:' + palette[symbolColor(n, s)] + '">' + s + '</button>'
  })
  for (const el of document.querySelectorAll('.symbol')) {
    el.onmouseenter = el.onfocus = () => {
      if (!pinned) info(el)
    }
    el.onmouseleave = el.onblur = () => {
      if (!pinned) hideTip()
    }
    el.onclick = () => {
      if (pinned === el) hideTip()
      else {
        pinned = el
        info(el)
      }
    }
  }
}
function navigate(delta) {
  const ids = Object.keys(exhibits).map(Number)
  open(ids[(ids.indexOf(n) + delta + ids.length) % ids.length])
}
function showBook(i) {
  hideTip()
  tab = i
  $('#book h2').textContent = e.title
  for (const [j, b] of [...$('#tabs').children].entries()) b.classList.toggle('active', j === i)
  $('article').innerHTML =
    e.notes[i]
      .split('|')
      .map((s) => '<p>' + s + '</p>')
      .join('') +
    (i === 2
      ? e.sources
          .map(
            ([name, url]) =>
              '<p><a target="_blank" rel="noopener" href="' + url + '">' + name + ' ↗</a></p>',
          )
          .join('')
      : '')
  if (!book.open) book.showModal()
}
$('#browse').onclick = () => {
  hideTip()
  $('#collection').innerHTML = galleries
    .map(
      (title, i) =>
        '<div class="eyebrow">' +
        ['I', 'II', 'III', 'IV'][i] +
        ' · ' +
        title +
        '</div><div class="tiles">' +
        Object.entries(exhibits)
          .filter(([id]) => gallery(+id) === i)
          .map(
            ([id, item]) =>
              '<button data-id="' +
              id +
              '" class="' +
              (+id === n ? 'active' : '') +
              '"><img alt="" src="thumbs/' +
              id +
              '.jpg"><b>' +
              num(id) +
              '</b>' +
              item.title +
              '</button>',
          )
          .join('') +
        '</div>',
    )
    .join('')
  lib.showModal()
  lib.querySelector('.active').focus()
}
lib.onclick = (ev) => {
  const b = ev.target.closest('[data-id]')
  if (b) {
    lib.close()
    open(+b.dataset.id)
  }
}
for (const dlg of [lib, book]) {
  dlg.querySelector('.close').onclick = () => dlg.close()
  dlg.onclose = () => {
    last = 0
    request()
  }
}
;[...$('#tabs').children].forEach((b, i) => (b.onclick = () => showBook(i)))
$('#guide').onclick = $('#learn').onclick = () => showBook(0)
$('#prev').onclick = () => navigate(-1)
$('#next').onclick = () => navigate(1)
$('#preset').onchange = (ev) => reset(+ev.target.value)
$('#reset').onclick = () => reset()
$('#play').onclick = () => play(!state.running)
$('#grid').onclick = () => {
  $('#grid').classList.toggle('active', (state.grid = !state.grid))
  request()
}
$('#wide').onclick = () => {
  document.body.classList.toggle('expanded')
  hideTip()
  request()
}
$('#full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
$('#home').onclick = camera
function zoom(f) {
  state.camera.zoom = clamp(state.camera.zoom * f, 0.4, n === 9 ? 22 : 2.8)
  request()
}
$('#zoomIn').onclick = () => zoom(1.2)
$('#zoomOut').onclick = () => zoom(1 / 1.2)
canvas.onwheel = (ev) => {
  if (e.camera && !state.flat) {
    ev.preventDefault()
    zoom(Math.exp(-ev.deltaY * 0.001))
  }
}
canvas.onpointerdown = (ev) => {
  canvas.setPointerCapture(ev.pointerId)
  drag = [ev.clientX, ev.clientY]
  if (e.probe?.(state, ev.offsetX, ev.offsetY, true, update)) {
    drag.probe = true
    return
  }
  if (e.place) e.place(state, ev.offsetX, ev.offsetY, update)
}
canvas.onpointermove = (ev) => {
  if (!drag) return
  if (drag.probe) {
    e.probe(state, ev.offsetX, ev.offsetY, false, update)
    return
  }
  if (e.camera && !state.flat && !state.section) {
    if (e.orbit && state.running) play(false)
    state.auto = false
    state.camera.yaw += (ev.clientX - drag[0]) * 0.008
    state.camera.pitch = clamp(state.camera.pitch + (ev.clientY - drag[1]) * 0.008, -1.55, 1.55)
  } else if (e.place) e.place(state, ev.offsetX, ev.offsetY, update)
  drag = [ev.clientX, ev.clientY]
  request()
}
canvas.onlostpointercapture = () => (drag = null)
document.addEventListener('pointerdown', (ev) => {
  if (!ev.target.closest('.symbol')) hideTip()
})
document.addEventListener('scroll', hideTip, true)
document.addEventListener('visibilitychange', () => {
  last = 0
  request()
})
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') hideTip()
  if (lib.open || book.open || ev.target.matches('input,select')) return
  if (ev.key === 'ArrowLeft') navigate(-1)
  if (ev.key === 'ArrowRight') navigate(1)
  if (ev.key === ' ' && !e.still && !ev.target.closest('button')) {
    ev.preventDefault()
    play(!state.running)
  }
  if (ev.key === 'f') $('#full').click()
  if (ev.key === 'h' && innerWidth > 820) $('#wide').click()
})
new ResizeObserver(request).observe(canvas)
open(exhibits[+location.hash.slice(1)] ? +location.hash.slice(1) : 9)
