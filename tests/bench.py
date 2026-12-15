"""Short development profile. Full verification and final timings live in ui.py."""
from check import browser_session
from ui import choose,settle
import time
with browser_session() as (page,url):
    for n in [20,16,9,1,12,11,17,4,7,18,19]:
        start=time.perf_counter()
        choose(page,n)
        if n==20:
            page.wait_for_selector('canvas[data-rays="ready"]',timeout=35000)
        print(n,"switch (s)",round(time.perf_counter()-start,2),flush=True)
        print(n,"paints/s",page.evaluate("""async()=>{
          const start=performance.now(), count=paints
          await new Promise(ok=>setTimeout(ok,1600))
          return Math.round((paints-count)*10000/(performance.now()-start))/10
        }"""),flush=True)

