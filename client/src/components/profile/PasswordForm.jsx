import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { validatePasswordChange } from "../../utils/validators.js";
import FormField from "../common/FormField.jsx";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function PasswordForm() {
  const { changePassword } = useAuth();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);


  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccess("");

    const found = validatePasswordChange(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await changePassword({

        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess("Password updated");
      setForm(emptyForm);
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="profile-section" onSubmit={handleSubmit} noValidate>
      <h2>Change password</h2>


      <FormField
        label="Current password"
        name="currentPassword"
        type="password"
        value={form.currentPassword}
        onChange={handleChange}
        error={errors.currentPassword}
      />
      <FormField
        label="New password"
        name="newPassword"
        type="password"
        value={form.newPassword}
        onChange={handleChange}
        error={errors.newPassword}
      />

      <FormField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        value={form.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
      />

      {serverError && <p className="error">{serverError}</p>}
      {success && <p className="success">{success}</p>}

      <button className="btn-solid form-submit" type="submit" disabled={submitting}>
        {submitting ? "Updating..." : "Update password"}
      </button>
    </form>

  );
}