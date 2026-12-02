@echo off
setlocal
title OBTENER LA CALABAZA LIVE
echo.
echo ==========================================
echo     OBTENIENDO LA CALABAZA LIVE 0.2
echo ==========================================
echo Los archivos se guardaran en el Escritorio.
echo.

set "BASE=%USERPROFILE%\Desktop\LaCalabazaLIVE"
set "ROOT=https://raw.githubusercontent.com/geurii/nube/lab-la-calabaza-live-v02/la-calabaza-live"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
"$ErrorActionPreference='Stop'; $base=$env:USERPROFILE+'\Desktop\LaCalabazaLIVE'; $root='https://raw.githubusercontent.com/geurii/nube/lab-la-calabaza-live-v02/la-calabaza-live'; $files=@('INICIAR.bat','main.py','requirements.txt','README.md','FUENTES_Y_LICENCIAS.md','web/index.html','web/styles.css','web/app.js','media/INSTRUCCIONES.txt'); foreach($rel in $files){$dest=Join-Path $base $rel; $dir=Split-Path $dest -Parent; New-Item -ItemType Directory -Force -Path $dir | Out-Null; Invoke-WebRequest -UseBasicParsing -Uri ($root+'/'+$rel) -OutFile $dest}; Write-Host 'Archivos descargados correctamente.'"

if errorlevel 1 (
  echo.
  echo No se pudieron descargar los archivos. Revisa tu Internet.
  pause
  exit /b 1
)

echo.
echo Abriendo el instalador principal...
call "%BASE%\INICIAR.bat"
endlocal
