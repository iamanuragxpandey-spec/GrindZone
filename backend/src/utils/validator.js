const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}
const PRIORITIES = ["low", "medium", "high"];
const STATUSES = ["todo", "doing", "done"];

export function validateGoal(body) {
  const { title, subject, priority, daily_minutes, due_date, status } = body ?? {};
  if (typeof title !== "string" || typeof subject !== "string") {
    return "Title and subject must be text";
  }
  if (title.trim().length < 3) return "Title must be at least 3 characters";
  if (title.trim().length > 120) return "Title must be at most 120 characters";
  if (subject.trim().length < 2) return "Subject must be at least 2 characters";
  if (subject.trim().length > 50) return "Subject must be at most 50 characters";
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return "Priority must be low, medium or high";
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return "Status must be todo, doing or done";
  }
  if (daily_minutes !== undefined) {
    const minutes = Number(daily_minutes);
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 600) {
      return "Daily minutes must be a whole number from 5 to 600";
    }
  }
  if (due_date !== undefined && due_date !== null && due_date !== "") {
    if (typeof due_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(due_date) || Number.isNaN(Date.parse(due_date))) {
      return "Due date must look like 2026-12-31";
    }
  }
  return null;
}