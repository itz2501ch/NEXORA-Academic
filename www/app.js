const catalog = [["Algoritmos", [], 6], ["Programación I", ["Algoritmos"], 6], ["Programación II", ["Programación I"], 4], ["Programación III", ["Programación II"], 6], ["Desarrollo de Aplicaciones Web", [], 4], ["Programación de Dispositivos Móviles", [], 4], ["Desarrollo de Aplicaciones Multiplataforma", [], 4], ["Estructura de Datos", ["Programación I"], 6], ["Ingeniería de Software", [], 4], ["Laboratorio de Diseño de Software", ["Ingeniería de Software"], 4], ["Fábrica de Software", [], 4], ["Algoritmos Avanzados", [], 4], ["Análisis y Diseño de Procedimientos", [], 4], ["Modelado, Diseño y Manejo de Bases de Datos", [], 6], ["Programación en Bases de Datos", ["Modelado, Diseño y Manejo de Bases de Datos"], 6], ["Administración de Bases de Datos", ["Programación en Bases de Datos"], 6], ["Bases de Datos Distribuidas", [], 4], ["Tecnologías de la Información y Comunicación", [], 4], ["Álgebra", [], 4], ["Álgebra Lineal", ["Álgebra"], 4], ["Matemáticas Discretas", [], 6], ["Cálculo Diferencial", [], 6], ["Cálculo Integral", ["Cálculo Diferencial"], 4], ["Probabilidad y Estadística", [], 6], ["Métodos Numéricos", [], 4], ["Investigación de Operaciones", [], 6], ["Simulación", [], 4], ["Habilidad del Pensamiento", [], 5], ["Técnicas de Graficación", ["Álgebra Lineal"], 4], ["Arquitectura de la Información", [], 4], ["Inteligencia Artificial", [], 4], ["Laboratorio de Inteligencia Artificial", [], 4], ["Laboratorio de Usabilidad", [], 4], ["Sistemas Operativos", [], 4], ["Compiladores", ["Programación I"], 4], ["Sistemas Distribuidos", [], 6], ["Optativa I", [], 4], ["Optativa II", [], 4], ["Optativa III", [], 4], ["Optativa IV", [], 4], ["Optativa V", ["Optativa IV"], 4]];
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
class Usuario {
    constructor(idUsuario, nombre, correo = '') { Object.assign(this, { idUsuario, nombre, correo }); }
    iniciarSesion() { return !!this.idUsuario && !!this.nombre; }
}
class Estudiante extends Usuario {
    constructor(id, n) { super(id, n); this.matricula = id; }
    capturarHistorial(registros) { this.historial = new HistorialAcademico(registros); }
}
class HistorialAcademico {
    constructor(registros) { this.registros = registros; }
    calcularCreditos() { return this.registros.filter(r => r.estado === 'Aprobada').reduce((s, r) => s + r.materia.creditos, 0); }
}
class RegistroAcademico {
    constructor(materia, calificacion = null, estado = 'Aprobada') { Object.assign(this, { materia, calificacion, estado }); }
}
class PreferenciaHorario {
    constructor(turno, cantidadMaterias, maximo) { Object.assign(this, { turno, cantidadMaterias, maximo }); }
}
class Materia {
    constructor(clave, nombre, prerrequisitos, creditos) { Object.assign(this, { clave, nombre, prerrequisitos, creditos }); }
}
class SesionClase {
    constructor(dia, horaInicio, horaFin) { Object.assign(this, { dia, horaInicio, horaFin }); }
}
class Grupo {
    constructor(claveGrupo, materia, cupo, sesiones) { Object.assign(this, { claveGrupo, materia, cupo, sesiones }); }
}
class Regla {
    constructor(condicion, conclusion) { Object.assign(this, { condicion, conclusion }); }
    evaluar(hechos) { return this.condicion(hechos); }
}
class BaseConocimiento {
    constructor() { this.maximo = 35; this.umbral = 90; this.reglas = [new Regla(f => !f.aprobada && f.faltantes.length === 0, 'Elegible')]; }
    consultarReglas() { return this.reglas; }
}
class Coordinador extends Usuario {
    validarReglas(maximo, umbral) { if (!Number.isInteger(maximo) || maximo < 1 || maximo > 35 || !Number.isFinite(umbral) || umbral < 0 || umbral > 100)
        throw Error('Valores inválidos'); base.maximo = maximo; base.umbral = umbral; }
}
class Administrador extends Usuario {
    actualizarOferta(grupo, cupo) { if (!Number.isInteger(cupo) || cupo < 0)
        throw Error('Cupo inválido'); grupo.cupo = cupo; }
}
class MotorInferencia {
    constructor(base) { this.base = base; }
    determinarElegibilidad(historial, materias) { const aprobadas = new Set(historial.registros.filter(r => r.estado === 'Aprobada').map(r => r.materia.nombre)); return materias.map(m => { let hechos = { aprobada: aprobadas.has(m.nombre), faltantes: m.prerrequisitos.filter(x => !aprobadas.has(x)) }; return { m, estado: hechos.aprobada ? 'Ya aprobada' : this.base.consultarReglas().some(r => r.evaluar(hechos)) ? 'Elegible' : 'Falta: ' + hechos.faltantes.join(', ') }; }); }
}
class Horario {
    constructor(grupos, periodo = 'Semestre de demostración') { this.grupos = grupos; this.periodo = periodo; this.creditos = grupos.reduce((s, g) => s + g.materia.creditos, 0); }
    validarConflictos(g) { return !this.grupos.some(a => a.sesiones.some(x => g.sesiones.some(y => x.dia === y.dia && x.horaInicio < y.horaFin && y.horaInicio < x.horaFin))); }
}
class ModuloCSP {
    generarCombinaciones(materias, oferta, p) { p.maximo = Math.min(35, p.maximo); let soluciones = [], nodos = 0, agotado = false; const dominio = (m, h) => oferta.filter(g => g.materia === m && g.cupo > 0 && g.sesiones.every(s => p.turno === 'Mixto' || (p.turno === 'Matutino' ? s.horaFin <= 14 : s.horaInicio >= 14)) && h.creditos + m.creditos <= p.maximo && h.validarConflictos(g)); function buscar(resto, h) { if (soluciones.length >= 3 || agotado)
        return; if (++nodos > 100000) {
        agotado = true;
        return;
    } if (h.grupos.length === p.cantidadMaterias) {
        soluciones.push(h);
        return;
    } if (h.grupos.length + resto.length < p.cantidadMaterias)
        return; let opciones = resto.map(m => ({ m, g: dominio(m, h) })).sort((a, b) => a.g.length - b.g.length); if (!opciones.length)
        return; let o = opciones[0], r = resto.filter(m => m !== o.m); for (let g of o.g)
        buscar(r, new Horario([...h.grupos, g])); buscar(r, h); } buscar(materias, new Horario([])); return { soluciones, nodos, agotado }; }
}
class SistemaExperto {
    constructor(base) { this.motor = new MotorInferencia(base); this.csp = new ModuloCSP(); }
    generarHorarios(est, p) { this.memoria = { historial: est.historial, preferencias: p }; let evaluacion = this.motor.determinarElegibilidad(est.historial, materias); return { evaluacion, ...this.csp.generarCombinaciones(evaluacion.filter(x => x.estado === 'Elegible').map(x => x.m), oferta, p) }; }
    explicarResultados(h) { return h.grupos.map(g => g.materia.nombre + ': prerrequisitos cumplidos, grupo ' + g.claveGrupo + ' con ' + g.cupo + ' cupos, sin empalmes.'); }
}
const materias = catalog.map((c, i) => new Materia('M' + (i + 1), ...c)), oferta = materias.flatMap((m, i) => [new Grupo(m.clave + '-A', m, 20, [new SesionClase(i % 5, 8 + i % 3 * 2, 10 + i % 3 * 2), new SesionClase((i + 2) % 5, 8 + i % 3 * 2, 10 + i % 3 * 2)]), new Grupo(m.clave + '-B', m, 15, [new SesionClase((i + 1) % 5, 14 + i % 3 * 2, 16 + i % 3 * 2)])]);
const base = new BaseConocimiento(), sistema = new SistemaExperto(base);
let usuario = null;
const pages = { inicio: 'Panel principal', login: 'Acceso', prefs: 'Preferencias', results: 'Horarios y resultados', gestion: 'Gestión académica' };
function menu() { $('nav').replaceChildren(); let ids = usuario ? ['inicio', ...(usuario instanceof Estudiante ? ['prefs', 'results'] : ['gestion'])] : ['login']; for (let id of ids) {
    let b = document.createElement('button');
    b.textContent = pages[id];
    b.onclick = () => go(id);
    b.dataset.id = id;
    $('nav').append(b);
} }
function go(id) { if (!usuario)
    id = 'login'; if (usuario && id === 'login')
    id = 'inicio'; if (!['inicio', 'login'].includes(id) && (!usuario || (id === 'gestion' ? usuario instanceof Estudiante : !(usuario instanceof Estudiante))))
    id = 'login'; document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== id); $('heading').textContent = pages[id]; document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.id === id)); if (id === 'gestion')
    gestion(); window.scrollTo(0, 0); }
