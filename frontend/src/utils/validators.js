const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ name, email, password, confirm, accepted }) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (name.trim().length > 100) {
    errors.name = "Name must be at most 100 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (!errors.password && confirm !== password) {
    errors.confirm = "Passwords do not match";
  }
  if (!accepted) {
    errors.accepted = "You must accept the Terms and Conditions";
  }
  return errors;
}

export function validateGoal({ title, subject, daily_minutes, due_date }) {
  const errors = {};
  if (title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  } else if (title.trim().length > 120) {
    errors.title = "Title must be at most 120 characters";
  }
  if (subject.trim().length < 2) {
    errors.subject = "Subject must be at least 2 characters";
  } else if (subject.trim().length > 50) {
    errors.subject = "Subject must be at most 50 characters";
  }
  const minutes = Number(daily_minutes);
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 600) {
    errors.daily_minutes = "Enter a whole number from 5 to 600";
  }
  if (due_date && Number.isNaN(Date.parse(due_date))) {
    errors.due_date = "Enter a valid date";
  }
  return errors;
}
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_SIZE = 2 * 1024 * 1024;

// Returns an error message, or "" when the picture is fine.
export function validateAvatarFile(file) {
  if (!file) return "Profile picture is required";
  if (!AVATAR_TYPES.includes(file.type)) return "Picture must be a JPG, PNG or WebP image";
  if (file.size > AVATAR_MAX_SIZE) return "Picture must be 2 MB or smaller";
  return "";
}