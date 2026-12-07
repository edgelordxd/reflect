'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { Composer } from './Composer';
import { setTint, shuffleTints } from '@/lib/tint';
import { useT } from '@/lib/i18n';
import { loadProfile, saveProfile, type Profile } from '@/lib/profile';

/* "About you" (design system: ProfileScreen): the same one-question-per-screen model as the clarifying questions.
   A tap answers and moves on, typing is always possible, Skip keeps what was there. Saved on the device at the end. */
export function ProfileScreen({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const s = useT();
  const qs = s.profileQs;
  const [i, setI] = useState(0);
  const [profile, setProfile] = useState<Profile>({});
  const [own, setOwn] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [tints] = useState(shuffleTints);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setTint(tints[i % tints.length]), [tints, i]);
  // Editing from the menu: start from what is saved.
  useEffect(() => {
    setProfile(loadProfile()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  const q = qs[i];
  const current = q ? profile[q.key] : undefined;
  // A typed answer comes back into the input; a picked option shows as picked.
  useEffect(() => {
    setOwn(current && q && !q.options.includes(current) ? current : ''); // eslint-disable-line react-hooks/set-state-in-effect -- refill per question
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the question changes

  function go(next: Profile) {
    if (i + 1 >= qs.length) {
      saveProfile(next);
      onDone();
    } else setI(i + 1);
  }

  function answer(text: string) {
    if (!q || !text.trim()) return;
    const next = { ...profile, [q.key]: text.trim() };
    setProfile(next);
    setPicked(text);
    // A short beat so the tap is seen, then the next question slides in.
    timer.current = setTimeout(() => {
      setPicked(null);
      go(next);
    }, 220);
  }

  if (!q) return null;
  return (
    <main className="wrap ask qs profile">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={s.back} onClick={() => (i > 0 ? setI(i - 1) : onBack())}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req">{s.aboutYou}</p>
        <span className="cap">{s.ofTotal(i + 1, qs.length)}</span>
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        <div
          className="prog m-bar q-prog"
          role="progressbar"
          aria-label={s.aboutYou}
          aria-valuemin={0}
          aria-valuemax={qs.length}
          aria-valuenow={i + 1}
          style={{ '--p': (i + 1) / qs.length } as React.CSSProperties}
        >
          <i />
        </div>
        <div key={q.key} className="q-body m-swap">
          <h2 className="rb">{q.text}</h2>
          <p className="cap rb">{q.why}</p>
          {q.options.length > 0 && (
            <div className="opts">
              {q.options.map((o, k) => (
                <button
                  key={o}
                  className={`opt m-enter${picked === o || (!picked && current === o) ? ' on' : ''}`}
                  style={{ '--i': k } as React.CSSProperties}
                  onClick={() => answer(o)}
                >
                  {o}
                  <Icon name="check-bold" size={18} />
                </button>
              ))}
            </div>
          )}
          <button className="skip rb" onClick={() => go(profile)}>
            {s.skip}
          </button>
        </div>
      </section>

      <Composer
        value={own}
        onChange={setOwn}
        onSubmit={() => answer(own)}
        label={q.text}
        placeholder={q.placeholder ?? s.ownPlaceholder}
        sendLabel={s.sendAnswer}
        maxLength={120}
      />
    </main>
  );
}
