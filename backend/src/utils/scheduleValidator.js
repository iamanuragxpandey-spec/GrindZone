export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const TYPES = ["study", "revision", "break"];

export function validateScheduleInput(body) {
  const subjects = Array.isArray(body?.subjects)
    ? body.subjects.map((s) => String(s).trim()).filter(Boolean)
    : [];
  if (subjects.length < 1 || subjects.length > 8) {
    return { error: "Add 1 to 8 subjects" };
  }
  if (subjects.some((s) => s.length > 40)) {
    return { error: "Each subject must be 40 characters or less" };
  }
  const days = Array.isArray(body?.days) ? DAYS.filter((d) => body.days.includes(d)) : [];
  if (days.length < 1) {
    return { error: "Pick at least one study day" };
  }
  const hours = Number(body?.hours_per_day);
  if (!Number.isFinite(hours) || hours < 1 || hours > 10) {
    return { error: "Study hours per day must be between 1 and 10" };
  }
  const startTime = String(body?.start_time ?? "18:00");
  if (!TIME.test(startTime)) {
    return { error: "Start time must look like 18:00" };
  }
  const notes = String(body?.notes ?? "").trim();
  if (notes.length > 300) {
    return { error: "Notes must be 300 characters or less" };
  }
  return { value: { subjects, days, hours_per_day: hours, start_time: startTime, notes } };
}

const text = (value, max) => String(value ?? "").trim().slice(0, max);

// Never trust the AI's answer: keep only the fields and values we expect.
export function cleanPlan(raw, allowedDays = DAYS) {
  if (!raw || !Array.isArray(raw.days)) return null;

  const days = [];
  for (const entry of raw.days.slice(0, 7)) {
    const day = DAYS.find(
      (name) => name.toLowerCase() === String(entry?.day ?? "").trim().toLowerCase(),
    );
    if (!day || !allowedDays.includes(day) || !Array.isArray(entry.sessions)) continue;
    if (days.some((d) => d.day === day)) continue;

    const sessions = entry.sessions
      .slice(0, 12)
      .map((s) => ({
        start: TIME.test(String(s?.start)) ? s.start : "",
        end: TIME.test(String(s?.end)) ? s.end : "",
        subject: text(s?.subject, 60),
        task: text(s?.task, 160),
        type: TYPES.includes(s?.type) ? s.type : "study",
      }))
      .filter((s) => s.start && s.end && (s.subject || s.type === "break"));

    if (sessions.length) days.push({ day, sessions });
  }
  if (days.length === 0) return null;

  days.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
  const tips = Array.isArray(raw.tips)
    ? raw.tips.slice(0, 5).map((t) => text(t, 160)).filter(Boolean)
    : [];
  return { summary: text(raw.summary, 300), days, tips };
}