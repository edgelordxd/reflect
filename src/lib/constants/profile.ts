import type { ProfileKey } from '@/types/profile';

/** The "About you" answers, in the order they are asked. */
/** localStorage key of the profile. */
export const PROFILE_KEYS = ['place', 'learn', 'age', 'work', 'budget', 'time', 'limits'] as const;

/** How each answer is named in the prompts (English: the models read it, the person never sees it). */
export const PROFILE_LABELS: Record<ProfileKey, string> = {
  place: 'Lives in',
  learn: 'Likes to learn',
  age: 'Age',
  work: 'Does',
  budget: 'Usual budget for something new',
  time: 'Time a week for learning',
  limits: 'Keep in mind',
};

export const PROFILE_KEY = 'profile:v1';

/** localStorage: the profile offer was answered (filled or "Not now"). */
export const PROFILE_OFFER_KEY = 'profileOffer:v1';

/** The longest typed profile answer, in characters. */
export const MAX_PROFILE_ANSWER = 120;
