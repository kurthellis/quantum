"""Read the actual on-screen probe values and compare independent calculations."""
import json
from math import expm1, pi, sin
from PIL import Image
from check import ROOT, browser_session
from ui import choose, settle

observed = {}
out = ROOT / "test-output"
out.mkdir(exist_ok=True)


def click_at(page, u, v):
    box = page.locator("canvas").bounding_box()
    top = page.evaluate("""() => {
        const el = document.querySelector('#intro')
        return el.offsetTop + el.offsetHeight + 14
    }""")
    page.mouse.click(box["x"] + u * box["width"],
                     box["y"] + top + v * (box["height"] - top - 78))
    settle(page)
    return page.inner_text("#values")


def capture(page, key):
    path = out / (key + ".png")
    page.screenshot(path=path)
    im = Image.open(path)
    im.thumbnail((820, 550))
    im.save(out / ("review-" + key + ".png"))


with browser_session() as (page, url):
    page.click("#play")
    for k in [2, 3, 5]:
        value = click_at(page, 0.445 + (k - 0.5) * 0.495 / 15, 0.86)
        expected = 4 / (pi*k) if k % 2 else 0
        measured = float(value.split("bₖ = ")[1].split()[0])
        assert abs(measured - expected) < 0.000006, value
        observed["Fourier " + str(k)] = value
    page.select_option("#imode", "1")
    settle(page)
    assert "2|Xₖ|/N" in page.inner_text("#values")
    capture(page, "harmonic")
    assert "k ≤" in click_at(page, 0.1, 0.2)
    choose(page, 3)
    page.click("#play")
    value = click_at(page, 0.75, 0.5 + 4.2 * 0.8 / 60)
    y = float(value.split("y = ")[1].split()[0])
    intensity = float(value.rsplit("= ", 1)[1])
    assert abs(y - 4.2) < 0.13 and intensity < 0.003, value
    observed["Two paths"] = value
    assert "cos" in page.inner_text("#equations")
    page.select_option("#imode", "1")
    settle(page)
    value = page.inner_text("#values")
    assert "cos" not in page.inner_text("#equations")
    arg = pi * y * 18 / (525*1.2)
    assert abs(float(value.rsplit("= ", 1)[1]) - (sin(arg)/arg)**2) < 0.0001, value
    observed["Random phase"] = value
    capture(page, "detector")
    page.select_option("#imode", "2")
    settle(page)
    assert page.inner_text("#values") == value
    fresnel = float(page.inner_text("#metrics").split()[-1])
    assert abs(fresnel - 18**2 / (1000 * 525 * 1.2)) < 1e-6, fresnel
    choose(page, 4)
    page.click("#play")
    value = click_at(page, 0.403 + 0.526 * 0.4, 0.48)
    nm = int(value.split()[0])
    for temp in [5770, 12000]:
        if temp != 5770:
            page.locator("#iT").press("End")
            settle(page)
        value = page.inner_text("#values")
        assert int(value.split()[0]) == nm
        actual = float(value.split("B = ")[1].split()[0])
        wavelength = nm * 1e-9
        expected = 1.191042972e-16 / (wavelength**5 * expm1(0.01438776877/(wavelength*temp))) * 1e-9
        assert abs(actual / expected - 1) < 1e-5, (expected, value)
        observed["Spectrum " + str(temp)] = value
        if temp == 5770:
            capture(page, "radiance")
    choose(page, 9)
    page.select_option("#istate", "2")
    page.select_option("#imode", "4")
    settle(page)
    capture(page, "nodal-plane")
    page.locator("#islice").press("ArrowRight")
    settle(page)
    capture(page, "offset")
    assert (out / "offset.png").read_bytes() != (out / "nodal-plane.png").read_bytes()

print("PASS harmonic isolation, slit mode switching, radiance and section controls", flush=True)
(ROOT / "evidence/probes.json").write_text(json.dumps(observed, indent=2)+"\n")
