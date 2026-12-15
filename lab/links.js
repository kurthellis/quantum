// Associate a symbol with an experiment input and/or a zero-based readout.
// This keeps equivalent occurrences of a symbol linked across equation lines.
const associations = {
  1: {
    Σ: 'N 2',
    S: 'N 0',
    bₖ: 'wave 1',
    k: 'N 2',
    t: '- 3',
    Xₖ: 'mode 1',
    xⱼ: 'wave',
    tⱼ: 'mode',
    i: 'mode',
  },
  2: { Δx: 'dx 0', Δp: 'dp 1', ħ: '- 3', q: 'chirp 2' },
  3: {
    I: 'mode 2',
    'I₀': 'mode',
    a: 'slit 1',
    d: 'gap 0',
    q: 'wave 0',
    y: 'distance',
    λ: 'wave 0',
    L: 'distance 0',
  },
  4: { B: 'T 1', λ: 'T 0', h: 'rj 0', k: 'T 2', T: 'T 2', σ: 'T 1', L: 'T 1', c: '- 0' },
  5: { E: 'f 0', K: 'f 1', Φ: 'phi 2', h: 'f 0', f: 'f 0' },
  6: {
    E: 'speed 0',
    Eγ: 'nm 1',
    p: 'speed 2',
    m: 'mass 0',
    γ: 'speed 3',
    K: 'speed 3',
    λ: 'nm 1',
    h: 'nm 1',
    c: 'speed 2',
  },
  7: { ψ: 'width 0', i: 'time 1', ρ: 'width 3', ħ: 'width 2', t: 'time 2', m: 'width 2', x: 'k 0' },
  8: { Eₙ: 'n 0', n: 'n 0', L: 'L 0', U: 'U 1', E: 'E 1', F: 'a 1', T: 'a 1', R: 'a 2' },
  9: {
    ψ: 'mode 3',
    R: 'state 0',
    Y: 'nodes 1',
    r: 'slice 2',
    ρ: 'mode',
    P: '- 2',
    θ: 'nodes 1',
    φ: 'nodes 1',
    N: 'nodes 0',
    n: 'state 0',
    ℓ: 'state 1',
  },
  10: {
    Pₐ: 'turn 2',
    P: 'axis 0',
    s: 'theta 0',
    a: 'axis 0',
    θ: 'turn 2',
    U: 'turn 2',
    I: 'turn 2',
    i: 'turn 2',
    σ: 'turn 2',
  },
  11: { '±': 'swap 2', Ψ: 'swap 2', a: 'a 0', b: 'b 1', N: 'swap 2' },
  12: { Δt: 'v 2', Δτ: 'height 3', γ: 'v 2', v: 'v 1', c: 'height 3', h: 'height 3' },
  13: {
    x: 'x 0',
    'x′': 'x 2',
    'ct′': 'time 3',
    ct: 'time 0',
    's²': '- 1',
    γ: 'v 1',
    β: 'v 1',
    L: 'len',
    'L₀': 'len',
  },
  14: { T: 'years 0', τ: 'v 1', β: 'v 2', dt: 'years 0', γ: 'v 3' },
  15: { w: 'u 0', u: 'u 3', v: 'v 1', m: '- 2', c: '- 0', E: 'u 2' },
  16: { E: 'x 0', cB: 'show 1', β: 'observer 2', γ: 'v 2', R: 'angle 0', x: 'x 0', ρ: 'r 1' },
  17: { ξᵣ: 'size 0', ξₜ: 'size 1', a: 'mu 2', δa: 'size 3', μ: 'mu 3', r: 'r 2' },
  18: { T: 'a 0', Q: 'deg', λᵢ: 'a 0', 'T′': 'deg', v: 'vec 3', eᵢ: 'b 1', 'ds²': 'vec 3' },
  19: {
    x: 'source 0',
    Rᴱ: 'D 1',
    u: 'source 2',
    α: 'b 3',
    G: 'mass 1',
    M: 'mass 1',
    b: 'b 3',
    c: '- 3',
  },
  20: {
    dτ: 'inner 0',
    rₛ: 'mass 1',
    r: 'inner 0',
    z: 'inner 3',
    M: 'mass 1',
    G: 'mass 1',
    c: 'mass 1',
    dt: 'outer 2',
  },
}
export function highlight(n, symbol, p) {
  for (const el of document.querySelectorAll('.related')) el.classList.remove('related')
  const metrics = document.querySelector('#metrics')
  metrics.removeAttribute('data-emphasis')
  if (!symbol) return ''
  for (const el of document.querySelectorAll('.symbol'))
    if (el.textContent === symbol) el.classList.add('related')
  const map =
    n === 17 && p.lab
      ? { g: 'mu 2', h: '- 1', t: '- 1', μ: 'mu 2', r: 'r 2' }
      : n === 20 && [2, 3].includes(p.view)
        ? {
            R: 'offset 2',
            τ: 'offset 0',
            t: 'offset 1',
            rₛ: 'mass 3',
            G: 'mass 3',
            M: 'mass 3',
            c: 'mass 3',
          }
        : associations[n]
  const [key, i] = (map?.[symbol] || '').split(' ')
  const label = document.getElementById('i' + key)?.parentElement
  if (label) label.classList.add('related')
  const measurement = metrics.children[i]
  if (measurement) metrics.dataset.emphasis = i
  return measurement
    ? measurement.firstChild.textContent + '   ' + measurement.lastChild.textContent
    : ''
}
// Match the physical quantities to the principal trace or readout colors.
// Constants and auxiliary symbols without a visual counterpart stay neutral.
const colors = {
  1: [['S'], ['bₖ', 'Xₖ', 'xⱼ'], ['Σ', 'k'], ['t', 'tⱼ']],
  2: [['Δx'], ['Δp'], ['q'], ['ħ']],
  3: [['I', 'd'], ['a'], ['L'], ['q']],
  4: [['B', 'λ'], ['L', 'σ'], ['T']],
  5: [['E', 'f'], ['K'], ['Φ']],
  6: [['E', 'm'], ['Eγ', 'λ'], ['p'], ['γ', 'K']],
  7: [['ψ', 'x'], ['i'], ['ρ'], ['t']],
  8: [['Eₙ', 'n', 'L'], ['T', 'U', 'F'], ['R'], [], ['E']],
  9: [['ψ', 'ρ', 'P'], ['R', 'r'], ['ℓ', 'Y', 'θ', 'φ'], ['n'], ['N']],
  10: [['P', 's'], ['a'], ['Pₐ', 'U', 'θ', 'σ']],
  11: [['Ψ', 'a'], ['b'], ['±'], ['N']],
  12: [['Δt', 'v'], ['Δτ'], ['γ'], ['h']],
  13: [['x', 'ct', 'L'], ['x′', 'ct′', 'L₀'], ['β', 'γ'], ['s²']],
  14: [['T', 'dt'], ['τ', 'γ'], ['β']],
  15: [['w', 'E'], ['v'], ['c'], ['u']],
  16: [['E', 'R', 'x', 'ρ'], ['cB'], ['β', 'γ']],
  17: [['ξᵣ'], ['ξₜ'], ['μ', 'r'], ['a', 'δa']],
  18: [['T', 'λᵢ'], ['Q'], ['T′', 'eᵢ'], ['ds²'], ['v']],
  19: [['x'], ['Rᴱ', 'M'], ['u'], ['b', 'α']],
  20: [['dτ', 'τ', 'R'], ['rₛ', 'M', 'dt', 't'], ['r'], ['z']],
}
export function symbolColor(exhibit, symbol) {
  const index = colors[exhibit].findIndex((group) => group.includes(symbol))
  return index === -1 ? 5 : index
}
