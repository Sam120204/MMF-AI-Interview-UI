/**
 * A few Magic UI effects (https://magicui.design) rewritten in plain JS.
 * The originals are React + Tailwind + motion. Loaded after app.js and ui.js.
 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- Word Rotate ----------
  $$('.mu-rotate').forEach((el) => {
    const words = el.dataset.words.split('|');
    const w = $('.mu-rotate__word', el);
    let i = 0;
    // The slot glides to each word's width as it changes, so the headline never jumps
    // and short words don't leave gaps around them.
    const widthOf = (t) => {
      const probe = document.createElement('span');
      probe.className = 'mu-rotate__probe';
      probe.textContent = t;
      el.appendChild(probe);
      const px = Math.ceil(probe.getBoundingClientRect().width);
      probe.remove();
      return px;
    };
    const fit = () => { el.style.width = `${widthOf(words[i])}px`; };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    if (reduced) return;
    setInterval(() => {
      if (document.hidden) return;
      w.classList.add('is-out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        fit();
        w.textContent = words[i];
        w.classList.remove('is-out');
        w.classList.add('is-pre');
        void w.offsetWidth;
        w.classList.remove('is-pre');
      }, 380);
    }, 2600);
  });

  // ---------- Marquee (employer logos) ----------
  const marquee = $('#muMarquee');
  if (marquee && window.MMF_DATA) {
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // The firms that appear in the real question bank (set up by app.js from bank.js).
    const firms = window.MMF_DATA.bankFirms || [];
    const items = firms.map((e) => `<span class="mu-logo">${e.logo
      ? `<img class="${e.wide ? 'is-wide' : ''}" src="${e.logo}" alt="" loading="lazy" />`
      : `<span class="mu-logo__mono" aria-hidden="true">${esc(e.name.replace(/[^A-Za-z]/g, '')[0] || '?')}</span>`}${esc(e.name)}</span>`).join('');
    marquee.innerHTML = `<div class="mu-marquee__track">${items}</div><div class="mu-marquee__track" aria-hidden="true">${items}</div>`;
  }

  // ---------- Magic Card (cursor spotlight) ----------
  const SPOT = '.bento-card, .qcard';
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest && e.target.closest(SPOT);
    if (!card) return;
    card.classList.add('mu-spot');
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  // ---------- Ripple Button ----------
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest && e.target.closest('.btn:not(.mu-rainbow)'); // the rainbow button has its own glow
    if (!btn || reduced) return;
    const r = btn.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2;
    const s = document.createElement('span');
    s.className = 'mu-ripple';
    Object.assign(s.style, { width: `${d}px`, height: `${d}px`, left: `${e.clientX - r.left - d / 2}px`, top: `${e.clientY - r.top - d / 2}px` });
    btn.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });

  // ---------- Text Animate (page titles blur in word by word) ----------
  function animateTitle(view) {
    const h = view && $('.page-head h1.display', view);
    if (!h || reduced) return;
    if (!h.dataset.muSplit) {
      h.dataset.muSplit = '1';
      h.innerHTML = h.textContent.trim().split(/(\s+)/).map((w, i) =>
        (/^\s+$/.test(w) ? w : `<span class="mu-word" style="--i:${i / 2}">${w}</span>`)).join('');
    }
    h.classList.remove('mu-words-in');
    void h.offsetWidth;
    h.classList.add('mu-words-in');
  }
  document.addEventListener('mmf:view', (e) => requestAnimationFrame(() => animateTitle($(`.view[data-view="${e.detail.name}"]`))));
  requestAnimationFrame(() => animateTitle($('.view:not([hidden])')));

  // ---------- Confetti ----------
  const COLORS = ['#2B54E0', '#F2B544', '#0E9C8A', '#8B5CF6', '#FF7A72'];
  function confetti({ x = innerWidth / 2, y = innerHeight / 2, count = 90, spread = 70 } = {}) {
    if (reduced) return;
    const c = document.createElement('canvas');
    c.className = 'mu-confetti';
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const parts = Array.from({ length: count }, () => {
      const a = (-90 + rand(-spread / 2, spread / 2)) * Math.PI / 180;
      const v = rand(7, 14);
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: rand(5, 9), h: rand(8, 14), r: rand(0, 6.28), vr: rand(-0.25, 0.25), c: COLORS[Math.floor(Math.random() * COLORS.length)], life: 1 };
    });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.7); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = 0;
      for (const p of parts) {
        p.vy += 0.32 * dt; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= 0.008 * dt;
        if (p.life <= 0 || p.y > innerHeight + 20) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)));
        ctx.restore();
      }
      if (alive) requestAnimationFrame(tick); else c.remove();
    };
    requestAnimationFrame(tick);
  }
  window.MMF_CONFETTI = confetti;

  // Fire confetti when something gets marked solved (app.js announces it in the toast).
  let lastPointer = null;
  document.addEventListener('pointerdown', (e) => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);
  const toastEl = $('#toast');
  if (toastEl) {
    new MutationObserver(() => {
      if (/^Marked as solved/.test(toastEl.textContent)) confetti(lastPointer || {});
    }).observe(toastEl, { childList: true, characterData: true, subtree: true });
  }

  // ---------- Animated Theme Toggler (circular View Transition) ----------
  const themeBtn = $('#themeToggle');
  let inTransition = false;
  if (themeBtn && document.startViewTransition && !reduced) {
    themeBtn.addEventListener('click', (e) => {
      if (inTransition) return;
      e.stopImmediatePropagation();
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => {
        inTransition = true;
        themeBtn.click();
        inTransition = false;
      });
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
        );
      });
    }, true);
  }
})();
