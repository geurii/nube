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

set "PY=py -3.11"
%PY% --version >nul 2>&1
if errorlevel 1 (
  set "PY=python"
  python -c "import sys; raise SystemExit(0 if (3,10) <= sys.version_info < (3,14) else 1)" >nul 2>&1
  if errorlevel 1 (
    where winget >nul 2>&1
    if not errorlevel 1 (
      echo Intentando instalar Python 3.11 para tu usuario...
      winget install --id Python.Python.3.11 -e --scope user --silent --accept-package-agreements --accept-source-agreements
    )
    set "PY=py -3.11"
    %PY% --version >nul 2>&1
    if errorlevel 1 (
      echo.
      echo Necesitas Python 3.10, 3.11, 3.12 o 3.13.
      start "" "https://www.python.org/downloads/windows/"
      echo Instala Python 3.11 marcando "Add Python to PATH" y vuelve a abrir INICIAR.bat.
      pause
      exit /b 1
    )
  )
)

if not exist ".venv\Scripts\python.exe" (
  echo Creando entorno privado...
  %PY% -m venv .venv
  if errorlevel 1 goto error
)

if not exist ".venv\dependencias_ok.txt" (
  echo Instalando dependencias por primera vez...
  ".venv\Scripts\python.exe" -m pip install --disable-pip-version-check --no-warn-script-location -r requirements.txt
  if errorlevel 1 goto error
  echo OK> ".venv\dependencias_ok.txt"
) else (
  echo Dependencias listas.
)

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
