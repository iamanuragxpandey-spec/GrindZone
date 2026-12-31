import { AppError } from "../utils/AppError.js";
import { askGeminiJson } from "../utils/gemini.js";
import { normalizeAnswer } from "../utils/answers.js";

const DIFFICULTIES = ["easy", "medium", "hard"];

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

// Admin only. Returns a draft for the admin to check and edit. Nothing is saved here.
export async function generateChallengeDraft(req, res) {
  const topic = clip(req.body?.topic, 60);
  const difficulty = DIFFICULTIES.includes(req.body?.difficulty) ? req.body.difficulty : "easy";
  if (topic.length < 2) {
    throw new AppError("Type a topic for the challenge first", 400);
  }

  const prompt = [
    `Write one multiple-choice study question about "${topic}" for college students.`,
    `Difficulty: ${difficulty}.`,
    "Give exactly 4 short options. Exactly one option is correct.",
    "correct_answer must be copied exactly from one of the options.",
    "Do not reveal the answer in the title or the description.",
    'Reply as JSON only: {"title": "...", "description": "...", "options": ["...", "...", "...", "..."], "correct_answer": "..."}',
    "title: under 80 characters. description: the question itself, under 300 characters.",
  ].join("\n");

  const raw = await askGeminiJson(prompt);
  const options = Array.isArray(raw?.options) ? raw.options.map((o) => clip(o, 100)).filter(Boolean) : [];
  const title = clip(raw?.title, 120);
  const description = clip(raw?.description, 2000);
  const correct = clip(raw?.correct_answer, 100);
  const match = options.find((o) => normalizeAnswer(o) === normalizeAnswer(correct));
  const allDifferent = new Set(options.map(normalizeAnswer)).size === options.length;

  if (title.length < 3 || description.length < 10 || options.length < 2 || options.length > 6 || !allDifferent || !match) {
    throw new AppError("The AI gave an unusable draft. Please try again.", 502);
  }

  res.json({ draft: { title, subject: topic, description, difficulty, options, correct_answer: match } });
}