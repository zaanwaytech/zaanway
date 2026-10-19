@echo off
echo ==========================================
echo Updating Commit Author to fixvilgrow and Pushing to GitHub...
echo Repository: https://github.com/fixvilgrow/fixvilgrow.git
echo Username: fixvilgrow
echo Email: fixvilgrow@gmail.com
echo ==========================================

cd /d "%~dp0"

git config user.name "fixvilgrow"
git config user.email "fixvilgrow@gmail.com"

echo Adding any new changes...
git add -A

echo Updating commit author to fixvilgrow...
git commit --amend --reset-author --no-edit || git commit -m "feat: WhatsApp automation engine by fixvilgrow"

echo Pushing to GitHub as fixvilgrow...
git push -f origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==========================================
    echo SUCCESS! Pushed to GitHub as fixvilgrow.
    echo Vercel will now automatically deploy!
    echo ==========================================
) else (
    echo.
    echo ==========================================
    echo Push completed or needs authentication check.
    echo ==========================================
)

pause
