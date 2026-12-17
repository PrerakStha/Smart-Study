export function validateProfile({ name }) {
  const errors = {};

  if (!name.trim()) errors.name = "Full name is required";
  else if (name.trim().length < 2 || name.trim().length > 50)
    errors.name = "Name must be between 2 and 50 characters";

  return errors;
}

export function validatePasswordChange({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = {};


  if (!currentPassword) errors.currentPassword = "Current password is required";

  if (!newPassword) errors.newPassword = "New password is required";
  else if (newPassword.length < 8)
    errors.newPassword = "Password must be at least 8 characters";
  else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword))
    errors.newPassword = "Password must include a letter and a number";
  else if (newPassword === currentPassword)
    errors.newPassword = "New password must be different from the current one";

  if (!confirmPassword) errors.confirmPassword = "Please confirm your new password";
  else if (confirmPassword !== newPassword)
    errors.confirmPassword = "Passwords do not match";

  return errors;

}