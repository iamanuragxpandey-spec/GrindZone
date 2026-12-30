import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, addAvatarColumn, addRewardColumns, addBanColumns } from "../models/userModels.js";
import { createGoalsTable } from "../models/goalModels.js";
import { createChallengesTables } from "../models/challengeModels.js";
import { createAppealsTable } from "../models/appealModels.js";
import { createSchedulesTable } from "../models/scheduleModels.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await addAvatarColumn();
  await addRewardColumns();
  await createGoalsTable();
  await createChallengesTables();
  await addBanColumns();
  await createAppealsTable();
  await createSchedulesTable();
}