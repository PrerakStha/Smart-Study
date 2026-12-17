import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { validateLogin, validateRegister } from "../utils/validators.js";
import { getErrorMessage } from "../utils/errorHelpers.js";
import AuthSidePanel from "../components/auth/AuthSidePanel.jsx";
import FormField from "../components/common/FormField.jsx";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "student",
};

export default function AuthPage() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState(EMPTY_FORM);
  const [agreed, setAgreed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  function update(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // clear this field's error as soon as the user edits it
    if (fieldErrors[name]) {
      setFieldErrors((errs) => ({ ...errs, [name]: undefined }));
    }
  }

  function handleAgreeChange(e) {
    setAgreed(e.target.checked);
    if (fieldErrors.agreed) {
      setFieldErrors((errs) => ({ ...errs, agreed: undefined }));
    }
  }

  function switchMode(next) {
    setMode(next);
    setFieldErrors({});
    setServerError("");
    setAgreed(false);
    setForm((f) => ({ ...f, password: "", confirmPassword: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const errors = isLogin
      ? validateLogin(form)
      : validateRegister({ ...form, agreed });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      if (isLogin) {
        await login({ email: form.email.trim(), password: form.password });
      } else {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });
      }
      // PublicOnlyRoute redirects once the user is logged in
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <AuthSidePanel />

      <main className="auth-right">
        <div className="auth-card">
          {/* shown on small screens, where the side panel is hidden */}
          <div className="auth-mobile-brand">
            Tuto<span className="dot">.</span>
          </div>

          <div className="auth-tabs">
            {[
              ["login", "Login"],
              ["register", "Register"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchMode(key)}
                className={mode === key ? "auth-tab active" : "auth-tab"}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 className="auth-title">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="auth-subtitle">
            {isLogin
              ? "Sign in to book your next session."
              : "Students and tutors sign up here. Your role is set at registration."}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {!isLogin && (
              <FormField
                label="Full name"
                name="name"
                autoComplete="name"
                placeholder="Your full name"
                value={form.name}
                onChange={update}
                error={fieldErrors.name}
              />
            )}

            <FormField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update}
              error={fieldErrors.email}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder="••••••••"
              value={form.password}
              onChange={update}
              error={fieldErrors.password}
            />

            {!isLogin && (
              <>
                <FormField
                  label="Confirm password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={update}
                  error={fieldErrors.confirmPassword}
                />

                <div className="form-field">
                  <label htmlFor="role">I am a</label>
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={update}
                    className="select"
                  >
                    <option value="student">Student</option>
                    <option value="tutor">Tutor</option>
                  </select>
                </div>

                <label className="terms-check">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={handleAgreeChange}
                  />
                  <span>
                    I agree to the <Link to="/terms">Terms and Conditions</Link>
                  </span>
                </label>
                {fieldErrors.agreed && (
                  <p className="field-error">{fieldErrors.agreed}</p>
                )}
              </>
            )}

            {serverError && (
              <div role="alert" className="alert-box">
                {serverError}
              </div>
            )}

            <button className="primary" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            {isLogin ? "New here? " : "Already have an account? "}
            <button
              type="button"
              className="link-btn"
              onClick={() => switchMode(isLogin ? "register" : "login")}
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}