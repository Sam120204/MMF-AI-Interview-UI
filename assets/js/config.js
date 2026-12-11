/**
 * Site configuration. Edit these values to wire the site up to real services.
 */
window.MMF_CONFIG = {
  // POST endpoint that grades mock-interview answers with an LLM.
  // Leave null to use the built-in, on-device heuristic grader (assets/js/feedback.js).
  // Request body:  { question, transcript, durationSec, track }
  // Expected JSON: same shape as FeedbackEngine.evaluate() returns.
  feedbackEndpoint: null,

  // The mock interview asks each visitor for their own OpenAI API key (kept in their browser).
  // These are the models it calls with that key.
  openaiModel: 'gpt-4o-mini',          // grading and follow-up questions
  openaiTtsModel: 'gpt-4o-mini-tts',   // the interviewer's voice
  // false: any key is accepted (for testing). true: the key is checked with OpenAI before it's saved.
  validateOpenAIKey: false,

  // Where contribution-form submissions are sent (e.g. a Google Apps Script web app,
  // Formspree endpoint, or a serverless function that opens a GitHub PR).
  // Leave null to show the JSON so contributors can paste it into an issue / email.
  submissionEndpoint: null,

  // Shown in the contribute flow when submissionEndpoint is null.
  maintainerEmail: 'superday-mmf@example.com',

  // Set to false once real cohort data replaces the sample dataset.
  showSampleBanner: false,
};
