#!/usr/bin/env bash
# ==============================================================================
# KLARITY EDGE LLP — Production VPS Deployment Script
# ==============================================================================
# This script is meant to be executed ON THE VPS via SSH.
# It pulls changes, handles dependencies, runs Prisma migrations, builds the
# Next.js app, and restarts PM2 with zero downtime.
#
# Usage on VPS:
#   chmod +x deploy.sh
#   ./deploy.sh
# ==============================================================================

# Exit immediately if a command exits with a non-zero status
set -e
set -o pipefail

# Text formatting colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Error Handler
trap 'echo -e "\n${RED}✖ [ERROR] Deployment failed at line $LINENO. Process terminated.${NC}" >&2' ERR

echo -e "\n${CYAN}====================================================${NC}"
echo -e "${CYAN}   🚀 Starting Klarity Edge LLP VPS Deployment      ${NC}"
echo -e "${CYAN}====================================================${NC}\n"

# 1. Verify working directory and .env existence
if [ ! -f ".env" ]; then
  echo -e "${RED}✖ [ERROR] .env file not found in current directory!${NC}"
  echo -e "${YELLOW}Please create .env by copying .env.example (cp .env.example .env) and adding your production credentials.${NC}"
  exit 1
fi

# Detect current branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD || echo "main")
echo -e "${YELLOW}▶ Step 1/5: Pulling latest changes from Git [branch: ${CURRENT_BRANCH}]...${NC}"

# Store commit hash before pull to detect package.json changes
OLD_HEAD=$(git rev-parse HEAD)

git pull origin "${CURRENT_BRANCH}"
NEW_HEAD=$(git rev-parse HEAD)
echo -e "${GREEN}✔ Successfully pulled latest commits (${NEW_HEAD:0:7}).${NC}\n"

# 2. Check and install dependencies if package.json or lockfile changed
echo -e "${YELLOW}▶ Step 2/5: Checking dependencies...${NC}"
if [ "$OLD_HEAD" = "$NEW_HEAD" ]; then
  echo -e "${GREEN}✔ No new commits detected. Skipping npm install.${NC}\n"
elif git diff --name-only "$OLD_HEAD" "$NEW_HEAD" | grep -qE "(package\.json|package-lock\.json)"; then
  echo -e "${YELLOW}⟳ package.json or package-lock.json modified. Installing dependencies...${NC}"
  npm install
  echo -e "${GREEN}✔ Dependencies updated successfully.${NC}\n"
else
  echo -e "${GREEN}✔ package.json unchanged. Skipping npm install for faster deployment.${NC}\n"
fi

# 3. Database migrations & Prisma Client generation (must run before build)
echo -e "${YELLOW}▶ Step 3/5: Applying Prisma database migrations & generating client...${NC}"
npx prisma migrate deploy
npx prisma migrate status
npx prisma generate
echo -e "${GREEN}✔ Database schema synced and Prisma Client generated.${NC}\n"

# 4. Build Next.js application
echo -e "${YELLOW}▶ Step 4/5: Building Next.js production bundle...${NC}"
npm run build
echo -e "${GREEN}✔ Production build completed successfully.${NC}\n"

# 5. Restart or start PM2 process
echo -e "${YELLOW}▶ Step 5/5: Restarting PM2 process (klarityedge)...${NC}"
if pm2 describe klarityedge > /dev/null 2>&1; then
  pm2 restart klarityedge --update-env
  echo -e "${GREEN}✔ PM2 process 'klarityedge' restarted with updated environment.${NC}"
else
  echo -e "${YELLOW}ℹ 'klarityedge' not registered in PM2 yet. Initializing new process...${NC}"
  pm2 start npm --name "klarityedge" -- start
  pm2 save
  echo -e "${GREEN}✔ PM2 process 'klarityedge' started and saved.${NC}"
fi

echo -e "\n${GREEN}====================================================${NC}"
echo -e "${GREEN}   ✨ Deployment Completed Successfully!           ${NC}"
echo -e "${GREEN}====================================================${NC}\n"
