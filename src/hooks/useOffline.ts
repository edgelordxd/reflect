'use client';
import { useEffect, useState } from 'react';
import { OFFLINE_EVENT } from '@/lib/client';

/** Connection lost: the browser's offline event, or a request that failed on the network (src/lib/client.ts). */
export function useOffline() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const off = () => setOffline(true);
    const on = () => setOffline(false);
    if (!navigator.onLine) off();
    addEventListener('offline', off);
    addEventListener('online', on);
    addEventListener(OFFLINE_EVENT, off);
    return () => {
      removeEventListener('offline', off);
      removeEventListener('online', on);
      removeEventListener(OFFLINE_EVENT, off);
    };
  }, []);
  return { offline, dismiss: () => setOffline(false) };
}
