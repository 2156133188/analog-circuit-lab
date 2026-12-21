@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 "%~dp0launch.py"
) else (
  where python >nul 2>&1
  if not errorlevel 1 (
    python "%~dp0launch.py"
  ) else (
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0launch.ps1"
  )
)
if errorlevel 1 pause
