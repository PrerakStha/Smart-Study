import { Link, useParams } from 'react-router-dom';
import { useMaterial } from '../hooks/useMaterial';
import PageShell, { BackLink, LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';

export default function SummaryPage() {
  const { id } = useParams();
  const { loading, error, data, reload } = useMaterial(id);

  if (loading) {
    return (
      <PageShell>
        <BackLink />
        <LoadingBlock label="Loading summary…" />
      </PageShell>
    );
  }
  if (error) {
    return (
      <PageShell>
        <BackLink />
        <ErrorBlock message={error} onRetry={reload} />
      </PageShell>
    );
  }

  const { document, summary, quiz, flashcards } = data;
  const questionCount = quiz?.questions.length ?? 0;
  const paragraphs = summary ? summary.content.split(/\n{2,}/).filter(Boolean) : [];

  return (
    <PageShell>
      <BackLink />

      <p className="text-sm font-medium text-brand">Summary</p>
      <h1 className="mt-1 break-words text-3xl font-bold">{document.fileName}</h1>

      {!summary ? (
        <div className="mt-8">
          <EmptyBlock
            title="No summary for this document"
            text="Summary wasn’t selected when this file was uploaded. Upload it again and tick Summary to get one."
          />
        </div>
      ) : (
        <>
          <section className="mt-8 rounded-2xl border border-line bg-card p-6 sm:p-8">
            <h2 className="mb-4 text-lg font-semibold">Overview</h2>
            <div className="space-y-4 leading-relaxed text-zinc-300">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section className="mt-5 rounded-2xl border border-line bg-card p-6 sm:p-8">
            <h2 className="mb-4 text-lg font-semibold">Key points</h2>
            <ul className="space-y-3">
              {summary.keyPoints.map((point, i) => (
                <li key={i} className="flex gap-3 text-zinc-300">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {(questionCount > 0 || flashcards.length > 0) && (
        <div className="mt-8 flex flex-wrap gap-3">
          {questionCount > 0 && (
            <Link
              to={`/documents/${document.id}/quiz`}
              className="rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-surface transition hover:bg-brand-hover"
            >
              Take the quiz ({questionCount} questions)
            </Link>
          )}
          {flashcards.length > 0 && (
            <Link
              to={`/documents/${document.id}/flashcards`}
              className="rounded-lg border border-line px-5 py-3 text-sm font-semibold transition hover:bg-white/5"
            >
              Study {flashcards.length} flashcards
            </Link>
          )}
        </div>
      )}
    </PageShell>
  );
}