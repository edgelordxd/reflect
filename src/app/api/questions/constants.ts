import type { Questions } from '@/lib/schema';

/** Question rounds one IP may ask for in an hour. */
export const QUESTIONS_PER_HOUR = 30;

/** A fallback topic is the request cut to this many characters. */
export const MAX_TOPIC = 60;

/** Mock mode: one question arrives every this many ms, so the streaming UI can be worked on without a key. */
export const MOCK_QUESTION_MS = 700;

/** How much of an error goes to the log. */
export const LOG_PREVIEW = 200;

/** Generic questions for when the model fails: how familiar, and how much time. */
export const FALLBACK_QUESTIONS: Questions['questions'] = [
  {
    id: 'level',
    text: 'How familiar are you with this?',
    why: 'Decides how much is explained and which terms are used.',
    options: ['Complete beginner', 'Know the basics', 'Done it before'],
  },
  {
    id: 'time',
    text: 'How much time do you have?',
    why: 'Decides how detailed the steps are.',
    options: ['10 minutes', 'An hour', 'A weekend'],
  },
];

/** The follow-up fallback: one open question about what to go deeper on. */
export const FALLBACK_FOLLOW_UPS: Questions['questions'] = [
  {
    id: 'focus',
    text: 'What should the detailed guide go deeper on?',
    why: 'Decides which part gets the extra steps and numbers.',
    options: ['The steps', 'Costs and numbers', 'What can go wrong'],
  },
];
