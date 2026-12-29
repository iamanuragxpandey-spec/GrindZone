import pool from "../config/db.js";

export async function createAppealsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS appeals (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
message TEXT NOT NULL,
status VARCHAR(20) NOT NULL DEFAULT 'pending'
CHECK (status IN ('pending', 'approved', 'rejected')),
admin_note TEXT,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
reviewed_at TIMESTAMP
)
`);
}

export async function findPendingAppeal(userId) {
  const result = await pool.query(
    "SELECT * FROM appeals WHERE user_id = $1 AND status = 'pending'",
    [userId],
  );
  return result.rows[0];
}

export async function listAppealsForUser(userId) {
  const result = await pool.query(
    "SELECT id, message, status, admin_note, created_at, reviewed_at FROM appeals WHERE user_id = $1 ORDER BY id DESC",
    [userId],
  );
  return result.rows;
}

export async function createAppeal(userId, message) {
  const result = await pool.query(
    "INSERT INTO appeals (user_id, message) VALUES ($1, $2) RETURNING *",
    [userId, message],
  );
  return result.rows[0];
}

export async function listAllAppeals() {
  const result = await pool.query(
    `SELECT a.id, a.user_id, a.message, a.status, a.admin_note, a.created_at, a.reviewed_at,
u.name AS user_name, u.email AS user_email, u.ban_reason, u.is_banned
FROM appeals a JOIN users u ON u.id = a.user_id
ORDER BY (a.status = 'pending') DESC, a.id DESC`,
  );
  return result.rows;
}

export async function findAppealById(id) {
  const result = await pool.query("SELECT * FROM appeals WHERE id = $1", [id]);
  return result.rows[0];
}

export async function rejectAppeal(id, note) {
  const result = await pool.query(
    "UPDATE appeals SET status = 'rejected', admin_note = $2, reviewed_at = NOW() WHERE id = $1 RETURNING *",
    [id, note],
  );
  return result.rows[0];
}

// Approving an appeal also lifts the ban. Both changes happen together or not at all.
export async function approveAppeal(id, note) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const appeal = await client.query(
      "UPDATE appeals SET status = 'approved', admin_note = $2, reviewed_at = NOW() WHERE id = $1 RETURNING *",
      [id, note],
    );
    await client.query(
      "UPDATE users SET is_banned = FALSE, ban_reason = NULL, banned_at = NULL WHERE id = $1",
      [appeal.rows[0].user_id],
    );
    await client.query("COMMIT");
    return appeal.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}