@echo off
rem Регулярный прогон: комментарии ревью в Конфлюенсе -> inbox для прототипов.
rem Запускает встроенный планировщик расширения automations-ds (пока открыт VS Code); расписание — в registry.json.
setlocal
set HERE=%~dp0
set SCRIPT=%HERE%..\..\.dsh\skills\confluence-comments-to-prototype\scripts\scan-confluence-comments.mjs
if not exist "%HERE%logs" mkdir "%HERE%logs"
echo [%DATE% %TIME%] start >> "%HERE%logs\run.log"
node "%SCRIPT%" >> "%HERE%logs\run.log" 2>&1
echo [%DATE% %TIME%] exit=%ERRORLEVEL% >> "%HERE%logs\run.log"
endlocal
