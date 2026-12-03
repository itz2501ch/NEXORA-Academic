from io import BytesIO
from http import HTTPStatus
from pathlib import Path
from mimetypes import guess_type
import json, os
from server import Handler, ROOT

class Request(Handler):

    def __init__(self, environ):
        self.path = environ.get('PATH_INFO', '/')
        self.headers = {'Content-Length': environ.get('CONTENT_LENGTH') or '0', 'Authorization': environ.get('HTTP_AUTHORIZATION', '')}
        self.rfile = environ['wsgi.input']
        self.status = 200
        self.body = b''

    def reply(self, d, status=200):
        self.status = status
        self.body = json.dumps(d, ensure_ascii=False).encode('utf-8')

def application(environ, start_response):
    method = environ['REQUEST_METHOD']
    path = environ.get('PATH_INFO', '/')
    headers = [('Cache-Control', 'no-store'), ('X-Content-Type-Options', 'nosniff')]
    status = 200
    body = b''
    mime = 'application/json; charset=utf-8'
    if path.startswith('/api/'):
        req = Request(environ)
        if method == 'GET' and path.rstrip('/') == '/api/health':
            req.reply({'ok': True})
        elif method in ('POST', 'PUT'):
            if path.rstrip('/') == '/api/register':
                try:
                    size = int(req.headers['Content-Length'])
                    assert 0 < size < 1000000
                    data = json.loads(req.rfile.read(size))
                    if data.get('rol') != 'Estudiante':
                        req.reply({'error': 'Las cuentas de gestión requieren autorización del responsable.'}, 403)
                    else:
                        req.rfile = BytesIO(json.dumps(data).encode())
                        req.headers['Content-Length'] = str(len(req.rfile.getvalue()))
                        req.route()
                except (ValueError, TypeError, AssertionError, AttributeError):
                    req.reply({'error': 'Solicitud inválida'}, 400)
            else:
                req.route()
        else:
            req.reply({'error': 'Ruta o método no disponible'}, 404)
        status, body = (req.status, req.body)
    elif method in ('GET', 'HEAD'):
        root = (ROOT / 'www').resolve()
        target = (root / (path.lstrip('/') or 'index.html')).resolve()
        if target.is_relative_to(root) and target.is_file():
            body = target.read_bytes()
            mime = guess_type(str(target))[0] or 'application/octet-stream'
        else:
            status = 404
            body = b'No encontrado'
            mime = 'text/plain; charset=utf-8'
    else:
        status = 405
        body = b'Metodo no permitido'
    headers += [('Content-Type', mime), ('Content-Length', str(len(body)))]
    start_response(f'{status} {HTTPStatus(status).phrase}', headers)
    return [b'' if method == 'HEAD' else body]
