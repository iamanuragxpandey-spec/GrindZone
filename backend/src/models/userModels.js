import pool from "../config/db.js";
export async function createUsersTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role VARCHAR(20) NOT NULL DEFAULT 'student'
CHECK (role IN ('admin', 'teacher', 'student')),
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

const PUBLIC_COLUMNS = "id, name, email, role, avatar_path, xp, coins, is_banned, ban_reason, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(name, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
VALUES ($1, $2, $3)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return result.rows[0];
}
export async function findAllWithGoalCount() {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.created_at, u.avatar_path, u.xp, u.coins, u.is_banned, u.ban_reason, COUNT(g.id)::int AS goal_count
FROM users u LEFT JOIN goals g ON g.user_id = u.id
GROUP BY u.id
ORDER BY u.id`,
  );
  return result.rows;
}
export async function addAvatarColumn() {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT");
}
export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id],
  );
  return result.rows[0];
}
export async function addRewardColumns() {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS xp INTEGER NOT NULL DEFAULT 0");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS coins INTEGER NOT NULL DEFAULT 0");
}
export async function addBanColumns() {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT FALSE");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS ban_reason TEXT");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS banned_at TIMESTAMP");
}
export async function setBanned(id, banned, reason) {
  const result = await pool.query(
    `UPDATE users
SET is_banned = $2, ban_reason = $3, banned_at = CASE WHEN $2 THEN NOW() ELSE NULL END
WHERE id = $1
RETURNING ${PUBLIC_COLUMNS}`,
    [id, banned, banned ? reason : null],
  );
  return result.rows[0];
}