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
echo 3. Updating latest commit author to midlaj99...
git commit --amend --author="midlaj99 <muhammedmidlaj561@gmail.com>" --no-edit

echo.
echo 4. Pushing to origin main (fixvilgrow/fixvilgrow)...
git push origin main --force

echo.
echo Done! Check your Vercel Deployments dashboard now.
pause
