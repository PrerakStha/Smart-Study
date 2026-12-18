import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { validateProfile } from "../../utils/validators.js";
import FormField from "../common/FormField.jsx";

export default function ProfileForm() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user.name);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setServerError("");
    setSuccess("");

    const found = validateProfile({ name });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await updateProfile({ name });
      setSuccess("Profile updated");
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }

  }

  return (
    <form className="profile-section" onSubmit={handleSubmit} noValidate>
      <h2>Your details</h2>

      <FormField
        label="Full name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />
      <FormField label="Email" name="email" value={user.email} disabled />
      <FormField label="Role" name="role" value={user.role} disabled />


      {serverError && <p className="error">{serverError}</p>}
      {success && <p className="success">{success}</p>}

      <button className="btn-solid form-submit" type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}