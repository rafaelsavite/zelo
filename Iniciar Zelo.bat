@echo off
title Zelo
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Zelo precisa do Node.js 22.12 ou mais novo. Instale em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)
if exist "node_modules\electron\dist\electron.exe" goto abrir
echo Primeira vez: baixando a janela transparente. Pode levar alguns minutos...
call npm install --no-audit --no-fund
if errorlevel 1 goto erro
node node_modules\electron\install.js
if not exist "node_modules\electron\dist\electron.exe" goto erro
:abrir
start "" "node_modules\electron\dist\electron.exe" .
exit /b 0
:erro
echo.
echo Nao consegui baixar. Mande a mensagem acima para o Claude.
echo Para usar a versao com fundo enquanto isso: npm run navegador
pause
exit /b 1
