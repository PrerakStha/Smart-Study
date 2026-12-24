import { useEffect, useState } from 'react';
import { getQuizAttempts } from '../../api/quizAttempt.api';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function QuizHistory({ quizId }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getQuizAttempts({ quizId, limit: 5 })
      .then((res) => {
        const data = res.data.data;
        if (active) setAttempts(Array.isArray(data) ? data.slice(0, 5) : (data.items ?? []));
      })
      .catch(() => {
        if (active) setAttempts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [quizId]);

  if (loading || attempts.length === 0) return null;

  return (
    <section className="mt-5 rounded-2xl border border-line bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold">Your previous attempts</h2>
      <ul className="divide-y divide-line">
        {attempts.map((a) => (
          <li key={a.id} className="flex items-center justify-between py-3 text-sm">
            <span className="text-zinc-400">{new Date(a.createdAt).toLocaleDateString()}</span>
            <span className="font-medium">
              {a.score}/{a.total} · {a.percentage}%
            </span>
            <span className="text-zinc-500">{formatTime(a.timeTakenSeconds)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}