let storageOK = true, db = { accounts: {}, settings: {}, cups: {} }, active = null, restoring = false, token = '', pending = Promise.resolve();
let apiBase = /^https?:$/.test(location.protocol) && !window.cordova ? (location.origin + '/api') : (localStorage.getItem('seoaa-api') || 'http://10.0.2.2:8766/api');
function configAPI() { let v = prompt('Dirección del servidor API', apiBase); if (v) {
    localStorage.setItem('seoaa-api', v.replace(/\/$/, ''));
    location.reload();
} }
async function api(path, body, method = 'POST') { let r = await fetch(apiBase + path, { method, headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); let d; try {
    d = await r.json();
}
catch (e) {
    throw Error('Respuesta no válida del servidor (HTTP ' + r.status + '). Comprueba /api/health y el túnel.');
} if (!r.ok)
    throw Error(d.error || 'Error del servidor'); return d; }
function persist() { if (!active)
    return; let t = token, path = usuario instanceof Estudiante ? '/data' : usuario instanceof Coordinador ? '/settings' : '/cups', payload = JSON.stringify(path === '/data' ? db.accounts[active].data : path === '/settings' ? db.settings : db.cups); pending = pending.catch(() => { }).then(async () => { let r = await fetch(apiBase + path, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t }, body: payload }); if (!r.ok)
    throw Error('No se guardaron los cambios'); }).catch(e => alert(e.message)); }
