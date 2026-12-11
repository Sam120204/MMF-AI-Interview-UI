/**
 * Superday — core app: routing, theme, home, question bank,
 * brain teasers, contribute, command palette.
 */
(() => {
  const D = window.MMF_DATA;
  const S = window.MMF_STORE;
  const C = window.MMF_CONFIG || {};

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
  // Brain teasers get their own page; the bank holds the other interview questions.
  const TEASERS = D.questions.filter((q) => q.topic === 'brainteasers');
  const BANK = D.questions.filter((q) => q.topic !== 'brainteasers');
  const DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const DIFF_RANK = { easy: 1, medium: 2, hard: 3 };
  const pill = (d) => `<span class="pill pill--${d}">${DIFF[d]}</span>`;
  const ring = (pct, label) => `<div class="ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="ring-bg" pathLength="100"/><circle cx="18" cy="18" r="15.5" class="ring-fg" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, pct))} 100"/></svg><span>${label}</span></div>`;
  const stripTags = (html) => html.replace(/<[^>]+>/g, ' ');
  const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false,
    });
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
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
      this.panel.innerHTML = `<button class="icon-btn modal__close" data-close aria-label="Close">${icon('x')}</button>${html}`;
      this.panel.scrollTop = 0;
      this.el.hidden = false;
      document.body.style.overflow = 'hidden';
      this.onClose = onClose || null;
      renderMath(this.panel);
      $('.modal__close', this.panel).focus({ preventScroll: true });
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

  // ---------- nav / theme ----------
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

  const isDark = () => {
    const t = document.documentElement.getAttribute('data-theme');
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  };
  $('#themeToggle').addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    S.set('theme', next);
    document.dispatchEvent(new CustomEvent('mmf:theme'));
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
  const bank = { q: '', tracks: new Set(), topics: new Set(), diffs: new Set(), firm: '', status: 'all', sort: 'newest', filtered: [] };
  const searchIndex = Object.fromEntries(D.questions.map((q) => [q.id, [
    q.title, stripTags(q.prompt), topicById[q.topic]?.name, q.round,
    ...q.firms.map((f) => firmById[f]?.name), ...q.tracks.map((t) => trackById[t]?.name),
  ].join(' ').toLowerCase()]));

  function buildFilters() {
    $('#fTracks').innerHTML = D.tracks.map((t) => `<button class="chip" data-track="${t.id}">${t.name}</button>`).join('');
    $('#fDiff').innerHTML = Object.entries(DIFF).map(([k, v]) => `<button class="chip" data-diff="${k}">${v}</button>`).join('');
    $('#fTopics').innerHTML = D.topics.filter((t) => t.id !== 'brainteasers').map((t) => {
      const n = D.questions.filter((q) => q.topic === t.id).length;
      return `<label class="check"><input type="checkbox" value="${t.id}"><span class="check__box">${icon('check')}</span>${t.name}<span class="check__count">${n}</span></label>`;
    }).join('');
    $('#fFirm').innerHTML = '<option value="">All firms</option>' + D.firms.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('');

    $('#fTracks').addEventListener('click', (e) => {
      const b = e.target.closest('[data-track]'); if (!b) return;
      toggleSet(bank.tracks, b.dataset.track); renderBank();
    });
    $('#fDiff').addEventListener('click', (e) => {
      const b = e.target.closest('[data-diff]'); if (!b) return;
      toggleSet(bank.diffs, b.dataset.diff); renderBank();
    });
    $('#fTopics').addEventListener('change', (e) => { toggleSet(bank.topics, e.target.value); renderBank(); });
    $('#fFirm').addEventListener('change', (e) => { bank.firm = e.target.value; renderBank(); });
    $('#fStatus').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      bank.status = b.dataset.v; renderBank();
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
        if (act.dataset.act === 'solved') toast(on ? 'Marked as solved' : 'Unmarked');
        else toast(on ? 'Saved to your list' : 'Removed from saved');
        renderBank();
        return;
      }
      location.hash = `#/questions/${card.dataset.qid}`;
    });
    list.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('[data-qid]')) location.hash = `#/questions/${e.target.dataset.qid}`;
    });
    $('#activeFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const [kind, v] = b.dataset.rm.split(':');
      if (kind === 'track') bank.tracks.delete(v);
      if (kind === 'topic') bank.topics.delete(v);
      if (kind === 'diff') bank.diffs.delete(v);
      if (kind === 'firm') bank.firm = '';
      if (kind === 'status') bank.status = 'all';
      if (kind === 'q') { bank.q = ''; $('#bankSearch').value = ''; }
      renderBank();
    });
  }

  function toggleSet(set, v) { set.has(v) ? set.delete(v) : set.add(v); }
  function resetFilters() {
    bank.tracks.clear(); bank.topics.clear(); bank.diffs.clear();
    bank.firm = ''; bank.status = 'all'; bank.q = '';
    $('#bankSearch').value = '';
    renderBank();
  }

  function filterQuestions() {
    const q = bank.q.trim().toLowerCase();
    const list = BANK.filter((x) =>
      (!bank.tracks.size || x.tracks.some((t) => bank.tracks.has(t))) &&
      (!bank.topics.size || bank.topics.has(x.topic)) &&
      (!bank.diffs.size || bank.diffs.has(x.difficulty)) &&
      (!bank.firm || x.firms.includes(bank.firm)) &&
      (bank.status === 'all' ||
        (bank.status === 'solved' && S.has('solved', x.id)) ||
        (bank.status === 'todo' && !S.has('solved', x.id)) ||
        (bank.status === 'saved' && S.has('saved', x.id))) &&
      (!q || q.split(/\s+/).every((w) => searchIndex[x.id].includes(w))));
    const sorters = {
      newest: (a, b) => b.added.localeCompare(a.added),
      asked: (a, b) => b.asked - a.asked,
      'diff-asc': (a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || b.asked - a.asked,
      'diff-desc': (a, b) => DIFF_RANK[b.difficulty] - DIFF_RANK[a.difficulty] || b.asked - a.asked,
    };
    return list.sort(sorters[bank.sort]);
  }

  function qCard(x) {
    const solved = S.has('solved', x.id);
    const saved = S.has('saved', x.id);
    const firms = x.firms.map((f) => firmById[f]?.name).filter(Boolean);
    return `<article class="qcard ${solved ? 'is-solved' : ''}" data-qid="${x.id}" tabindex="0">
      <div class="qcard__main">
        <div class="qcard__meta">${pill(x.difficulty)}<span class="tag">${topicById[x.topic].name}</span>
          <span>${esc(firms[0] || '')}${firms.length > 1 ? ` +${firms.length - 1}` : ''}</span><span class="sep"></span><span>${esc(x.round)}</span><span class="sep"></span><span>${x.year}</span></div>
        <h3 class="qcard__title">${esc(x.title)}</h3>
        <p class="qcard__prompt">${x.prompt}</p>
      </div>
      <div class="qcard__side">
        <div class="qcard__asked"><b>${x.asked}×</b>reported</div>
        <div class="qcard__actions">
          <button class="mini-btn mini-btn--solved ${solved ? 'is-on' : ''}" data-act="solved" title="${solved ? 'Solved' : 'Mark solved'}" aria-pressed="${solved}" aria-label="Mark solved">${icon('check')}</button>
          <button class="mini-btn ${saved ? 'is-on' : ''}" data-act="saved" title="${saved ? 'Saved' : 'Save'}" aria-pressed="${saved}" aria-label="Save">${icon('bookmark')}</button>
        </div>
      </div>
    </article>`;
  }

  function renderBank() {
    bank.filtered = filterQuestions();
    $$('#fTracks .chip').forEach((b) => b.classList.toggle('is-active', bank.tracks.has(b.dataset.track)));
    $$('#fDiff .chip').forEach((b) => b.classList.toggle('is-active', bank.diffs.has(b.dataset.diff)));
    $$('#fTopics input').forEach((i) => { i.checked = bank.topics.has(i.value); });
    $('#fFirm').value = bank.firm;
    $$('#fStatus button').forEach((b) => b.classList.toggle('is-active', b.dataset.v === bank.status));

    const chips = [
      ...[...bank.tracks].map((v) => [`track:${v}`, trackById[v].name]),
      ...[...bank.diffs].map((v) => [`diff:${v}`, DIFF[v]]),
      ...[...bank.topics].map((v) => [`topic:${v}`, topicById[v].name]),
      ...(bank.firm ? [[`firm:${bank.firm}`, firmById[bank.firm].name]] : []),
      ...(bank.status !== 'all' ? [[`status:${bank.status}`, { todo: 'To do', solved: 'Solved', saved: 'Saved' }[bank.status]]] : []),
      ...(bank.q.trim() ? [[`q:`, `“${bank.q.trim()}”`]] : []),
    ];
    $('#activeFilters').innerHTML = chips.map(([k, l]) => `<button data-rm="${esc(k)}">${esc(l)}${icon('x')}</button>`).join('');
    const n = bank.filtered.length;
    $('#bankCount').textContent = `${n} question${n === 1 ? '' : 's'}`;

    const list = $('#qList');
    list.innerHTML = n ? bank.filtered.map(qCard).join('') : `
      <div class="empty"><h4>No questions match these filters</h4><p>Try removing a filter, or add a question you were asked.</p>
      <button class="btn btn--ghost" data-reset>Reset filters</button></div>`;
    const r = $('[data-reset]', list); if (r) r.addEventListener('click', resetFilters);
    renderMath(list);

    const solved = BANK.filter((q) => S.has('solved', q.id)).length;
    const pct = Math.round((solved / BANK.length) * 100);
    $('#bankProgress').innerHTML = `${ring(pct, pct + '%')}<div><b>${solved} / ${BANK.length} solved</b><small>${Object.keys(S.state.saved).length} saved · progress stays on this device</small></div>`;
  }

  function questionModal(x) {
    const pool = x.topic === 'brainteasers' ? TEASERS : bank.filtered.includes(x) ? bank.filtered : BANK;
    const i = pool.indexOf(x);
    const prev = pool[i - 1];
    const next = pool[i + 1];
    const solved = S.has('solved', x.id);
    const saved = S.has('saved', x.id);
    const firms = x.firms.map((f) => firmById[f]).filter(Boolean);
    const related = D.questions
      .filter((o) => o.id !== x.id && (o.topic === x.topic || o.tracks.some((t) => x.tracks.includes(t))))
      .sort((a, b) => (b.topic === x.topic) - (a.topic === x.topic) || b.asked - a.asked)
      .slice(0, 3);
    return `<article class="qd">
      <header class="qd__head">
        <div class="qcard__meta">${pill(x.difficulty)}<span class="tag tag--accent">${topicById[x.topic].name}</span>${x.tracks.length < D.tracks.length ? x.tracks.map((t) => `<span class="tag">${trackById[t].name}</span>`).join('') : '<span class="tag">All tracks</span>'}</div>
        <h2 class="qd__title" id="modalTitle">${esc(x.title)}</h2>
        <div class="qcard__meta" style="margin-top:12px">${icon('building')}<span>${firms.length ? esc(firms.map((f) => f.name).join(', ')) : 'Classic'}</span><span class="sep"></span><span>${esc(x.round)}</span><span class="sep"></span><span>${x.year}</span><span class="sep"></span><span>Reported ${x.asked}×</span></div>
      </header>
      <div class="qd__body">
        <div class="qd__prompt">${x.prompt}</div>
        <div class="reveal reveal--hint is-locked">
          <button class="reveal__head" data-reveal>${icon('bulb')} Hint <span class="reveal__hint">Click to reveal</span></button>
          <div class="reveal__body">${x.hint}</div>
        </div>
        <div class="reveal reveal--solution is-locked">
          <button class="reveal__head" data-reveal>${icon('check')} Solution <span class="reveal__hint">Try it first, then click to reveal</span></button>
          <div class="reveal__body">${x.solution}</div>
        </div>
        ${x.followUps?.length ? `<div><div class="qd__section-title">Likely follow-ups</div><ul class="followups">${x.followUps.map((f) => `<li>${f}</li>`).join('')}</ul></div>` : ''}
        <div class="notes">
          <label class="qd__section-title" for="qNotes" style="display:block">Your notes</label>
          <textarea class="input" id="qNotes" rows="3" placeholder="Your approach, mistakes to avoid, how you'd say it in an interview…">${esc(S.state.notes[x.id] || '')}</textarea>
          <div class="notes__foot"><span id="qNotesStatus">${S.state.notes[x.id] ? 'Saved' : ''}</span><span>Private to you, saved on this device</span></div>
        </div>
        ${related.length ? `<div><div class="qd__section-title">Related questions</div><ul class="mini-q-list">${related.map((o) => `<li><button data-go="${o.id}"><span>${esc(o.title)}</span><span class="muted small">${topicById[o.topic].name}</span>${pill(o.difficulty)}</button></li>`).join('')}</ul></div>` : ''}
      </div>
      <footer class="qd__foot">
        <button class="btn btn--sm btn--ghost ${solved ? 'is-on' : ''}" data-act="solved">${icon('check')} ${solved ? 'Solved' : 'Mark solved'}</button>
        <button class="btn btn--sm btn--ghost ${saved ? 'is-on' : ''}" data-act="saved">${icon('bookmark')} ${saved ? 'Saved' : 'Save'}</button>
        <button class="btn btn--sm btn--primary" data-act="practice">${icon('mic')} Practise out loud</button>
        <span class="spacer"></span>
        <span class="qd__credit">Shared by ${esc(x.contributor)}</span>
        <button class="icon-btn" data-nav="prev" data-go="${prev ? prev.id : ''}" ${prev ? '' : 'disabled'} aria-label="Previous question">${icon('arrow-left')}</button>
        <button class="icon-btn" data-nav="next" data-go="${next ? next.id : ''}" ${next ? '' : 'disabled'} aria-label="Next question">${icon('arrow-right')}</button>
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

    let saveTimer;
    const notes = $('#qNotes', p);
    notes.addEventListener('input', () => {
      $('#qNotesStatus', p).textContent = 'Saving…';
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        const next = { ...S.state.notes };
        if (notes.value.trim()) next[id] = notes.value; else delete next[id];
        S.set('notes', next);
        $('#qNotesStatus', p).textContent = notes.value.trim() ? 'Saved' : '';
      }, 400);
    });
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
      if (params.has('track')) { bank.tracks = new Set([params.get('track')]); }
      if (params.has('status')) { bank.status = params.get('status'); }
      if (params.has('topic')) { bank.topics = new Set([params.get('topic')]); }
      if (params.has('firm')) { bank.firm = params.get('firm'); }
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
      { name: 'track', label: 'Track', type: 'select', required: true, options: D.tracks.map((t) => [t.id, t.name]) },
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
        <div class="qcard__meta">${pill(q.difficulty)}<span class="tag tag--accent">${topicById[q.topic].name}</span><span class="tag">${trackById[q.track].name}</span></div>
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
      const d = collect(); if (!d) return toast('Fill in the required fields first');
      modal.open(previewHTML(d));
    });
    $('#contribForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = collect(); if (!d) return toast('Fill in the required fields first');
      if (C.submissionEndpoint) {
        try {
          const res = await fetch(C.submissionEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
          if (!res.ok) throw new Error(res.status);
          e.target.reset(); renderContribForm();
          return toast('Thanks! Your submission is in the review queue.');
        } catch (err) {
          toast('Submission failed. Showing a copyable version instead.');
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
        navigator.clipboard?.writeText(json).then(() => toast('Copied to clipboard'), () => toast('Copy failed. Select the text manually.'));
      });
    });

  }

  // =====================================================
  // COMMAND PALETTE
  // =====================================================
  const pal = { el: $('#palette'), input: $('#paletteInput'), list: $('#paletteList'), items: [], idx: 0 };
  const PAGES = [
    ['Home', '#/home', 'grid'], ['Mock interview', '#/interview', 'mic'], ['Interview questions', '#/questions', 'file'], ['Brain teasers', '#/brainteasers', 'bulb'], ['Add a question', '#/contribute', 'plus'],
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
  onScroll();
  document.addEventListener('DOMContentLoaded', route);
})();
