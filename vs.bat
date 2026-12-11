@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
pushd "%~dp0"
".venv\Scripts\python.exe" -m vs %*
set RC=%ERRORLEVEL%
popd
exit /b %RC%
