@echo off
REM Faculty Onboarding - Windows Deployment Preparation Script

echo ========================================
echo Faculty Onboarding - Preparing Production Deployment
echo ========================================

REM Check if we're in the right directory
if not exist "package.json" (
    echo Error: Must run from faculty.onboarding.web directory
    exit /b 1
)

REM Step 1: Clean previous builds
echo Step 1: Cleaning previous builds...
if exist ".next" (
    echo   Removing .next folder...
    rmdir /s /q .next
)
if exist "next-deploy.tar.gz" (
    echo   Removing old deployment package...
    del next-deploy.tar.gz
)
echo √ Cleaned

REM Step 2: Build for production
echo Step 2: Building for production...
call npm run build
if %errorlevel% neq 0 (
    echo Error: Build failed
    exit /b 1
)
echo √ Build complete

REM Step 3: Remove cache directory
echo Step 3: Optimizing build size...
if exist ".next\cache" (
    echo   Removing cache directory...
    rmdir /s /q .next\cache
)
echo √ Optimization complete

REM Step 4: Check final size
echo Step 4: Checking build size...
for /f "tokens=3" %%a in ('dir .next /s ^| find "File(s)"') do set size=%%a
echo   .next folder contains %size% bytes

REM Step 5: Create deployment package using PowerShell
echo Step 5: Creating deployment package...
echo   Note: Using PowerShell to create tar.gz...

powershell -Command "Compress-Archive -Path '.next', 'public', 'package.json', 'package-lock.json', 'next.config.ts', '.env.production' -DestinationPath 'next-deploy.zip' -Force"

if exist "next-deploy.zip" (
    echo √ Deployment package created: next-deploy.zip
    for %%I in (next-deploy.zip) do echo   Package size: %%~zI bytes
) else (
    echo Warning: Could not create deployment package
)

echo.
echo ========================================
echo Deployment preparation complete!
echo ========================================
echo.
echo Next steps:
echo 1. Copy next-deploy.zip to your server:
echo    scp -i ..\faculty-onboarding-server.pem next-deploy.zip ubuntu@YOUR_SERVER_IP:~/
echo.
echo 2. On the server, extract and install:
echo    unzip next-deploy.zip
echo    npm ci --production
echo    npm run start:prod
echo.