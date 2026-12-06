"""Gemeinsame Hilfen für die Browser-Tests: lokaler Webserver (wahlweise mit Cache-Headern wie GitHub Pages) und Browserstart."""
import functools, http.server, os, threading
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = '/opt/pw-browsers/chromium'


def serve(directory=ROOT, port=0, max_age=None):
    """Startet einen Webserver im Hintergrund und gibt (Basis-URL, Server) zurück. max_age ahmt GitHub Pages nach (600)."""
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            if max_age is not None: self.send_header('Cache-Control', f'max-age={max_age}')
            super().end_headers()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=directory))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_address[1]}/', srv


async def launch(p):
    kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
    return await p.chromium.launch(**kw)


def collect_errors(pg, errs):
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
