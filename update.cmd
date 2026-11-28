@echo off
setlocal
rem ---------------------------------------------------------------------------
rem Updates this project folder from the newest vibe-studios-web zip in Downloads.
rem Needs nothing but Node: Windows 10 and 11 include tar, and no admin rights are used.
rem node_modules, .next and .env.local are not in the zip, so they are left alone.
rem Usage: double-click it, or run   update.cmd "C:\path\to\vibe-studios-web.zip"
rem ---------------------------------------------------------------------------

set "DEST=%~dp0."
set "TAR=%SystemRoot%\System32\tar.exe"
set "ZIP=%~1"
if not defined ZIP for /f "delims=" %%F in ('dir /b /a-d /o-d "%USERPROFILE%\Downloads\vibe-studios-web*.zip" 2^>nul') do if not defined ZIP set "ZIP=%USERPROFILE%\Downloads\%%F"

if not exist "%TAR%" goto :notar
if not defined ZIP goto :nozip
if not exist "%ZIP%" goto :nozip

echo Updating this folder from:
echo   %ZIP%
echo.

rem Everything below sits in one block, so the update can replace this file while it runs.
(
  "%TAR%" -xf "%ZIP%" --strip-components=1 -C "%DEST%"
  if errorlevel 1 (
    echo The unpack failed. See the message above. Nothing was deleted.
    pause
    exit /b 1
  )
  echo Files updated. Checking packages...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo The files are updated but npm install failed. Run npm install yourself.
    pause
    exit /b 1
  )
  echo.
  echo Done. Start the site with:  npm run dev
  pause
  exit /b 0
)

:nozip
echo No vibe-studios-web zip found in %USERPROFILE%\Downloads.
echo Download the latest one from the chat, then run this again.
pause
exit /b 1

:notar
echo This Windows has no tar.exe. Unzip the file by hand into the folder that holds
echo this one, and choose Replace when it asks.
pause
exit /b 1
