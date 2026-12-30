import pool from "../config/db.js";

export async function createSchedulesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS schedules (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
title VARCHAR(80) NOT NULL,
plan JSONB NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

export async function insertSchedule(userId, title, plan) {
  const result = await pool.query(
    "INSERT INTO schedules (user_id, title, plan) VALUES ($1, $2, $3::jsonb) RETURNING id, title, plan, created_at",
    [userId, title, JSON.stringify(plan)],
  );
  return result.rows[0];
}

export async function listSchedules(userId) {
  const result = await pool.query(
    "SELECT id, title, plan, created_at FROM schedules WHERE user_id = $1 ORDER BY id DESC",
    [userId],
  );
  return result.rows;
}

export async function countSchedules(userId) {
  const result = await pool.query("SELECT COUNT(*)::int AS total FROM schedules WHERE user_id = $1", [
    userId,
  ]);
  return result.rows[0].total;
}

export async function deleteSchedule(id, userId) {
  const result = await pool.query(
    "DELETE FROM schedules WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId],
  );
  return result.rows[0];
}