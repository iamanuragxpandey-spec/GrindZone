import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import { validateChallenge } from "../utils/challengeValidator.js";
import { answersMatch } from "../utils/answers.js";
import {
  MAX_WRONG_ATTEMPTS,
  listForStudent,
  listForAdmin,
  findChallenge,
  findAvailableChallenge,
  findForAnswer,
  findOnDate,
  isCompleted,
  getWrongCount,
  addWrongAttempt,
  insertChallenge,
  saveChallenge,
  deleteChallengeById,
  completeChallengeFor,
} from "../models/challengeModels.js";

function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid challenge id", 400);
  }
  return id;
}

async function ensureDayIsFree(date, ignoreId) {
  const taken = await findOnDate(date, ignoreId);
  if (taken) {
    throw new AppError(
      `"${taken.title}" is already set for that day. Only one challenge per day, pick another date.`,
      409,
    );
  }
}

export async function listChallenges(req, res) {
  const challenges =
    req.user.role === "admin" ? await listForAdmin() : await listForStudent(req.user.id);
  res.json({ challenges });
}

export async function getChallenge(req, res) {
  const id = parseId(req);
  const challenge =
    req.user.role === "admin" ? await findChallenge(id) : await findAvailableChallenge(id);
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  res.json({ challenge });
}

export async function createChallenge(req, res) {
  const attachmentPath = req.file ? `challenges/${req.file.filename}` : null;
  try {
    const { error, values } = validateChallenge(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    await ensureDayIsFree(values.available_on, null);
    const challenge = await insertChallenge(values, attachmentPath, req.user.id);
    res.status(201).json({ message: "Challenge created", challenge });
  } catch (error) {
    await removeUpload(attachmentPath);
    throw error;
  }
}

export async function updateChallenge(req, res) {
  const id = parseId(req);
  const newPath = req.file ? `challenges/${req.file.filename}` : null;
  try {
    const existing = await findChallenge(id);
    if (!existing) {
      throw new AppError("Challenge not found", 404);
    }
    const { error, values } = validateChallenge(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    let attachmentPath = existing.attachment_path;
    if (newPath) {
      attachmentPath = newPath;
    } else if (req.body.remove_attachment === "true") {
      attachmentPath = null;
    }
    await ensureDayIsFree(values.available_on ?? existing.available_on, id);
    const challenge = await saveChallenge(id, values, attachmentPath);
    if (attachmentPath !== existing.attachment_path) {
      await removeUpload(existing.attachment_path);
    }
    res.json({ message: "Challenge updated", challenge });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteChallenge(req, res) {
  const id = parseId(req);
  const removed = await deleteChallengeById(id);
  if (!removed) {
    throw new AppError("Challenge not found", 404);
  }
  await removeUpload(removed.attachment_path);
  res.json({ message: "Challenge deleted" });
}

// A student sends an answer. Only a correct one pays XP and coins.
export async function submitAnswer(req, res) {
  const id = parseId(req);
  const given = String(req.body?.answer ?? "").trim();
  if (!given) {
    throw new AppError("Type your answer first", 400);
  }
  if (given.length > 200) {
    throw new AppError("Answer is too long", 400);
  }

  const challenge = await findForAnswer(id);
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  if (!challenge.correct_answer) {
    throw new AppError("This challenge has no answer set yet", 400);
  }
  if (await isCompleted(id, req.user.id)) {
    throw new AppError("You already completed this challenge", 409);
  }
  const wrongSoFar = await getWrongCount(id, req.user.id);
  if (wrongSoFar >= MAX_WRONG_ATTEMPTS) {
    throw new AppError("No attempts left for this challenge", 403);
  }

  if (answersMatch(given, challenge.correct_answer)) {
    const user = await completeChallengeFor(challenge, req.user.id);
    if (!user) {
      throw new AppError("You already completed this challenge", 409);
    }
    return res.json({
      correct: true,
      message: "Correct answer",
      reward: { xp: challenge.xp_reward, coins: challenge.coin_reward },
      user,
    });
  }

  const wrongNow = await addWrongAttempt(id, req.user.id);
  const attemptsLeft = Math.max(MAX_WRONG_ATTEMPTS - wrongNow, 0);
  res.json({
    correct: false,
    message:
      attemptsLeft > 0
        ? `Not quite. ${attemptsLeft} wrong ${attemptsLeft === 1 ? "try" : "tries"} left.`
        : "Not quite. No attempts left for this challenge.",
    attempts_left: attemptsLeft,
  });
}