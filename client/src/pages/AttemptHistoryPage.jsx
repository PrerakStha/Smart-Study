import { Link, useParams } from 'react-router-dom';
import { listQuizAttempts } from '../api/quizAttempts.api';
import { useRequest } from '../hooks/useRequest';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';
import { formatTime } from '../components/quiz/QuestionCard';

const when = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const pctColor = (pct) => (pct >= 70 ? 'text-emerald-400' : pct >= 40 ? 'text-amber-300' : 'text-red-400');

// Every time you took the quiz for one document (US9)
export default function AttemptHistoryPage() {
  const { id } = useParams();
  const { loading, error, data: attempts, reload } = useRequest(() => listQuizAttempts({ documentId: id }), [id]);

  const best = attempts?.length ? Math.max(...attempts.map((a) => a.percentage)) : 0;
  const average = attempts?.length ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length) : 0;

  return (
    <PageShell>
      <BackLink to="/quizzes">Back to quizzes</BackLink>
      <h1 className="text-3xl font-bold">Quiz history</h1>

      {loading && <LoadingBlock label="Loading your attempts…" />}
      {!loading && error && (
        <div className="mt-6">
          <ErrorBlock message={error} onRetry={reload} />
        </div>
      )}

      {!loading && !error && attempts.length === 0 && (
        <div className="mt-6">
          <EmptyBlock title="No attempts yet" text="Finish the quiz once and your result will show up here.">
            <Link
              to={`/documents/${id}/quiz`}
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
            >
              Take the quiz
            </Link>
          </EmptyBlock>
        </div>
      )}

      {!loading && !error && attempts.length > 0 && (
        <>
          <div className="mb-8 mt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-zinc-400">
              {attempts.length} {attempts.length === 1 ? 'attempt' : 'attempts'} · best {best}% · average {average}%
            </p>
            <Link
              to={`/documents/${id}/quiz`}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-surface transition hover:bg-brand-hover"
            >
              Take the quiz again
            </Link>
          </div>

          <ul className="space-y-3">
            {attempts.map((a) => (
              <li key={a.id}>
                <Link
                  to={`/attempts/${a.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition hover:border-brand/50"
                >
                  <div className="w-16 shrink-0 text-center">
                    <p className={`text-xl font-bold ${pctColor(a.percentage)}`}>{a.percentage}%</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {a.score} of {a.total} correct
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {when(a.createdAt)} · {formatTime(a.timeTakenSeconds)}
                    </p>
                  </div>
                  <span aria-hidden="true" className="text-zinc-500">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </PageShell>
  );
}
