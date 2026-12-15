"""Make small-screen review sheets from real browser screenshots."""
from io import BytesIO
from PIL import Image
from check import ROOT, browser_session
from ui import settle

folder = ROOT / "test-output"
folder.mkdir(exist_ok=True)
with browser_session() as (page,url):
    for w,h,cols in [(390,844,5),(1280,720,4)]:
        page.set_viewport_size(dict(width=w,height=h))
        target=(344,610) if w==390 else (474,267)
        contact=Image.new("RGB",(cols*(target[0]+4),20//cols*(target[1]+4)),"#212536")
        for i in range(20):
            if i or w==1280:
                page.click("#next")
            settle(page)
            assert page.url.endswith(f"#{i+1:02}"),page.url
            if page.is_visible("#play") and "Pause" in page.get_attribute("#play","title"):
                page.click("#play")
            settle(page)
            if w==390:
                shot=page.screenshot(clip={"x":0,"y":0,"width":390,"height":691})
            else:
                shot=page.screenshot()
            contact.paste(Image.open(BytesIO(shot)).resize(target,Image.Resampling.LANCZOS),
                          ((i%cols)*(target[0]+4),(i//cols)*(target[1]+4)))
        contact.save(folder/f"layout-{w}.jpg",quality=90)
        print("Captured",w,flush=True)
