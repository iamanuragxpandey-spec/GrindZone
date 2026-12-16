import { findAllWithGoalCount } from "../models/userModels.js";

export async function getUsers(req, res) {
  const users = await findAllWithGoalCount();
  res.json(users);
}