async function auth(create) { let id = $('mat').value.trim().toLowerCase(), pw = $('password').value, n = $('nombre').value.trim(), msg = $('authmsg'); try {
    msg.textContent = 'Conectando…';
    let response = await api(create ? '/register' : '/login', { id, pw, n, rol: $('rol').value });
    token = response.token;
    let a = response.account;
    db.accounts[id] = a;
    db.settings = response.settings;
    db.cups = response.cups;
    base.maximo = db.settings.maximo || 35;
    base.umbral = db.settings.umbral ?? 90;
    oferta.forEach((g, i) => g.cupo = db.cups[i] ?? (i % 2 ? 15 : 20));
    active = id;
    let C = { Estudiante, Coordinador, Administrador }[a.rol];
    usuario = new C(id, a.n);
    restoring = true;
    let d = a.data || {};
    $('checks').querySelectorAll('input').forEach(x => x.checked = (d.approved || []).includes(+x.value));
    for (let [k, v] of Object.entries({ average: '', bd: '', est: '', turn: 'Matutino', count: 3, limit: 35, ...d.fields }))
        if ($(k))
            $(k).value = v;
    let tpl = document.createElement('template');
    tpl.innerHTML = d.result || 'Configura tus preferencias.';
    tpl.content.querySelectorAll('script,iframe,object,embed,svg,math,style,link,meta,form').forEach(x => x.remove());
    tpl.content.querySelectorAll('*').forEach(x => { for (let a of [...x.attributes])
        if (!['class', 'open', 'colspan', 'rowspan'].includes(a.name))
            x.removeAttribute(a.name); });
    $('out').replaceChildren(tpl.content);
    update();
    restoring = false;
    $('who').textContent = a.n + ' · ' + a.rol;
    $('logout').hidden = false;
    $('password').value = '';
    msg.textContent = '';
    menu();
    go(usuario instanceof Estudiante ? 'inicio' : 'gestion');
}
catch (e) {
    msg.textContent = e.message === 'Failed to fetch' ? 'No se pudo conectar. Inicia server.py y revisa Servidor API.' : e.message;
} }
$('loginform').onsubmit = e => { e.preventDefault(); auth(false); };
function save() { if (restoring || !active || !(usuario instanceof Estudiante))
    return; db.accounts[active].data = { ...db.accounts[active].data, approved: [...$('checks').querySelectorAll('input:checked')].map(x => +x.value), fields: Object.fromEntries(['turn', 'count', 'limit'].map(k => [k, $(k).value])), result: $('out').innerHTML }; persist(); }
