"""Check the deployed manifest command and the actual Windows double-click entry point."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "omni.candidate.json").read_text(encoding="utf-8"))
ready = manifest["ready"]
first, last = ready["ports"]
expect = {k:v.replace("{checkout_posix}",ROOT.as_posix()) for k,v in ready["expect"].items()}
assert manifest["schema"] == "omni.local-app/1"
assert manifest["publication"]["ref"] == "feature/quantum-001-astra63"
assert manifest["project"] == "quantum"
assert manifest["id"] == expect["app"] == "quantum-001-astra63"

# Use only the checkout's server. Never stop or replace somebody else's listener.
command = [value.replace("{port}",str(first)) for value in manifest["run"]]
process = subprocess.Popen(command,cwd=ROOT)
try:
    address = f"http://127.0.0.1:{first}"
    for attempt in range(60):
        if process.poll() is not None:
            raise RuntimeError("Could not bind the preferred test port")
        try:
            with urlopen(address+ready["identity_path"],timeout=.8) as response:
                assert json.load(response) == expect
            break
        except OSError:
            time.sleep(.1)
    else:
        raise RuntimeError("Identity timeout")
    for url in (ready["open"],"app.js","initial-sky.png"):
        path=url if url.startswith("/") else "/"+url
        with urlopen(address+path,timeout=5) as response:
            assert response.status == 200 and len(response.read())>500
    if sys.platform=="win32":
        # Reuse the live instance. Suppress only opening the user's personal browser.
        result=subprocess.run(["cmd.exe","/d","/c","call",str(ROOT / "Launch Quantum.cmd")],
            cwd=ROOT,env={**os.environ,"QUANTUM_NO_BROWSER":"1"},timeout=20,check=False,
            stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
        assert result.returncode==0 and ("Reusing "+address).encode() in result.stdout, (result.stdout,result.stderr)
    assert process.poll() is None
    print("PASS manifest, loopback identity, page, assets and launcher reuse",first)
finally:
    if process.poll() is None:
        process.terminate()
        process.wait(timeout=10)


# Occupy only the preferred port with our own wrong-identity stub.
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Decoy(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"app":"unrelated"}')

    def log_message(self,*args):
        pass


with ThreadingHTTPServer(("127.0.0.1",first), Decoy) as stub:
    thread = threading.Thread(target=stub.serve_forever,daemon=True)
    thread.start()
    child=subprocess.Popen(["python","server.py","--open"],cwd=ROOT,
                            env={**os.environ,"QUANTUM_NO_BROWSER":"1"})
    try:
        for i in range(40):
            if child.poll() is not None:
                raise RuntimeError("Launcher did not start fallback")
            try:
                with urlopen(f"http://127.0.0.1:{first+1}/api/identity",timeout=.6) as response:
                    assert json.load(response)==expect
                break
            except OSError:
                time.sleep(.12)
        else:
            raise RuntimeError("Missing fallback")
        print("PASS occupied port fallback to",first+1,flush=True)
    finally:
        if child.poll() is None:
            child.terminate()
            child.wait(timeout=10)
        stub.shutdown()
        thread.join()

