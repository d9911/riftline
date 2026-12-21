"""Loopback-only preview server for Riftline."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json

from .render import contours, svg, STYLES

ROOT = Path(__file__).resolve().parent


class Studio(BaseHTTPRequestHandler):
    def send(self, data, mime):
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/":
            self.send((ROOT / "studio.html").read_bytes(), "text/html")
        elif self.path == "/icon.svg":
            self.send((ROOT.parent / "web/icon.svg").read_bytes(), "image/svg+xml")
        elif self.path == "/sample":
            self.send((ROOT.parent / "examples/tide.csv").read_bytes(), "text/plain")
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path != "/render" or self.headers.get("Content-Type") != "application/json":
            return self.send_error(400)
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= 32768:
                raise ValueError
            scene = json.loads(self.rfile.read(length))
            rows = scene["rows"]
            step = float(scene["step"])
            _, alpha, colors = STYLES[scene["style"]]
            if not 0.1 <= step <= 1 or len(rows) > 64:
                raise ValueError
            for x, y, d, r in rows:
                if not (0 <= x <= 1 and 0 <= y <= 1 and 0 <= d <= 2 and .03 <= r <= .5):
                    raise ValueError
            paths = contours(rows, step)
            self.send(svg(paths, alpha, colors).encode(), "image/svg+xml")
        except (ValueError, KeyError, TypeError, RecursionError, OverflowError):
            self.send_error(400)


if __name__ == "__main__":
    print("Riftline   http://127.0.0.1:8765", flush=True)
    HTTPServer(("127.0.0.1", 8765), Studio).serve_forever()
