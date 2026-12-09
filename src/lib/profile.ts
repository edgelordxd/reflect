import type { Profile } from '@/types/profile';
import type { Dict, Lang, ProfileQuestion } from './i18n';
import { budgetOf, countryOfTimeZone } from './device';
import { PROFILE_KEYS, PROFILE_LABELS, PROFILE_KEY, PROFILE_OFFER_KEY, MAX_PROFILE_ANSWER } from './constants/profile';
/* "About you": a short optional profile, offered at the end of the first guide and editable from the
   menu. Kept in localStorage only (no account); sent with every request so the questions and the guide can use it. */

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
    return cleanProfile(JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null'));
  } catch (error) {
    console.error('[profile] load failed', error);
    return {};
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(cleanProfile(profile)));
    localStorage.setItem(PROFILE_OFFER_KEY, '1');
  } catch (error) {
    console.error('[profile] save failed', error);
  }
}

export const hasProfile = () => Object.keys(loadProfile()).length > 0;

/** The offer at the end of a guide shows until the person fills the profile in or says "Not now". */
export function profileOfferSeen() {
  try {
    return localStorage.getItem(PROFILE_OFFER_KEY) === '1';
  } catch (error) {
    console.error('[profile] offer flag unreadable', error);
    return true;
  }
}

export function dismissProfileOffer() {
  try {
    localStorage.setItem(PROFILE_OFFER_KEY, '1');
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

/** The profile questions with options that depend on where the person is: their country (from the browser's time
 *  zone) as a ready answer to "Where do you live?", and budget ranges in that country's currency. Answers saved
 *  before (e.g. "Middle ground") still show and still reach the models: they count as the person's own words. */
export function localProfileQuestions(strings: Dict, lang: Lang, timeZone?: string): ProfileQuestion[] {
  const country = countryOfTimeZone(timeZone);
  const locale = lang === 'uk' ? 'uk-UA' : 'en-GB';
  const countryName = country ? new Intl.DisplayNames([locale], { type: 'region' }).of(country) : undefined;

  const { currency, edges } = budgetOf(country);
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 });
  const [low, high] = edges.map((amount) => money.format(amount)) as [string, string];
  const budgetOptions = [strings.budgetUpTo(low), strings.budgetBetween(low, high), strings.budgetOver(high)];

  return strings.profileQs.map((question) => {
    if (question.key === 'place' && countryName) return { ...question, options: [countryName] };
    if (question.key === 'budget') return { ...question, options: budgetOptions };
    return question;
  });
}
