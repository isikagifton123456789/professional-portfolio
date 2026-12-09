# Portfolio API

This Node.js service is intended to run locally during setup and on Render in production. The Vercel frontend should call its REST API; Firebase Admin credentials stay inside this backend and are never sent to the browser.

## Local setup

1. Install dependencies with `npm install` from this directory.
2. Copy `.env.example` to `.env`.
3. Store the Firebase service-account JSON in a local file under `credentials/`. This directory is gitignored.
4. Set `GOOGLE_APPLICATION_CREDENTIALS` in `.env` to that file path. Do not put the JSON key in the frontend or commit it.
5. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to `.env`. Keep the API secret on the backend only.
6. Run `npm run migrate:dry-run` to list the documents that would be created.
7. After confirming the dry run, run `npm run migrate` to seed Firestore.
8. Start the API with `npm run dev`.

The seed operation creates missing documents only. If a document already exists, it is skipped so a rerun does not overwrite later edits. Project media is recorded as a reference to the current frontend asset; Cloudinary migration is a later step.

## API

- `GET /health`
- `GET /api/content/home`
- `PUT /api/admin/content/home`
- `POST /api/admin/content/home/profile-image` (multipart field `image`)
- `GET /api/content/projects`
- `GET /api/content/experience`
- `PUT /api/admin/content/experience`
- `POST /api/admin/projects`
- `PUT /api/admin/projects/:id`
- `DELETE /api/admin/projects/:id`
- `POST /api/admin/projects/:id/images` (multipart field `image`)

Content writes and uploads are restricted to local development: the API binds to loopback by default and requires an allowed local frontend origin. Write requests are rejected when `NODE_ENV=production`. This is a local-development safeguard, not authentication. Before hosting an admin editor, add authentication and verify Firebase ID tokens on every write route. Image uploads are limited to 8 MB and JPEG, PNG, WebP, or GIF. Cloudinary secrets stay on the backend; only secure image URLs and public IDs are saved in Firestore.

## Render

Create a Node web service and set its root directory to `backend`. Set the build command to `npm install` and the start command to `npm start`. Configure `FRONTEND_ORIGINS` with the exact deployed Vercel origin. Add the Firebase service-account JSON as a Render Secret File and set `GOOGLE_APPLICATION_CREDENTIALS` to its mounted path. Set Cloudinary variables as Render secrets. Never add credentials to Git or Vercel frontend environment variables.