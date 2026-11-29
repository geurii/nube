# Test Harness: 20 browser agents

Este módulo ejecuta 20 agentes independientes en runners efímeros de GitHub Actions. Cada agente abre un reproductor local, reproduce un clip de prueba generado durante el workflow y guarda telemetría técnica.

## Ejecutar

1. Abre Actions en GitHub.
2. Selecciona Content Lab — 20 local playback agents.
3. Pulsa Run workflow.

El workflow crea 20 jobs independientes, genera un clip sintético local con FFmpeg y ejecuta Chromium headless. Los resultados JSON se publican como artefactos.

## Límites

- El worker rechaza destinos que no sean localhost o 127.0.0.1.
- No inicia sesión en redes sociales ni visita plataformas externas.
- No genera ni intenta alterar visualizaciones, likes, comentarios o seguidores.
- El vídeo es sintético y local.
- Los runners son máquinas efímeras de CI, no teléfonos persistentes ni usuarios reales.

Cada JSON registra agente, destino local, duración solicitada, segundos reproducidos, estado y errores. Esto mide el reproductor y el navegador, no audiencia ni métricas de plataformas.
