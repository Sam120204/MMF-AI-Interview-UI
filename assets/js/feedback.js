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

    return { overall, scores, keyPoints, strengths: strengths.slice(0, 3), improvements: improvements.slice(0, 3), metrics: m, source: 'heuristic' };
  }

  async function evaluate(payload) {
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

  return { liveMetrics, evaluate, targetSeconds, FILLERS };
})();
