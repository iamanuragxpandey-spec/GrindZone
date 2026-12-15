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