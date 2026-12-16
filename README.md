# PulseWatch

A full-stack, responsive **Uptime & Incident Monitoring** platform built with **React, Node.js, Express, MongoDB, Redis, BullMQ, and Nodemailer**.

**Live Demo:** [https://pulsewatch-bay.vercel.app/](https://pulsewatch-bay.vercel.app/)

---

## Screenshots

### Desktop View
![PulseWatch Desktop Landing](docs/screenshots/landing-desktop.png)

### Mobile View
<img src="docs/screenshots/landing-mobile.png" alt="PulseWatch Mobile View" width="360" />

---

## Tech Stack

- **Frontend:** React 19, React Router DOM, Vite, Axios, Custom CSS (Responsive Dark UI)
- **Backend:** Node.js, Express 5, Mongoose, BullMQ, ioredis, Nodemailer, JWT (`jsonwebtoken`), `bcryptjs`
- **Database & Queue:** MongoDB (Atlas), Redis (Upstash)
- **Hosting:** Vercel (Frontend), Render (Backend)

---

## Project Structure

```text
Pulsewatch/
├── backend/
│   ├── config/
│   │   ├── db.js                     # MongoDB connection
│   │   └── redis.js                  # Redis connection
│   ├── controllers/
│   │   ├── auth.controller.js        # Register, login, profile, SMTP test
│   │   ├── incident.controller.js    # List & resolve incidents
│   │   ├── monitor.controller.js     # Monitor CRUD, toggle, summary
│   │   └── monitorHistory.controller.js # Paginated history & uptime stats
│   ├── middleware/
│   │   └── auth.middleware.js        # JWT protect middleware
│   ├── models/
│   │   ├── incident.model.js         # Incident schema (partial unique OPEN index)
│   │   ├── monitor.model.js          # Monitor schema
│   │   ├── monitorResult.model.js    # Check result logs
│   │   └── user.model.js             # User schema (bcrypt hashing)
│   ├── queues/
│   │   └── monitor.queue.js          # BullMQ queue definition
│   ├── routes/
│   │   ├── auth.route.js
│   │   ├── incident.route.js
│   │   └── monitor.route.js
│   ├── scheduler/
│   │   └── monitor.schedule.js       # Polls due monitors every 10s
│   ├── services/
│   │   ├── checkWebsite.service.js   # HTTP health checker & latency timer
│   │   ├── email.service.js          # Nodemailer HTML/text alerts
│   │   ├── incident.service.js       # 2-strike incident state machine
│   │   └── monitorJob.service.js     # Enqueues deduplicated BullMQ jobs
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validateUrl.js            # SSRF protection (DNS/IP validation)
│   ├── workers/
│   │   └── monitor.worker.js         # BullMQ worker (concurrency: 5)
│   ├── server.js                     # Express REST API
│   ├── start-all.js                  # Combined runner for free-tier hosting
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── _redirects                # Netlify SPA routing
│   ├── src/
│   │   ├── api/client.js             # Axios instance + JWT interceptor
│   │   ├── components/
│   │   │   ├── AuthPage.jsx          # /login & /register
│   │   │   ├── Dashboard.jsx         # /dashboard + SMTP test banner
│   │   │   ├── IncidentsPage.jsx     # /incidents
│   │   │   ├── LandingPage.jsx       # /
│   │   │   ├── MonitorDetail.jsx     # /monitors/:id
│   │   │   └── Navbar.jsx
│   │   ├── App.jsx                   # React Router routes
│   │   ├── index.css                 # Responsive dark observability theme
│   │   └── main.jsx
│   ├── vercel.json                   # Vercel SPA routing
│   └── .env.example
└── docs/screenshots/                 # Desktop & mobile UI screenshots
```

---

## Architecture & Core Logic

```text
React Frontend (Vercel) ──► Express API (server.js) ──► MongoDB Atlas
                                                              ▲
Scheduler (every 10s) ──► Redis / BullMQ ──► Worker (x5) ─────┴──► SMTP Email Alerts
```

- **Why 3 Backend Processes?**
  1. **API Server (`server.js`):** Serves auth, CRUD, and stats without being blocked by slow website checks.
  2. **Scheduler (`monitor.schedule.js`):** Polls every 10s for due monitors and enqueues deduplicated jobs in BullMQ.
  3. **Worker (`monitor.worker.js`):** Executes HTTP checks concurrently (`concurrency: 5`), logs latency, and triggers alerts.
- **2-Strike Incident & Email Flow:**
  - **1st failure:** Sends a `WARNING` email (no incident opened yet).
  - **2nd consecutive failure:** Opens an `OPEN` incident and sends a `DOWN` email.
  - **Recovery:** Auto-resolves the incident and sends a `RECOVERED` email.
- **SSRF Protection:** Blocks non-HTTP(S) protocols, `localhost`, and private IP ranges via `dns.lookup`.

---

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `MONGO_URI`, `JWT_SECRET`, `REDIS_URL`, and `SMTP_*` in `backend/.env`, then run:
```bash
# Terminal 1: API Server
npm run dev

# Terminal 2: Scheduler
npm run scheduler

# Terminal 3: Worker
npm run worker
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Deployment Summary

1. **Databases & SMTP:** MongoDB Atlas (`MONGO_URI`), Upstash Redis (`rediss://...` for `REDIS_URL`), and Brevo/Gmail SMTP (`SMTP_*`).
2. **Backend (Render Free Web Service):** Root `backend`, Build `npm install`, Start `npm run start:all`, set `PORT`, `MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, `SMTP_*`, and `FRONTEND_URL=https://pulsewatch-bay.vercel.app`. Ping `/api/health` every 10 minutes via `cron-job.org` to keep it awake.
3. **Frontend (Vercel):** Root `frontend`, Build `npm run build`, Output `dist`, set `VITE_API_URL=https://your-backend-url.onrender.com/api`.
