/** At most this many sources under a guide: a few good pages, not a reading list. */
export const MAX_SOURCES = 3;

/** Longest source title shown, in characters (search results can carry whole headlines). */
export const MAX_SOURCE_TITLE = 90;

/** Longest block of facts from the search handed to the guide model, in characters (keeps the prompt small). */
export const MAX_FACTS = 2500;

/** Mock mode: fixed official pages, so the UI can be worked on without a key. */
export const MOCK_SOURCES = [
  { url: 'https://diia.gov.ua/services/reyestraciya-fop', title: 'Реєстрація ФОП — Дія' },
  { url: 'https://tax.gov.ua/', title: 'Державна податкова служба України' },
];

/** Government and public-service domains: a "gov" label (tax.gov.ua, gov.pl, irs.gov), gob/gouv/govt/gv, EU bodies,
 *  the NHS. Matched against the hostname without www. */
export const OFFICIAL_SITE = /(^|\.)(gov|gob|gouv|govt|gv)(\.|$)|(^|\.)europa\.eu$|(^|\.)nhs\.uk$/;

/** How long a source page gets to answer its check; no answer in time keeps it (see keepsSource in search.ts). */
export const SOURCE_CHECK_MS = 3000;

/** Answers that mean "the page is there, but this site turns away scripts": a person in a browser gets it. */
export const BOT_BLOCK_STATUSES = [401, 403, 429];

/** Longest search line built from the request and answers, in characters (a search query, not a prompt). */
export const MAX_QUERY = 300;
