/* "About you": a short optional profile, offered at the end of the first guide and editable from the
   menu. Kept in localStorage only (no account); sent with every request so the questions and the guide can use it. */

export const PROFILE_KEYS = ['place', 'learn', 'age', 'work', 'budget', 'time', 'limits'] as const;
export type ProfileKey = (typeof PROFILE_KEYS)[number];
export type Profile = Partial<Record<ProfileKey, string>>;

/** How each answer is named in the prompts (English: the models read it, the person never sees it). */
export const PROFILE_LABELS: Record<ProfileKey, string> = {
  place: 'Lives in',
  learn: 'Likes to learn',
  age: 'Age',
  work: 'Does',
  budget: 'Usual budget',
  time: 'Time usually available',
  limits: 'Keep in mind',
};

const KEY = 'profile:v1';
const OFFER = 'profileOffer:v1';
export const MAX_PROFILE_ANSWER = 120;

/** Keeps only known keys with short non-empty strings: used for stored data and for request bodies alike. */
export function cleanProfile(raw: unknown): Profile {
  const out: Profile = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const k of PROFILE_KEYS) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, MAX_PROFILE_ANSWER);
  }
  return out;
}

export function loadProfile(): Profile {
  try {
    return cleanProfile(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch (err) {
    console.error('[profile] load failed', err);
    return {};
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cleanProfile(p)));
    localStorage.setItem(OFFER, '1');
  } catch (err) {
    console.error('[profile] save failed', err);
  }
}

export const hasProfile = () => Object.keys(loadProfile()).length > 0;

/** The offer at the end of a guide shows until the person fills the profile in or says "Not now". */
export function profileOfferSeen() {
  try {
    return localStorage.getItem(OFFER) === '1';
  } catch (err) {
    console.error('[profile] offer flag unreadable', err);
    return true;
  }
}
export function dismissProfileOffer() {
  try {
    localStorage.setItem(OFFER, '1');
  } catch (err) {
    console.error('[profile] dismiss failed', err);
  }
}

/** Prompt lines for the models, or '' when the profile is empty. */
export function profilePrompt(p: Profile): string {
  const lines = PROFILE_KEYS.filter((k) => p[k]).map((k) => `- ${PROFILE_LABELS[k]}: ${p[k]}`);
  return lines.length
    ? `\nWhat they told about themselves once, in their profile (use it where it changes the answer; do not ask about it again):\n${lines.join('\n')}`
    : '';
}
