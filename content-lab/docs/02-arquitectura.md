# 02 — Arquitectura propuesta

## Componentes

1. **Conectores:** adaptadores de solo lectura para APIs oficiales y fuentes autorizadas.
2. **Ingesta:** sincronización incremental, validación de esquemas y deduplicación.
3. **Catálogo:** publicaciones, cuenta, formato, fecha, métricas y estado de sincronización.
4. **Motor de ranking:** calcula prioridad de revisión; no altera plataformas.
5. **Cola de trabajos:** distribuye tareas internas a workers.
6. **Workers:** ejecutan análisis/QA aislados y devuelven resultados estructurados.
7. **API de aplicación:** autentica usuarios y ofrece datos al panel.
8. **Panel:** catálogo, ranking, historial, comentarios y reportes.
9. **Auditoría/observabilidad:** logs estructurados, métricas, trazas y alertas.

## Flujo de datos

`Meta API autorizada → Ingesta → Catálogo → Ranking → Cola de revisión → Panel`

Para QA de activos propios:

`Activo de prueba → Cola QA → Worker aislado → Informe QA → Panel`

El flujo de QA no debe abrir publicaciones públicas ni contabilizar reproducciones como vistas reales.

## Stack sugerido (decisión pendiente)

- Backend: Python + FastAPI.
- Persistencia: PostgreSQL.
- Cola: Redis + RQ/Celery (elegir una; no introducir ambas inicialmente).
- Panel: Next.js/React.
- Esquemas: Pydantic/JSON Schema.
- CI: GitHub Actions.
- Almacenamiento de medios: bucket privado compatible con S3, si hace falta.

No instalar todo de una vez. Primero validar el modelo de datos y construir un prototipo de solo lectura.

## Entidades iniciales

- `AccountConnection`: proveedor, cuenta externa, scopes, estado y fecha de expiración (nunca token en claro).
- `Video`: ID externo, cuenta, permalink autorizado, formato, fecha de publicación.
- `MetricSnapshot`: vídeo, fecha de captura, alcance, reproducciones reportadas, interacciones disponibles y fuente.
- `ReviewTask`: vídeo, prioridad, motivo, estado, responsable.
- `QARun`: activo de prueba, worker, versión, resultado, duración.
- `CommentRecord`: ID externo, vídeo, texto, estado de moderación y timestamps, sujeto a permisos.
- `AuditEvent`: actor, acción, recurso, fecha y resultado.

## Reglas operativas

- Ingesta idempotente y con paginación.
- Reintentos con backoff exponencial y jitter solo para errores transitorios.
- Respetar límites de API y cabeceras de rate limit.
- No reintentar indefinidamente errores de permisos.
- Guardar timestamps UTC y mostrar zona horaria en interfaz.
- Versionar el cálculo de ranking para poder explicar cambios.
