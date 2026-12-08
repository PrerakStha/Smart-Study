import { useEffect, useRef } from 'react';
import ProgressBar from '../study/ProgressBar';

const LETTERS = ['A', 'B', 'C', 'D'];
const KEY_TO_INDEX = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function optionClass(state) {
  switch (state) {
    case 'correct':
      return 'border-emerald-400/60 bg-emerald-500/10 text-white';
    case 'wrong':
      return 'border-red-400/60 bg-red-500/10 text-white';
    case 'dim':
      return 'border-line bg-card text-zinc-500';
    default:
      return 'border-line bg-card text-zinc-200 hover:border-brand/60 hover:bg-brand/5';
  }
}

export default function QuestionCard({ question, index, total, selected, onSelect, onNext, secondsLeft }) {
  const answered = selected !== null;
  const isCorrect = answered && selected === question.correctIndex;
  const isLast = index + 1 === total;
  const nextRef = useRef(null);

  // Keyboard: press A-D or 1-4 to answer
  useEffect(() => {
    if (answered) return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = KEY_TO_INDEX[e.key.toLowerCase()];
      if (idx !== undefined && idx < question.options.length) onSelect(idx);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, question, onSelect]);

  // After answering, move focus to "Next" so Enter continues
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-zinc-400">
        <span>
          Question {index + 1} of {total}
        </span>
        {secondsLeft !== null && (
          <span
            aria-label="Time left"
            className={`font-mono text-base ${secondsLeft <= 60 ? 'text-amber-300' : 'text-zinc-300'}`}
          >
            {formatTime(secondsLeft)}
          </span>
        )}
      </div>
      <ProgressBar value={index + (answered ? 1 : 0)} max={total} label="Quiz progress" />

      <h2 className="mb-6 mt-8 text-2xl font-semibold leading-snug">{question.questionText}</h2>

      <div className="space-y-3">
        {question.options.map((option, i) => {
          let state = 'idle';
          if (answered) {
            if (i === question.correctIndex) state = 'correct';
            else if (i === selected) state = 'wrong';
            else state = 'dim';
          }
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              aria-disabled={answered}
              className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left text-sm transition ${optionClass(
                state
              )} ${answered ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-field text-xs font-bold text-zinc-300">
                {LETTERS[i]}
              </span>
              <span className="flex-1">{option}</span>
              {state === 'correct' && <span className="text-xs font-semibold text-emerald-400">Correct answer</span>}
              {state === 'wrong' && <span className="text-xs font-semibold text-red-400">Your answer</span>}
            </button>
          );
        })}
      </div>

      <div role="status" aria-live="polite">
        {answered && (
          <div
            className={`mt-6 rounded-xl border p-4 text-sm ${
              isCorrect ? 'border-emerald-400/30 bg-emerald-500/10' : 'border-red-400/30 bg-red-500/10'
            }`}
          >
            <p className={`font-semibold ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
              {isCorrect ? 'Correct!' : 'Not quite.'}
            </p>
            <p className="mt-1.5 leading-relaxed text-zinc-300">{question.explanation}</p>
          </div>
        )}
      </div>

      {answered && (
        <button
          ref={nextRef}
          type="button"
          onClick={onNext}
          className="mt-6 w-full rounded-lg bg-brand py-3.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
        >
          {isLast ? 'See results' : 'Next question'}
        </button>
      )}
    </div>
  );
}