# AIxperts Labs — Backend API

Express + Postgres (Supabase) + Resend backend for the website forms and the admin dashboard.
It runs on **Vercel** as one serverless function (`/api/index.js` at the repo root loads
`server/src/app.js`), on the same domain as the website, so there is no separate server to host.

Every form submits to the API, which:
1. Saves the submission to Postgres and links it to a contact (by email)
2. Emails you (the business) a notification via Resend
3. Sends the visitor an auto-reply confirmation (optional, on by default)

## Setup

### 1. Database (Supabase)

1. Create a project at [supabase.com](https://supabase.com) (region: Mumbai, `ap-south-1`).
2. Supabase → **Connect** → copy the **Transaction pooler** connection string (port `6543`) and put
   your database password in it. This is `DATABASE_URL`.
3. Create the tables, once (safe to re-run after updates):
   ```bash
   DATABASE_URL="postgresql://…" npm run db:setup     # from the repo root or server/
   ```
   Or paste `server/db/schema.sql` into Supabase → SQL Editor → Run.

Every table has Row Level Security on with no policies, so Supabase's public API (anon key)
cannot read anything. Only this server, connecting with `DATABASE_URL`, can. Never put
`DATABASE_URL` in a `VITE_` variable.

### 2. Environment variables

Set these in Vercel → Project → Settings → Environment Variables (and locally in `server/.env`,
copied from `.env.example`):

- `DATABASE_URL` — the Supabase connection string above
- `RESEND_API_KEY` — [resend.com](https://resend.com) → API Keys
- `MAIL_FROM` — leave as `onboarding@resend.dev` until you verify your domain in Resend
- `MAIL_TO` — the inbox that receives new leads
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` — the admin login (see below)
- `FRONTEND_URL` — only needed if the API is called from another domain (CORS)

### 3. Run locally

```bash
npm install          # at the repo root
npm run dev          # website on http://localhost:3000, API on http://localhost:3000/api
```

The Vite dev server loads `server/.env` and serves the API in-process. Restart it after
changing server code. `node server/server.js` also runs the API on its own (port 5050).

### Moving data from the old MongoDB

```bash
cd server && npm i mongodb --no-save
MONGODB_URI="mongodb+srv://…" DATABASE_URL="postgresql://…" npm run migrate:mongo
```

Copies submissions, enrollments (with photos) and certificates. Safe to run twice. Old
`closed` enquiries become `won`, with a note saying so.

## API

### `POST /api/submissions`
Used by every form on the site.

```json
{
  "formType": "contact",       // "contact" | "consultation" | "free-consultation" | "enrollment"
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "9876543210",       // optional
  "company": "Acme Inc",       // optional
  "subject": "General Inquiry",// optional
  "message": "Hello!",         // optional
  "source": "contact-page"     // optional, free text
}
```

Response:
```json
{ "success": true, "message": "Thanks! Your message has been sent.", "data": { "id": "...", "emailSent": true } }
```

### `POST /api/enrollments`
Used by the `/enroll` page. Multipart form fields: `program`, `programSlug`,
`batchType` (`Regular` | `Weekend`), `name`, `guardianName`, `phone`, `email`,
`profile` (`Student` | `Working professional` | `MSME owner` | `Teacher / educator` | `Job seeker`),
`organization` (optional), `gstin` (optional, 15 characters), `consent=true`, and a required
`photo` (JPG/PNG, under 2 MB). Saves the enrollment, emails the team (photo attached) and
sends the learner a confirmation. Returns `{ enrollmentId: "AXL-ENR-12345", ... }`.

**Custom course requests.** When a learner picks "Something else" (or opens
`/enroll?course=custom`), send `requestType=custom`, `customTopic` (3–120 characters, what
they want to learn) and optional `customDetails` (up to 1000 characters) instead of
`program`/`programSlug`. The photo is optional for these. The ID starts with `AXL-REQ-`,
the team email is titled "New Custom Course Request", and the learner is told the team will
plan a course with them.

### `GET /api/certificates/verify?id=AXL/2026/0001`
Public. Used by the "Verify a Certificate" section on `/academy`.
Returns `404` if no certificate has that number, otherwise:
```json
{ "success": true, "data": { "certificateId": "AXL/2026/0001", "serialNo": "5806", "name": "Jane Doe", "program": "Prompt Engineering Masterclass", "hours": 10, "grade": "A1", "conduct": "Good", "fromDate": "...", "toDate": "...", "issuedAt": "...", "revoked": false } }
```
Links like `https://aixpertslabs.com/academy?cert=AXL/2026/0001` open the page and
verify that certificate automatically.

### `POST /api/certificates`
Admin-only (`x-admin-key` header). Issues a certificate so it can be verified on the website.
Send JSON, or multipart form data to attach the learner's photo as `photo` (JPG/PNG, under 2 MB):
```bash
curl -X POST https://<api-host>/api/certificates -H "x-admin-key: <ADMIN_API_KEY>" \
  -F certificateId=AXL/2026/0001 -F serialNo=5806 -F "name=Jane Doe" -F "guardianName=John Doe" \
  -F email=jane@example.com -F "program=Prompt Engineering Masterclass" -F hours=10 -F grade=A1 \
  -F conduct=Good -F fromDate=2026-10-05 -F toDate=2026-10-09 -F photo=@jane.jpg
```

| Field | Printed as |
|---|---|
| `certificateId` (required) | Certificate ID at the foot, used to verify online |
| `serialNo` (required) | क्रमांक / S. No. (the NSIC serial number) |
| `name`, `guardianName` (required) | Mr. / Ms. … son / daughter of … |
| `program` (required), `hours` | the course line, e.g. "…, 180 Hrs." |
| `fromDate`, `toDate`, `issuedAt` | from / to, and दिनांक / Date (defaults to today) |
| `grade`, `conduct` | grade, and conduct in Hindi and English (`Excellent`, `Very Good`, `Good`, `Satisfactory`) |
| `centre` | NSIC centre details and seal (default `bodhgaya`, see `src/config/centres.js`) |
| `photo` or `enrollmentId` | the photo; with `enrollmentId` and no upload, the enrollment's photo is used |

`email` (required) is never shown publicly.
To revoke a certificate, use the admin dashboard (Certificates → Revoke).

### `GET /api/health`
Basic health check.

## Admin dashboard

The website has an admin panel at `/admin` (source in `src/admin/`, built as its own page from `admin/index.html`). It shows every enquiry and enrollment from the website forms, lets you set a status and private notes, export CSV, see enrollment photos, and issue or revoke certificates.

There is one admin login. Set these in Vercel → Environment Variables and redeploy:

| Variable | What it is |
|---|---|
| `ADMIN_EMAIL` | The login email |
| `ADMIN_PASSWORD` | The login password (long and unique) |
| `ADMIN_SESSION_SECRET` | Random string, 32+ characters. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_SESSION_HOURS` | Optional. How long a login lasts (default 12) |

A login returns a signed token that the panel sends as `Authorization: Bearer <token>`. After 8 wrong passwords from one IP, logins from it are blocked for 15 minutes (tracked in the `admin_login_attempts` table, so it works across serverless instances). Changing `ADMIN_SESSION_SECRET` signs the admin out everywhere.

Admin endpoints (all under `/api/admin`, all need the token except login):

| Method | Path | Does |
|---|---|---|
| POST | `/login` | `{ email, password }` → `{ token, expiresAt }` |
| GET | `/stats` | Overview numbers, last 14 days, latest activity |
| GET | `/submissions` | Filters: `category` (contact, consultation, callback, enquiry, manual), `status` (a stage, or `open`), `q`, `from`, `to`, `followUp=due`, `contactId`, `page`, `limit` |
| POST | `/submissions` | Add a lead by hand `{ name, email or phone, company, status, nextAction, followUpOn, value }` |
| GET | `/pipeline` | Count and total value per stage |
| GET/PATCH/DELETE | `/submissions/:id` | Read, update `{ status, notes, nextAction, followUpOn, value, name, email, phone, company }`, delete |
| GET | `/enrollments` | Filters: `requestType` (program, custom), `status`, `q`, `from`, `to`, `page` |
| GET/PATCH/DELETE | `/enrollments/:id` | Read, update `{ status, notes }`, delete |
| GET | `/enrollments/:enrollmentId/photo` | The learner's photo |
| GET / PATCH | `/certificates`, `/certificates/:id` | List (with `q`), revoke or restore `{ revoked }` |
| GET | `/export/submissions.csv`, `/export/enrollments.csv` | CSV with the same filters |

Certificates are issued with the existing `POST /api/certificates`, which now also accepts the admin token.

Lead stages: `new`, `contacted`, `qualified`, `proposal`, `won`, `lost`, `spam`.

## Folder structure

```
api/index.js                 # (repo root) Vercel function → server/src/app.js
server/
  server.js                  # runs the API on its own (local / other hosts)
  db/schema.sql              # every table; run with `npm run db:setup`
  scripts/
    db-setup.js
    migrate-from-mongo.js
  src/
    app.js                   # express app + middleware
    constants/index.js       # allowed values (form types, stages, profiles…)
    config/
      env.js                 # reads environment variables
      db.js                  # Postgres pool, row → API mapping
      mailer.js              # Resend client
    services/                # submission, enrollment, certificate, contact, admin, mail, login limiter
    controllers/
    routes/
    middleware/              # validation, photo upload, admin auth, errors
```
