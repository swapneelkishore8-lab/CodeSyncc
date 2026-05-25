# Deploy CodeSync: Vercel + Render

Split deployment that keeps **all features**:

| Component | Platform | Features enabled |
|-----------|----------|------------------|
| Frontend (React) | **Vercel** | UI, Monaco, auth flows, API calls to Render |
| Backend (Spring Boot + code runners) | **Render** (Docker) | Auth, rooms, all languages, interactive stdin, AI, WebSocket |
| PostgreSQL | **Render** | Persistent users & rooms |

> **Why backend must use Docker on Render**  
> Code execution needs `node`, `python3`, `javac`, `g++`, `go`, `ts-node` inside the container. The default Render Java buildpack does **not** include these.

---

## Architecture

```
User → https://your-app.vercel.app (frontend)
         ↓ HTTPS /api/*
       https://codesync-api.onrender.com (backend Docker)
         ↓
       Render PostgreSQL (DATABASE_URL)
```

---

## Part 1 — Render PostgreSQL

1. Go to [render.com](https://render.com) → **Dashboard** → **New +** → **PostgreSQL**
2. Settings:
   - **Name:** `codesync-db`
   - **Database:** `codesync`
   - **User:** `codesync`
   - **Region:** same as backend (e.g. Oregon)
   - **Plan:** Free (or paid for production)
3. Click **Create Database**
4. Save **Internal Database URL** (used by backend in same region)

---

## Part 2 — Render Backend (Docker Web Service)

### Option A — Blueprint (recommended)

1. Push this repo to GitHub
2. Render → **New +** → **Blueprint**
3. Connect the repo — Render reads `render.yaml`
4. Set manual env var when prompted:
   - **`FRONTEND_URL`** = your Vercel URL (set after Part 3), e.g. `https://codesync.vercel.app`
   - **`GEMINI_API_KEY`** = optional, for AI panel
5. Deploy — first build **10–20 min** (Docker + Maven + compilers)

### Option B — Manual Web Service

1. **New +** → **Web Service** → connect repo
2. **Runtime:** Docker
3. **Dockerfile path:** `./backend/Dockerfile`
4. **Docker context:** `./backend`
5. **Health check path:** `/actuator/health`
6. **Environment variables:**

| Key | Value |
|-----|--------|
| `SPRING_PROFILES_ACTIVE` | `render` |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `FRONTEND_URL` | `https://YOUR-APP.vercel.app` |
| `GEMINI_API_KEY` | (optional) |
| `DATABASE_URL` | Link from `codesync-db` → *Connection string* |

7. **Plan:** Starter or higher (free tier may sleep; code execution needs memory)

### Verify backend

```bash
curl https://YOUR-API.onrender.com/actuator/health
# {"status":"UP"}
```

---

## Part 3 — Vercel Frontend

1. Push repo to GitHub (if not already)
2. [vercel.com](https://vercel.com) → **Add New Project** → import repo
3. **Root Directory:** `frontend`
4. **Framework Preset:** Vite (auto-detected)
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`
7. **Environment variables:**

| Name | Value |
|------|--------|
| `VITE_API_URL` | `https://YOUR-API.onrender.com` (no trailing slash) |

8. Deploy

### Update Render CORS

After Vercel gives you a URL (e.g. `https://codesync-abc.vercel.app`):

1. Render → **codesync-api** → **Environment**
2. Set **`FRONTEND_URL`** = `https://codesync-abc.vercel.app`
3. **Save** → **Manual Deploy** (restarts backend)

Preview deployments on `*.vercel.app` are already allowed via `https://*.vercel.app` CORS pattern.

### Verify full app

1. Open Vercel URL
2. Register / login
3. Create **Java** room → Java template
4. Run code → output works
5. Python with `input()` → run first, input appears when program waits

---

## Environment variables cheat sheet

### Vercel (`frontend`)

```env
VITE_API_URL=https://codesync-api.onrender.com
```

### Render (`codesync-api`)

```env
SPRING_PROFILES_ACTIVE=render
JWT_SECRET=<openssl rand -hex 32>
FRONTEND_URL=https://your-app.vercel.app
GEMINI_API_KEY=<optional>
DATABASE_URL=<auto from linked Postgres>
```

Render sets `PORT` automatically — do not override.

---

## Feature checklist (split deploy)

| Feature | Works? | Notes |
|---------|--------|-------|
| Register / Login / JWT refresh | ✅ | CORS: `FRONTEND_URL` + `*.vercel.app` |
| Rooms (all 6 languages) | ✅ | Postgres on Render |
| Monaco editor | ✅ | Static on Vercel |
| Run code (all languages) | ✅ | Docker backend on Render |
| Interactive stdin | ✅ | Long requests: 120s+ on Render starter |
| AI assistant | ✅ | Set `GEMINI_API_KEY` on Render |
| WebSocket `/ws` | ✅ | SockJS to `VITE_API_URL` when wired in UI |
| In-room chat (local) | ✅ | Client-side until WS sync added |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails / CORS error | `FRONTEND_URL` on Render must match Vercel URL exactly |
| API 404 on Vercel | Set `VITE_API_URL` to Render backend, redeploy Vercel |
| Backend build fails | Use **Docker** runtime, not Java buildpack |
| Java run fails | Docker image includes JDK — rebuild service |
| DB connection error | Link `DATABASE_URL` from Render Postgres; `sslmode=require` is automatic |
| Render service sleeps | Free tier spins down — first request slow; use Starter for prod |
| Interactive input timeout | Upgrade Render plan; keep input responses under 30s per step |

---

## Local dev (unchanged)

```bash
# Backend
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=h2

# Frontend
cd frontend && npm run dev
# → http://localhost:5173 (proxies /api to :8080)
```

---

## Optional: custom domain

- **Vercel:** add domain → update `FRONTEND_URL` on Render
- **Render:** add custom domain to API → update `VITE_API_URL` on Vercel

Redeploy both after changing URLs.
