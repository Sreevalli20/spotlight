# SkillSphere

**Know Your Skills. Close Your Gaps. Build Your Future.**

SkillSphere is a student career intelligence platform: Career DNA assessment,
skill gap analysis, personalized learning roadmaps, a project vault, a
placement arena with coding quizzes, achievements, and a shareable Career
Passport — all computed with local deterministic logic (no external AI APIs).

## Repository layout

- `client/` — React + Vite + Tailwind CSS frontend (JavaScript/TypeScript).
- `skillsphere_server/` — Serverpod 4.2 backend (Dart) with PostgreSQL,
  email/password auth, and a `ProfileEndpoint` for per-user profile storage.
  It also serves the built React app at the site root via `FlutterRoute`.
- `skillsphere_client/` — generated Serverpod Dart client.
- `scripts/build-web.mjs` — builds `client/` and syncs `dist/` into
  `skillsphere_server/web/app` for deployment.

## Local development

Frontend:

```bash
cd client
npm install
npm run dev
```

Backend (requires Dart SDK and Docker for the dev database):

```bash
# from repo root
dart pub get
cd skillsphere_server
serverpod run start   # or: dart bin/main.dart --apply-migrations
```

To serve the built frontend from the Serverpod web server:

```bash
node scripts/build-web.mjs   # produces skillsphere_server/web/app
```

## Deployment

Deployed on Serverpod Cloud. From `skillsphere_server/`:

```bash
serverpod cloud deploy
```

The `pre_deploy` hook in `scloud.yaml` rebuilds the React client and copies it
into `web/app` before upload.
