import { useState, useEffect } from "react";
import {
  User,
  CalendarDays,
  Layers,
  Trophy,
  Pencil,
  GraduationCap,
  BarChart3,
  Clock,
  Users,
  Settings,
  Lock,
  LogOut,
  Check,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import "./ProfilePage.css";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "-";

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "-";

// Turns the logged-in user (from AuthContext) into what this page displays.
// If your backend uses different field names, change them here.
function buildProfile(user) {
  const u = user ?? {};
  const username = u.username ?? "";
  return {
    fullName: u.fullName ?? u.name ?? u.full_name ?? (username || "User"),
    username,
    email: u.email ?? "",
    bio: u.bio ?? "",
    role: u.role
      ? u.role.charAt(0).toUpperCase() + u.role.slice(1)
      : "Student",
    joined: formatDate(u.createdAt ?? u.created_at),
    totalQuizzes: u.totalQuizzes ?? 0,
    streak: u.streak ?? 0,
    accountCreated: formatDateTime(u.createdAt ?? u.created_at),
    lastLogin: formatDateTime(u.lastLogin ?? u.last_login),
  };
}

const FIELDS = [
  { key: "fullName", label: "Full Name", type: "text" },
  { key: "username", label: "Username", type: "text" },
  { key: "email", label: "Email Address", type: "email" },
  { key: "bio", label: "Bio", type: "text" },
];

function ProfilePage({ onChangePassword }) {
  const { user, loading, logout } = useAuth();

  const [data, setData] = useState(() => buildProfile(user));
  const [draft, setDraft] = useState(() => buildProfile(user));
  const [editing, setEditing] = useState(false);

  // Refresh the page when the logged-in user loads or changes
  useEffect(() => {
    const profile = buildProfile(user);
    setData(profile);
    setDraft(profile);
  }, [user]);

  if (loading) {
    return (
      <main className="profile-page">
        <p>Loading profile...</p>
      </main>
    );
  }

  const initials = data.fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const startEdit = () => {
    setDraft(data);
    setEditing(true);
  };

  const cancelEdit = () => setEditing(false);

  const saveEdit = () => {
    // TODO: call your API here, e.g. await authApi.updateProfile(draft)
    setData(draft);
    setEditing(false);
  };

  const handleChange = (key) => (e) =>
    setDraft((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <h1>My Profile</h1>
        <p>Manage your personal information and account settings.</p>
      </header>

      {/* Summary card */}
      <section className="card profile-summary">
        <div className="avatar" aria-hidden="true">
          {initials}
        </div>

        <div className="identity">
          <h2>{data.fullName}</h2>
          <span className="handle">@{data.username}</span>
          <span className="role-badge">
            <GraduationCap size={14} /> {data.role}
          </span>
        </div>

        <div className="stats">
          <div className="stat">
            <CalendarDays size={18} />
            <span className="stat-label">Joined</span>
            <strong>{data.joined}</strong>
          </div>
          <div className="stat">
            <Layers size={18} />
            <span className="stat-label">Total Quizzes</span>
            <strong>{data.totalQuizzes}</strong>
          </div>
          <div className="stat">
            <Trophy size={18} />
            <span className="stat-label">Current Streak</span>
            <strong>{data.streak} days</strong>
          </div>
        </div>

        {editing ? (
          <div className="edit-actions">
            <button className="btn btn-primary" onClick={saveEdit}>
              <Check size={16} /> Save
            </button>
            <button className="btn btn-ghost" onClick={cancelEdit}>
              <X size={16} /> Cancel
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={startEdit}>
            <Pencil size={16} /> Edit Profile
          </button>
        )}
      </section>

      {/* Info + details */}
      <div className="profile-grid">
        <section className="card">
          <h3 className="card-title">
            <User size={18} /> Personal Information
          </h3>
          <div className="field-list">
            {FIELDS.map(({ key, label, type }) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <input
                  type={type}
                  value={editing ? draft[key] : data[key]}
                  onChange={handleChange(key)}
                  readOnly={!editing}
                  className={editing ? "editable" : ""}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="card">
          <h3 className="card-title">
            <BarChart3 size={18} /> Account Details
          </h3>
          <ul className="detail-list">
            <li>
              <span className="detail-label">
                <CalendarDays size={18} /> Account Created
              </span>
              <span>{data.accountCreated}</span>
            </li>
            <li>
              <span className="detail-label">
                <Users size={18} /> Account Type
              </span>
              <span className="role-badge solid">{data.role}</span>
            </li>
            <li>
              <span className="detail-label">
                <Clock size={18} /> Last Login
              </span>
              <span>{data.lastLogin}</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Settings */}
      <section className="card">
        <h3 className="card-title">
          <Settings size={18} /> Account Settings
        </h3>

        <div className="setting-row">
          <Lock size={20} />
          <div>
            <strong>Change Password</strong>
            <p>Keep your account secure.</p>
          </div>
          <button className="btn btn-primary" onClick={onChangePassword}>
            Change Password
          </button>
        </div>

        <div className="setting-row">
          <LogOut size={20} />
          <div>
            <strong>Logout</strong>
            <p>Sign out from your account.</p>
          </div>
          <button className="btn btn-danger" onClick={logout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </section>
    </main>
  );
}

export default ProfilePage;