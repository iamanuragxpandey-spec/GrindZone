import pool from "../config/db.js";

export const MAX_WRONG_ATTEMPTS = 3;

const USER_COLUMNS = "id, name, email, role, avatar_path, xp, coins, created_at";

// withAnswer is true only for admin queries. Students must never get the answer.
function columns(prefix = "", withAnswer = false) {
  const names = [
    "id", "title", "subject", "description", "difficulty",
    "xp_reward", "coin_reward", "options", "attachment_path",
  ];
  if (withAnswer) names.push("correct_answer");
  const plain = names.map((name) => prefix + name).join(", ");
  return `${plain}, to_char(${prefix}available_on, 'YYYY-MM-DD') AS available_on, ${prefix}created_at`;
}

export async function createChallengesTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenges (
      id SERIAL PRIMARY KEY,
      title VARCHAR(120) NOT NULL,
      subject VARCHAR(60) NOT NULL,
      description TEXT NOT NULL,
      difficulty VARCHAR(10) NOT NULL DEFAULT 'easy'
        CHECK (difficulty IN ('easy', 'medium', 'hard')),
      xp_reward INTEGER NOT NULL DEFAULT 10 CHECK (xp_reward >= 0),
      coin_reward INTEGER NOT NULL DEFAULT 5 CHECK (coin_reward >= 0),
      attachment_path TEXT,
      available_on DATE NOT NULL DEFAULT CURRENT_DATE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("ALTER TABLE challenges ADD COLUMN IF NOT EXISTS correct_answer TEXT");
  await pool.query(
    "ALTER TABLE challenges ADD COLUMN IF NOT EXISTS options TEXT[] NOT NULL DEFAULT '{}'",
  );
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenge_completions (
      id SERIAL PRIMARY KEY,
      challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      completed_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (challenge_id, user_id)
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenge_attempts (
      challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (challenge_id, user_id)
    )
  `);
}

// Students only see challenges that are already available. No answer in here.
export async function listForStudent(userId) {
  const result = await pool.query(
    `SELECT ${columns("c.")},
       (cc.id IS NOT NULL) AS completed,
       GREATEST(${MAX_WRONG_ATTEMPTS} - COALESCE(ca.wrong_count, 0), 0) AS attempts_left
     FROM challenges c
     LEFT JOIN challenge_completions cc
       ON cc.challenge_id = c.id AND cc.user_id = $1
     LEFT JOIN challenge_attempts ca
       ON ca.challenge_id = c.id AND ca.user_id = $1
     WHERE c.available_on = CURRENT_DATE AND c.id = (SELECT MAX(id) FROM challenges WHERE available_on = CURRENT_DATE)
     ORDER BY c.available_on DESC, c.id DESC`,
    [userId],
  );
  return result.rows;
}

// Admin sees everything, including the answer and how many students finished.
export async function listForAdmin() {
  const result = await pool.query(
    `SELECT ${columns("c.", true)},
       (SELECT COUNT(*)::int FROM challenge_completions cc WHERE cc.challenge_id = c.id) AS completions
     FROM challenges c
     ORDER BY c.available_on DESC, c.id DESC`,
  );
  return result.rows;
}

export async function findChallenge(id) {
  const result = await pool.query(
    `SELECT ${columns("", true)} FROM challenges WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function findAvailableChallenge(id) {
  const result = await pool.query(
    `SELECT ${columns()} FROM challenges WHERE id = $1 AND available_on = CURRENT_DATE`,
    [id],
  );
  return result.rows[0];
}

// Server-side only: includes the correct answer, used to check submissions.
export async function findForAnswer(id) {
  const result = await pool.query(
    `SELECT ${columns("", true)} FROM challenges WHERE id = $1 AND available_on = CURRENT_DATE`,
    [id],
  );
  return result.rows[0];
}

// Used to keep it to one challenge per day.
export async function findOnDate(date, ignoreId) {
  const result = await pool.query(
    "SELECT id, title FROM challenges WHERE available_on = COALESCE($1::date, CURRENT_DATE) AND id <> COALESCE($2::int, 0) LIMIT 1",
    [date, ignoreId],
  );
  return result.rows[0];
}

export async function isCompleted(challengeId, userId) {
  const result = await pool.query(
    "SELECT 1 FROM challenge_completions WHERE challenge_id = $1 AND user_id = $2",
    [challengeId, userId],
  );
  return result.rowCount > 0;
}

export async function getWrongCount(challengeId, userId) {
  const result = await pool.query(
    "SELECT wrong_count FROM challenge_attempts WHERE challenge_id = $1 AND user_id = $2",
    [challengeId, userId],
  );
  return result.rows[0]?.wrong_count ?? 0;
}

export async function addWrongAttempt(challengeId, userId) {
  const result = await pool.query(
    `INSERT INTO challenge_attempts (challenge_id, user_id, wrong_count)
     VALUES ($1, $2, 1)
     ON CONFLICT (challenge_id, user_id)
     DO UPDATE SET wrong_count = challenge_attempts.wrong_count + 1
     RETURNING wrong_count`,
    [challengeId, userId],
  );
  return result.rows[0].wrong_count;
}

export async function insertChallenge(values, attachmentPath, createdBy) {
  const result = await pool.query(
    `INSERT INTO challenges
       (title, subject, description, difficulty, xp_reward, coin_reward,
        available_on, attachment_path, created_by, correct_answer, options)
     VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::date, CURRENT_DATE), $8, $9, $10, $11::text[])
     RETURNING ${columns("", true)}`,
    [
      values.title, values.subject, values.description, values.difficulty,
      values.xp_reward, values.coin_reward, values.available_on, attachmentPath,
      createdBy, values.correct_answer, values.options,
    ],
  );
  return result.rows[0];
}

export async function saveChallenge(id, values, attachmentPath) {
  const result = await pool.query(
    `UPDATE challenges
     SET title = $1, subject = $2, description = $3, difficulty = $4,
         xp_reward = $5, coin_reward = $6,
         available_on = COALESCE($7::date, available_on), attachment_path = $8,
         correct_answer = $9, options = $10::text[]
     WHERE id = $11
     RETURNING ${columns("", true)}`,
    [
      values.title, values.subject, values.description, values.difficulty,
      values.xp_reward, values.coin_reward, values.available_on, attachmentPath,
      values.correct_answer, values.options, id,
    ],
  );
  return result.rows[0];
}

// Returns the deleted row's file path so the controller can remove the file.
export async function deleteChallengeById(id) {
  const result = await pool.query(
    "DELETE FROM challenges WHERE id = $1 RETURNING attachment_path",
    [id],
  );
  return result.rows[0];
}

// Marks the challenge done and pays the reward in one transaction.
// Returns null when the student already completed it.
export async function completeChallengeFor(challenge, userId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const done = await client.query(
      `INSERT INTO challenge_completions (challenge_id, user_id)
       VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id`,
      [challenge.id, userId],
    );
    if (done.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const updated = await client.query(
      `UPDATE users SET xp = xp + $1, coins = coins + $2
       WHERE id = $3 RETURNING ${USER_COLUMNS}`,
      [challenge.xp_reward, challenge.coin_reward, userId],
    );
    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}