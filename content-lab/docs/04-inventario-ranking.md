# 04 — Inventario y ranking de revisión

## Catálogo

Por publicación guardar ID externo, cuenta, fecha de publicación, tipo/formato, URL/permalink permitido, estado de sincronización y snapshots de métricas con fecha y fuente.

No sustituir un dato ausente por cero. Diferenciar `0`, `null`, `not_available` y `permission_error`.

## Comparación justa

No ordenar solo por vistas totales. Comparar vídeos de edad y formato similares y, cuando estén disponibles, priorizar tasas sobre conteos absolutos:

- tasa de interacción = interacciones disponibles / alcance;
- tasa de reproducción = reproducciones reportadas / alcance, si ambas definiciones son compatibles;
- retención/tiempo de reproducción solo si la API entrega métricas comparables;
- variación temporal entre snapshots.

Las definiciones cambian por plataforma y endpoint: conservar nombre, unidad, ventana y definición original de cada métrica.

## Prioridad de revisión

El ranking debe señalar “necesita revisión”, no “merece reproducciones”. Una fórmula inicial, configurable y versionada:

`prioridad = 0.35 × brecha_vs_mediana_cohorte + 0.25 × caída_reciente + 0.20 × señal_de_calidad + 0.20 × incertidumbre`

Normalizar cada factor a 0–1 y documentar su cálculo. Si faltan datos, reducir confianza en lugar de inventar valores. Los pesos son hipótesis para validar, no verdades universales.

## Cohortes

Agrupar por plataforma, formato, antigüedad aproximada, duración y, si existe, tipo de publicación. Evitar comparar Reels con vídeos largos o publicaciones recién publicadas con contenido antiguo.

## Salida explicable

Cada fila del ranking muestra:
- puntuación y versión;
- cohorte de comparación;
- métricas usadas y fecha de captura;
- motivo principal (ej. caída frente a su cohorte);
- nivel de confianza;
- acción sugerida: revisar gancho, audio, subtítulos, distribución o datos.

El editor puede marcar “revisado”, “sin cambios”, “requiere edición” o “datos insuficientes”. No se ejecutan acciones públicas automáticamente.
