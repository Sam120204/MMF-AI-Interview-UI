## Simplify Superday and rebuild the mock interview

This branch narrows Superday to three features (mock interview, interview questions, brain teasers) with real photos, the MMF '27 question bank and the UofT MMF logo. Its last three commits rework the mock interview.

### Mock interview
- **OpenAI key screen.** The interview opens only after the visitor saves their own OpenAI API key. The screen has step-by-step instructions with links to the API keys page, Billing and OpenAI's help article. The key is checked against `/v1/models` before it's saved, stored only in the visitor's localStorage, and sent only to `api.openai.com`. The setup page shows the masked key with a Remove button.
- **OpenAI throughout.** OpenAI text-to-speech is the interviewer's voice (seven voices to pick from). OpenAI also grades answers, writes model answers and writes follow-up questions based on the answer. If any call fails, the page falls back to the browser voice and the on-device grader.
- **Siri-style orb.** A 56px CSS mesh orb (after smoothui.dev's Siri orb) in the site's blue, teal and violet, with dark-mode colours. Its spin speed and scale follow the interviewer's voice and the mic level. It replaces the 240px canvas orb.
- **No speaking on entry.** Questions appear silently. A Read aloud button plays them, and a setting (off by default) reads them automatically.
- **Behavioural structure.** Behavioural questions show a STAR board (Situation, Task, Action, Result) with a hint and a time target for each part. Each tile ticks as the answer covers it, and the feedback scores each STAR part.
- **LaTeX.** KaTeX renders maths in questions, in AI feedback and model answers, and in a live preview of typed answers. `\(...\)` and `\[...\]` work alongside `$...$`.
- Models are set in `config.js` (`openaiModel`, `openaiTtsModel`).

### For reviewers
- **Not tested with a real key.** The preview browser blocked POSTs to OpenAI, so grading, the voice and follow-ups haven't been run with a real key. Key validation (a real 401 for a bad key) and every fallback path were tested.
- AI-written model answers go through a tag allowlist before they're inserted into the page.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
