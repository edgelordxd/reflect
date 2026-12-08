'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Answer, Block, BlockOf, Questions } from '@/lib/schema';
import { fetchQuestions, streamGuide } from '@/lib/client';
import { saveGuide, type SavedGuide } from '@/lib/store';
import { GuideSections, SkelCard } from './GuideSections';
import { GuideIdContext } from './guide-context';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { SafetyPopup } from './SafetyPopup';
import { applyRails, expertNote } from '@/lib/rails';
import { t, useT } from '@/lib/i18n';
import { dismissProfileOffer, hasProfile, profileOfferSeen } from '@/lib/profile';

type Phase = 'loading' | 'streaming' | 'done' | 'error';

export function GuideScreen({
  request,
  answers,
  saved,
  detailed,
  onHome,
  profileSaved,
  onProfile,
  onRefine,
  onDeeper,
  urgent = false,
  expert = false,
  firstActions,
}: {
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  /** This is already the detailed version (after the follow-up round): no further round is offered. */
  detailed: boolean;
  onHome: () => void;
  /** Just back from "About you": say it was saved instead of offering it. */
  profileSaved: boolean;
  /** Opens "About you" with this guide to come back to. */
  onProfile: (from: SavedGuide) => void;
  onRefine: (note: string) => void;
  /** Opens the follow-up round with its questions and this guide to come back to. */
  onDeeper: (data: Questions, from: SavedGuide) => void;
  /** An emergency (src/lib/risk.ts): a short emergency guide is written while firstActions cover the screen. */
  urgent?: boolean;
  /** Health, law, big money (src/lib/route.ts): a fixed note from the app opens the guide, not the model's words. */
  expert?: boolean;
  firstActions?: string;
}) {
  const s = useT();
  const [firstOpen, setFirstOpen] = useState(!!firstActions);
  const closeFirst = useCallback(() => setFirstOpen(false), []);
  const [blocks, setBlocks] = useState<Block[]>(saved?.blocks ?? []);
  const [phase, setPhase] = useState<Phase>(saved ? 'done' : 'loading');
  const [error, setError] = useState('');
  const [status, setStatus] = useState(0);
  // Open tab of the guide: the title and subtitle show on the first one only.
  const [tab, setTab] = useState(0);
  const [run, setRun] = useState(0);
  const [gid] = useState(() => saved?.id ?? crypto.randomUUID());
  // "About you" is offered at the end of a guide until it is filled in or put off (design system: ProfileOffer).
  const [offerProfile, setOfferProfile] = useState(false);
  useEffect(() => {
    setOfferProfile(!hasProfile() && !profileOfferSeen()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  // A fresh stream starts from empty blocks and 'loading': the initial state, or retry() below resets it.
  const retry = () => {
    setBlocks([]);
    setTab(0);
    setPhase('loading');
    setError('');
    setRun((r) => r + 1);
  };

  useEffect(() => {
    if (saved && run === 0) return;
    const ctrl = new AbortController();
    let got: Block[] = expert ? [expertNote(t())] : [];
    streamGuide(
      request,
      answers,
      (e) => {
        if (e.kind === 'block') {
          got.push(e.block);
          setBlocks([...got]);
          setPhase('streaming');
        } else if (e.kind === 'done') {
          // Output rails: the blocks this mode requires are checked in code, missing ones added (src/lib/rails.ts).
          const railed = applyRails(got, { urgent, expert, firstActions }, t());
          if (railed.added.length) {
            console.warn('[guide] rails added missing blocks:', railed.added.join(', '));
            got = railed.blocks;
            setBlocks([...got]);
          }
          setPhase('done');
          saveGuide({ id: gid, request, answers, blocks: got, at: Date.now(), detailed, expert });
        } else {
          setError(e.message);
          setPhase('error');
          if (got.length > 3) saveGuide({ id: gid, request, answers, blocks: got, at: Date.now(), detailed, expert });
        }
      },
      ctrl.signal,
      detailed,
      urgent,
      expert,
    ).catch((err) => {
      if (ctrl.signal.aborted) return;
      setError((err as Error).message);
      setPhase('error');
    });
    return () => ctrl.abort();
  }, [request, answers, saved, run, detailed, urgent, expert, firstActions, gid]);

  useEffect(() => {
    if (phase !== 'loading') return;
    // four status lines (s.status), then it holds on the last
    const t = setInterval(() => setStatus((n) => Math.min(n + 1, 3)), 1800);
    return () => clearInterval(t);
  }, [phase]);

  // Follow-up round: fetched as soon as the guide is done, so the offer can say how many questions the model chose
  // (1-3) and opens instantly. Not offered on the detailed version.
  const [more, setMore] = useState<Questions | 'loading' | 'error' | null>(null);
  const [wantMore, setWantMore] = useState(false);
  useEffect(() => {
    if (phase !== 'done' || detailed) return;
    const ctrl = new AbortController();
    setMore('loading'); // eslint-disable-line react-hooks/set-state-in-effect -- starts the request below
    fetchQuestions(request, { deeper: true, answers, signal: ctrl.signal })
      .then((q) => setMore(q.questions.length ? q : 'error'))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        console.error('[guide] follow-up questions failed', err);
        setMore('error');
      });
    return () => ctrl.abort();
  }, [phase, detailed, request, answers]);
  const snapshot = (): SavedGuide => ({ id: gid, request, answers, blocks, at: Date.now(), detailed, expert });
  // Tapped before the questions arrived: open them the moment they do.
  useEffect(() => {
    if (wantMore && more && typeof more === 'object') onDeeper(more, snapshot());
  });

  const meta = blocks.find((b): b is BlockOf<'meta'> => b.type === 'meta');
  const body = blocks.filter((b) => b.type !== 'meta');
  const writing = phase === 'loading' || phase === 'streaming';
  const end = (
    <>
      {phase === 'done' && !detailed && more !== 'error' && (
        <section className="panel deeper m-enter" aria-live="polite">
          <div>
            <b>{s.deeperTitle}</b>
            <p className="cap">
              {more && typeof more === 'object' ? s.deeperText(more.questions.length) : s.deeperTextLoading}
            </p>
          </div>
          <button
            className="btn has-ic"
            aria-busy={wantMore}
            disabled={wantMore}
            onClick={() => (more && typeof more === 'object' ? onDeeper(more, snapshot()) : setWantMore(true))}
          >
            {wantMore ? <span className="spin" aria-hidden="true" /> : <Icon name="sparkle" />}
            {more && typeof more === 'object' ? s.answerMore(more.questions.length) : s.askMore}
          </button>
        </section>
      )}

      {phase === 'done' && profileSaved && (
        <p className="cap profile-saved m-enter" role="status">
          <Icon name="check-bold" size={18} /> {s.profileSaved}
        </p>
      )}
      {phase === 'done' && !profileSaved && offerProfile && (
        <section className="panel profile-offer m-enter">
          <div className="fit-head">
            <Icon name="user-circle" size={32} />
            <div>
              <b>{s.profileOfferTitle}</b>
              <p className="cap">{s.profileOfferText(s.profileQs.length)}</p>
            </div>
          </div>
          <div className="row">
            <button className="btn" onClick={() => onProfile(snapshot())}>
              {s.fillIn}
            </button>
            <button
              className="btn sec"
              onClick={() => {
                dismissProfileOffer();
                setOfferProfile(false);
              }}
            >
              {s.notNow}
            </button>
          </div>
        </section>
      )}

      {phase === 'done' && (
        <section className="panel fit m-enter">
          <div className="fit-head">
            <Logo size={48} />
            <div>
              <b>{s.fitTitle}</b>
              <p className="cap">{s.fitText}</p>
            </div>
          </div>
          <div className="row">
            <button className="btn sec" onClick={() => onRefine('Make it simpler and shorter, fewer terms')}>
              {s.simpler}
            </button>
            <button className="btn sec has-ic" onClick={onHome}>
              <Icon name="pencil-simple" /> {s.newGuide}
            </button>
          </div>
          <p className="cap disclaimer">{s.disclaimer}</p>
        </section>
      )}
    </>
  );

  return (
    <GuideIdContext.Provider value={gid}>
      <main className="wrap guide">
        <ReadProgress />
        <div className="topbar">
          <button className="navbtn" aria-label={s.newGuide} onClick={onHome}>
            <Icon name="arrow-left-bold" size={22} />
          </button>
          <p className="topbar-req" title={request}>
            {request}
          </p>
        </div>

        {/* Title and subtitle belong to the first tab only (user 2026-12-08): later tabs start with their section. */}
        {tab === 0 && (
          <header className="g-head m-enter">
            {meta ? (
              <>
                <h1 className="g-title rb">{meta.title}</h1>
                <p className="sub rb">{meta.subtitle}</p>
              </>
            ) : (
              <>
                <i className="skel-line" style={{ height: 34, width: '85%', marginTop: 8 }} />
                <i className="skel-line" style={{ height: 16, width: '60%', marginTop: 14 }} />
              </>
            )}
          </header>
        )}

        {/* A slim status pill while writing: what is happening, without pushing the text down. */}
        {writing && (
          <div className="writing-pill m-fade" role="status">
            <Logo size={22} busy />
            <span key={meta ? 'meta' : status} className="m-fade">
              {meta ? s.writingGuide : `${s.status[status]}…`}
            </span>
          </div>
        )}
        {phase === 'loading' && (
          <>
            <SkelCard />
            <SkelCard />
          </>
        )}

        {phase === 'error' && (
          <div className="panel notice m-enter" role="alert">
            <Icon name="warning" size={22} />
            <div>
              <b>{error}</b>
              <p className="cap">{blocks.length ? s.keptAbove : s.keptAnswers}</p>
            </div>
            <button className="btn" onClick={retry}>
              <Icon name="arrow-clockwise" /> Try again
            </button>
          </div>
        )}

        <GuideSections body={body} writing={writing} end={end} onTab={setTab} />
      </main>
      {firstActions && firstOpen && (
        <SafetyPopup title={s.staySafe} onClose={closeFirst} call>
          <p>{firstActions}</p>
        </SafetyPopup>
      )}
    </GuideIdContext.Provider>
  );
}

/** Thin reading progress line at the very top: on a phone it tells how much of a long guide is left. */
function ReadProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        ref.current?.style.setProperty('--p', String(h > 0 ? Math.min(scrollY / h, 1) : 0));
      });
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <div className="readbar m-bar" ref={ref} aria-hidden="true">
      <i />
    </div>
  );
}
