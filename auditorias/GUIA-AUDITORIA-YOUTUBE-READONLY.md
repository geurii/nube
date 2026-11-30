# Cómo ejecutar la auditoría de Lo Que No Sabías

## Qué hace
El workflow consulta YouTube Data API y YouTube Analytics API para el canal que autoriza el OAuth. Produce un JSON como artefacto de GitHub Actions. No publica, edita, borra ni programa videos; el workflow solo tiene permiso `contents: read`.

## Preparación única
1. Usa un archivo OAuth de tipo **Aplicación de escritorio** de Google Cloud, con YouTube Data API v3 y YouTube Analytics API habilitadas.
2. En un equipo con Node.js 22, descarga el repositorio y ejecuta:

   `node scripts/token-youtube-analytics-readonly.mjs RUTA/client_secret.json`

3. Autoriza la cuenta propietaria del canal `@lo.que.no.sabias_do`.
4. Copia el contenido del archivo `YT_ANALYTICS_REFRESH_TOKEN_LQNS.txt` a GitHub → Settings → Secrets and variables → Actions como secreto `YT_ANALYTICS_REFRESH_TOKEN_LQNS`.
5. Borra el archivo local del token después de guardar el secreto. No lo subas al repositorio ni lo pegues en el chat.

El token separado solicita únicamente `youtube.readonly` y `yt-analytics.readonly`; no reutiliza el token de publicación.

## Ejecución
Después de integrar esta rama en `main), abre GitHub → Actions → **Auditoría del canal YouTube (solo lectura)** → Run workflow. Elige 90 días como primer corte (se permite 7–180).

El resultado queda como artefacto `auditoria-youtube-90-dias` durante 7 días. Descárgalo y conserva una copia fuera de GitHub.

## Qué incluye y qué no
Incluye resumen de canal, estadísticas por video, tráfico por fuente y tipo de contenido, evolución diaria y curvas de retención para hasta los 30 Shorts recientes disponibles en el informe.

No devuelve `Shown in feed` ni `How many chose to view / Stayed to watch`. Esos dos indicadores hay que copiarlos desde YouTube Studio → Analytics → Content → Shorts. No deben sustituirse por vistas públicas ni por `engagedViews`.

## Seguridad
El workflow no recibe credenciales de publicación y tiene `permissions: contents: read`. El token OAuth del workflow se limita a lectura de canal y Analytics. No se ha ejecutado todavía con el secreto nuevo; primero hay que configurarlo y después lanzar el workflow manualmente.
