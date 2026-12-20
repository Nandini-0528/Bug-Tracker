# BugTrack — Bug Tracking System (MERN Stack)

**BugTrack** is a clean, responsive, full-stack **Bug Tracking System** built with the **MERN stack** (**MongoDB, Express.js, React.js, Node.js**). It was designed for a Software Developer Intern assessment with a focus on clean architecture, beginner-friendly code, robust validation, proper error handling, and a modern dashboard UI.

---

## Features

- **Executive Dashboard**
  - Real-time KPI summary cards showing **Total Bugs**, **Open Bugs**, **In Progress Bugs**, and **Resolved Bugs** (with resolution percentages and clickable filtering).
  - Visual **Status Distribution Donut Chart** and **Priority Breakdown** horizontal bars.
- **Complete Bug Management (CRUD)**
  - **Report a Bug** modal button in the header and sidebar (keyboard shortcut: `N`).
  - Fields: **Title**, **Description**, **Priority** (`Critical`, `High`, `Medium`, `Low`), **Status** (`Open`, `In Progress`, `Resolved`), plus optional **Module/Component** and **Reporter Name**.
  - Auto-generated readable ticket IDs (e.g., `BUG-1001`, `BUG-1002`) stored via an atomic MongoDB counter.
  - **Edit** any bug with pre-filled validation-checked form.
  - **Inline Status Updates** directly inside the table, Kanban board, or detail drawer (`PATCH /api/bugs/:id/status`).
  - **Delete** bugs safely using a custom confirmation dialog (no `window.confirm`).
- **Search, Filter & Sort**
  - Debounced server-side MongoDB search across Bug ID, Title, Description, Module, and Reporter (keyboard shortcut: `/`).
  - Filter by **Status**, **Priority**, and **Module**.
  - Sort by Newest, Oldest, Recently Updated, Priority, or Title.
  - Toggle between **Table View** and **Kanban Board View** on the **All Bugs** page.
  - **Export to CSV** utility for visible bug records.
- **Analytics & System Health Views**
  - Affected module frequency chart and recent ticket activity feed.
  - Live **System Health** diagnostics page checking Express API uptime and MongoDB connection state (`GET /api/health`).
- **Responsive Design**
  - Persistent dark Obsidian sidebar on desktop (`>= 1024px`) and smooth slide-over navigation drawer on mobile/tablet.
  - Automatically switches from a full data table on desktop to stacked cards on mobile screens.
- **Validation & Error Handling**
  - Matching client-side and server-side validation with field-level error messages.
  - Centralized Express error handler handling Mongoose `ValidationError`, `CastError`, duplicate keys, malformed JSON, and disconnected database states (`503 Service Unavailable`).
  - Graceful offline/disconnected banner in React with one-click retry.

---

## Screenshots

### Dashboard Overview
![BugTrack Dashboard](docs/screenshots/dashboard.png)

### All Bugs — Table View
![BugTrack All Bugs Table](docs/screenshots/all-bugs-table.png)

### All Bugs — Kanban Board View
![BugTrack Kanban Board](docs/screenshots/kanban-board.png)

### Bug Detail Drawer
![Bug Detail Drawer](docs/screenshots/bug-detail-drawer.png)

### Report a Bug Modal
![Report a Bug Modal](docs/screenshots/report-bug-modal.png)

### Analytics & Insights
![BugTrack Analytics](docs/screenshots/analytics.png)

### System Health & API Reference
![BugTrack System Health](docs/screenshots/system-health.png)

### Mobile Responsive Layout
<img src="docs/screenshots/mobile-dashboard.png" alt="BugTrack Mobile Dashboard" width="320" />

---

## Project Structure

