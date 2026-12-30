from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import json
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
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.mjs': 'text/javascript'}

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


def _ensure_maximized_profile(profile):
    prefs_path = profile / 'Default' / 'Preferences'
    if not prefs_path.is_file():
        return
    try:
        data = json.loads(prefs_path.read_text(encoding='utf-8'))
        browser = data.get('browser')
        if not isinstance(browser, dict):
            return
        changed = False
        for key, value in browser.items():
            if isinstance(value, dict) and (key == 'window_placement' or key.startswith('window_placement_') or key == 'app_window_placement'):
                if value.get('maximized') is not True:
                    value['maximized'] = True
                    changed = True
                if isinstance(value.get('work_area_right'), int) and isinstance(value.get('work_area_bottom'), int):
                    if value.get('right') != value['work_area_right'] or value.get('bottom') != value['work_area_bottom']:
                        value['left'] = value.get('work_area_left', 0)
                        value['top'] = value.get('work_area_top', 0)
                        value['right'] = value['work_area_right']
                        value['bottom'] = value['work_area_bottom']
                        changed = True
        if changed:
            prefs_path.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
    except (OSError, ValueError, TypeError):
        pass


def open_workbench(url):
    if os.environ.get('MODIAN_SERVE_ONLY') == '1':
        return
    local_app_data = os.environ.get('LOCALAPPDATA')
    if os.name == 'nt' and local_app_data:
        candidates = (
            ('Edge', ('Microsoft', 'Edge', 'Application', 'msedge.exe'), 'EdgeProfile'),
            ('Chrome', ('Google', 'Chrome', 'Application', 'chrome.exe'), 'ChromeProfile'),
        )
        for label, rel_parts, profile_name in candidates:
            for variable in ('ProgramFiles(x86)', 'ProgramFiles', 'LOCALAPPDATA'):
                parent = os.environ.get(variable)
                if not parent:
                    continue
                executable = Path(parent).joinpath(*rel_parts)
                if not executable.is_file():
                    continue
                profile = Path(local_app_data) / 'ModianWorkbench' / profile_name
                _ensure_maximized_profile(profile)
                startupinfo = subprocess.STARTUPINFO()
                startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
                startupinfo.wShowWindow = 3  # SW_SHOWMAXIMIZED
                try:
                    subprocess.Popen([
                        str(executable), f'--user-data-dir={profile}', '--no-first-run',
                        '--use-angle=d3d11', '--no-proxy-server', '--start-maximized', f'--app={url}',
                    ], startupinfo=startupinfo)
                    return
                except OSError as error:
                    print(f'无法打开实验台的 {label} 窗口（{error}）', flush=True)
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
