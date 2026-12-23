// GET /api/progress/streak returns `streak`, built by api/src/utils/streak.js.
// The frontend accepts the common shapes (a number, or an object with current / longest),
// so a small change on the backend doesn't break the dashboard.
export function normalizeStreak(raw) {
  if (raw === null || raw === undefined) return { current: 0, longest: 0 };
  if (typeof raw === 'number') return { current: raw, longest: raw };

  const current = Number(raw.current ?? raw.currentStreak ?? raw.days ?? raw.streak ?? 0) || 0;
  const longest = Number(raw.longest ?? raw.longestStreak ?? raw.best ?? raw.max ?? current) || current;
  return { current, longest: Math.max(longest, current) };
}
