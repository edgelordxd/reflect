'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStrings } from '@/lib/i18n';
import { dismissOffer, offerSeen, setBgAnimated, useBgAnimated } from '@/lib/prefs';
import type { AskScreenProps } from './types';

/** The motion offer leaves by itself after this long, as if the motion were kept. */
const OFFER_TIMEOUT_MS = 5000;

/** How long the offer takes to sink away (m-leave, dur-quick) before it unmounts. */
const OFFER_LEAVE_MS = 200;

/** The first-visit intro, the motion offer and the typed request. */
export function useLogic({ onAsk, busy = false }: AskScreenProps) {
  const strings = useStrings();
  const [text, setText] = useState('');
  const header = useRef<HTMLElement>(null);

  // A choice in the menu re-renders here, and the offer steps aside.
  useBgAnimated();

  // First visit: offer a still background above the input, once (design system: MotionOffer).
  const [offerOpen, setOfferOpen] = useState(false);
  useEffect(() => {
    if (!offerSeen()) setOfferOpen(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads localStorage, browser only
  }, []);

  // html[data-intro] is set before paint by the layout script on the first visit.
  const [introPlaying, setIntroPlaying] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.intro === '1') setIntroPlaying(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads a flag only the browser has
  }, []);

  // The offer waits for the intro to finish, then counts down; the ring in its corner shows the time left.
  const offerActive = offerOpen && !introPlaying;
  const [offerLeaving, setOfferLeaving] = useState(false);

  useEffect(() => {
    if (!offerActive) return;
    const timer = setTimeout(() => setOfferLeaving(true), OFFER_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [offerActive]);

  useEffect(() => {
    if (!offerLeaving) return;
    const timer = setTimeout(() => {
      dismissOffer();
      setOfferOpen(false);
    }, OFFER_LEAVE_MS);
    return () => clearTimeout(timer);
  }, [offerLeaving]);

  const closeOffer = (still: boolean) => {
    if (still) setBgAnimated(false);
    else dismissOffer();
    setOfferOpen(false);
  };

  const onIntroDone = useCallback(() => {
    header.current?.classList.add('dissolve-in'); // the header appears with the same dissolve the intro ended with
    delete document.documentElement.dataset.intro;
    setIntroPlaying(false);

    try {
      localStorage.setItem('intro:v1', '1');
    } catch (error) {
      console.error('[intro] could not save the seen flag', error);
    }
  }, []);

  const submit = () => !busy && text.trim() && onAsk(text.trim());

  return {
    strings,
    text,
    setText,
    header,
    introPlaying,
    onIntroDone,
    // Turning the motion off in the menu also counts as seen: the offer steps aside at once.
    showOffer: offerActive && !offerSeen(),
    offerLeaving,
    closeOffer,
    submit,
  };
}
