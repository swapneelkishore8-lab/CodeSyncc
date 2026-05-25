# CodeSync — Production Deployment Guide

Deploy the full stack (PostgreSQL + Spring Boot + React/nginx) with **all features**:

| Feature | Production support |
|--------|---------------------|
| Auth (register/login/JWT refresh) | Yes |
| Rooms (all languages) | Yes |
| Monaco editor | Yes |
| Interactive stdin (run → input at runtime) | Yes |
| Code execution (Python, JS, Java, C++, TS, Go) | Yes (compilers in backend image) |
| AI assistant | Yes (set `GEMINI_API_KEY`) |
| WebSocket/STOMP | Yes (proxied via nginx) |
| In-room chat (local UI) | Yes |

---

## Prerequisites

- **Docker** 24+ and **Docker Compose** v2
- **4 GB RAM** minimum (backend image includes JDK, Node, Python, Go, g++)
- Ports **80** (app) and **8080** (API, optional external) free

For a **cloud VPS** (DigitalOcean, AWS EC2, Hetzner, etc.): Ubuntu 22.04+, open port 80 (and 443 if using HTTPS).

---

## Step 1 — Clone and configure environment

```bash
cd /path/to/CodeSync
cp .env.example .env
```

Edit `.env` and set **real secrets**:

```bash
# Strong DB password
openssl rand -hex 16   # use output for POSTGRES_PASSWORD and SPRING_DATASOURCE_PASSWORD

# JWT secret (32+ bytes)
openssl rand -hex 32   # use output for JWT_SECRET
```

| Variable | Required | Example |
|----------|----------|---------|
| `POSTGRES_PASSWORD` | Yes | random hex |
| `SPRING_DATASOURCE_PASSWORD` | Yes | same as postgres password |
| `JWT_SECRET` | Yes | `openssl rand -hex 32` |
| `FRONTEND_URL` | Yes | `http://YOUR_IP` or `https://yourdomain.com` |
| `GEMINI_API_KEY` | No | Google AI Studio key for AI panel |

**`FRONTEND_URL` must match how users open the site** (scheme + host, no trailing slash). Wrong value = login/CORS failures.

---

## Step 2 — Build and start (one command)

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

Or manually:

```bash
docker compose build
docker compose up -d
```

First build takes **5–15 minutes** (Maven + apt packages for code runners).

---

## Step 3 — Verify deployment

```bash
# All containers healthy
docker compose ps

# Backend
curl http://localhost:8080/actuator/health
# {"status":"UP"}

# Frontend
curl -I http://localhost/
# HTTP/1.1 200
```

Open in browser: **http://localhost** (or your server IP / domain).

### Smoke test checklist

1. Register a new account  
2. Login  
3. Create a **Java** room → editor shows Java template  
4. Run code (no input) → output appears  
5. Run Python with `input()` → prompt appears **after** run; type answer → program continues  
6. Open AI tab (needs `GEMINI_API_KEY` or shows configure message)  

---

## Step 4 — Deploy to a VPS (public internet)

### On the server

```bash
git clone <your-repo-url> codesync
cd codesync
cp .env.example .env
nano .env   # set secrets + FRONTEND_URL=http://YOUR_SERVER_IP
./scripts/deploy.sh
```

### Firewall

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp   # if using HTTPS
sudo ufw enable
```

Do **not** expose PostgreSQL (port 5432) publicly. The updated `docker-compose.yml` keeps Postgres internal-only.

### Optional — HTTPS with Caddy (recommended)

Install [Caddy](https://caddyserver.com/docs/install) on the host, proxy to frontend:

```
yourdomain.com {
    reverse_proxy localhost:80
}
```

Then set in `.env`:

```
FRONTEND_URL=https://yourdomain.com
```

Restart backend:

```bash
docker compose up -d --build backend
```

---

## Architecture (Docker)

```
Browser → :80  nginx (frontend container)
              ├─ /        → React static (SPA)
              ├─ /api/*   → backend:8080
              └─ /ws/*    → backend:8080 (WebSocket)

backend:8080 → postgres:5432
           └─ subprocess code runners (node, python3, javac, g++, go, ts-node)
```

---

## Operations

| Task | Command |
|------|---------|
| View logs | `docker compose logs -f` |
| Restart all | `docker compose restart` |
| Rebuild after code changes | `docker compose up -d --build` |
| Stop | `docker compose down` |
| Stop + delete DB | `docker compose down -v` |

---

## Feature notes for production

### Code execution
- Runs **inside the backend container** (not external Judge0).
- Java needs `openjdk-17` (included in Dockerfile).
- Interactive input keeps a process alive up to **30s** per step; nginx timeouts are **120s** for `/api/`.

### AI
- Without `GEMINI_API_KEY`, the AI panel returns a clear message — other features still work.

### WebSocket
- SockJS endpoint: `/ws`. Proxied by nginx for future real-time features.

### Scaling
- Interactive execution sessions are **in-memory** on one backend instance.
- For multiple backend replicas, you’d need sticky sessions or Redis-backed sessions (not in current scope).

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Blank page on :80 | `docker compose logs frontend` — rebuild: `docker compose up -d --build frontend` |
| Login 401 / CORS | Set `FRONTEND_URL` to exact browser URL; rebuild backend |
| `validate` schema error on first deploy | Fixed: prod uses `ddl-auto: update` |
| Java run fails | Rebuild backend image (includes JDK) |
| Backend unhealthy | `docker compose logs backend` — often DB password mismatch |
| Port 80 in use | Stop other web servers or change `frontend` ports to `"8081:80"` |

---

## Local development (not Docker)

```bash
# Terminal 1 — backend (H2 in-memory)
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=h2

# Terminal 2 — frontend
cd frontend && npm install && npm run dev
# → http://localhost:5173
```

---

## Security checklist before going live

- [ ] Strong `POSTGRES_PASSWORD` and `JWT_SECRET`  
- [ ] `FRONTEND_URL` matches production URL  
- [ ] Postgres port **not** exposed publicly  
- [ ] HTTPS in production  
- [ ] `.env` never committed to git  

---

Built with CodeSync — real-time collaborative coding.
