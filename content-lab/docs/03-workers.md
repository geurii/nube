# 03 — Orquestación de hasta 20 workers

## Qué significa “20 workers”

Son 20 procesos de trabajo concurrentes, no necesariamente 20 ordenadores físicos, móviles ni sesiones persistentes. GitHub Actions proporciona runners efímeros para CI y tareas acotadas; no debe tratarse como una flota de teléfonos o como infraestructura 24/7.

## Distribución orientativa

La concurrencia es un máximo configurable, no una obligación de mantener 20 procesos activos:

| Grupo | Concurrencia inicial | Trabajo |
|---|---:|---|
| Sincronización/API | 2 | Lectura autorizada, paginación y actualización |
| Análisis de métricas | 4 | Agregaciones, normalización y detección de anomalías |
| QA de activos propios | 8 | Validar duración, resolución, audio, subtítulos y metadatos |
| Procesamiento | 4 | Miniaturas, transcodificación o extracción de metadatos |
| Reportes | 2 | Exportaciones y resúmenes |
| **Total máximo** | **20** | Ajustable según cuota y carga |

Los grupos comparten una cola y límites globales. La API de Meta debe tener un limitador independiente; no se multiplican llamadas por el número de workers.

## Contrato de tarea

Cada tarea debe incluir:
- `task_id` único;
- `task_type` permitido;
- `schema_version`;
- `created_at` y `deadline`;
- referencia a activo interno o recurso autorizado;
- parámetros validados, sin secretos;
- clave de idempotencia.

Cada resultado incluye `task_id`, estado, inicio/fin, versión del worker, métricas técnicas y error sanitizado si aplica.

## Ciclo de vida

1. El scheduler crea una tarea válida.
2. La cola la reserva con lease y timeout.
3. El worker valida el tipo y el payload.
4. Ejecuta en entorno aislado, con CPU/memoria/tiempo limitados.
5. Persiste resultado y logs sin secretos.
6. Confirma la tarea; si cae, el lease expira y puede reintentarse.

## Seguridad y resiliencia

- Allowlist de tipos de tarea; nada de comandos arbitrarios recibidos desde la cola.
- Contenedores sin privilegios y filesystem temporal.
- Límites de concurrencia por cuenta y por API.
- Cancelación, timeout, dead-letter queue y alertas.
- No almacenar cookies de sesión ni credenciales de cuentas sociales en workers.
- No automatizar reproducciones públicas ni interacciones para fabricar engagement.

## Escalado

Empezar con 1 worker. Medir duración, tasa de error y backlog. Subir a 2, 5 y luego hasta 20 solo si hay volumen real y capacidad. GitHub Actions se reserva para CI y trabajos batch acotados; una cola persistente requiere infraestructura propia.
