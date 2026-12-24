from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import os
import socket
import subprocess
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
MARKER = b'game/runtime.js'
ROOT_KEY = hashlib.sha256(os.fsencode(ROOT)).hexdigest()
LOOPBACK = urllib.request.build_opener(urllib.request.ProxyHandler({}))

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm'}

    def end_headers(self):
        cache = 'no-store' if self.path.split('?', 1)[0] in ('/', '/index.html') else 'no-cache'
        self.send_header('Cache-Control', cache)
        self.send_header('X-Workbench-Root', ROOT_KEY)
        super().end_headers()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)


class WorkbenchServer(ThreadingHTTPServer):
    request_queue_size = 64
    allow_reuse_address = os.name != 'nt'

    def server_bind(self):
        if os.name == 'nt':
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def project_is_running(port):
    try:
        with LOOPBACK.open(f'http://127.0.0.1:{port}/', timeout=1) as response:
            if response.status != 200 or response.headers.get('X-Workbench-Root') != ROOT_KEY:
                return False
            if MARKER not in response.read(65536):
                return False
        with LOOPBACK.open(f'http://127.0.0.1:{port}/game/runtime.js', timeout=2) as response:
            remote = hashlib.sha256(response.read()).digest()
        return remote == hashlib.sha256((ROOT / 'game/runtime.js').read_bytes()).digest()
    except (OSError, ValueError):
        return False


def open_workbench(url):
    if os.environ.get('MODIAN_SERVE_ONLY') == '1':
        return
    local_app_data = os.environ.get('LOCALAPPDATA')
    if os.name == 'nt' and local_app_data:
        for variable in ('ProgramFiles(x86)', 'ProgramFiles', 'LOCALAPPDATA'):
            parent = os.environ.get(variable)
            if not parent:
                continue
            executable = Path(parent) / 'Microsoft' / 'Edge' / 'Application' / 'msedge.exe'
            if not executable.is_file():
                continue
            profile = Path(local_app_data) / 'ModianWorkbench' / 'EdgeProfile'
            try:
                subprocess.Popen([
                    str(executable), f'--user-data-dir={profile}', '--no-first-run',
                    '--use-angle=d3d11', '--no-proxy-server', f'--app={url}',
                ])
                return
            except OSError as error:
                print(f'无法打开实验台的 Edge 窗口（{error}）', flush=True)
    print('正在用系统浏览器打开实验台。', flush=True)
    webbrowser.open(url)


def startup_url(port):
    # This optional probe exercises the same Windows launcher/profile as a double-click.
    lab = os.environ.get('MODIAN_STARTUP_CHECK')
    query = f'?lab={lab}&startup-check=1' if lab in ('01', '02', '05', '08', '09') else ''
    if query and os.environ.get('MODIAN_STARTUP_MODE') == 'case':
        query += '&mode=case'
    return f'http://127.0.0.1:{port}/{query}'


def main():
    for port in range(8765, 8865):
        if project_is_running(port):
            print(f'实验台已运行： http://127.0.0.1:{port}/')
            open_workbench(startup_url(port))
            return
        try:
            server = WorkbenchServer(('127.0.0.1', port), Handler)
        except OSError:
            continue
        url = f'http://127.0.0.1:{port}/'
        print(f'实验台已启动： {url}\n保持此窗口打开；关闭窗口即可停止服务。', flush=True)
        open_workbench(startup_url(port))
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.server_close()
        return
    print('无法找到可用端口（8765–8864）。')

if __name__ == '__main__':
    main()
