import type { Profile, ProfileKey } from '@/types/profile';
/* "About you": a short optional profile, offered at the end of the first guide and editable from the
   menu. Kept in localStorage only (no account); sent with every request so the questions and the guide can use it. */

export const PROFILE_KEYS = ['place', 'learn', 'age', 'work', 'budget', 'time', 'limits'] as const;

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
const OFFER_KEY = 'profileOffer:v1';
export const MAX_PROFILE_ANSWER = 120;

/** Keeps only known keys with short non-empty strings: used for stored data and for request bodies alike. */
export function cleanProfile(raw: unknown): Profile {
  const profile: Profile = {};
  if (!raw || typeof raw !== 'object') return profile;

  for (const key of PROFILE_KEYS) {
    const answer = (raw as Record<string, unknown>)[key];
    if (typeof answer === 'string' && answer.trim()) profile[key] = answer.trim().slice(0, MAX_PROFILE_ANSWER);
  }

  return profile;
}

export function loadProfile(): Profile {
  try {
    return cleanProfile(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch (error) {
    console.error('[profile] load failed', error);
    return {};
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cleanProfile(profile)));
    localStorage.setItem(OFFER_KEY, '1');
  } catch (error) {
    console.error('[profile] save failed', error);
  }
}

export const hasProfile = () => Object.keys(loadProfile()).length > 0;

/** The offer at the end of a guide shows until the person fills the profile in or says "Not now". */
export function profileOfferSeen() {
  try {
    return localStorage.getItem(OFFER_KEY) === '1';
  } catch (error) {
    console.error('[profile] offer flag unreadable', error);
    return true;
  }
}

export function dismissProfileOffer() {
  try {
    localStorage.setItem(OFFER_KEY, '1');
  } catch (error) {
    console.error('[profile] dismiss failed', error);
  }
}

/** Prompt lines for the models, or '' when the profile is empty. */
export function profilePrompt(profile: Profile): string {
  const lines = PROFILE_KEYS.filter((key) => profile[key]).map((key) => `- ${PROFILE_LABELS[key]}: ${profile[key]}`);
  return lines.length
    ? `\nWhat they told about themselves once, in their profile (use it where it changes the answer; do not ask about it again):\n${lines.join('\n')}`
    : '';
}
