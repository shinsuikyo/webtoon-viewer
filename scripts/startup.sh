#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}[startup]${NC} $*"; }
warn() { echo -e "${YELLOW}[startup]${NC} $*"; }
fail() { echo -e "${RED}[startup]${NC} $*"; exit 1; }

# ── Pre-flight checks ──────────────────────────────────────────────
command -v docker >/dev/null 2>&1 || fail "Docker is not installed."
command -v pnpm   >/dev/null 2>&1 || fail "pnpm is not installed."

# ── 1. Start Typesense via Docker ───────────────────────────────────
log "Starting Typesense container…"
docker compose up -d --wait 2>/dev/null || docker-compose up -d 2>/dev/null || fail "Failed to start Typesense. Is Docker running?"

# Wait for Typesense to be healthy
RETRIES=15
until curl -sf http://localhost:8108/health > /dev/null 2>&1; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    fail "Typesense did not become healthy in time."
  fi
  sleep 1
done
log "Typesense is healthy ✓"

# ── 2. Install deps if needed ───────────────────────────────────────
if [ ! -d "node_modules" ]; then
  log "Installing dependencies…"
  pnpm install
fi

# ── 3. Sync Typesense collections ──────────────────────────────────
log "Syncing data to Typesense…"
pnpm typesense:sync

# ── 4. Start all dev servers ────────────────────────────────────────
log "Starting dev servers (Next.js, Socket.IO, Hocuspocus, tldraw sync)…"
exec pnpm dev:all
