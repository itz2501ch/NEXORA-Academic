from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import sqlite3, json, hashlib, secrets, hmac, os
from functools import partial
ROOT = Path(__file__).resolve().parent
DB = ROOT / 'seoaa.sqlite3'

def connect():
    return sqlite3.connect(DB)
with connect() as c:
    c.executescript('CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,n TEXT,rol TEXT,salt TEXT,hash TEXT,data TEXT DEFAULT "{}"); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,id TEXT); CREATE TABLE IF NOT EXISTS config(k TEXT PRIMARY KEY,v TEXT);')

def digest(p, s):
    return hashlib.pbkdf2_hmac('sha256', p.encode(), bytes.fromhex(s), 210000).hex()

class Handler(SimpleHTTPRequestHandler):

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')
        super().end_headers()

    def reply(self, d, status=200):
        b = json.dumps(d, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        if urlsplit(self.path).path.rstrip('/') == '/api/health':
            return self.reply({'ok': True})
        super().do_GET()

    def do_POST(self):
        self.route()

    def do_PUT(self):
        self.route()

    def route(self):
        try:
            size = int(self.headers.get('Content-Length', 0))
            assert 0 < size < 1000000, 'Solicitud inválida'
            d = json.loads(self.rfile.read(size))
            path = urlsplit(self.path).path.rstrip('/')
            with connect() as c:

                def config(k):
                    r = c.execute('SELECT v FROM config WHERE k=?', (k,)).fetchone()
                    return json.loads(r[0]) if r else {}
                if path in ('/api/register', '/api/login'):
                    i = d['id'].strip().lower()
                    pw = d['pw']
                    assert i and len(pw) >= 6, 'Matrícula y contraseña de al menos 6 caracteres'
                    if path.endswith('register'):
                        n = d['n'].strip()
                        rol = d['rol']
                        assert n and rol in ('Estudiante', 'Coordinador', 'Administrador'), 'Datos inválidos'
                        salt = secrets.token_hex(16)
                        try:
                            c.execute('INSERT INTO users(id,n,rol,salt,hash) VALUES(?,?,?,?,?)', (i, n, rol, salt, digest(pw, salt)))
                        except sqlite3.IntegrityError:
                            return self.reply({'error': 'La cuenta ya existe'}, 409)
                    r = c.execute('SELECT n,rol,salt,hash,data FROM users WHERE id=?', (i,)).fetchone()
                    if not r or not hmac.compare_digest(r[3], digest(pw, r[2])):
                        return self.reply({'error': 'Matrícula o contraseña incorrecta'}, 401)
                    t = secrets.token_urlsafe(32)
                    c.execute('INSERT INTO sessions VALUES(?,?)', (t, i))
                    return self.reply({'token': t, 'account': {'n': r[0], 'rol': r[1], 'data': json.loads(r[4])}, 'settings': config('settings'), 'cups': config('cups')})
                t = self.headers.get('Authorization', '').removeprefix('Bearer ')
                r = c.execute('SELECT users.id,rol FROM users JOIN sessions ON users.id=sessions.id WHERE token=?', (t,)).fetchone()
                if not r:
                    return self.reply({'error': 'Sesión inválida'}, 401)
                i, rol = r
                if path == '/api/logout':
                    c.execute('DELETE FROM sessions WHERE token=?', (t,))
                elif path == '/api/data' and rol == 'Estudiante':
                    c.execute('UPDATE users SET data=? WHERE id=?', (json.dumps(d), i))
                elif (path, rol) in (('/api/settings', 'Coordinador'), ('/api/cups', 'Administrador')):
                    k = path.split('/')[-1]
                    if k == 'settings':
                        assert type(d['maximo']) is int and 1 <= d['maximo'] <= 35 and (0 <= d['umbral'] <= 100), 'Reglas inválidas'
                    else:
                        assert all((str(x).isdigit() and 0 <= int(x) < 82 and (type(v) is int) and (v >= 0) for x, v in d.items())), 'Cupos inválidos'
                    c.execute('INSERT OR REPLACE INTO config VALUES(?,?)', (k, json.dumps(d)))
                else:
                    return self.reply({'error': 'Acceso denegado'}, 403)
                return self.reply({'ok': True})
        except (ValueError, KeyError, TypeError, AssertionError) as e:
            self.reply({'error': str(e)}, 400)
if __name__ == '__main__':
    print('NEXORA Academic: http://localhost:8766', flush=True)
    ThreadingHTTPServer((os.getenv('TASK_HOST', '127.0.0.1'), 8766), partial(Handler, directory=str(ROOT / 'www'))).serve_forever()
