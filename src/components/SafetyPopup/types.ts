import type { ReactNode } from 'react';

export type SafetyPopupProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /** Emergency (design system: EmergencyPopup): a one-tap tel:112 call above "Got it". A site cannot start the
      phone's own Emergency SOS, but tel: opens the dialer with the number ready. Calling does not close the popup. */
  call?: boolean;
};
