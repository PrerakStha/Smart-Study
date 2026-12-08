const TIME_OPTIONS = [
  [0, 'No time limit'],
  [5, '5 min'],
  [10, '10 min'],
  [15, '15 min'],
];

export default function QuizIntro({ quiz, fileName, limitMin, onLimitChange, onStart }) {
  const topics = new Set(quiz.questions.map((q) => q.topic)).size;

  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <p className="text-sm font-medium text-brand">Quiz</p>
      <h1 className="mt-1 break-words text-3xl font-bold">{quiz.title}</h1>
      <p className="mt-3 text-sm text-zinc-400">
        {quiz.questions.length} questions across {topics} {topics === 1 ? 'topic' : 'topics'}, generated from{' '}
        {fileName}. You’ll see whether each answer is right straight away.
      </p>

      <p className="mb-3 mt-8 text-sm text-zinc-400">Time limit</p>
      <div role="radiogroup" aria-label="Time limit" className="flex flex-wrap gap-3">
        {TIME_OPTIONS.map(([minutes, label]) => {
          const selected = limitMin === minutes;
          return (
            <button
              key={minutes}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onLimitChange(minutes)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                selected
                  ? 'border-brand/60 bg-brand/15 text-white'
                  : 'border-line bg-app text-zinc-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onStart}
        className="mt-8 w-full rounded-lg bg-brand py-3.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
      >
        Start quiz
      </button>
    </div>
  );
}