export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export function validateScheduleInput(body) {
  const goal = String(body?.goal ?? "").trim();
  if (goal.length < 2 || goal.length > 80) {
    return { error: "Learning goal must be 2 to 80 characters" };
  }
  const details = String(body?.details ?? "").trim();
  if (details.length > 300) {
    return { error: "Your goal must be 300 characters or less" };
  }
  const dailyMinutes = Number(body?.daily_minutes);
  if (!Number.isInteger(dailyMinutes) || dailyMinutes < 15 || dailyMinutes > 240) {
    return { error: "Daily time must be between 15 and 240 minutes" };
  }
  const durationDays = Number(body?.duration_days);
  if (!Number.isInteger(durationDays) || durationDays < 7 || durationDays > 90) {
    return { error: "Plan duration must be between 7 and 90 days" };
  }
  if (!LEVELS.includes(body?.level)) {
    return { error: "Pick your current level" };
  }
  const days = Array.isArray(body?.days) ? DAYS.filter((d) => body.days.includes(d)) : [];
  if (days.length < 1) {
    return { error: "Pick at least one available day" };
  }
  return {
    value: {
      goal,
      details,
      daily_minutes: dailyMinutes,
      duration_days: durationDays,
      level: body.level,
      days,
      weeks: Math.ceil(durationDays / 7),
    },
  };
}

const text = (value, max) => String(value ?? "").trim().slice(0, max);

// Never trust the AI's answer: keep only the fields and values we expect.
export function cleanPlan(raw, maxWeeks = 13) {
  if (!raw || !Array.isArray(raw.weeks)) return null;

  const weeks = raw.weeks
    .slice(0, maxWeeks)
    .map((w) => ({
      title: text(w?.title, 80),
      topics: Array.isArray(w?.topics)
        ? w.topics.slice(0, 6).map((t) => text(t, 50)).filter(Boolean)
        : [],
    }))
    .filter((w) => w.title && w.topics.length > 0);

  if (weeks.length === 0) return null;
  return {
    title: text(raw.title, 80) || "Learning roadmap",
    goal: text(raw.goal, 80),
    daily_minutes:
      Number.isInteger(raw.daily_minutes) && raw.daily_minutes >= 15 && raw.daily_minutes <= 240
        ? raw.daily_minutes
        : null,
    duration_days:
      Number.isInteger(raw.duration_days) && raw.duration_days >= 7 && raw.duration_days <= 90
        ? raw.duration_days
        : null,
    summary: text(raw.summary, 300),
    weeks,
  };
}