const W = 400;
const H = 170;
const PAD = { l: 34, r: 12, t: 12, b: 26 };

const short = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// "Score over time": your last 12 quiz results, oldest to newest.
// attempts = GET /quiz-attempts (newest first)
export default function ScoreTrend({ attempts }) {
  const points = [...attempts].slice(0, 12).reverse();

  if (points.length === 0) {
    return <p className="mt-6 text-sm text-zinc-500">Take a quiz and your scores will be charted here.</p>;
  }

  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const x = (i) => PAD.l + (points.length === 1 ? innerW / 2 : (i * innerW) / (points.length - 1));
  const y = (value) => PAD.t + (1 - value / 100) * innerH;

  const line = points.map((p, i) => `${x(i)},${y(p.percentage)}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <div className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Score trend over your last ${points.length} ${points.length === 1 ? 'quiz' : 'quizzes'}: from ${first.percentage}% to ${last.percentage}%`}
        className="h-44 w-full"
      >
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#2e3342" strokeWidth="1" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#71717a">
              {v}
            </text>
          </g>
        ))}

        {points.length > 1 && <polyline points={line} fill="none" stroke="#8587ef" strokeWidth="2.5" strokeLinejoin="round" />}

        {points.map((p, i) => (
          <circle key={p.id} cx={x(i)} cy={y(p.percentage)} r="4" fill="#8587ef">
            <title>{`${p.percentage}% on ${short(p.createdAt)}`}</title>
          </circle>
        ))}

        <text x={x(0)} y={H - 6} textAnchor={points.length === 1 ? 'middle' : 'start'} fontSize="10" fill="#71717a">
          {short(first.createdAt)}
        </text>
        {points.length > 1 && (
          <text x={x(points.length - 1)} y={H - 6} textAnchor="end" fontSize="10" fill="#71717a">
            {short(last.createdAt)}
          </text>
        )}
      </svg>
    </div>
  );
}
