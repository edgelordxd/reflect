/** Guides one IP may ask for in an hour (each costs a Sonnet call). */
export const GUIDES_PER_HOUR = 12;

/** Mock mode: the fixture is sent in chunks of this many characters, one every MOCK_CHUNK_MS, like a real stream. */
export const MOCK_CHUNK_SIZE = 40;
export const MOCK_CHUNK_MS = 25;

/** How much of a skipped line goes to the log. */
export const LOG_PREVIEW = 120;

/** The web search before a specialist guide (laws, taxes, money, health): the guide waits for it this long at most,
 *  then is written without its facts rather than not at all. A search usually takes about 5 s. */
export const SEARCH_TIMEOUT_MS = 12_000;
