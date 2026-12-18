
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkEmail(email = "") {
  if (!email.trim()) return "Email is required";
  if (!EMAIL_PATTERN.test(email.trim())) {
    return "Enter a valid email address";
  }
}

function checkNewPassword(password = "") {
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }

  if (!/[A-Za-z]/.test(password)) {
    return "Password must contain a letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain a number";
  }
}

function clean(errors) {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message)
  );
}

export function validateLogin({ email = "", password = "" }) {
  return clean({
    email: checkEmail(email),
    password: password ? undefined : "Password is required",
  });
}

export function validateRegister({
  name = "",
  email = "",
  password = "",
  confirmPassword = "",
}) {
  const trimmedName = name.trim();

  return clean({
    name: !trimmedName
      ? "Full name is required"
      : trimmedName.length < 2
        ? "Name must be at least 2 characters"
        : trimmedName.length > 60
          ? "Name must be at most 60 characters"
          : undefined,

    email: checkEmail(email),

    password: password
      ? checkNewPassword(password)
      : "Password is required",

    confirmPassword: !confirmPassword
      ? "Please confirm your password"
      : confirmPassword !== password
        ? "Passwords do not match"
        : undefined,
  });
}

export function validateProfile({ name = "" }) {
  const trimmedName = name.trim();
  const errors = {};

  if (!trimmedName) {
    errors.name = "Full name is required";
  } else if (trimmedName.length < 2 || trimmedName.length > 50) {
    errors.name = "Name must be between 2 and 50 characters";
  }

  return errors;
}

export function validatePasswordChange({
  currentPassword = "",
  newPassword = "",
  confirmPassword = "",
}) {
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = "Current password is required";
  }

  if (!newPassword) {
    errors.newPassword = "New password is required";
  } else if (checkNewPassword(newPassword)) {
    errors.newPassword = checkNewPassword(newPassword);
  } else if (newPassword === currentPassword) {
    errors.newPassword =
      "New password must be different from the current one";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your new password";
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}
