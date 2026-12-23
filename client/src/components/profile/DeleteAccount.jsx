import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import FormField, { inputClass } from '../common/FormField';

// Danger zone: deletes the account and everything it owns (DELETE /profile).
// Two steps, and the password is required, so it can't happen by accident.
export default function DeleteAccount() {
  const { deleteAccount } = useAuth();

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cancel = () => {
    setOpen(false);
    setPassword('');
    setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password) {
      setError('Enter your password to confirm');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await deleteAccount({ password });
      // The session is cleared, so the app sends you back to the login page
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.[0]?.message || data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-red-400/30 bg-red-400/5 p-6 sm:p-8">
      <h2 className="mb-1 text-lg font-semibold text-red-300">Delete account</h2>
      <p className="text-sm text-zinc-400">
        This permanently deletes your account, documents, quizzes, results and flashcard progress. It can’t be undone.
      </p>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-5 rounded-lg border border-red-400/50 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
        >
          Delete my account
        </button>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <FormField label="Confirm with your password" htmlFor="delete-password" error={error}>
            <input
              id="delete-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              autoComplete="current-password"
              className={inputClass(error)}
            />
          </FormField>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-red-500/90 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Deleting…' : 'Delete permanently'}
            </button>
            <button
              type="button"
              onClick={cancel}
              disabled={submitting}
              className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
