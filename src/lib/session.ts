/* Where the person is in this tab, kept in sessionStorage so a reload or pull-to-refresh lands on the same screen
   with the same answers and guide. Per tab and gone when the tab closes, unlike the saved guides (localStorage). */
import { LOG_PREVIEW } from './constants';

export function loadSession<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    console.warn('[session] could not read', key, String(err).slice(0, LOG_PREVIEW));
    return null;
  }
}

export function saveSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Storage full or blocked: everything still works, a reload just starts from home.
    console.warn('[session] could not save', key, String(err).slice(0, LOG_PREVIEW));
  }
}

export function clearSession(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch (err) {
    console.warn('[session] could not clear', key, String(err).slice(0, LOG_PREVIEW));
  }
}
