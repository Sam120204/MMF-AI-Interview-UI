/**
 * OpenAI client for the mock interview. The visitor brings their own API key:
 * it is kept in this browser's localStorage and sent only to api.openai.com.
 */
window.MMF_OPENAI = (() => {
  const KEY = 'mmf-openai-key';
  const API = 'https://api.openai.com/v1';
  const C = () => window.MMF_CONFIG || {};

  const getKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const setKey = (k) => { try { localStorage.setItem(KEY, k); } catch (e) { /* storage off */ } };
  const clearKey = () => { try { localStorage.removeItem(KEY); } catch (e) { /* storage off */ } };
  const masked = () => { const k = getKey(); return !k ? '' : k.length < 16 ? 'Saved' : `${k.slice(0, 7)}…${k.slice(-4)}`; };

  async function call(path, body, key = getKey()) {
    let res;
    try {
      res = await fetch(`${API}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new Error('could not reach OpenAI');
    }
    if (!res.ok) {
      let msg = `OpenAI returned ${res.status}`;
      try { msg = (await res.json()).error?.message || msg; } catch (e) { /* not JSON */ }
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return res;
  }

  // Checks a key by listing models: free, and fails fast with 401 on a bad key.
  async function validate(key) {
    try {
      await call('/models', null, key);
      return { ok: true };
    } catch (e) {
      if (e.status === 401) return { ok: false, msg: 'OpenAI rejected that key. Check you copied all of it.' };
      if (e.status === 429) return { ok: false, msg: 'That key has no credit or has hit its rate limit. Add credit under Billing, then try again.' };
      if (e.status) return { ok: false, msg: e.message };
      return { ok: false, msg: 'Could not reach OpenAI. Check your connection and try again.' };
    }
  }

  async function chatJSON(system, user) {
    const res = await call('/chat/completions', {
      model: C().openaiModel || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    });
    const data = await res.json();
    return JSON.parse(data.choices[0].message.content);
  }

  async function speech(text, voice) {
    const res = await call('/audio/speech', {
      model: C().openaiTtsModel || 'gpt-4o-mini-tts',
      voice: voice || 'alloy',
      input: text,
      instructions: 'You are a friendly, professional interviewer at a Toronto bank. Speak clearly at a natural pace.',
      response_format: 'mp3',
    });
    return res.blob();
  }

  return { getKey, setKey, clearKey, masked, has: () => Boolean(getKey()), validate, chatJSON, speech };
})();
