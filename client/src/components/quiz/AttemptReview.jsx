const LETTERS = ['A', 'B', 'C', 'D'];

// Every question of a saved attempt: what you picked, the right answer, and why.
// items = review[] from GET /quiz-attempts/:id
export default function AttemptReview({ items }) {
  if (items.length === 0) {
    return <p className="rounded-2xl border border-line bg-card p-6 text-sm text-zinc-400">Nothing to show here.</p>;
  }

  return (
    <ol className="space-y-5">
      {items.map((item, n) => (
        <li key={item.questionId} className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs">
            <span className="text-zinc-500">
              Question {n + 1} · {item.topic}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 font-medium ${
                item.isCorrect ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
              }`}
            >
              {item.isCorrect ? 'Correct' : item.selectedIndex === null ? 'Skipped' : 'Wrong'}
            </span>
          </div>

          <p className="font-medium leading-snug">{item.questionText}</p>

          <ul className="mt-4 space-y-2">
            {item.options.map((option, i) => {
              const isRight = i === item.correctIndex;
              const isPicked = i === item.selectedIndex;
              let style = 'border-line text-zinc-300';
              if (isRight) style = 'border-emerald-400/50 bg-emerald-500/10 text-white';
              else if (isPicked) style = 'border-red-400/50 bg-red-500/10 text-white';
              return (
                <li key={i} className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${style}`}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-field text-xs font-bold text-zinc-300">
                    {LETTERS[i]}
                  </span>
                  <span className="flex-1">{option}</span>
                  {isRight && <span className="text-xs font-semibold text-emerald-400">Correct answer</span>}
                  {isPicked && !isRight && <span className="text-xs font-semibold text-red-400">Your answer</span>}
                </li>
              );
            })}
          </ul>

          {item.explanation && <p className="mt-4 text-sm leading-relaxed text-zinc-400">{item.explanation}</p>}
        </li>
      ))}
    </ol>
  );
}
