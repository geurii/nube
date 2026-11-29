# 01 — Visión y alcance

## Problema

Cuando una cuenta publica muchos vídeos, es difícil detectar cuáles necesitan una revisión editorial o técnica. Las vistas absolutas no bastan: un vídeo publicado hace dos horas no se compara directamente con otro de hace dos semanas.

## Resultado esperado

Un panel que permita:
- sincronizar publicaciones y estadísticas disponibles mediante API oficial;
- ordenar vídeos por necesidad de revisión, con razones visibles;
- abrir una ficha de cada vídeo y revisar su estado técnico/editorial;
- registrar hallazgos, acciones y resultados;
- revisar comentarios disponibles mediante permisos aprobados y preparar borradores de respuesta.

## Dentro del alcance

- Cuentas propias o administradas con autorización válida.
- Lectura de publicaciones, insights y comentarios donde Meta lo permita.
- Ranking basado en métricas normalizadas por edad, alcance y formato.
- QA de archivos propios o entornos de prueba controlados.
- Hasta 20 workers para tareas no interactivas de análisis, transcodificación, validación y procesamiento.
- Registro auditable de ejecuciones y errores.

## Fuera del alcance

- Generar visualizaciones, likes, comentarios, compartidos o seguidores artificiales.
- Usar granjas de cuentas/dispositivos, proxies o técnicas de evasión.
- Reproducir vídeos públicos repetidamente para alterar contadores.
- Automatizar acciones contrarias a las condiciones de Meta.
- Acceder a cuentas ajenas sin autorización.

## Usuarios y roles

- **Administrador:** configura conexiones, permisos y workers.
- **Analista:** revisa rankings, tendencias y anomalías.
- **Editor/moderador:** inspecciona contenido y prepara respuestas.
- **Observador:** consulta reportes sin modificar datos.

## Criterios de éxito

- Cada prioridad tiene una explicación reproducible.
- Las estadísticas externas y las pruebas internas están separadas.
- Toda acción sensible tiene usuario, fecha, fuente y resultado.
- Una falla de API no se interpreta como cero vistas ni como bajo rendimiento.
