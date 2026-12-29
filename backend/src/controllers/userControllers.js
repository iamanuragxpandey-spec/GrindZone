import { findAllWithGoalCount, findById, setBanned } from "../models/userModels.js";
import { AppError } from "../utils/AppError.js";

export async function getUsers(req, res) {
  const users = await findAllWithGoalCount();
  res.json(users);
}

async function findTarget(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }
  if (target.id === req.user.id) {
    throw new AppError("You cannot ban or unban yourself", 400);
  }
  if (target.role === "admin") {
    throw new AppError("Admin accounts cannot be banned", 403);
  }
  return target;
}

export async function banUser(req, res) {
  const target = await findTarget(req);
  const reason = String(req.body?.reason ?? "").trim();
  if (reason.length < 3 || reason.length > 300) {
    throw new AppError("Ban reason must be 3 to 300 characters", 400);
  }
  if (target.is_banned) {
    throw new AppError("User is already banned", 409);
  }
  const user = await setBanned(target.id, true, reason);
  res.json({ message: "User banned", user });
}

export async function unbanUser(req, res) {
  const target = await findTarget(req);
  if (!target.is_banned) {
    throw new AppError("User is not banned", 409);
  }
  const user = await setBanned(target.id, false, null);
  res.json({ message: "User unbanned", user });
}