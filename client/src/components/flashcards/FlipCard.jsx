// A card that flips in 3D. Both faces are in the DOM; the hidden one is
// pushed behind with backface-visibility (the -webkit- prefix is needed by Safari).
const face = {
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
};

export default function FlipCard({ card, flipped, onFlip }) {
  return (
    <div style={{ perspective: '1200px' }}>
      <button
        type="button"
        onClick={onFlip}
        aria-label={flipped ? 'Showing the answer. Click to show the question' : 'Showing the question. Click to show the answer'}
        className="relative block h-72 w-full cursor-pointer transition-transform duration-500 motion-reduce:transition-none sm:h-80"
        style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        <span
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-brand px-8 text-center text-surface"
          style={face}
        >
          <span className="text-xs font-semibold uppercase tracking-widest opacity-70">Question</span>
          <span className="mt-4 text-2xl font-semibold leading-snug sm:text-3xl">{card.front}</span>
        </span>

        <span
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-brand/50 bg-drop px-8 text-center"
          style={{ ...face, transform: 'rotateY(180deg)' }}
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-brand">Answer</span>
          <span className="mt-4 text-xl leading-relaxed sm:text-2xl">{card.back}</span>
        </span>
      </button>
    </div>
  );
}