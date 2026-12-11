@echo off
setlocal
node "%~dp0installer.mjs" uninstall %*
echo.
pause
