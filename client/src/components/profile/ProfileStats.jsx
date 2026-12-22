import { useProfileStats } from '../../hooks/useProfileStats';

function Item({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-line bg-app px-4 py-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

// A summary of the account's activity (GET /profile/stats)
export default function ProfileStats() {
  const { loading, error, data: stats, reload } = useProfileStats();

  return (
    <section className="rounded-2xl border border-line bg-card p-6 sm:p-8" aria-label="Your activity">
      <h2 className="mb-6 text-lg font-semibold">Your activity</h2>

      {loading && (
        <p role="status" className="text-sm text-zinc-400">
          Loading your stats…
        </p>
      )}

      {!loading && error && (
        <div role="alert" className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="rounded-md border border-line px-3 py-1.5 text-xs text-zinc-200 transition hover:bg-white/5"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && stats && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Item
              label="Member since"
              value={
                stats.memberSince
                  ? new Date(stats.memberSince).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
                  : '–'
              }
            />
            <Item label="Documents" value={stats.documents} sub={`${stats.readyDocuments} ready`} />
            <Item label="Quizzes taken" value={stats.quizzesTaken} />
            <Item label="Average score" value={stats.quizzesTaken ? `${stats.averageScore}%` : '–'} />
            <Item label="Best score" value={stats.quizzesTaken ? `${stats.bestScore}%` : '–'} />
            <Item
              label="Cards mastered"
              value={`${stats.flashcards.mastered}/${stats.flashcards.total}`}
              sub={`${stats.flashcards.percentMastered}% of your cards`}
            />
          </div>

          {stats.weakTopics.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm text-zinc-400">Topics to work on</p>
              <ul className="flex flex-wrap gap-2">
                {stats.weakTopics.map((t) => (
                  <li key={t.topic} className="rounded-full border border-line px-3 py-1 text-xs text-zinc-300">
                    {t.topic} · {100 - t.accuracy}% wrong
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
