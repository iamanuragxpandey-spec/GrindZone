export function normalizeAnswer(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!]+$/, "");
}

// True when the student's answer equals the correct one.
export function answersMatch(given, correct) {
  const a = normalizeAnswer(given);
  const b = normalizeAnswer(correct);
  if (!a || !b) return false;
  if (a === b) return true;
  // "179,980" and "179980.0" are the same number.
  const numberA = Number(a.replace(/,/g, ""));
  const numberB = Number(b.replace(/,/g, ""));
  return Number.isFinite(numberA) && Number.isFinite(numberB) && numberA === numberB;
}