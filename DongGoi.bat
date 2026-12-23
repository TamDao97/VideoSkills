@echo off
chcp 65001 >nul
title Dong goi VideoSkills de chia se
cd /d "%~dp0"
for %%I in ("%~dp0.") do set "NAME=%%~nxI"
set "OUT=%~dp0..\%NAME%-chia-se.zip"
echo Dang dong goi %NAME% (bo .venv, node_modules, models, projects, xuat-ban, config.local.yaml)...
if exist "%OUT%" del "%OUT%"
pushd ..
"%SystemRoot%\System32\tar.exe" -a -c -f "%OUT%" ^
  --exclude "%NAME%/.venv" --exclude "%NAME%/studio/node_modules" --exclude "%NAME%/studio/out" ^
  --exclude "%NAME%/models" --exclude "%NAME%/projects" --exclude "%NAME%/xuat-ban" --exclude "%NAME%/du-lieu" ^
  --exclude "%NAME%/config.local.yaml" --exclude "%NAME%/.git" --exclude "%NAME%/.claude/settings.local.json" ^
  --exclude "__pycache__" --exclude "*.part" --exclude "cookies*.txt" ^
  "%NAME%"
set RC=%ERRORLEVEL%
popd
echo.
if %RC% neq 0 (echo Loi khi dong goi. & pause & exit /b %RC%)
echo XONG: %OUT%
echo Gui file zip nay cho nguoi nhan. Ho giai nen roi doc "BAT DAU - DOC TRUOC.txt".
echo Luu y: cac ho so kenh trong thu muc kenh\ cung duoc gui kem - xoa bot truoc neu khong muon chia se.
explorer /select,"%OUT%"
pause
