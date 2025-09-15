# AWS Amplify Manual Deployment Guide (ZIP File Method)

## Overview
This guide explains how to deploy the Faculty Onboarding frontend to AWS Amplify using the "Deploy without Git" option.

## Prerequisites
- AWS Account with Amplify access
- Node.js and npm installed locally
- Access to EC2 backend (13.238.19.120:5050)

## Initial Setup

### 1. Prepare Environment Variables
Ensure `.env.production` contains:
```env
NEXT_PUBLIC_API_URL=http://13.238.19.120:5050
NODE_ENV=production
```

### 2. Build the Application

#### Option A: Using the Build Script (Recommended)
```bash
# From faculty.onboarding.web directory
build-amplify.bat
```
This script will:
- Clean previous builds
- Build the Next.js app
- Create `amplify-deploy.zip` automatically

#### Option B: Manual Build
```bash
# Build the application
npm run build

# Create ZIP manually (Windows)
# Select these folders/files:
# - .next/
# - public/
# - package.json
# - package-lock.json
# - next.config.ts
# - .env.production
# Right-click → Send to → Compressed (zipped) folder
```

## AWS Amplify Deployment

### First-Time Deployment

1. **Access AWS Amplify Console**
   - Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
   - Select your region (ap-southeast-2 for Sydney)

2. **Create New App**
   - Click **"New app"** → **"Host web app"**
   - Select **"Deploy without Git provider"**
   - Click **"Continue"**

3. **Upload Build**
   - App name: `faculty-onboarding-web`
   - Environment name: `production`
   - Method: Drag and drop `amplify-deploy.zip` or browse to select
   - Click **"Save and deploy"**

4. **Configure Environment Variables**
   After deployment starts:
   - Go to **App settings** → **Environment variables**
   - Click **"Manage variables"**
   - Add:
     ```
     NEXT_PUBLIC_API_URL = http://13.238.19.120:5050
     NODE_ENV = production
     ```
   - Click **"Save"**

5. **Get Your App URL**
   - After deployment completes (~5-10 minutes)
   - Your app URL will be: `https://production.d[random].amplifyapp.com`
   - Save this URL for CORS configuration

### Update Backend CORS

**IMPORTANT**: Add the Amplify URL to your Spring Boot CORS configuration:

1. SSH to EC2:
```bash
ssh -i "faculty-onboarding-server.pem" ubuntu@13.238.19.120
```

2. Edit application.properties:
```bash
nano ~/faculty-onboarding-api/src/main/resources/application.properties
```

3. Update CORS allowed origins:
```properties
cors.allowed.origins=http://localhost:3000,http://localhost:3001,http://13.238.19.120,https://production.d[your-id].amplifyapp.com
```

4. Restart the API:
```bash
cd ~/faculty-onboarding-api
./mvnw clean package -DskipTests
pkill -f "java -jar"
nohup java -jar target/*.jar > app.log 2>&1 &
```

## Subsequent Deployments

For updates after the initial deployment:

1. **Build locally**:
   ```bash
   build-amplify.bat
   ```

2. **Upload to Amplify**:
   - Go to your app in Amplify Console
   - Click **"Deploy updates"**
   - Choose **"Upload from computer"**
   - Upload the new `amplify-deploy.zip`
   - Click **"Save and deploy"**

## Custom Domain Setup (Optional)

1. In Amplify Console, go to **Domain management**
2. Click **"Add domain"**
3. Enter your domain (e.g., `faculty.btech.edu.ph`)
4. Follow DNS configuration instructions
5. Wait for SSL certificate provisioning (~15 minutes)

## Monitoring & Logs

### View Deployment Logs
- Go to your app in Amplify Console
- Click on the deployment to see build logs

### View Application Logs
- Go to **Monitoring** → **Logs**
- Select log stream to view runtime logs

### Set Up Alarms
- Go to **Monitoring** → **Alarms**
- Configure alerts for errors or performance issues

## Rollback Procedure

If a deployment causes issues:

1. **Keep previous ZIP files** with version numbers:
   - `amplify-deploy-v1.0.zip`
   - `amplify-deploy-v1.1.zip`

2. **To rollback**:
   - Upload the previous working ZIP file
   - Deploy it through Amplify Console

## Troubleshooting

### Build Fails Locally
```bash
# Clear Next.js cache
npm run clean
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
# Try building again
npm run build
```

### Deployment Succeeds but App Shows Errors
1. Check environment variables in Amplify Console
2. Verify CORS settings on backend
3. Check browser console for errors
4. Review Amplify logs

### API Connection Issues
1. Ensure EC2 security group allows traffic from anywhere on port 5050
2. Verify backend is running: `curl http://13.238.19.120:5050/api/v1/programs`
3. Check CORS configuration includes Amplify URL

## Cost Optimization

- **Build locally** to avoid AWS build minutes charges
- **Use caching** - Amplify caches `node_modules`
- **Monitor bandwidth** - Check data transfer costs monthly

## Important Notes

1. **Build Size**: The ZIP file should be under 200MB
2. **Node Version**: Amplify uses Node 18 by default (compatible with your Next.js 15)
3. **Environment Variables**: Never commit sensitive data to the ZIP
4. **API URL**: Will change from CloudFront to direct EC2 connection

## Quick Commands Reference

```bash
# Build for Amplify
build-amplify.bat

# Test production build locally
npm run build
npm run start

# Check build output size
dir .next /s

# Clean everything
npm run clean
```

## Support

For issues:
1. Check Amplify deployment logs
2. Verify environment variables
3. Ensure backend CORS is updated
4. Check EC2 backend is running

---

Last Updated: January 2025
Deployment Method: Manual ZIP Upload (No Git)