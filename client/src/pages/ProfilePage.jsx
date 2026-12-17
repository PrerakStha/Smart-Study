import ProfileForm from "../components/profile/ProfileForm.jsx";
import PasswordForm from "../components/profile/PasswordForm.jsx";

export default function ProfilePage() {
  return (
    <div className="page profile-page">
      <h1>My profile</h1>
      <p className="muted">Update your details or change your password.</p>

      <ProfileForm />
      <PasswordForm />
    </div>
  );
}