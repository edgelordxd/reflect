/* "About you" (src/lib/profile.ts). */
import type { PROFILE_KEYS } from '@/lib/profile';

export type ProfileKey = (typeof PROFILE_KEYS)[number];
export type Profile = Partial<Record<ProfileKey, string>>;
