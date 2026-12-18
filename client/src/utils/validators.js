// Client-side checks for the profile forms. They mirror the backend rules
// (api/src/validators/auth.validator.js), so users get instant feedback.

export function validateProfile({ name }) {
  const errors = {};
  const trimmed = name.trim();
  if (trimmed.length < 2) errors.name = 'Name must be at least 2 characters';
  else if (trimmed.length > 60) errors.name = 'Name must be at most 60 characters';
  return errors;
}

export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Enter your current password';

  if (newPassword.length < 8) errors.newPassword = 'Password must be at least 8 characters';
  else if (newPassword.length > 72) errors.newPassword = 'Password must be at most 72 characters';
  else if (!/[A-Za-z]/.test(newPassword)) errors.newPassword = 'Password must contain at least one letter';
  else if (!/[0-9]/.test(newPassword)) errors.newPassword = 'Password must contain at least one number';
  else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from the current one';
  }

  if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}
