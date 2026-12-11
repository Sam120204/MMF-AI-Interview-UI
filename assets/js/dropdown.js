/**
 * Styled dropdowns. Every <select class="select"> gets a button and a menu drawn by us,
 * because the browser's own option list can't be styled. The real <select> stays in the
 * page (hidden), keeps its value, and still fires "change", so forms and app code work as before.
 */
(() => {
  const CHEVRON = '<svg class="dd__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const TICK = '<svg class="dd__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  let uid = 0;
  let open = null; // the dropdown whose menu is showing

  function enhance(sel) {
    if (sel.dataset.dd) return;
    sel.dataset.dd = '1';
    const id = `dd-${++uid}`;
    const wrap = document.createElement('div');
    wrap.className = 'dd' + (sel.classList.contains('select--compact') ? ' dd--compact' : '');
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add('dd__native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dd__btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    const label = sel.getAttribute('aria-label') || sel.closest('label')?.querySelector('.field__label')?.textContent;
    if (label) btn.setAttribute('aria-label', label.trim());
    btn.innerHTML = `<span class="dd__value"></span>${CHEVRON}`;

    const menu = document.createElement('ul');
    menu.className = 'dd__menu';
    menu.id = id;
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    wrap.append(btn, menu);

    const dd = { sel, wrap, btn, menu, active: -1 };
    sel._dd = dd;

    btn.addEventListener('click', () => (open === dd ? close() : show(dd)));
    btn.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key) && open !== dd) { e.preventDefault(); show(dd); return; }
      if (open !== dd) return;
      const n = sel.options.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); move(dd, Math.min(n - 1, dd.active + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(dd, Math.max(0, dd.active - 1)); }
      else if (e.key === 'Home') { e.preventDefault(); move(dd, 0); }
      else if (e.key === 'End') { e.preventDefault(); move(dd, n - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(dd, dd.active); }
      else if (e.key === 'Escape' || e.key === 'Tab') { close(); }
    });
    menu.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus on the button
    menu.addEventListener('click', (e) => {
      const li = e.target.closest('[data-i]');
      if (li) choose(dd, +li.dataset.i);
    });
    menu.addEventListener('mousemove', (e) => {
      const li = e.target.closest('[data-i]');
      if (li && +li.dataset.i !== dd.active) move(dd, +li.dataset.i, false);
    });

    // Options are sometimes filled in later (firm list, browser voices).
    new MutationObserver(() => { build(dd); sync(dd); }).observe(sel, { childList: true, subtree: true });
    sel.addEventListener('change', () => sync(dd));
    build(dd);
    sync(dd);
  }

  function build(dd) {
    dd.menu.innerHTML = [...dd.sel.options].map((o, i) =>
      `<li role="option" id="${dd.menu.id}-${i}" data-i="${i}" aria-selected="false">${TICK}<span></span></li>`).join('');
    [...dd.sel.options].forEach((o, i) => { dd.menu.children[i].lastChild.textContent = o.textContent; });
  }

  // Show the select's current value on the button and tick it in the menu.
  function sync(dd) {
    const i = dd.sel.selectedIndex;
    dd.btn.querySelector('.dd__value').textContent = i >= 0 ? dd.sel.options[i].textContent : '';
    [...dd.menu.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
  }

  function move(dd, i, scroll = true) {
    dd.active = i;
    [...dd.menu.children].forEach((li, k) => li.classList.toggle('is-active', k === i));
    const li = dd.menu.children[i];
    if (!li) return;
    dd.btn.setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
  }

  function show(dd) {
    close();
    sync(dd);
    open = dd;
    dd.menu.hidden = false;
    dd.wrap.classList.add('is-open');
    dd.btn.setAttribute('aria-expanded', 'true');
    place(dd);
    move(dd, Math.max(0, dd.sel.selectedIndex));
  }

  // The menu is position: fixed, so scrolling sidebars and popups can't clip it.
  function place(dd) {
    const r = dd.btn.getBoundingClientRect(); const m = dd.menu;
    m.style.minWidth = `${r.width}px`;
    const h = Math.min(m.scrollHeight, 300); const w = m.offsetWidth;
    const below = window.innerHeight - r.bottom; const up = below < h + 12 && r.top > below;
    m.style.top = up ? `${Math.max(8, r.top - h - 6)}px` : `${r.bottom + 6}px`;
    const left = dd.wrap.classList.contains('dd--compact') ? r.right - w : r.left;
    m.style.left = `${Math.max(8, Math.min(left, window.innerWidth - w - 8))}px`;
  }

  function close() {
    if (!open) return;
    open.menu.hidden = true;
    open.wrap.classList.remove('is-open');
    open.btn.setAttribute('aria-expanded', 'false');
    open.btn.removeAttribute('aria-activedescendant');
    open = null;
  }

  function choose(dd, i) {
    if (i < 0) return;
    const changed = dd.sel.selectedIndex !== i;
    dd.sel.selectedIndex = i;
    sync(dd);
    close();
    dd.btn.focus();
    if (changed) dd.sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  document.addEventListener('click', (e) => { if (open && !open.wrap.contains(e.target)) close(); });
  window.addEventListener('resize', close);
  // Close when the page (or a scrolling panel) moves, but not when the menu itself scrolls.
  document.addEventListener('scroll', (e) => { if (open && !open.menu.contains(e.target)) close(); }, true);
  // App code sometimes sets select.value directly (filter reset, opening a page); keep labels right.
  const resyncAll = () => document.querySelectorAll('select.dd__native').forEach((s) => s._dd && sync(s._dd));
  document.addEventListener('mmf:view', () => { close(); setTimeout(resyncAll); });
  document.addEventListener('click', () => setTimeout(resyncAll));
  document.addEventListener('reset', (e) => setTimeout(() => e.target.querySelectorAll('select.dd__native').forEach((s) => sync(s._dd))));

  const scan = (root) => root.querySelectorAll?.('select.select').forEach(enhance);
  const start = () => {
    scan(document);
    new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.matches('select.select')) enhance(n); else scan(n);
    }))).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
