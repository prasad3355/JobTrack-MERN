# JobTrack — Job Application Tracker

JobTrack is a full-stack **MERN** job application management platform built for the **Frigga Cloud Labs Software Developer Intern** practical assessment. It replaces messy spreadsheets with a clean, responsive SaaS workspace backed by live **MongoDB Atlas** data.

---

## Features

- **Full Application CRUD:** Create, view, edit, and delete job applications with inline delete confirmation and duplicate-submission protection.
- **Rich Application Metadata:** Track company, role, status (`Applied`, `Interview`, `Selected`, `Rejected`), priority (`Low`, `Medium`, `High`), location, job URL (`http`/`https`), applied date, interview date, and notes (500-character limit).
- **Real-Time Analytics:** Live KPI cards (**Total Applications**, **Applied**, **Interviews**, **Selected**, **Rejected**) and a segmented **Pipeline Breakdown** bar powered by MongoDB's `$group` aggregation endpoint (`GET /api/jobs/stats`).
- **Upcoming Interviews & Recent Activity:** Live dashboard panels and a top-bar notification popover derived strictly from stored `interviewDate` and `updatedAt` timestamps.
- **Search, Filter & Sort:** 300ms debounced search across company, role, and location (with `Ctrl/⌘ + K` focus shortcut), status tabs with live counts, priority filter, and sorting (`newest`, `oldest`, `interview`, `company`).
- **Inline Status Updates & Timeline Stepper:** Update an application's status directly from the desktop table row (`PUT /api/jobs/:id`), with visual 4-stage pipeline progress indicators.
- **Responsive SaaS Layout:** Collapsible dark sidebar and table view on desktop (`>= 900px`); slide-over navigation drawer and card layout on tablet/mobile.
- **CSV Export:** One-click RFC 4180-escaped export of the currently filtered applications to `jobtrack-applications.csv`.
- **Validation & Error Handling:** Client-side inline validation plus Mongoose schema validation, field allowlisting, and normalized Axios error messages (`error.userMessage`).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Axios, Custom Responsive CSS |
| **Backend** | Node.js, Express 5, Mongoose 9, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **Tooling** | `nodemon`, `oxlint`, Node.js built-in smoke test (`assert` + `fetch`) |

---

## Architecture & Folder Structure

```text
+-------------------------------------------------------------------+
|                     React 19 + Vite Frontend                      |
|  Sidebar  |  TopBar (⌘K Search, Interview Bell)  |  ModalDrawer   |
|  StatsBar |  OverviewInsights | JobTable / JobList | JobForm      |
|                        services/jobService.js (Axios)             |
+---------------------------------+---------------------------------+
                                  | HTTP/JSON (REST API)
                                  v
+-------------------------------------------------------------------+
|                   Node.js + Express 5 Backend                     |
|  server.js -> routes/jobRoutes.js -> controllers/jobController.js |
|                       middleware/errorHandler.js                  |
|                            models/Job.js                          |
+---------------------------------+---------------------------------+
                                  | Mongoose 9
                                  v
+-------------------------------------------------------------------+
|                       MongoDB Atlas (jobtrack)                    |
|                          Collection: jobs                         |
+-------------------------------------------------------------------+
```

