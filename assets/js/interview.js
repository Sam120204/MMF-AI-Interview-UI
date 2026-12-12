/**
 * AI mock interview.
 *  - Text-to-speech (Web Speech API) reads questions aloud.
 *  - Speech recognition transcribes the answer live; typing is the fallback.
 *  - Live delivery metrics + post-answer rubric via FeedbackEngine.
 */
(() => {
  const M = window.MMF;
  const D = window.MMF_DATA;
  const S = window.MMF_STORE;
  const FE = window.FeedbackEngine;
  const { $, $$, esc, icon, ring, renderMath, toast, topicById, qById } = M;
  const topicName = (id) => (id && topicById[id] ? topicById[id].name : 'All topics');

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const hasMic = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const cfg = { topic: 'all', length: 3, voice: 'alloy', rate: 1 };
  const AI = window.MMF_OPENAI;
  let queued = null;
  let sess = null;
  let audio = {};

  const el = {
    setup: $('#ivSetup'), session: $('#ivSession'), summary: $('#ivSummary'),
    status: $('#ivStatus'), question: $('#ivQuestion'), mic: $('#ivMic'),
    star: $('#ivStar'), preview: $('#ivPreview'),
    call: $('#ivCall'), qlist: $('#ivQList'), qcount: $('#ivQCount'), qnum: $('#ivQNum'), qmeta: $('#ivQMeta'), micLabel: $('#ivMicLabel'), submit: $('#ivSubmit'), transcript: $('#ivTranscript'), typed: $('#ivTyped'),
    feedback: $('#ivFeedback'), timer: $('#ivTimer'), progress: $('#ivProgress'), trackTag: $('#ivTrackTag'),
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\$+/g, '').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}_^]/g, ' ').replace(/\s+/g, ' ').trim();
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const verdict = (s) => (s >= 8.5 ? 'Excellent' : s >= 7 ? 'Strong answer' : s >= 5.5 ? 'Solid foundation' : s >= 3.5 ? 'Needs work' : 'Keep practising');
  const scoreClass = (s) => (s >= 7 ? 'good' : s >= 5 ? 'mid' : 'low');

  // =====================================================
  // SETUP
  // =====================================================
  const TOPIC_ICON = { all: 'grid', behavioral: 'users', markets: 'globe', finance: 'briefcase', investments: 'pie', quant: 'sigma', coding: 'code', brainteasers: 'bulb' };
  function renderSetup() {
    const count = (id) => D.questions.filter((q) => id === 'all' || q.topic === id).length;
    $('#ivTracks').innerHTML = [{ id: 'all', name: 'Mixed' }, ...D.topics].map((t) => {
      const on = t.id === cfg.topic;
      return `<button class="topic-opt ${on ? 'is-active' : ''}" data-t="${t.id}" data-topic="${t.id}" role="radio" aria-checked="${on}">
        ${icon(TOPIC_ICON[t.id] || 'book')}<span class="topic-opt__name">${esc(t.name)}</span><span class="topic-opt__n">${count(t.id)} questions</span>
      </button>`;
    }).join('');

    // Only mention the browser when something is missing.
    const issues = [
      !SR && 'Voice answers need Chrome, Edge or Safari, so you\'ll type instead',
      SR && !hasMic && 'Allow microphone access when your browser asks',
    ].filter(Boolean);
    $('#ivSupport').innerHTML = issues.length
      ? issues.map((t) => `<li class="is-warn">${icon('x')} ${t}</li>`).join('')
      : `<li>${icon('check')} Mic and transcription ready</li>`;

    $('#ivKeyMasked').textContent = AI.masked() ? 'saved' : 'not set';
    const hist = [...S.state.sessions].reverse().slice(0, 4);
    $('#ivHistoryWrap').hidden = !hist.length;
    $('#ivHistory').innerHTML = hist.map((s) => `
      <li><span class="score-badge ${scoreClass(s.score)}">${s.score.toFixed(1)}</span>
      <span>${esc(s.track ? topicName(s.track) : 'Custom set')}</span>
      <small>${new Date(s.date).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })} · ${s.n} question${s.n === 1 ? '' : 's'}</small></li>`).join('');
    setLength(cfg.length);
  }

  function bindSegmented(sel, key, parse = (v) => v) {
    $(sel).addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      cfg[key] = parse(b.dataset.v);
      $$(`${sel} button`).forEach((x) => x.classList.toggle('is-active', x === b));
      renderEstimate();
    });
  }

  function renderSettingsSummary() {
    const voice = $('#ivVoice').selectedOptions[0]?.textContent || 'Alloy';
    const parts = [`${voice} voice`, `${cfg.rate.toFixed(2).replace(/0$/, '')}× speed`, $('#ivAutoRead').checked ? 'reads questions aloud' : 'questions on screen'];
    $('#ivSettingsSummary').textContent = parts.join(' · ');
  }

  const MAX_QUESTIONS = 20;
  const poolSize = () => D.questions.filter((q) => cfg.topic === 'all' || q.topic === cfg.topic).length;
  function setLength(n) {
    const max = Math.max(1, Math.min(MAX_QUESTIONS, poolSize()));
    cfg.length = Math.max(1, Math.min(max, Math.round(n) || 1));
    const input = $('#ivLenInput');
    input.value = cfg.length;
    input.max = max;
    $('#ivLenDown').disabled = cfg.length <= 1;
    $('#ivLenUp').disabled = cfg.length >= max;
    $$('#ivLength button').forEach((b) => {
      b.classList.toggle('is-active', +b.dataset.v === cfg.length);
      b.disabled = +b.dataset.v > max;
    });
    renderEstimate();
  }

  function renderEstimate() {
    const qs = pickQuestions();
    const mins = Math.max(1, Math.round(qs.reduce((a, q) => a + FE.targetSeconds(q) + 45, 0) / 60));
    $('#ivEstimate').innerHTML = qs.length
      ? `${icon('clock')} About <b>${mins} minutes</b>`
      : 'No questions match these settings yet';
  }

  // =====================================================
  // OPENAI KEY
  // =====================================================
  function showGate(on) {
    $('#ivKey').hidden = !on;
    el.setup.hidden = on;
    if (on) setTimeout(() => $('#ivKeyInput').focus(), 50);
  }

  function initKey() {
    const err = $('#ivKeyErr');
    $('#ivKeyForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const key = $('#ivKeyInput').value.trim();
      const btn = $('#ivKeySave');
      err.hidden = true;
      if (!key) {
        err.textContent = 'Paste your OpenAI key first.';
        err.hidden = false;
        return;
      }
      // While the site is in testing, any key is accepted so the interview can be tried.
      // Set validateOpenAIKey: true in config.js to check keys with OpenAI before saving.
      if ((window.MMF_CONFIG || {}).validateOpenAIKey) {
        btn.disabled = true;
        btn.firstChild.textContent = 'Checking… ';
        const r = await AI.validate(key);
        btn.disabled = false;
        btn.firstChild.textContent = 'Save and continue ';
        if (!r.ok) { err.textContent = r.msg; err.hidden = false; return; }
      }
      AI.setKey(key);
      $('#ivKeyInput').value = '';
      $('#ivKey').hidden = true;
      enterView();
      toast('Key saved. You\'re ready to start.', 'success');
    });
    $('#ivKeyRemove').addEventListener('click', () => {
      AI.clearKey();
      tts.cache.clear();
      showGate(true);
      toast('Key removed from this browser');
    });
  }

  function initSetup() {
    renderSetup();
    $('#ivTracks').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      cfg.topic = b.dataset.t;
      $$('#ivTracks .topic-opt').forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b); });
      setLength(cfg.length);
    });
    renderEstimate();
    // Number of questions: type any number, use - and +, or tap a quick pick.
    $('#ivLength').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setLength(+b.dataset.v); });
    $('#ivLenDown').addEventListener('click', () => setLength(cfg.length - 1));
    $('#ivLenUp').addEventListener('click', () => setLength(cfg.length + 1));
    const lenInput = $('#ivLenInput');
    lenInput.addEventListener('change', () => setLength(parseInt(lenInput.value, 10) || 1));
    lenInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') setLength(parseInt(lenInput.value, 10) || 1); });
    setLength(cfg.length);
    $('#ivVoice').addEventListener('change', (e) => { cfg.voice = e.target.value; tts.cache.clear(); renderSettingsSummary(); });
    $('#ivRate').addEventListener('input', (e) => { cfg.rate = +e.target.value; $('#ivRateOut').textContent = `${cfg.rate.toFixed(2).replace(/0$/, '')}×`; renderSettingsSummary(); });
    // Settings open in a pop-up, so the start card keeps its size.
    const dlg = $('#ivSettings');
    $('#ivSettingsOpen').addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('change', renderSettingsSummary);
    renderSettingsSummary();
    initKey();
    $('#ivStart').addEventListener('click', () => {
      const qs = pickQuestions();
      if (!qs.length) return toast('No questions match these settings yet', 'error');
      start(qs, topicName(cfg.topic));
    });
  }

  // Questions come from the MMF bank (mock list + real interviews) and the brain teasers.
  function pickQuestions() {
    const pool = D.questions.filter((q) => cfg.topic === 'all' || q.topic === cfg.topic);
    // Prefer the curated mock list, then real interview questions, then brain teasers.
    const rank = { mock: 0, teaser: 1, interview: 1 };
    const byKind = shuffle(pool).sort((x, y) => (rank[x.kind] ?? 2) - (rank[y.kind] ?? 2));
    return shuffle(byKind.slice(0, Math.max(cfg.length * 4, cfg.length))).slice(0, cfg.length);
  }

  // =====================================================
  // ORB (Siri-style mesh orb, after smoothui.dev/docs/components/siri-orb)
  // The CSS draws it; this loop turns the gradients and feeds in the voice level.
  // =====================================================
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const orb = { el: $('#ivOrb'), level: 0, angle: 0, mode: 'idle', raf: null, last: 0 };
  const ORB_SPEED = { idle: 18, ready: 18, listening: 30, speaking: 60, thinking: 90 }; // degrees per second

  function micLevel() {
    if (!audio.an) return 0.15 + Math.random() * 0.1;
    audio.an.getByteTimeDomainData(audio.buf);
    let s = 0;
    for (let i = 0; i < audio.buf.length; i++) { const x = (audio.buf[i] - 128) / 128; s += x * x; }
    return Math.min(1, Math.sqrt(s / audio.buf.length) * 5);
  }
  function voiceLevel(t) {
    if (tts.an) {
      tts.an.getByteTimeDomainData(tts.buf);
      let s = 0;
      for (let i = 0; i < tts.buf.length; i++) { const x = (tts.buf[i] - 128) / 128; s += x * x; }
      return Math.min(1, Math.sqrt(s / tts.buf.length) * 4);
    }
    return 0.3 + 0.4 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1));
  }

  function setOrb(mode) {
    orb.mode = mode;
    orb.el.dataset.state = mode;
    el.call.dataset.state = mode;
  }

  function drawOrb(ts) {
    const dt = orb.last ? Math.min(0.1, (ts - orb.last) / 1000) : 0;
    orb.last = ts;
    const t = ts / 1000;
    let target = 0;
    if (orb.mode === 'speaking') target = voiceLevel(t);
    else if (orb.mode === 'listening') target = micLevel();
    else if (orb.mode === 'thinking') target = 0.2 + 0.1 * Math.sin(t * 4);
    orb.level += (target - orb.level) * 0.18;
    orb.angle = (orb.angle + dt * (ORB_SPEED[orb.mode] || 18)) % 360;
    orb.el.style.setProperty('--siri-angle', `${orb.angle.toFixed(2)}deg`);
    orb.el.style.setProperty('--amp', orb.level.toFixed(3));
    el.call.style.setProperty('--you', orb.mode === 'listening' ? orb.level.toFixed(3) : '0');
    orb.raf = requestAnimationFrame(drawOrb);
  }
  const startOrb = () => { if (!orb.raf && !reduceMotion) { orb.last = 0; orb.raf = requestAnimationFrame(drawOrb); } };
  const stopOrb = () => { cancelAnimationFrame(orb.raf); orb.raf = null; };

  // =====================================================
  // AUDIO I/O
  // =====================================================
  async function startMeter() {
    if (!hasMic || audio.stream) return;
    try {
      audio.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
      const src = audio.ctx.createMediaStreamSource(audio.stream);
      audio.an = audio.ctx.createAnalyser();
      audio.an.fftSize = 512;
      audio.buf = new Uint8Array(audio.an.fftSize);
      src.connect(audio.an);
    } catch (e) {
      audio = {};
    }
  }
  function stopMeter() {
    audio.stream?.getTracks().forEach((t) => t.stop());
    audio.ctx?.close?.();
    audio = {};
  }

  // Interviewer voice: OpenAI text-to-speech, with the browser's own voice as a fallback.
  const tts = { audio: null, url: null, ctx: null, an: null, buf: null, cache: new Map() };
  function stopSpeaking() {
    synth?.cancel();
    if (tts.audio) { tts.audio.pause(); tts.audio.onended = null; tts.audio = null; }
    tts.an = null;
  }

  function speakBrowser(text) {
    return new Promise((resolve) => {
      if (!synth) return setTimeout(resolve, 400);
      const voice = synth.getVoices().find((v) => /^en(-|_|$)/i.test(v.lang) && /natural|neural|google uk english|daniel|samantha|aria|jenny/i.test(v.name));
      // Chrome cuts off long utterances, so speak sentence by sentence.
      const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
      let i = 0;
      const next = () => {
        if (!sess || i >= parts.length) return resolve();
        const u = new SpeechSynthesisUtterance(parts[i++].trim());
        if (voice) u.voice = voice;
        u.rate = cfg.rate;
        u.onend = next;
        u.onerror = () => resolve();
        synth.speak(u);
      };
      setTimeout(next, 60);
    });
  }

  async function speak(text) {
    stopSpeaking();
    const AI = window.MMF_OPENAI;
    if (!AI?.has()) return speakBrowser(text);
    try {
      const key = `${cfg.voice}|${text}`;
      let blob = tts.cache.get(key);
      if (!blob) { blob = await AI.speech(text, cfg.voice); tts.cache.set(key, blob); }
      if (!sess) return;
      const audioEl = new Audio(URL.createObjectURL(blob));
      audioEl.playbackRate = cfg.rate;
      tts.audio = audioEl;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        tts.ctx = tts.ctx || new AC();
        const src = tts.ctx.createMediaElementSource(audioEl);
        tts.an = tts.ctx.createAnalyser();
        tts.an.fftSize = 512;
        tts.buf = new Uint8Array(tts.an.fftSize);
        src.connect(tts.an);
        tts.an.connect(tts.ctx.destination);
        if (tts.ctx.state === 'suspended') await tts.ctx.resume();
      } catch (e) { tts.an = null; /* plays without a level meter */ }
      return await new Promise((resolve) => {
        audioEl.onended = () => { URL.revokeObjectURL(audioEl.src); if (tts.audio === audioEl) { tts.audio = null; tts.an = null; } resolve(); };
        audioEl.onpause = () => resolve();
        audioEl.onerror = () => resolve();
        audioEl.play().catch(() => resolve());
      });
    } catch (e) {
      console.warn('OpenAI voice failed, using the browser voice.', e);
      if (e.status === 401) toast('OpenAI rejected your key. Update it on the setup screen.', 'error');
      return speakBrowser(text);
    }
  }

  function startListening() {
    if (!SR) { switchToTyping(); return; }
    if (sess.listening) return;
    if (sess.typed) setTyping(false);
    sess.listening = true;
    sess.listenStart = Date.now();
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) sess.finalText += r[0].transcript.trim() + ' ';
        else interim += r[0].transcript;
      }
      sess.interim = interim;
      renderTranscript();
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
        sess.listening = false;
        toast('Microphone unavailable. Switched to typing.', 'error');
        switchToTyping();
      }
    };
    rec.onend = () => { if (sess && sess.listening) { try { rec.start(); } catch (err) { /* already started */ } } };
    sess.rec = rec;
    try { rec.start(); } catch (err) { /* ignore */ }
    startMeter();
    setOrb('listening');
    setState('listening');
  }

  function stopListening() {
    return new Promise((resolve) => {
      if (!sess || !sess.listening) return resolve();
      sess.listening = false;
      sess.speakMs += Date.now() - sess.listenStart;
      const rec = sess.rec;
      let done = false;
      const fin = () => {
        if (done) return;
        done = true;
        if (sess && sess.interim) { sess.finalText += sess.interim.trim() + ' '; sess.interim = ''; }
        renderTranscript();
        resolve();
      };
      rec.onend = fin;
      try { rec.stop(); } catch (e) { fin(); }
      setTimeout(fin, 1500);
      setOrb('idle');
    });
  }

  const answerSeconds = () => {
    if (!sess) return 0;
    if (sess.typed) return sess.typedStart ? (Date.now() - sess.typedStart) / 1000 : 0;
    return (sess.speakMs + (sess.listening ? Date.now() - sess.listenStart : 0)) / 1000;
  };
  const answerText = () => (sess.typed ? el.typed.value : `${sess.finalText}${sess.interim}`).trim();

  // =====================================================
  // SESSION FLOW
  // =====================================================
  function start(questions, label) {
    sess = {
      questions, label, i: 0, results: [], pending: [], seen: new Set(), startedAt: Date.now(), token: 0,
      finalText: '', interim: '', typed: !SR, listening: false, speakMs: 0, listenStart: 0, typedStart: 0, rec: null,
    };
    el.setup.hidden = true;
    el.summary.hidden = true;
    el.session.hidden = false;
    document.body.classList.add('in-call');
    el.trackTag.textContent = label;
    clearInterval(sess.tick);
    sess.tick = setInterval(() => {
      if (!sess) return;
      el.timer.textContent = fmt((Date.now() - sess.startedAt) / 1000);
    }, 500);
    startOrb();
    window.scrollTo({ top: 0 });
    ask();
  }

  // Shows the next question. The interviewer only speaks if "Read aloud" is on or the
  // candidate taps Read aloud, so nothing plays the moment the session opens.
  async function ask() {
    const q = sess.questions[sess.i];
    sess.seen.add(sess.i);
    ++sess.token;
    if (sess.listening) await stopListening();
    stopSpeaking();
    sess.finalText = ''; sess.interim = ''; sess.speakMs = 0; sess.typedStart = 0;
    el.typed.value = '';
    renderProgress();
    renderQuestion(q);
    renderStar(q);
    renderTranscript();
    renderPreview();
    setTyping(sess.typed);
    if ($('#ivAutoRead').checked) return readAloud({ auto: true });
    yourTurn();
  }

  function yourTurn() {
    setOrb('idle');
    if (sess.typed) {
      setState('typing');
      if (!sess.typedStart) sess.typedStart = Date.now();
    } else {
      setState(sess.finalText ? 'paused' : 'ready');
    }
  }

  async function readAloud({ auto = false } = {}) {
    const q = sess.questions[sess.i];
    const token = ++sess.token;
    if (sess.listening) await stopListening();
    setState('asking');
    setOrb('speaking');
    const intro = !auto ? ''
      : q.isFollowUp ? 'Good. A follow-up on that. '
      : sess.i === 0 ? "Hi, thanks for joining. Let's get started. "
      : sess.i === sess.questions.length - 1 ? 'Last question. ' : 'Next question. ';
    await speak(intro + (q.spoken || plain(q.prompt)));
    if (!sess || token !== sess.token) return;
    if (!sess.typed && $('#ivAutoMic').checked && SR) { setOrb('idle'); startListening(); }
    else yourTurn();
  }

  function setState(s) {
    sess.state = s;
    let msg = {
      asking: `${icon('volume')} Reading the question…`,
      ready: 'You\'re muted. Unmute when you\'re ready to answer.',
      listening: '<span class="rec"></span> Listening… mute when you\'re done',
      paused: 'Muted. Unmute to keep going, or submit your answer.',
      typing: `${icon('keyboard')} Type your answer, then submit.`,
    }[s];
    if (s === 'ready' && sess.results[sess.i]) msg = 'You\'ve answered this one. Unmute to answer again, or pick another question.';
    if (el.status.dataset.s !== s + sess.i) {
      el.status.dataset.s = s + sess.i;
      el.status.innerHTML = `<span class="sweep">${msg}</span>`;
    }
    el.mic.classList.toggle('is-recording', s === 'listening');
    el.mic.disabled = s === 'evaluating' || s === 'reviewed' || !SR;
    el.micLabel.textContent = s === 'listening' ? 'Mute' : 'Unmute';
    el.mic.title = s === 'listening' ? 'Mute when you\'re done' : 'Unmute and answer';
    el.typed.disabled = s === 'evaluating' || s === 'reviewed';
    el.submit.disabled = !(['listening', 'paused', 'typing', 'ready'].includes(s) && answerText().length > 0);
    if (s === 'evaluating') setOrb('thinking');
  }

  function renderProgress() {
    el.progress.textContent = `Question ${sess.i + 1} of ${sess.questions.length}`;
    renderQList();
  }

  // Question list (after SmoothUI's ai-task-list): a box per question that draws a
  // check once it's answered, with the start of your answer and its score.
  function renderQList() {
    if (!sess) return;
    const n = sess.questions.length;
    const done = sess.results.filter(Boolean).length;
    el.qcount.textContent = `${done}/${n}`;
    const aria = { done: 'Answered', skipped: 'Skipped', now: 'Current question', pending: 'Not asked yet' };
    el.qlist.innerHTML = sess.questions.map((q, i) => {
      const r = sess.results[i];
      const status = r ? 'done' : i === sess.i ? 'now' : sess.seen.has(i) ? 'skipped' : 'pending';
      const text = r ? r.text.replace(/\s+/g, ' ') : '';
      const snippet = text.length > 110 ? `${text.slice(0, 110)}…` : text;
      return `<li class="qlist__item is-${status}${r && i === sess.i ? ' is-now' : ''}" data-i="${i}" role="button" tabindex="0" aria-current="${i === sess.i}" title="${i === sess.i ? 'Current question' : 'Go to this question'}">
        <div class="qlist__top">
          <span class="qlist__n">${String(i + 1).padStart(2, '0')}</span>
          ${q.isFollowUp ? '<span class="qlist__fu">Follow-up</span>' : ''}
          ${r?.res ? `<span class="score-badge ${scoreClass(r.res.overall)}">${r.res.overall.toFixed(1)}</span>` : ''}
          <span class="qlist__box" role="img" aria-label="${aria[status]}">
            <svg viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3.5"/>${status === 'done' ? '<path class="qlist__draw" d="M3.5 7.5 6 10l4.5-5.5" pathLength="1"/>' : ''}</svg>
          </span>
        </div>
        <p class="qlist__q">${esc(plain(q.prompt))}</p>
        ${r ? `<p class="qlist__a">${esc(snippet)}</p>` : ''}
        ${status === 'skipped' ? '<p class="qlist__a">Skipped</p>' : ''}
      </li>`;
    }).join('');
  }

  function renderQuestion(q) {
    const show = $('#ivShowText').checked;
    const label = '';
    el.qnum.textContent = q.isFollowUp ? 'Follow-up' : `Question ${sess.i + 1}`;
    el.qmeta.textContent = [q.isFollowUp ? 'Follow-up' : '', topicName(q.topic), q.firm, q.round].filter(Boolean).map((x) => ` · ${x}`).join('');
    el.question.classList.toggle('is-hidden-text', !show);
    el.question.innerHTML = show
      ? `${label}${q.prompt}`
      : `The question is being read to you. <button class="call__reveal" id="ivReveal">Show it on screen</button>`;
    renderMath(el.question);
    $('#ivReveal')?.addEventListener('click', () => {
      el.question.classList.remove('is-hidden-text');
      el.question.innerHTML = `${label}${q.prompt}`;
      renderMath(el.question);
    });
  }

  // ---------- behavioural: STAR board ----------
  const STAR_PARTS = [
    { k: 'situation', l: 'S', name: 'Situation', hint: 'Set the scene: where, when, who.', sec: 15 },
    { k: 'task', l: 'T', name: 'Task', hint: 'Your responsibility, or the goal.', sec: 10 },
    { k: 'action', l: 'A', name: 'Action', hint: 'What you did, step by step. Say "I", not "we".', sec: 45 },
    { k: 'result', l: 'R', name: 'Result', hint: 'The outcome, with a number if you can, and what you learned.', sec: 20 },
  ];
  function renderStar(q) {
    const on = q.topic === 'behavioral';
    el.star.hidden = !on;
    if (!on) { el.star.innerHTML = ''; return; }
    el.star.innerHTML = `
      <div class="star__head"><span>Answer with STAR</span><span>about 90 seconds</span></div>
      <ol class="star__grid">${STAR_PARTS.map((p) => `
        <li class="star__part" data-k="${p.k}">
          <div class="star__top"><b>${p.l}</b><span>${p.name}</span><em>~${p.sec}s</em></div>
          <p>${esc(p.hint)}</p>
        </li>`).join('')}</ol>`;
  }
  function updateStar() {
    if (!sess || el.star.hidden) return;
    const hit = FE.starLive(answerText());
    $$('.star__part', el.star).forEach((li) => li.classList.toggle('is-hit', hit[li.dataset.k]));
  }

  // ---------- typed answers: live LaTeX preview ----------
  function renderPreview() {
    const text = sess && sess.typed ? el.typed.value : '';
    const hasMath = /\$|\\\(|\\\[/.test(text);
    el.preview.hidden = !hasMath;
    if (!hasMath) return;
    el.preview.innerHTML = `<span class="iv-preview__label">Preview</span><div>${esc(text).replace(/\n/g, '<br>')}</div>`;
    renderMath(el.preview);
  }

  function renderTranscript() {
    if (!sess) return;
    const fillerRe = new RegExp(`\\b(${FE.FILLERS.map((f) => f.replace(/ /g, '\\s+')).join('|')})\\b`, 'gi');
    const final = esc(sess.finalText).replace(fillerRe, '<mark>$1</mark>');
    const interim = sess.interim ? `<span class="interim">${esc(sess.interim)}</span>` : '';
    el.transcript.innerHTML = final || interim ? final + interim : '';
    el.transcript.hidden = sess.typed || !(final || interim);
    el.transcript.scrollTop = el.transcript.scrollHeight;
    updateStar();
    if (['listening', 'paused', 'ready', 'typing'].includes(sess.state)) el.submit.disabled = answerText().length === 0;
  }

  function setTyping(on) {
    sess.typed = on;
    el.typed.hidden = !on;
    el.transcript.hidden = on || !answerText();
    renderPreview();
  }

  async function switchToTyping() {
    if (sess.listening) await stopListening();
    const carry = sess.finalText.trim();
    setTyping(true);
    if (carry && !el.typed.value) el.typed.value = carry + ' ';
    if (!sess.typedStart) sess.typedStart = Date.now() - sess.speakMs;
    if (!['asking', 'evaluating', 'reviewed'].includes(sess.state)) setState('typing');
    el.typed.focus();
  }

  // ---------- submit ----------
  // Answers are graded in the background, so the interview moves straight on to the
  // next question. All feedback waits for the end of the session.
  async function submit() {
    if (sess.listening) await stopListening();
    const text = answerText();
    if (!text) return;
    const q = sess.questions[sess.i];
    const durationSec = answerSeconds();
    sess.token++;
    stopSpeaking();
    const entry = { q, text, durationSec, res: null };
    sess.results[sess.i] = entry;
    const mine = sess;
    sess.pending.push(FE.evaluate({ question: q, transcript: text, durationSec, typed: sess.typed, track: cfg.topic })
      .then((res) => { entry.res = res; if (sess === mine) renderQList(); }));
    next();
  }

  // AI-written HTML: keep simple formatting tags, drop everything else (attributes included).
  function cleanHTML(html) {
    if (!html) return '';
    const OK = new Set(['P', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'B', 'I', 'BR', 'CODE']);
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
    const walk = (node) => [...node.childNodes].map((n) => {
      if (n.nodeType === 3) return esc(n.textContent);
      if (n.nodeType !== 1) return '';
      const inner = walk(n);
      return OK.has(n.tagName) ? `<${n.tagName.toLowerCase()}>${inner}</${n.tagName.toLowerCase()}>` : inner;
    }).join('');
    return walk(doc.body.firstChild);
  }

  // Full feedback for one answer, shown in the end-of-session report.
  function resultHTML(q, r, typed) {
    const model = q.solution || cleanHTML(r.modelAnswer);
    const fmtScore = (v) => (v == null ? 'n/a' : v.toFixed(1));
    const labels = { content: 'Content', structure: 'Structure', delivery: 'Delivery', concision: 'Concision' };
    return `
      <div class="fb__body">
        <p class="muted small">${r.metrics.words} words · ${fmt(r.metrics.seconds)}${r.metrics.wpm && !typed ? ` · ${r.metrics.wpm} wpm` : ''} · ${r.source === 'ai' ? 'graded by OpenAI' : 'scored on your device'}</p>
        <div class="sum-q__answer"><div class="fb__label"><span>Your answer</span></div><p>${esc(r.text || '')}</p></div>
        <div class="rubric">${Object.entries(r.scores).map(([k, v]) => `
          <div class="rubric__row"><span>${labels[k]}${v == null ? ` <span class="muted small">(${q.isFollowUp ? 'not scored for follow-ups' : 'no key points for this question'})</span>` : ''}</span><b>${fmtScore(v)}</b><div class="rubric__bar"><span style="width:${(v || 0) * 10}%"></span></div></div>`).join('')}</div>
        ${r.star ? `<div><div class="fb__label"><span>STAR breakdown</span></div>
          <ul class="star-fb">${STAR_PARTS.map((p) => { const x = r.star[p.k]; return `<li><b class="star-fb__l ${scoreClass(x.score)}">${p.l}</b><div><span>${p.name} <em>${x.score.toFixed(1)}</em></span><p>${esc(x.note)}</p></div></li>`; }).join('')}</ul></div>` : ''}
        ${r.keyPoints?.length ? `<div><div class="fb__label"><span>Key points</span><span>${r.keyPoints.filter((k) => k.hit).length}/${r.keyPoints.length}</span></div>
          <ul class="kp-list">${r.keyPoints.map((k) => `<li class="${k.hit ? 'hit' : 'miss'}"><span class="kp-ic">${icon(k.hit ? 'check' : 'x')}</span>${esc(k.label)}</li>`).join('')}</ul></div>` : ''}
        ${r.strengths?.length ? `<div><div class="fb__label"><span>What went well</span></div><ul class="fb-notes fb-notes--good">${r.strengths.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
        ${r.improvements?.length ? `<div><div class="fb__label"><span>To improve</span></div><ul class="fb-notes fb-notes--imp">${r.improvements.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
        ${model ? `<div><div class="fb__label"><span>Model answer</span></div><div class="model-answer">${model}</div></div>` : ''}
        ${r.aiError ? `<p class="muted small">OpenAI couldn't grade this one (${esc(r.aiError)}), so it was scored on your device instead.</p>` : ''}
      </div>`;
  }

  // Moves on to the next question you haven't answered; finishes when none are left after this one.
  function next() {
    stopSpeaking();
    let j = sess.i + 1;
    while (j < sess.questions.length && sess.results[j]) j++;
    if (j >= sess.questions.length) return finish();
    sess.i = j;
    ask();
  }

  // Jump to any question from the list. Answering one again replaces the earlier answer.
  function goTo(i) {
    if (!sess || sess.finishing || i === sess.i || i < 0 || i >= sess.questions.length) return;
    sess.i = i;
    ask();
  }
  el.qlist.addEventListener('click', (e) => { const li = e.target.closest('.qlist__item'); if (li) goTo(+li.dataset.i); });
  el.qlist.addEventListener('keydown', (e) => {
    const li = e.target.closest('.qlist__item');
    if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goTo(+li.dataset.i); }
  });

  function skip() {
    stopSpeaking();
    if (sess.i >= sess.questions.length - 1) return finish();
    sess.i++;
    ask();
  }

  async function teardown() {
    if (!sess) return;
    sess.token++;
    stopSpeaking();
    if (sess.listening) await stopListening();
    clearInterval(sess.tick);
    stopMeter();
    stopOrb();
  }

  async function finish() {
    if (!sess || sess.finishing) return;
    sess.finishing = true;
    await teardown();
    el.session.hidden = true;
    document.body.classList.remove('in-call');
    if (!sess.results.some(Boolean)) { sess = null; el.setup.hidden = false; renderSetup(); return; }

    // Wait for any answers still being graded.
    el.summary.hidden = false;
    el.summary.innerHTML = `<div class="card sum-wait"><div class="spinner"></div><p class="sweep-shimmer">Scoring your answers…</p></div>`;
    window.scrollTo({ top: el.summary.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    await Promise.all(sess.pending);

    const done = sess.results.filter((r) => r && r.res);
    const avg = (k) => {
      const xs = done.map((r) => r.res.scores[k]).filter((v) => v != null);
      return xs.length ? (xs.reduce((a, v) => a + v, 0) / xs.length).toFixed(1) : '—';
    };
    const overall = done.reduce((a, r) => a + r.res.overall, 0) / done.length;
    S.push('sessions', { date: Date.now(), track: queued ? null : cfg.topic, n: done.length, score: +overall.toFixed(1) });
    const label = sess.label;
    const typed = sess.typed;
    const ids = sess.questions.map((q) => q.id);
    const answered = sess.questions.map((q, i) => ({ q, r: sess.results[i] }));
    queued = null;

    el.summary.innerHTML = `<div class="card">
      <div class="sum-head">
        ${ring(overall * 10, overall.toFixed(1))}
        <div><p class="eyebrow" style="margin-bottom:6px">Interview complete · ${esc(label)}</p><h2>${verdict(overall)}</h2>
        <p>${done.length} answered of ${sess.questions.length} · ${fmt((Date.now() - sess.startedAt) / 1000)} total</p></div>
        <div class="btns">
          <button class="btn btn--ghost" id="sumRetry">${icon('repeat')} Same questions</button>
          <button class="btn btn--primary" id="sumNew">${icon('mic')} New interview</button>
        </div>
      </div>
      <section class="ai-sum" id="sumAI">
        <h3>${icon('sparkles')} AI summary of your interview</h3>
        <p class="ai-sum__text is-loading"><span class="sweep-shimmer">Writing your summary…</span></p>
      </section>
      <div class="sum-rubric">${[['content', 'Content'], ['structure', 'Structure'], ['delivery', 'Delivery'], ['concision', 'Concision']].map(([k, l]) =>
        `<div class="metric"><b>${avg(k)}</b><span>${l}</span></div>`).join('')}</div>
      <h3 class="sum-sub">Feedback on each answer</h3>
      <div class="sum-qs">${answered.map(({ q, r }, i) => `
        <details class="sum-q" ${i === 0 && r ? 'open' : ''} ${r ? '' : 'data-skipped'}>
          <summary>
            <span class="n">${String(i + 1).padStart(2, '0')}</span>
            <span class="t">${esc(plain(q.prompt))}<small>${r ? esc(r.res.improvements[0] || r.res.strengths[0] || '') : 'Skipped'}</small></span>
            ${r ? `<span class="score-badge ${scoreClass(r.res.overall)}">${r.res.overall.toFixed(1)}</span>` : '<span class="score-badge">—</span>'}
          </summary>
          ${r ? resultHTML(q, { ...r.res, text: r.text }, typed) : ''}
        </details>`).join('')}</div>
    </div>`;
    renderMath(el.summary);
    writeSummary(answered, overall);
    $('#sumNew').addEventListener('click', () => { el.summary.hidden = true; el.setup.hidden = false; sess = null; renderSetup(); });
    $('#sumRetry').addEventListener('click', () => { start(ids.map((id) => qById[id]), label); });
    sess = null;
  }

  async function writeSummary(answered, overall) {
    const box = $('#sumAI .ai-sum__text');
    let text = '';
    if (AI.has()) {
      try { text = await FE.summarize(answered); } catch (e) { console.warn('Summary failed, writing one on-device.', e); }
    }
    if (!text) text = FE.summarizeLocal(answered, overall);
    if (!box.isConnected) return;
    box.classList.remove('is-loading');
    box.innerHTML = `<span class="sweep">${esc(text)}</span>`;
    renderMath(box);
  }

  // ---------- controls ----------
  el.mic.addEventListener('click', async () => {
    if (!sess) return;
    if (sess.listening) { await stopListening(); setState('paused'); }
    else { sess.token++; stopSpeaking(); startListening(); }
  });
  el.typed.addEventListener('input', () => {
    if (!sess) return;
    if (!sess.typedStart) sess.typedStart = Date.now();
    if (sess.state === 'ready' || sess.state === 'paused') setState('typing');
    el.submit.disabled = answerText().length === 0;
    updateStar();
    renderPreview();
  });
  el.typed.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !el.submit.disabled) submit(); });
  el.submit.addEventListener('click', submit);
  $('#ivSkip').addEventListener('click', () => sess && skip());
  $('#ivEnd').addEventListener('click', finish);

  // Leaving the page mid-session wraps it up so audio never keeps running.
  document.addEventListener('mmf:view', (e) => {
    if (e.detail.prev === 'interview' && sess) finish();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && sess?.listening) stopListening().then(() => sess && setState('paused')); });

  M.registerView('interview', { enter: enterView });
  function enterView() {
    if (!sess && !AI.has()) { showGate(true); return; }
    $('#ivKey').hidden = true;
    if (queued && !sess) {
      const qs = queued.map((id) => qById[id]).filter(Boolean);
      if (qs.length) start(qs, qs.length === 1 ? 'Single question' : 'Custom set');
    } else if (!sess) {
      if (el.summary.hidden) el.setup.hidden = false;
      renderSetup();
    }
  }

  window.MMF_INTERVIEW = { queue(ids) { queued = ids; } };
  initSetup();
})();
