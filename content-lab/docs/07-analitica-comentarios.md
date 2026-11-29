# 07 — Analítica y flujo de comentarios

## Analítica

Mostrar snapshots fechados, no solo el último valor. Separar:
- métricas de plataforma obtenidas por API;
- métricas calculadas internamente;
- métricas de QA;
- estimaciones y datos incompletos.

Cada tarjeta indica fuente, periodo, definición y última sincronización. Los reportes deben permitir exportar datos con sus metadatos y advertencias.

## Comentarios

Cuando los permisos y endpoints oficiales lo permitan:
1. sincronizar comentarios;
2. deduplicar por ID externo;
3. clasificar por tema/sentimiento/riesgo como ayuda al moderador;
4. poner casos sensibles o inciertos en revisión humana;
5. redactar una respuesta sugerida;
6. publicar únicamente mediante mecanismo oficial autorizado y tras aprobación humana.

No enviar spam ni respuestas masivas. Respetar solicitudes de eliminación, políticas de retención y privacidad.

## Moderación asistida

Etiquetas sugeridas: pregunta, elogio, crítica, spam probable, abuso, consulta comercial y requiere atención. La clasificación automática es una sugerencia, no una decisión final.

## Indicadores operativos

- edad del snapshot;
- porcentaje de sincronizaciones exitosas;
- tareas pendientes y fallidas;
- latencia de workers;
- comentarios pendientes de revisión;
- tasa de falsos positivos de clasificación.
