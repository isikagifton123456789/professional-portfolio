# Portfolio API

This Node.js service is intended to run locally during setup and on Render in production. The Vercel frontend should call its REST API; Firebase Admin credentials stay inside this backend and are never sent to the browser.

## Local setup

1. Install dependencies with `npm install` from this directory.
2. Copy `.env.example` to `.env`.
3. Store the Firebase service-account JSON in a local file under `credentials/`. This directory is gitignored.
4. Set `GOOGLE_APPLICATION_CREDENTIALS` in `.env` to that file path. Do not put the JSON key in the frontend or commit it.
5. Run `npm run migrate:dry-run` to list the documents that would be created.
6. After confirming the dry run, run `npm run migrate` to seed Firestore.
7. Start the API with `npm run dev`.

The seed operation creates missing documents only. If a document already exists, it is skipped so a rerun does not overwrite later edits. Project media is recorded as a reference to the current frontend asset; Cloudinary migration is a later step.

## Read-only API

- `GET /health`
- `GET /api/content/home`
- `GET /api/content/projects`
- `GET /api/content/experience`

There are deliberately no write endpoints yet. CORS is not authentication. Add admin authentication and verify Firebase ID tokens before enabling any content writes or deploying an admin editor publicly.

## Render

Create a Node web service and set its root directory to `backend`. Set the build command to `npm install` and the start command to `npm start`. Configure `FRONTEND_ORIGINS` with the exact deployed Vercel origin. Add the Firebase service-account JSON as a Render Secret File and set `GOOGLE_APPLICATION_CREDENTIALS` to its mounted path. Never add the key to Git or Vercel frontend environment variables.