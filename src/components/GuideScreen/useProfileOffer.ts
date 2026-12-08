'use client';
import { useEffect, useState } from 'react';
import { dismissProfileOffer, hasProfile, profileOfferSeen } from '@/lib/profile';

/** "About you" is offered at the end of a guide until it is filled in or put off (design system: ProfileOffer). */
export function useProfileOffer() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(!hasProfile() && !profileOfferSeen()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  const dismiss = () => {
    dismissProfileOffer();
    setShow(false);
  };

  return { show, dismiss };
}
