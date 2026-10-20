@echo off
echo ==========================================
echo  Fixvil - Push as midlaj99
echo ==========================================
echo.

echo 1. Setting Git user to midlaj99 / muhammedmidlaj561@gmail.com...
git config user.name "midlaj99"
git config user.email "muhammedmidlaj561@gmail.com"

echo.
echo 2. Staging any pending changes...
git add -A

echo.
echo 3. Creating commit as midlaj99...
git commit -m "fix: remove vercel cron to resolve hobby plan daily limit and push latest updates"

echo.
echo 4. Pushing to origin main (fixvilgrow/fixvilgrow)...
git push origin main

echo.
echo Done! Check your Vercel Deployments dashboard now.
pause