async function salir() { save(); await pending; try {
    await api("/logout", {});
}
catch (e) { } token = ""; usuario = null; active = null; $('who').textContent = 'Sin sesión'; $('logout').hidden = true; $('loginform').reset(); menu(); go('login'); }
if (Number.isInteger(db.settings.maximo))
    base.maximo = Math.min(35, Math.max(1, db.settings.maximo));
if (Number.isFinite(db.settings.umbral))
    base.umbral = db.settings.umbral;
oferta.forEach((g, i) => { if (Number.isInteger(db.cups[i]) && db.cups[i] >= 0)
    g.cupo = db.cups[i]; });
$('checks').innerHTML = materias.map((m, i) => `<label class="check"><input type="checkbox" value="${i}"> ${esc(m.nombre)} · ${m.creditos} cr.</label>`).join('');
function registros() { return [...$('checks').querySelectorAll('input:checked')].map(x => new RegistroAcademico(materias[+x.value])); }
function filterSubjects() { let q = $('filter').value.toLowerCase(); $('checks').querySelectorAll('label').forEach(l => l.hidden = !l.textContent.toLowerCase().includes(q)); }
function markAll(v) { $('checks').querySelectorAll('input').forEach(x => x.checked = v); update(); }
$('checks').addEventListener('change', update);
function update() { let r = registros(), c = new HistorialAcademico(r).calcularCreditos(); $('acc').value = c; $('credits').textContent = c; $('progress').value = c; $('passed').textContent = r.length; $('selectedCount').textContent = r.length + ' seleccionadas'; $('avg').textContent = 'Opcional'; save(); }
function gestion() { let b = $('gestionBody'); if (usuario instanceof Coordinador) {
    $('gestionTitle').textContent = 'Validación de reglas';
    b.innerHTML = `<p>Reglas de demostración del periodo. No son normativa oficial.</p><label>Máximo de créditos <input id="mx" type="number" min="1" max="35" value="${base.maximo}"></label><label>Umbral de recomendación <input id="um" type="number" min="0" max="100" value="${base.umbral}"></label><button onclick="guardarReglas()">Validar reglas</button><p id="estado"></p>`;
}
else {
    $('gestionTitle').textContent = 'Oferta de grupos y cupos';
    b.innerHTML = '<p>Actualiza los cupos de la oferta simulada.</p><div class="scroll"><table><tr><th>Materia</th><th>Grupo</th><th>Cupo</th></tr>' + oferta.map((g, i) => `<tr><td>${esc(g.materia.nombre)}</td><td>${g.claveGrupo}</td><td><input type="number" min="0" value="${g.cupo}" onchange="guardarCupo(${i},this)"></td></tr>`).join('') + '</table></div>';
} }
function guardarReglas() { try {
    usuario.validarReglas(+$('mx').value, +$('um').value);
    db.settings = { maximo: base.maximo, umbral: base.umbral };
    persist();
    $('estado').textContent = 'Reglas actualizadas.';
}
catch (e) {
    $('estado').textContent = e.message;
} }
function guardarCupo(i, x) { try {
    if (x.value === '')
        throw Error('Ingresa un cupo');
    usuario.actualizarOferta(oferta[i], +x.value);
    db.cups[i] = oferta[i].cupo;
    persist();
}
catch (e) {
    alert(e.message);
    x.value = oferta[i].cupo;
} }
function generate() { if (!(usuario instanceof Estudiante)) {
    go('login');
    return;
} for (let id of ['count', 'limit'])
    if (!$(id).reportValidity())
        return; if (!$('count').value || !$('limit').value) {
    alert('Completa cantidad y créditos');
    return;
} update(); usuario.capturarHistorial(registros()); let p = new PreferenciaHorario($('turn').value, +$('count').value, Math.min(+$('limit').value, base.maximo)); let r = sistema.generarHorarios(usuario, p), dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']; let html = `<p>Historial validado · máximo aplicado: ${p.maximo} créditos · ${r.nodos} estados explorados.</p><details><summary>Evaluación de materias</summary><table>${r.evaluacion.map(x => `<tr><td>${esc(x.m.nombre)}</td><td>${esc(x.estado === 'Elegible' && !oferta.some(g => g.materia === x.m && g.cupo > 0) ? 'Sin cupo' : x.estado)}</td></tr>`).join('')}</table></details>`; if (['Programación en Bases de Datos', 'Probabilidad y Estadística'].every(n => usuario.historial.registros.some(x => x.materia.nombre === n)))
    html += '<p>Ruta sugerida: Ciencia de Datos (por materias aprobadas).</p>'; if (!r.soluciones.length)
    html += '<p class="warn">' + (r.agotado ? 'Límite de búsqueda alcanzado.' : 'No hay horarios factibles.') + ' Reduce la carga o cambia el turno.</p>'; for (let [i, h] of r.soluciones.entries()) {
    html += `<h2>Propuesta ${i + 1} · ${h.creditos} créditos</h2><div class="scroll"><table><tr><th>Hora</th>${dias.map(d => '<th>' + d + '</th>').join('')}</tr>${[8, 10, 12, 14, 16, 18].map(t => '<tr><td>' + t + ':00–' + (t + 2) + ':00</td>' + dias.map((d, j) => '<td>' + h.grupos.filter(g => g.sesiones.some(s => s.dia === j && s.horaInicio === t)).map(g => esc(g.materia.nombre) + ' · ' + g.claveGrupo).join('') + '</td>').join('') + '</tr>').join('')}</table></div><details><summary>Justificación</summary>${sistema.explicarResultados(h).map(x => '<p>' + esc(x) + '</p>').join('')}</details>`;
    if (['Inteligencia Artificial', 'Sistemas Operativos'].every(n => h.grupos.some(g => g.materia.nombre === n)))
        html += '<p class="warn">Carga teórica alta: consulta al coordinador.</p>';
} $('out').innerHTML = html + '<p class="muted">Oferta simulada. No realiza inscripción oficial.</p>'; save(); go('results'); }
for (let k of ['turn', 'count', 'limit'])
    $(k).addEventListener('change', update);
$('progress').max = materias.reduce((a, m) => a + m.creditos, 0);
menu();
go('login');
if (!storageOK)
    $('authmsg').textContent = 'Abre el archivo descargado en Chrome o Edge para permitir el almacenamiento local.';
