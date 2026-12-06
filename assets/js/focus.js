// Current Focus briefing cards on Page 1 (Briefing)
(function () {
    const FILE = './assets/data/focus.json?v=20261207-briefing';
    let focusData = null;

    function ui(key, fallback) {
        return typeof I18N !== 'undefined' && I18N.t ? I18N.t(key, fallback) : (fallback || key);
    }

    function resolveLang(obj) {
        if (typeof obj === 'string') return obj;
        if (!obj || typeof obj !== 'object') return '';
        const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null;
        const lang = (typeof I18N !== 'undefined' && I18N.state && I18N.state.lang) || stored || 'zh-CN';
        if (obj[lang]) return obj[lang];
        if (lang.startsWith('en') && obj['en-US']) return obj['en-US'];
        if (lang.startsWith('zh') && obj['zh-CN']) return obj['zh-CN'];
        if (lang.startsWith('ja') && obj['ja-JP']) return obj['ja-JP'];
        return Object.values(obj)[0] || '';
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function createRecordCard(record) {
        const btn = el('button', 'focus-record-item focus-record--' + (record.role || 'related'));
        btn.type = 'button';

        const top = el('div', 'focus-record-top');
        const titleWrap = el('div', 'focus-record-title-wrap');
        titleWrap.appendChild(el('strong', 'focus-record-name', resolveLang(record.title)));
        if (record.version) {
            titleWrap.appendChild(el('span', 'focus-record-version', record.version));
        }
        top.appendChild(titleWrap);
        if (record.tag) {
            top.appendChild(el('span', 'focus-record-tag', resolveLang(record.tag)));
        }
        btn.appendChild(top);

        if (record.note) {
            btn.appendChild(el('p', 'focus-record-note', resolveLang(record.note)));
        }

        const cue = el('span', 'focus-record-open', ui('roadmap.card.open', 'OPEN RECORD ↗'));
        btn.appendChild(cue);

        btn.addEventListener('click', () => {
            if (window.CyberArchive && typeof window.CyberArchive.openItemById === 'function') {
                window.CyberArchive.openItemById(record.itemId);
            }
        });

        return btn;
    }

    function createFocusCard(item) {
        const allowed = new Set(['primary', 'ongoing', 'exploring']);
        const priority = allowed.has(item.priority) ? item.priority : 'exploring';
        const card = el('article', 'focus-card focus-card--' + priority);

        const meta = el('div', 'focus-card-meta');
        meta.appendChild(el('span', 'focus-card-id', item.id || ''));
        meta.appendChild(el('span', 'focus-card-status', resolveLang(item.statusLabel)));
        card.appendChild(meta);

        card.appendChild(el('h3', 'focus-card-title', resolveLang(item.title)));
        card.appendChild(el('p', 'focus-thesis', resolveLang(item.thesis)));

        if (Array.isArray(item.pillars) && item.pillars.length) {
            const pillars = el('div', 'focus-pillars');
            item.pillars.forEach(p => {
                pillars.appendChild(el('span', 'focus-pillar', p));
            });
            card.appendChild(pillars);
        }

        if (Array.isArray(item.records) && item.records.length) {
            const recordsWrap = el('div', 'focus-records');
            recordsWrap.appendChild(el('div', 'focus-records-label', ui('focus.linkedRecords', 'LINKED RECORDS')));
            const list = el('div', 'focus-records-list');
            item.records.forEach(rec => list.appendChild(createRecordCard(rec)));
            recordsWrap.appendChild(list);
            card.appendChild(recordsWrap);
        }

        if (item.statusNote) {
            const noteBar = el('div', 'focus-status-note');
            noteBar.appendChild(el('span', 'focus-status-dot', ''));
            noteBar.appendChild(el('span', '', resolveLang(item.statusNote)));
            card.appendChild(noteBar);
        }

        return card;
    }

    function render() {
        const host = document.getElementById('focus-briefing');
        if (!host || !focusData) return;
        host.innerHTML = '';

        const grid = el('div', 'focus-grid');
        (focusData.items || []).forEach(item => {
            grid.appendChild(createFocusCard(item));
        });
        host.appendChild(grid);

        const refLink = el('button', 'focus-sheet-ref');
        refLink.type = 'button';
        refLink.appendChild(el('span', 'focus-sheet-ref-tag', ui('focus.sheetRef.tag', 'SHEET 02')));
        refLink.appendChild(el('span', 'focus-sheet-ref-text', ui('focus.sheetRef.text', 'See full projects & roadmap archive →')));
        refLink.addEventListener('click', () => {
            if (window.CyberArchive && typeof window.CyberArchive.setPage === 'function') {
                window.CyberArchive.setPage('archive', { scrollTop: true });
            }
        });
        host.appendChild(refLink);
    }

    async function load() {
        try {
            const res = await fetch(FILE);
            if (!res.ok) throw new Error(res.status);
            focusData = await res.json();
            render();
        } catch (e) {
            console.error('[focus] load failed', e);
        }
    }

    document.addEventListener('DOMContentLoaded', load);
    document.addEventListener('languageChanged', () => {
        if (focusData) render();
    });
})();
