// Shared label + input wrapper used by the profile forms
export const inputClass = (hasError) =>
  `w-full rounded-lg border bg-field px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-brand disabled:cursor-not-allowed disabled:opacity-60 ${
    hasError ? 'border-red-400/70' : 'border-line'
  }`;

export default function FormField({ label, htmlFor, error, hint, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm text-zinc-400">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