```text
Bug-Tracker/
├── README.md
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env.example               # Copy to .env before running
│   └── src/
│       ├── server.js              # Entry point: loads env, connects MongoDB, starts Express
│       ├── app.js                 # Express app (Helmet, CORS, JSON parser, routes, errors)
│       ├── config/
│       │   └── db.js              # Mongoose connection helper & health status
│       ├── models/
│       │   ├── Bug.js             # Bug schema, validation, indexes & auto bugKey hook
│       │   └── Counter.js         # Atomic sequence generator for BUG-1001 IDs
│       ├── controllers/
│       │   └── bugController.js   # CRUD logic, regex-safe search & stats aggregation
│       ├── routes/
│       │   └── bugRoutes.js       # /api/bugs REST route definitions
│       ├── middleware/
│       │   ├── validateBug.js     # DB guard, ID validation & payload validation
│       │   └── errorHandler.js    # Centralized 404 & error handler
│       └── seeds/
│           └── seedBugs.js        # Optional sample bug seeder script
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js             # Vite + React + Tailwind v4 + /api dev proxy
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── index.css              # Design tokens, typography & animations
        ├── App.jsx                # Root app state, views, shortcuts & modals
        ├── api/
        │   └── bugApi.js          # Clean REST API client with ApiError parsing
        ├── constants/
        │   └── bugOptions.js      # Shared status, priority, module & style config
        ├── hooks/
        │   └── useDebounce.js     # Debounced search input hook
        ├── utils/
        │   ├── formatters.js      # Date formatting, initials & RFC 4180 CSV export
        │   └── validateBugForm.js # Client-side validation matching backend rules
        └── components/
            ├── Sidebar.jsx
            ├── Header.jsx
            ├── StatCards.jsx
            ├── AnalyticsCharts.jsx
            ├── FilterToolbar.jsx
            ├── BugTable.jsx
            ├── BugBoard.jsx
            ├── BugFormModal.jsx
            ├── BugDetailDrawer.jsx
            ├── DeleteConfirmModal.jsx
            ├── StatusBadge.jsx
            ├── ToastContainer.jsx
            ├── ConnectionBanner.jsx
            ├── SystemHealthView.jsx
            └── EmptyState.jsx
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check Express server status, uptime, and MongoDB connection state |
| `GET` | `/api/bugs` | List bugs (supports `?search=&status=&priority=&module=&sort=&limit=`) |
| `GET` | `/api/bugs/stats` | Aggregated KPI counts, priority/module breakdown & recent activity |
| `GET` | `/api/bugs/:id` | Get a single bug by MongoDB `_id` or `BUG-XXXX` key |
| `POST` | `/api/bugs` | Create a new bug report |
| `PUT` | `/api/bugs/:id` | Update bug title, description, priority, status, module, or reporter |
| `PATCH` | `/api/bugs/:id/status` | Quickly update only the status of a bug |
| `DELETE` | `/api/bugs/:id` | Permanently delete a bug |

---

## Prerequisites (Windows 11)

1. **Node.js (LTS recommended — v18+ or v20+)**
   - Download from [https://nodejs.org](https://nodejs.org)
   - Verify in PowerShell:
     ```powershell
     node -v
     npm -v
     ```
2. **MongoDB Database** — Choose **Option A** (Local) **or Option B** (Cloud Atlas):
   - **Option A — Local MongoDB Community Server (Recommended for offline use):**
     1. Download from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
     2. During installation, check **"Install MongoDB as a Service"**.
     3. MongoDB will run automatically at `mongodb://127.0.0.1:27017`.
     4. Optional: Verify the service in PowerShell:
        ```powershell
        Get-Service -Name MongoDB
        ```
        If stopped, start it with `Start-Service -Name MongoDB`.
   - **Option B — MongoDB Atlas (Free Cloud Tier, no local install required):**
     1. Create a free cluster at [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas).
     2. Create a database user under **Database Access**.
     3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for local testing).
     4. Click **Connect → Drivers** and copy your connection string:
        ```text
        mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bugtrack?retryWrites=true&w=majority
        ```
     5. Paste it as `MONGO_URI` inside `backend/.env`.

---

## Step-by-Step Setup & Running Locally on Windows 11

Open **Windows Terminal** or **PowerShell**.

### 1. Clone the Repository

```powershell
git clone https://github.com/Nandini-0528/Bug-Tracker.git
cd Bug-Tracker
```

