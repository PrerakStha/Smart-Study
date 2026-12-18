import { useAuth } from '../hooks/useAuth';
import PageShell, { BackLink } from '../components/study/PageShell';
import ProfileForm from '../components/profile/ProfileForm';
import PasswordForm from '../components/profile/PasswordForm';

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <PageShell>
      <BackLink />

      <div className="mb-8 flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand/80 text-lg font-bold text-surface"
        >
          {initials(user.name)}
        </div>
        <div>
          <h1 className="text-3xl font-bold">My profile</h1>
          <p className="mt-1 text-sm text-zinc-400">Update your details or change your password.</p>
        </div>
      </div>

      <div className="space-y-5">
        <ProfileForm />
        <PasswordForm />
      </div>
    </PageShell>
  );
}
