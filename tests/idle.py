"""Compare active and idle CPU time in the isolated Chrome test instance."""
import json
import sys
from time import perf_counter
from check import ROOT, browser_session
from ui import choose, settle


def sample(page, cdp, idle, milliseconds=1800):
    # No other pages are open in this test browser. cpuTime is cumulative
    # process CPU seconds. Use only processes present at both endpoints.
    def counters():
        return {p["id"]: (p["type"], p["cpuTime"])
                for p in cdp.send("SystemInfo.getProcessInfo")["processInfo"]}

    page.wait_for_timeout(350)
    start = page.evaluate("paints")
    a = counters()
    t0 = perf_counter()
    page.wait_for_timeout(milliseconds)
    b = counters()
    dt = perf_counter() - t0
    frames = page.evaluate("paints") - start
    assert (frames == 0) if idle else (frames > 0), frames
    usage = {}
    for pid in a.keys() & b.keys():
        kind = b[pid][0]
        usage[kind] = usage.get(kind, 0) + (b[pid][1] - a[pid][1]) / dt
    return {"seconds": round(dt, 3), "paints": frames,
            "cpu_seconds_per_second": {k: round(v, 4) for k, v in sorted(usage.items())}}


def hidden(page, value):
    page.evaluate("""value => {
      if(value) Object.defineProperty(document, 'hidden', {configurable:true, value:true})
      else delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    }""", value)
    settle(page)


def long_check():
    # Compare the application against a blank page in the same browser.
    # Let startup processes settle before measuring the application.
    with browser_session() as (page, url):
        cdp = page.context.browser.new_browser_cdp_session()
        results = {"chrome": page.context.browser.version}
        page.goto("about:blank")
        results["blank"] = sample(page, cdp, True, 12000)
        page.goto(url + "/")
        page.wait_for_selector("#metrics b")
        assert page.url.endswith("#09")
        page.click("#play")
        results["paused_cloud"] = sample(page, cdp, True, 12000)
        page.click("#play")
        hidden(page, True)
        results["simulated_hidden_cloud"] = sample(page, cdp, True, 12000)
        hidden(page, False)
        previous = page.evaluate("paints")
        page.wait_for_function("last => paints > last", arg=previous)
        cdp.detach()
    print(results, flush=True)
    (ROOT / "evidence/rest.json").write_text(json.dumps(results, indent=2) + "\n")


def short_check():
    with browser_session() as (page, url):
        cdp = page.context.browser.new_browser_cdp_session()
        results = {"chrome": page.context.browser.version, "scenes": {}}
        page.click("#full")
        page.wait_for_function("!!document.fullscreenElement")
        page.click("#full")
        page.wait_for_function("!document.fullscreenElement")
        results["fullscreen_toggle"] = True
        for n in [9, 20]:
            choose(page, n)
            if n == 20:
                page.wait_for_selector('canvas[data-rays="ready"]')
            scene = {"active": sample(page, cdp, False)}
            page.click("#play")
            scene["paused"] = sample(page, cdp, True)
            page.click("#play")
            hidden(page, True)
            scene["simulated_hidden"] = sample(page, cdp, True)
            hidden(page, False)
            previous = page.evaluate("paints")
            page.wait_for_function("last => paints > last", arg=previous)
            print(n, scene, flush=True)
            results["scenes"][str(n)] = scene
        cdp.detach()

    (ROOT / "evidence/idle.json").write_text(json.dumps(results, indent=2) + "\n")


if __name__ == "__main__":
    if "--long" in sys.argv:
        long_check()
    else:
        short_check()
