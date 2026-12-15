"""Integration checks on installed Chrome. Run in the Quantum repository root."""
import json
import sys
import threading
from contextlib import contextmanager
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from server import Lab, Server, IDENTITY


@contextmanager
def browser_session(query=""):
    with Server(("127.0.0.1", 0), Lab) as server, sync_playwright() as pw:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(channel="chrome", headless=True)
        try:
            page = browser.new_page(viewport={"width": 1480, "height": 920})
            page.set_default_timeout(35000)
            errors = []
            def record(error):
                errors.append(str(error))
                print("Browser error",ascii(str(error)),flush=True)

            page.on("pageerror", record)
            page.on("requestfailed", lambda req: record(req.url + " " + req.failure))
            page.on("response", lambda res: errors.append(str(res.status)+" "+res.url) if res.status >= 400 else None)
            page.add_init_script("""
            window.paints = 0
            const set = CanvasRenderingContext2D.prototype.setTransform
            CanvasRenderingContext2D.prototype.setTransform=function(...args){
              if(this.canvas.isConnected)window.paints++
              return set.apply(this,args)
            }
            """)
            assert page.request.get(url + "/api/identity").json() == IDENTITY
            page.goto(url + "/" + query + "#01")
            page.wait_for_selector("#metrics b")
            yield page, url
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()
            thread.join()


def numbers(page):
    results = page.evaluate((ROOT / "tests/math.js").read_text(encoding="utf-8").strip().rstrip(";"))
    print(len(results), "numerical checks passed", flush=True)
    (ROOT / "evidence/numerical.json").write_text(json.dumps(results, indent=2)+"\n")


if __name__ == "__main__":
    with browser_session() as (page, url):
        numbers(page)

