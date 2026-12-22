import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFlashcardDeck } from '../hooks/useFlashcardDeck';
import { resetFlashcardProgress, setFlashcardProgress } from '../api/progress.api';
import { shuffle } from '../utils/shuffle';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import ProgressBar from '../components/study/ProgressBar';
import FlipCard from '../components/flashcards/FlipCard';

const FLIP_BACK_MS = 250; // wait for the card to turn back before showing the next one

// The page says 'got' / 'learning'; the API says 'mastered' / 'learning'
const FROM_API = { mastered: 'got', learning: 'learning' };
const TO_API = { got: 'mastered', learning: 'learning' };

// Two-step button so progress isn't wiped by one stray click
function ResetProgress({ onConfirm }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="text-xs text-zinc-500 underline underline-offset-4 transition hover:text-zinc-300"
      >
        Reset saved progress
      </button>
    );
  }

  return (
    <div role="group" aria-label="Confirm reset" className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-zinc-300">Clear saved progress for this deck?</span>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onConfirm();
          setBusy(false);
          setAsking(false);
        }}
        className="rounded-md bg-red-500/80 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
      >
        {busy ? 'Resetting…' : 'Yes, reset'}
      </button>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="rounded-md border border-line px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/5"
      >
        Cancel
      </button>
    </div>
  );
}

function Deck({ documentId, cards, fileName }) {
  const [deck, setDeck] = useState(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // cardId -> 'got' | 'learning', starting from what was saved last time (FR16)
  const [marks, setMarks] = useState(() =>
    Object.fromEntries(cards.filter((c) => FROM_API[c.status]).map((c) => [c.id, FROM_API[c.status]]))
  );
  const [saveError, setSaveError] = useState('');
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
    // Saved in the background; the deck keeps moving even if the request fails
    setFlashcardProgress(card.id, TO_API[status])
      .then(() => setSaveError(''))
      .catch(() => setSaveError('We couldn’t save your last answer. Your progress may be lost if you leave.'));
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

  // Keeps your marks by default, so the counts always match what's saved
  const resetTo = (nextDeck, nextMarks = marks) => {
    clearTimeout(timer.current);
    setDeck(nextDeck);
    setMarks(nextMarks);
    setI(0);
    setFlipped(false);
  };

  const handleReset = async () => {
    try {
      await resetFlashcardProgress(documentId);
      setSaveError('');
      resetTo(cards, {});
    } catch {
      setSaveError('We couldn’t reset your progress. Please try again.');
    }
  };

  const errorBanner = saveError && (
    <p role="alert" className="mb-4 rounded-lg border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-200">
      {saveError}
    </p>
  );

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
        <div className="mt-6 text-left">{errorBanner}</div>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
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
        <div className="mt-6">
          <ResetProgress onConfirm={handleReset} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-medium text-brand">Flashcards</p>
      <h1 className="mb-6 mt-1 break-words text-2xl font-bold">{fileName}</h1>

      {errorBanner}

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
          onClick={() => resetTo(shuffle(deck))}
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

      <div className="mt-8 border-t border-line pt-5">
        <ResetProgress onConfirm={handleReset} />
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  const { id } = useParams();
  const { loading, error, data, reload } = useFlashcardDeck(id);

  return (
    <PageShell>
      <BackLink />
      {loading && <LoadingBlock label="Loading flashcards…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}
      {!loading && !error && data.cards.length === 0 && (
        <EmptyBlock
          title="No flashcards for this document"
          text="Flashcards weren’t selected when this file was uploaded. Upload it again and tick Flashcards to get some."
        >
          <Link to="/workspace" className="mt-5 inline-block text-sm text-brand hover:underline">
            Go to workspace
          </Link>
        </EmptyBlock>
      )}
      {!loading && !error && data.cards.length > 0 && (
        <Deck key={id} documentId={id} cards={data.cards} fileName={data.document.fileName} />
      )}
    </PageShell>
  );
}
