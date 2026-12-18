import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { validateProfile } from '../../utils/validators';
import FormField, { inputClass } from '../common/FormField';

export default function ProfileForm() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user.name);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const unchanged = name.trim() === user.name;

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSuccess('');

    const found = validateProfile({ name });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await updateProfile({ name: name.trim() });
      setName(name.trim());
      setSuccess('Profile updated');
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
      <h2 className="mb-6 text-lg font-semibold">Profile details</h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="Full name" htmlFor="profile-name" error={errors.name}>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSuccess('');
              if (errors.name) setErrors({});
            }}
            autoComplete="name"
            className={inputClass(errors.name)}
          />
        </FormField>

        <FormField label="Email" htmlFor="profile-email" hint="Your email can’t be changed.">
          <input id="profile-email" value={user.email} disabled readOnly className={inputClass(false)} />
        </FormField>

        <FormField label="Role" htmlFor="profile-role">
          <input
            id="profile-role"
            value={user.role}
            disabled
            readOnly
            className={`${inputClass(false)} capitalize`}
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
          disabled={submitting || unchanged}
          className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-surface transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </section>
  );
}
