// Main interactions: backToTop, dynamic year, minor enhancements

(function () {
    const backBtn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 380) backBtn.classList.add('visible');
        else backBtn.classList.remove('visible');
    }, { passive: true });
    backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // dynamic year
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();

    // theme toggle (light <-> dark gray)
    const STORAGE_KEY = 'theme';
    const root = document.documentElement;
    function applyTheme(val) {
        if (val === 'dark') { root.setAttribute('data-theme', 'dark'); }
        else { root.removeAttribute('data-theme'); }
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    applyTheme(saved);
    let btn = document.getElementById('themeToggle');
    if (!btn) {
        const header = document.querySelector('header .lang-switch') || document.querySelector('header');
        if (header) {
            btn = document.createElement('button');
            btn.id = 'themeToggle';
            btn.style.marginLeft = '12px';
            btn.style.border = '1px solid var(--divider-bold)';
            btn.style.background = 'var(--bg-alt)';
            btn.style.padding = '6px 14px';
            btn.style.borderRadius = '0';
            btn.style.fontSize = '10px';
            btn.style.cursor = 'pointer';
            btn.style.letterSpacing = '1.5px';
            btn.style.fontWeight = '600';
            btn.style.fontFamily = "'IBM Plex Mono', monospace";
            btn.style.textTransform = 'uppercase';
            header.appendChild(btn);
        }
    }
    function updateBtn() {
        if (!btn) return;
        const key = root.getAttribute('data-theme') === 'dark' ? 'theme.light' : 'theme.dark';
        btn.textContent = typeof I18N !== 'undefined' ? I18N.t(key, key === 'theme.light' ? 'Light' : 'Dark') : (key === 'theme.light' ? 'Light' : 'Dark');
    }
    updateBtn();
    document.addEventListener('languageChanged', updateBtn);
    btn && btn.addEventListener('click', () => {
        const nowDark = root.getAttribute('data-theme') === 'dark';
        if (nowDark) { root.removeAttribute('data-theme'); localStorage.setItem(STORAGE_KEY, 'light'); }
        else { root.setAttribute('data-theme', 'dark'); localStorage.setItem(STORAGE_KEY, 'dark'); }
        updateBtn();
    });

    // Two-sheet physical dossier navigation (briefing <-> archive) synced with URL hash
    const ARCHIVE_HASHES = new Set(['archive', 'roadmap', 'projects']);
    let currentPage = 'briefing';

    function ui(key, fallback) {
        return typeof I18N !== 'undefined' && I18N.t ? I18N.t(key, fallback) : (fallback || key);
    }

    function resolvePageFromHash(hash) {
        const clean = String(hash || '').replace(/^#/, '').toLowerCase();
        return ARCHIVE_HASHES.has(clean) ? 'archive' : 'briefing';
    }

    function syncSheetChrome() {
        const isArchive = currentPage === 'archive';
        const desk = document.getElementById('dossier-desk');
        if (desk) desk.setAttribute('data-active-page', currentPage);

        const underlay = document.getElementById('sheet-underlay');
        const peekNum = document.getElementById('sheet-peek-num');
        const peekLabel = document.getElementById('sheet-peek-label');
        const peekArrow = document.getElementById('sheet-peek-arrow');
        if (peekNum) peekNum.textContent = isArchive ? '01' : '02';
        if (peekLabel) {
            peekLabel.textContent = isArchive
                ? ui('sheet.peek.briefing', 'BRIEFING · 简报')
                : ui('sheet.peek.archive', 'ARCHIVE · 档案库');
        }
        if (peekArrow) peekArrow.textContent = isArchive ? '◂' : '▸';
        if (underlay) {
            underlay.setAttribute(
                'aria-label',
                isArchive
                    ? ui('sheet.turn.toBriefing', 'Back to Sheet 01: Briefing')
                    : ui('sheet.turn.toArchive', 'Turn to Sheet 02: Archive')
            );
        }

        const pageCode = document.getElementById('sheet-page-code');
        const turnText = document.getElementById('sheet-turn-text');
        const turnArrow = document.getElementById('sheet-turn-arrow');
        const turnBar = document.getElementById('sheet-turn-bar');
        if (turnBar) turnBar.classList.toggle('is-back', isArchive);
        if (pageCode) {
            pageCode.textContent = isArchive
                ? ui('sheet.code.archive', 'SHEET 02 / 02 · ARCHIVE')
                : ui('sheet.code.briefing', 'SHEET 01 / 02 · BRIEFING');
        }
        if (turnText) {
            turnText.textContent = isArchive
                ? ui('sheet.turn.toBriefing', 'Back to Sheet 01: Briefing')
                : ui('sheet.turn.toArchive', 'Turn to Sheet 02: Archive');
        }
        if (turnArrow) turnArrow.textContent = isArchive ? '←' : '→';
    }

    function playTurnAnimation(direction) {
        const sheet = document.getElementById('dossier-sheet');
        if (!sheet) return;
        sheet.classList.remove('is-turning-next', 'is-turning-prev');
        void sheet.offsetWidth;
        sheet.classList.add(direction === 'next' ? 'is-turning-next' : 'is-turning-prev');
    }

    function setPage(page, options) {
        const target = page === 'archive' ? 'archive' : 'briefing';
        const opts = options || {};
        const changed = target !== currentPage;
        currentPage = target;

        document.querySelectorAll('.dossier-page').forEach(panel => {
            const active = panel.dataset.page === target;
            panel.hidden = !active;
            panel.classList.toggle('is-active', active);
        });

        syncSheetChrome();

        if (changed && opts.animate !== false) {
            playTurnAnimation(target === 'archive' ? 'next' : 'prev');
        }

        if (opts.updateHash !== false) {
            const nextHash = '#' + target;
            if (window.location.hash !== nextHash) {
                if (opts.replaceHash && history.replaceState) {
                    history.replaceState(null, '', nextHash);
                } else {
                    window.location.hash = nextHash;
                }
            }
        }
        if (opts.scrollTop) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        document.dispatchEvent(new CustomEvent('dossierPageChanged', { detail: { page: target } }));
    }

    function togglePage(scrollTop) {
        setPage(currentPage === 'archive' ? 'briefing' : 'archive', { scrollTop: !!scrollTop });
    }

    const underlayBtn = document.getElementById('sheet-underlay');
    if (underlayBtn) {
        underlayBtn.addEventListener('click', () => togglePage(true));
        underlayBtn.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                togglePage(true);
            }
        });
    }
    const turnBtn = document.getElementById('sheet-turn-btn');
    if (turnBtn) {
        turnBtn.addEventListener('click', () => togglePage(true));
    }

    document.addEventListener('languageChanged', syncSheetChrome);

    window.addEventListener('hashchange', () => {
        setPage(resolvePageFromHash(window.location.hash), { updateHash: false });
    });

    setPage(resolvePageFromHash(window.location.hash), { updateHash: false, animate: false });

    window.CyberArchive = Object.assign(window.CyberArchive || {}, {
        setPage
    });
})();
