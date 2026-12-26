@echo off
setlocal
where py >nul 2>nul
if not errorlevel 1 (
    py -3 "%~dp0install_to_kindle.py"
) else (
    python "%~dp0install_to_kindle.py"
)
echo.
pause
