import { useCallback, useEffect, useRef, useState } from 'react';
import { getProfileStats } from '../api/profile.api';
import { getStudyStreak } from '../api/progress.api';
import { listQuizAttempts } from '../api/quizAttempts.api';

// Everything the dashboard's "study progress" section needs, loaded in parallel.
// Stats are required; the streak and the attempt list are optional extras, so if
// they fail the rest of the section still shows.
export function useProgress() {
  const [state, setState] = useState({ loading: true, error: '', stats: null, streak: null, attempts: [] });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const mine = ++requestId.current;
    setState({ loading: true, error: '', stats: null, streak: null, attempts: [] });

    const [stats, streak, attempts] = await Promise.allSettled([
      getProfileStats(),
      getStudyStreak(),
      listQuizAttempts(),
    ]);
    if (mine !== requestId.current) return;

    if (stats.status === 'rejected') {
      setState({
        loading: false,
        error: stats.reason?.response?.data?.message || 'Could not load your progress.',
        stats: null,
        streak: null,
        attempts: [],
      });
      return;
    }
    setState({
      loading: false,
      error: '',
      stats: stats.value,
      streak: streak.status === 'fulfilled' ? streak.value : null,
      attempts: attempts.status === 'fulfilled' ? attempts.value : [],
    });
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { ...state, reload: load };
}
