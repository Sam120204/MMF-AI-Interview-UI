/**
 * Interaction layer: nav menus with a sliding pill, page-enter motion,
 * scroll reveal, count-up numbers and a scroll progress line.
 * Works on top of app.js without changing its router.
 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = $('#navLinks');
  const pill = $('.nav__pill', nav);
  const groups = $$('.nav-group', nav);

  // ---------- Menus ----------
  const close = (except) => groups.forEach((g) => {
    if (g === except) return;
    g.classList.remove('is-open');
    $('.nav-group__btn', g).setAttribute('aria-expanded', 'false');
  });
  const open = (g) => {
    close(g);
    g.classList.add('is-open');
    $('.nav-group__btn', g).setAttribute('aria-expanded', 'true');
  };
  const hoverable = window.matchMedia('(hover: hover) and (min-width: 821px)');
  groups.forEach((g) => {
    const btn = $('.nav-group__btn', g);
    let t;
    // On mouse devices hover already opened it, so a click must not close it again.
    btn.addEventListener('click', () => {
      if (g.classList.contains('is-open') && !hoverable.matches) close();
      else open(g);
    });
    g.addEventListener('mouseenter', () => { if (hoverable.matches) { clearTimeout(t); open(g); } });
    g.addEventListener('mouseleave', () => { if (hoverable.matches) t = setTimeout(() => close(), 140); });
    g.addEventListener('keydown', (e) => {
      const items = $$('.nav-menu a', g);
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); open(g); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); open(g); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape') { close(); btn.focus(); }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-group')) close(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('.nav-menu a')) close(); });

  // ---------- Sliding pill on the current item ----------
  function currentItem() {
    groups.forEach((g) => g.classList.toggle('is-current', Boolean($('a[aria-current="page"]', g))));
    const g = groups.find((x) => x.classList.contains('is-current'));
    return g ? $('.nav-group__btn', g) : $(':scope > a[aria-current="page"]', nav);
  }
  function movePill() {
    if (!pill) return;
    const el = currentItem();
    if (!el || getComputedStyle(pill).display === 'none') { pill.style.opacity = '0'; return; }
    const left = el.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    pill.style.opacity = '1';
    pill.style.width = `${el.offsetWidth}px`;
    pill.style.transform = `translateX(${left}px)`;
  }
  window.addEventListener('resize', movePill);
  document.fonts?.ready.then(movePill);

  // ---------- Count-up for big numbers ----------
  function countUp(el) {
    const target = parseFloat(el.textContent);
    if (!Number.isFinite(target) || el.dataset.counted) return;
    el.dataset.counted = '1';
    if (reduced) return;
    const decimals = (el.textContent.split('.')[1] || '').length;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 900);
      el.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- Scroll reveal ----------
  const io = 'IntersectionObserver' in window && !reduced
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('.pband__stats dd, .prep-stat__val', en.target).forEach(countUp);
        io.unobserve(en.target);
      }), { rootMargin: '0px 0px -8% 0px' })
    : null;

  function onView(view) {
    if (!view) return;
    view.classList.remove('is-entering');
    void view.offsetWidth; // restart the animation
    view.classList.add('is-entering');
    setTimeout(() => view.classList.remove('is-entering'), 700);
    if (!io) return;
    $$(':scope > .container > .section, :scope > .container > .card, :scope > .container.section', view).forEach((el, i) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.9) { el.classList.add('is-in'); $$('.pband__stats dd', el).forEach(countUp); return; }
      el.classList.add('sd-reveal');
      el.style.transitionDelay = `${Math.min(i, 3) * 40}ms`;
      io.observe(el);
    });
  }

  document.addEventListener('mmf:view', (e) => {
    close();
    requestAnimationFrame(() => {
      movePill();
      onView($(`.view[data-view="${e.detail.name}"]`));
    });
  });
  requestAnimationFrame(() => { movePill(); onView($('.view:not([hidden])')); });

  // ---------- Scroll progress ----------
  const navEl = $('#nav');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    navEl.style.setProperty('--sd-progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
