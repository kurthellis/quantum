"""Serve the laboratory, bound exclusively to loopback."""
import argparse
import json
import mimetypes
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
IDENTITY = dict(app="quantum-001-astra63", root=ROOT.as_posix())
PORTS = range(8743, 8750)


class Server(ThreadingHTTPServer):
    request_queue_size = 64


class Lab(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/identity":
            data, kind = json.dumps(IDENTITY).encode(), "application/json"
        else:
            file = (ROOT / "lab" / (path[1:] or "index.html")).resolve()
            if not file.is_relative_to(ROOT / "lab") or not file.is_file():
                self.send_error(404)
                return
            data = file.read_bytes()
            kind = "text/javascript" if file.suffix == ".js" else mimetypes.guess_type(file)[0]
        self.send_response(200)
        self.send_header("Content-Type", kind or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, choices=PORTS)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    for port in [args.port] if args.port else PORTS:
        url = f"http://127.0.0.1:{port}/"
        try:
            server = Server(("127.0.0.1", port), Lab)
        except OSError:
            if args.open:
                try:
                    with urlopen(url + "api/identity", timeout=.5) as response:
                        same = json.load(response) == IDENTITY
                except (OSError, ValueError):
                    continue
                if same:
                    webbrowser.open(url)
                    return
            continue
        with server:
            print("Quantum", url, flush=True)
            if args.open:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            return
    raise SystemExit("No available Quantum port. Close the other listener and retry.")


if __name__ == "__main__":
    main()
