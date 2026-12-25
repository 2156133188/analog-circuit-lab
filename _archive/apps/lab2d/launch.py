from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
from urllib.error import URLError
from urllib.request import urlopen
import webbrowser

root = Path(__file__).resolve().parent
test_run = os.environ.get("LAB2D_HEADLESS") == "1"
port = 8772


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("X-Lab2D", "modian")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def open_existing():
    url = f"http://127.0.0.1:{port}/"
    try:
        with urlopen(url, timeout=1) as response:
            if response.headers.get("X-Lab2D") != "modian":
                return False
    except (OSError, URLError):
        return False
    webbrowser.open(url)
    return True


handler = partial(Handler, directory=str(root))
try:
    server = ThreadingHTTPServer(("127.0.0.1", 0 if test_run else port), handler)
except OSError as error:
    if not open_existing():
        raise SystemExit(f"本地实验台端口 {port} 无法使用。{error}") from error
    raise SystemExit(0)

with server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print(url, flush=True)
    if not test_run:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
