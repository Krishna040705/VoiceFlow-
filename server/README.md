# VoiceFlow Local API (Database-backed)

This is a minimal Express server that replaces the Google Apps Script + Sheets backend with a proper database (SQLite).

- Authentication endpoints keep the same request/response shape as your current frontend expects.
- Users are stored in `server/data.sqlite` with hashed passwords (bcrypt).

## Endpoints

- `POST /api/auth` — accepts `{ action: 'signup'|'login', name?, email, password }`
  - Response shape: `{ success: boolean, message: string, data: { name, email } | null }`
- `GET /api/health` — returns `{ status: 'ok' }`

## Quick start (Windows PowerShell)

```powershell
cd "d:\Text to Speech\server"
# Install dependencies
npm install

# Start the server
npm start
```

The API will be available at: `http://localhost:3000`.

## Point the frontend to this API

Edit `auth.js` and set:
```js
const API_URL = 'http://localhost:3000/api/auth';
```
Then load `auth.html` in your browser and test signup/login.

## Database file

The SQLite database file is stored at `server/data.sqlite`. You can back it up or inspect it with any SQLite viewer.

## Notes

- Passwords are hashed with bcryptjs.
- CORS is enabled for all origins for local testing. Tighten this for production.
- For production hosting, consider Postgres (e.g., Supabase) or a managed SQLite host; you can keep the same API contract but plug a different DB under `db.js`.
