#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔══════════════════════════════════════╗"
echo "║     🛍️  ShopEase Setup Script         ║"
echo "╚══════════════════════════════════════╝"
echo -e "${NC}"

# ── Check prerequisites ──────────────────────────────
check_cmd() {
  if ! command -v $1 &>/dev/null; then
    echo "❌  $1 is required but not installed."
    exit 1
  fi
}

check_cmd node
check_cmd npm
check_cmd psql

echo -e "${GREEN}✓ Prerequisites found${NC}"

# ── Backend setup ────────────────────────────────────
echo -e "\n${BLUE}→ Setting up backend...${NC}"
cd backend

if [ ! -f .env ]; then
  cp .env.example .env
  echo -e "${YELLOW}⚠  Created backend/.env from .env.example"
  echo "   Please edit .env with your database credentials before continuing."
  echo -e "   Press ENTER when ready...${NC}"
  read
fi

npm install
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

# ── Database setup ───────────────────────────────────
echo -e "\n${BLUE}→ Setting up database...${NC}"
source .env 2>/dev/null || true

DB_NAME="${DB_NAME:-shopease_db}"
DB_USER="${DB_USER:-postgres}"

echo "Creating database '$DB_NAME' (if it doesn't exist)..."
psql -U "$DB_USER" -tc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1 || \
  psql -U "$DB_USER" -c "CREATE DATABASE $DB_NAME;"

echo "Running migrations and seeding data (this may take a minute)..."
node src/migrations/run.js

echo -e "${GREEN}✓ Database ready with 10,000+ records${NC}"

# ── Frontend setup ───────────────────────────────────
cd ../frontend
echo -e "\n${BLUE}→ Setting up frontend...${NC}"
npm install
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"

# ── Done ─────────────────────────────────────────────
cd ..
echo -e "\n${GREEN}"
echo "╔══════════════════════════════════════════════════╗"
echo "║           ✅  Setup Complete!                     ║"
echo "╠══════════════════════════════════════════════════╣"
echo "║  Start backend:   cd backend && npm run dev      ║"
echo "║  Start frontend:  cd frontend && npm run dev     ║"
echo "╠══════════════════════════════════════════════════╣"
echo "║  App:    http://localhost:3000                   ║"
echo "║  Admin:  http://localhost:3000/admin             ║"
echo "║  API:    http://localhost:5000/api/docs          ║"
echo "╠══════════════════════════════════════════════════╣"
echo "║  Admin:  admin@shopease.com / Admin@123          ║"
echo "║  User:   customer1@shopease.com / Admin@123      ║"
echo "╚══════════════════════════════════════════════════╝"
echo -e "${NC}"
