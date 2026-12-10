# Internship Tracker

A Next.js app for organising internship opportunities and tracking application progress. PostgreSQL stores internships, applications, and votes; Prisma is the server-only data layer.

## Fresh clone setup

Start PostgreSQL, create a local environment file, install the pinned packages, apply the checked-in migrations, seed sample data, then build and start the app:

~~~bash
docker compose up -d
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run reset-data
npm run build
npm start
~~~

On PowerShell, use `Copy-Item .env.example .env` instead of `cp`. The compose file maps PostgreSQL to port 5433 to avoid colliding with a PostgreSQL service already using port 5432. The database is `internship` with local development credentials defined in `compose.yaml` and `.env.example`.

`npm run db:migrate -- --name <migration-name>` creates and applies a migration during development. `npm run reset-data` clears and reseeds the database from `data/seed/`.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Introduces the tracker |
| `/internships` | Lists opportunities and lets visitors vote once per opportunity |
| `/internships/[id]` | Shows one internship |
| `/applications` | Creates, updates, and deletes tracked applications through the API |
| `/applications/[id]` | Shows an application's details |

## API routes

All errors use `{ "error": { "code": "...", "message": "..." } }`. Validation errors also include a `fields` object. Malformed JSON returns 400, invalid fields return 422, and unexpected errors return a generic 500 response.

| Method and URL | Body or query | Success | Other statuses |
| --- | --- | --- | --- |
| `GET /api/internships` | — | 200 with `{ "internships": [...] }` | 500 |
| `GET /api/applications` | — | 200 with applications and their internship summaries | 500 |
| `GET /api/applications/1` | — | 200 with one application | 400 invalid ID; 404 missing application; 500 |
| `POST /api/applications` | `{"internshipId":1,"status":"Applied","appliedAt":"2026-12-10","notes":"Sent my CV."}` | 201 with the application | 400 malformed JSON; 409 already tracked; 422 field errors; 404 internship missing; 500 |
| `PUT /api/applications/1` | Same fields as POST | 200 with the updated application | 400 invalid ID or JSON; 409 already tracked by another application; 422 field errors; 404 missing application or internship; 500 |
| `DELETE /api/applications/1` | — | 204 with no body | 400 invalid ID; 404 missing application; 500 |
| `GET /api/votes?internshipId=1&voterId=11111111-1111-4111-8111-111111111111` | Optional internshipId and voterId query parameters | 200 with vote count and whether this browser voted | 400 invalid parameters; 404 internship missing; 500 |
| `POST /api/votes` | `{"internshipId":1,"voterId":"11111111-1111-4111-8111-111111111111"}` | 201 recorded; 200 duplicate browser vote | 400 malformed JSON; 422 field errors; 404 internship missing; 500 |

Example requests:

~~~bash
curl -i http://localhost:3000/api/internships
curl -i http://localhost:3000/api/applications
curl -i http://localhost:3000/api/applications/1
curl -i -X DELETE http://localhost:3000/api/applications/4
curl -i -X POST http://localhost:3000/api/applications -H "Content-Type: application/json" -d '{"internshipId":4,"status":"Applied","appliedAt":"2026-12-10","notes":"Sent my CV."}'
curl -i -X PUT http://localhost:3000/api/applications/5 -H "Content-Type: application/json" -d '{"internshipId":4,"status":"Interview","appliedAt":"2026-12-10","notes":"Interview scheduled."}'
curl -i -X DELETE http://localhost:3000/api/applications/5
curl -i "http://localhost:3000/api/votes?internshipId=1&voterId=11111111-1111-4111-8111-111111111111"
curl -i -X POST http://localhost:3000/api/votes -H "Content-Type: application/json" -d '{"internshipId":1,"voterId":"11111111-1111-4111-8111-111111111111"}'
npm run reset-data
~~~

Applications are limited to one per internship by a unique database constraint. Votes are also unique per internship and browser; Prisma increments the internship's vote counter in the same transaction that records the vote. The browser's UUID is a lightweight classroom identifier, not authentication.

## Verification

~~~bash
npm run lint
npm run build
~~~

To make the milestone tag after committing and pushing the final changes:

~~~bash
git tag milestone-3
git push --tags
~~~
