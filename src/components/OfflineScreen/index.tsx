'use client';
import { Icon } from '../Icon';
import type { OfflineScreenProps } from './types';
import { useLogic } from './useLogic';

/**
 * Shown over the current screen when the connection is lost. Nothing underneath is reset: when the network comes
 * back (the browser's "online" event or a successful "Try again"), the screen disappears and the person carries on.
 */
export function OfflineScreen({ onBack }: OfflineScreenProps) {
  const { strings, checking, checkConnection } = useLogic(onBack);

  return (
    <div className="offline" role="alertdialog" aria-modal="true" aria-labelledby="offline-title">
      <div className="offline-body m-enter">
        <span className="offline-ic">
          <Icon name="wifi-slash" size={40} />
        </span>

        <h2 id="offline-title" className="rb">
          {strings.offlineTitle}
        </h2>
        <p className="cap rb">{strings.offlineText}</p>

        <button className="btn has-ic" onClick={checkConnection} disabled={checking} aria-busy={checking}>
          {checking ? <span className="spin" aria-hidden="true" /> : <Icon name="arrow-clockwise" />}
          {strings.tryAgain}
        </button>
      </div>
    </div>
  );
}
