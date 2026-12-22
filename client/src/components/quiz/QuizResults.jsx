import { Link } from 'react-router-dom';
import { formatTime } from './QuestionCard';

const LETTERS = ['A', 'B', 'C', 'D'];

function verdict(pct) {
  if (pct >= 80) return 'Great work!';
  if (pct >= 50) return 'Good effort, keep going.';
  return 'Keep practising, you’ll get there.';
}

// attempt = { totalScore, total, timeTaken, timedOut, answers: [{ questionId, topic, selectedIndex, correct }] }
// saveStatus / onRetrySave / historyTo are optional: they show whether the result reached the server (FR15)
export default function QuizResults({
  attempt,
  questions,
  onRetry,
  saveStatus = 'idle',
  onRetrySave,
  historyTo,
}) {
  const pct = Math.round((attempt.totalScore / attempt.total) * 100);

  // Per-topic accuracy, weakest first (a preview of the dashboard's weak topics)
  const byTopic = {};
  attempt.answers.forEach((a) => {
    byTopic[a.topic] ??= { topic: a.topic, correct: 0, total: 0 };
    byTopic[a.topic].total += 1;
    if (a.correct) byTopic[a.topic].correct += 1;
  });
  const topics = Object.values(byTopic).sort((a, b) => a.correct / a.total - b.correct / b.total);

  const missed = attempt.answers
    .map((a, i) => ({ ...a, question: questions[i] }))
    .filter((a) => !a.correct);

  return (
    <div>
      <div className="rounded-2xl border border-line bg-card p-8 text-center">
        <p className="text-sm text-zinc-400">{attempt.timedOut ? 'Time’s up! Your result' : 'Your result'}</p>
        <p className="mt-2 text-6xl font-bold">
          {attempt.totalScore}
          <span className="text-3xl text-zinc-500">/{attempt.total}</span>
        </p>
        <p className="mt-2 text-xl font-semibold text-brand">{pct}%</p>
        <p className="mt-3 text-zinc-300">{verdict(pct)}</p>
        <p className="mt-1 text-sm text-zinc-500">Time taken: {formatTime(attempt.timeTaken)}</p>
      </div>

      <section className="mt-5 rounded-2xl border border-line bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">By topic</h2>
        <ul className="space-y-4">
          {topics.map((t) => {
            const topicPct = Math.round((t.correct / t.total) * 100);
            return (
              <li key={t.topic}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{t.topic}</span>
                  <span className="text-zinc-400">
                    {t.correct}/{t.total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full ${topicPct >= 70 ? 'bg-emerald-400' : topicPct >= 40 ? 'bg-amber-400' : 'bg-red-400'}`}
                    style={{ width: `${topicPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {missed.length > 0 && (
        <section className="mt-5 rounded-2xl border border-line bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Review your mistakes ({missed.length})</h2>
          <ul className="space-y-6">
            {missed.map((m) => (
              <li key={m.questionId} className="text-sm">
                <p className="font-medium">{m.question.questionText}</p>
                <p className="mt-2 text-red-300">
                  Your answer:{' '}
                  {m.selectedIndex === null
                    ? 'No answer'
                    : `${LETTERS[m.selectedIndex]}. ${m.question.options[m.selectedIndex]}`}
                </p>
                <p className="mt-1 text-emerald-300">
                  Correct answer: {LETTERS[m.question.correctIndex]}. {m.question.options[m.question.correctIndex]}
                </p>
                <p className="mt-2 leading-relaxed text-zinc-400">{m.question.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {saveStatus !== 'idle' && (
        <div role="status" aria-live="polite" className="mt-5 rounded-xl border border-line bg-card px-5 py-4 text-sm">
          {saveStatus === 'saving' && <p className="text-zinc-400">Saving your result…</p>}
          {saveStatus === 'saved' && (
            <p className="text-emerald-300">
              Result saved to your history.{' '}
              {historyTo && (
                <Link to={historyTo} className="text-brand underline underline-offset-4">
                  View history
                </Link>
              )}
            </p>
          )}
          {saveStatus === 'error' && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-amber-300">We couldn’t save this result.</p>
              {onRetrySave && (
                <button
                  type="button"
                  onClick={onRetrySave}
                  className="rounded-md border border-line px-3 py-1.5 text-xs font-medium transition hover:bg-white/5"
                >
                  Try saving again
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-surface transition hover:bg-brand-hover"
        >
          Try again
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
