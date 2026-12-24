import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, addAvatarColumn, addRewardColumns } from "../models/userModels.js";
import { createGoalsTable } from "../models/goalModels.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await addAvatarColumn();
  await addRewardColumns();
  await createGoalsTable();
}