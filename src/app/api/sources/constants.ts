/** Source searches one IP may ask for in an hour (each is a web search plus a small model call). */
export const SOURCES_PER_HOUR = 20;

/** The search and the model together; a guide without sources is fine, so it does not wait long. */
export const SOURCES_TIMEOUT_MS = 20_000;

/** Longest guide title passed along with the request, in characters. */
export const MAX_TITLE = 120;

/** Mock mode: fixed official pages, so the UI can be worked on without a key. */
export const MOCK_SOURCES = [
  { url: 'https://diia.gov.ua/services/reyestraciya-fop', title: 'Реєстрація ФОП — Дія' },
  { url: 'https://tax.gov.ua/', title: 'Державна податкова служба України' },
];
