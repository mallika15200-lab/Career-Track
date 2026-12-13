# CareerTrack backend

Node.js + Express + MongoDB Atlas API for the CareerTrack React/Vite frontend.

## Setup
1. Install Node.js 20 LTS or newer.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` and fill in the values.
4. Create a MongoDB Atlas database user and allow your current IP in Network Access. Paste the Atlas connection string into `MONGO_URI`; replace special characters in the DB password with URL-encoded values if needed.
5. Start with `npm run dev`.
6. Check `http://localhost:5000/api/health`; database should say `connected`.

## Create the first admin
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env` (12+ characters), then run `npm run seed:admin`. This is a one-time/updatable seed command. Never expose admin credentials in frontend code or allow public admin signup.

## Google OAuth
Create a Web application OAuth client in Google Cloud Console. Add `http://localhost:5173` as an authorized JavaScript origin. Put its Client ID in `GOOGLE_CLIENT_ID` in `.env`. The frontend must obtain a Google ID credential using Google Identity Services and POST `{ "credential": "<id-token>" }` to `/api/auth/google`. The backend verifies the token audience and verified email before issuing a CareerTrack JWT. Google login is student-only.

## API
- `POST /api/auth/register` `{name,email,password}` — student registration
- `POST /api/auth/login` `{email,password,role:"student"|"admin"}` — email/password login
- `POST /api/auth/google` `{credential}` — Google student login
- `GET /api/auth/me` — current account; Bearer token
- `GET/POST /api/applications` — student-owned applications
- `PATCH/DELETE /api/applications/:id` — student-owned application
- `GET/POST /api/interviews`, `DELETE /api/interviews/:id` — student-owned interviews
- `GET /api/admin/overview`, `/students`, `/applications` — admin-only
- `GET /api/health` — API and MongoDB status

All protected endpoints require `Authorization: Bearer <token>`. Passwords are bcrypt-hashed. Admin role is assigned only by the seed script; public registration always creates student accounts.

## Uploads
Resume upload endpoint/UI is intentionally not wired in this first backend milestone. Add it after the core auth and DB connection are verified so file validation, storage policy and access control can be tested properly.

## Frontend
Run the frontend separately in another terminal from `frontend/` using `npm run dev`. Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env`. The current frontend UI still needs to replace its temporary in-memory auth handlers with API calls to these endpoints.
