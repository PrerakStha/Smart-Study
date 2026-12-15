import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMaterial } from '../hooks/useMaterial';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import ProgressBar from '../components/study/ProgressBar';
import FlipCard from '../components/flashcards/FlipCard';

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const FLIP_BACK_MS = 250; // wait for the card to turn back before showing the next one

function Deck({ cards, fileName }) {
  const [deck, setDeck] = useState(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState({}); // cardId -> 'got' | 'learning'  (kept in memory for now)
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const finished = i >= deck.length;
  const card = deck[i];
  const got = deck.filter((c) => marks[c.id] === 'got').length;
  const learning = deck.filter((c) => marks[c.id] === 'learning').length;

  // If the card is showing its answer, turn it back first so the next card
  // never flashes the previous answer while it rotates.
  const goTo = useCallback(
    (target) => {
      clearTimeout(timer.current);
      if (flipped) {
        setFlipped(false);
        timer.current = setTimeout(() => setI(target), FLIP_BACK_MS);
      } else {
        setI(target);
      }
    },
    [flipped]
  );

  const mark = (status) => {
    setMarks((m) => ({ ...m, [card.id]: status }));
    goTo(i + 1);
  };

  // Arrow keys move between cards
  useEffect(() => {
    if (finished) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goTo(Math.min(deck.length, i + 1));
      if (e.key === 'ArrowLeft') goTo(Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, goTo, i, deck.length]);

  const resetTo = (nextDeck, nextMarks = {}) => {
    clearTimeout(timer.current);
    setDeck(nextDeck);
    setMarks(nextMarks);
    setI(0);
    setFlipped(false);
  };

  if (finished) {
    const unrated = deck.length - got - learning;
    return (
      <div className="rounded-2xl border border-line bg-card p-8 text-center">
        <p className="text-sm text-zinc-400">Deck complete</p>
        <h1 className="mt-2 text-3xl font-bold">Nice work!</h1>
        <div className="mt-6 flex justify-center gap-8 text-sm">
          <div>
            <p className="text-3xl font-bold text-emerald-400">{got}</p>
            <p className="mt-1 text-zinc-400">Got it</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-amber-300">{learning}</p>
            <p className="mt-1 text-zinc-400">Still learning</p>
          </div>
          {unrated > 0 && (
            <div>
              <p className="text-3xl font-bold text-zinc-400">{unrated}</p>
              <p className="mt-1 text-zinc-400">Skipped</p>
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {learning > 0 && (
            <button
              type="button"
              onClick={() => resetTo(deck.filter((c) => marks[c.id] === 'learning'))}
              className="rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-surface transition hover:bg-brand-hover"
            >
              Review the {learning} I’m still learning
            </button>
          )}
          <button
            type="button"
            onClick={() => resetTo(cards)}
            className="rounded-lg border border-line px-5 py-3 text-sm font-semibold transition hover:bg-white/5"
          >
            Start over
          </button>
          <Link
            to="/workspace"
            className="rounded-lg border border-line px-5 py-3 text-sm font-semibold transition hover:bg-white/5"
          >
            Back to workspace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-medium text-brand">Flashcards</p>
      <h1 className="mb-6 mt-1 break-words text-2xl font-bold">{fileName}</h1>

      <div className="mb-3 flex items-center justify-between text-sm text-zinc-400">
        <span>
          Flashcard {i + 1} of {deck.length} <span className="text-zinc-500">· click to flip</span>
        </span>
        <span>
          <span className="text-emerald-400">{got} got it</span>
          <span className="mx-2 text-zinc-600">·</span>
          <span className="text-amber-300">{learning} still learning</span>
        </span>
      </div>
      <ProgressBar value={i} max={deck.length} label="Deck progress" />

      <div className="mt-6">
        <FlipCard card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => mark('learning')}
          className="rounded-lg border border-line bg-card py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-amber-300/60 hover:bg-amber-300/10"
        >
          ✕ Still learning
        </button>
        <button
          type="button"
          onClick={() => mark('got')}
          className="rounded-lg bg-brand py-3.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
        >
          ✓ Got it
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
        <button
          type="button"
          onClick={() => goTo(Math.max(0, i - 1))}
          disabled={i === 0}
          className="rounded-md px-2 py-1 transition hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => resetTo(shuffle(deck), marks)}
          className="rounded-md px-2 py-1 transition hover:text-white"
        >
          Shuffle
        </button>
        <button
          type="button"
          onClick={() => goTo(i + 1)}
          className="rounded-md px-2 py-1 transition hover:text-white"
        >
          Skip →
        </button>
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  const { id } = useParams();
  const { loading, error, data, reload } = useMaterial(id);

  return (
    <PageShell>
      <BackLink />
      {loading && <LoadingBlock label="Loading flashcards…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}
      {!loading && !error && data.flashcards.length === 0 && (
        <EmptyBlock
          title="No flashcards for this document"
          text="Flashcards weren’t selected when this file was uploaded. Upload it again and tick Flashcards to get some."
        >
          <Link to="/workspace" className="mt-5 inline-block text-sm text-brand hover:underline">
            Go to workspace
          </Link>
        </EmptyBlock>
      )}
      {!loading && !error && data.flashcards.length > 0 && (
        <Deck key={data.document.id} cards={data.flashcards} fileName={data.document.fileName} />
      )}
    </PageShell>
  );
}