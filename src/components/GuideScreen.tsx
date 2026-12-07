'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Block, BlockOf, Questions } from '@/lib/schema';
import { fetchQuestions, streamGuide } from '@/lib/client';
import { saveGuide, type SavedGuide } from '@/lib/store';
import { GuideSections, SkelCard } from './GuideSections';
import { GuideIdContext } from './guide-context';
import { Icon } from './Icon';
import { Logo } from './Logo';

/* What the person reads while the first words are on their way: proof that their answers are being used. */
const STATUS = ['Reading your answers', 'Choosing what to explain with pictures', 'Planning the sections', 'Writing'];

type Phase = 'loading' | 'streaming' | 'done' | 'error';

export function GuideScreen({
  request,
  answers,
  saved,
  detailed,
  onHome,
  onRefine,
  onDeeper,
}: {
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  /** This is already the detailed version (after the follow-up round): no further round is offered. */
  detailed: boolean;
  onHome: () => void;
  onRefine: (note: string) => void;
  /** Opens the follow-up round with its questions and this guide to come back to. */
  onDeeper: (data: Questions, from: SavedGuide) => void;
}) {
  const [blocks, setBlocks] = useState<Block[]>(saved?.blocks ?? []);
  const [phase, setPhase] = useState<Phase>(saved ? 'done' : 'loading');
  const [error, setError] = useState('');
  const [status, setStatus] = useState(0);
  const [run, setRun] = useState(0);
  const [gid] = useState(() => saved?.id ?? crypto.randomUUID());

  // A fresh stream starts from empty blocks and 'loading': the initial state, or retry() below resets it.
  const retry = () => {
    setBlocks([]);
    setPhase('loading');
    setError('');
    setRun((r) => r + 1);
  };

  useEffect(() => {
    if (saved && run === 0) return;
    const ctrl = new AbortController();
    const got: Block[] = [];
    streamGuide(
      request,
      answers,
      (e) => {
        if (e.kind === 'block') {
          got.push(e.block);
          setBlocks([...got]);
          setPhase('streaming');
        } else if (e.kind === 'done') {
          setPhase('done');
          saveGuide({ id: gid, request, answers, blocks: got, at: Date.now(), detailed });
        } else {
          setError(e.message);
          setPhase('error');
          if (got.length > 3) saveGuide({ id: gid, request, answers, blocks: got, at: Date.now(), detailed });
        }
      },
      ctrl.signal,
      detailed,
    ).catch((err) => {
      if (ctrl.signal.aborted) return;
      setError((err as Error).message);
      setPhase('error');
    });
    return () => ctrl.abort();
  }, [request, answers, saved, run, detailed, gid]);

  useEffect(() => {
    if (phase !== 'loading') return;
    const t = setInterval(() => setStatus((s) => Math.min(s + 1, STATUS.length - 1)), 1800);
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
  const snapshot = (): SavedGuide => ({ id: gid, request, answers, blocks, at: Date.now(), detailed });
  // Tapped before the questions arrived: open them the moment they do.
  useEffect(() => {
    if (wantMore && more && typeof more === 'object') onDeeper(more, snapshot());
  });

  const meta = blocks.find((b): b is BlockOf<'meta'> => b.type === 'meta');
  const body = blocks.filter((b) => b.type !== 'meta');
  const headings = body.filter((b) => b.type === 'heading').map((b) => (b as BlockOf<'heading'>).text);
  const writing = phase === 'loading' || phase === 'streaming';
  const end = (
    <>
      {phase === 'done' && !detailed && more !== 'error' && (
        <section className="panel deeper m-enter" aria-live="polite">
          <div>
            <b>Want a more detailed guide?</b>
            <p className="cap">
              {more && typeof more === 'object'
                ? `Answer ${more.questions.length} more ${more.questions.length === 1 ? 'question' : 'questions'} about what is still open, and get a deeper version written for you.`
                : 'A few more questions about what is still open, and a deeper version written for you.'}
            </p>
          </div>
          <button
            className="btn has-ic"
            aria-busy={wantMore}
            disabled={wantMore}
            onClick={() => (more && typeof more === 'object' ? onDeeper(more, snapshot()) : setWantMore(true))}
          >
            {wantMore ? <span className="spin" aria-hidden="true" /> : <Icon name="sparkle" />}
            {more && typeof more === 'object' ? `Answer ${more.questions.length} more` : 'Ask me more'}
          </button>
        </section>
      )}

      {phase === 'done' && (
        <section className="panel fit m-enter">
          <div className="fit-head">
            <Logo size={48} />
            <div>
              <b>Did this fit your situation?</b>
              <p className="cap">Ask for a different take. Your answers stay the same.</p>
            </div>
          </div>
          <div className="row">
            <button className="btn sec" onClick={() => onRefine('Make it simpler and shorter, fewer terms')}>
              Simpler
            </button>
            <button className="btn sec has-ic" onClick={onHome}>
              <Icon name="pencil-simple" /> New guide
            </button>
          </div>
          <p className="cap disclaimer">
            Written by AI from your answers. For anything risky, double-check with a professional.
          </p>
        </section>
      )}
    </>
  );

  return (
    <GuideIdContext.Provider value={gid}>
      <main className="wrap guide">
        <ReadProgress />
        <div className="topbar">
          <button className="navbtn" aria-label="New guide" onClick={onHome}>
            <Icon name="arrow-left-bold" size={22} />
          </button>
          <p className="topbar-req" title={request}>
            {request}
          </p>
        </div>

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

        {/* A slim status pill while writing: what is happening, without pushing the text down. */}
        {writing && (
          <div className="writing-pill m-fade" role="status">
            <Logo size={22} busy />
            <span key={meta ? headings.length : status} className="m-fade">
              {meta?.sections.length
                ? `Writing section ${Math.min(Math.max(headings.length, 1), meta.sections.length)} of ${meta.sections.length}`
                : `${STATUS[status]}…`}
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
              <p className="cap">
                {blocks.length ? 'What arrived is kept above.' : 'Your answers are kept, so retrying takes one tap.'}
              </p>
            </div>
            <button className="btn" onClick={retry}>
              <Icon name="arrow-clockwise" /> Try again
            </button>
          </div>
        )}

        <GuideSections body={body} writing={phase === 'streaming'} end={end} />
      </main>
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
