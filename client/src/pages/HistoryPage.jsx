import { Link } from 'react-router-dom';
import { getStudyHistory } from '../api/history.api';
import { useRequest } from '../hooks/useRequest';
import PageShell, { LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';

const when = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// Every topic the student has revised: summary reading and quiz marks
export default function HistoryPage() {
  const { loading, error, data: history, reload } = useRequest(getStudyHistory);

  return (
    <PageShell>
      <h1 className="text-3xl font-bold">Study history</h1>
      <p className="mb-8 mt-3 text-sm text-zinc-400">The topics you revised and the marks you got.</p>


      {loading && <LoadingBlock label="Loading your history…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}

      {!loading && !error && history.length === 0 && (
        <EmptyBlock title="Nothing here yet" text="Read a summary or finish a quiz and it will show up here." />
      )}

      {!loading && !error && history.length > 0 && (
        <ul className="space-y-4">
          {history.map((t) => (
            <li key={t.documentId} className="rounded-2xl border border-line bg-card p-5">
              <h2 className="break-words text-lg font-semibold">{t.topic}</h2>
              <p className="mt-1 text-xs text-zinc-400">Last studied {when(t.lastStudiedAt)}</p>

              <p className="mt-4 text-sm text-zinc-300">

                {t.summaryReads.length > 0 ? (
                  <>
                    Summary read on {t.summaryReads.length} {t.summaryReads.length === 1 ? 'day' : 'days'}, last on{' '}
                    {when(t.summaryReads[0])}.{' '}
                    <Link to={`/documents/${t.documentId}/summary`} className="text-brand hover:underline">
                      Read again
                    </Link>
                  </>
                ) : (
                  'Summary not read yet.'
                )}
              </p>

              {t.attempts.length === 0 ? (
                <p className="mt-2 text-sm text-zinc-500">No quiz taken yet.</p>
              ) : (

                <ul className="mt-3 divide-y divide-line border-t border-line">
                  {t.attempts.map((a) => (
                    <li key={a.id}>
                      <Link to={`/attempts/${a.id}`} className="flex justify-between gap-4 py-2.5 text-sm hover:text-brand">
                        <span className="text-zinc-400">{when(a.createdAt)}</span>
                        <span className="font-semibold">
                          {a.score}/{a.total} ({a.percentage}%)
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

      )}
    </PageShell>
  );
}