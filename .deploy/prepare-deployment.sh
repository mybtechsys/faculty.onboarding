#!/bin/bash

# Faculty Onboarding - Deployment Preparation Script
# This script prepares an optimized build for production deployment

set -e  # Exit on error

echo "🚀 Faculty Onboarding - Preparing Production Deployment"
echo "=========================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: Must run from faculty.onboarding.web directory${NC}"
    exit 1
fi

# Step 1: Clean previous builds
echo -e "${YELLOW}Step 1: Cleaning previous builds...${NC}"
rm -rf .next
rm -f next-deploy.tar.gz
echo -e "${GREEN}✓ Cleaned${NC}"

# Step 2: Install dependencies (production only)
echo -e "${YELLOW}Step 2: Installing production dependencies...${NC}"
npm ci --production=false  # Need dev deps for building
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Step 3: Build for production
echo -e "${YELLOW}Step 3: Building for production...${NC}"
NODE_ENV=production npm run build
echo -e "${GREEN}✓ Build complete${NC}"

# Step 4: Remove unnecessary files from .next
echo -e "${YELLOW}Step 4: Optimizing build size...${NC}"
echo "  - Removing cache directory..."
rm -rf .next/cache

echo "  - Removing source maps (optional, uncomment if needed)..."
# find .next -name "*.js.map" -type f -delete

echo "  - Removing build traces..."
rm -rf .next/trace
echo -e "${GREEN}✓ Optimization complete${NC}"

# Step 5: Check final size
echo -e "${YELLOW}Step 5: Checking build size...${NC}"
NEXT_SIZE=$(du -sh .next | cut -f1)
echo -e "  .next folder size: ${GREEN}${NEXT_SIZE}${NC}"

# Step 6: Create deployment package
echo -e "${YELLOW}Step 6: Creating deployment package...${NC}"

# Create a minimal package with only required files
tar czf next-deploy.tar.gz \
    .next \
    public \
    package.json \
    package-lock.json \
    next.config.ts \
    .env.production* 2>/dev/null || true

PACKAGE_SIZE=$(du -sh next-deploy.tar.gz | cut -f1)
echo -e "${GREEN}✓ Deployment package created: next-deploy.tar.gz (${PACKAGE_SIZE})${NC}"

echo ""
echo "=========================================="
echo -e "${GREEN}✅ Deployment preparation complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Copy next-deploy.tar.gz to your server:"
echo "   scp -i ../faculty-onboarding-server.pem next-deploy.tar.gz ubuntu@YOUR_SERVER_IP:~/"
echo ""
echo "2. On the server, extract and install:"
echo "   tar xzf next-deploy.tar.gz"
echo "   npm ci --production"
echo "   npm run start:prod"
echo ""
echo "Alternatively, use the deploy script:"
echo "   ./.deploy/deploy-to-server.sh YOUR_SERVER_IP"