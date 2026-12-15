"""Drive browser controls and record checks, without adding a test API to the app."""
import json
from check import ROOT, browser_session

SETTLE = "()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))"


def settle(page):
    page.evaluate(SETTLE)


def choose(page, n):
    page.click("#browse")
    page.click(f'button[data-id="{n}"]')
    settle(page)
    assert page.url.endswith(f"#{n:02}"), page.url


def verify(page):
    checks = {}
    for n in range(1, 21):
        if n != 1:
            page.click("#next")
        settle(page)
        assert page.url.endswith(f"#{n:02}")
        title = page.inner_text("h1")
        assert title and page.inner_text("#values")
        initial = page.inner_text("#metrics")
        elements = page.locator("#controls input,#controls select")
        assert elements.count()
        page.click("#play") if page.is_visible("#play") and "Pause" in page.get_attribute("#play","title") else None
        settle(page)
        paints = page.evaluate("paints")
        page.wait_for_timeout(90)
        assert page.evaluate("paints")==paints, (n, "paused frame leak")
        # Native keyboard adjustment, then another preset through a select element.
        elements.first.focus()
        at_end = elements.first.evaluate("el=>el.options ? el.selectedIndex===el.options.length-1 : el.value===el.max")
        elements.first.press("Home" if at_end else "End")
        settle(page)
        assert page.evaluate("paints")>paints
        page.select_option("#preset","1")
        settle(page)
        assert page.locator("#preset").input_value()=="1"
        page.click("#reset")
        settle(page)
        page.click("#grid")
        page.click("#grid")
        if page.locator(".camera").is_visible():
            page.click("#zoomIn")
            page.click("#home")
        page.locator(".symbol").first.click()
        assert page.is_visible("#tip")
        page.keyboard.press("Escape")
        page.evaluate("""()=>{
          for(const el of document.querySelectorAll('.symbol')){
            el.dispatchEvent(new MouseEvent('mouseenter'))
            const tip=document.querySelector('#tip')
            if(tip.hidden||tip.textContent.length<50||tip.textContent.includes('undefined'))throw Error("Bad symbol "+el.textContent)
            el.dispatchEvent(new MouseEvent('mouseleave'))
          }
        }""")
        page.click("#guide")
        for tab in ("Intuition","Mathematics","Explore"):
            page.get_by_role("button",name=tab,exact=True).click()
            assert len(page.inner_text("article")) > 80
        assert page.locator("article a").count()
        page.keyboard.press("Escape")
        assert not page.is_visible("#book")
        assert page.evaluate("!document.body.innerText.match(/NaN|Infinity|undefined/)")
        checks[n] = {"title":title,"inputs":elements.count(),"symbols":page.locator(".symbol").count(),"default":initial}
        print("PASS", n, title, flush=True)
    return checks


