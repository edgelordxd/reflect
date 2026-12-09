/* Where the person probably is, from the browser and the request itself (src/lib/device.ts). */
export type Device = {
  /** The browser's IANA time zone, e.g. "Europe/Kyiv". */
  timeZone?: string;
  /** Two-letter country code of the request's IP, from the hosting's header, e.g. "UA". */
  country?: string;
};
