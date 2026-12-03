(() => {
    const icons = { inicio: '⌂', login: '↪', prefs: '☷', results: '▦', gestion: '⚙' };
    const nav = document.getElementById('nav'), aside = document.querySelector('aside'), mobile = document.getElementById('mobileMenu');
    const decorate = () => nav.querySelectorAll('button').forEach(b => { b.dataset.icon = icons[b.dataset.id] || '•'; if (b.classList.contains('active'))
        b.setAttribute('aria-current', 'page');
    else
        b.removeAttribute('aria-current'); });
    new MutationObserver(decorate).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    decorate();
    mobile.onclick = () => { let open = aside.classList.toggle('expanded'); mobile.setAttribute('aria-expanded', String(open)); if (open)
        aside.scrollIntoView({ behavior: 'smooth' }); };
    nav.addEventListener('click', () => { aside.classList.remove('expanded'); mobile.setAttribute('aria-expanded', 'false'); });
    const theme = document.getElementById('themeToggle');
    function setTheme(d) { document.body.classList.toggle('dark', d); theme.textContent = d ? '☀ Tema claro' : '◐ Tema oscuro'; try {
        localStorage.setItem('seoaa-theme', d ? 'dark' : 'light');
    }
    catch { } }
    try {
        setTheme(localStorage.getItem('seoaa-theme') === 'dark');
    }
    catch {
        setTheme(false);
    }
    theme.onclick = () => setTheme(!document.body.classList.contains('dark'));
    const pass = document.getElementById('password'), show = document.getElementById('showPassword');
    show.onclick = () => { let visible = pass.type === 'password'; pass.type = visible ? 'text' : 'password'; show.textContent = visible ? 'Ocultar' : 'Mostrar'; show.setAttribute('aria-pressed', String(visible)); };
    const toast = document.getElementById('toast');
    let timer;
    function notify(s) { toast.textContent = s; toast.classList.add('visible'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('visible'), 3200); }
    document.getElementById('checks').addEventListener('change', () => notify(document.getElementById('selectedCount').textContent + ' · ' + document.getElementById('acc').value + ' créditos'));
    const heading = document.getElementById('heading');
    new MutationObserver(() => { if (heading.textContent === 'Horarios y resultados')
        notify('Consulta tus resultados académicos'); }).observe(heading, { childList: true });
})();
