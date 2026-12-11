/**
 * FeedbackEngine — grades a spoken/typed interview answer.
 *
 * Two layers:
 *   1. liveMetrics(text, seconds): computed on every transcript update while the
 *      candidate is speaking (pace, filler words, talk time). Always on-device.
 *   2. evaluate({...}): the post-answer rubric. If MMF_CONFIG.feedbackEndpoint is set,
 *      the transcript is POSTed there (e.g. a serverless function calling an LLM) and
 *      the response is used. Otherwise a transparent keyword/heuristic grader runs locally.
 *
 * The return shape of evaluate() is the contract an LLM endpoint should match:
 * {
 *   overall: 0–10,
 *   scores: { content, structure, delivery, concision },   // each 0–10; content may be null
 *   keyPoints: [{ label, hit }],
 *   strengths: [string], improvements: [string],
 *   source: 'ai' | 'heuristic'
 * }
 */
window.FeedbackEngine = (() => {
  const FILLERS = ['um', 'uh', 'erm', 'uhm', 'like', 'you know', 'basically', 'sort of', 'kind of', 'i mean', 'literally'];
  const HEDGES = ['i think', 'maybe', 'probably', 'i guess', 'not sure', 'i feel like'];
  const SIGNPOSTS = ['first', 'second', 'then', 'next', 'finally', 'so the', 'therefore', 'because', 'assume', 'let ', 'which means',
    'in other words', 'to summarize', 'to summarise', 'overall', 'the answer', 'step', 'given that', 'condition', 'in summary'];

  const STAR = ['situation', 'task', 'action', 'result'];
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

  function countPhrases(text, list) {
    const out = {};
    for (const p of list) {
      const m = text.match(new RegExp(`\\b${escapeRe(p)}\\b`, 'g'));
      if (m) out[p] = m.length;
    }
    return out;
  }

  function targetSeconds(q) {
    if (q.topic === 'behavioral') return 90;
    return { easy: 75, medium: 120, hard: 180 }[q.difficulty] || 120;
  }

  function liveMetrics(text, seconds) {
    const lower = ` ${text.toLowerCase()} `;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const wpm = seconds > 4 ? Math.round(words / (seconds / 60)) : 0;
    const fillers = countPhrases(lower, FILLERS);
    const fillerTotal = Object.values(fillers).reduce((a, b) => a + b, 0);
    const hedges = Object.values(countPhrases(lower, HEDGES)).reduce((a, b) => a + b, 0);
    return { words, wpm, fillers, fillerTotal, hedges, seconds };
  }

  function heuristic({ question, transcript, durationSec, typed }) {
    const text = ` ${transcript.toLowerCase()} `;
    const m = liveMetrics(transcript, durationSec || 0);
    const kps = question.keyPoints || [];

    if (m.words < 3) {
      return {
        overall: 0, source: 'heuristic',
        scores: { content: kps.length ? 0 : null, structure: 0, delivery: 0, concision: 0 },
        keyPoints: kps.map((k) => ({ label: k.label, hit: false })),
        strengths: [],
        improvements: ['No answer was captured. Check your microphone, or switch to typing.'],
        metrics: m,
      };
    }

    // Content: share of key points mentioned.
    const keyPoints = kps.map((k) => ({ label: k.label, hit: k.kw.some((w) => text.includes(w.toLowerCase())) }));
    const content = kps.length ? keyPoints.filter((k) => k.hit).length / kps.length : 0.5;

    // Structure: distinct signposting phrases suggest a guided answer.
    const signposts = Object.keys(countPhrases(text, SIGNPOSTS)).length;
    let structure = clamp(0.3 + 0.14 * signposts);
    if (m.words < 30) structure *= 0.6;

    // Delivery: pace in a comfortable band + low filler rate.
    const fillerRate = (m.fillerTotal / Math.max(m.words, 1)) * 100;
    const fillerScore = 1 - clamp(fillerRate / 8);
    let delivery;
    if (typed) {
      delivery = clamp(fillerScore - m.hedges * 0.05);
    } else {
      const pace = m.wpm >= 120 && m.wpm <= 170 ? 1 : m.wpm < 120 ? clamp(m.wpm / 120) : clamp(1 - (m.wpm - 170) / 80);
      delivery = clamp(0.5 * pace + 0.5 * fillerScore - m.hedges * 0.03);
    }

    // Concision: length relative to a target for this kind of question.
    const target = targetSeconds(question);
    const ratio = typed ? m.words / (target * 2.3) : durationSec / target;
    const concision = ratio < 0.25 ? 0.35 : ratio < 0.45 ? 0.7 : ratio <= 1.3 ? 1 : clamp(1 - (ratio - 1.3) / 1.5, 0.35);

    // Questions without key points (e.g. interviewer follow-ups) are graded on form only.
    const scores = {
      content: kps.length ? +(content * 10).toFixed(1) : null,
      structure: +(structure * 10).toFixed(1),
      delivery: +(delivery * 10).toFixed(1),
      concision: +(concision * 10).toFixed(1),
    };
    const overall = kps.length
      ? +(10 * (0.5 * content + 0.2 * structure + 0.15 * delivery + 0.15 * concision)).toFixed(1)
      : +(10 * (0.4 * structure + 0.3 * delivery + 0.3 * concision)).toFixed(1);

    const strengths = [];
    const improvements = [];
    const hit = keyPoints.filter((k) => k.hit);
    const missed = keyPoints.filter((k) => !k.hit);

    if (hit.length) strengths.push(`Covered ${hit.length} of ${keyPoints.length} key points, including "${hit[0].label.toLowerCase()}".`);
    if (missed.length) improvements.push(`Work in "${missed[0].label.toLowerCase()}". Interviewers look for it.`);
    if (signposts >= 3) strengths.push('Clear signposting. The interviewer could follow your reasoning step by step.');
    else improvements.push('Structure the answer out loud: state your approach, then work through the steps ("First… then… so…").');
    if (!typed) {
      if (m.wpm > 175) improvements.push(`You spoke at ${m.wpm} wpm. Slow down so the interviewer can follow, especially through the maths.`);
      else if (m.wpm && m.wpm < 105) improvements.push(`At ${m.wpm} wpm the answer felt slow. Practise the setup so it comes out more fluently.`);
      else if (m.wpm) strengths.push(`Comfortable pace at ${m.wpm} wpm.`);
    }
    if (m.fillerTotal === 0) strengths.push('No filler words detected.');
    else if (fillerRate > 4) improvements.push(`${m.fillerTotal} filler words. Try pausing silently instead of saying "um" or "like".`);
    if (m.hedges >= 2) improvements.push('Too much hedging ("I think", "maybe"). State your assumptions confidently, then commit.');
    if (concision < 0.5 && ratio < 0.45) improvements.push('The answer was quite short. Explain why, not just what.');
    if (concision < 0.8 && ratio > 1.3) improvements.push('The answer ran long. Lead with the conclusion, then justify it.');

    let star = null;
    if (question.topic === 'behavioral') {
      const seen = starLive(transcript);
      star = Object.fromEntries(STAR.map((k) => [k, seen[k]
        ? { score: 7, note: 'Covered.' }
        : { score: 2, note: { situation: 'Open with where and when this happened.', task: 'Say what you were responsible for.', action: 'Walk through what you did, step by step.', result: 'Finish with the outcome and what you learned.' }[k] }]));
      const gap = STAR.find((k) => !seen[k]);
      if (gap) improvements.unshift(`Your answer was missing the ${gap[0].toUpperCase()}${gap.slice(1)} part of STAR.`);
    }
    return { overall, scores, keyPoints, star, strengths: strengths.slice(0, 3), improvements: improvements.slice(0, 3), metrics: m, source: 'heuristic' };
  }

  const plainText = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const num = (v) => (v == null || Number.isNaN(+v) ? null : Math.max(0, Math.min(10, +(+v).toFixed(1))));

  // Grades with the visitor's own OpenAI key. Returns the same shape as heuristic().
  async function openai({ question, transcript, durationSec, typed }) {
    const m = liveMetrics(transcript, durationSec || 0);
    const behavioural = question.topic === 'behavioral';
    const system = `You are a senior interviewer at a Canadian bank or pension fund, grading a University of Toronto Master of Mathematical Finance candidate in a mock interview.
Be direct, specific and fair. Quote or paraphrase what the candidate actually said. Never invent things they did not say.
Write any mathematics in LaTeX between $...$ (inline) or $$...$$ (display), e.g. $\\sigma\\sqrt{T}$.
Reply with JSON only, matching exactly:
{
  "scores": { "content": 0-10, "structure": 0-10, "delivery": 0-10, "concision": 0-10 },
  "overall": 0-10,
  "keyPoints": [{ "label": "a point a strong answer covers (max 8 words)", "hit": true|false }],   // 3-5 items
  "strengths": ["..."],        // 1-3 short sentences
  "improvements": ["..."],     // 1-3 short, actionable sentences
  ${behavioural ? `"star": { "situation": {"score":0-10,"note":"..."}, "task": {...}, "action": {...}, "result": {...} },   // how well each STAR part was covered; note is one short sentence
  ` : ''}"modelAnswer": "a concise model answer in simple HTML (<p>, <ul>, <li>, <strong>) with LaTeX for maths; for behavioural questions, an outline of a strong STAR answer"
}`;
    const user = `Question${question.isFollowUp ? ' (a follow-up)' : ''}: ${plainText(question.prompt)}
${question.firm ? `Asked at: ${question.firm}${question.role ? `, ${question.role}` : ''}\n` : ''}${question.solution ? `Reference solution: ${plainText(question.solution)}\n` : ''}${question.keyPoints?.length ? `Points a strong answer covers: ${question.keyPoints.map((k) => k.label).join('; ')}\n` : ''}
The candidate ${typed ? 'typed' : 'spoke'} this answer${typed ? '' : ' (speech-to-text transcript, so ignore transcription errors)'}:
"""${transcript}"""

Delivery metrics: ${m.words} words in ${Math.round(durationSec || 0)} s${!typed && m.wpm ? `, ${m.wpm} words per minute` : ''}, ${m.fillerTotal} filler words, ${m.hedges} hedges.${typed ? ' The answer was typed, so judge delivery on wording and confidence only.' : ''}`;

    const r = await window.MMF_OPENAI.chatJSON(system, user);
    const s = r.scores || {};
    const scores = { content: num(s.content), structure: num(s.structure), delivery: num(s.delivery), concision: num(s.concision) };
    let star = null;
    if (behavioural && r.star) {
      star = Object.fromEntries(STAR.map((k) => [k, { score: num(r.star[k]?.score) ?? 0, note: String(r.star[k]?.note || '') }]));
    }
    return {
      overall: num(r.overall) ?? 0,
      scores,
      keyPoints: Array.isArray(r.keyPoints) ? r.keyPoints.slice(0, 6).map((k) => ({ label: String(k.label || ''), hit: Boolean(k.hit) })) : [],
      strengths: Array.isArray(r.strengths) ? r.strengths.slice(0, 3).map(String) : [],
      improvements: Array.isArray(r.improvements) ? r.improvements.slice(0, 3).map(String) : [],
      star,
      modelAnswer: typeof r.modelAnswer === 'string' ? r.modelAnswer : '',
      metrics: m,
      source: 'ai',
    };
  }

  // Writes a follow-up question that reacts to what the candidate just said.
  async function followUp({ question, transcript }) {
    const r = await window.MMF_OPENAI.chatJSON(
      `You are an interviewer at a Canadian bank interviewing a UofT Master of Mathematical Finance candidate. Ask ONE natural follow-up question that probes the candidate's last answer (a weak spot, an assumption, or an extension). Keep it under 40 words. If it involves maths, write it in LaTeX between $...$. Reply as JSON: {"question": "...", "spoken": "the same question in plain words for text-to-speech, no LaTeX"}`,
      `Original question: ${plainText(question.prompt)}\nCandidate's answer: """${transcript || '(no answer)'}"""`,
    );
    return { prompt: String(r.question || ''), spoken: String(r.spoken || r.question || '') };
  }

  async function evaluate(payload) {
    if (window.MMF_OPENAI?.has() && liveMetrics(payload.transcript, 0).words >= 3) {
      try {
        return await openai(payload);
      } catch (e) {
        console.warn('OpenAI grading failed, falling back to the on-device grader.', e);
        const res = heuristic(payload);
        res.aiError = e.message;
        return res;
      }
    }
    const endpoint = window.MMF_CONFIG && window.MMF_CONFIG.feedbackEndpoint;
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: { id: payload.question.id, prompt: payload.question.prompt, solution: payload.question.solution, keyPoints: payload.question.keyPoints },
            transcript: payload.transcript,
            durationSec: payload.durationSec,
            track: payload.track,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          return { ...data, metrics: liveMetrics(payload.transcript, payload.durationSec || 0), source: 'ai' };
        }
      } catch (e) {
        console.warn('Feedback endpoint failed, falling back to heuristic grader.', e);
      }
    }
    await new Promise((r) => setTimeout(r, 700)); // brief "thinking" beat for UX
    return heuristic(payload);
  }

  // Live, on-device guess at which STAR parts a behavioural answer has covered so far.
  const STAR_CUES = {
    situation: ['when i was', 'at my', 'during', 'while i', 'last year', 'last summer', 'back in', 'situation', 'context', 'at the time', 'we were', 'internship'],
    task: ['my role', 'my job', 'i was responsible', 'i needed to', 'i had to', 'the goal', 'task', 'was asked to', 'my responsibility', 'objective'],
    action: ['i decided', 'i built', 'i created', 'i wrote', 'i reached out', 'i talked', 'i spoke', 'i proposed', 'i organized', 'i organised', 'i set up', 'so i', 'i started', 'i analysed', 'i analyzed', 'i led', 'first i', 'then i'],
    result: ['as a result', 'in the end', 'result', 'outcome', 'which led', 'we ended', 'percent', '%', 'saved', 'improved', 'reduced', 'increased', 'learned', 'learnt', 'since then'],
  };
  const starLive = (text) => {
    const t = ` ${String(text).toLowerCase()} `;
    return Object.fromEntries(STAR.map((k) => [k, STAR_CUES[k].some((c) => t.includes(c))]));
  };

  // End-of-session summary, written by OpenAI from every question and answer.
  async function summarize(answered) {
    const lines = answered.map(({ q, r }, i) => `Q${i + 1}${q.isFollowUp ? ' (follow-up)' : ''}: ${plainText(q.prompt)}\n${r
      ? `Answer (${r.durationSec ? Math.round(r.durationSec) + ' s' : 'typed'}): """${r.text}"""\nScore: ${r.res.overall}/10`
      : 'Skipped.'}`).join('\n\n');
    const r = await window.MMF_OPENAI.chatJSON(
      `You are the interviewer who just finished a mock interview with a UofT Master of Mathematical Finance candidate. Write a short summary of the interview for the candidate, in the second person ("you"): 3-4 sentences covering what went well overall, the most important thing to fix, and one concrete thing to practise next. Be specific to their answers. Use LaTeX between $...$ for any maths. Reply as JSON: {"summary": "..."}`,
      lines,
    );
    return String(r.summary || '').trim();
  }

  // On-device fallback: built from the per-question results.
  function summarizeLocal(answered, overall) {
    const done = answered.filter((x) => x.r);
    const skipped = answered.length - done.length;
    const best = done.slice().sort((a, b) => b.r.res.overall - a.r.res.overall)[0];
    const worst = done.slice().sort((a, b) => a.r.res.overall - b.r.res.overall)[0];
    const fixes = {};
    done.forEach(({ r }) => (r.res.improvements || []).forEach((t) => { fixes[t] = (fixes[t] || 0) + 1; }));
    const topFix = Object.entries(fixes).sort((a, b) => b[1] - a[1])[0]?.[0];
    const title = (x) => plainText(x.q.prompt).replace(/\?$/, '').slice(0, 70);
    const parts = [`You answered ${done.length} of ${answered.length} question${answered.length === 1 ? '' : 's'} with an average score of ${overall.toFixed(1)} out of 10${skipped ? ` and skipped ${skipped}` : ''}.`];
    if (best && done.length > 1) parts.push(`Your strongest answer was on "${title(best)}" (${best.r.res.overall.toFixed(1)}).`);
    if (worst && worst !== best) parts.push(`"${title(worst)}" needs the most work (${worst.r.res.overall.toFixed(1)}).`);
    if (topFix) parts.push(`The thing to work on first: ${topFix.charAt(0).toLowerCase()}${topFix.slice(1)}`);
    return parts.join(' ');
  }

  return { liveMetrics, evaluate, followUp, summarize, summarizeLocal, starLive, targetSeconds, FILLERS };
})();
