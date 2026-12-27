from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,sys
os.chdir(Path(__file__).resolve().parent/'WebBuild'/'Wasm')
class Handler(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.js':'text/javascript'}
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy','same-origin')
        self.send_header('Cross-Origin-Embedder-Policy','require-corp')
        self.send_header('Cross-Origin-Resource-Policy','cross-origin')
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    url='http://127.0.0.1:%s/meny.html'%server.server_port
    if '--test' in sys.argv:
        import threading,http.client
        threading.Thread(target=server.serve_forever,daemon=True).start()
        for path in ['/','/Rally/Binaries/Wasm/Rally.wasm','/sw.js']:
            conn=http.client.HTTPConnection('127.0.0.1',server.server_port,timeout=5)
            conn.request('HEAD',path)
            r=conn.getresponse()
            print(r.status,r.getheader('Content-Type'),r.getheader('Content-Length'))
            assert r.status==200
        server.shutdown()
    else:
        print('Rally',url,'La vinduet staa aapent mens du spiller.')
        os.startfile(url)
        server.serve_forever()

