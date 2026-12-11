@echo off
chcp 65001 >nul
title Cai dat VideoSkills
cd /d "%~dp0"
echo ===== Cai dat VideoSkills =====
where ffmpeg >nul 2>nul || (echo Dang cai FFmpeg... & winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements & echo Cai xong FFmpeg - DONG cua so nay va chay lai CaiDat.bat & pause & exit /b)
where node >nul 2>nul || (echo Dang cai Node.js... & winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements & echo Cai xong Node.js - DONG cua so nay va chay lai CaiDat.bat & pause & exit /b)
if not exist ".venv\Scripts\python.exe" (py -3.12 -m venv .venv || python -m venv .venv)
".venv\Scripts\python.exe" -m pip install --upgrade pip
".venv\Scripts\python.exe" -m pip install torch --index-url https://download.pytorch.org/whl/cpu
".venv\Scripts\python.exe" -m pip install -r requirements.txt
pushd studio
call npm install --no-fund --no-audit
call npx remotion browser ensure
popd
set PYTHONIOENCODING=utf-8
".venv\Scripts\python.exe" -m vs check
echo.
echo Mo hinh tao anh AI (~4.3 GB) se tu tai lan dau tao anh.
pause
