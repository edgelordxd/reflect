'use client';
import { useStrings } from '@/lib/i18n';

/** The last line of the guide and the divider that says what follows is not part of it. */
export function GuideEnd() {
  const strings = useStrings();

  return (
    <>
      <p className="cap disclaimer">{strings.disclaimer}</p>
      <div className="end-sep" role="separator" aria-label={strings.beyondGuide}>
        <span>{strings.beyondGuide}</span>
      </div>
    </>
  );
}
