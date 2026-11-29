# 09 — Hoja de ruta

## Fase 0: definición (actual)

- [x] Documentar alcance y límites.
- [x] Diseñar arquitectura inicial.
- [x] Definir contrato conceptual de workers.
- [ ] Confirmar plataforma y tipo de cuenta.
- [ ] Confirmar permisos y métricas disponibles.

## Fase 1: prototipo local sin credenciales

- [ ] Crear esquema de datos y datos ficticios.
- [ ] Implementar importación CSV de estadísticas exportadas por el usuario.
- [ ] Construir ranking explicable por cohortes.
- [ ] Pruebas unitarias y dataset de ejemplo.
- [ ] Panel mínimo de catálogo y revisión.

## Fase 2: conector oficial de solo lectura

- [ ] Configurar OAuth y secretos fuera del código.
- [ ] Implementar sincronización paginada.
- [ ] Persistir snapshots y errores de permisos.
- [ ] Validar límites y definiciones de métricas.
- [ ] Comparar resultados con panel oficial de Meta.

## Fase 3: QA y workers

- [ ] Definir payloads JSON versionados.
- [ ] Implementar worker único.
- [ ] Añadir cola, reintentos, timeouts y dead-letter queue.
- [ ] Añadir pruebas para activos propios/staging.
- [ ] Medir coste y rendimiento antes de aumentar concurrencia.

## Fase 4: comentarios y reportes

- [ ] Habilitar lectura de comentarios donde se autorice.
- [ ] Crear bandeja de moderación asistida.
- [ ] Añadir borradores y aprobación humana.
- [ ] Reportes exportables y auditoría.

## Fase 5: escalar con evidencia

- [ ] Probar 2 workers.
- [ ] Medir backlog, CPU, memoria, latencia y coste.
- [ ] Aumentar gradualmente hasta 20 si hay necesidad.
- [ ] Documentar límites de API y capacidad operativa.

## Criterio de salida

No avanzar de fase por entusiasmo: cada fase debe tener pruebas, métricas y criterios de aceptación verificables.
