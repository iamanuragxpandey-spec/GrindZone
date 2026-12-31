# GrindZone

A gamified study and focus platform for students. Set study goals, finish daily challenges, earn XP and coins, and level up.
Built as a college web-development project, sprint by sprint. Web first, Android later.

## Tech stack

| Part | Tools |
| --- | --- |
| Backend | Node.js (ES modules), Express 5, PostgreSQL (pg), bcryptjs, JWT in an httpOnly cookie, multer 2 |
| Frontend | React 19, Vite, react-router-dom 7, Tailwind CSS v4 |
| Testing | Postman collection |

## Roles

| Role | What they can do |
| --- | --- |
| Student | Register with a required profile picture, manage own goals, answer daily challenges, earn XP and coins |
| Admin | Manage users, create/edit/delete daily challenges (with image or PDF), profile picture is optional |

## Features so far

- Sprints 1-4: auth (register/login/logout), JWT cookie, role-based access, goals CRUD, admin user list, frontend pages with protected routes.
- Sprint 5: file uploads (profile pictures, challenge images/PDFs) with type, size and content checks; profile page; daily challenges CRUD; server-side answer checking with 3 wrong tries; XP, coins and levels; dashboard built from the Figma design; long-scroll landing page with light/dark mode; cleaner folder structure; Postman collection.

## Run it locally

Needs Node 20+ and PostgreSQL.

1. Backend: `cd backend`, create a `.env` file:
Then `npm install` and `npm run dev`. Tables are created automatically on start.
2. Frontend: `cd frontend`, `npm install`, `npm run dev` (opens on http://localhost:5173).
3. Make an admin: register normally, then in pgAdmin run
`UPDATE users SET role='admin' WHERE email='you@example.com';`

## API

Base URL: `http://localhost:8000/api`. Login sets an httpOnly cookie called `token`.

### Auth

| Method | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | multipart/form-data: name, email, password, avatar (required) |
| POST | `/api/auth/login` | Public | JSON: email, password |
| POST | `/api/auth/logout` | Logged in | Clears the cookie |
| GET | `/api/auth/me` | Logged in | Current user with xp and coins |

### Profile

| Method | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| PUT | `/api/profile/avatar` | Logged in | multipart field `avatar`, jpeg/png/webp, max 2 MB |
| DELETE | `/api/profile/avatar` | Admin only | Students get 403, they must keep a picture |

### Goals

Goal routes live in `backend/src/routes/goalRoutes.js`: list, create, update and delete. Students manage their own goals.

### Users

| Method | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| GET | `/api/users` | Admin | List all users |

### Challenges

| Method | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| GET | `/api/challenges` | Logged in | Students: available challenges with `attempts_left`, never the answer. Admin: all, with `correct_answer` |
| GET | `/api/challenges/:id` | Logged in | Same rules as the list |
| POST | `/api/challenges` | Admin | multipart: title, subject, description, difficulty, xp_reward, coin_reward, available_on, correct_answer, options (one per line), optional `attachment` (image or PDF, max 5 MB) |
| PUT | `/api/challenges/:id` | Admin | Same fields as create |
| DELETE | `/api/challenges/:id` | Admin | Also removes the uploaded file |
| POST | `/api/challenges/:id/answer` | Student | JSON: `{ "answer": "Earth" }` |

### Answer endpoint rules

`POST /api/challenges/:id/answer`

| Case | Status | Response |
| --- | --- | --- |
| Correct | 200 | `correct: true`, XP and coins are added |
| Wrong | 200 | `correct: false`, `attempts_left` |
| Empty answer | 400 | Error message |
| Challenge has no answer set | 400 | "This challenge has no answer set yet" |
| Already completed | 409 | Cannot earn twice |
| Out of tries (3 wrong) | 403 | Locked |
| Admin calls it | 403 | Only students answer |

Answers are checked on the server: trimmed, case-insensitive, extra spaces collapsed, trailing `.` or `!` ignored, and numbers match even with commas (`179,980` = `179980`).
Level = `floor(xp / 100) + 1`.

### Upload rules

| Rule | Avatar | Challenge file |
| --- | --- | --- |
| Types | jpeg, png, webp | jpeg, png, webp, pdf |
| Max size | 2 MB | 5 MB |
| Checked | extension, mime type, first bytes of the file | same |
| Saved as | random UUID name in `backend/uploads/` | same |

Errors: `File type not allowed`, `File content does not match its type`, `File is too large`.

## Folder structure

## Testing

Import `docs/postman/GrindZone.postman_collection.json` into Postman. Log in as student or admin first, then run the requests. Each request has a status-code test.

## Commit style

`type(scope): description`, for example `feat(challenges): add answer endpoint`. One branch per sprint, merged into `main`.

## Roadmap

- Sprint 6: ban users, appeal/report flow, more admin control, AI study schedule
- Sprint 7: leaderboard and shop
- Sprint 8: VS battles (Socket.io)
- Sprint 9: Android app

## Sprint 6 API

All routes need the login cookie. "Admin" and "Student" are the role that may call it.

| Method | Path | Who | What it does |
|--------|------|-----|--------------|
| PATCH | /api/users/:id/ban | Admin | Bans a student. Body: `reason` (3 to 300 characters). 409 if already banned |
| PATCH | /api/users/:id/unban | Admin | Lifts a ban |
| POST | /api/appeals | Banned student | Sends an appeal. Body: `message` (10 to 1000). 409 if one is already pending |
| GET | /api/appeals/mine | Banned student | Lists my appeals |
| GET | /api/appeals | Admin | Lists all appeals, pending first |
| PATCH | /api/appeals/:id | Admin | Body: `decision` ("approve" or "reject") and `note`. Approving unbans the user |
| POST | /api/schedules/generate | Student | Asks the AI for a learning roadmap. Body: `goal`, `details`, `daily_minutes`, `duration_days`, `level`, `days` |
| POST | /api/schedules | Student | Saves a plan. Body: `title`, `plan` |
| GET | /api/schedules | Student | Lists my saved plans |
| DELETE | /api/schedules/:id | Student | Deletes a saved plan |
| POST | /api/ai/challenge-draft | Admin | AI draft for a new challenge. Body: `topic`, `difficulty`. Nothing is saved |

Other Sprint 6 rules:

- Students only see the challenge dated today. An admin cannot schedule two challenges on the same date (409).
- Goals are created by accepting an AI plan (one goal per week). They can be deleted but not edited.
- A banned user can only open the banned page and the appeal form. The ban applies on their next request or page refresh.
- The AI uses Google Gemini. Put `GEMINI_API_KEY` in `backend/.env`. The key never goes to the frontend.