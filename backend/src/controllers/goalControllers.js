import { AppError } from "../utils/AppError.js";
import { validateGoal } from "../utils/validator.js";
import * as Goal from "../models/goalModels.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid goal id", 400);
  }
  return id;
}

// Owner can always use the goal. Admin can too, unless ownerOnly is true.
async function getAllowedGoal(req, ownerOnly = false) {
  const goal = await Goal.findById(parseId(req.params.id));
  if (!goal) {
    throw new AppError("Goal not found", 404);
  }
  const isOwner = goal.user_id === req.user.id;
  const isAdmin = req.user.role === "admin";
  if (!isOwner && !(isAdmin && !ownerOnly)) {
    throw new AppError("You do not have permission to use this goal", 403);
  }
  return goal;
}

function cleanGoal(body, old = {}) {
  return {
    title: body.title.trim(),
    subject: body.subject.trim(),
    priority: body.priority ?? old.priority ?? "medium",
    daily_minutes:
      body.daily_minutes !== undefined ? Number(body.daily_minutes) : (old.daily_minutes ?? 30),
    due_date: body.due_date || null,
    status: body.status ?? old.status ?? "todo",
  };
}

export async function getGoals(req, res) {
  const goals =
    req.user.role === "admin"
      ? await Goal.findAll()
      : await Goal.findAllByUser(req.user.id);
  res.json(goals);
}

export async function getGoalById(req, res) {
  const goal = await getAllowedGoal(req);
  res.json(goal);
}

export async function createGoal(req, res) {
  const error = validateGoal(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const goal = await Goal.create(req.user.id, cleanGoal(req.body));
  res.status(201).json(goal);
}

export async function updateGoal(req, res) {
  const old = await getAllowedGoal(req, true);
  const error = validateGoal(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const goal = await Goal.update(old.id, cleanGoal(req.body, old));
  res.json(goal);
}

export async function deleteGoal(req, res) {
  const old = await getAllowedGoal(req);
  const goal = await Goal.remove(old.id);
  res.json({ message: "Goal deleted", goal });
}