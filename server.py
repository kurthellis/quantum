"""Serve only Quantum's lab directory, exclusively on the IPv4 loopback."""
import argparse
import json
import mimetypes
import os
import webbrowser
from http.client import HTTPConnection, HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
IDENTITY = dict(app="quantum-001-astra63", root=ROOT.as_posix())
PORTS = range(8743, 8750)
HOST = "127.0.0.1"


class Server(ThreadingHTTPServer):
    request_queue_size = 64
    # On Windows SO_REUSEADDR can allow a second process to bind a live port.
    allow_reuse_address = os.name != "nt"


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
        try:
            self.wfile.write(data)
        except ConnectionError:
            pass  # A tab or worker closed during delivery.

    def log_message(self, *args):
        pass


def same_checkout(port):
    connection = HTTPConnection(HOST, port, timeout=1.5)
    try:
        connection.request("GET", "/api/identity")
        response = connection.getresponse()
        return response.status == 200 and json.loads(response.read(8192)) == IDENTITY
    except (OSError, ValueError, HTTPException):
        return False
    finally:
        connection.close()


def open_browser(url):
    if not os.getenv("QUANTUM_NO_BROWSER"):
        webbrowser.open(url)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, choices=PORTS)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    for port in [args.port] if args.port else PORTS:
        url = f"http://{HOST}:{port}/"
        try:
            server = Server((HOST, port), Lab)
        except OSError:
            if args.open and same_checkout(port):
                print("Reusing", url, flush=True)
                open_browser(url)
                return
            continue
        with server:
            print("Quantum", url, flush=True)
            if args.open:
                open_browser(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            return
    raise SystemExit("No available Quantum port. Close the other listener and retry.")


if __name__ == "__main__":
    main()
