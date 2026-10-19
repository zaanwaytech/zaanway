@echo off
echo ==========================================
echo Pushing Fixvil project to GitHub...
echo Repository: https://github.com/fixvilgrow/fixvilgrow.git
echo Username: midlaj99
echo Email: muhammedmidlaj561@gmail.com
echo ==========================================

cd /d "%~dp0"

git config user.name "midlaj99"
git config user.email "muhammedmidlaj561@gmail.com"

echo Adding all files...
git add -A

echo Creating commit...
git commit -m "feat: complete WhatsApp Cloud API backend, Clinic and Turf automations, and live dashboard"

echo Setting main branch...
git branch -M main

echo Pushing to GitHub...
git push -u origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==========================================
    echo SUCCESS! Project successfully pushed to GitHub.
    echo ==========================================
) else (
    echo.
    echo ==========================================
    echo If GitHub asked for authentication, please enter your GitHub Personal Access Token (PAT).
    echo ==========================================
)

pause
