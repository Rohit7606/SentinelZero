"""Serve a fixed public file list on loopback, independently of the lab API."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ORIGIN = "127.0.0.1:8741"
FILES = {
    "index.html": "text/html", "dashboard.html": "text/html",
    "styles.css": "text/css", "extension-styles.css": "text/css",
    "preview.js": "text/javascript", "rules.js": "text/javascript", "content.js": "text/javascript",
    "dashboard.js": "text/javascript",
    "fonts/inter.woff2": "font/woff2", "fonts/rajdhani.woff2": "font/woff2",
}


class Demo(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        prefix = "/sentinelzero/"
        name = self.path.removeprefix(prefix)
        if (self.headers.get("Host") != ORIGIN or not self.path.startswith(prefix)
                or name not in FILES):
            self.send_error(404)
            return
        content = (ROOT / name).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", FILES[name])
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' data:; connect-src http://127.0.0.1:8000; "
                         "base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'")
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    print(f"Open http://{ORIGIN}/sentinelzero/index.html", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8741), Demo).serve_forever()
