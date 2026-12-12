/**
 * Superday — core app: routing, home, question bank,
 * brain teasers, contribute, command palette.
 */
(() => {
  const D = window.MMF_DATA;
  const S = window.MMF_STORE;
  const C = window.MMF_CONFIG || {};

  // ---------- Real question bank (assets/js/bank.js, generated from the MMF PDF) ----------
  // Mock-list questions feed the mock interview; real interview questions fill the bank page.
  // Brain teasers still come from data.js.
  const RB = window.MMF_BANK || { categories: [], mock: [], interviews: [] };
  const escText = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fromBank = (x, kind) => ({
    id: x.id, kind, title: x.text, prompt: `<span class="no-math">${escText(x.text)}</span>`,
    topic: x.category, difficulty: null, tracks: [], firms: [],
    firm: x.firm || '', role: x.role || '', round: x.round || '',
    hint: '', solution: '', followUps: [], keyPoints: [], contributor: 'MMF ’27',
  });
  D.topics = [...RB.categories, { id: 'brainteasers', name: 'Brain teasers' }];
  D.questions = [
    ...RB.interviews.map((x) => fromBank(x, 'interview')),
    ...RB.mock.map((x) => fromBank(x, 'mock')),
    ...D.questions.filter((q) => q.topic === 'brainteasers').map((q) => ({ ...q, kind: 'teaser', firms: [], firm: '', role: '' })),
  ];
  // Logo files in assets/logos. "wide" ones are wordmarks, shown at a fixed height.
  const LOGOS = [[/^AON/, 'aon.png'], [/^BMO/, 'bmo.svg', true], [/^CIBC/, 'cibc.png'], [/^Cortland/, 'cortland.png'],
    [/^Deloitte/, 'deloitte.png'], [/HOOPP/, 'hoopp.svg', true], [/IMCO/, 'imco.svg', true], [/^Manulife/, 'manulife.png'],
    [/^National Bank/, 'nbf.png'], [/^OMERS/, 'omers.png'], [/^OPTrust/, 'optrust.png'], [/OTPP/, 'otpp.png'],
    [/^PICTON/i, 'picton.png'], [/^Purpose/, 'purpose.png'], [/^PwC/, 'pwc.png'], [/^RBC/, 'rbc.svg'],
    [/^Sagard/, 'sagard.png'], [/^Scotiabank/, 'scotia.svg'], [/^TD/, 'td.png']];
  D.bankFirms = [...new Set(RB.interviews.map((x) => x.firm))].sort((a, b) => a.localeCompare(b)).map((name) => {
    const hit = LOGOS.find(([re]) => re.test(name));
    return { name, logo: hit ? `assets/logos/${hit[1]}` : null, wide: !!(hit && hit[2]) };
  });

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const icon = (n, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const trackById = byId(D.tracks);
  const topicById = byId(D.topics);
  const firmById = byId(D.firms);
  const qById = byId(D.questions);
  // Brain teasers get their own page; the bank page holds the real interview questions.
  const TEASERS = D.questions.filter((q) => q.kind === 'teaser');
  const BANK = D.questions.filter((q) => q.kind === 'interview');
  const DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const DIFF_RANK = { easy: 1, medium: 2, hard: 3 };
  const pill = (d) => (d ? `<span class="pill pill--${d}">${DIFF[d]}</span>` : '');
  const ring = (pct, label) => `<div class="ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="ring-bg" pathLength="100"/><circle cx="18" cy="18" r="15.5" class="ring-fg" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, pct))} 100"/></svg><span>${label}</span></div>`;
  const stripTags = (html) => html.replace(/<[^>]+>/g, ' ');
  const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
      ],
      ignoredClasses: ['no-math'],
      throwOnError: false,
    });
  }

  let toastTimer;
  // Notification card under the nav. kind: 'success' | 'error' | 'info'.
  function toast(msg, kind = 'info') {
    const t = $('#toast');
    const ic = { success: 'check', error: 'x', info: 'message' }[kind] || 'message';
    t.className = `toast toast--${kind}`;
    t.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    t.innerHTML = `<span class="toast__ic">${icon(ic)}</span><p class="toast__msg">${esc(msg)}</p>
      <button class="toast__close" type="button" aria-label="Dismiss">${icon('x')}</button>`;
    $('.toast__close', t).addEventListener('click', () => t.classList.remove('is-on'));
    void t.offsetWidth; // restart the slide-in
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), kind === 'error' ? 5000 : 3200);
  }


  // ---------- modal ----------
  const modal = {
    el: $('#modal'),
    panel: $('#modalPanel'),
    onClose: null,
    lastFocus: null,
    get isOpen() { return !this.el.hidden; },
    open(html, onClose) {
      if (!this.isOpen) this.lastFocus = document.activeElement;
      this.panel.innerHTML = `<button class="icon-btn modal__close" data-close aria-label="Close">${icon('x')}</button><div class="modal__scroll">${html}</div>`;
      this.el.hidden = false;
      document.body.style.overflow = 'hidden';
      this.onClose = onClose || null;
      renderMath(this.panel);
      this.panel.setAttribute('tabindex', '-1');
      this.panel.focus({ preventScroll: true });
    },
    close({ silent = false } = {}) {
      if (!this.isOpen) return;
      this.el.hidden = true;
      document.body.style.overflow = '';
      const cb = this.onClose;
      this.onClose = null;
      if (!silent && cb) cb();
      if (this.lastFocus && this.lastFocus.focus) this.lastFocus.focus({ preventScroll: true });
    },
  };
  modal.el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) modal.close(); });

  // ---------- router ----------
  const viewHandlers = {};
  let currentPage = null;

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, query = ''] = h.split('?');
    const [page, sub] = path.split('/');
    return { page: page || 'home', sub: sub ? decodeURIComponent(sub) : null, params: new URLSearchParams(query) };
  }

  function route() {
    const { page, sub, params } = parseHash();
    const name = $(`.view[data-view="${page}"]`) ? page : 'home';
    if (name !== currentPage) {
      $$('.view').forEach((v) => { v.hidden = v.dataset.view !== name; });
      $$('#navLinks a').forEach((a) => {
        if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      if (modal.isOpen) modal.close({ silent: true });
      window.scrollTo(0, 0);
      closeMenu();
      document.dispatchEvent(new CustomEvent('mmf:view', { detail: { name, prev: currentPage } }));
      currentPage = name;
    }
    viewHandlers[name]?.enter?.(sub, params);
  }
  window.addEventListener('hashchange', route);

  // ---------- nav ----------
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('#menuToggle');
  const navLinks = $('#navLinks');
  function closeMenu() { navLinks.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });


  if (C.showSampleBanner && !sessionStorage.getItem('mmf-sample-hidden')) {
    const bar = document.createElement('div');
    bar.className = 'sample-bar';
    bar.innerHTML = `<span><b>Preview.</b> Questions are placeholder examples for now.</span><button type="button" aria-label="Hide this notice">${icon('x')}</button>`;
    bar.querySelector('button').addEventListener('click', () => {
      sessionStorage.setItem('mmf-sample-hidden', '1');
      bar.remove();
    });
    document.body.insertBefore(bar, nav);
  }
  $('#year').textContent = new Date().getFullYear();

  // =====================================================
  // HOME
  // =====================================================
  function renderHome() {
    $('#homeQCount').textContent = BANK.length;
    $('#homeBtCount').textContent = TEASERS.length;
  }

  // =====================================================
  // QUESTION BANK
  // =====================================================
  const bank = { q: '', topics: new Set(), firms: new Set(), status: 'all', sort: 'firm', filtered: [] };
  const searchIndex = Object.fromEntries(D.questions.map((q) => [q.id, [
    q.title, q.firm, q.role, q.round, topicById[q.topic]?.name,
  ].join(' ').toLowerCase()]));

  function buildFilters() {
    requestAnimationFrame(() => {
      fluidHover($('#fTopics'), '.check');
      fluidHover($('#fFirms'), '.check');
      fluidHover($('#fStatus'), '.radio-row');
    });
    $('#fTopics').innerHTML = D.topics.filter((t) => t.id !== 'brainteasers').map((t) => {
      const n = BANK.filter((q) => q.topic === t.id).length;
      return `<label class="check" data-topic="${t.id}"><input type="checkbox" value="${t.id}"><span class="check__box">${icon('check')}</span><span class="topic-dot"></span>${t.name}<span class="check__count">${n}</span></label>`;
    }).join('');
    $('#fFirms').innerHTML = D.bankFirms.map((f) => {
      const n = BANK.filter((q) => q.firm === f.name).length;
      const mark = f.logo ? `<img class="firm-logo" src="${f.logo}" alt="" loading="lazy">` : `<span class="firm-logo firm-logo--text">${esc(f.name[0])}</span>`;
      return `<label class="check" data-name="${esc(f.name.toLowerCase())}"><input type="checkbox" value="${esc(f.name)}"><span class="check__box">${icon('check')}</span>${mark}<span class="check__name">${esc(f.name)}</span><span class="check__count">${n}</span></label>`;
    }).join('') + '<p class="firm-list__none muted small" hidden>No firms match.</p>';
    $('#fFirms').insertAdjacentHTML('afterend', `<button class="link-btn firm-more" id="fFirmMore" type="button">Show all ${D.bankFirms.length} firms</button>`);
    $('#fFirmMore').addEventListener('click', () => {
      const open = $('#fFirms').classList.toggle('is-expanded');
      $('#fFirmMore').textContent = open ? 'Show fewer' : `Show all ${D.bankFirms.length} firms`;
    });

    $('#fTopics').addEventListener('change', (e) => { toggleSet(bank.topics, e.target.value); renderBank(); toListTop(); });
    $('#fFirms').addEventListener('change', (e) => { toggleSet(bank.firms, e.target.value); renderBank(); toListTop(); });
    $('#fFirmSearch').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      let shown = 0;
      $$('#fFirms .check').forEach((row) => { const hit = row.dataset.name.includes(q); row.hidden = !hit; shown += hit; });
      $('#fFirms .firm-list__none').hidden = shown > 0;
      $('#fFirms').classList.toggle('is-searching', q.length > 0);
      $('#fFirmMore').hidden = q.length > 0;
    });
    $('#fStatus').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      bank.status = b.dataset.v; renderBank(); toListTop();
    });
    $('#fReset').addEventListener('click', resetFilters);
    $('#bankSort').addEventListener('change', (e) => { bank.sort = e.target.value; renderBank(); });
    let t;
    $('#bankSearch').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { bank.q = e.target.value; renderBank(); }, 120); });
    $('#filterToggle').addEventListener('click', () => $('#bankFilters').classList.toggle('is-open'));
    $('#randomQ').addEventListener('click', () => {
      const pool = bank.filtered.length ? bank.filtered : BANK;
      const q = pool[Math.floor(Math.random() * pool.length)];
      location.hash = `#/questions/${q.id}`;
    });

    const list = $('#qList');
    list.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]');
      const card = e.target.closest('[data-qid]');
      if (!card) return;
      if (act) {
        e.stopPropagation();
        const on = S.toggle(act.dataset.act, card.dataset.qid);
        if (act.dataset.act === 'solved') toast(on ? 'Marked as solved' : 'Unmarked', on ? 'success' : 'info');
        else toast(on ? 'Saved to your list' : 'Removed from saved', on ? 'success' : 'info');
        const dropsOut = bank.status !== 'all' && (bank.status === 'saved' ? act.dataset.act === 'saved' : act.dataset.act === 'solved');
        if (dropsOut) { renderBank(); return; }
        card.outerHTML = qCard(BANK.find((q) => q.id === card.dataset.qid));
        renderMath($(`[data-qid="${card.dataset.qid}"]`, list));
        renderStatus();
        renderProgress();
        return;
      }
      location.hash = `#/questions/${card.dataset.qid}`;
    });
    list.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('[data-qid]')) location.hash = `#/questions/${e.target.dataset.qid}`;
    });
    $('#activeFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const [kind, ...rest] = b.dataset.rm.split(':');
      const v = rest.join(':');
      if (kind === 'topic') bank.topics.delete(v);
      if (kind === 'firm') bank.firms.delete(v);
      if (kind === 'status') bank.status = 'all';
      if (kind === 'q') { bank.q = ''; $('#bankSearch').value = ''; }
      renderBank();
    });
  }

  function toggleSet(set, v) { set.has(v) ? set.delete(v) : set.add(v); }
  function resetFilters() {
    bank.topics.clear();
    bank.firms.clear(); bank.status = 'all'; bank.q = '';
    $('#bankSearch').value = '';
    renderBank();
  }

  function filterQuestions() {
    const q = bank.q.trim().toLowerCase();
    const list = BANK.filter((x) =>
      (!bank.topics.size || bank.topics.has(x.topic)) &&
      (!bank.firms.size || bank.firms.has(x.firm)) &&
      (bank.status === 'all' ||
        (bank.status === 'solved' && S.has('solved', x.id)) ||
        (bank.status === 'todo' && !S.has('solved', x.id)) ||
        (bank.status === 'saved' && S.has('saved', x.id))) &&
      (!q || q.split(/\s+/).every((w) => searchIndex[x.id].includes(w))));
    const order = Object.fromEntries(D.topics.map((t, i) => [t.id, i]));
    const sorters = {
      firm: () => 0, // the bank is already grouped by firm, role and round
      topic: (a, b) => order[a.topic] - order[b.topic],
    };
    return list.sort(sorters[bank.sort] || sorters.firm);
  }

  const STATUS = [
    { v: 'all', label: 'All questions', icon: 'layers', n: () => BANK.length },
    { v: 'todo', label: 'To do', icon: 'clock', n: () => BANK.filter((q) => !S.has('solved', q.id)).length },
    { v: 'solved', label: 'Solved', icon: 'check', n: () => BANK.filter((q) => S.has('solved', q.id)).length },
    { v: 'saved', label: 'Saved', icon: 'bookmark', n: () => BANK.filter((q) => S.has('saved', q.id)).length },
  ];
  // ---------- Number Flow (after SmoothUI number-flow) ----------
  // Each digit that changes rolls out and the new one rolls in from the direction of the
  // change; digits that stay the same don't move.
  const flowReduced = matchMedia('(prefers-reduced-motion: reduce)');
  function numberFlow(el, value) {
    const next = String(value);
    const prev = el.dataset.v;
    if (prev === next) return;
    el.dataset.v = next;
    el.classList.add('nflow');
    el.setAttribute('aria-label', next);
    if (prev === undefined || flowReduced.matches) {
      el.innerHTML = [...next].map((d) => `<span class="nflow__d" aria-hidden="true">${d}</span>`).join('');
      return;
    }
    const up = Number(next) > Number(prev);
    if (prev.length !== next.length) {
      const opts = { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
      const fromW = el.offsetWidth;
      el.innerHTML = `<span class="nflow__d" aria-hidden="true">${next}</span>`;
      el.animate([{ width: `${fromW}px` }, { width: `${el.offsetWidth}px` }], opts);
      const cell = el.firstElementChild;
      cell.animate([{ opacity: 0, transform: `translateY(${up ? 60 : -60}%)` }, { opacity: 1, transform: 'none' }], opts);
      const old = document.createElement('span');
      old.className = 'nflow__old';
      old.textContent = prev;
      el.appendChild(old);
      old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${up ? -60 : 60}%)` }], opts);
      setTimeout(() => old.remove(), opts.duration + 30);
      return;
    }
    const len = Math.max(prev.length, next.length);
    const a = prev.padStart(len, ' '), b = next.padStart(len, ' ');
    const opts = { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
    el.innerHTML = '';
    for (let k = 0; k < len; k++) {
      if (b[k] === ' ') continue;
      const cell = document.createElement('span');
      cell.className = 'nflow__d';
      cell.setAttribute('aria-hidden', 'true');
      cell.textContent = b[k];
      el.appendChild(cell);
      if (a[k] === b[k]) continue;
      cell.animate([{ opacity: 0, transform: `translateY(${up ? 60 : -60}%)` }, { opacity: 1, transform: 'none' }], opts);
      if (a[k] !== ' ') {
        const old = document.createElement('span');
        old.className = 'nflow__old';
        old.textContent = a[k];
        cell.appendChild(old);
        old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${up ? -60 : 60}%)` }], opts);
        setTimeout(() => old.remove(), opts.duration + 30);
      }
    }
  }

  function renderStatus() {
    const list = $('#fStatus');
    if (!list.querySelector('.radio-row')) {
      list.insertAdjacentHTML('beforeend', STATUS.map((s) =>
        `<button class="radio-row" data-v="${s.v}" role="radio">${icon(s.icon)}<span>${s.label}</span><span class="radio-row__n"></span></button>`).join(''));
    }
    STATUS.forEach((s) => {
      const row = $(`.radio-row[data-v="${s.v}"]`, list);
      const on = s.v === bank.status;
      row.classList.toggle('is-active', on);
      row.setAttribute('aria-checked', on);
      numberFlow($('.radio-row__n', row), s.n());
    });
    fluidSelect(list, $('.radio-row.is-active', list));
  }

  // ---------- Fluid highlight (after SmoothUI fluid-hover-highlight + radio-group) ----------
  // One soft highlight glides between rows as you hover, instead of each row lighting up
  // on its own; a second marker slides to the selected row.
  function fluidHover(list, rowSel) {
    list.classList.add('fluid');
    const hl = document.createElement('span');
    hl.className = 'fluid__hover';
    hl.setAttribute('aria-hidden', 'true');
    list.prepend(hl);
    let on = false;
    list.addEventListener('pointerover', (e) => {
      const row = e.target.closest(rowSel);
      if (!row || !list.contains(row)) return;
      if (!on) { hl.classList.add('is-still'); fluidPlace(hl, row); void hl.offsetWidth; hl.classList.remove('is-still'); }
      fluidPlace(hl, row);
      hl.classList.add('is-on');
      on = true;
    });
    list.addEventListener('pointerleave', () => { hl.classList.remove('is-on'); on = false; });
  }
  function fluidPlace(box, row) {
    box.style.transform = `translateY(${row.offsetTop}px)`;
    box.style.height = `${row.offsetHeight}px`;
  }
  function fluidSelect(list, row) {
    let mark = $('.fluid__active', list);
    const first = !mark;
    if (first) {
      mark = document.createElement('span');
      mark.className = 'fluid__active is-still';
      mark.setAttribute('aria-hidden', 'true');
      list.prepend(mark);
    }
    if (!row) { mark.hidden = true; return; }
    mark.hidden = false;
    fluidPlace(mark, row);
    if (first) requestAnimationFrame(() => mark.classList.remove('is-still'));
  }

  function qCard(x) {
    const solved = S.has('solved', x.id);
    const saved = S.has('saved', x.id);
    return `<article class="qcard ${solved ? 'is-solved' : ''}" data-qid="${x.id}" tabindex="0">
      <div class="qcard__main">
        <div class="qcard__meta"><span class="tag tag--topic" data-topic="${x.topic}">${esc(topicById[x.topic].name)}</span>
          <span>${esc(x.firm)}</span>${x.role ? `<span class="sep"></span><span>${esc(x.role)}</span>` : ''}${x.round ? `<span class="sep"></span><span>${esc(x.round)}</span>` : ''}</div>
        <h3 class="qcard__title">${esc(x.title)}</h3>
      </div>
      <div class="qcard__side">
        <div class="qcard__actions">
          <button class="mini-btn mini-btn--solved ${solved ? 'is-on' : ''}" data-act="solved" title="${solved ? 'Solved' : 'Mark solved'}" aria-pressed="${solved}" aria-label="Mark solved">${icon('check')}</button>
          <button class="mini-btn ${saved ? 'is-on' : ''}" data-act="saved" title="${saved ? 'Saved' : 'Save'}" aria-pressed="${saved}" aria-label="Save">${icon('bookmark')}</button>
        </div>
      </div>
    </article>`;
  }

  function toListTop() {
    const top = $('.bank').getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64) - 20;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  }

  let listJob = 0;
  function renderBank() {
    bank.filtered = filterQuestions();
    $$('#fTopics input').forEach((i) => { i.checked = bank.topics.has(i.value); });
    $$('#fFirms input').forEach((i) => { i.checked = bank.firms.has(i.value); });
    renderStatus();

    const chips = [
      ...[...bank.topics].map((v) => [`topic:${v}`, topicById[v].name]),
      ...[...bank.firms].map((v) => [`firm:${v}`, v]),
      ...(bank.status !== 'all' ? [[`status:${bank.status}`, { todo: 'To do', solved: 'Solved', saved: 'Saved' }[bank.status]]] : []),
      ...(bank.q.trim() ? [[`q:`, `“${bank.q.trim()}”`]] : []),
    ];
    $('#activeFilters').innerHTML = chips.map(([k, l]) => `<button data-rm="${esc(k)}">${esc(l)}${icon('x')}</button>`).join('');
    const n = bank.filtered.length;
    const countEl = $('#bankCount');
    if (!countEl.firstElementChild) countEl.innerHTML = '<span></span> <span></span>';
    numberFlow(countEl.children[0], n);
    countEl.children[1].textContent = `question${n === 1 ? '' : 's'}`;

    const list = $('#qList');
    const job = ++listJob;
    const FIRST = 24, BATCH = 60;
    list.innerHTML = n ? bank.filtered.slice(0, FIRST).map(qCard).join('') : `
      <div class="empty"><h4>No questions match these filters</h4><p>Try removing a filter, or add a question you were asked.</p>
      <button class="btn btn--ghost" data-reset>Reset filters</button></div>`;
    const r = $('[data-reset]', list); if (r) r.addEventListener('click', resetFilters);
    renderMath(list);
    const more = (from) => {
      if (job !== listJob || from >= n) return;
      const tpl = document.createElement('template');
      tpl.innerHTML = bank.filtered.slice(from, from + BATCH).map(qCard).join('');
      renderMath(tpl.content);
      list.appendChild(tpl.content);
      setTimeout(() => more(from + BATCH), 0);
    };
    setTimeout(() => more(FIRST), 0);

    renderProgress();
  }

  function renderProgress() {

    const solved = BANK.filter((q) => S.has('solved', q.id)).length;
    const pct = Math.round((solved / BANK.length) * 100);
    const prog = $('#bankProgress');
    if (!prog.querySelector('[data-solved]')) {
      prog.innerHTML = `<span class="progress-mini__ring"></span><div><b><span data-solved></span> / ${BANK.length} solved</b><small><span data-saved></span> saved · progress stays on this device</small></div>`;
    }
    $('.progress-mini__ring', prog).innerHTML = ring(pct, pct + '%');
    numberFlow($('[data-solved]', prog), solved);
    numberFlow($('[data-saved]', prog), Object.keys(S.state.saved).length);
  }

  function questionModal(x) {
    const pool = x.topic === 'brainteasers' ? TEASERS : bank.filtered.includes(x) ? bank.filtered : BANK;
    const i = pool.indexOf(x);
    const prev = pool[i - 1];
    const next = pool[i + 1];
    const solved = S.has('solved', x.id);
    const saved = S.has('saved', x.id);
    const related = pool.filter((o) => o.id !== x.id && o.topic === x.topic).slice(0, 3);
    const isTeaser = x.kind === 'teaser';
    return `<article class="qd">
      <header class="qd__head">
        <div class="qcard__meta">${pill(x.difficulty)}<span class="tag tag--topic" data-topic="${x.topic}">${esc(topicById[x.topic].name)}</span></div>
        <h2 class="qd__title" id="modalTitle">${isTeaser ? esc(x.title) : 'Interview question'}</h2>
        ${x.firm ? `<div class="qcard__meta" style="margin-top:12px">${icon('building')}<span>${esc(x.firm)}</span>${x.role ? `<span class="sep"></span><span>${esc(x.role)}</span>` : ''}${x.round ? `<span class="sep"></span><span>${esc(x.round)}</span>` : ''}</div>` : ''}
      </header>
      <div class="qd__body">
        <div class="qd__prompt">${x.prompt}</div>
        ${x.hint ? `<div class="reveal reveal--hint is-locked">
          <button class="reveal__head" data-reveal>${icon('bulb')} Hint <span class="reveal__hint">Click to reveal</span></button>
          <div class="reveal__body">${x.hint}</div>
        </div>` : ''}
        ${x.solution ? `<div class="reveal reveal--solution is-locked">
          <button class="reveal__head" data-reveal>${icon('check')} Solution <span class="reveal__hint">Try it first, then click to reveal</span></button>
          <div class="reveal__body">${x.solution}</div>
        </div>` : '<p class="muted small">No model answer yet. Try practising it out loud.</p>'}
        ${x.followUps?.length ? `<div><div class="qd__section-title">Likely follow-ups</div><ul class="followups">${x.followUps.map((f) => `<li>${f}</li>`).join('')}</ul></div>` : ''}
        ${related.length ? `<div><div class="qd__section-title">Related questions</div><ul class="mini-q-list">${related.map((o) => `<li><button data-go="${o.id}"><span>${esc(o.title)}</span><span class="muted small">${esc(o.firm || topicById[o.topic].name)}</span>${pill(o.difficulty)}</button></li>`).join('')}</ul></div>` : ''}
      </div>
      <footer class="qd__foot">
        <button class="btn btn--sm btn--ghost ${solved ? 'is-on' : ''}" data-act="solved">${icon('check')} ${solved ? 'Solved' : 'Mark solved'}</button>
        <button class="btn btn--sm btn--ghost ${saved ? 'is-on' : ''}" data-act="saved">${icon('bookmark')} ${saved ? 'Saved' : 'Save'}</button>
        <button class="btn btn--sm btn--primary" data-act="practice">${icon('mic')} Practise out loud</button>
        <span class="spacer"></span>
        <div class="qd__pager">
        <span class="qd__count">${i >= 0 ? `${i + 1} of ${pool.length}` : ''}</span>
        <button class="icon-btn" data-nav="prev" data-go="${prev ? prev.id : ''}" ${prev ? '' : 'disabled'} aria-label="Previous question">${icon('arrow-left')}</button>
        <button class="icon-btn" data-nav="next" data-go="${next ? next.id : ''}" ${next ? '' : 'disabled'} aria-label="Next question">${icon('arrow-right')}</button>
        </div>
      </footer>
    </article>`;
  }

  function openQuestion(id) {
    const x = qById[id];
    if (!x) return;
    const base = parseHash().page;
    modal.open(questionModal(x), () => { if (parseHash().sub) history.replaceState(null, '', `#/${base}`); });
    const p = modal.panel;
    p.addEventListener('click', onQuestionModalClick);

  }
  function onQuestionModalClick(e) {
    const id = parseHash().sub;
    const rev = e.target.closest('[data-reveal]');
    if (rev) {
      const box = rev.parentElement;
      const locked = box.classList.toggle('is-locked');
      $('.reveal__hint', rev).textContent = locked ? 'Click to reveal' : 'Click to hide';
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act && id) {
      if (act.dataset.act === 'practice') {
        window.MMF_INTERVIEW?.queue([id]);
        location.hash = '#/interview';
        return;
      }
      const on = S.toggle(act.dataset.act, id);
      act.classList.toggle('is-on', on);
      act.lastChild.textContent = act.dataset.act === 'solved' ? (on ? ' Solved' : ' Mark solved') : (on ? ' Saved' : ' Save');
      renderBank();
      return;
    }
    const go = e.target.closest('[data-go]');
    if (go && go.dataset.go) location.replace(`#/${parseHash().page}/${go.dataset.go}`);
  }

  viewHandlers.questions = {
    enter(sub, params) {
      if (params.has('status')) { bank.status = params.get('status'); }
      if (params.has('topic')) { bank.topics = new Set([params.get('topic')]); }
      if (params.has('firm')) { bank.firms = new Set([params.get('firm')]); }
      if ([...params.keys()].length) history.replaceState(null, '', '#/questions' + (sub ? '/' + sub : ''));
      renderBank();
      if (sub) {
        modal.panel.removeEventListener('click', onQuestionModalClick);
        openQuestion(sub);
      } else if (modal.isOpen) {
        modal.close({ silent: true });
      }
    },
  };

  // =====================================================
  // BRAIN TEASERS
  // =====================================================
  function renderTeasers() {
    const solved = TEASERS.filter((q) => S.has('solved', q.id)).length;
    $('#btCount').textContent = `${solved} of ${TEASERS.length} solved`;
    $('#btList').innerHTML = TEASERS.map((q, i) => {
      const done = S.has('solved', q.id);
      return `<li><a class="bt-row ${done ? 'is-solved' : ''}" href="#/brainteasers/${q.id}">
        <span class="bt-row__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="bt-row__title">${esc(q.title)}</span>
        ${pill(q.difficulty)}
        <span class="bt-row__check" title="${done ? 'Solved' : 'Not solved yet'}">${icon('check')}</span>
      </a></li>`;
    }).join('');
  }

  viewHandlers.brainteasers = {
    enter(sub) {
      renderTeasers();
      if (sub) {
        modal.panel.removeEventListener('click', onQuestionModalClick);
        openQuestion(sub);
      } else if (modal.isOpen) {
        modal.close({ silent: true });
      }
    },
  };

  // =====================================================
  // CONTRIBUTE
  // =====================================================
  const year = new Date().getFullYear();
  const cohorts = [year + 1, year, year - 1, year - 2].map((y) => `MMF ’${String(y).slice(2)}`);
  const ROUNDS = ['Online assessment', 'Video interview', 'HR screen', 'Phone screen', 'First round', 'Technical interview', 'Coding round', 'Case / take-home', 'Superday', 'Final round', 'Other'];
  const forms = {
    question: [
      { name: 'title', label: 'Short title', type: 'text', full: true, required: true, placeholder: 'e.g. Expected flips until two heads in a row' },
      { name: 'prompt', label: 'The question', type: 'textarea', full: true, required: true, rows: 4, placeholder: 'As close to word-for-word as you remember…', hint: 'LaTeX is supported: wrap maths in $…$' },
      { name: 'topic', label: 'Topic', type: 'select', required: true, options: D.topics.map((t) => [t.id, t.name]) },
      { name: 'firm', label: 'Firm', type: 'text', required: true, list: 'firmList', placeholder: 'Start typing…' },
      { name: 'role', label: 'Role', type: 'text', placeholder: 'e.g. Quant Trader Intern' },
      { name: 'round', label: 'Round', type: 'select', options: ROUNDS.map((r) => [r, r]) },
      { name: 'difficulty', label: 'Difficulty', type: 'select', options: Object.entries(DIFF) },
      { name: 'solution', label: 'Your answer / solution', type: 'textarea', full: true, rows: 5, placeholder: 'How you answered, and the correct approach if different…' },
      { name: 'followUps', label: 'Follow-up questions', type: 'textarea', full: true, rows: 2, placeholder: 'One per line' },
      { name: 'year', label: 'Year asked', type: 'number', value: year },
      { name: 'cohort', label: 'Your cohort', type: 'select', options: cohorts.map((c) => [c, c]) },
    ],
  };
  let contribMode = 'question';

  function fieldHTML(f) {
    const id = `cf-${f.name}`;
    const req = f.required ? ' <span style="color:var(--neg)">*</span>' : '';
    let control;
    if (f.type === 'select') control = `<select class="select" id="${id}" name="${f.name}">${f.options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') control = `<textarea class="input" id="${id}" name="${f.name}" rows="${f.rows || 3}" placeholder="${esc(f.placeholder || '')}"></textarea>`;
    else control = `<input class="input" id="${id}" name="${f.name}" type="${f.type}" ${f.list ? `list="${f.list}"` : ''} value="${esc(f.value ?? '')}" placeholder="${esc(f.placeholder || '')}" />`;
    return `<div class="field ${f.full ? 'field--full' : ''}" data-field="${f.name}"><label class="field__label" for="${id}"><span>${f.label}${req}</span></label>${control}${f.hint ? `<span class="field__hint">${esc(f.hint)}</span>` : ''}</div>`;
  }

  function renderContribForm() {
    $('#contribFields').innerHTML = forms[contribMode].map(fieldHTML).join('') +
      `<datalist id="firmList">${D.firms.map((f) => `<option value="${esc(f.name)}">`).join('')}</datalist>`;
  }

  function collect() {
    const form = $('#contribForm');
    const data = Object.fromEntries(new FormData(form).entries());
    data.anonymous = form.anonymous.checked;
    data.type = contribMode;
    let ok = true;
    $$('.field', form).forEach((el) => {
      el.classList.remove('has-error');
      $('.field__error', el)?.remove();
    });
    forms[contribMode].filter((f) => f.required).forEach((f) => {
      if (!String(data[f.name] || '').trim()) {
        ok = false;
        const el = $(`[data-field="${f.name}"]`, form);
        el.classList.add('has-error');
        el.insertAdjacentHTML('beforeend', '<span class="field__error">Required</span>');
      }
    });
    if (data.followUps) data.followUps = data.followUps.split('\n').map((s) => s.trim()).filter(Boolean);
    return ok ? data : null;
  }

  function previewHTML(d) {
    if (d.type === 'question') {
      const q = { id: 'preview', title: d.title, prompt: esc(d.prompt), hint: '', solution: esc(d.solution || '—').replace(/\n/g, '<br>'),
        difficulty: d.difficulty, topic: d.topic, tracks: [d.track], firms: [], round: d.round, year: d.year, asked: 1, contributor: d.cohort };
      return `<div class="qd"><header class="qd__head">
        <div class="qcard__meta">${pill(q.difficulty)}<span class="tag tag--topic" data-topic="${q.topic}">${topicById[q.topic].name}</span></div>
        <h2 class="qd__title" id="modalTitle">${esc(q.title)}</h2>
        <div class="qcard__meta" style="margin-top:12px">${icon('building')}<span>${esc(d.firm)}</span><span class="sep"></span><span>${esc(q.round)}</span><span class="sep"></span><span>${esc(q.year)}</span></div></header>
        <div class="qd__body"><div class="qd__prompt">${q.prompt}</div>
        <div class="reveal"><div class="reveal__head">${icon('check')} Solution</div><div class="reveal__body">${q.solution}</div></div>
        ${d.followUps?.length ? `<div><div class="qd__section-title">Likely follow-ups</div><ul class="followups">${d.followUps.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
        </div></div>`;
    }
    return '';
  }

  function initContribute() {
    renderContribForm();
    $('#contribPreview').addEventListener('click', () => {
      const d = collect(); if (!d) return toast('Fill in the required fields first', 'error');
      modal.open(previewHTML(d));
    });
    $('#contribForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = collect(); if (!d) return toast('Fill in the required fields first', 'error');
      if (C.submissionEndpoint) {
        try {
          const res = await fetch(C.submissionEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
          if (!res.ok) throw new Error(res.status);
          e.target.reset(); renderContribForm();
          return toast('Thanks! Your submission is in the review queue.', 'success');
        } catch (err) {
          toast('Submission failed. Showing a copyable version instead.', 'error');
        }
      }
      const json = JSON.stringify(d, null, 2);
      const mail = `mailto:${C.maintainerEmail}?subject=${encodeURIComponent(`[Superday] New ${d.type}`)}&body=${encodeURIComponent(json)}`;
      modal.open(`<div class="fd__body">
        <div><h2 class="qd__title" id="modalTitle" style="margin:0 0 6px">Almost there</h2>
        <p class="muted">Submissions aren't connected to a backend yet. Copy this and send it to the maintainers, or paste it into a GitHub issue.</p></div>
        <pre class="json-preview">${esc(json)}</pre>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn--primary" data-copy>${icon('copy')} Copy JSON</button><a class="btn btn--ghost" href="${mail}">${icon('send')} Email maintainers</a></div>
      </div>`);
      $('[data-copy]', modal.panel).addEventListener('click', () => {
        navigator.clipboard?.writeText(json).then(() => toast('Copied to clipboard', 'success'), () => toast('Copy failed. Select the text manually.', 'error'));
      });
    });

  }

  // =====================================================
  // COMMAND PALETTE
  // =====================================================
  const pal = { el: $('#palette'), input: $('#paletteInput'), list: $('#paletteList'), items: [], idx: 0 };
  // ---------- Account (kept in this browser for now) ----------
  const user = () => S.state.user || null;
  const initials = (n) => (n || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  function renderAccountBtn() {
    const b = $('#accountBtn'); const u = user();
    b.href = u ? '#/account' : '#/login';
    b.setAttribute('aria-label', u ? 'Your prep' : 'Sign in');
    b.title = u ? `${u.name} · Your prep` : 'Sign in';
    b.classList.toggle('is-signed-in', !!u);
    b.innerHTML = u ? `<span class="avatar">${esc(initials(u.name))}</span>` : icon('user');
  }
  let authMode = 'signin';
  const AUTH = {
    signin: { title: 'Welcome back.', lede: 'Sign in to see your solved questions, saved questions and mock interview scores.',
      submit: 'Sign in', sw: 'New to Superday? <a href="#/login/create">Create an account</a>' },
    signup: { title: 'Create your account.', lede: 'Track what you have solved, save questions for later and keep your mock interview scores.',
      submit: 'Create account', sw: 'Already have an account? <a href="#/login">Sign in</a>' },
  };
  function setAuthMode(m) {
    authMode = m; const t = AUTH[m];
    $$('#authForm [data-only="signup"]').forEach((el) => { el.hidden = m !== 'signup'; });
    $('#authTitle').textContent = t.title;
    $('#authLede').textContent = t.lede;
    $('#authSubmit').textContent = t.submit;
    $('#authSwitch').innerHTML = t.sw;
    $('#authError').hidden = true;
  }
  function initAuth() {
    $('#authForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const email = String(f.get('email') || '').trim().toLowerCase();
      const fail = (msg) => { const err = $('#authError'); err.textContent = msg; err.hidden = false; };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.');
      const known = S.state.accounts || {};
      let u = known[email];
      if (authMode === 'signin' && !u) return fail('We could not find an account with that email. Create one instead.');
      if (authMode === 'signup') {
        const name = String(f.get('name') || '').trim();
        if (!name) return fail('Enter your name.');
        u = { name, email, cohort: String(f.get('cohort') || ''), since: Date.now() };
        S.set('accounts', { ...known, [email]: u });
      }
      S.set('user', u);
      e.target.reset();
      toast(`Signed in as ${u.name}`, 'success');
      location.hash = '#/account';
    });
    $('#signOut').addEventListener('click', () => { S.set('user', null); toast('Signed out'); location.hash = '#/home'; });
    renderAccountBtn();
  }
  function renderAccount() {
    const u = user(); if (!u) return;
    const solved = Object.keys(S.state.solved).filter((id) => qById[id]);
    const saved = Object.entries(S.state.saved).filter(([id]) => qById[id]).sort((a, b) => b[1] - a[1]);
    const sessions = (S.state.sessions || []).slice().reverse();
    $('#accHello').textContent = `Hi, ${u.name.split(/\s+/)[0]}.`;
    $('#accMeta').textContent = [u.cohort, u.email].filter(Boolean).join(' · ');
    const stat = (n, label) => `<div class="acc-stat"><b>${n}</b><span>${label}</span></div>`;
    $('#accStats').innerHTML = stat(`${solved.length}<small>/${BANK.length + TEASERS.length}</small>`, 'questions solved')
      + stat(saved.length, 'saved for later') + stat(sessions.length, 'mock interviews');
    $('#accSaved').innerHTML = saved.length
      ? saved.slice(0, 8).map(([id]) => {
        const q = qById[id]; const page = q.kind === 'teaser' ? 'brainteasers' : 'questions';
        return `<li><a href="#/${page}/${q.id}"><span>${esc(q.title)}</span><span class="muted small">${esc(q.firm || topicById[q.topic].name)}</span></a></li>`;
      }).join('')
      : '<li class="acc-empty">Nothing saved yet. Use <b>Save</b> on any question.</li>';
    $('#accSessions').innerHTML = sessions.length
      ? sessions.slice(0, 6).map((x) => `<li><span>${esc(x.track ? (topicById[x.track]?.name || 'Mock interview') : 'All topics')}</span><span class="muted small">${x.n} question${x.n === 1 ? '' : 's'} · ${new Date(x.date).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })} · <b>${(+x.score).toFixed(1)}</b>/10</span></li>`).join('')
      : '<li class="acc-empty">No mock interviews yet. <a href="#/interview">Start one</a>.</li>';
  }
  viewHandlers.login = { enter(sub) { if (user()) { location.replace('#/account'); return; } setAuthMode(sub === 'create' ? 'signup' : 'signin'); } };
  viewHandlers.account = { enter() { if (!user()) { location.replace('#/login'); return; } renderAccount(); } };
  document.addEventListener('mmf:store', () => { renderAccountBtn(); if (currentPage === 'account') renderAccount(); });

  const PAGES = [
    ['Home', '#/home', 'grid'], ['Mock interview', '#/interview', 'mic'], ['Interview questions', '#/questions', 'file'], ['Brain teasers', '#/brainteasers', 'bulb'], ['Add a question', '#/contribute', 'plus'], ['Your prep', '#/account', 'user'],
  ];

  function openPalette() {
    pal.el.hidden = false;
    pal.input.value = '';
    renderPalette();
    setTimeout(() => pal.input.focus(), 10);
  }
  function closePalette() { pal.el.hidden = true; }

  function renderPalette() {
    const q = pal.input.value.trim().toLowerCase();
    const match = (s) => !q || q.split(/\s+/).every((w) => s.toLowerCase().includes(w));
    const groups = [
      ['Pages', PAGES.filter(([n]) => match(n)).map(([n, h, ic]) => ({ label: n, href: h, icon: ic }))],
      ['Questions', D.questions.filter((x) => match(searchIndex[x.id])).slice(0, 8).map((x) => ({ label: x.title, href: `#/${x.topic === 'brainteasers' ? 'brainteasers' : 'questions'}/${x.id}`, icon: x.topic === 'brainteasers' ? 'bulb' : 'file', meta: topicById[x.topic].name }))],
      ['Tracks', D.tracks.filter((t) => match(t.name)).map((t) => ({ label: `${t.name} questions`, href: `#/questions?track=${t.id}`, icon: t.icon }))],
    ].filter(([, items]) => items.length);
    pal.items = groups.flatMap(([, items]) => items);
    pal.idx = 0;
    let k = 0;
    pal.list.innerHTML = pal.items.length ? groups.map(([g, items]) => `<li class="palette__group">${g}</li>` + items.map((it) => {
      const i = k++;
      return `<li class="palette__item ${i === 0 ? 'is-active' : ''}" role="option" data-i="${i}">${icon(it.icon)}<span>${esc(it.label)}</span>${it.meta ? `<small>${esc(it.meta)}</small>` : ''}</li>`;
    }).join('')).join('') : '<li class="palette__empty">No results</li>';
  }
  function movePalette(d) {
    if (!pal.items.length) return;
    pal.idx = (pal.idx + d + pal.items.length) % pal.items.length;
    $$('.palette__item', pal.list).forEach((el) => el.classList.toggle('is-active', +el.dataset.i === pal.idx));
    $(`.palette__item[data-i="${pal.idx}"]`, pal.list)?.scrollIntoView({ block: 'nearest' });
  }
  function choosePalette(i) {
    const it = pal.items[i]; if (!it) return;
    closePalette();
    location.hash = it.href;
  }

  $('#paletteOpen').addEventListener('click', openPalette);
  pal.input.addEventListener('input', renderPalette);
  pal.input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); movePalette(1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); movePalette(-1); }
    if (e.key === 'Enter') { e.preventDefault(); choosePalette(pal.idx); }
  });
  pal.list.addEventListener('click', (e) => { const it = e.target.closest('[data-i]'); if (it) choosePalette(+it.dataset.i); });
  pal.el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closePalette(); });

  document.addEventListener('keydown', (e) => {
    const typing = e.target.matches('input, textarea, select, [contenteditable]');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.el.hidden ? openPalette() : closePalette(); return; }
    if (e.key === 'Escape') {
      if (!pal.el.hidden) return closePalette();
      if (modal.isOpen) return modal.close();
    }
    if (e.key === '/' && !typing && currentPage === 'questions') { e.preventDefault(); $('#bankSearch').focus(); }
    if (modal.isOpen && !typing && (currentPage === 'questions' || currentPage === 'brainteasers') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const btn = $(`[data-nav="${e.key === 'ArrowLeft' ? 'prev' : 'next'}"]`, modal.panel);
      if (btn && btn.dataset.go) location.replace(`#/${currentPage}/${btn.dataset.go}`);
    }
  });

  // React to progress changes from any module.
  document.addEventListener('mmf:store', () => {
    if (currentPage === 'brainteasers') renderTeasers();
  });

  // ---------- public API for other modules ----------
  window.MMF = {
    $, $$, esc, icon, pill, ring, renderMath, toast, modal,
    trackById, topicById, firmById, qById, DIFF,
    registerView(name, handler) { viewHandlers[name] = handler; },
  };

  // ---------- init ----------
  renderHome();
  buildFilters();
  initContribute();
  initAuth();
  onScroll();
  document.addEventListener('DOMContentLoaded', route);
})();
