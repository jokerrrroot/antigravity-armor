@echo off
setlocal
if "%~1"=="" (node "%~dp0installer.mjs" status) else (node "%~dp0installer.mjs" %1)
 if "%~1"=="" pause
