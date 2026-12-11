/**
 * Tiny persistence layer. Progress lives in the visitor's browser only.
 */
window.MMF_STORE = (() => {
  const KEY = 'mmf-superday-v1';
  const state = { solved: {}, saved: {}, notes: {}, contacts: [], shYear: 1, sessions: [], drills: [], checklist: {}, theme: null };

  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.assign(state, raw);
  } catch (e) { /* storage unavailable — run in memory */ }

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('mmf:store'));
  };

  return {
    state,
    has: (bucket, id) => Boolean(state[bucket][id]),
    toggle(bucket, id) {
      if (state[bucket][id]) delete state[bucket][id];
      else state[bucket][id] = Date.now();
      save();
      return Boolean(state[bucket][id]);
    },
    push(list, item, cap = 50) {
      state[list].push(item);
      state[list] = state[list].slice(-cap);
      save();
    },
    set(key, value) { state[key] = value; save(); },
  };
})();