### 2. Configure & Start the Backend (`backend/`)

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Review `backend/.env` (excluded from Git via `.gitignore`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bugtrack
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

*(If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.)*

*(Optional)* Seed 10 realistic sample bugs into MongoDB so the dashboard looks populated right away:

```powershell
npm run seed
```

Start the Express backend server with auto-reload (`nodemon`):

```powershell
npm run dev
```

You should see:
```text
[API] BugTrack backend running at http://localhost:5000
[API] Health check available at http://localhost:5000/api/health
[DB] MongoDB connected: 127.0.0.1/bugtrack
```

### 3. Install & Start the Frontend (`frontend/`)

Open a **second** PowerShell tab/window from the project root and run:

```powershell
cd frontend
npm install
npm run dev
```

Vite will start the React app at:
```text
http://localhost:5173
```

Open `http://localhost:5173` in your browser (Chrome, Edge, or Firefox). Vite automatically proxies all `/api/*` requests to `http://localhost:5000`.

### 4. Production Build (Optional Verification)

To build an optimized production bundle of the React frontend:

```powershell
cd frontend
npm run build
```

---

## Keyboard Shortcuts

- `/` — Focus the global search bar
- `N` — Open the **Report a Bug** modal
- `Esc` — Close any open modal or detail drawer

---

## Known Limitations

- **No user authentication or role-based access control** — Reporter names are entered freely per bug report to keep the workflow simple for this assessment.
- **No file/image attachment uploads** — Bug reports store structured text fields (title, description, priority, status, module, reporter) in MongoDB.
- **Single-workspace model** — All bugs belong to one shared project workspace rather than multiple teams or projects.
- **Manual/scripted API verification** — Core CRUD, validation, search, and UI flows were tested with automated verification scripts and browser QA, without a formal Jest/Vitest test suite committed yet.

---

## AI Development Experience (Code0)

> **Note:** Replace the placeholders below with the 3–5 real tasks you completed using the **Code0 VS Code Extension** (`frigga.code0`) before final submission.

1. **[Task 1 Title]**
   - **How Code0 helped:** _Describe the assistance you requested._
   - **What I independently verified:** _Describe how you tested/checked the output._
   - **Final outcome:** _Describe what changed in the project._
2. **[Task 2 Title]**
   - **How Code0 helped:** _..._
   - **What I independently verified:** _..._
   - **Final outcome:** _..._
3. **[Task 3 Title]**
   - **How Code0 helped:** _..._
   - **What I independently verified:** _..._
   - **Final outcome:** _..._

---

## Troubleshooting

### "Backend server is not reachable"
- **Cause:** The Express API is not running on port `5000`, or the Vite proxy target does not match.
- **Fix:** Start the backend from `backend/` with `npm run dev` and confirm `http://localhost:5000/api/health` responds.

### "MongoDB database connection required" / `DB_DISCONNECTED`
- **Cause:** MongoDB service is stopped, not installed, or `MONGO_URI` is missing/invalid.
- **Fix:**
  - Make sure `backend/.env` exists (`Copy-Item backend\.env.example backend\.env`).
  - **Local MongoDB:** Run `Get-Service MongoDB`, then `Start-Service MongoDB` if stopped.
  - **MongoDB Atlas:** Verify username, password (URL-encode special characters like `@`, `#`, `%`), and your IP allowlist under **Network Access**.

### Port already in use (`EADDRINUSE`)
- **Cause:** Another process is already using port `5000` (backend) or `5173` (frontend).
- **Fix:** Stop the existing process, or change `PORT=5001` in `backend/.env` and update `target` inside `frontend/vite.config.js` to `http://localhost:5001`.

### CORS error in browser console
- **Cause:** Frontend origin does not match `CLIENT_ORIGIN` in `backend/.env`.
- **Fix:** Set `CLIENT_ORIGIN` to the exact URL shown by Vite (e.g., `http://localhost:5173` or `http://localhost:5174`) and restart the backend.

### PowerShell script execution error (`npm.ps1 cannot be loaded`)
- **Cause:** Windows PowerShell execution policy blocks `.ps1` shims.
- **Fix:** Run `npm.cmd run dev` instead of `npm run dev`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### Duplicate or stale sample data
- **Cause:** `npm run seed` skips inserting when bugs already exist.
- **Fix:** To wipe and re-seed the 10 sample tickets, run `npm run seed -- --reset`.

### Changes in `.env` not taking effect
- **Cause:** The running server cached previous environment variables.
- **Fix:** Stop the backend (`Ctrl+C`) and restart it with `npm run dev`.

### Quick Verification Commands (PowerShell)

```powershell
# Check API & MongoDB health directly
Invoke-RestMethod http://localhost:5000/api/health

# Check what is using port 5000 or 5173
Get-NetTCPConnection -LocalPort 5000,5173 -ErrorAction SilentlyContinue |
  Select-Object LocalPort, State, OwningProcess
```
