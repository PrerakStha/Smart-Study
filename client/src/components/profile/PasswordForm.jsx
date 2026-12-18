import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { validatePasswordChange } from '../../utils/validators';
import FormField, { inputClass } from '../common/FormField';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function PasswordForm() {
  const { changePassword } = useAuth();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setSuccess('');
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSuccess('');

    const found = validatePasswordChange(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(EMPTY);
      setSuccess('Password updated');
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
      <h2 className="mb-6 text-lg font-semibold">Change password</h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="Current password" htmlFor="current-password" error={errors.currentPassword}>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={update}
            autoComplete="current-password"
            className={inputClass(errors.currentPassword)}
          />
        </FormField>

        <FormField
          label="New password"
          htmlFor="new-password"
          error={errors.newPassword}
          hint="At least 8 characters, with a letter and a number."
        >
          <input
            id="new-password"
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={update}
            autoComplete="new-password"
            className={inputClass(errors.newPassword)}
          />
        </FormField>

        <FormField label="Confirm new password" htmlFor="confirm-password" error={errors.confirmPassword}>
          <input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={update}
            autoComplete="new-password"
            className={inputClass(errors.confirmPassword)}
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
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </section>
  );
}
