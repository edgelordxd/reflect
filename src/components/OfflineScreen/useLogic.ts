'use client';
import { useState } from 'react';
import { useStrings } from '@/lib/i18n';

/** "Try again": asks the server for a tiny file; if it answers, the connection is back. */
export function useLogic(onBack: () => void) {
  const strings = useStrings();
  const [checking, setChecking] = useState(false);

  async function checkConnection() {
    setChecking(true);

    try {
      const response = await fetch(`/manifest.webmanifest?ping=${Date.now()}`, { cache: 'no-store' });
      if (response.ok) onBack();
    } catch (error) {
      console.error('[offline] still no connection', error instanceof Error ? error.name : 'error');
    } finally {
      setChecking(false);
    }
  }

  return { strings, checking, checkConnection };
}
