import { Link } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';
import { normalizeStreak } from '../../utils/streak';
import ScoreTrend from './ScoreTrend';
import WeakTopics from './WeakTopics';

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

// "Study progress" section of the dashboard: quizzes taken, average score, streak, cards mastered (FR17),
// the score trend, and the weak topics (FR18)
export default function ProgressOverview() {
  const { loading, error, stats, streak, attempts, reload } = useProgress();

  if (loading) {
    return (
      <section aria-label="Study progress" className="mb-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" role="status" aria-label="Loading your progress">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-[106px] animate-pulse rounded-xl border border-line bg-panel" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section aria-label="Study progress" className="mb-6">
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-xl border border-red-400/30 bg-red-400/10 px-5 py-4">
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="rounded-md border border-line px-3 py-1.5 text-xs text-zinc-200 transition hover:bg-white/5"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const { current, longest } = normalizeStreak(streak);
  const hasAttempts = stats.quizzesTaken > 0;
  const { flashcards } = stats;

  return (
    <section aria-label="Study progress" className="mb-6">
      <h2 className="mb-4 text-lg font-semibold">Study progress</h2>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Quizzes taken" value={stats.quizzesTaken} sub={hasAttempts ? `Best score ${stats.bestScore}%` : undefined} />
        <Stat label="Average score" value={hasAttempts ? `${stats.averageScore}%` : '–'} />
        <Stat
          label="Study streak"
          value={streak === null ? '–' : `${current} ${current === 1 ? 'day' : 'days'}`}
          sub={streak !== null && longest > current ? `Longest: ${longest} days` : undefined}
        />
        <Stat label="Cards mastered" value={flashcards.mastered} sub={`of ${flashcards.total} cards`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-panel p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Score over time</h3>
            {!hasAttempts && (
              <Link to="/quizzes" className="text-xs text-brand underline underline-offset-4">
                Take a quiz
              </Link>
            )}
          </div>
          <ScoreTrend attempts={attempts} />
        </section>

        <section className="rounded-xl border border-line bg-panel p-5">
          <h3 className="font-semibold">Weak topics</h3>
          <WeakTopics topics={stats.weakTopics} hasAttempts={hasAttempts} />
        </section>
      </div>
    </section>
  );
}
