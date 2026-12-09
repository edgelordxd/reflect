import type { Device } from '@/types/device';
import type { Profile } from '@/types/profile';
import { LOG_PREVIEW } from './constants';
import {
  BUDGET_EDGES,
  COUNTRY_CURRENCIES,
  COUNTRY_HEADER,
  COUNTRY_PATTERN,
  DEFAULT_BUDGET_EDGES,
  DEFAULT_CURRENCY,
  MAX_TIME_ZONE,
  TIME_ZONE_COUNTRIES,
  TIME_ZONE_PATTERN,
  UNKNOWN_COUNTRIES,
} from './constants/device';
/* Where the person probably is, without asking: the browser's time zone and the country of the request's IP.
   The guide needs a country for prices, currency, laws and shops; most people never fill in the profile. */

/** In the browser: the time zone, sent with every request. */
export function browserDevice(): Device {
  try {
    return { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
  } catch (error) {
    console.warn('[device] no time zone', String(error).slice(0, LOG_PREVIEW));
    return {};
  }
}

/** On the server: the time zone from the body (only a valid IANA name) and the country from the hosting's header. */
export function readDevice(raw: unknown, headers: Headers): Device {
  const device: Device = {};

  const timeZone = (raw as { timeZone?: unknown } | null)?.timeZone;
  if (typeof timeZone === 'string' && timeZone.length <= MAX_TIME_ZONE && TIME_ZONE_PATTERN.test(timeZone))
    device.timeZone = timeZone;

  const country = headers.get(COUNTRY_HEADER)?.trim().toUpperCase();
  if (country && COUNTRY_PATTERN.test(country) && !UNKNOWN_COUNTRIES.includes(country)) device.country = country;

  return device;
}

/** Prompt line for the models, or '' when the profile already says where they live or nothing is known. */
export function devicePrompt(device: Device, profile: Profile = {}): string {
  if (profile.place) return '';
  const signals = [
    device.timeZone && `browser time zone ${device.timeZone}`,
    device.country && `IP country ${device.country}`,
  ].filter(Boolean);
  return signals.length
    ? `\nWhere they probably live (from their device, may be wrong): ${signals.join(', ')}. Use this country for prices, currency, laws, shops and services, unless the request or their answers name another place. It never changes the language: write in the language the request is written in, even if that country speaks another one.`
    : '';
}

/** Two-letter country of a browser time zone, or undefined for zones not in the table. */
export const countryOfTimeZone = (timeZone?: string) => (timeZone ? TIME_ZONE_COUNTRIES[timeZone] : undefined);

/** Currency and budget range edges for a country; US dollars when it is unknown. */
export function budgetOf(country?: string) {
  const currency = (country && COUNTRY_CURRENCIES[country]) || DEFAULT_CURRENCY;
  return { currency, edges: BUDGET_EDGES[currency] ?? DEFAULT_BUDGET_EDGES };
}
