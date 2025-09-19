@echo off
cd %USERPROFILE%\Desktop\windoze

:: Delete windoze.laccdb if it exists
if exist "ella.laccdb" (
    echo Deleting existing windoze.laccdb...
    del "ella.laccdb"
)

echo Building Windoze ...
start "" /b cmd /c "call npm run prod"

:: Wait for http://192.168.178.119:1978 to be reachable
echo Waiting for Windoze to start...
:waitloop
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://192.168.178.119:1978' -UseBasicParsing -TimeoutSec 1 } catch {}"
if %errorlevel% neq 0 (
    timeout /t 1 >nul
    goto waitloop
)

echo Windoze has started. Opening browser...
start http://192.168.178.119:1978

pause
