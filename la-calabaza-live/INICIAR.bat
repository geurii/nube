@echo off
setlocal
cd /d "%~dp0"
title LA CALABAZA LIVE - Instalador

echo.
echo ==========================================
echo          LA CALABAZA LIVE
echo ==========================================
echo Preparando el sistema. No introduzcas claves ni contrasenas.
echo.

where py >nul 2>&1
if errorlevel 1 (
  echo No encuentro el lanzador de Python.
  where winget >nul 2>&1
  if not errorlevel 1 (
    echo Intentando instalar Python 3.11 para tu usuario...
    winget install --id Python.Python.3.11 -e --scope user --silent --accept-package-agreements --accept-source-agreements
  )
)

py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" >nul 2>&1
if errorlevel 1 (
  echo.
  echo Necesitas Python 3.10 o superior. Abriendo la pagina oficial.
  start "" "https://www.python.org/downloads/windows/"
  echo Instala Python marcando "Add Python to PATH" y vuelve a abrir INICIAR.bat.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Creando entorno ligero...
  py -3 -m venv .venv
  if errorlevel 1 goto error
)

echo Instalando o verificando dependencias...
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check --no-warn-script-location -r requirements.txt
if errorlevel 1 goto error

echo.
echo Abriendo el panel local...
".venv\Scripts\python.exe" main.py
if errorlevel 1 goto error

goto end

:error
echo.
echo Hubo un error. Copia el mensaje que aparece arriba para diagnosticarlo.
pause

:end
endlocal
