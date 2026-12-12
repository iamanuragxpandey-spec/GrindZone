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

The server runs on http://localhost:8000 and creates the users table on start.

## Run the frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

Open http://localhost:5173.

## Progress
- Sprint 1: registration and login API
- Sprint 2: auth and role middleware, CORS, frontend structure, landing, login, register and terms pages
- Sprint 3 (next): connect the forms to the backend and build the dashboard