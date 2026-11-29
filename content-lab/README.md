# Content Lab

Laboratorio de operaciones y control de calidad para contenido de vídeo. Este proyecto vive en `content-lab/` dentro del repositorio existente `geurii/nube`; no modifica el resto del proyecto.

## Objetivo

Construir una plataforma que inventaríe vídeos de cuentas autorizadas, detecte piezas con rendimiento relativamente bajo, organice revisiones y mida calidad técnica. La arquitectura contempla hasta 20 workers para trabajos independientes de análisis y QA.

**Límite fundamental:** los workers no reproducen vídeos públicos para inflar visualizaciones, no generan likes/comentarios/seguidores, no rotan cuentas o IPs para evadir controles y no automatizan interacción artificial. Las métricas de plataforma se leen de fuentes oficiales y nunca se mezclan con pruebas internas.

## Estado

Fase 0 — documentación y arquitectura. No hay todavía aplicación ejecutable, credenciales, integración Meta ni workers desplegados.

## Mapa

- [Visión y alcance](docs/01-vision-y-alcance.md)
- [Arquitectura](docs/02-arquitectura.md)
- [Orquestación de 20 workers](docs/03-workers.md)
- [Inventario y priorización](docs/04-inventario-ranking.md)
- [Integración Meta](docs/05-meta-api.md)
- [Control de calidad](docs/06-control-calidad.md)
- [Analítica y comentarios](docs/07-analitica-comentarios.md)
- [Seguridad y privacidad](docs/08-seguridad.md)
- [Hoja de ruta](docs/09-roadmap.md)
- [Decisión: no fabricar engagement](docs/adr/0001-no-engagement-artificial.md)

## Principios

1. API oficial y permisos explícitos.
2. Separación entre métricas reales de plataforma y telemetría de QA.
3. Revisión humana para decisiones editoriales y respuestas públicas.
4. Workers efímeros, tareas idempotentes y límites de concurrencia.
5. Secretos fuera del repositorio.
6. Empezar con un worker local o CI; escalar solo cuando las métricas lo justifiquen.

## Próximo paso técnico

Definir plataforma/cuenta autorizada, permisos disponibles y entorno de despliegue. Después se implementa primero el inventario de solo lectura y un ranking explicable, antes de conectar workers.
