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

set "PY="
where py >nul 2>&1
if not errorlevel 1 goto test_py
where python >nul 2>&1
if not errorlevel 1 goto test_python
goto no_python

:test_py
py -3 -c "import sys; raise SystemExit(0 if (3,10) <= sys.version_info < (3,14) else 1)" >nul 2>&1
if errorlevel 1 goto test_python
set "PY=py -3"
goto use_python

:test_python
python -c "import sys; raise SystemExit(0 if (3,10) <= sys.version_info < (3,14) else 1)" >nul 2>&1
if errorlevel 1 goto no_python
set "PY=python"
goto use_python

:no_python
echo.
echo Necesitas Python 3.10, 3.11, 3.12 o 3.13.
echo Abriendo la pagina oficial de descarga...
start "" "https://www.python.org/downloads/windows/"
echo Instala Python y marca "Add Python to PATH". Luego vuelve a abrir INICIAR.bat.
pause
exit /b 1

:use_python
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
