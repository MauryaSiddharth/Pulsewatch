# PulseWatch

A full-stack, responsive **Uptime & Incident Monitoring** platform built with **React, Node.js, Express, MongoDB, Redis, BullMQ, and Nodemailer**.

PulseWatch automatically pings your websites and APIs on a schedule (`1`, `5`, or `10` minutes), measures response latency, detects real outages (ignoring single-check blips), and sends **Warning**, **Down**, and **Recovery** email alerts.

**Live Demo:** [https://pulsewatch-bay.vercel.app/](https://pulsewatch-bay.vercel.app/)

---

## Screenshots

### Landing Page
![PulseWatch Landing Page](docs/screenshots/landing-desktop.png)

### Dashboard
![PulseWatch Dashboard](docs/screenshots/dashboard.png)

### Monitor Details (Healthy / UP)
![PulseWatch Monitor UP](docs/screenshots/api_up.png)

### Monitor Details (Down & Incident)
![PulseWatch Monitor DOWN](docs/screenshots/api_down.png)

### Incidents Page
![PulseWatch Incidents](docs/screenshots/incidents.png)

---

## Tech Stack

- **Frontend:** React 19, React Router DOM, Vite, Axios, Inter & JetBrains Mono
- **Backend:** Node.js, Express 5, Mongoose, BullMQ, ioredis, Nodemailer, JWT (`jsonwebtoken`), `bcryptjs`
- **Database & Queue:** MongoDB (Atlas or local), Redis (Upstash/Redis Cloud or local)
- **Hosting:** Vercel (Frontend), Render (Backend)

---

## Project Structure

```text
Pulsewatch/
├── backend/
│   ├── config/
│   │   ├── db.js                        # MongoDB connection
│   │   └── redis.js                     # Redis connection
│   ├── controllers/
│   │   ├── auth.controller.js           # Register, login, profile, SMTP test
│   │   ├── incident.controller.js       # List & resolve incidents
│   │   ├── monitor.controller.js        # Monitor CRUD, toggle, summary
│   │   └── monitorHistory.controller.js # Paginated history & uptime stats
│   ├── middleware/
│   │   └── auth.middleware.js           # JWT protect middleware
│   ├── models/
│   │   ├── incident.model.js            # Incident schema (partial unique OPEN index)
│   │   ├── monitor.model.js             # Monitor schema
│   │   ├── monitorResult.model.js       # Check result logs
│   │   └── user.model.js                # User schema (bcrypt hashing)
│   ├── queues/
│   │   └── monitor.queue.js             # BullMQ queue definition
│   ├── routes/
│   │   ├── auth.route.js
│   │   ├── incident.route.js
│   │   └── monitor.route.js
│   ├── scheduler/
│   │   └── monitor.schedule.js          # Polls due monitors every 10s
│   ├── services/
│   │   ├── checkWebsite.service.js      # HTTP health checker & latency timer
│   │   ├── email.service.js             # Nodemailer HTML/text alerts
│   │   ├── incident.service.js          # 2-strike incident state machine
│   │   └── monitorJob.service.js        # Enqueues deduplicated BullMQ jobs
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validateUrl.js               # SSRF protection (DNS/IP validation)
│   ├── workers/
│   │   └── monitor.worker.js            # BullMQ worker (concurrency: 5)
│   ├── server.js                        # Express REST API
│   ├── start-all.js                     # Combined runner for free-tier hosting
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── _redirects                   # Netlify SPA routing
│   ├── src/
│   │   ├── api/client.js                # Axios instance + JWT interceptor
│   │   ├── components/
│   │   │   ├── AuthPage.jsx             # /login & /register
│   │   │   ├── Dashboard.jsx            # /dashboard + SMTP test banner
│   │   │   ├── IncidentsPage.jsx        # /incidents
│   │   │   ├── LandingPage.jsx          # /
│   │   │   ├── MonitorDetail.jsx        # /monitors/:id
│   │   │   └── Navbar.jsx
│   │   ├── App.jsx                      # React Router routes
│   │   ├── index.css                    # Responsive dark observability theme
│   │   └── main.jsx
│   ├── vercel.json                      # Vercel SPA routing
│   └── .env.example
└── docs/screenshots/                    # Desktop & mobile UI screenshots
```

---

## Why We Run 3 Backend Processes (Server + Scheduler + Worker)

Instead of putting everything into one Express server, PulseWatch splits the backend into **3 independent processes**:

1. **API Server (`server.js`)** — Handles user login/signup, dashboard queries, monitor CRUD, and stats.
   - *Why separate?* Users get instant API responses without waiting for slow external website pings or timeouts (up to 30 seconds).
2. **Scheduler (`scheduler/monitor.schedule.js`)** — Wakes up every **10 seconds**, checks MongoDB for monitors whose `nextCheckAt <= now`, and pushes deduplicated jobs (`monitor-<id>-<timestamp>`) into Redis/BullMQ.
   - *Why separate?* Keeps time-based polling simple and prevents duplicate jobs if multiple workers are running.
3. **Worker (`workers/monitor.worker.js`)** — Pulls jobs from the BullMQ queue (with `concurrency: 5`), pings each URL, records response time, updates incident state, and sends email alerts.
   - *Why separate?* You can scale workers horizontally (run 2, 5, or 10 workers) to monitor hundreds of URLs in parallel without slowing down the web API.

```text
React Frontend (Vite + React Router)
        │  (/api proxy locally, VITE_API_URL in prod)
        ▼
Express REST API (server.js) ──────► MongoDB (Users, Monitors, Results, Incidents)
                                           ▲
Scheduler (every 10s)                      │
        │                                  │
        ▼                                  │
Redis / BullMQ Queue ──► Worker(s) ────────┴──► Email Alerts (Nodemailer SMTP)
                   (concurrency: 5)             (Warning -> Down -> Recovered)
```

---

## How Incident & Email Logic Works

To avoid false alarms from a single network blip, PulseWatch uses a **2-strike state machine**:

1. **1st Failed Check** (`consecutiveFailures === 1`):
   - Does **not** open an incident yet.
   - Sends an early **`WARNING`** email to the monitor owner (if `emailAlerts` is enabled).
2. **2nd Consecutive Failed Check** (`consecutiveFailures >= 2`):
   - Opens an **`OPEN`** incident in MongoDB (protected by a partial unique index so only 1 `OPEN` incident can exist per monitor).
   - Sends a **`DOWN`** email with the failure reason and full clickable URL.
3. **Recovery Check** (`isUp === true`):
   - Resets `consecutiveFailures` to `0`.
   - Marks the `OPEN` incident as **`RESOLVED`** and sends a **`RECOVERED`** email.

---

## Key Features

- **Responsive Dark UI**: Mobile-first layout with semantic status badges (`UP`, `DOWN`, `PAUSED`), search filtering, and response-time bar charts.
- **Dynamic URL Routing**: Powered by `react-router-dom` (`/`, `/login`, `/register`, `/dashboard`, `/monitors/:id`, `/incidents?status=...`) with SPA rewrite support (`vercel.json` & `public/_redirects`).
- **SSRF Protection**: Validates URLs (`http`/`https` only) and blocks `localhost` and private IP ranges via `dns.lookup` before workers make any request.
- **Email Test & Toggle**: Test SMTP delivery from the dashboard (**Send Test Email**) and mute/unmute email alerts per monitor.

---

## Local Setup & Testing

### 1. Prerequisites
- Node.js `v18+`
- MongoDB (local or MongoDB Atlas)
- Redis (local or Upstash/Redis Cloud)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `MONGO_URI`, `JWT_SECRET`, `REDIS_URL`, and `SMTP_*` in `backend/.env`.

Start all **3 backend processes** in separate terminals:
```bash
# Terminal 1: API Server
npm run dev

# Terminal 2: Scheduler (polls every 10s)
npm run scheduler

# Terminal 3: Worker (processes checks & sends emails)
npm run worker
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `PORT` | Yes | API server port | `3000` |
| `MONGO_URI` | Yes | MongoDB connection string | `mongodb+srv://.../pulsewatch` |
| `JWT_SECRET` | Yes | Secret for signing JWTs | `your_jwt_secret` |
| `REDIS_URL` | Yes | Redis connection URI | `redis://localhost:6379` |
| `FRONTEND_URL` | Prod | Allowed CORS origin(s), comma-separated | `https://pulsewatch-bay.vercel.app` |
| `SMTP_HOST` | Alerts | SMTP host (Brevo / Gmail) | `smtp-relay.brevo.com` |
| `SMTP_PORT` | Alerts | SMTP port (`587` or `465`) | `587` |
| `SMTP_USER` | Alerts | SMTP username | `your-smtp-user` |
| `SMTP_PASS` | Alerts | SMTP password / App Password | `your-smtp-pass` |
| `SMTP_FROM` | Alerts | Verified sender email | `alerts@yourdomain.com` |

### Frontend (`frontend/.env`)
| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Prod | Backend API base URL (omit locally) | `https://pulsewatch-api.onrender.com/api` |

---

## Step-by-Step Deployment & Integration

1. **Databases & SMTP**:
   - Create a free **MongoDB Atlas** cluster (`MONGO_URI`).
   - Create a free **Upstash Redis** database (`REDIS_URL` using `rediss://...`).
   - Set up **Brevo** (verify sender & deactivate IP restriction for SMTP keys in **Security → Authorized IPs**) or **Gmail App Password**.
2. **Backend (Render / Railway)**:
   - **Free-Tier Option (Single Web Service — $0/month)**:
     - Deploy **1 Web Service** from `backend/` with **Start Command**: `npm run start:all` (runs API server, scheduler, and worker in one process).
     - Set all env vars (`PORT=3000`, `MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, `SMTP_*`, `FRONTEND_URL`).
     - *(Tip for Render Free Tier)*: Ping `https://your-backend-url.onrender.com/api/health` every 10 minutes using a free service like [cron-job.org](https://cron-job.org) so it stays awake.
   - **Multi-Service Option (Production Scaling)**:
     - **Web Service**: `npm start` (set all env vars + `PORT=3000`).
     - **Background Worker 1**: `npm run scheduler` (set `MONGO_URI`, `REDIS_URL`).
     - **Background Worker 2**: `npm run worker` (set `MONGO_URI`, `REDIS_URL`, `SMTP_*`).
3. **Frontend (Vercel / Netlify)** — deploy from `frontend/`:
   - Build command: `npm run build` | Output directory: `dist`.
   - Set `VITE_API_URL=https://your-backend-url.onrender.com/api`.
4. **Integrate CORS**:
   - Set `FRONTEND_URL=https://pulsewatch-bay.vercel.app` on the Backend Web Service and redeploy.
