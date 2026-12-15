"""Rebuild UI screenshots, gallery previews and the twenty-exhibit contact sheet."""
from io import BytesIO
import base64
from PIL import Image, ImageDraw, ImageFont
from check import ROOT, browser_session
from ui import settle

OUT = ROOT/"evidence"
THUMBS = ROOT/"lab/thumbs"
OUT.mkdir(exist_ok=True)
(ROOT/'test-output').mkdir(exist_ok=True)
THUMBS.mkdir(exist_ok=True)
sheet = Image.new("RGB",(3200, 5*504+134),"#050912")
pen = ImageDraw.Draw(sheet)
pen.text((36,30), "Quantum   /   The Living Universe",font=ImageFont.truetype("georgia.ttf",54),fill="#edf6ff")
pen.text((3166,55),"TWENTY EXPERIMENTS     •     FOUR GALLERIES",font=ImageFont.truetype("segoeui.ttf",22),anchor="rm",fill="#75e4f3")
with browser_session() as (page, url):
    page.set_viewport_size(dict(width=1600,height=1000))
    for n in range(1,21):
        if n>1:
            page.click("#next")
        settle(page)
        assert page.url.endswith(f"#{n:02}")
        if n==20:
            page.wait_for_selector('canvas[data-rays="ready"]',timeout=30000)
        if n in (12,14,17):
            page.select_option("#speed","4")
            page.wait_for_timeout({12:650,14:1580,17:1140}[n])
            page.select_option("#speed","1")
        if n==10:
            page.click("#controls button")
        if page.is_visible("#play") and "Pause" in page.get_attribute("#play","title"):
            page.click("#play")
        settle(page)
        assert page.inner_text("#metrics")
        data=page.screenshot()
        shot=Image.open(BytesIO(data)).convert("RGB")
        if n in (1,7,9,10,12,16,17,18,19,20):
            (OUT/f"exhibit-{n:02}.png").write_bytes(data)
        x=(n-1)%4*800+12
        y=(n-1)//4*504+114
        sheet.paste(shot.resize((776,485),Image.Resampling.LANCZOS),(x,y))
        encoded=page.locator('canvas').evaluate("el=>el.toDataURL('image/jpeg',.94).split(',')[1]")
        scene=Image.open(BytesIO(base64.b64decode(encoded)))
        scene.crop((20,164,1180,844)).resize((360,211),Image.Resampling.LANCZOS).save(THUMBS/f"{n}.jpg",quality=89)
        print("Rendered",n,flush=True)
    page.click("#browse")
    page.wait_for_function("Array.from(document.images).every(img=>img.complete && img.naturalWidth>0)")
    page.screenshot(path=OUT/"galleries.png")
    page.keyboard.press("Escape")
    for n,preset,label in [(20,2,"embedding"),(20,3,"infall"),(9,5,"nodes"),(9,2,"surface"),(2,3,"superposition"),(1,4,"samples")]:
        if not page.url.endswith(f"#{n:02}"):
            page.click("#browse")
            page.click(f'button[data-id="{n}"]')
        page.select_option("#preset",str(preset))
        settle(page)
        if page.is_visible("#play") and "Pause" in page.get_attribute("#play","title"):
            page.click("#play")
        settle(page)
        page.screenshot(path=OUT/f"{label}.png")
        shot=Image.open(OUT/f"{label}.png")
        shot.resize((800,500)).save(ROOT/f"test-output/{label}.png")
sheet.save(OUT/"contact-sheet.jpg",quality=94,subsampling=0)
sheet.resize((1600,sheet.height//2)).save(ROOT/"test-output/review.jpg",quality=91)

