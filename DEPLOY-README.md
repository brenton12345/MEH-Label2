
# PrepLabeler — Deploy Ready (exact Replit UI & functionality)

This is your original Replit project, unchanged, plus deployment files for HTTPS hosting on Render.

## One-time setup (Render)
1. Create a new GitHub repo and push these files.
2. In **Render** → **New** → **Web Service**:
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `node dist/index.js`
3. Add environment variable **DATABASE_URL** pointing to your Neon/Supabase/RDS Postgres.
   - It must be a Postgres URL with SSL enabled (e.g. `?sslmode=require`).

## Local development (Node 20)
```bash
npm ci
npm run dev   # runs server/index.ts via tsx, and Vite dev middleware
```
Open http://localhost:5000

## Production run (after build)
```bash
npm run build
node dist/index.js
```

## Notes
- The server listens on `process.env.PORT` (defaults to 5000) and serves both API + client.
- DB code expects `DATABASE_URL` to be set (see `server/db.ts`).
- The UI and functionality are **exactly** your Replit version.