def interactive(page):
    choose(page,1)
    page.select_option("#iwave","2")
    page.select_option("#imode","1")
    page.locator("#iN").press("End")
    settle(page)
    assert "49" in page.inner_text("#values")
    page.select_option("#speed","2")
    page.click("#play")
    page.click("#reset")
    assert page.input_value("#iN")=="13"
    choose(page,9)
    page.select_option("#istate","5")
    page.select_option("#inodes","1")
    page.select_option("#imode","2")
    settle(page)
    assert "3p" in page.inner_text("#metrics")
    box = page.locator("canvas").bounding_box()
    x, y = box["width"]*.5,box["height"]*.55
    page.mouse.click(150,box["height"]+box["y"]-130)
    settle(page)
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+91,y+42,steps=5)
    page.mouse.up()
    page.mouse.wheel(0,-140)
    page.click("#home")
    page.select_option("#imode","3")
    page.locator("#islice").press("ArrowRight")
    settle(page)
    choose(page,10)
    page.click("#controls button")
    page.click("#controls button")
    settle(page)
    assert "200" in page.inner_text("#metrics")
    choose(page,11)
    box=page.locator("canvas").bounding_box()
    top=page.evaluate("document.querySelector('#intro').offsetTop+document.querySelector('#intro').offsetHeight+14")
    page.mouse.click(box['width']*.2,box['y']+top+.902*(box['height']-top-78))
    settle(page)
    assert "Excluded" in page.inner_text("#metrics")
    choose(page,12)
    page.locator("#iv").press("Home")
    settle(page)
    assert "γ = 1" in page.inner_text("#values")
    page.locator("#iv").press("End")
    settle(page)
    assert "5.025" in page.inner_text("#values")
    choose(page,13)
    page.click("#controls button")
    page.mouse.click(x+51,y+20)
    assert page.input_value("#ix")!="2"
    choose(page,20)
    page.wait_for_selector('canvas[data-rays="ready"]',timeout=30000)
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+71,y-38,steps=3)
    page.mouse.up()
    page.wait_for_function("""()=>{
      const v=document.querySelector('canvas').dataset.traced
      return v && !['initial','waiting'].includes(v)
    }""",timeout=45000)
    page.click("#home")
    page.locator("#iinner").press("Home")
    settle(page)
    assert "0.0995" in page.inner_text("#metrics")
    page.select_option("#iview","1")
    page.click("#zoomOut")
    page.select_option("#iview","2")
    settle(page)
    page.select_option("#iview","3")
    page.click("#wide")
    assert not page.locator("aside").is_visible()
    page.click("#wide")
    page.click("#reset")
    page.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true})
      document.dispatchEvent(new Event('visibilitychange'))}""")
    settle(page)
    paints = page.evaluate("paints")
    page.wait_for_timeout(350)
    assert page.evaluate("paints")==paints
    page.evaluate("""()=>{delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))}""")
    settle(page)
    assert page.evaluate("paints")>paints
    page.evaluate("()=>{for(let i=0;i<160;i++)document.querySelector('#next').click()}")
    settle(page)
    assert page.url.endswith("#20")
    session=page.context.new_cdp_session(page)
    session.send("HeapProfiler.collectGarbage")
    before=session.send("Memory.getDOMCounters")
    page.evaluate("()=>{for(let i=0;i<160;i++)document.querySelector('#next').click()}")
    settle(page)
    session.send("HeapProfiler.collectGarbage")
    after=session.send("Memory.getDOMCounters")
    assert after["nodes"] < before["nodes"] + 100, (before,after)
    return [before,after]


def sweep(page):
    # Force each preset and each range endpoint through a real frame.
    return page.evaluate("""async()=>{
      const $=s=>document.querySelector(s)
      const ready=()=>new Promise(ok=>requestAnimationFrame(()=>ok()))
      const check=async()=>{
        await ready()
        if(/NaN|Infinity|undefined/.test($('aside').innerText))throw Error(location.hash)
      }
      let samples=0
      for(let n=1;n<=20;n++){
        $('#next').click()
        for(const opt of $('#preset').options){
          if(opt.disabled)continue
          $('#preset').value=opt.value
          $('#preset').dispatchEvent(new Event('change'))
          await check(); samples++
        }
        $('#reset').click()
        for(const el of document.querySelectorAll('#controls select')){
          for(const opt of el.options){
            el.value=opt.value; el.dispatchEvent(new Event('input'))
            await check();samples++
          }
        }
        $('#reset').click()
        for(const input of document.querySelectorAll('#controls input')){
          const value=input.value
          for(const x of [input.min,input.max,value]){
            input.value=x; input.dispatchEvent(new Event('input'))
            await check();samples++
          }
        }
      }
      return samples
    }""")


def performance(page):
    fps={}
    for n in (1,4,7,9,11,12,16,17,19,20):
        choose(page,n)
        if n==20:
            page.wait_for_selector('canvas[data-rays="ready"]',timeout=30000)
        fps[n]=page.evaluate("""async()=>{
            const initial=paints,t0=performance.now()
            await new Promise(ok=>setTimeout(ok,1400))
            return Math.round((paints-initial)*10000/(performance.now()-t0))/10
        }""")
    return fps


def mobile(page):
    page.set_viewport_size({"width":390,"height":844})
    page.evaluate("window.scrollTo(0,0)")
    for n in range(1,21):
        page.click("#next")
        settle(page)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), n
        if n in (1,9,12,19,20):
            page.screenshot(path=ROOT/f"test-output/mobile-{n}.png",full_page=True)
    choose(page,9)
    page.select_option("#istate","2")
    settle(page)
    assert "2p" in page.inner_text("#metrics")


if __name__=="__main__":
    (ROOT/"test-output").mkdir(exist_ok=True)
    with browser_session() as (page, url):
        log={"chrome":page.context.browser.version,"exhibits":verify(page)}
        log["DOM_after_160_and_320_switches"]=interactive(page)
        print("PASS direct interaction, hidden rendering, switching",flush=True)
        log["preset_endpoint_samples"]=sweep(page)
        print("PASS parameter sweep",flush=True)
        log["headless_paints_per_second"]=performance(page)
        print("PASS timings",flush=True)
        mobile(page)
        for _ in range(12):
            page.reload()
            page.wait_for_selector("#metrics b")
            assert "3d" in page.inner_text("#metrics")
        log["consecutive_successful_reloads"]=12
    log["mobile_width"]=390
    print("All interface checks passed",flush=True)
    (ROOT/"evidence/ui.json").write_text(json.dumps(log,indent=2)+"\n")

