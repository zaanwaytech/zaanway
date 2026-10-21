@echo off
echo =======================================================
echo  Fixvil - Push to fixvilgrow/fixvilgrow (Owner)
echo =======================================================
echo.

echo [1/4] Ensuring Git user is fixvilgrow...
git config user.name "fixvilgrow"
git config user.email "fixvilgrow@gmail.com"

echo.
echo [2/4] Staging all files...
git add -A

echo.
echo [3/4] Committing updates...
git commit -m "feat: complete jilu auth, client whatsapp details card, disconnect option, and meta double ticks registration"

echo.
echo [4/4] Pushing to origin main...
git push origin main

echo.
echo =======================================================
echo  SUCCESS: All fixes and features pushed to GitHub!
echo  Check your Vercel Deployments dashboard now.
echo =======================================================
pause
