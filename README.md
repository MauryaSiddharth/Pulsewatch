# PulseWatch

A minimal, full-stack **Uptime & Incident Monitoring** platform built with **React, Node.js, Express, MongoDB, Redis, and BullMQ**.

PulseWatch monitors websites and APIs on a schedule, tracks response times and uptime percentages, opens incidents after consecutive failures, and sends email alerts when services go down or recover.

---

## Architecture

```text
React Frontend (Vite)
        │
        ▼
Express REST API (server.js) ──────► MongoDB (Users, Monitors, Results, Incidents)
                                           ▲
Scheduler (every 10s)                      │
        │                                  │
        ▼                                  │
Redis / BullMQ Queue ──► Worker(s) ────────┴──► Email Alerts (Nodemailer)
```

### Why 3 Backend Processes?
1. **API Server (`server.js`)**: Handles authentication, monitor CRUD, stats, and incident queries without being blocked by slow HTTP pings.
2. **Scheduler (`scheduler/monitor.schedule.js`)**: Runs every 10 seconds to find due monitors and enqueue deduplicated check jobs into BullMQ.
3. **Worker (`workers/monitor.worker.js`)**: Processes check jobs concurrently (`concurrency: 5`), retries transient failures with exponential backoff, records latency, and manages incident state.

---

## Features

- **JWT Authentication**: Register, login, and session verification (`bcryptjs` + `jsonwebtoken`).
- **Monitor Management**: Create, edit, pause/resume, and delete monitors (1, 5, or 10 min intervals) with cascade cleanup.
- **SSRF Protection**: Validates URLs (`http`/`https` only) and blocks `localhost` and private IP ranges via `dns.lookup`.
- **Smart Incident Detection**: Requires `2` consecutive failed checks before opening an `OPEN` incident (enforced by a MongoDB partial unique index) and auto-resolves on recovery.
- **Email Alerts**: Sends `DOWN` and `RECOVERED` notifications via `nodemailer` when SMTP credentials are configured.
- **Analytics & Monochrome UI**: Black-and-white React dashboard with summary cards, response-time bar chart, paginated check history, and incident filters.

---

## Tech Stack

- **Frontend**: React 19, Vite, Axios, Inter & JetBrains Mono
- **Backend**: Node.js, Express 5, Mongoose, BullMQ, ioredis, Nodemailer
- **Database & Queue**: MongoDB, Redis

---

## Local Setup

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (local or MongoDB Atlas)
- Redis (local or cloud Redis)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `MONGO_URI`, `JWT_SECRET`, `REDIS_URL`, and optional `SMTP_*` values in `backend/.env`.

Start the 3 backend processes in separate terminals:
```bash
# Terminal 1: REST API
npm run dev

# Terminal 2: Job Scheduler
npm run scheduler

# Terminal 3: Background Worker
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

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `GET` | `/api/auth/me` | Get current user |
| `GET` | `/api/monitors/summary` | Dashboard summary counts |
| `GET` | `/api/monitors` | List user monitors |
| `POST` | `/api/monitors` | Create monitor |
| `GET` | `/api/monitors/:id` | Get single monitor |
| `PATCH` | `/api/monitors/:id` | Update monitor |
| `PATCH` | `/api/monitors/:id/toggle` | Pause or resume monitor |
| `DELETE` | `/api/monitors/:id` | Delete monitor & its history |
| `GET` | `/api/monitors/:monitorId/history` | Paginated check history |
| `GET` | `/api/monitors/:monitorId/stats` | Uptime % & average latency |
| `GET` | `/api/incidents` | List incidents (`?status=OPEN\|RESOLVED`) |
| `GET` | `/api/incidents/:id` | Get single incident |
| `PATCH` | `/api/incidents/:id/resolve` | Manually resolve incident |
