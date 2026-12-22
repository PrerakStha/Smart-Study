import { Link } from 'react-router-dom';

const barColor = (wrong) => (wrong >= 50 ? 'bg-red-400' : wrong >= 25 ? 'bg-amber-400' : 'bg-brand');

// topics = weakTopics from GET /profile/stats: [{ topic, total, correct, accuracy }]
// Shows how often you got each one wrong, worst first (FR18)
export default function WeakTopics({ topics, hasAttempts }) {
  return (
    <>
      {topics.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">
          {hasAttempts
            ? 'No weak topics. You’re getting everything right so far.'
            : 'Take a quiz and the topics you find hardest will show up here.'}
        </p>
      ) : (
        <>
          <ul className="mt-6 space-y-4">
            {topics.map((t) => {
              const wrong = 100 - t.accuracy;
              return (
                <li key={t.topic}>
                  <div className="mb-1.5 flex justify-between gap-3 text-sm">
                    <span className="truncate">{t.topic}</span>
                    <span className="shrink-0 text-zinc-400">{wrong}% wrong</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-field">
                    <div className={`h-2 rounded-full ${barColor(wrong)}`} style={{ width: `${wrong}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <Link
            to="/practice"
            className="mt-6 block rounded-lg bg-brand/15 px-4 py-3 text-center text-sm font-semibold text-brand transition hover:bg-brand/25"
          >
            Practice weak topics
          </Link>
        </>
      )}
    </>
  );
}
