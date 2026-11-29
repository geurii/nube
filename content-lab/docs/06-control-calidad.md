# 06 — Control de calidad de vídeo

## Qué se prueba

Solo archivos propios, entregados por el usuario o activos de staging para los que exista autorización. La QA técnica no necesita reproducir la publicación pública para aumentar su contador.

## Validaciones

- Contenedor/códec legible.
- Duración dentro de límites configurados.
- Resolución y relación de aspecto esperadas.
- FPS y bitrate dentro de rangos.
- Pista de audio presente, duración compatible y clipping aproximado.
- Subtítulos: archivo presente, codificación, sincronía y zonas seguras.
- Miniatura generada correctamente.
- Archivo completo, sin corrupción y con tamaño razonable.
- Revisión humana de legibilidad, gancho, cortes y calidad narrativa.

## Informe

Cada ejecución registra activo, checksum, worker, versión de herramientas, reglas ejecutadas, resultado, duración y errores. Evitar almacenar una copia extra del vídeo si no hace falta.

## Límites

- Sin abrir URLs públicas en bucle.
- Sin reproducir para producir vistas.
- Sin bots de likes, comentarios, shares o follows.
- No llamar “vista real” a una prueba de QA. Los eventos internos llevan etiqueta `qa` y quedan fuera de analítica de audiencia.
