@echo off
echo ===================================
echo AWS Amplify Build Script
echo ===================================
echo.

REM Clean previous builds
echo Cleaning previous builds...
if exist amplify-deploy.zip del amplify-deploy.zip
if exist .next rmdir /s /q .next

REM Build the Next.js application
echo Building Next.js application...
call npm run build

if %errorlevel% neq 0 (
    echo Build failed! Please fix errors and try again.
    exit /b %errorlevel%
)

echo.
echo Build successful! Creating deployment package...

REM Create deployment ZIP file
echo Creating amplify-deploy.zip...
powershell -NoProfile -ExecutionPolicy Bypass -Command "& { Compress-Archive -Path '.next', 'public', 'package.json', 'package-lock.json', 'next.config.ts', 'amplify.yml' -DestinationPath 'amplify-deploy.zip' -Force }"

if exist amplify-deploy.zip (
    echo.
    echo ===================================
    echo BUILD COMPLETE!
    echo ===================================
    echo.
    echo Deployment package created: amplify-deploy.zip
    echo.
    echo Next steps:
    echo 1. Go to AWS Amplify Console
    echo 2. Click "New app" - "Host web app"
    echo 3. Choose "Deploy without Git provider"
    echo 4. Upload amplify-deploy.zip
    echo 5. Set environment variables in Amplify Console
    echo.
) else (
    echo.
    echo ERROR: Failed to create amplify-deploy.zip
    echo Please ensure PowerShell is installed and try again.
    exit /b 1
)