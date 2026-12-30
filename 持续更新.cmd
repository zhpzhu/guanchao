@echo off
cd /d "%~dp0"
set "NODEBIN=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODEBIN%" set "NODEBIN=node"
"%NODEBIN%" watch.mjs

