# Faculty Onboarding Web - Deployment Guide

## 📦 Optimized Production Deployment

This guide explains how to deploy the Faculty Onboarding web application with optimized build size.

## 🚨 Important: Build Size Optimization

### The Problem
- Default `.next` folder can be 800MB+ due to cache
- Cache folder (`.next/cache`) should NOT be deployed
- Compressed deployment should be ~30-50MB, not 300MB

### The Solution
We've implemented optimized deployment scripts that:
- Remove unnecessary cache files
- Create minimal deployment packages
- Use production-only dependencies

## 🚀 Quick Deployment

### Option 1: Automated Deployment (Recommended)

```bash
# From faculty.onboarding.web directory
./.deploy/deploy-to-server.sh 13.238.19.120
```

This will:
1. Build the production version
2. Optimize and package the build
3. Upload to server
4. Install and start with PM2

### Option 2: Manual Deployment

#### Step 1: Prepare Build
```bash
# Clean build with cache removal
npm run build:prod

# OR use the preparation script
./.deploy/prepare-deployment.sh
```

#### Step 2: Create Deployment Package
```bash
# Create optimized tarball (excludes cache)
tar czf next-deploy.tar.gz \
    .next \
    public \
    package.json \
    package-lock.json \
    next.config.ts \
    .env.production
```

#### Step 3: Upload to Server
```bash
scp -i ../faculty-onboarding-server.pem \
    next-deploy.tar.gz \
    ubuntu@13.238.19.120:~/
```

#### Step 4: Deploy on Server
```bash
ssh -i ../faculty-onboarding-server.pem ubuntu@13.238.19.120

# Extract files
cd ~/faculty-onboarding-web
tar xzf ~/next-deploy.tar.gz

# Install production dependencies
npm ci --production

# Start with PM2
pm2 stop faculty-web
pm2 start npm --name "faculty-web" -- run start:prod
pm2 save
```

## 📏 Build Size Comparison

### Before Optimization
```
.next/              893MB
├── cache/          859MB  ❌ Should not deploy
├── server/         21MB   ✅ Required
└── static/         12MB   ✅ Required

Compressed: ~300MB
```

### After Optimization
```
.next/              34MB
├── server/         21MB   ✅ Required
└── static/         12MB   ✅ Required

Compressed: ~15-20MB
```

## 🛠️ Available Scripts

### Package.json Scripts
```json
{
  "prebuild": "node scripts/update-version.js",    // Auto-update version before build
  "build": "next build",                           // Standard build
  "build:prod": "npm run prebuild && npx rimraf .next && next build && npx rimraf .next/cache", // Optimized build with version update
  "start:prod": "NODE_ENV=production next start -p 3001"          // Production start
}
```

### Deployment Scripts
```bash
.deploy/
├── prepare-deployment.sh   # Builds and packages for deployment
└── deploy-to-server.sh     # Full automated deployment
```

## 🔧 Configuration

### Next.js Optimizations (next.config.ts)
```typescript
{
  output: 'standalone',              // Smaller deployment size
  productionBrowserSourceMaps: false, // No source maps in production
  swcMinify: true,                   // Better minification
  compress: true                     // Enable compression
}
```

## 🔢 Version Tracking

### Automatic Version Updates
The application automatically updates version numbers on each build:
- Frontend version is auto-incremented with build timestamp
- Access version info at `/version` route
- Version displayed includes build date, environment, and API status

### Verify Deployment Version
```bash
# After deployment, check version
curl http://13.238.19.120:3001/version

# Or visit in browser
http://13.238.19.120:3001/version
```

### Version Files
```
src/lib/version.ts         # Auto-generated version info
scripts/update-version.js  # Version update script (runs on build)
```

## 📊 Server Management

### Check Application Status
```bash
pm2 status faculty-web
```

### View Logs
```bash
pm2 logs faculty-web --lines 100
```

### Restart Application
```bash
pm2 restart faculty-web
```

### Monitor Resources
```bash
pm2 monit
```

## 🔍 Troubleshooting

### Build Too Large?
```bash
# Check what's taking space
du -sh .next/*

# Remove cache if present
rm -rf .next/cache

# Check final size
du -sh .next
```

### Deployment Failed?
```bash
# Check PM2 logs
pm2 logs faculty-web --err

# Check Node version
node --version  # Should be 18+

# Verify environment
echo $NODE_ENV  # Should be "production"
```

### Port Already in Use?
```bash
# Find process using port 3001
lsof -i :3001

# Kill if needed
kill -9 <PID>
```

## 📝 Notes

1. **Never deploy `.next/cache`** - It's development-only and adds 800MB+
2. **Use production builds** - `NODE_ENV=production` enables optimizations
3. **Monitor disk usage** - Ensure server has enough space
4. **Use PM2 for production** - Handles restarts, logging, monitoring

## 🔄 Rollback Procedure

If deployment fails:
```bash
cd ~/faculty-onboarding-web

# Restore backup
rm -rf .next
mv .next.backup .next

# Restart
pm2 restart faculty-web
```

## 📞 Support

For deployment issues:
1. Check PM2 logs: `pm2 logs faculty-web`
2. Verify build size: `du -sh .next`
3. Ensure proper Node version: `node --version`