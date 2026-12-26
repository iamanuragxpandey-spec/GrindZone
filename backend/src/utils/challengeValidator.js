import { normalizeAnswer } from "./answers.js";

const DIFFICULTIES = ["easy", "medium", "hard"];

function readNumber(value, fallback) {
  if (value === undefined || value === "") return fallback;
  return Number(value);
}

// Options arrive as one text box, one option per line.
function parseOptions(raw) {
  return String(raw ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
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
  const correctAnswer = String(body.correct_answer ?? "").trim();
  const options = parseOptions(body.options);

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
  if (correctAnswer.length < 1 || correctAnswer.length > 200) {
    return { error: "Correct answer must be 1 to 200 characters" };
  }
  if (options.length === 1 || options.length > 6) {
    return { error: "Give 2 to 6 options, one per line, or leave options empty" };
  }
  if (options.some((option) => option.length > 100)) {
    return { error: "Each option must be 100 characters or fewer" };
  }
  if (new Set(options.map(normalizeAnswer)).size !== options.length) {
    return { error: "Options must be different from each other" };
  }
  if (
    options.length > 0 &&
    !options.some((option) => normalizeAnswer(option) === normalizeAnswer(correctAnswer))
  ) {
    return { error: "The correct answer must be one of the options" };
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
      correct_answer: correctAnswer,
      options,
    },
  };
}