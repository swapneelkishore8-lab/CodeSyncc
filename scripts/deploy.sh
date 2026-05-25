#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> CodeSync deployment"
echo ""

if [ ! -f .env ]; then
  echo "Creating .env from .env.example ..."
  cp .env.example .env
  echo ""
  echo "IMPORTANT: Edit .env and set strong POSTGRES_PASSWORD, JWT_SECRET, and FRONTEND_URL"
  echo "  nano .env"
  echo ""
  read -r -p "Press Enter after updating .env (or Ctrl+C to abort) ..."
fi

if grep -q 'change_me' .env 2>/dev/null; then
  echo "WARNING: .env still contains placeholder values (change_me_*)."
  echo "         Update secrets before exposing this server to the internet."
  echo ""
fi

echo "==> Building images (this may take several minutes on first run) ..."
docker compose build

echo "==> Starting services ..."
docker compose up -d

echo "==> Waiting for services ..."
for i in $(seq 1 45); do
  backend_ok=false
  frontend_ok=false
  curl -sf http://localhost:8080/actuator/health >/dev/null 2>&1 && backend_ok=true
  curl -sf -o /dev/null http://localhost/ 2>&1 && frontend_ok=true
  if $backend_ok && $frontend_ok; then
    echo "Backend and frontend are up."
    break
  fi
  sleep 2
  if [ "$i" -eq 45 ]; then
    echo "Services did not become healthy in time."
    echo "  docker compose ps"
    echo "  docker compose logs backend"
    echo "  docker compose logs frontend"
    exit 1
  fi
done

echo ""
echo "==> Deployment complete"
echo "  App:     http://localhost"
echo "  API:     http://localhost:8080/actuator/health"
echo "  Logs:    docker compose logs -f"
echo "  Stop:    docker compose down"
echo ""
