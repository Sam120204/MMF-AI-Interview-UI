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
  const { $, $$, esc, icon, ring, renderMath, toast, trackById, qById } = M;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const hasMic = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const cfg = { track: 'qr', format: 'technical', diff: 'any', length: 3, voiceURI: '', rate: 1 };
  let queued = null;
  let sess = null;
  let audio = {};

  const el = {
    setup: $('#ivSetup'), session: $('#ivSession'), summary: $('#ivSummary'),
    status: $('#ivStatus'), question: $('#ivQuestion'), mic: $('#ivMic'), type: $('#ivType'),
    repeat: $('#ivRepeat'), submit: $('#ivSubmit'), transcript: $('#ivTranscript'), typed: $('#ivTyped'),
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
  function renderSetup() {
    $('#ivTracks').innerHTML = D.tracks.map((t) =>
      `<button class="track-opt ${t.id === cfg.track ? 'is-active' : ''}" data-t="${t.id}">${icon(t.icon)}${t.name}</button>`).join('');

    const ok = (b) => `<span class="${b ? 'ok' : 'no'}">${icon(b ? 'check' : 'x')}</span>`;
    $('#ivSupport').innerHTML = `
      <li>${ok(Boolean(synth))} Interviewer voice (text-to-speech)</li>
      <li>${ok(Boolean(SR))} Live transcription</li>
      <li>${ok(hasMic)} Microphone access</li>
      ${SR ? '' : '<li class="support-note">Voice answers need Chrome, Edge or Safari. You can still type your answers here.</li>'}`;

    const hist = [...S.state.sessions].reverse().slice(0, 5);
    $('#ivHistory').innerHTML = hist.length ? hist.map((s) => `
      <li><span>${esc(trackById[s.track]?.name || 'Custom')}<small>${new Date(s.date).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })} · ${s.n} question${s.n === 1 ? '' : 's'}</small></span>
      <span class="score-badge ${scoreClass(s.score)}">${s.score.toFixed(1)}</span></li>`).join('')
      : '<li class="muted small">No sessions yet. Your scores will appear here.</li>';
  }

  function bindSegmented(sel, key, parse = (v) => v) {
    $(sel).addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      cfg[key] = parse(b.dataset.v);
      $$(`${sel} button`).forEach((x) => x.classList.toggle('is-active', x === b));
      renderEstimate();
    });
  }

  function renderEstimate() {
    const qs = pickQuestions();
    const mins = Math.max(1, Math.round(qs.reduce((a, q) => a + FE.targetSeconds(q) + 45, 0) / 60));
    $('#ivEstimate').innerHTML = qs.length
      ? `<b>${qs.length} question${qs.length === 1 ? '' : 's'}</b> · about ${mins} min`
      : 'No questions match these settings yet';
  }

  function loadVoices() {
    if (!synth) return;
    const voices = synth.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
    if (!voices.length) return;
    const preferred = voices.find((v) => /natural|neural|google uk english|daniel|samantha|aria|jenny/i.test(v.name)) || voices[0];
    if (!cfg.voiceURI) cfg.voiceURI = preferred.voiceURI;
    $('#ivVoice').innerHTML = voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === cfg.voiceURI ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  }

  function initSetup() {
    renderSetup();
    $('#ivTracks').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      cfg.track = b.dataset.t;
      $$('#ivTracks .track-opt').forEach((x) => x.classList.toggle('is-active', x === b));
      renderEstimate();
    });
    renderEstimate();
    bindSegmented('#ivFormat', 'format');
    bindSegmented('#ivDiff', 'diff');
    bindSegmented('#ivLength', 'length', Number);
    $('#ivVoice').addEventListener('change', (e) => { cfg.voiceURI = e.target.value; });
    $('#ivRate').addEventListener('input', (e) => { cfg.rate = +e.target.value; $('#ivRateOut').textContent = `${cfg.rate.toFixed(2).replace(/0$/, '')}×`; });
    if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
    $('#ivStart').addEventListener('click', () => {
      const qs = pickQuestions();
      if (!qs.length) return toast('No questions match these settings yet');
      start(qs, trackById[cfg.track].name);
    });
  }

  function pickQuestions() {
    const isBeh = (q) => q.topic === 'behavioral';
    const diffOk = (q) => cfg.diff === 'any' || q.difficulty === cfg.diff;
    const tech = shuffle(D.questions.filter((q) => !isBeh(q) && q.tracks.includes(cfg.track) && diffOk(q)));
    const techLoose = shuffle(D.questions.filter((q) => !isBeh(q) && q.tracks.includes(cfg.track) && !tech.includes(q)));
    const beh = shuffle(D.questions.filter((q) => isBeh(q) && q.tracks.includes(cfg.track)));
    const behLoose = shuffle(D.questions.filter((q) => isBeh(q) && !beh.includes(q)));
    const T = [...tech, ...techLoose];
    const B = [...beh, ...behLoose];
    let pool;
    if (cfg.format === 'technical') pool = T;
    else if (cfg.format === 'behavioral') pool = B;
    else {
      pool = [];
      while ((T.length || B.length) && pool.length < cfg.length) {
        if (B.length && pool.length % 3 === 0) pool.push(B.shift());
        else if (T.length) pool.push(T.shift());
        else pool.push(B.shift());
      }
    }
    return pool.slice(0, cfg.length);
  }

  // =====================================================
  // ORB
  // =====================================================
  const orb = { canvas: $('#ivOrb'), level: 0, mode: 'idle', raf: null, colors: null };
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    orb.colors = { a: cs.getPropertyValue('--accent').trim() || '#2B54E0', b: cs.getPropertyValue('--teal').trim() || '#0E9C8A' };
  }
  document.addEventListener('mmf:theme', readColors);

  function micLevel() {
    if (!audio.an) return 0.12 + Math.random() * 0.1;
    audio.an.getByteTimeDomainData(audio.buf);
    let s = 0;
    for (let i = 0; i < audio.buf.length; i++) { const x = (audio.buf[i] - 128) / 128; s += x * x; }
    return Math.min(1, Math.sqrt(s / audio.buf.length) * 5);
  }

  function drawOrb(ts) {
    const c = orb.canvas;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(w * dpr); }
    const t = ts / 1000;
    let target;
    if (orb.mode === 'speaking') target = 0.3 + 0.45 * Math.abs(Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1));
    else if (orb.mode === 'listening') target = micLevel();
    else if (orb.mode === 'thinking') target = 0.18 + 0.12 * Math.sin(t * 4);
    else target = 0.05 + 0.04 * Math.sin(t * 1.4);
    orb.level += (target - orb.level) * 0.14;
    const L = orb.level;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, w);
    const cx = w / 2;
    const cy = w / 2;
    const R = w * 0.27;
    const { a, b } = orb.colors;

    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * (1.14 + k * 0.16 + L * 0.35 * (k + 1) / 3), 0, Math.PI * 2);
      ctx.strokeStyle = a;
      ctx.globalAlpha = 0.16 - k * 0.045;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.beginPath();
    const N = 140;
    for (let i = 0; i <= N; i++) {
      const ang = (i / N) * Math.PI * 2;
      const n = Math.sin(ang * 3 + t * 1.4) * 0.5 + Math.sin(ang * 5 - t * 1.9) * 0.3 + Math.sin(ang * 2 + t * 0.7) * 0.2;
      const r = R * (1 + n * (0.035 + L * 0.2) + L * 0.08);
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R * 1.25);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.3, a);
    g.addColorStop(1, b);
    ctx.fillStyle = g;
    ctx.shadowColor = a;
    ctx.shadowBlur = 30 + L * 40;
    ctx.fill();
    ctx.shadowBlur = 0;

    orb.raf = requestAnimationFrame(drawOrb);
  }
  const startOrb = () => { readColors(); if (!orb.raf) orb.raf = requestAnimationFrame(drawOrb); };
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

  function speak(text) {
    return new Promise((resolve) => {
      if (!synth) return setTimeout(resolve, 400);
      synth.cancel();
      const voice = synth.getVoices().find((v) => v.voiceURI === cfg.voiceURI);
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
      updateLive();
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
        sess.listening = false;
        toast('Microphone unavailable. Switched to typing.');
        switchToTyping();
      }
    };
    rec.onend = () => { if (sess && sess.listening) { try { rec.start(); } catch (err) { /* already started */ } } };
    sess.rec = rec;
    try { rec.start(); } catch (err) { /* ignore */ }
    startMeter();
    orb.mode = 'listening';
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
      orb.mode = 'idle';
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
      questions, label, i: 0, results: [], startedAt: Date.now(), token: 0,
      finalText: '', interim: '', typed: !SR, listening: false, speakMs: 0, listenStart: 0, typedStart: 0, rec: null,
    };
    el.setup.hidden = true;
    el.summary.hidden = true;
    el.session.hidden = false;
    el.trackTag.textContent = label;
    clearInterval(sess.tick);
    sess.tick = setInterval(() => {
      if (!sess) return;
      el.timer.textContent = fmt((Date.now() - sess.startedAt) / 1000);
      if (sess.state === 'listening' || (sess.typed && sess.state !== 'reviewed' && sess.state !== 'evaluating')) updateLive();
    }, 500);
    startOrb();
    window.scrollTo({ top: el.session.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    ask();
  }

  async function ask({ repeat = false } = {}) {
    const q = sess.questions[sess.i];
    const token = ++sess.token;
    if (sess.listening) await stopListening();
    if (!repeat) {
      sess.finalText = ''; sess.interim = ''; sess.speakMs = 0; sess.typedStart = 0;
      el.typed.value = '';
      renderProgress();
      renderQuestion(q);
      renderLivePanel(q);
      renderTranscript();
      setTyping(sess.typed);
    }
    setState('asking');
    orb.mode = 'speaking';
    const intro = repeat ? 'Sure. '
      : q.isFollowUp ? 'Good. A follow-up on that. '
      : sess.i === 0 ? "Hi, thanks for joining. Let's get started. "
      : sess.i === sess.questions.length - 1 ? 'Last question. ' : 'Next question. ';
    await speak(intro + (q.spoken || plain(q.prompt)));
    if (!sess || token !== sess.token) return;
    orb.mode = 'idle';
    if (sess.typed) {
      setState('typing');
      if (!sess.typedStart) sess.typedStart = Date.now();
      el.typed.focus();
    } else if ($('#ivAutoMic').checked && SR) {
      startListening();
    } else {
      setState('ready');
    }
  }

  function setState(s) {
    sess.state = s;
    const msg = {
      asking: `${icon('volume')} Interviewer is speaking…`,
      ready: 'Your turn. Tap the mic to answer.',
      listening: '<span class="rec"></span> Listening… tap to pause',
      paused: 'Paused. Tap the mic to continue, or submit.',
      typing: `${icon('keyboard')} Type your answer, then submit.`,
      evaluating: 'Evaluating your answer…',
      reviewed: `${icon('check')} Review your feedback`,
    }[s];
    el.status.innerHTML = msg;
    el.mic.classList.toggle('is-recording', s === 'listening');
    el.mic.disabled = s === 'evaluating' || s === 'reviewed' || !SR;
    el.repeat.disabled = s === 'evaluating' || s === 'reviewed';
    el.type.disabled = s === 'evaluating' || s === 'reviewed';
    el.typed.disabled = s === 'evaluating' || s === 'reviewed';
    el.submit.disabled = !(['listening', 'paused', 'typing', 'ready'].includes(s) && answerText().length > 0);
    if (s === 'evaluating') orb.mode = 'thinking';
    const lv = $('#lvState');
    if (lv) lv.textContent = { asking: 'Listen to the question', listening: 'Tracking live', paused: 'Paused', typing: 'Tracking live', ready: 'Waiting for your answer' }[s] || '';
  }

  function renderProgress() {
    el.progress.innerHTML = sess.questions.map((_, i) => `<i class="${i < sess.i ? 'done' : i === sess.i ? 'now' : ''}"></i>`).join('') +
      `<span class="muted small" style="margin-left:6px">${sess.i + 1} / ${sess.questions.length}</span>`;
  }

  function renderQuestion(q) {
    const show = $('#ivShowText').checked;
    const label = q.isFollowUp
      ? `<small><span class="fu-tag">Follow-up</span> · ${esc(M.topicById[q.topic].name)}</small>`
      : `<small>${esc(M.topicById[q.topic].name)} · ${M.DIFF[q.difficulty]}</small>`;
    el.question.classList.toggle('is-hidden-text', !show);
    el.question.innerHTML = show
      ? `${label}${q.prompt}`
      : `Question text hidden. Listen carefully, or tap Repeat. <button class="btn btn--subtle btn--sm" style="margin-left:8px" id="ivReveal">Show text</button>`;
    renderMath(el.question);
    $('#ivReveal')?.addEventListener('click', () => {
      el.question.classList.remove('is-hidden-text');
      el.question.innerHTML = `${label}${q.prompt}`;
      renderMath(el.question);
    });
  }

  function addFollowUp() {
    const q = sess.questions[sess.i];
    const prompt = q.followUps[Math.floor(Math.random() * q.followUps.length)];
    sess.questions.splice(sess.i + 1, 0, {
      id: `${q.id}~fu`, parentId: q.id, isFollowUp: true,
      title: `Follow-up: ${q.title}`, prompt, spoken: plain(prompt),
      topic: q.topic, difficulty: q.difficulty, solution: q.solution, keyPoints: [],
    });
    sess.results.splice(sess.i + 1, 0, undefined);
    next();
  }

  function renderTranscript() {
    if (!sess) return;
    const fillerRe = new RegExp(`\\b(${FE.FILLERS.map((f) => f.replace(/ /g, '\\s+')).join('|')})\\b`, 'gi');
    const final = esc(sess.finalText).replace(fillerRe, '<mark>$1</mark>');
    const interim = sess.interim ? `<span class="interim">${esc(sess.interim)}</span>` : '';
    el.transcript.innerHTML = final || interim ? final + interim : '<span class="muted">Your words will appear here as you speak…</span>';
    el.transcript.scrollTop = el.transcript.scrollHeight;
    if (['listening', 'paused', 'ready', 'typing'].includes(sess.state)) el.submit.disabled = answerText().length === 0;
  }

  function setTyping(on) {
    sess.typed = on;
    el.typed.hidden = !on;
    el.transcript.hidden = on;
    el.type.classList.toggle('is-on', on);
    $('span', el.type).textContent = on && SR ? 'Voice' : 'Type';
    const pace = $('#lvPaceWrap');
    if (pace) pace.hidden = on;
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

  // ---------- live panel ----------
  function renderLivePanel(q) {
    const target = FE.targetSeconds(q);
    el.feedback.innerHTML = `
      <div class="fb__head"><h4>${icon('sparkles')} Live feedback</h4><span class="muted small" id="lvState"></span></div>
      <div class="fb__body">
        <div class="metric-grid">
          <div class="metric" id="lvTimeBox"><b id="lvTime">0:00</b><span>${sess.typed ? 'Time' : 'Talk time'}</span></div>
          <div class="metric"><b id="lvWords">0</b><span>Words</span></div>
        </div>
        <div ${sess.typed ? 'hidden' : ''} id="lvPaceWrap">
          <div class="fb__label"><span>Pace</span><span id="lvWpm">— wpm</span></div>
          <div class="gauge"><div class="gauge__needle" id="lvNeedle" style="left:0%"></div></div>
          <div class="gauge__scale"><span style="left:0">60</span><span style="left:37.5%">120</span><span style="left:68.75%">170</span><span style="left:100%">220</span></div>
        </div>
        <div>
          <div class="fb__label"><span>Filler words</span><span id="lvFillerN">0</span></div>
          <div class="filler-chips" id="lvFillers"><span class="none">None so far</span></div>
        </div>
        <div>
          <div class="fb__label"><span>Length</span><span>target ≈ ${fmt(target)}</span></div>
          <div class="talk-bar"><span id="lvTalk" style="width:0%"></span><i style="left:50%"></i></div>
        </div>
        <div>
          <div class="fb__label"><span>You'll be graded on</span></div>
          <ul class="rubric-hint">
            <li>${icon('target')}<div><b>Content</b>Hitting the key points a strong answer covers</div></li>
            <li>${icon('layers')}<div><b>Structure</b>Stating your approach, then working through the steps</div></li>
            <li>${icon('volume')}<div><b>Delivery</b>Pace, filler words and confidence</div></li>
            <li>${icon('clock')}<div><b>Concision</b>Complete without rambling</div></li>
          </ul>
        </div>
      </div>
      <div class="fb__foot"><button class="btn btn--subtle btn--sm" id="ivSkip">${icon('skip')} Skip question</button></div>`;
    $('#ivSkip').addEventListener('click', skip);
  }

  function updateLive() {
    if (!sess || !$('#lvTime')) return;
    const q = sess.questions[sess.i];
    const sec = answerSeconds();
    const m = FE.liveMetrics(answerText(), sec);
    const target = FE.targetSeconds(q);
    $('#lvTime').textContent = fmt(sec);
    $('#lvWords').textContent = m.words;
    const box = $('#lvTimeBox');
    box.classList.toggle('warn', sec > target * 1.3);
    if (!sess.typed) {
      $('#lvWpm').textContent = m.wpm ? `${m.wpm} wpm` : '— wpm';
      $('#lvNeedle').style.left = `${Math.max(0, Math.min(100, ((m.wpm - 60) / 160) * 100))}%`;
    }
    $('#lvFillerN').textContent = m.fillerTotal;
    const entries = Object.entries(m.fillers).sort((a, b) => b[1] - a[1]);
    $('#lvFillers').innerHTML = entries.length ? entries.map(([w, n]) => `<span>"${esc(w)}" <b>${n}</b></span>`).join('') : '<span class="none">None so far</span>';
    const bar = $('#lvTalk');
    bar.style.width = `${Math.min(100, (sec / (target * 2)) * 100)}%`;
    bar.style.background = sec > target * 1.3 ? 'var(--warn)' : '';
  }

  // ---------- submit / results ----------
  async function submit() {
    if (sess.listening) await stopListening();
    const q = sess.questions[sess.i];
    const text = answerText();
    const durationSec = answerSeconds();
    const token = ++sess.token;
    synth?.cancel();
    setState('evaluating');
    el.feedback.innerHTML = `<div class="fb-loading"><div class="spinner"></div>Scoring your answer…</div>`;
    const res = await FE.evaluate({ question: q, transcript: text, durationSec, typed: sess.typed, track: cfg.track });
    if (!sess || token !== sess.token) return;
    sess.results[sess.i] = { q, res, text, durationSec };
    renderResult(q, res);
    setState('reviewed');
    orb.mode = 'speaking';
    speak(`Thanks. ${verdict(res.overall)}. I'd score that ${res.overall} out of 10.`).then(() => { if (sess && sess.state === 'reviewed') orb.mode = 'idle'; });
  }

  function renderResult(q, r) {
    const last = sess.i === sess.questions.length - 1;
    const canFollowUp = !q.isFollowUp && q.followUps?.length && sess.questions[sess.i + 1]?.parentId !== q.id;
    const fmtScore = (v) => (v == null ? 'n/a' : v.toFixed(1));
    const labels = { content: 'Content', structure: 'Structure', delivery: 'Delivery', concision: 'Concision' };
    el.feedback.innerHTML = `
      <div class="fb__head"><h4>${icon('sparkles')} Feedback</h4><span class="muted small">${r.source === 'ai' ? 'AI graded' : 'Heuristic grader'}</span></div>
      <div class="fb__body">
        <div class="fb-score">${ring(r.overall * 10, `${r.overall.toFixed(1)}`)}<div><h5>${verdict(r.overall)}</h5><p>${r.metrics.words} words · ${fmt(r.metrics.seconds)}${r.metrics.wpm && !sess.typed ? ` · ${r.metrics.wpm} wpm` : ''}</p></div></div>
        <div class="rubric">${Object.entries(r.scores).map(([k, v]) => `
          <div class="rubric__row"><span>${labels[k]}${v == null ? ' <span class="muted small">(not scored for follow-ups)</span>' : ''}</span><b>${fmtScore(v)}</b><div class="rubric__bar"><span data-w="${(v || 0) * 10}"></span></div></div>`).join('')}</div>
        ${r.keyPoints?.length ? `<div><div class="fb__label"><span>Key points</span><span>${r.keyPoints.filter((k) => k.hit).length}/${r.keyPoints.length}</span></div>
          <ul class="kp-list">${r.keyPoints.map((k) => `<li class="${k.hit ? 'hit' : 'miss'}"><span class="kp-ic">${icon(k.hit ? 'check' : 'x')}</span>${esc(k.label)}</li>`).join('')}</ul></div>` : ''}
        ${r.strengths?.length ? `<div><div class="fb__label"><span>What went well</span></div><ul class="fb-notes fb-notes--good">${r.strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
        ${r.improvements?.length ? `<div><div class="fb__label"><span>To improve</span></div><ul class="fb-notes fb-notes--imp">${r.improvements.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
        <div class="reveal is-locked" id="ivModel">
          <button class="reveal__head">${icon('eye')} Model answer <span class="reveal__hint">Click to reveal</span></button>
          <div class="reveal__body model-answer">${q.solution}</div>
        </div>
        ${r.source !== 'ai' ? '<p class="muted small">Scored on your device by matching key points and measuring your delivery. Connect an LLM endpoint in <code>config.js</code> for more detailed, AI-written feedback.</p>' : ''}
      </div>
      <div class="fb__foot" style="flex-wrap:wrap">
        ${canFollowUp ? `<button class="btn btn--subtle btn--sm" id="ivFollow" style="flex-basis:100%">${icon('message')} Take a follow-up question</button>` : ''}
        <button class="btn btn--ghost btn--sm" id="ivRetry">${icon('repeat')} Retry</button>
        <button class="btn btn--primary btn--sm" id="ivNext">${last ? 'Finish session' : 'Next question'} ${icon('arrow-right')}</button>
      </div>`;
    renderMath(el.feedback);
    requestAnimationFrame(() => $$('.rubric__bar span', el.feedback).forEach((s) => { s.style.width = `${s.dataset.w}%`; }));
    $('#ivModel .reveal__head').addEventListener('click', (e) => {
      const box = e.currentTarget.parentElement;
      const locked = box.classList.toggle('is-locked');
      $('.reveal__hint', box).textContent = locked ? 'Click to reveal' : 'Click to hide';
    });
    $('#ivRetry').addEventListener('click', () => { sess.results[sess.i] = undefined; ask(); });
    $('#ivNext').addEventListener('click', next);
    $('#ivFollow')?.addEventListener('click', addFollowUp);
  }

  function next() {
    synth?.cancel();
    if (sess.i >= sess.questions.length - 1) return finish();
    sess.i++;
    ask();
  }

  function skip() {
    synth?.cancel();
    sess.results[sess.i] = undefined;
    if (sess.i >= sess.questions.length - 1) return finish();
    sess.i++;
    ask();
  }

  async function teardown() {
    if (!sess) return;
    sess.token++;
    synth?.cancel();
    if (sess.listening) await stopListening();
    clearInterval(sess.tick);
    stopMeter();
    stopOrb();
  }

  async function finish() {
    await teardown();
    const done = sess.results.filter(Boolean);
    el.session.hidden = true;
    if (!done.length) { sess = null; el.setup.hidden = false; renderSetup(); return; }

    const avg = (k) => {
      const xs = done.map((r) => r.res.scores[k]).filter((v) => v != null);
      return xs.length ? (xs.reduce((a, v) => a + v, 0) / xs.length).toFixed(1) : '—';
    };
    const overall = done.reduce((a, r) => a + r.res.overall, 0) / done.length;
    S.push('sessions', { date: Date.now(), track: queued ? null : cfg.track, n: done.length, score: +overall.toFixed(1) });
    const label = sess.label;
    const ids = sess.questions.map((q) => q.id);
    queued = null;

    el.summary.hidden = false;
    el.summary.innerHTML = `<div class="card">
      <div class="sum-head">
        ${ring(overall * 10, overall.toFixed(1))}
        <div><p class="eyebrow" style="margin-bottom:6px">Session complete · ${esc(label)}</p><h2>${verdict(overall)}</h2>
        <p>${done.length} answered of ${sess.questions.length} · ${fmt((Date.now() - sess.startedAt) / 1000)} total</p></div>
        <div class="btns">
          <button class="btn btn--ghost" id="sumRetry">${icon('repeat')} Same questions</button>
          <button class="btn btn--primary" id="sumNew">${icon('mic')} New session</button>
        </div>
      </div>
      <div class="sum-rubric">${[['content', 'Content'], ['structure', 'Structure'], ['delivery', 'Delivery'], ['concision', 'Concision']].map(([k, l]) =>
        `<div class="metric"><b>${avg(k)}</b><span>${l}</span></div>`).join('')}</div>
      <ul class="sum-rows">${sess.questions.map((q, i) => {
        const r = sess.results[i];
        const note = r ? (r.res.improvements[0] || r.res.strengths[0] || '') : 'Skipped';
        return `<li><span class="n">${String(i + 1).padStart(2, '0')}</span>
          <span class="t">${esc(q.title)}<small>${esc(note)}</small></span>
          <a class="link-arrow" href="#/questions/${q.parentId || q.id}">Review ${icon('arrow-right')}</a>
          ${r ? `<span class="score-badge ${scoreClass(r.res.overall)}">${r.res.overall.toFixed(1)}</span>` : '<span class="score-badge">—</span>'}</li>`;
      }).join('')}</ul>
    </div>`;
    $('#sumNew').addEventListener('click', () => { el.summary.hidden = true; el.setup.hidden = false; sess = null; renderSetup(); });
    $('#sumRetry').addEventListener('click', () => { start(ids.map((id) => qById[id]), label); });
    sess = null;
  }

  // ---------- controls ----------
  el.mic.addEventListener('click', async () => {
    if (!sess) return;
    if (sess.listening) { await stopListening(); setState('paused'); }
    else { synth?.cancel(); sess.token++; startListening(); }
  });
  el.repeat.addEventListener('click', () => sess && ask({ repeat: true }));
  el.type.addEventListener('click', async () => {
    if (!sess) return;
    if (sess.typed && SR) {
      setTyping(false);
      sess.finalText = el.typed.value.trim() ? el.typed.value.trim() + ' ' : '';
      renderTranscript();
      startListening();
    } else {
      switchToTyping();
    }
  });
  el.typed.addEventListener('input', () => {
    if (!sess) return;
    if (!sess.typedStart) sess.typedStart = Date.now();
    if (sess.state === 'ready' || sess.state === 'paused') setState('typing');
    el.submit.disabled = answerText().length === 0;
    updateLive();
  });
  el.typed.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !el.submit.disabled) submit(); });
  el.submit.addEventListener('click', submit);
  $('#ivEnd').addEventListener('click', finish);

  // Leaving the page mid-session wraps it up so audio never keeps running.
  document.addEventListener('mmf:view', (e) => {
    if (e.detail.prev === 'interview' && sess) finish();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && sess?.listening) stopListening().then(() => sess && setState('paused')); });

  M.registerView('interview', {
    enter() {
      if (queued && !sess) {
        const qs = queued.map((id) => qById[id]).filter(Boolean);
        if (qs.length) start(qs, qs.length === 1 ? 'Single question' : 'Custom set');
      } else if (!sess) {
        renderSetup();
      }
    },
  });

  window.MMF_INTERVIEW = { queue(ids) { queued = ids; } };
  initSetup();
})();