```text
JobTrack/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB Atlas connection & optional DNS override
│   ├── controllers/
│   │   └── jobController.js       # CRUD, stats aggregation, filtering & sorting
│   ├── middleware/
│   │   └── errorHandler.js        # ValidationError, CastError & JSON error handling
│   ├── models/
│   │   └── Job.js                 # Mongoose schema & validators
│   ├── routes/
│   │   └── jobRoutes.js           # /api/jobs REST routes
│   ├── tests/
│   │   └── smoke.test.js          # Live API smoke & regression test
│   ├── .env.example               # Safe environment variable template
│   ├── package.json
│   └── server.js                  # Express app startup (awaits DB connection)
├── docs/
│   └── dashboard.png              # Desktop dashboard screenshot
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── JobForm.jsx        # Add/edit form with validation & submit lock
│   │   │   ├── JobList.jsx        # Responsive card view + delete confirmation
│   │   │   ├── JobTable.jsx       # Desktop table view, inline status & pagination
│   │   │   ├── ModalDrawer.jsx    # Slide-over drawer for Add/Edit form
│   │   │   ├── OverviewInsights.jsx # Upcoming Interviews & Recent Activity
│   │   │   ├── Sidebar.jsx        # Collapsible dark sidebar & mobile drawer
│   │   │   ├── StatsBar.jsx       # 5 KPI cards & Pipeline Breakdown bar
│   │   │   └── TopBar.jsx         # ⌘K search, interview popover & Add Job CTA
│   │   ├── pages/
│   │   │   └── Dashboard.jsx      # State orchestration, filters & CSV export
│   │   ├── services/
│   │   │   └── jobService.js      # Axios instance & error normalization
│   │   ├── App.jsx
│   │   ├── index.css              # Responsive SaaS stylesheet
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+ (tested on Node.js 24)
- A **MongoDB Atlas** cluster (with your current IP allowed under *Network Access*)

### 1. Clone the Repository
```bash
git clone https://github.com/prasad3355/JobTrack-MERN.git
cd JobTrack-MERN
```

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and fill in your real MongoDB Atlas connection string (never commit `backend/.env`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

# Optional: comma-separated DNS servers if your network blocks SRV lookups
# MONGO_DNS_SERVERS=<dns-server-1>,<dns-server-2>
```

---

## Running Locally

### Start Backend API
```bash
cd backend
npm run dev     # development with nodemon
# or
npm start       # standard Node startup
```
The server waits for MongoDB Atlas to connect before listening on `http://localhost:5000`.

### Start Frontend
In a second terminal:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173`.

*(Optional: set `VITE_API_URL` in `frontend/.env` if your backend runs on a different URL; defaults to `http://localhost:5000/api/jobs`.)*

---

## Testing & Quality Checks

### Backend API Smoke Test
With the backend running against MongoDB Atlas:
```bash
cd backend
npm test
```
The smoke test verifies `/api/health`, `/api/jobs`, `/api/jobs/stats`, validation errors (`400`/`404`), and creates/updates/deletes a **single temporary record** (leaving existing data untouched).

### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description | Query / Body Notes |
|---|---|---|---|
| `GET` | `/api/health` | Health check | Returns `{ status: "ok" }` |
| `GET` | `/api/jobs/stats` | Aggregated status counts | Returns `{ Total, Applied, Interview, Selected, Rejected }` |
| `GET` | `/api/jobs` | List applications | Query params: `status`, `priority`, `search` (company/role/location), `sort` (`newest`, `oldest`, `interview`, `company`) |
| `GET` | `/api/jobs/:id` | Get single application | Returns `400` on invalid ObjectId, `404` if not found |
| `POST` | `/api/jobs` | Create application | Validates required `company`/`role`, enums, `http`/`https` `jobUrl`, max lengths; returns `201` |
| `PUT` | `/api/jobs/:id` | Update application | Partial or full update with `runValidators: true`; returns updated document |
| `DELETE` | `/api/jobs/:id` | Delete application | Returns `{ message: "Job deleted" }` or `404` |

---

## Screenshots

### Desktop Dashboard (`1440×900`)
![JobTrack Desktop Dashboard](docs/dashboard.png)

---

## Known Limitations & Future Roadmap

- **Single-user / no authentication:** As a scoped technical assessment MVP, all endpoints operate on a shared `jobs` collection without user login or JWT-based ownership. Adding authentication and per-user data isolation is the top roadmap item for multi-user deployment.
- **CORS configuration:** `cors()` is currently open for local development convenience and should be restricted via an environment-configured origin allowlist before public deployment.
- **Rate limiting & headers:** Security middleware (`helmet`, `express-rate-limit`) and automated frontend component tests are not yet configured.
- **Browser alerts:** Uses custom in-page confirmation controls and toast notifications rather than native browser dialogs; `upcomingInterviews` caches from the last unfiltered fetch (and updates synchronously on mutations).

---

## AI Development Experience (Code0)

> *Note: Replace each placeholder below with your own verified Code0 session notes before final submission. No entries have been fabricated.*

1. **[Awaiting genuine Code0 entry #1]** — Feature/task explored, prompt used, and outcome verified.
2. **[Awaiting genuine Code0 entry #2]** — Debugging or refactoring issue investigated with Code0.
3. **[Awaiting genuine Code0 entry #3]** — UI/UX or validation improvement validated manually.
4. **[Awaiting genuine Code0 entry #4]** — What worked well and what required manual engineering judgment.
