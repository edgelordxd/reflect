'use client';
import { useEffect, useState } from 'react';
import { OFFLINE_EVENT } from '@/lib/constants/client';

/** Connection lost: the browser's offline event, or a request that failed on the network (src/lib/client.ts). */
export function useOffline() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);

    if (!navigator.onLine) goOffline();

    addEventListener('offline', goOffline);
    addEventListener('online', goOnline);
    addEventListener(OFFLINE_EVENT, goOffline);

    return () => {
      removeEventListener('offline', goOffline);
      removeEventListener('online', goOnline);
      removeEventListener(OFFLINE_EVENT, goOffline);
    };
  }, []);

  return { offline, dismiss: () => setOffline(false) };
}
