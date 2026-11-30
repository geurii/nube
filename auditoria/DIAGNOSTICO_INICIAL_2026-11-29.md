# Diagnóstico inicial de Lo Que No Sabías
Fecha: 2026-11-29
Repositorio auditado: `geurii/nube`
Rama de trabajo: `audit/lqns-diagnostico-2026-11-29`

## Resumen ejecutivo

La evidencia disponible muestra dos problemas distintos que no deben mezclarse:

1. **La fábrica no está produciendo actualmente en los ciclos observados.** Los workflows recientes terminan en `success`, pero sus pasos de producción están omitidos por los bloqueos de pausa.
2. **No hay datos privados suficientes para atribuir el bajo rendimiento del canal a una causa editorial concreta.** Las vistas públicas por sí solas no revelan impresiones en el feed, porcentaje que eligió mirar, retención segundo a segundo ni fuentes de tráfico.

Por tanto, no se debe concluir todavía que el problema principal sea el tema, el gancho, la duración o la edición. Primero hay que medirlo.

## Hechos verificados en GitHub

### Ejecución de Producción #215
- Run: https://github.com/geurii/nube/actions/runs/46318600397
- Resultado global: `success`.
- Los pasos de setup, dependencias, comprobación, voz, render, evaluación, artefactos y publicación aparecen como `skipped`.
- El archivo `agentes/PAUSA` existe y contiene una instrucción de pausa global.
- El archivo `agentes/PAUSA_PUBLICACION` también existe y ordena mantener detenida la publicación.

**Interpretación:** el estado global exitoso no significa que se haya generado, revisado o publicado un vídeo.

### Ejecución de Oficina #204
- Run: https://github.com/geurii/nube/actions/runs/46318516856
- Resultado global: `success`.
- Las pruebas de humo sí se ejecutaron y terminaron correctamente.
- El inicio del vídeo, el ciclo de producción y el guardado del resultado aparecen como `skipped`.

**Interpretación:** el workflow comprobó parte del código, pero no completó un ciclo de creación de vídeo.

### Cola de 30 publicaciones
Archivo: `agentes/lote-30-publicacion.json`.
- `fase`: `pausado`.
- `total`: 30.
- `completedCount`: 30.
- `nextIndex`: 20.
- 30 elementos registrados: 20 con estado `publicado_en_todas` y 10 con estado `aprobado`.
- Los 20 publicados muestran confirmación en YouTube, Facebook, Instagram y TikTok en el registro local.

**Inconsistencia que debe resolverse:** `completedCount=30` no concuerda con los estados observados (20 publicados y 10 solo aprobados). El índice siguiente también es 20. No se debe reanudar ni modificar la cola hasta reconciliar cada elemento con las publicaciones reales de cada plataforma.

### Estado histórico de la oficina
Archivo: `oficina-salida/lqns/estado.json`.
Último sello de actualización leído: 2026-11-29T21:51:14Z.
Contadores almacenados:
- Aprobados: 16
- Rechazados: 115
- Errores: 179

Entre los motivos recientes visibles aparecen:
- Cuotas de IA agotadas.
- No se encontró una referencia viral verificable.
- Escenas sin imágenes específicas de pixel art.
- Rechazo de ganchos por incumplir reglas editoriales.

Estos contadores son del estado interno de la fábrica, no métricas de rendimiento de YouTube. No permiten calcular una tasa de éxito sin validar cómo se incrementan y qué periodo cubren.

## Qué puede estar frenando el canal

### Bloqueo operativo confirmado
La producción está detenida por los archivos de pausa. Esto impide que la fábrica genere y entregue nuevos vídeos a través de esos workflows.

### Riesgos técnicos probables, aún por cuantificar
- El sistema depende de proveedores/modelos y puede detenerse al agotar cuotas.
- La generación de visuales específicos falla en algunas escenas y provoca rechazos.
- La búsqueda de referencias virales estrictas puede dejar ciclos sin tema.
- Los estados de cola no son totalmente coherentes, por lo que la trazabilidad no es fiable.

### Rendimiento editorial: todavía no diagnosticado
Para distinguir distribución insuficiente de rechazo del espectador hacen falta, por Short:
- Vistas y antigüedad exacta.
- Se mostró en el feed.
- Vieron vs. deslizaron.
- Visualizaciones interesadas (engaged views).
- Duración media y porcentaje medio visto.
- Retención segundo a segundo.
- Me gusta, comentarios, compartidos y suscriptores ganados.
- Fuente de tráfico.

Sin estos datos, atribuir las diferencias de vistas a “misterio”, “desapariciones” o “el mar” sería especulación.

## Decisiones técnicas tomadas en esta auditoría

- Se creó una rama aislada; no se modificó `main`.
- Se mantienen ambos archivos de pausa.
- No se dispararon workflows de producción ni publicación.
- No se cambiaron secretos, tokens, permisos ni conexiones externas.
- El siguiente paso técnico es reconciliar la cola y validar los controles de producción en una prueba no publicable.

## Prioridades

1. **Reconciliar las 30 entradas** con los IDs reales de cada plataforma y marcar publicado/aprobado/pendiente de forma inequívoca.
2. **Añadir un control de estado** que impida que un workflow reporte éxito operativo si render y QA fueron omitidos.
3. **Conseguir las métricas de YouTube Studio** para los Shorts comparables.
4. **Ejecutar una prueba de extremo a extremo sin publicar**: guion, fuentes, voz, render, revisión de vídeo/audio/subtítulos y artefacto verificable.
5. Solo después, pedir aprobación del usuario para reanudar producción/publicación.

## Criterio de salida

No se considera resuelto hasta que exista un vídeo de prueba reproducible, sus verificaciones pasen y el estado de cola concuerde con las publicaciones reales. Un workflow en verde por sí solo no cuenta como éxito.
