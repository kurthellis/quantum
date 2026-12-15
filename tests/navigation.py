"""Check the real landing route, deep links and first draw after each switch."""
import json
from check import browser_session, ROOT

with browser_session() as (page, url):
    page.goto(url + "/")
    page.wait_for_selector("#metrics b")
    assert page.url.endswith("#09") and "3d" in page.inner_text("#metrics")
    summary = {"chrome": page.context.browser.version}
    summary["landing_route"] = page.url.split("/")[-1]
    # Include a fresh document load for each direct link. An initial blank page
    # prevents the browser from interpreting this as a fragment-only scroll.
    for n in [20, 12, 9, 1]:
        page.goto("about:blank")
        page.goto(f"{url}/#{n:02}")
        page.wait_for_selector("#metrics b")
        assert page.url.endswith(f"#{n:02}")
        assert f"{n:02} / 20" in page.inner_text("#browse")
        if n == 20:
            page.wait_for_selector('canvas[data-rays="ready"]', timeout=35000)
    summary["direct_links"] = [20, 12, 9, 1]
    # The second animation frame runs after the draw callback installed
    # by the first. This includes scheduler delay and any canvas raster work
    # blocking the main thread. It does not measure display scan-out.
    summary["advance_to_next_frame_ms"] = page.evaluate("""async () => {
      const frame = () => new Promise(done => requestAnimationFrame(done))
      const times = {}
      for (let step=0; step<20; step++) {
        await frame()
        const before = paints, start = performance.now()
        document.querySelector('#next').click()
        await frame()
        await frame()
        const key = location.hash.slice(1)
        if (paints <= before || !document.querySelector('#metrics b')) throw Error(key)
        times[key] = Math.round(performance.now()-start)
      }
      return times
    }""")
    assert len(summary["advance_to_next_frame_ms"]) == 20
    page.click("#browse")
    page.wait_for_function("document.images.length===20 && Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
    page.keyboard.press("Escape")
    print(summary, flush=True)

(ROOT / "evidence/navigation.json").write_text(json.dumps(summary, indent=2) + "\n")
