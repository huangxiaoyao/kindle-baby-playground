@echo off
setlocal
set "PORT=8080"
if not "%~1"=="" set "PORT=%~1"

if not exist "%~dp0app\index.html" (
    echo [Error] app/index.html was not found.
    echo Please extract the whole archive first, then run this file.
    pause
    exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bin\server.ps1" -Root "%~dp0app" -Port %PORT%
if errorlevel 1 (
    echo.
    echo Server exited. Trying Python fallback...
    where py >nul 2>nul
    if not errorlevel 1 (
        py -3 "%~dp0bin\serve.py" --port %PORT% --dir "%~dp0app"
    ) else (
        python "%~dp0bin\serve.py" --port %PORT% --dir "%~dp0app"
    )
)
echo.
pause
