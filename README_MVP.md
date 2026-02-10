# BioSkillX — MVP Runbook

This file documents the minimal, runnable MVP for the BioSkillX project and how to validate it locally.

## Goal
Make the repo runnable as an MVP with a single backend process that serves the static frontend and provides the essential API endpoints (auth, labs, contact).

## What I changed (MVP):
- Backend (`backend/server.js`) now serves the `frontend/` folder when present so a single `node server.js` runs the site and API.
- Lab UI simplified and converted to assessment-style (progress bar, per-step remediation). Files changed in `frontend/` include `lab.html`, `css/lab.css`, and `js/lab.js`.
- Added `README_MVP.md` (this file) and a visualization diagram.

## Quick run (Windows / PowerShell)
1. Install backend dependencies (from repo root):

```powershell
cd backend
npm install
```

2. Run the backend (serves frontend automatically if `../frontend` exists):

```powershell
npm start
# or
node server.js
```

3. Open the site in your browser:

- http://localhost:5000/
- Labs: http://localhost:5000/lab.html

## Validation checklist performed
- Checked `backend/package.json` for required runtime dependencies (`express`, `mongoose`, `cors`, `jsonwebtoken`).
- Confirmed `/api/labs/submit` route exists and issues remediation via `remediationEngine`.
- Confirmed backend accepts missing MongoDB connection and continues in demo mode.
- Ensured static `frontend/` folder serve is enabled in `server.js` for MVP convenience.

## Next MVP suggestions (optional)
- Add a `start:mvp` script at root to run backend `cd backend && npm start` automatically.
- Add a minimal E2E smoke test script (curl) to POST a lab submission using a demo token.
- Bundle a small set of fixture users in `data/users.json` for demo login.

## Troubleshooting
- If the server prints "MongoDB not available. Running in limited demo mode.", the site will still serve but features requiring DB (user accounts, certificates) will be limited.
- Ensure port `5000` is free; change `PORT` via environment variable if needed.

