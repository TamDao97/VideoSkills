@echo off
chcp 65001 >nul
title Cai dat VideoSkills
cd /d "%~dp0"
echo ===== Cai dat VideoSkills =====
echo Lan dau mat khoang 10-20 phut (tai thu vien Python, Remotion). Cu de cua so chay, dung tat.
echo.

rem --- Python 3.10+ ---
set "PY="
py -3.12 -c "import sys" >nul 2>nul && set "PY=py -3.12"
if not defined PY python -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul && set "PY=python"
if defined PY goto have_python
echo Dang cai Python 3.12...
winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements
echo Cai xong Python - DONG cua so nay va bam dup CaiDat.bat lan nua.
pause
exit /b
:have_python

where ffmpeg >nul 2>nul || (echo Dang cai FFmpeg... & winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements & echo Cai xong FFmpeg - DONG cua so nay va bam dup CaiDat.bat lan nua. & pause & exit /b)
where node >nul 2>nul || (echo Dang cai Node.js... & winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements & echo Cai xong Node.js - DONG cua so nay va bam dup CaiDat.bat lan nua. & pause & exit /b)

rem --- .venv chep tu may khac sang se hong: tao lai ---
if not exist ".venv\Scripts\python.exe" goto make_venv
".venv\Scripts\python.exe" -c "import sys" >nul 2>nul && goto have_venv
echo Thu muc .venv chep tu may khac khong dung duoc - tao lai...
rmdir /s /q .venv
:make_venv
%PY% -m venv .venv
:have_venv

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
echo ================== CAI DAT XONG ==================
echo Cac mo hinh lon (anh AI ~4.3 GB, nhan dang giong ~1.6 GB) se tu tai lan dau dung.
echo.
echo BUOC TIEP THEO:
echo   1. Mo app Claude (chua co thi tai tai https://claude.ai/download roi dang nhap)
echo   2. Chon muc Code, chon thu muc nay:
echo        %~dp0
echo   3. Go:  bat dau
echo      Claude se huong dan tung buoc, tao kenh dau tien va lam video thu cung ban.
echo ==================================================
pause
