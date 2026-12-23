# TaskFlow

Student Task Tracker (Option A). React and Vite send JSON requests to a separate Express server. Only the server accesses the Supabase PostgreSQL table via the Supabase Data API. The dashboard filters by status and title and calculates pending and completed totals from the full list.

## Local setup on Windows

Use Node 22.12+ or Node 24 with npm. In a dedicated Supabase project, run backend/schema.sql in the SQL editor. Check that the Data API is enabled for the public schema. Keep row level security enabled.

From the repository root, open PowerShell.

```powershell
cd backend
npm.cmd ci
Copy-Item .env.example .env
notepad .env
```

Set SUPABASE_URL to the project URL without /rest/v1. Put the project's server secret or legacy service role key in SUPABASE_SERVICE_ROLE_KEY. Keep it out of the frontend, screenshots and Git. Save, then run npm.cmd start. Check http://localhost:5000/api/health for a successful database read.

In a second terminal from the repository root run

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173. The local API defaults to http://localhost:5000. Use sample data only. This demo has no user login. Anyone reaching the Express endpoints can read and modify the shared tasks. CORS restricts browser origins but provides no authentication.

## API and tests

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/tasks | none | 200 | 500 |
| GET | /api/tasks/:id | none | 200 | 404, 500 |
| POST | /api/tasks | full task | 201 | 400, 500 |
| PUT | /api/tasks/:id | full task | 200 | 400, 404, 500 |
| DELETE | /api/tasks/:id | none | 200 | 404, 500 |

```json
{"title":"Review notes","description":"Practice React","priority":"Medium","dueDate":"2026-12-24","status":"Pending"}
```

Import TaskFlow.postman_collection.json into Postman. Set baseUrl to the server origin without a trailing slash. Run in order so the first request captures the new UUID. The delete request removes that test record. Save screenshots of each method and the 400 and 404 responses.

From backend, run node test.mjs to exercise the Express API with a temporary local database stand-in on ports 5050 and 5051. The simulated 503 tests the API's 500 response. Verify real persistence separately by reloading after restarting Express.

## Deployment

1. Connect this GitHub repo to a Render web service with root backend, build command npm ci and start command npm start. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as server secrets. Use the hosting port. Check /api/health.
2. Import the same repo in Vercel with root frontend, framework Vite, build npm run build and output dist. Set VITE_API_URL to the Render origin without /api/tasks before building.
3. Set FRONTEND_URL on Render to the exact Vercel origin without a trailing slash. Multiple origins can be comma-separated. Wait for restart.
4. Verify create, reload, edit, toggle, filter and delete on the live app. Capture deployment dashboards, hidden environment values, the live URL bar, the database and Git history. Record the app URL, API URL and repository URL in your report.

To export committed code without local secrets or dependencies, run from the repository root after committing all changes

```powershell
git archive --format=zip --prefix=2522-4CS-042_Mairaj_Final/ -o ../2522-4CS-042_Mairaj_Final.zip HEAD
```
