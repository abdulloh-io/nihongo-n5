from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import traceback

ROOT = Path(__file__).resolve().parent
START_PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
PORT_RANGE = range(START_PORT, min(START_PORT + 20, 65536))

class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

if __name__ == '__main__':
    server = None
    try:
        import os
        os.chdir(ROOT)
        for port in PORT_RANGE:
            try:
                server = ThreadingHTTPServer(('0.0.0.0', port), NoCacheHandler)
                break
            except OSError:
                continue
        if server is None:
            raise OSError(f'No free port in {START_PORT}–{PORT_RANGE.stop - 1}')
        (ROOT / 'server-port.txt').write_text(str(server.server_address[1]), encoding='ascii')
        (ROOT / 'server-pid.txt').write_text(str(os.getpid()), encoding='ascii')
        print(f'Nihongo N5 is serving on port {server.server_address[1]}', flush=True)
        server.serve_forever()
    except Exception:
        with (ROOT / 'server.log').open('a', encoding='utf-8') as log:
            traceback.print_exc(file=log)
        raise
