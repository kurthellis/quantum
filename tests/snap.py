"""Capture the real interface using installed Chrome. Run from the project root."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import sys

OUT = Path("test-output")
OUT.mkdir(exist_ok=True)
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 1480, "height": 920})
    page.on("pageerror", lambda error: print("PAGE ERROR", error))
    page.on("console", lambda msg: print(msg.text) if msg.type == "error" else None)
    for arg in sys.argv[1:] or ["9"]:
        n, _, preset = arg.partition(":")
        page.goto("http://127.0.0.1:8743/?id=" + arg + "#" + n)
        page.wait_for_timeout(550)
        if preset:
            page.select_option("#preset",preset)
            page.wait_for_timeout(550)
        page.screenshot(path=OUT / (arg.replace(":","-")+".png"))
        im = Image.open(OUT / (arg.replace(":","-")+".png"))
        im.resize((740,460)).save(OUT / ("s"+arg.replace(":","-")+".png"))
    browser.close()
