'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Block, BlockOf, Questions } from '@/lib/schema';
import { fetchQuestions, streamGuide } from '@/lib/client';
import { saveGuide, type SavedGuide } from '@/lib/store';
import { GuideSections, type GuideLayout } from './GuideSections';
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
  const id = useRef(saved?.id ?? crypto.randomUUID());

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
          saveGuide({ id: id.current, request, answers, blocks: got, at: Date.now(), detailed });
        } else {
          setError(e.message);
          setPhase('error');
          if (got.length > 3) saveGuide({ id: id.current, request, answers, blocks: got, at: Date.now(), detailed });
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
  }, [request, answers, saved, run, detailed]);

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
  const snapshot = (): SavedGuide => ({ id: id.current, request, answers, blocks, at: Date.now(), detailed });
  // Tapped before the questions arrived: open them the moment they do.
  useEffect(() => {
    if (wantMore && more && typeof more === 'object') onDeeper(more, snapshot());
  });

  const meta = blocks.find((b): b is BlockOf<'meta'> => b.type === 'meta');
  const body = blocks.filter((b) => b.type !== 'meta');
  const headings = body.filter((b) => b.type === 'heading').map((b) => (b as BlockOf<'heading'>).text);
  const forYou = meta?.forYou.length
    ? meta.forYou
    : answers.filter((a) => a.question !== 'Change to the previous version').map((a) => a.answer);
  const writing = phase === 'loading' || phase === 'streaming';
  // Layout review switch (?gl=tabs|cards|toc) while the person picks one.
  const [layout, setLayout] = useState<GuideLayout>('tabs');
  useEffect(() => {
    const v = new URLSearchParams(location.search).get('gl');
    if (v === 'tabs' || v === 'cards' || v === 'toc') setLayout(v); // eslint-disable-line react-hooks/set-state-in-effect -- reads the URL once
  }, []);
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
        {forYou.length > 0 && (
          <div className="for-you">
            <span className="cap">
              <Icon name="user-focus" size={16} /> Written for you
            </span>
            <div className="chips">
              {forYou.map((f, i) => (
                <span key={i} className="chip static">
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}
        {meta ? (
          <>
            <h1 className="g-title">{meta.title}</h1>
            <p className="sub">{meta.subtitle}</p>
            <p className="cap g-time">
              <Icon name="clock" size={16} /> {meta.minutes} min read
            </p>
          </>
        ) : (
          <>
            <div className="m-skel" style={{ height: 40, width: '85%', marginTop: 8 }} />
            <div className="m-skel" style={{ height: 18, width: '65%', marginTop: 12 }} />
          </>
        )}
      </header>

      {writing && (
        <section className="panel writing m-fade" aria-live="polite">
          <Logo size={52} busy />
          <div className="writing-body">
            {meta?.sections.length ? (
              <>
                <b>Writing your guide</b>
                <ol className="outline">
                  {meta.sections.map((s, i) => {
                    const done = headings.length > i + 1;
                    const now = Math.max(headings.length, 1) === i + 1;
                    return (
                      <li key={i} className={done ? 'done' : now ? 'cur' : ''}>
                        <span className="o-dot" />
                        {s}
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <>
                <b key={status} className="m-fade">
                  {STATUS[status]}…
                </b>
                <span className="cap">Usually 20–40 seconds. Sections appear as they are written.</span>
              </>
            )}
          </div>
        </section>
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

      <GuideSections body={body} layout={layout} writing={phase === 'streaming'} end={end} />
    </main>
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
