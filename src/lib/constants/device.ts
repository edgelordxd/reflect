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
