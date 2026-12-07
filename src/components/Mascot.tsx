/* The mascot: a soft round character with a sprout. Moods change only its eyes and the sprout,
   all motion is transform/opacity and stops with reduced motion (app.css). */
export type Mood = 'idle' | 'think' | 'write' | 'happy';

export function Mascot({ mood = 'idle', size }: { mood?: Mood; size?: number }) {
  return (
    <svg className={`mascot ${mood}`} viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="mb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--t400)" />
          <stop offset="1" stopColor="var(--t500)" />
        </linearGradient>
      </defs>
      <g className="m-bob">
        <path className="m-sprout" d="M60 30 C60 22 58 16 54 12 M60 26 C64 18 72 15 78 17 C76 24 68 28 60 27" fill="none" stroke="var(--t600)" strokeWidth="4" strokeLinecap="round" />
        <path d="M60 28 C88 28 102 46 102 70 C102 94 84 106 60 106 C36 106 18 94 18 70 C18 46 32 28 60 28 Z" fill="url(#mb)" />
        <ellipse cx="48" cy="44" rx="16" ry="8" fill="#fff" opacity=".28" transform="rotate(-18 48 44)" />
        <g className="m-eyes">
          {mood === 'happy' ? (
            <>
              <path d="M38 70 q7 -9 14 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
              <path d="M68 70 q7 -9 14 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse className="m-eye" cx="45" cy="68" rx="6" ry="8" fill="#fff" />
              <ellipse className="m-eye" cx="75" cy="68" rx="6" ry="8" fill="#fff" />
            </>
          )}
        </g>
        <path d="M54 84 q6 5 12 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
        <circle cx="34" cy="82" r="5" fill="#fff" opacity=".22" />
        <circle cx="86" cy="82" r="5" fill="#fff" opacity=".22" />
      </g>
    </svg>
  );
}
