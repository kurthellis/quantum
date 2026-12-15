# QUANTUM-001 · The Living Universe

**Delivery branch** [feature/quantum-001-astra63](https://github.com/kurthellis/quantum/tree/feature/quantum-001-astra63) in [kurthellis/quantum](https://github.com/kurthellis/quantum). The independent Windows checkout is `C:\Users\carri\Documents\Quantum`. Main was initialized at `bf56e2c` and left at that baseline.

**Start** by double-clicking [Launch Quantum.cmd](Launch%20Quantum.cmd). Python 3.10+ and a current browser are sufficient. The console prints the chosen loopback URL, normally [127.0.0.1:8743](http://127.0.0.1:8743/). Leave it open while using the lab. Press Ctrl+C there to stop. A second launch reuses the same checkout when found on the chosen port. Ports 8743 through 8749 are tried in order. The launcher uses Python's standard library. The lab needs no CDN, remote content or LLM. Source links in the optional field guide open externally.

**Scope** · 20 implemented interactive exhibits in four galleries. Twelve have an orbitable 3D view. The default is the two-color 3d hydrogen orbital. The other flagship is exhibit 20, where a distant-sky ray calculation, an exterior geometry diagram, a spatial embedding and two time-coordinate plots answer different questions.

[![Gallery contact sheet](evidence/contact-sheet.jpg)](evidence/contact-sheet.jpg)

## What to try

1. Drag through the radial plot in 09, then choose **Nodes**. A green measurement sphere and its enclosed probability let you separate radial probability from density per volume. The automatic orbit rotates the viewpoint. Dragging the cloud hands the camera to you.
2. Switch from **One circle** to **Sparse samples** in 01. Compare the cyan sum to a limited set of measured bins. Drag across them to isolate a term. In 02, switch to **Sum of waves** and squeeze the position density.
3. In 03, click the detector at the first dark fringe and switch the paths to incoherent. In 04, leave a wavelength selected while changing the temperature.
4. In 10 measure batches of spins, then set the separate rotation to 360° and 720°. One interferometer path has acquired a relative phase.
5. Pin a spacetime event in 13 and move the other one. The intervals track each other while the coordinates change. Match the observer and charge velocities in 16.
6. In 20 rotate the disk view, then compare two held clocks. Select **Crossing** to follow a falling clock through the horizon. Pause and change the fall offset to inspect the two time assignments.

The side panel includes linked equation symbols with names, physical meaning, units and visual connections. Select a symbol to pin its explanation and highlight related inputs or measurements. **Field guide** provides Intuition, Mathematics and Explore. Use the header arrows or keyboard arrows to switch, F for fullscreen and H to hide the panel on desktop. Space toggles playback outside form controls. On a phone the controls follow the stage.

## Exhibit inventory and scientific scope

The following sources informed the model checks. I consulted indexed university, textbook and paper material, including excerpts. I did not read every linked document in full. External hosts and PDF page anchors may change. No independent expert review is claimed. The visual designs and code are original. FloatHeadPhysics supplied the educational direction through the brief.

| Exhibit | Status | Mathematical model and boundaries | References |
|---|---|---|---|
| 01 · The Hidden Music of Mathematics | Complete | Analytic sine series for three unit-peak targets, rotating phasors, sampled components and direct complex DFT. Midpoint sampling changes phase convention. Spectral bars stop before Nyquist. Finite truncation produces Gibbs overshoot at jumps. | [MathWorld · Fourier series](https://mathworld.wolfram.com/FourierSeries.html) · [Stanford · The discrete Fourier transform](https://see.stanford.edu/materials/lsoftaee261/book-fall-07.pdf#page=263) |
| 02 · Why Quantum Particles Are Uncertain | Complete · 3D | Gaussian Fourier pair with quadratic chirp and ħ = 1. Linked uncertainties and coherent quadrature over ±6 momentum deviations. Independent density scales. The helix rotates by a common phase. | [MIT · Gaussian wave packets](https://web.mit.edu/6.728/www/Q1.pdf) |
| 03 · The Double-Slit Mystery | Complete | Paraxial far-field sinc² envelope and coherent cos² fringes. Incoherent comparison averages the cross term to zero. Conditional rejection samples over ±30 mm. The arc sketch uses exaggerated apertures. | [Vibrations and Waves · Two-slit diffraction](https://sucourse.sabanciuniv.edu/plus/syllabusdownload.php?component=mod_folder&context=679659&filearea=content&filename=Vibrations_and_Waves.pdf&filepath=%2F&itemid=0&mimetype=application%2Fpdf#page=196) · [Handbook of Optics · Interference and interferometers](https://fenix.ciencias.ulisboa.pt/downloadFile/844562369087948/Bass%20M%2C%20Handbook%20of%20Optics%20%283rd%20ed%29%2C%20Vol%20I%2C%20chapter%202%20%2B%203%2C%20Interference%20and%20Interferometers.pdf) |
| 04 · Why Hot Objects Glow | Complete | Equilibrium Planck spectrum by wavelength, Wien peak, Stefan–Boltzmann full radiance and Rayleigh–Jeans limit. The emitter uses three wavelength samples and a cosmetic texture. The screen cannot reproduce true brightness. | [UC Santa Barbara · Spectrum of a radiating body](https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/92.25.html) |
| 05 · Light Comes in Quanta | Complete · 3D | Single-photon Einstein threshold with emission at the maximum energy. Intensity scales photon counts at fixed frequency. Directions, colors and yield are illustrative. No multiphoton effects. | [OpenStax · Photoelectric effect](https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect) |
| 06 · Energy Without Rest Mass | Complete · 3D | Massive energy shell and photon cone in two momentum dimensions, with an energy versus momentum projection. The photon has no rest frame. Rest masses are illustrative. | [UC San Diego · Energy and momentum](https://courses.physics.ucsd.edu/2010/Fall/physics200a/LECTURES/CH11.pdf#page=30) |
| 07 · Why the Universe Needs Imaginary Numbers | Complete · 3D | Exact free Schrödinger Gaussian on an infinite line and an independent drift-matched classical diffusion curve. The real and imaginary projections share an amplitude scale. A moving finite display window follows the mean. | [MIT · Free Gaussian packet](https://web.mit.edu/6.728/www/Q1.pdf) |
| 08 · The Quantum Barrier | Complete | Infinite-well eigenstates and separately matched stationary scattering waves at a rectangular barrier, including threshold and over-barrier cases. Unit incident amplitude. The two experiments use ħ = m = 1. | [UT Austin · Square potential barrier](https://farside.ph.utexas.edu/teaching/315/Waveshtml/node120.html) · [Illinois Tech · Infinite well](https://phys.iit.edu/~segre/phys405/20F/modules_03.pdf#page=112) |
| 09 · The Secret Shapes of Electrons | Complete · 3D | Normalized nonrelativistic hydrogen with a fixed nucleus. Fourteen real orbital choices through 4f, radial CDF quadrature, angular rejection, isodensity root finding, slices, node guides and an enclosed-probability probe. For nonzero order the signed m label selects a real combination. | [Delaware · Orbital building blocks](https://www1.udel.edu/pchem/C444/spLectures2009/04212009/04212009b.pdf) · [University of Washington · Hydrogen wavefunctions](https://faculty.washington.edu/seattle/physics441/reading%202011/hydrogen-griffiths.pdf#page=9) · [Georgia State · Hydrogen radial probabilities](https://www.hyperphysics.phy-astr.gsu.edu/hbase/hydwf.html) |
| 10 · The Strange World of Quantum Spin | Complete · 3D | Pure spin-½ Bloch preparation and analyzer. Independent Bernoulli samples in batches of 100. A separate spinor dial and balanced interferometer readout distinguish global and relative phase. | [Southern Illinois · Measurement probabilities](https://www2.physics.siu.edu/~shajesh/rp/files/QM-lnotes.pdf#page=22) · [Princeton · Spin rotations and SU(2)](https://bernevig.lab.princeton.edu/teaching/phy505-week06.pdf) · [JILA · Bloch sphere](https://jila.colorado.edu/sites/default/files/2024-05/Schlossberger-thesis.pdf#page=22) |
| 11 · Why We Cannot Walk Through Walls | Complete · 3D | Two unit-box orbitals. Symmetric space pairs with a singlet and antisymmetric space with parallel spins. The forbidden zero vector is unnormalizable. The height is a joint amplitude. Electromagnetism also matters to solids. | [University of Washington · Composite systems](https://faculty.washington.edu/seattle/physics441/online/visual%203.pdf#page=265) |
| 12 · The Impossible Clock | Complete | Exact transverse light clock in inertial motion. Lab axes share a light-second scale. The track repeats at full ticks, with clocks continuing. Position is coordinate-based. | [NYU · Special relativity](https://cosmo.nyu.edu/hogg/sr/sr.pdf) · [Monash · Time dilation and length contraction](https://www.monash.edu/student-academic-success/physics/relativity/time-dilation-and-length-contraction) |
| 13 · Space and Time Disagree | Complete | Lorentz boost with a movable event and optional pinned reference. Two simultaneity slices measure a moving rod. The calibrated length bars compare the measurements directly. | [NYU · Special relativity](https://cosmo.nyu.edu/hogg/sr/sr.pdf) |
| 14 · The Twin Paradox | Complete | Integrated proper time on two straight timelike legs. Turnaround is instantaneous. A frame change shifts the distant time assigned by the traveler while both clocks stay continuous. | [NYU · Special relativity](https://cosmo.nyu.edu/hogg/sr/sr.pdf) · [MIT · Worldlines and proper time](https://ocw.mit.edu/courses/8-224-exploring-black-holes-general-relativity-astrophysics-spring-2003/3982882af388dae3407906357a419cba_coordsproptime.pdf) |
| 15 · Why Nothing Massive Reaches Light Speed | Complete | Collinear velocity composition and massive energy relative to rest energy. The classical comparison can cross the causal cone. Animated dots trace worldline directions. | [Oregon State · Adding velocities](https://sites.science.oregonstate.edu/physics/coursewikis/GSR/book/gsr/paddition.html) · [NYU · Special relativity](https://cosmo.nyu.edu/hogg/sr/sr.pdf) |
| 16 · How Motion Creates Magnetism | Complete · 3D | Uniform-motion fields obtained by boosting Coulomb’s solution. Charge and frame velocities are collinear. The probe reports uncompressed E and cB. Vector lengths saturate. No radiation. | [Princeton · Fields of a uniformly moving charge](https://kirkmcd.princeton.edu/examples/ph501set9.pdf#page=11) · [Princeton · Electric and magnetic fields](https://kirkmcd.princeton.edu/examples/dedt.pdf) |
| 17 · When Gravity Becomes Geometry | Complete · 3D | Point-mass Newtonian release from rest, solved parametrically with numerical inversion. Relative separations are compared to linear tidal theory. Local elevator illustrations neglect gradients. No full GR curvature solver. | [Rice · Free fall from rest](https://www.ruf.rice.edu/~baring/astr350/astr350_2021_lec_1028.pdf#page=4) · [UC San Diego · Tides and the tidal tensor](https://courses.physics.ucsd.edu/2019/Winter/physics141/Lectures/Lecture14/renaud_thesis.pdf#page=32) · [Hamilton · General relativity](https://jila.colorado.edu/~ajsh/courses/astr5770_25/grbook.pdf) |
| 18 · What on Earth Is a Tensor? | Complete · 3D | Orthogonal basis change of a symmetric positive tensor with rotation about principal axis three. Eigenvectors, input and output vectors, transformed matrix and metric contraction. The mesh is a mapped sphere. | [Princeton · Coordinate transformations and tensors](https://assets.press.princeton.edu/chapters/s10790.pdf#page=15) |
| 19 · Gravity Bends Light | Complete · 3D | Euclidean point-mass thin lens, two image roots, inverse sky map and independent test ray. The ray diagram exaggerates transverse scale. Sky samples within 1,000 Schwarzschild radii are excluded. Knot sizes use a capped local linear approximation. | [Kavli Institute · Gravitational lensing theory](https://online.kitp.ucsb.edu/online/lens06/wambsganss/pdf/Wambsganss_GravLens_KITP.pdf) |
| 20 · The Edge of Time | Complete · 3D | Schwarzschild lapse, redshift to infinity, radial geodesic from rest at infinity, rain-coordinate light slopes, exterior spatial embedding and a numerical null-ray disk view. No stationary worldline at or inside the horizon. | [Real-time Interactive Gravitational Lensing · Orbital equation](https://citeseerx.ist.psu.edu/document?doi=cdb4ca3a33c18c232f0307cda356ba34d5b7d37c&repid=rep1&type=pdf#page=5) · [Luminet · Image of a spherical black hole](https://articles.adsabs.harvard.edu/pdf/1979A%26A....75..228L) · [Princeton · Schwarzschild geometry](https://assets.press.princeton.edu/chapters/s4-10772.pdf) · [Hamilton · General Relativity, Black Holes and Cosmology](https://jila.colorado.edu/~ajsh/courses/astr5770_25/grbook.pdf) |

### What the images mean

- The orbital renderer samples a numerical radial CDF and rejects directions against the squared real angular function. Points are fixed between changes of state. The section is a local density map. The isodensity point surface solves radial crossings at many solid angles. Color denotes sign in a common real phase convention. Brightness is compressed, and finite framing omits some tails.
- For the black hole, use impact b in Schwarzschild radii and u = rₛ/r. The integrator advances u″ + u = 3u²/2 from u = 0, u′ = 1/b at infinity. RK4 uses angular step π/256. The lookup samples 258 impacts per radius up to 15 rₛ. A ray ends at capture, escape or four half-turns. The image shades the first equatorial disk crossing between 3 and 10 rₛ. Higher-order detail near the critical impact is resolution-limited. The [opening orientation](lab/initial-sky.png) was computed by [the same integrator](lab/rays.js) via [the cache builder](tests/bake.py). Zoom at this orientation changes the display scale of the impact plane. Other orientations are traced in a worker.
- The disk texture, color asymmetry and bloom illustrate a light source. They carry no radiative transfer, temperature, Doppler or accretion-rate inference. The clock dials are independent calculations. The embedding shows only the equatorial Schwarzschild spatial metric on one exterior time slice. The time plots compare coordinates of the same event, without modeling arrival times at a telescope.
- Synthetic stars in the general background and highlights are decorative. Animated loops, independent panel scales and camera zoom are presentation aids. Equations and reported measurements define the physical units.


## Numerical evidence

[The recorded numerical results](evidence/numerical.json) include all 62 named cases, reference values and tolerances. [The test code](tests/math.js) also checks random spin bounds, allowed velocity composition, node counts, weak-lens domain, image roots and the capture boundary. Tests import the same modules as the app in Chrome.

| Experiment | Representative result |
|---|---|
| Fourier | At cutoff 1,600 the square plateau was 0.999602, the triangle peak 0.999747 and the sawtooth quarter value 0.499801. The square DFT gave 1.273367 for bin one and 1.05 × 10⁻¹⁷ for bin two. |
| Uncertainty | The integrated minimum product was 0.5000000000000004 in units of ħ. The complex superposition differed from the analytic chirped packet by at most 2.93 × 10⁻⁵ in the test window. |
| Slits | With λ = 500 nm, d = 80 μm and L = 1 m, dark bands at 3.125 and 9.375 mm were separated by 6.25 mm. The 20,000-hit seeded sample had mean 0.00945 mm. |
| Thermal spectrum | Peak 502.039 nm at 5,772 K. At 3,500 K, integrating the wavelength law over 10 to 1,000,000 nm gave 0.9999999965 times σT⁴/π. |
| Quanta | At work function 2.4 eV, 500 THz produced no emission and 900 THz gave 1.32210 eV. A 500 nm photon carried 2.47968 eV. |
| Free packet | Full-line norm estimated on a wide finite interval was within 2 × 10⁻¹⁵ of one at t = 0 and 8. A finite-difference check of the imaginary Schrödinger equation had maximum absolute residual 4.57 × 10⁻⁸. |
| Barrier | At E = U = 2 and width 1, T = 0.5. At an above-barrier resonance T = 1. An independent derivative-based extraction of reflected flux gave R + T within 0.00021 of one across five energies. |
| Hydrogen | Across 14 states, the worst radial and angular normalization errors were 7.385 × 10⁻⁸ and 6.222 × 10⁻⁶. A 30,000-point 3d sample had mean radius 10.504 a₀, compared with 10.5 a₀. |
| Spin and statistics | 60° gave 0.75, antiparallel gave zero. Two thousand random spin probabilities stayed in range. Antisymmetrizing identical states gave zero and the allowed same-orbital symmetric state integrated to one. |
| Clocks and spacetime | A 2 s rest tick became 2.5 s at 0.6c. Across 2,000 seeded boosts the largest interval change was 5.44 × 10⁻¹³ in squared light-seconds. A 10-year trip at 0.8c accrued 6 years for the traveler. |
| Speeds and fields | Two 0.9c speeds composed to 0.994475c. The co-moving magnetic field vanished, E · B was zero and the field invariant agreed with the transformed Coulomb value. |
| Gravity and tensors | After 0.01 s, radial release at 6 m with GM = 36 m³/s² reached 5.99995 m. A basis rotation preserved trace 2.5, determinant 1.36 and metric contraction 1.7. |
| Lensing | Solar limb bend 1.75119 arcseconds. Tested image roots satisfied the lens equation at the tested mass, distance and offset combinations. |
| Black hole | A 10-solar-mass radius was 29.5325 km. A held clock at 4/3 rₛ ran at half rate. Free fall crossed the horizon after 14/3 scaled time units from 4 rₛ. A ray at 10,000 rₛ agreed with the weak limit to 0.018%. Halving the angular step at b = 2.62 rₛ changed the computed deflection by about 2.37 × 10⁻⁸ rad. |

These spot checks constrain the implemented models. They do not certify all trajectories, sampling tails, color mappings or possible interactions.

## Interface and graphics evidence

I drove the app through the browser with [Playwright](tests/ui.py) on Windows, using installed Google Chrome **158.0.8127.108** in headless mode. The [interface log](evidence/ui.json) records per-exhibit inputs, symbol counts and default measurements.

- All 20 opened at 1480 × 920. The test exercised a control change by keyboard, a preset, reset, grid controls, available camera controls, a pinned equation symbol, the default symbols’ hover definitions and all three guide tabs in each exhibit. It checked for missing source links, request failures, HTTP errors and uncaught script errors.
- A second sweep changed every preset, option and slider endpoint individually, including restoration samples. Across 328 samples the displayed panel contained no NaN, Infinity or undefined strings. This was a finite sweep. It did not try every joint setting.
- Direct actions included switching Fourier targets and a sampled transform, changing the hydrogen state, nodes, surface and section, dragging and zooming the camera, running 200 spin trials, selecting forbidden occupancy, adjusting the light clock between its endpoints, moving a spacetime event and rotating the black hole until a new ray image arrived. The test changed spacetime views and hid and restored the controls.
- [Probe tests](tests/probes.py) read the visible measurements and compared them with calculations in Python. The square wave gave b₂ = 0, b₃ = 0.42441 and b₅ = 0.25465. At 4.2 mm the slit intensity ratio rose from less than 10⁻¹⁰ to 0.95351 when phase information was discarded. At 603 nm, a temperature increase from 5,770 to 12,000 K raised spectral radiance from 24,290.4 to 237,004 W m⁻² sr⁻¹ nm⁻¹. See [probe outputs](evidence/probes.json).
- I checked the 390 × 844 viewport for horizontal overflow across all 20 exhibits and changed the orbital selector at that width. Twelve consecutive reloads restored the default 3d state. I reviewed small-screen and 1280 × 720 laptop captures, the full desktop sheet and individual renders. This was browser viewport emulation. No physical phone was tested.
- Visual changes during review included repositioning narrow-screen camera controls, adjusting vertical orbital framing, making a section on a nodal plane explicit, separating phase colors and tuning graph labels. I checked the resulting 2p zero plane beside a slightly displaced section. Labels and geometry can go out of view with aggressive zoom. The camera reset returns to the starting scale.

### Reproducible views

[All twenty exhibits](evidence/contact-sheet.jpg) appear on a 3200 × 2654 contact sheet. The following full-size browser captures are 1600 × 1000. The capture script pauses animation at selected moments. Changing machine load or the random measurement outcomes can change individual frames.

| Gallery | Screenshots |
|---|---|
| Mathematics | [Fourier](evidence/exhibit-01.png) · [Finite samples](evidence/samples.png) · [Coherent sum](evidence/superposition.png) |
| Quantum | [Complex evolution](evidence/exhibit-07.png) · [Hydrogen cloud](evidence/exhibit-09.png) · [Isodensity](evidence/surface.png) · [Node guides](evidence/nodes.png) · [Spin](evidence/exhibit-10.png) |
| Einstein | [Light clock](evidence/exhibit-12.png) · [Fields](evidence/exhibit-16.png) |
| Gravity | [Tides](evidence/exhibit-17.png) · [Tensor](evidence/exhibit-18.png) · [Lensing](evidence/exhibit-19.png) · [Distant sky](evidence/exhibit-20.png) · [Embedding](evidence/embedding.png) · [Rain coordinates](evidence/infall.png) |

[The gallery browser](evidence/galleries.png) uses the twenty locally generated previews in [lab/thumbs](lab/thumbs). [Capture script](tests/capture.py) · [Small-screen review script](tests/layouts.py).

### Responsiveness and idle behavior

The [navigation check](evidence/navigation.json) opened the real landing route and fresh documents for 20, 12, 09 and 01. It verified that all twenty local previews loaded. With the modules loaded, the median time from advancing an exhibit to a subsequent animation frame was 102.5 ms in this single run. The slowest was 09 at 659 ms. This measures scheduling and main-thread work. Display scan-out and the cold browser launch are outside that timing.

The following are main-canvas draws per second from short 1.4 s samples in headless Chrome. They are a local observation. The screen, device resolution and browser GPU configuration affect an interactive session.

| Exhibit | 01 | 04 | 07 | 09 | 11 | 12 | 16 | 17 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Draws/s | 45.6 | 59.9 | 26.2 | 17.6 | 26.2 | 59.2 | 44.3 | 33.4 | 59.9 | 59.8 |

Hydrogen projects up to 128,000 sampled cloud points and blends a density buffer on the CPU. Automatic camera rotation in this exhibit is capped near 30 updates/s. Loading a different state, isodensity surface or slice can briefly take longer. Real-time steps before the speed multiplier are capped at 60 ms to avoid jumping after a stall. The lensed sky uses one cached calculated orientation with independent moving clock dials. During camera motion an off-thread calculation first returns a preview, then refines it. The previous image can remain visible while the worker finishes. These timings do not measure a fresh full-resolution optical calculation every frame.

After 160 and 320 rapid switches and explicit garbage collection the browser reported 636 DOM nodes, 116 listeners and one document at both checkpoints. Switching disposes the ray worker and clears the camera timer. The rendering scheduler stops when paused, hidden or behind the gallery or guide. A control change can still request a redraw. A pending optical calculation can finish after a pause.

The [idle check](evidence/idle.json) entered and exited fullscreen, then sampled each flagship at rest and during playback. Each cell shows **draws / renderer CPU / GPU-process CPU** over about 1.8 seconds. Each CPU reading is the process CPU time divided by wall time. Hardware GPU utilization was outside this measurement. The hidden test overrides the browser visibility flag and dispatches the event, then restores it and checks for resumed drawing.

| Exhibit | Playing | Paused | Simulated hidden |
|---|---|---|---|
| 9 | 30 / 0.9875 / 0.2222 | 0 / 0.0025 / 0.0024 | 0 / 0.0008 / 0.0009 |
| 20 | 124 / 0.348 / 0.6745 | 0 / 0.003 / 0.0018 | 0 / 0.001 / 0.0011 |

The counters cover the isolated test browser and can include unrelated browser housekeeping. The raw log includes the other processes. These finite runs cannot establish flat memory use over hours or guarantee a particular frame rate on another device.

One short hidden-cloud sample showed high CPU in Chrome's parent process (0.7988 CPU s/s) despite zero canvas draws. I repeated the comparison over [12-second intervals](evidence/rest.json). The parent process averaged 0.1459 CPU s/s on a blank page early in the session, then 0.0158 with the orbital paused and 0.0027 with visibility suppressed. The renderer averaged 0.0039 and 0.0078 CPU s/s in those last two intervals with **zero draws** in both. This suggests no ongoing cloud rendering. The samples do not establish a cause for the browser-process spike.

## Delivery and reproduction

The actual authoring agent was Codex on GPT-6. Astra 6.3 was the assigned label in the brief. The branch and app ID retain that label. No external coding model or subagent was used. Reasoning effort and exact token accounting were unavailable. The brief suggested high effort. Work started on 14 December 2026 at approximately 8:34 p.m. Eastern. About 82 minutes elapsed through the clean-export check and report preparation. Final publication and remote verification follow this checkpoint.

The owner-requested destination is `C:\Users\carri\Documents\Quantum`. The repository was empty at the initial remote check. The baseline on main was followed by development checkpoints for the launcher, flagship exhibits, wave experiments, quantum models, relativity, gravity, numerical rays, controls and QA. No merge was performed.

The final source and evidence revision [ad6c30ae73f03291de59fdd5c6279c11bea42479](https://github.com/kurthellis/quantum/commit/ad6c30ae73f03291de59fdd5c6279c11bea42479) was checked against the remote feature branch. This report is a subsequent documentation commit. For the complete current revision, including this report, compare these outputs from the checkout

```powershell
git rev-parse HEAD
git ls-remote --heads origin refs/heads/feature/quantum-001-astra63
```

[README.md](README.md) covers local installation, test commands and source layout. [The launcher test](tests/launch.py) starts the manifest command on 8743, probes identity, reads the app and sky asset, calls the real Windows command file, then verifies fallback to 8744 using a controlled, nonmatching listener. It suppresses the personal browser window during that test. The graphical tests run the app through installed Chrome on the same computer.

For a clean-copy check I exported the verified Git tree with `git archive`, extracted it to a new folder containing a space in its name, and ran the launcher, navigation and numerical suites there. The launcher reused the matching instance and handled an occupied preferred port. The default route, four direct links, twenty transitions, preview images and all 62 numerical checks passed in the exported copy.

### What remains outside this delivery

All 20 exhibits are implemented within the model boundaries above. The astronomical textures are illustrative. The hydrogen state list is finite. Electromagnetism is restricted to uniform motion and collinear boosts. The gravity gallery separates weak-field calculations from a nonrotating black hole. No hardware GPU benchmark, physical phone test, extended memory soak or independent scientific review was performed. Omni requires registration by the owner.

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
