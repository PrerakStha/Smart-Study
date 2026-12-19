const TZ = 'Asia/Kathmandu';
const DAY = 24 * 60 * 60 * 1000;

const dayKey = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(date);

// Number of days in a row (ending today, or yesterday) with any study activity
export function computeStreak(dates, now = new Date()) {
  const days = new Set(dates.map((d) => dayKey(new Date(d))));

  let cursor = now.getTime();
  if (!days.has(dayKey(new Date(cursor)))) cursor -= DAY; // nothing yet today: streak can still be alive

  let streak = 0;
  while (days.has(dayKey(new Date(cursor)))) {
    streak += 1;
    cursor -= DAY;
  }
  return streak;
}