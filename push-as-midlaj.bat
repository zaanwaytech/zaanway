@echo off
echo ==========================================
echo  Fixvil - Push to fixvilgrow/fixvilgrow
echo  Author: midlaj99 (muhammedmidlaj561@gmail.com)
echo ==========================================
echo.

echo [1/4] Configuring Git user...
git config user.name "midlaj99"
git config user.email "muhammedmidlaj561@gmail.com"

echo.
echo [2/4] Staging all files...
git add -A

echo.
echo [3/4] Committing updates...
git commit -m "fix: update onboarding with manual credentials fallback and clear vercel cron limit"

echo.
echo [4/4] Pushing to origin main...
git push origin main

echo.
echo ==========================================
echo  SUCCESS: Pushed to fixvilgrow/fixvilgrow!
echo ==========================================
pause
