/** An IANA time zone name such as "Europe/Kyiv" or "America/Argentina/Buenos_Aires"; anything else is dropped. */
export const TIME_ZONE_PATTERN = /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/;

/** The longest time zone name kept, in characters. */
export const MAX_TIME_ZONE = 40;

/** Vercel sets this header to the two-letter country of the request's IP. */
export const COUNTRY_HEADER = 'x-vercel-ip-country';

/** A two-letter country code; "XX" and other unknowns are dropped. */
export const COUNTRY_PATTERN = /^[A-Z]{2}$/;

/** Codes the header uses when it does not know the country. */
export const UNKNOWN_COUNTRIES = ['XX', 'T1'];

/** Country of the most common browser time zones (the people reflect is shown to first); others stay unknown. */
export const TIME_ZONE_COUNTRIES: Record<string, string> = {
  'Europe/Kyiv': 'UA',
  'Europe/Kiev': 'UA',
  'Europe/Uzhgorod': 'UA',
  'Europe/Zaporozhye': 'UA',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Lisbon': 'PT',
  'Europe/Madrid': 'ES',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Vienna': 'AT',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Toronto': 'CA',
};

/** Currency of each country above; a country not listed here gets DEFAULT_CURRENCY. */
export const COUNTRY_CURRENCIES: Record<string, string> = {
  UA: 'UAH',
  PL: 'PLN',
  CZ: 'CZK',
  GB: 'GBP',
  US: 'USD',
  CA: 'CAD',
  IE: 'EUR',
  PT: 'EUR',
  ES: 'EUR',
  FR: 'EUR',
  DE: 'EUR',
  AT: 'EUR',
  IT: 'EUR',
  NL: 'EUR',
  BE: 'EUR',
};

export const DEFAULT_CURRENCY = 'USD';

/** The two edges of the profile's budget ranges ("up to A", "A-B", "more than B") for something new to learn:
 *  about 50 and 250 US dollars, rounded to numbers people use in that currency. */
export const BUDGET_EDGES: Record<string, [number, number]> = {
  UAH: [2000, 10000],
  PLN: [200, 1000],
  CZK: [1000, 5000],
};
export const DEFAULT_BUDGET_EDGES: [number, number] = [50, 250];
