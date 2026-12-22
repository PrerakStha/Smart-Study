import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import FormField, { inputClass } from '../common/FormField';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Changing the email needs the current password, like the backend (PUT /profile/email)
export default function EmailForm() {
  const { user, changeEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSuccess('');

    const found = {};
    if (!EMAIL_RE.test(email.trim())) found.email = 'Enter a valid email address';
    else if (email.trim().toLowerCase() === user.email) found.email = 'That is already your email';
    if (!currentPassword) found.currentPassword = 'Enter your current password';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await changeEmail({ email: email.trim(), currentPassword });
      setEmail('');
      setCurrentPassword('');
      setSuccess('Email updated');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        const mapped = {};
        data.errors.forEach((x) => (mapped[x.field] = x.message));
        setErrors(mapped);
      } else {
        setServerError(data?.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <h2 className="mb-1 text-lg font-semibold">Change email</h2>
      <p className="mb-6 text-sm text-zinc-400">
        Your current email is <span className="text-zinc-200">{user.email}</span>.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="New email" htmlFor="new-email" error={errors.email}>
          <input
            id="new-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSuccess('');
              if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
            }}
            autoComplete="email"
            className={inputClass(errors.email)}
          />
        </FormField>

        <FormField label="Current password" htmlFor="email-password" error={errors.currentPassword}>
          <input
            id="email-password"
            type="password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (errors.currentPassword) setErrors((x) => ({ ...x, currentPassword: undefined }));
            }}
            autoComplete="current-password"
            className={inputClass(errors.currentPassword)}
          />
        </FormField>

        {serverError && (
          <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
            {serverError}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
          >
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-surface transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Updating…' : 'Update email'}
        </button>
      </form>
    </section>
  );
}
