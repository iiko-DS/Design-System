@echo off
chcp 65001 >nul
cd /d "%~dp0.."
if "%PORT%"=="" set PORT=8787
echo.
echo   Комментарии ДС — локальный сервер
echo   На этом компьютере:  http://127.0.0.1:%PORT%/components-web/comments.html
echo   Для коллег в офисе:  http://%COMPUTERNAME%:%PORT%/components-web/comments.html
echo.
echo   Окно не закрывать, пока нужны комментарии. Ctrl+C - остановить.
echo.
node "comments\server\server.mjs"
pause
