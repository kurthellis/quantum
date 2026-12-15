"""Cache a single, repeatable initial camera using the actual null geodesic integrator."""
import base64
from check import browser_session, ROOT

with browser_session("?bake") as (page, url):
    # Initial image can legitimately be absent during the first bake.
    data = page.evaluate("""async()=>{
      const {photograph}=await import('/rays.js')
      const {composite}=await import('/optics.js')
      const options={pitch:.34,yaw:-.32,zoom:1,w:1380,h:882}
      const image=composite(photograph(options),options)
      return image.toDataURL('image/png').split(',')[1]
    }""")
    (ROOT/"lab/initial-sky.png").write_bytes(base64.b64decode(data))
    print("Integrated sky saved",flush=True)

