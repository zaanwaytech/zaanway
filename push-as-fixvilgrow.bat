@echo off
echo ==========================================
echo  Fixvil - Push as fixvilgrow (Vercel Owner)
echo ==========================================
echo.

echo [1/4] Setting Git user to fixvilgrow / fixvilgrow@gmail.com...
git config user.name "fixvilgrow"
git config user.email "fixvilgrow@gmail.com"

echo.
echo [2/4] Staging all files...
git add -A

echo.
echo [3/4] Resetting commit author to fixvilgrow...
git commit --amend --reset-author --no-edit

echo.
echo [4/4] Pushing to origin main...
git push origin main --force

echo.
echo ==========================================
echo  SUCCESS: Pushed as fixvilgrow!
echo  Check your Vercel Deployments dashboard now.
echo ==========================================
pause
