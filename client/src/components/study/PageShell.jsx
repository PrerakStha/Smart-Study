import { Link } from 'react-router-dom';

export default function PageShell({ children, width = 'max-w-3xl' }) {
  return <main className={`mx-auto ${width} px-6 py-10`}>{children}</main>;
}

export function BackLink({ to = '/workspace', children = 'Back to workspace' }) {
  return (
    <Link to={to} className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 py-16 text-sm text-zinc-400" role="status">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" />
      {label}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-400/30 bg-red-400/10 p-6">
      <p className="text-sm text-red-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-line px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/5"
        >
          Try again
        </button>
      )}
    </div>
  );
}

// "Nothing here" state, e.g. the user didn't tick Quiz when uploading
export function EmptyBlock({ title, text, children }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-8 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-zinc-400">{text}</p>
      {children}
    </div>
  );
}