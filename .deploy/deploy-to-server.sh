#!/bin/bash

# Faculty Onboarding - Server Deployment Script
# This script deploys the application to the production server

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check arguments
if [ $# -eq 0 ]; then
    echo -e "${RED}Error: Server IP required${NC}"
    echo "Usage: $0 <server-ip> [pem-file]"
    echo "Example: $0 13.238.19.120"
    echo "Example: $0 13.238.19.120 ../faculty-onboarding-server.pem"
    exit 1
fi

SERVER_IP=$1
PEM_FILE=${2:-"../faculty-onboarding-server.pem"}
REMOTE_USER="ubuntu"
APP_DIR="/home/ubuntu/faculty-onboarding-web"

echo "🚀 Faculty Onboarding - Deploying to Production"
echo "=========================================="
echo "Server: ${SERVER_IP}"
echo "PEM File: ${PEM_FILE}"
echo ""

# Check if PEM file exists
if [ ! -f "${PEM_FILE}" ]; then
    echo -e "${RED}Error: PEM file not found: ${PEM_FILE}${NC}"
    exit 1
fi

# Check if deployment package exists
if [ ! -f "next-deploy.tar.gz" ]; then
    echo -e "${YELLOW}Deployment package not found. Creating it now...${NC}"
    ./.deploy/prepare-deployment.sh
fi

echo -e "${YELLOW}Step 1: Uploading deployment package...${NC}"
scp -i "${PEM_FILE}" next-deploy.tar.gz ${REMOTE_USER}@${SERVER_IP}:~/
echo -e "${GREEN}✓ Upload complete${NC}"

echo -e "${YELLOW}Step 2: Deploying on server...${NC}"
ssh -i "${PEM_FILE}" ${REMOTE_USER}@${SERVER_IP} << 'ENDSSH'
set -e

# Colors for remote output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

APP_DIR="/home/ubuntu/faculty-onboarding-web"

echo "📦 Setting up application directory..."
mkdir -p ${APP_DIR}
cd ${APP_DIR}

echo "🔄 Backing up current deployment..."
if [ -d ".next" ]; then
    rm -rf .next.backup
    mv .next .next.backup
    echo "  Backup created at .next.backup"
fi

echo "📂 Extracting new deployment..."
tar xzf ~/next-deploy.tar.gz
echo "✓ Extraction complete"

echo "📦 Installing production dependencies..."
npm ci --production --silent
echo "✓ Dependencies installed"

echo "🔍 Checking for PM2..."
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    npm install -g pm2
fi

echo "🚀 Starting application with PM2..."
# Stop existing instance if running
pm2 stop faculty-web 2>/dev/null || true
pm2 delete faculty-web 2>/dev/null || true

# Start new instance
PORT=3001 NODE_ENV=production pm2 start npm --name "faculty-web" -- run start:prod

# Save PM2 configuration
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu 2>/dev/null || true

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Application status:"
pm2 status faculty-web

echo ""
echo "View logs with: pm2 logs faculty-web"
echo "Monitor with: pm2 monit"

# Cleanup
rm ~/next-deploy.tar.gz

ENDSSH

echo ""
echo "=========================================="
echo -e "${GREEN}✅ Deployment to ${SERVER_IP} complete!${NC}"
echo ""
echo "Access the application at:"
echo "  http://${SERVER_IP}:3001"
echo ""
echo "Server commands:"
echo "  Check status:  ssh -i ${PEM_FILE} ${REMOTE_USER}@${SERVER_IP} 'pm2 status'"
echo "  View logs:     ssh -i ${PEM_FILE} ${REMOTE_USER}@${SERVER_IP} 'pm2 logs faculty-web'"
echo "  Restart:       ssh -i ${PEM_FILE} ${REMOTE_USER}@${SERVER_IP} 'pm2 restart faculty-web'"