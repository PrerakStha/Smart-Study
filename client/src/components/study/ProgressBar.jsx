
export default function ProgressBar({ value = 0, max = 100, label = 'Progress' }) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const safeMax = Number.isFinite(Number(max)) ? Number(max) : 0;

  const percentage =
    safeMax > 0
      ? Math.min(100, Math.max(0, Math.round((safeValue / safeMax) * 100)))
      : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-brand transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
