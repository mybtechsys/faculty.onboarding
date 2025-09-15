# AWS Amplify Deployment with GitHub

## Overview
This guide explains how to deploy the Faculty Onboarding frontend to AWS Amplify using GitHub integration for automatic deployments.

## Prerequisites
- GitHub repository: `https://github.com/itsystemsolutions/faculty-onboarding-web.git`
- AWS Account with Amplify access
- Backend API running on EC2: `http://13.238.19.120:5050`

## Step-by-Step Deployment

### 1. Push Latest Changes to GitHub
```bash
cd faculty.onboarding.web
git add .
git commit -m "Add Amplify configuration for GitHub deployment"
git push origin main
```

### 2. Connect GitHub to AWS Amplify

1. **Go to AWS Amplify Console**
   - Navigate to: https://console.aws.amazon.com/amplify
   - Select region: **ap-southeast-2** (Sydney)

2. **Create New App**
   - Click **"New app"** → **"Host web app"**
   - Select **"GitHub"** as the Git provider
   - Click **"Continue"**

3. **Authorize GitHub**
   - Click **"Authorize AWS Amplify"**
   - Sign in to GitHub if prompted
   - Grant access to your repositories

4. **Select Repository**
   - Repository: `itsystemsolutions/faculty-onboarding-web`
   - Branch: `main`
   - Click **"Next"**

5. **Configure Build Settings**
   - Amplify will auto-detect Next.js
   - The `amplify.yml` file will be used automatically
   - App name: `faculty-onboarding-web`
   - Click **"Next"**

### 3. Configure Environment Variables

In the **Environment variables** section, add:

```
NEXT_PUBLIC_API_URL = http://13.238.19.120:5050
NODE_ENV = production
```

Click **"Next"**

### 4. Review and Deploy

1. Review all settings
2. Click **"Save and deploy"**
3. Wait for deployment (~10-15 minutes first time)

### 5. Get Your App URL

After deployment completes:
- Your app URL will be: `https://main.d[random-id].amplifyapp.com`
- Save this URL for the next step

### 6. Update Backend CORS Configuration

**CRITICAL STEP**: Add the Amplify URL to your Spring Boot CORS settings

1. SSH to EC2:
```bash
ssh -i "faculty-onboarding-server.pem" ubuntu@13.238.19.120
```

2. Edit application.properties:
```bash
cd ~/faculty-onboarding-api
nano src/main/resources/application.properties
```

3. Update CORS (add your Amplify URL):
```properties
cors.allowed.origins=http://localhost:3000,http://localhost:3001,http://13.238.19.120,https://main.d[your-id].amplifyapp.com
```

4. Rebuild and restart API:
```bash
./mvnw clean package -DskipTests
pkill -f "java -jar"
nohup java -jar target/*.jar > app.log 2>&1 &
```

## Automatic Deployments

After initial setup, deployments are automatic:

1. **Make changes locally**
2. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Update feature X"
   git push origin main
   ```
3. **Amplify automatically**:
   - Detects the push
   - Builds the app
   - Deploys to production
   - Takes ~5-7 minutes

## Branch Deployments (Optional)

To set up preview environments:

1. Go to **App settings** → **Branch deployments**
2. Click **"Connect branch"**
3. Select branch (e.g., `develop`, `staging`)
4. Each branch gets its own URL

## Custom Domain Setup (Optional)

1. Go to **Domain management**
2. Click **"Add domain"**
3. Enter `faculty.btech.edu.ph`
4. Configure DNS as instructed
5. SSL certificate auto-provisioned

## Monitoring

### Build Logs
- Click on any deployment to see detailed logs
- Check for build errors or warnings

### Application Logs
- Go to **Monitoring** → **Logs**
- View runtime logs and errors

### Performance Metrics
- Go to **Monitoring** → **Metrics**
- View request counts, latency, errors

## Rollback Procedure

If a deployment causes issues:

1. Go to **Deployments** history
2. Find last working deployment
3. Click **"Redeploy this version"**

Or via Git:
```bash
git revert HEAD
git push origin main
```

## Troubleshooting

### Build Fails
- Check `amplify.yml` syntax
- Verify Node.js version compatibility
- Check build logs for specific errors

### App Loads but API Calls Fail
- Verify CORS settings include Amplify URL
- Check environment variables in Amplify
- Ensure backend is running: `curl http://13.238.19.120:5050/api/v1/programs`

### White Screen / 404 Errors
- Check browser console for errors
- Verify environment variables are set
- Check Next.js build output

## Benefits of GitHub Integration

✅ **Automatic deployments** on every push
✅ **Branch previews** for testing
✅ **Rollback capability** via Git
✅ **Build history** and logs
✅ **Team collaboration** through pull requests
✅ **Server-side rendering** support
✅ **API routes** work properly

## Important Notes

1. **Build Time**: First deployment takes 10-15 minutes, subsequent ones 5-7 minutes
2. **Environment Variables**: Set in Amplify Console, not in code
3. **CORS Update**: Must update Spring Boot after getting Amplify URL
4. **Costs**: ~₱280-560/month for hosting + build minutes

## Quick Commands

```bash
# Push changes
git push origin main

# Check deployment status
# Go to Amplify Console

# View live app
# Open https://main.d[your-id].amplifyapp.com
```

---

Last Updated: January 2025
Deployment Method: GitHub Integration (Automatic)