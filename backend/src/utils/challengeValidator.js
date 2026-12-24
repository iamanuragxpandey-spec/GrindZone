const DIFFICULTIES = ["easy", "medium", "hard"];

function readNumber(value, fallback) {
  if (value === undefined || value === "") return fallback;
  return Number(value);
}

// Returns { error } or { values }. Form-data sends everything as text.
export function validateChallenge(body) {
  const title = String(body.title ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const description = String(body.description ?? "").trim();
  const difficulty = String(body.difficulty ?? "easy").trim();
  const xp = readNumber(body.xp_reward, 10);
  const coins = readNumber(body.coin_reward, 5);
  const availableOn = body.available_on ? String(body.available_on).trim() : null;

  if (title.length < 3 || title.length > 120) {
    return { error: "Title must be 3 to 120 characters" };
  }
  if (subject.length < 2 || subject.length > 60) {
    return { error: "Subject must be 2 to 60 characters" };
  }
  if (description.length < 10 || description.length > 2000) {
    return { error: "Description must be 10 to 2000 characters" };
  }
  if (!DIFFICULTIES.includes(difficulty)) {
    return { error: "Difficulty must be easy, medium or hard" };
  }
  if (!Number.isInteger(xp) || xp < 0 || xp > 1000) {
    return { error: "XP reward must be a whole number from 0 to 1000" };
  }
  if (!Number.isInteger(coins) || coins < 0 || coins > 1000) {
    return { error: "Coin reward must be a whole number from 0 to 1000" };
  }
  if (availableOn && (!/^\d{4}-\d{2}-\d{2}$/.test(availableOn) || Number.isNaN(Date.parse(availableOn)))) {
    return { error: "Available date must look like 2026-12-31" };
  }

  return {
    values: {
      title,
      subject,
      description,
      difficulty,
      xp_reward: xp,
      coin_reward: coins,
      available_on: availableOn,
    },
  };
}