import pool from "../config/db.js";

export async function createGoalsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS goals (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
title VARCHAR(120) NOT NULL,
subject VARCHAR(50) NOT NULL,
priority VARCHAR(10) NOT NULL DEFAULT 'medium'
CHECK (priority IN ('low', 'medium', 'high')),
daily_minutes INTEGER NOT NULL DEFAULT 30
CHECK (daily_minutes BETWEEN 5 AND 600),
due_date DATE,
status VARCHAR(10) NOT NULL DEFAULT 'todo'
CHECK (status IN ('todo', 'doing', 'done')),
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}
const COLUMNS = `g.id, g.user_id, g.title, g.subject, g.priority, g.daily_minutes,
to_char(g.due_date, 'YYYY-MM-DD') AS due_date, g.status, g.created_at, g.updated_at`;

export async function findAllByUser(userId) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM goals g WHERE g.user_id = $1 ORDER BY g.id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findAll() {
  const result = await pool.query(
    `SELECT ${COLUMNS}, u.name AS owner_name, u.email AS owner_email
FROM goals g JOIN users u ON u.id = g.user_id
ORDER BY g.id DESC`,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM goals g WHERE g.id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function create(userId, data) {
  const result = await pool.query(
    `INSERT INTO goals (user_id, title, subject, priority, daily_minutes, due_date)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id`,
    [userId, data.title, data.subject, data.priority, data.daily_minutes, data.due_date],
  );
  return findById(result.rows[0].id);
}

export async function update(id, data) {
  await pool.query(
    `UPDATE goals
SET title = $1, subject = $2, priority = $3, daily_minutes = $4,
due_date = $5, status = $6, updated_at = NOW()
WHERE id = $7`,
    [data.title, data.subject, data.priority, data.daily_minutes, data.due_date, data.status, id],
  );
  return findById(id);
}

export async function remove(id) {
  const goal = await findById(id);
  await pool.query("DELETE FROM goals WHERE id = $1", [id]);
  return goal;
}