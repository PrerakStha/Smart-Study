import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { validateLogin } from "../../utils/validators.js";
import { getErrorMessage } from "../../utils/errorHelpers.js";
import FormField from "../common/FormField.jsx";

export default function LoginForm() {
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // clear this field's error as soon as the user edits it
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      // PublicOnlyRoute redirects once the user is logged in
      await login({ email: form.email.trim(), password: form.password });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
        error={errors.email}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.password}
        onChange={handleChange}
        error={errors.password}
      />

      {serverError && (
        <p className="error" role="alert">
          {serverError}
        </p>
      )}

      <button className="primary" type="submit" disabled={submitting}>
        {submitting ? "Please wait..." : "Log in"}
      </button>
    </form>
  );
}