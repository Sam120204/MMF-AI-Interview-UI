# Superday

Superday (named after the all-day final-round interview) is an interview-prep site for students in the University of Toronto Master of Mathematical Finance program. It has three parts: an AI mock interviewer that asks follow-up questions, a bank of real interview questions with private notes, and a set of classic brain teasers. Students can also submit questions they were asked.

It's a plain static site with no build step. Open `index.html` through any static server:

```bash
python -m http.server 8000   # then visit http://localhost:8000
```

> The microphone only works over `https://` or `localhost`, not `file://`.

The mock interview asks each visitor for their own OpenAI API key before it opens. The key is stored in their browser's localStorage and sent only to `api.openai.com`. It's used to grade answers, read questions aloud and write follow-up questions. If an OpenAI call fails, the page falls back to the browser's voice and the on-device grader. Models are set in `config.js`.

## Structure

```
index.html              All page markup (one section per tab) plus the icon sprite
assets/css/styles.css   Design system: tokens, light/dark themes, components
assets/js/config.js     Endpoints and feature flags  ← start here
assets/js/data.js       Questions, firms, reports, study plans, books  ← content lives here
assets/js/store.js      localStorage progress (solved, saved, sessions, drills)
assets/js/feedback.js   Answer grading (on-device heuristic or your LLM endpoint)
assets/js/app.js        Router, home, question bank, firms, resources, contribute, ⌘K search
assets/js/interview.js  Voice mock interview (speech in and out, live metrics, orb, STAR board)
assets/js/openai.js     OpenAI calls with the visitor's own key (grading, voice, follow-ups)
assets/js/drills.js     Mental-math sprint
```

## Adding content

Everything in `data.js` is **placeholder content** and the firm names are fictional. Replace it with real submissions, then set `showSampleBanner: false` in `config.js`.

Each question looks like this:

```js
{
  id: 'unique-slug', title: 'Short title',
  tracks: ['qr', 'qt'], topic: 'probability', difficulty: 'easy' | 'medium' | 'hard',
  firms: ['firm-id'], round: 'Phone screen', year: 2026, asked: 3,
  contributor: 'MMF ’26', added: '2026-10-01',
  prompt: tex`HTML + $LaTeX$`, hint: tex`…`, solution: tex`…`,
  spoken: 'Optional plain-English version for the voice interviewer',
  followUps: ['…'],
  keyPoints: [{ label: 'What a strong answer covers', kw: ['keywords', 'that signal it'] }],
}
```

`keyPoints` drive the on-device grader in the mock interview. Write them for every question.

### Placements

The Placements tab and the Home page placement section are built from `placements` in `data.js`, one line per role:

```js
// [employer id, role, 'intern' | 'ft', track, cohort (graduating year), city]
['maple', 'Structuring Analyst', 'ft', 'struct', 2026, 'Toronto'],
```

The employer id must match a firm in `firms` (which also links the role to that firm's interview process) or an entry in `employers` (no firm profile yet). All counts and charts are computed from this list, so never type numbers into the page by hand. Only publish placements that people have agreed to share.

### Start here (game plan)

The Start Here tab is built from `startHere` in `data.js`. Timing is counted in months from the June before the program starts (`0` = June, `3` = September of Term 1, `11` = May of the internship summer, `18` = December of the final term). The page works out where today falls for first- and second-year students automatically.

- `phases`: the bands across the top of the timeline (Before MMF, Term 1, …)
- `lanes`: the internship and full-time recruiting bars (`from` / `to` month indices)
- `cycles`: the plain-language summary of each recruiting cycle
- `steps`: the step-by-step plan; `at` is the month range a step covers, `key: true` marks a milestone, `tag` is one of `industry`, `resume`, `network`, `apply`, `prep`, `offer`
- `windows`: approximate application windows by industry
- `mistakes`: lessons from past cohorts

The program calendar used here (classes from September, internship the following summer, final term in the fall) is an assumption. Correct `phases` if the MMF calendar differs.

### Networking guide

The Networking tab is built from `networking` in `data.js`. All of it is placeholder advice to be replaced by alumni submissions (the Contribute page has a "Networking advice" form):

- `impact`: how much networking matters in each area (`3` critical/high, `2` medium, `1` lower), with a one-line reason
- `timeline`: what to do when, across the MMF year
- `templates`: outreach messages. Wrap anything the student must fill in with `{curly braces}` and it will be highlighted
- `questions` and `avoid`: coffee-chat questions, grouped, plus what not to ask
- `playbook`: before / during / after checklists
- `quotes`: short alumni quotes, attributed by cohort and role type (never by name without permission)
- `byFirm`: a one-line networking note shown on each firm's page, keyed by firm id

The outreach tracker on that page saves only to the visitor's own browser.

This is a student-run site. Keep the "not an official University of Toronto website" line in the footer, and don't use university crests or logos.

## Connecting real AI feedback

Out of the box, the mock interview grades answers on the device. It checks which key points were covered and measures pace, filler words, structure and length. For richer feedback, deploy a small serverless function (Vercel, Netlify or Cloudflare) that sends the question, model solution and transcript to an LLM. Have it return:

```json
{ "overall": 7.5,
  "scores": { "content": 8, "structure": 7, "delivery": 7, "concision": 8 },
  "keyPoints": [{ "label": "…", "hit": true }],
  "strengths": ["…"], "improvements": ["…"] }
```

Then set `feedbackEndpoint` in `config.js`. Keep the API key on the server, never in this repo.

## Submissions

Set `submissionEndpoint` to point the contribute form at something that stores entries, such as Google Apps Script, Formspree or a function that opens a GitHub PR. Until then, the form shows the submission as JSON for the contributor to email or paste into an issue.

## Deploying

Push the folder to GitHub and turn on GitHub Pages, or drag it into Netlify. No build is needed.
