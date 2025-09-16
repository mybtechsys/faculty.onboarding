@echo off
echo ================================================
echo Building Faculty Onboarding Frontend for PRODUCTION
echo ================================================
echo.
echo Target: https://onboarding.btech.edu.ph
echo.

REM Build with production environment
echo Building Next.js for production...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    exit /b 1
)

echo.
echo ================================================
echo Build completed successfully!
echo ================================================
echo.

REM Create deployment package
echo Creating deployment package...
tar czf next-build-prod.tar.gz .next

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to create deployment package!
    exit /b 1
)

echo Deployment package created: next-build-prod.tar.gz
echo.
echo Next steps:
echo 1. Transfer to server: scp -i "..\faculty-onboarding-server.pem" next-build-prod.tar.gz ubuntu@13.238.19.120:~/
echo 2. Deploy on server: ssh -i "..\faculty-onboarding-server.pem" ubuntu@13.238.19.120 "cd ~/faculty-onboarding-web && sudo rm -rf .next && tar xzf ~/next-build-prod.tar.gz && sudo pm2 restart faculty-web && rm ~/next-build-prod.tar.gz && sudo pm2 status"
echo.