(() => {
    const names = { subjects: 'Materias', calendar: 'Calendario', goals: 'Mis metas', grades: 'Calificaciones', simulation: 'Simulador', assistant: 'Nexora AI', profile: 'Mi perfil', settings: 'Personalización', editor: 'Editar horario' };
    const icons = { subjects: '▤', calendar: '▦', goals: '◎', grades: '↗', simulation: '◈', assistant: '✦', profile: '☺', settings: '⚙', editor: '▥' };
    const originalMenu = menu, originalGo = go, originalUpdate = update;
    let current = '', chat = [], chatOwner = null;
    const data = () => { let a = db.accounts[active]; if (!a)
        return {}; return a.data.nexora || (a.data.nexora = { events: [], goals: [], grades: {}, groups: [], profile: {} }); };
    const store = () => save();
    const notify = t => { let x = $('toast'); x.textContent = t; x.classList.add('visible'); setTimeout(() => x.classList.remove('visible'), 2600); };
    const student = () => usuario instanceof Estudiante;
    menu = function () { originalMenu(); if (active !== chatOwner) {
        chat = [];
        chatOwner = active;
    } if (student())
        for (const [id, name] of Object.entries(names)) {
            let b = document.createElement('button');
            b.textContent = icons[id] + ' ' + name;
            b.dataset.id = id;
            b.onclick = () => go(id);
            $('nav').append(b);
        } $('nxFloat').hidden = !student(); };
    go = function (id) { if (names[id] && student()) {
        if (id === 'assistant')
            chat = [];
        current = id;
        document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== 'extra');
        $('heading').textContent = names[id];
        document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.id === id));
        render();
        window.scrollTo(0, 0);
    }
    else {
        current = '';
        originalGo(id);
        if (id === 'inicio' && student())
            dashboard();
    } };
    update = function () { originalUpdate(); if (student())
        dashboard(); };
    function dashboard() { let d = data(), total = materias.reduce((a, m) => a + m.creditos, 0), c = +$('acc').value; let due = d.events.filter(e => !e.done && e.date <= new Date().toLocaleDateString('en-CA')).length; $('dashExtra').innerHTML = `<div class="nxgrid"><div class="nxitem"><h3>${Math.round(c / total * 100)}% del catálogo</h3><progress max="${total}" value="${c}"></progress></div><div class="nxitem"><h3>${d.goals.filter(g => g.done).length}/${d.goals.length} metas</h3><button onclick="go('goals')">Ver metas</button></div><div class="nxitem"><h3>${due} pendientes vencidos o de hoy</h3><button onclick="go('calendar')">Calendario</button></div></div>`; }
    const button = (label, action) => `<button onclick="nx.${action}">${label}</button>`;
    function render() {
        let d = data(), b = $('extraBody'), h = `<h2>${names[current]}</h2>`;
        if (current === 'subjects') {
            let evals = sistema.motor.determinarElegibilidad(new HistorialAcademico(registros()), materias);
            h += `<input id="nxSearch" placeholder="Buscar materia" oninput="nx.filter(this.value)"><div class="nxgrid">${evals.map(x => `<div class="nxitem nxsubject"><strong>${esc(x.m.nombre)}</strong><p>${x.m.creditos} créditos · ${esc(x.estado)}</p></div>`).join('')}</div>`;
        }
        if (current === 'calendar' || current === 'goals') {
            let k = current === 'calendar' ? 'events' : 'goals';
            h += `<form id="nxForm" class="nxbar"><input id="nxText" required maxlength="120" placeholder="${k === 'events' ? 'Tarea, examen o evento' : 'Nueva meta'}">${k === 'events' ? '<input id="nxDate" type="date" required>' : ''}<button>Agregar</button></form><div class="nxgrid">${d[k].map((x, i) => `<div class="nxitem"><strong>${esc(x.text)}</strong><p>${esc(x.date || '')} ${x.done ? '✓ Completado' : 'Pendiente'}</p>${button(x.done ? 'Reabrir' : 'Completar', `toggle('${k}',${i})`)}${button('Eliminar', `remove('${k}',${i})`)}</div>`).join('')}</div>`;
        }
        if (current === 'grades') {
            let entries = Object.values(d.grades), avg = entries.length ? (entries.reduce((a, v) => a + v, 0) / entries.length).toFixed(2) : '—';
            h += `<h3>Promedio simple: ${avg}/100</h3><form id="nxForm" class="nxbar"><select id="nxSubject">${materias.map((m, i) => `<option value="${i}">${esc(m.nombre)}</option>`).join('')}</select><input id="nxGrade" type="number" min="0" max="100" step="0.01" required placeholder="Calificación"><button>Guardar</button></form><div class="nxgrid">${Object.entries(d.grades).map(([i, v]) => `<div class="nxitem">${esc(materias[i].nombre)}<h3>${v}</h3>${button('Eliminar', `delGrade(${i})`)}</div>`).join('')}</div>${button('Imprimir / PDF', 'print()')}`;
        }
        if (current === 'simulation') {
            let remaining = materias.filter(m => !registros().some(r => r.materia === m)), c = remaining.reduce((a, m) => a + m.creditos, 0);
            h += `<p>Proyección orientativa del catálogo, sin garantizar oferta ni seriación futura.</p><div class="nxgrid"><div class="nxitem"><h3>${c} créditos restantes</h3></div><div class="nxitem"><h3>${Math.ceil(c / Math.min(35, base.maximo))} semestres como mínimo teórico</h3></div></div><p>Materias elegibles ahora:</p>${sistema.motor.determinarElegibilidad(new HistorialAcademico(registros()), materias).filter(x => x.estado === 'Elegible').map(x => `<p>${esc(x.m.nombre)} · ${x.m.creditos} cr.</p>`).join('')}`;
        }
        if (current === 'assistant') {
            h += `<p>Asistente local basado en reglas académicas; no utiliza IA generativa.</p><button onclick="nx.clearChat()">Nueva conversación</button><div class="nxbar">${["Mis materias", "Mis créditos", "Mis horarios", "Mis metas", "Mis actividades", "Ayuda"].map(q => `<button onclick="nx.ask('${q}')">${q}</button>`).join('')}</div><div class="nxchat">${chat.map(x => `<p><b>${x.who}</b> ${esc(x.text)}</p>`).join('')}</div><form id="nxForm" class="nxbar"><input id="nxText" required placeholder="Pregunta por créditos, horarios o materias"><button>Enviar</button></form>`;
        }
        if (current === 'profile') {
            h += `<p>${esc(usuario.nombre)} · ${esc(active)}</p>${d.profile.photo ? `<img class="nxphoto" src="${esc(d.profile.photo)}" alt="Foto de perfil">` : ''}<form id="nxForm"><label>Alias <input id="nxText" maxlength="60" value="${esc(d.profile.alias || '')}"></label><label>Foto <input id="nxPhoto" type="file" accept="image/png,image/jpeg,image/webp"></label><button>Guardar perfil</button></form>`;
        }
        if (current === 'settings') {
            h += `<p>Personaliza tu experiencia en este dispositivo.</p>${button('Cambiar tema', 'theme()')}${button('Reducir / activar movimiento', 'motion()')}<label>Color de acento <input type="color" value="${localStorage.getItem('nxColor') || '#7c3aed'}" onchange="nx.color(this.value)"></label>`;
        }
        if (current === 'editor') {
            let selected = d.groups.map(i => oferta[i]).filter(Boolean);
            h += `<p>Construye un horario sin empalmes. Arrastra grupos a la selección o usa Agregar.</p><h3>${selected.reduce((a, g) => a + g.materia.creditos, 0)} / ${base.maximo} créditos</h3><div class="nxitem" ondragover="event.preventDefault()" ondrop="event.preventDefault();nx.addGroup(Number(event.dataTransfer.getData('text/plain')))"><b>Mi horario</b>${selected.map(g => `<p>${esc(g.materia.nombre)} · ${g.claveGrupo} · ${g.sesiones.map(s => ['Lu', 'Ma', 'Mi', 'Ju', 'Vi'][s.dia] + ' ' + s.horaInicio + ':00').join(', ')} ${button('Quitar', `dropGroup(${oferta.indexOf(g)})`)}</p>`).join('')}</div>${button('Imprimir / PDF', 'print()')}<div class="nxgrid">${oferta.map((g, i) => `<div class="nxitem" draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${i}')">${esc(g.materia.nombre)} · ${g.claveGrupo}<p>${g.sesiones.map(s => ['Lu', 'Ma', 'Mi', 'Ju', 'Vi'][s.dia] + ' ' + s.horaInicio + ':00').join(', ')}</p>${button('Agregar', `addGroup(${i})`)}</div>`).join('')}</div>`;
        }
        b.innerHTML = h;
        let f = $('nxForm');
        if (f)
            f.onsubmit = async (e) => { e.preventDefault(); if (current === 'calendar' || current === 'goals') {
                let k = current === 'calendar' ? 'events' : 'goals';
                d[k].push({ text: $('nxText').value.trim(), date: $('nxDate')?.value || '', done: false });
            } if (current === 'grades')
                d.grades[$('nxSubject').value] = +$('nxGrade').value; if (current === 'assistant') {
                nx.ask($('nxText').value);
                return;
            } if (current === 'profile') {
                d.profile.alias = $('nxText').value;
                let file = $('nxPhoto').files[0];
                if (file) {
                    if (file.size > 250000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                        notify('Usa una imagen PNG, JPG o WebP menor a 250 KB');
                        return;
                    }
                    d.profile.photo = await new Promise(r => { let fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
                }
            } store(); render(); notify('Cambios registrados'); };
    }
    function answer(q) { const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let t = norm(q), d = data(), r = registros(), ev = sistema.motor.determinarElegibilidad(new HistorialAcademico(r), materias), c = r.reduce((a, x) => a + x.materia.creditos, 0), total = materias.reduce((a, m) => a + m.creditos, 0), list = a => a.join('; ') || 'Ninguno'; let m = ev.find(x => norm(x.m.nombre) === t) || ev.filter(x => t.includes(norm(x.m.nombre))).sort((a, b) => b.m.nombre.length - a.m.nombre.length)[0]; if (m)
        return `${m.m.nombre}: ${m.estado}. ${m.m.creditos} créditos. Prerrequisitos: ${list(m.m.prerrequisitos)}. Grupos: ${list(oferta.filter(g => g.materia === m.m).map(g => g.claveGrupo + ' (' + g.cupo + ' cupos)'))}.`; if (/credito|avance|progreso|semestre|simul/.test(t))
        return `Aprobados: ${c} de ${total} créditos del catálogo (${Math.round(c / total * 100)}%). Restan ${total - c}; mínimo teórico ${Math.ceil((total - c) / base.maximo)} semestres. Límite por semestre: ${base.maximo}.`; if (/horario|turno|empalme/.test(t))
        return `Turno: ${$('turn').value}. Materias solicitadas: ${$('count').value}. Horario editado: ${list(d.groups.map(i => oferta[i]).filter(Boolean).map(g => g.materia.nombre + ' ' + g.claveGrupo + ' ' + g.sesiones.map(s => ['Lu', 'Ma', 'Mi', 'Ju', 'Vi'][s.dia] + ' ' + s.horaInicio + ':00').join(', ')))}. Genera propuestas en Preferencias; se validan cupos, créditos y empalmes.`; if (/meta|objetivo/.test(t))
        return `Metas: ${list(d.goals.map(g => g.text + ' — ' + (g.done ? 'completada' : 'pendiente')))}.`; if (/calendario|actividad|tarea|examen|evento|recordatorio/.test(t))
        return `Actividades: ${list(d.events.map(e => e.text + ' ' + e.date + ' — ' + (e.done ? 'completada' : 'pendiente')))}.`; if (/promedio|calificacion/.test(t)) {
        let v = Object.values(d.grades);
        return v.length ? 'Promedio opcional: ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2) + '/100.' : 'No hay calificaciones registradas. Son opcionales.';
    } if (/perfil|cuenta|alias/.test(t))
        return `Perfil: ${d.profile.alias || usuario.nombre}. Puedes editar alias y foto en Mi perfil.`; if (/tema|color|oscuro|ajuste|movimiento/.test(t))
        return 'En Personalización puedes cambiar tema, color de acento y movimiento.'; if (/aprobada|kardex|historial/.test(t))
        return 'Aprobadas: ' + list(r.map(x => x.materia.nombre)); if (/bloque|prerrequis|pendiente/.test(t))
        return 'Pendientes: ' + list(ev.filter(x => x.estado !== 'Ya aprobada').map(x => x.m.nombre + ' — ' + x.estado)); if (/materia|recomen|elegib/.test(t))
        return 'Elegibles: ' + list(ev.filter(x => x.estado === 'Elegible').map(x => x.m.nombre)); if (/regla|sistema experto|administr/.test(t))
        return 'El motor comprueba materias aprobadas, prerrequisitos, cupos, empalmes y máximo de créditos. La oferta es simulada; coordinador y administrador gestionan reglas y cupos.'; return 'Puedo consultar materias (escribe su nombre), créditos, horarios, historial, calendario, metas, promedio opcional, perfil, personalización y reglas. No entendí esa pregunta; prueba una de estas categorías.'; }
    window.nx = { clearChat: () => { chat = []; render(); }, ask: q => { if (!q.trim())
            return; chat.push({ who: 'Tú', text: q }, { who: 'Nexora', text: answer(q) }); render(); let el = document.querySelector('.nxchat'); if (el)
            el.scrollTop = el.scrollHeight; }, filter: q => document.querySelectorAll('.nxsubject').forEach(x => x.hidden = !x.textContent.toLowerCase().includes(q.toLowerCase())), toggle: (k, i) => { let x = data()[k][i]; x.done = !x.done; store(); render(); notify(x.done ? '¡Objetivo cumplido! ✨' : 'Reabierto'); }, remove: (k, i) => { data()[k].splice(i, 1); store(); render(); }, delGrade: i => { delete data().grades[i]; store(); render(); }, print: () => window.print(), theme: () => $('themeToggle').click(), motion: () => { document.body.classList.toggle('nxreduce'); localStorage.setItem('nxMotion', document.body.classList.contains('nxreduce') ? '1' : '0'); }, color: c => { document.documentElement.style.setProperty('--accent', c); localStorage.setItem('nxColor', c); }, addGroup: i => { let g = oferta[i], d = data(), h = new Horario(d.groups.map(j => oferta[j])); let eligible = sistema.motor.determinarElegibilidad(new HistorialAcademico(registros()), materias).some(x => x.m === g?.materia && x.estado === 'Elegible'); if (!g || !eligible || g.cupo <= 0 || h.grupos.some(x => x.materia === g.materia) || !h.validarConflictos(g) || h.creditos + g.materia.creditos > base.maximo) {
            notify('Grupo no elegible, sin cupo, repetido, empalmado o excede créditos');
            return;
        } d.groups.push(i); store(); render(); }, dropGroup: i => { data().groups = data().groups.filter(j => j !== i); store(); render(); } };
    let floating = document.createElement('button');
    floating.id = 'nxFloat';
    floating.className = 'nxfloat';
    floating.textContent = '✦ Nexora AI';
    floating.hidden = true;
    floating.onclick = () => go('assistant');
    document.body.append(floating);
    if (localStorage.getItem('nxMotion') === '1')
        document.body.classList.add('nxreduce');
    if (localStorage.getItem('nxColor'))
        nx.color(localStorage.getItem('nxColor'));
    menu();
})();
