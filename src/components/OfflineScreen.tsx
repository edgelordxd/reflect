'use client';
import { useState } from 'react';
import { Icon } from './Icon';
import { useT } from '@/lib/i18n';

/**
 * Shown over the current screen when the connection is lost. Nothing underneath is reset: when the network comes
 * back (the browser's "online" event or a successful "Try again"), the screen disappears and the person carries on.
 */
export function OfflineScreen({ onBack }: { onBack: () => void }) {
  const s = useT();
  const [checking, setChecking] = useState(false);
  async function check() {
    setChecking(true);
    try {
      const res = await fetch(`/manifest.webmanifest?ping=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) onBack();
    } catch (err) {
      console.error('[offline] still no connection', err instanceof Error ? err.name : 'error');
    } finally {
      setChecking(false);
    }
  }
  return (
    <div className="offline" role="alertdialog" aria-modal="true" aria-labelledby="offline-title">
      <div className="offline-body m-enter">
        <span className="offline-ic">
          <Icon name="wifi-slash" size={40} />
        </span>
        <h2 id="offline-title" className="rb">
          {s.offlineTitle}
        </h2>
        <p className="cap rb">{s.offlineText}</p>
        <button className="btn has-ic" onClick={check} disabled={checking} aria-busy={checking}>
          {checking ? <span className="spin" aria-hidden="true" /> : <Icon name="arrow-clockwise" />}
          {s.tryAgain}
        </button>
      </div>
    </div>
  );
}
