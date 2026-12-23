@echo off
chcp 65001 >nul
title Dang bai - giu cua so nay mo khi dang dung
cd /d "%~dp0"
set PYTHONIOENCODING=utf-8
".venv\Scripts\python.exe" -m vs dang
if errorlevel 1 pause
