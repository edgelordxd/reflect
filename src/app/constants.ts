import { BG_KEY, INTRO_KEY } from '@/lib/constants/prefs';

/** Before paint, calm mode: a still background from the first frame (the key is the one src/lib/prefs.ts writes). */
export const BG_FLAG = `try{if(localStorage.getItem('${BG_KEY}')==='still')document.documentElement.dataset.bg='still'}catch(e){}`;

/** Before paint, first visit: home starts hidden and AskScreen plays the intro (unless motion is reduced). */
export const INTRO_FLAG = `try{if(!localStorage.getItem('${INTRO_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='1'}catch(e){}`;
