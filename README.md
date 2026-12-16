# GrindZone

GrindZone is a gamified learning platform: daily study plans, focus sessions, battles, XP and coins.

## Stack
- Backend: Node.js, Express, PostgreSQL
- Frontend: React (JSX), Vite, Tailwind CSS

## Run the backend
1. Copy `backend/.env.example` to `backend/.env` and fill in your values.
2. `cd backend`
3. `npm install`
4. `npm run dev`

The server runs on http://localhost:8000 and creates the users and goals tables on start.

## Run the frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

Open http://localhost:5173.

## Roles (RBAC)
| Role | What they can do |
|------|------------------|
| student | Create, read, update and delete their own study goals |
| admin | Read all goals, delete any goal, open the admin users page |

New accounts are students. An admin is promoted with SQL:
`UPDATE users SET role = 'admin' WHERE email = 'you@example.com';`

## API
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| GET | /api/auth/me | logged in |
| GET | /api/goals | logged in (admin sees all) |
| GET | /api/goals/:id | owner or admin |
| POST | /api/goals | student |
| PUT | /api/goals/:id | owner |
| DELETE | /api/goals/:id | owner or admin |
| GET | /api/users | admin |

## Progress
- Sprint 1: registration and login API
- Sprint 2: auth and role middleware, CORS, frontend structure, landing, login, register and terms pages
- Sprint 3: forms connected to the backend, protected dashboard
- Sprint 4: study goals CRUD, role based access control, form validation, admin users page