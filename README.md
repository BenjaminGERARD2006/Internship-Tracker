# Internship Tracker

A Next.js app for organising internship opportunities and tracking application progress. The internships list also lets each browser submit one vote per opportunity.

## Run locally

~~~bash
npm install
npm run dev
~~~

Open http://localhost:3000.

## Pages

| Route | Purpose |
| --- | --- |
| / | Introduces the tracker |
| /internships | Lists opportunities and lets visitors vote once per browser for each one |
| /internships/[id] | Shows one internship |
| /applications | Lists saved and submitted applications |
| /applications/[id] | Shows an application's details |

The main navigation appears on every page. Application pages also share a nested section layout.

## Votes API

Votes are stored in data/votes.json. The API returns JSON errors in one shape: { "error": { "code": "...", "message": "..." } }.

| Method and endpoint | Request | Success response | Other statuses |
| --- | --- | --- | --- |
| GET /api/votes | Optional voterId query parameter | 200 with totals for every internship | 400 invalid voter ID; 500 storage/read error |
| GET /api/votes?internshipId=1&voterId=... | Positive integer internship ID; optional UUID voter ID | 200 with that internship's count and whether this voter has voted | 400 invalid parameters; 404 internship not found; 500 storage/read error |
| POST /api/votes | JSON containing internshipId and voterId | 201 when recorded; 200 if the same browser already voted | 400 malformed JSON or missing fields; 422 fields fail validation; 404 internship not found; 500 storage/write error |

A browser creates and stores a random UUID in local storage, then sends it as voterId. The API uses that ID to prevent duplicate votes for the same internship. This is a lightweight classroom feature, not an identity or abuse prevention system. JSON file writes are suitable for local development; production deployments that use read-only or ephemeral filesystems need persistent storage.

## Try the API

Get all vote totals:

~~~bash
curl -i http://localhost:3000/api/votes
~~~

Get one internship's total and your vote status:

~~~bash
curl -i "http://localhost:3000/api/votes?internshipId=1&voterId=11111111-1111-4111-8111-111111111111"
~~~

Cast a vote (first request returns 201; the same voter and internship return 200 without adding another vote):

~~~bash
curl -i -X POST http://localhost:3000/api/votes \
  -H "Content-Type: application/json" \
  -d '{"internshipId":1,"voterId":"11111111-1111-4111-8111-111111111111"}'
~~~

Check validation and not-found responses:

~~~bash
curl -i -X POST http://localhost:3000/api/votes \
  -H "Content-Type: application/json" \
  -d '{"internshipId":1}'

# Valid JSON with invalid field values returns 422
curl -i -X POST http://localhost:3000/api/votes \
  -H "Content-Type: application/json" \
  -d '{"internshipId":0,"voterId":"not-a-uuid"}'

curl -i -X POST http://localhost:3000/api/votes \
  -H "Content-Type: application/json" \
  -d '{"internshipId":999,"voterId":"22222222-2222-4222-8222-222222222222"}'
~~~

## Verify

~~~bash
npm run lint
npm run build
~~~

Then visit /internships, vote for an opportunity, refresh the page, and confirm the count and voted state remain visible. Use a new UUID to cast a second vote; repeating the same UUID should not increase the count.
