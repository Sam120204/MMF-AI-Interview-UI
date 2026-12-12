/**
 * Speed drills modelled on the timed screens used by trading firms:
 *   - math: arithmetic sprint (correct answers auto-advance)
 *   - seq:  number sequences (find the next term; Enter on an empty box skips)
 */
(() => {
  const M = window.MMF;
  const S = window.MMF_STORE;
  const { $, $$, icon, esc } = M;

  const stage = $('#drillStage');
  const OPS = ['+', '−', '×', '÷'];
  const opts = { mode: 'math', duration: 120, ops: new Set(OPS), level: 'standard' };
  let game = null;

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const fmt = (s) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const key = () => (opts.mode === 'seq' ? `seq-${opts.duration}` : `math-${opts.duration}-${opts.level}`);
  const label = () => `${opts.duration / 60} min${opts.mode === 'math' ? ` · ${opts.level === 'hard' ? 'Hard' : 'Standard'}` : ''}`;

  const MODES = {
    math: {
      title: 'Arithmetic sprint',
      blurb: 'Answer as many as you can before time runs out. A correct answer moves you to the next question automatically, so you never need to press Enter.',
      note: 'Standard: sums up to 100 + 100, products up to 12 × 100. Press Esc to quit.',
      hint: 'Correct answers advance automatically · Esc to quit',
      bench: [['Getting started', '< 25'], ['Interview-ready', '35 – 50'], ['Strong trading candidate', '60+']],
      benchNote: 'Correct answers in 2 minutes on Standard.',
    },
    seq: {
      title: 'Number sequences',
      blurb: 'Six terms, one blank. Spot the rule and type the next term. Patterns include arithmetic, geometric, squares, interleaved and Fibonacci-style sequences.',
      note: 'Press Enter on an empty box to skip. Press Esc to quit.',
      hint: 'Enter on an empty box to skip · Esc to quit',
      bench: [['Getting started', '< 8'], ['Interview-ready', '12 – 18'], ['Strong trading candidate', '22+']],
      benchNote: 'Correct answers in 2 minutes.',
    },
  };

  // ---------- generators ----------
  function genMath(prev) {
    const hard = opts.level === 'hard';
    const ops = [...opts.ops];
    let p;
    do {
      const op = ops[rnd(0, ops.length - 1)];
      const small = () => (hard ? rnd(2, 25) : rnd(2, 12));
      const big = () => (hard ? rnd(10, 999) : rnd(2, 100));
      if (op === '+') { const a = big(); const b = big(); p = { a, b, op, ans: a + b }; }
      if (op === '−') { const x = big(); const y = big(); p = { a: x + y, b: x, op, ans: y }; }
      if (op === '×') { const a = small(); const b = hard ? rnd(10, 200) : rnd(2, 100); p = { a, b, op, ans: a * b }; }
      if (op === '÷') { const x = small(); const y = hard ? rnd(10, 200) : rnd(2, 100); p = { a: x * y, b: x, op, ans: y }; }
    } while (prev && p.a === prev.a && p.b === prev.b);
    return { type: p.op, ans: p.ans, sig: `${p.a}${p.op}${p.b}`, html: `${p.a}<span class="op">${p.op}</span>${p.b}`, cls: '' };
  }

  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
  const SEQ = {
    Arithmetic: () => {
      const d = rnd(2, 15) * (Math.random() < 0.25 ? -1 : 1);
      const a = d < 0 ? rnd(-6 * d, -6 * d + 40) : rnd(1, 40); // keep every term non-negative
      return Array.from({ length: 7 }, (_, n) => a + d * n);
    },
    Geometric: () => { const a = rnd(1, 5); const r = rnd(2, 3); return Array.from({ length: 7 }, (_, n) => a * r ** n); },
    Squares: () => { const k = rnd(1, 5); const c = rnd(-4, 8); return Array.from({ length: 7 }, (_, n) => (n + k) ** 2 + c); },
    Cubes: () => { const k = rnd(1, 3); const c = rnd(-2, 4); return Array.from({ length: 7 }, (_, n) => (n + k) ** 3 + c); },
    'Growing gaps': () => { const a = rnd(1, 20); const d = rnd(1, 6); const dd = rnd(1, 4); return Array.from({ length: 7 }, (_, n) => a + d * n + (dd * n * (n - 1)) / 2); },
    'Fibonacci-style': () => { const xs = [rnd(1, 6), rnd(1, 8)]; while (xs.length < 7) xs.push(xs[xs.length - 1] + xs[xs.length - 2]); return xs; },
    Interleaved: () => {
      const a = rnd(1, 20); const da = rnd(2, 9); const b = rnd(20, 60); const db = -rnd(1, 6);
      return Array.from({ length: 7 }, (_, n) => (n % 2 === 0 ? a + da * (n / 2) : b + db * ((n - 1) / 2)));
    },
    'Double plus k': () => { const xs = [rnd(2, 6)]; const k = rnd(-1, 3); while (xs.length < 7) xs.push(xs[xs.length - 1] * 2 + k); return xs; },
    'Alternating ops': () => { const xs = [rnd(1, 6)]; const add = rnd(1, 6); while (xs.length < 7) xs.push(xs.length % 2 ? xs[xs.length - 1] + add : xs[xs.length - 1] * 2); return xs; },
    Primes: () => { const s = rnd(0, PRIMES.length - 7); return PRIMES.slice(s, s + 7); },
  };
  const SEQ_TYPES = Object.keys(SEQ);

  function genSeq(prev) {
    let type; let xs;
    do { type = SEQ_TYPES[rnd(0, SEQ_TYPES.length - 1)]; xs = SEQ[type](); } while (prev && prev.sig === xs.join(','));
    const shown = xs.slice(0, 6).map((v) => `<span>${v}</span>`).join('<span class="sep">,</span>');
    return { type, ans: xs[6], sig: xs.join(','), html: `${shown}<span class="sep">,</span><span class="q">?</span>`, cls: 'drill-problem--seq' };
  }

  const gen = (prev) => ({ ...(opts.mode === 'seq' ? genSeq(prev) : genMath(prev)), shown: performance.now() });

  // ---------- aside ----------
  function renderAside() {
    const runs = S.state.drills.filter((d) => d.key === key());
    const pb = runs.reduce((m, d) => Math.max(m, d.score), 0);
    $('#drillPB').innerHTML = pb ? `<b>${pb}</b><span>${MODES[opts.mode].title} · ${label()}</span>` : `<b>—</b><span>No runs yet at ${label()}</span>`;
    const last = runs.slice(-10);
    const max = Math.max(1, ...last.map((d) => d.score));
    $('#drillSpark').innerHTML = last.length
      ? last.map((d, i) => `<i class="${i === last.length - 1 ? 'last' : ''}" style="height:${Math.max(4, (d.score / max) * 100)}%" data-v="${d.score}"></i>`).join('')
      : '<span class="spark-empty">Finish a sprint to see your trend.</span>';
    const m = MODES[opts.mode];
    $('#drillBench').innerHTML = `<ul class="bench">${m.bench.map(([l, v]) => `<li><span>${l}</span><b>${esc(v)}</b></li>`).join('')}</ul>
      <p class="muted small">${m.benchNote} These are rough community benchmarks, not official firm cut-offs.</p>`;
    $$('#drillTabs [data-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mode === opts.mode);
      b.setAttribute('aria-selected', String(b.dataset.mode === opts.mode));
    });
  }

  // ---------- setup ----------
  function renderSetup() {
    game = null;
    const m = MODES[opts.mode];
    stage.innerHTML = `
      <div class="drill-setup">
        <div>
          <h3>${m.title}</h3>
          <p>${m.blurb}</p>
        </div>
        <div class="drill-opts">
          <div class="field"><span class="field__label">Duration</span>
            <div class="segmented" id="dDur">${[[60, '1 min'], [120, '2 min'], [300, '5 min'], [480, '8 min']].map(([v, l]) => `<button data-v="${v}" class="${v === opts.duration ? 'is-active' : ''}">${l}</button>`).join('')}</div></div>
          ${opts.mode === 'math' ? `
          <div class="field"><span class="field__label">Operations</span>
            <div class="op-toggles" id="dOps">${OPS.map((o) => `<button class="op-toggle ${opts.ops.has(o) ? 'is-active' : ''}" data-op="${o}" aria-pressed="${opts.ops.has(o)}">${o}</button>`).join('')}</div></div>
          <div class="field"><span class="field__label">Range</span>
            <div class="segmented" id="dLvl"><button data-v="standard" class="${opts.level === 'standard' ? 'is-active' : ''}">Standard</button><button data-v="hard" class="${opts.level === 'hard' ? 'is-active' : ''}">Hard</button></div></div>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <button class="btn btn--primary btn--lg" id="dStart">${icon('zap')} Start sprint</button>
          <span class="muted small">${m.note}</span>
        </div>
      </div>`;

    $('#dDur').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      opts.duration = +b.dataset.v; renderSetup();
    });
    $('#dLvl')?.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      opts.level = b.dataset.v; renderSetup();
    });
    $('#dOps')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-op]'); if (!b) return;
      const o = b.dataset.op;
      if (opts.ops.has(o) && opts.ops.size === 1) return M.toast('Keep at least one operation', 'error');
      opts.ops.has(o) ? opts.ops.delete(o) : opts.ops.add(o);
      renderSetup();
    });
    $('#dStart').addEventListener('click', startGame);
    renderAside();
  }

  // ---------- game ----------
  function startGame() {
    game = { score: 0, skipped: 0, log: [], endAt: performance.now() + opts.duration * 1000, p: gen() };
    stage.innerHTML = `
      <div class="drill-game">
        <div class="drill-game__bar"><span style="display:flex;align-items:center;gap:8px">${icon('clock')}<b id="dTime">${fmt(opts.duration)}</b></span><span>Score <b id="dScore">0</b></span></div>
        <div class="drill-timebar"><span id="dBar" style="width:100%;transition:width .25s linear"></span></div>
        <div class="drill-game__center">
          <div class="drill-problem" id="dProb" aria-live="polite"></div>
          <input class="drill-input" id="dIn" inputmode="numeric" autocomplete="off" aria-label="Your answer" />
          <div class="drill-reveal" id="dReveal"></div>
          <div class="drill-hint">${MODES[opts.mode].hint}${opts.mode === 'seq' ? ` · <button class="drill-skip" id="dSkip">Skip</button>` : ''}</div>
        </div>
      </div>`;
    const input = $('#dIn');
    showProblem();
    input.focus();
    input.addEventListener('input', () => {
      if (!game) return;
      const v = input.value.trim();
      if (v !== '' && v !== '-' && Number(v) === game.p.ans) {
        game.log.push({ type: game.p.type, ms: performance.now() - game.p.shown });
        game.score++;
        $('#dScore').textContent = game.score;
        $('#dReveal').textContent = '';
        input.value = '';
        input.classList.remove('flash'); void input.offsetWidth; input.classList.add('flash');
        game.p = gen(game.p);
        showProblem();
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); quit(); }
      if (e.key === 'Enter' && opts.mode === 'seq' && !input.value.trim()) skip();
    });
    $('#dSkip')?.addEventListener('click', () => { skip(); input.focus(); });
    game.tick = setInterval(tick, 200);
  }

  function skip() {
    if (!game) return;
    game.skipped++;
    $('#dReveal').textContent = `Skipped: ${game.p.ans} (${game.p.type.toLowerCase()})`;
    game.p = gen(game.p);
    showProblem();
  }

  function showProblem() {
    const prob = $('#dProb');
    prob.className = `drill-problem ${game.p.cls}`;
    prob.innerHTML = game.p.html;
  }

  function tick() {
    if (!game) return;
    const left = (game.endAt - performance.now()) / 1000;
    $('#dTime').textContent = fmt(Math.max(0, left));
    $('#dBar').style.width = `${Math.max(0, (left / opts.duration) * 100)}%`;
    if (left <= 0) end();
  }

  function quit() {
    if (!game) return;
    clearInterval(game.tick);
    renderSetup();
  }

  function end() {
    clearInterval(game.tick);
    const g = game;
    game = null;
    const prevPB = S.state.drills.filter((d) => d.key === key()).reduce((m, d) => Math.max(m, d.score), 0);
    S.push('drills', { date: Date.now(), key: key(), score: g.score }, 200);
    const isPB = g.score > 0 && g.score > prevPB;
    const perMin = (g.score / (opts.duration / 60)).toFixed(1);
    const types = opts.mode === 'math' ? OPS.filter((o) => opts.ops.has(o)) : [...new Set(g.log.map((l) => l.type))];
    const byType = types.map((t) => {
      const xs = g.log.filter((l) => l.type === t);
      const avg = xs.length ? xs.reduce((a, l) => a + l.ms, 0) / xs.length / 1000 : 0;
      return `<div><span class="opname">${esc(t)}</span><b>${xs.length ? avg.toFixed(1) + 's' : '—'}</b><span>${xs.length} solved · avg time</span></div>`;
    }).join('');

    stage.innerHTML = `
      <div class="drill-results">
        <div>
          <p class="eyebrow" style="margin-bottom:12px">${MODES[opts.mode].title} · ${label()}</p>
          <div class="drill-results__score"><b>${g.score}</b><span>correct · ${perMin} per minute${g.skipped ? ` · ${g.skipped} skipped` : ''}</span>
            ${isPB ? `<span class="pb-badge">${icon('flame')} New personal best</span>` : prevPB ? `<span class="muted small">PB ${prevPB}</span>` : ''}</div>
        </div>
        ${byType ? `<div class="op-breakdown">${byType}</div>` : ''}
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn--primary" id="dAgain">${icon('repeat')} Go again</button>
          <button class="btn btn--ghost" id="dSettings">Change settings</button>
        </div>
      </div>`;
    $('#dAgain').addEventListener('click', startGame);
    $('#dSettings').addEventListener('click', renderSetup);
    renderAside();
  }

  $('#drillTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b || b.disabled || b.dataset.mode === opts.mode) return;
    if (game) clearInterval(game.tick);
    opts.mode = b.dataset.mode;
    renderSetup();
  });

  document.addEventListener('mmf:view', (e) => { if (e.detail.prev === 'drills' && game) quit(); });
  M.registerView('drills', { enter() { if (!game) renderAside(); } });
  renderSetup();
})();
