@echo off
setlocal
where node >nul 2>nul || (echo NODE_NOT_FOUND & echo Install Node.js 18 or newer from nodejs.org & pause & exit /b 1)
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set NODEMAJ=%%v
if %NODEMAJ% LSS 18 (echo NODE_TOO_OLD %NODEMAJ% & echo Need Node.js 18 or newer & pause & exit /b 1)
node "%~dp0installer.mjs" install
echo.
pause
