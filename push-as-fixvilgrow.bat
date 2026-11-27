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
git commit -m "feat: complete multi-tenant WhatsApp SaaS architecture, ₹899 Starter quota enforcement, AES-256 token encryption, and dynamic flow engine"

echo.
echo [4/4] Pushing to origin main...
git push origin main

echo.
echo =======================================================
echo  SUCCESS: All updates pushed to GitHub!
echo  Check your Vercel Deployments dashboard now.
echo =======================================================
pause
