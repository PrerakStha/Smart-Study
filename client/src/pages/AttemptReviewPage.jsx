import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { getQuizAttempt } from '../api/quizAttempts.api';
import { useRequest } from '../hooks/useRequest';
import PageShell, { BackLink, LoadingBlock, ErrorBlock } from '../components/study/PageShell';
import AttemptReview from '../components/quiz/AttemptReview';
import { formatTime } from '../components/quiz/QuestionCard';

// One saved attempt, question by question
export default function AttemptReviewPage() {
  const { attemptId } = useParams();
  const { loading, error, data: attempt, reload } = useRequest(() => getQuizAttempt(attemptId), [attemptId]);
  const [mistakesOnly, setMistakesOnly] = useState(false);

  const backTo = attempt ? `/documents/${attempt.documentId}/attempts` : '/quizzes';
  const items = attempt ? (mistakesOnly ? attempt.review.filter((r) => !r.isCorrect) : attempt.review) : [];

  return (
    <PageShell>
      <BackLink to={backTo}>Back to history</BackLink>

      {loading && <LoadingBlock label="Loading attempt…" />}
      {!loading && error && <ErrorBlock message={error} onRetry={reload} />}

      {!loading && !error && attempt && (
        <>
          <div className="rounded-2xl border border-line bg-card p-6 text-center">
            <p className="text-sm text-zinc-400">
              {new Date(attempt.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
            <p className="mt-2 text-5xl font-bold">
              {attempt.score}
              <span className="text-2xl text-zinc-500">/{attempt.total}</span>
            </p>
            <p className="mt-1 text-lg font-semibold text-brand">{attempt.percentage}%</p>
            <p className="mt-1 text-sm text-zinc-500">Time taken: {formatTime(attempt.timeTakenSeconds)}</p>
          </div>

          <div className="mb-4 mt-8 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your answers</h2>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-400">
              <input
                type="checkbox"
                checked={mistakesOnly}
                onChange={(e) => setMistakesOnly(e.target.checked)}
                className="h-4 w-4 accent-[#8587ef]"
              />
              Mistakes only
            </label>
          </div>

          <AttemptReview items={items} />
        </>
      )}
    </PageShell>
  );
}
