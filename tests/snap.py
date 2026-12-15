"""Inspect a selection of actual renders, e.g. python tests/snap.py 1 9:2 20."""
from pathlib import Path
from PIL import Image
import sys
from check import browser_session,ROOT
from ui import settle,choose

OUT=ROOT/"test-output"
OUT.mkdir(exist_ok=True)
with browser_session() as (page,url):
    for arg in sys.argv[1:] or ["9"]:
        n,_,preset=arg.partition(":")
        choose(page,int(n))
        if preset:
            page.select_option("#preset",preset)
        if int(n)==20 and not preset:
            page.wait_for_selector('canvas[data-rays="ready"]',timeout=30000)
        settle(page)
        name=arg.replace(":","-")+".png"
        page.screenshot(path=OUT/name)
        im=Image.open(OUT/name)
        im.resize((740,460)).save(OUT/("s"+name))

