import { AppError } from "../utils/AppError.js";
import {
  createAppeal,
  findPendingAppeal,
  listAppealsForUser,
  listAllAppeals,
  findAppealById,
  approveAppeal,
  rejectAppeal,
} from "../models/appealModels.js";

export async function sendAppeal(req, res) {
  if (!req.user.is_banned) {
    throw new AppError("Only banned accounts can send an appeal", 400);
  }
  const message = String(req.body?.message ?? "").trim();
  if (message.length < 10 || message.length > 1000) {
    throw new AppError("Appeal must be 10 to 1000 characters", 400);
  }
  if (await findPendingAppeal(req.user.id)) {
    throw new AppError("You already have an appeal waiting for review", 409);
  }
  const appeal = await createAppeal(req.user.id, message);
  res.status(201).json({ message: "Appeal sent", appeal });
}

export async function myAppeals(req, res) {
  res.json({ appeals: await listAppealsForUser(req.user.id) });
}

export async function allAppeals(req, res) {
  res.json({ appeals: await listAllAppeals() });
}

export async function reviewAppeal(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid appeal id", 400);
  }
  const decision = req.body?.decision;
  if (decision !== "approve" && decision !== "reject") {
    throw new AppError('Decision must be "approve" or "reject"', 400);
  }
  const note = String(req.body?.note ?? "").trim().slice(0, 300) || null;
  const appeal = await findAppealById(id);
  if (!appeal) {
    throw new AppError("Appeal not found", 404);
  }
  if (appeal.status !== "pending") {
    throw new AppError("This appeal was already reviewed", 409);
  }
  const updated =
    decision === "approve" ? await approveAppeal(id, note) : await rejectAppeal(id, note);
  res.json({
    message: decision === "approve" ? "Appeal approved, user unbanned" : "Appeal rejected",
    appeal: updated,
  });
}