@echo off
cd /d "%~dp0"
echo.
echo MLP Informatica - versao compilada
echo Abra http://localhost:3000 no seu navegador.
echo Para encerrar, pressione Ctrl+C.
echo.
node server/index.mjs --production
