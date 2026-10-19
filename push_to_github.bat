@echo off
echo ========================================================
echo  Fixvil Fullstack Project Consolidation and GitHub Push
echo  Repository: https://github.com/fixvilgrow/fixvilgrow.git
echo  Account: fixvilgrow (fixvilgrow@gmail.com)
echo ========================================================

cd /d "%~dp0"

echo [Step 1/5] Copying all static assets from frontend/public to root public/...
if exist "frontend\public" (
    xcopy /s /e /y "frontend\public\*" "public\"
    echo Assets copied successfully.
) else (
    echo frontend/public not found, skipping asset copy.
)

echo [Step 2/5] Removing legacy separate frontend and backend directories...
if exist "frontend" (
    rmdir /s /q "frontend"
    echo Removed legacy frontend/ directory.
)
if exist "backend" (
    rmdir /s /q "backend"
    echo Removed legacy backend/ directory.
)

echo [Step 3/5] Configuring Git commit author for Vercel deployment permissions...
git config user.name "fixvilgrow"
git config user.email "fixvilgrow@gmail.com"

echo [Step 4/5] Staging consolidated root codebase...
git add -A

echo [Step 5/5] Committing consolidated architecture...
git commit -m "feat: consolidate into single Next.js fullstack project with Clinic & Turf WhatsApp automations"

echo.
echo Pushing to GitHub (origin main)...
git push -f origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ========================================================
    echo  SUCCESS! All code consolidated and pushed to GitHub.
    echo  Vercel is now building and deploying your project!
    echo ========================================================
) else (
    echo.
    echo ========================================================
    echo  Push encountered a non-zero status. If authentication
    echo  is needed, please enter credentials or push via VS Code.
    echo ========================================================
)

pause
