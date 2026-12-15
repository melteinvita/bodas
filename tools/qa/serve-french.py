"""Local-only static preview with HTTP compression. No deployment/server secrets."""
import argparse, gzip, io, os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        suffix = Path(path).suffix.lower()
        if (suffix in {'.html','.css','.js','.json','.svg','.txt'} and
            os.path.isfile(path) and 'gzip' in self.headers.get('Accept-Encoding','')):
            try:
                raw = Path(path).read_bytes()
                data = gzip.compress(raw, compresslevel=6, mtime=0)
            except OSError:
                return super().send_head()
            if len(data) < len(raw):
                self.send_response(200)
                self.send_header('Content-type',self.guess_type(path))
                self.send_header('Content-Encoding','gzip')
                self.send_header('Vary','Accept-Encoding')
                self.send_header('Content-Length',str(len(data)))
                self.send_header('Cache-Control','no-cache')
                self.end_headers()
                return io.BytesIO(data)
        return super().send_head()
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=8147)
    args=parser.parse_args()
    print(f'Local French QA preview: http://127.0.0.1:{args.port}',flush=True)
    ThreadingHTTPServer(('127.0.0.1',args.port),Preview).serve_forever()
