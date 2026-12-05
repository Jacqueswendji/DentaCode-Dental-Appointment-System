# DentaCode Solutions — Group 6 | COMP229 Project Part 2
Educational demo only: use fictitious records. Public registration creates staff accounts; do not use for real patient data. Restrict public access to the demo if needed.

## Local setup (PowerShell, Node 22.16+ / MongoDB running)
From this folder: `npm install --prefix backend` and `npm install --prefix frontend`. Copy `backend/.env.example` to `backend/.env`; replace JWT_SECRET with a random secret of at least 32 characters. Run `npm start --prefix backend` in one terminal and `npm run dev --prefix frontend` in another. Open http://localhost:5173. Register a fictitious account; from backend folder run `node scripts/bootstrapAdmin.js <registered-email>` once, then sign in again. Never commit .env.

## Tests
`node --test backend/tests/unit.test.js` (no database required). `npm run build --prefix frontend`. Existing PowerShell API tests are in tests/. Run against a dedicated test database, not real data. Cypress: `npm install` in root, `npm run e2e` with both servers running. AI Cypress recording must be captured separately using professor-approved workflow.

## Cloud
Create Atlas database and restricted database user; configure network access for hosting provider. Render web service: root directory repository root, build `npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend`, start `npm start --prefix backend`. Set MONGO_URI and JWT_SECRET in Render environment; never publish them. Register demo account and run bootstrap script against Atlas from trusted local terminal. Verify /api/health and all CRUD pages. CI/CD: screenshot deployed home, create branch, edit home paragraph, commit/push, open PR, merge, wait for deploy, refresh and capture after. Preserve actual GitHub authorship; each member reviews, tests and commits their assigned changes. Do not push the entire integrated archive as a single member if demonstrating individual contributions.
