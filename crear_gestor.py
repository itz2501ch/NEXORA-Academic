from server import connect, digest
import getpass, secrets
id = input('Matrícula: ').strip().lower()
n = input('Nombre: ').strip()
rol = input('Rol (Coordinador/Administrador): ').strip()
pw = getpass.getpass('Contraseña (mínimo 6): ')
if not id or not n or rol not in ('Coordinador', 'Administrador') or (len(pw) < 6):
    raise SystemExit('Datos inválidos')
salt = secrets.token_hex(16)
with connect() as c:
    c.execute('INSERT INTO users(id,n,rol,salt,hash) VALUES(?,?,?,?,?)', (id, n, rol, salt, digest(pw, salt)))
print('Cuenta creada')
