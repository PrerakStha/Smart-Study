import { Link } from 'react-router-dom';
import { useDocuments } from '../hooks/useDocuments';
import PageShell, { LoadingBlock, ErrorBlock, EmptyBlock } from '../components/study/PageShell';

const CONFIG = {
  quiz: {
    title: 'Quizzes',
    intro: 'Pick a document and test yourself.',
    has: (d) => d.questionCount > 0,
    label: (d) => `${d.questionCount} questions`,
    action: 'Start quiz',
    path: (d) => `/documents/${d.id}/quiz`,
    secondary: (d) => ({ label: 'History', to: `/documents/${d.id}/attempts` }),
    emptyTitle: 'No quizzes yet',
    emptyText: 'Upload some notes and tick Quiz to generate your first one.',
  },
  flashcards: {
    title: 'Flashcards',
    intro: 'Pick a document and review its cards.',
    has: (d) => d.flashcardCount > 0,
    label: (d) => `${d.flashcardCount} cards`,
    action: 'Study cards',
    path: (d) => `/documents/${d.id}/flashcards`,
    emptyTitle: 'No flashcards yet',
    emptyText: 'Upload some notes and tick Flashcards to generate your first deck.',
  },
};

export default function StudyListPage({ kind }) {
  const cfg = CONFIG[kind];
  const { documents, loading, error } = useDocuments();
  const items = documents.filter((d) => d.status === 'ready' && cfg.has(d));

  return (
    <PageShell>
      <h1 className="text-3xl font-bold">{cfg.title}</h1>
      <p className="mb-8 mt-3 text-sm text-zinc-400">{cfg.intro}</p>

      {loading && <LoadingBlock label="Loading your documents…" />}
      {!loading && error && <ErrorBlock message={error} />}

      {!loading && !error && items.length === 0 && (
        <EmptyBlock title={cfg.emptyTitle} text={cfg.emptyText}>
          <Link
            to="/workspace"
            className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-surface transition hover:bg-brand-hover"
          >
            Upload notes
          </Link>
        </EmptyBlock>
      )}

      {!loading && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((d) => {
            const secondary = cfg.secondary?.(d);
            return (
              <li key={d.id} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-field text-[0.65rem] font-bold text-zinc-400">
                  {d.fileType.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{d.fileName}</p>
                  <p className="mt-1 text-xs text-zinc-400">{cfg.label(d)}</p>
                </div>
                {secondary && (
                  <Link
                    to={secondary.to}
                    className="shrink-0 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
                  >
                    {secondary.label}
                  </Link>
                )}
                <Link
                  to={cfg.path(d)}
                  className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-surface transition hover:bg-brand-hover"
                >
                  {cfg.action}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
