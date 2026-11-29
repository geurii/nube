# ADR 0001 — No fabricar engagement

- Estado: Aceptada
- Fecha: 2026-11-29

## Contexto

El concepto inicial contempla 20 máquinas que localizan vídeos con poco apoyo y los ven. Coordinar reproducciones de máquinas o cuentas para influir en los contadores de una plataforma constituye manipulación de métricas, aunque no exista monetización.

## Decisión

Los 20 workers se usarán para análisis, sincronización autorizada, QA de archivos propios, procesamiento y reportes. No se implementará reproducción artificial de publicaciones públicas ni interacción automatizada destinada a cambiar métricas.

## Consecuencias

- Las vistas y demás métricas de audiencia proceden de fuentes oficiales.
- Las pruebas internas se etiquetan como QA y se excluyen de analítica pública.
- El ranking selecciona contenido para revisión, no para inflar vistas.
- No se implementan evasión de límites, rotación de cuentas/IPs ni automatización de engagement.

## Alternativa segura

Para probar reproducción, usar un reproductor de staging con archivos propios y telemetría interna claramente separada de las métricas de Meta.
