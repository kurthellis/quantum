# Quantum — The Living Universe

Twenty interactive physics experiments in four galleries. Start with an orbitable hydrogen state and use **Exhibits** to move between scales. The browser performs the calculations locally. There are no accounts, runtime packages, API keys or external asset requests.

[![Twenty live experiments](evidence/contact-sheet.jpg)](evidence/contact-sheet.jpg)

## Start on Windows

1. Double-click **Launch Quantum.cmd** in `Documents\Quantum`. It requires Python 3.10 or later on PATH and a current browser. Keep the console open during use.
2. The launcher opens [the lab](http://127.0.0.1:8743/) on **8743** by default. It tries ports 8743 through 8749 in order, reusing a listener only when both app ID and checkout match. The console prints the actual URL. To stop a standalone session, press Ctrl+C in that console.
3. For manual startup run `python server.py --open` from the repository root. Use `python server.py --port 8743` to run without opening a browser. ES modules and the ray worker require the local HTTP server.

## Four ways in

- **[09 · Hydrogen](http://127.0.0.1:8743/#09)** — Drag the camera, enable **Show zeros** and inspect the planes between the bright lobes. Drag the radial graph to measure probability inside a sphere. Try the **Twin shells** preset.
- **[01 · Fourier](http://127.0.0.1:8743/#01)** — Start with one rotating arrow. Add harmonics, then choose **Sparse samples** to compare the sampled spectrum. Drag over the bars to isolate a term.
- **[12 · Light clock](http://127.0.0.1:8743/#12)** — Watch the pulse in the lab frame, then choose **Double the time**. Pause to inspect a single diagonal.
- **[20 · Schwarzschild](http://127.0.0.1:8743/#20)** — Drag the distant view to trace a different line of sight. Compare **Horizon**, **Embedding** and **Rain coordinates**. The clock dials show held clocks independently of the illustrated disk.

Use the left and right arrows to change exhibits. Space toggles a running experiment when focus is outside a control. F toggles fullscreen and H hides the side panel on desktop. Orbit by dragging. Zoom with the wheel or ± controls. Dragging stops automatic camera rotation. Resume with Play. Reset restores the first preset. On phones, scroll below the stage for the controls.

On the double-slit detector in 03, sample a dark band and switch **Paths** to **Two · incoherent**. The probe stays put while the band fills. In 04, drag along the spectrum to measure spectral radiance at a particular wavelength. Click outside a graph to clear its probe.

Click a colored symbol to pin its definition and highlight related controls or measurements. Escape dismisses it. **Field guide** opens intuition, model assumptions and experiments with further reading. Opening either dialog stops drawing. Static diagrams respond directly to changes.

## Verification

The [delivery report](REPORT.md) lists each model, references, limitations, validation results, screenshots and Omni registration instructions. The [candidate manifest](omni.candidate.json) targets `feature/quantum-001-astra63`. The repository's main branch contains the initial baseline.

The optional test tools require Python, installed Google Chrome, Playwright and Pillow. The screenshot sheet uses Windows fonts. From this checkout in PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r tests\requirements.txt
.\.venv\Scripts\python.exe tests\check.py
.\.venv\Scripts\python.exe -X utf8 tests\ui.py
.\.venv\Scripts\python.exe -X utf8 tests\probes.py
.\.venv\Scripts\python.exe -X utf8 tests\idle.py
.\.venv\Scripts\python.exe -X utf8 tests\idle.py --long
.\.venv\Scripts\python.exe -X utf8 tests\navigation.py
.\.venv\Scripts\python.exe tests\launch.py
.\.venv\Scripts\python.exe tests\capture.py
```

Close standalone sessions before the launcher test. It owns 8743 and 8744 briefly, suppresses opening the personal browser and stops its own processes. The other tests start a temporary server on an OS-assigned loopback port. The probe tests compare displayed values to independent calculations. The idle test uses process CPU counters from the separate Chrome instance. Use `tests/snap.py 9:2 20` with the test interpreter for a small review set. The optional suffix is a zero-based preset number. The additional `tests/layouts.py` review script captures all stages at phone and small laptop sizes. If the initial camera or optical model changes, run `tests/bake.py` to rebuild the one cached view with the same integrator.

### Optional Omni registration

The app runs independently. I checked the active Desktop shortcut's `omni-foundation` checkout, its `candidate-runtime` instance, the candidate registration guide, and the Core and CLI sources. I found no Quantum registration or machine repository mapping in that instance. Its candidate reader requires a registered project and repository path. I made **no shared configuration changes** and did not launch through Omni.

The manifest is [omni.candidate.json](omni.candidate.json) at the repository root. It uses `omni.local-app/1`, project `quantum`, application `quantum-001-astra63`, and `publication.ref = feature/quantum-001-astra63`. The run array launches `python server.py --port {port}`. Omni picks a port from 8743–8749 and opens `/` after the identity check at `/api/identity`. Both `app` and the absolute checkout root must match. The standalone launcher calculates its own choice from the same range.

For this machine, registration is an owner action. Start the installed **Omni** shortcut and leave the Workstation running. In PowerShell, run the matching instance's CLI once

```powershell
$cli = Join-Path $HOME 'Desktop\omni-foundation\src\Omni.Cli\bin\Debug\net10.0\omni.exe'
$checkout = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Quantum'
& $cli apps register 'https://github.com/kurthellis/quantum.git' --id quantum --local $checkout
```

Then select **Refresh**, open the **Quantum** project's applications, review the candidate's launch definition and choose **Open** for **Quantum — The Living Universe**. If Omni requests confirmation or trust, review it there. This registers the checkout without merging the branch. The command was checked against the local CLI implementation but intentionally not executed.

## Source map

- `lab/app.js` owns navigation, controls, the simulation clock, pointer handling and one animation scheduler. `lab/links.js` associates equation terms with measurements, inputs and colors.
- `lab/draw.js` contains the projection, graph, mesh and luminous drawing primitives. `lab/physics.js` and `lab/hydrogen.js` implement reusable pure models.
- `lab/collection.js` combines the wave, quantum, atomic, relativity, gravity and horizon modules. Each entry declares its controls, presets, notation, glossary, three guide levels, sources and draw function. The renderer returns measurements and a live substitution for the sidebar.
- `lab/rays.js` integrates null rays. `lab/ray-worker.js` and `lab/optics.js` render changed viewpoints off the main thread. The original sky cache is generated from the same code.
- `server.py` serves the lab directory and identity endpoint. It binds only to 127.0.0.1.
