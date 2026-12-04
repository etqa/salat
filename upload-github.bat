@echo off
setlocal EnableExtensions
title Salati - Upload to GitHub
cd /d "%~dp0"

set "REPO=https://github.com/etqa/salat.git"
set "BRANCH=main"
set "SITE=https://etqa.github.io/salat/"
set "PAGES=https://github.com/etqa/salat/settings/pages"
rem Only these project files are uploaded. Anything else in the folder is ignored.
set "ITEMS=index.html style.css sw.js manifest.webmanifest README.md audio icons js vendor licenses upload-github.bat"
set "FIRST="
set "RC=1"

echo.
echo ===============================================
echo    Salati app : upload / update on GitHub
echo    %REPO%
echo ===============================================
echo.

where git >nul 2>&1
if errorlevel 1 goto nogit

if not exist "index.html" goto nofiles
if not exist "sw.js" goto nofiles
if not exist "js\app.js" goto nofiles
if not exist "vendor\three.module.min.js" goto nofiles
if not exist "audio\g_welcome.mp3" goto nofiles

if exist ".git" goto haverepo
git init -q
if errorlevel 1 goto fail

:haverepo
git rev-parse --git-dir >nul
if errorlevel 1 goto fail
git config core.autocrlf false
git config core.safecrlf false

git remote get-url origin >nul 2>&1
if errorlevel 1 goto addremote
git remote set-url origin "%REPO%"
goto identity
:addremote
git remote add origin "%REPO%"

:identity
git config user.name >nul 2>&1
if errorlevel 1 call :askname
git config user.email >nul 2>&1
if errorlevel 1 call :askemail

git symbolic-ref HEAD refs/heads/%BRANCH%
if errorlevel 1 goto fail

echo [1/4] Connecting to GitHub...
git ls-remote origin >nul
if errorlevel 1 goto noremote

git ls-remote --exit-code --heads origin %BRANCH% >nul 2>&1
if errorlevel 1 goto firsttime
rem Start from what is on GitHub. Local files are not changed by this.
git fetch -q origin %BRANCH%
if errorlevel 1 goto noremote
git reset -q --mixed FETCH_HEAD
if errorlevel 1 goto fail
goto stage

:firsttime
set "FIRST=1"

:stage
echo [2/4] Collecting project files...
for %%I in (%ITEMS%) do if exist "%%I" git add -A -f -- "%%I"

git diff --cached --quiet
if errorlevel 1 goto commit
echo       No file changes since the last upload.
goto push

:commit
echo [3/4] Saving a new version...
rem A new version number makes installed apps download the update.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = Join-Path (Get-Location).ProviderPath 'sw.js'; $t = [IO.File]::ReadAllText($p); $v = 'salah-' + (Get-Date -Format 'yyyyMMddHHmmss'); $t = [regex]::Replace($t, 'const VERSION = ''salah-[^'']*'';', ('const VERSION = ''' + $v + ''';')); [IO.File]::WriteAllText($p, $t, (New-Object Text.UTF8Encoding $false))"
if errorlevel 1 echo       Warning: could not change the version number in sw.js
git add -f -- sw.js
git commit -q -m "Update Salati app"
if errorlevel 1 goto fail

:push
git rev-parse --verify -q HEAD >nul
if errorlevel 1 goto fail
echo [4/4] Uploading... a GitHub sign-in window may open the first time.
git push -u origin %BRANCH%
if errorlevel 1 goto pushfail

set "RC=0"
echo.
echo  DONE. Files are on GitHub.
echo  App link: %SITE%
echo  The site updates after a minute or two.
if not defined FIRST goto end
echo.
echo  First upload: turn on GitHub Pages one time:
echo    Source: Deploy from a branch
echo    Branch: main   Folder: / root   then Save
echo    %PAGES%
start "" "%PAGES%"
goto end

:askname
set "GNAME="
set /p "GNAME=Your name for Git, in English: "
if not defined GNAME goto askname
git config user.name "%GNAME%"
exit /b 0

:askemail
set "GMAIL="
set /p "GMAIL=Your GitHub email: "
if not defined GMAIL goto askemail
git config user.email "%GMAIL%"
exit /b 0

:nogit
echo  Git is not installed.
echo  Install it from https://git-scm.com/download/win then run this file again.
goto end

:nofiles
echo  Project files were not found next to this file.
echo  Extract the WHOLE zip into its own folder, then run it from there.
goto end

:noremote
echo.
echo  Could not reach the repository. Check the internet connection,
echo  and that you are signed in to the GitHub account that owns it.
goto end

:pushfail
echo.
echo  Upload failed. Read the message above.
echo  If it says "denied" or "403": open Windows Credential Manager,
echo  remove the github.com entry, then run this file again and sign in.
goto end

:fail
echo.
echo  Something went wrong. Read the Git message above.
echo  If it mentions "dubious ownership", run the command that Git suggests.
goto end

:end
echo.
pause
exit /b %RC%
