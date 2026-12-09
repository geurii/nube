# Orden maestra de transformación: estado y plan (9 dic 2026)

Rama aislada `motor-3d`. No modifica la fábrica en producción (`main` y `mexico-prueba`).

## 1. Referencias vistas (dos grabaciones de pantalla; el Reel de Instagram no se abrió)
**A. Huevo y gallina** (cuenta viralcuriosidades26): modelos suaves con sombreado, casi 3D (los dinosaurios son capas planas con profundidad); foco de luz cálido con partículas; huevo que crece; granja con cerca y hierba; cifras en etiquetas; reloj como línea de tiempo; subtítulos palabra por palabra con la actual resaltada.
**B. Ojo y central nuclear** (rumorlux y dannymaxemniuc): el ojo es una ilustración detallada con zoom por capas; la central es 3D de geometría simple (tanque transparente, barras que brillan, burbujas, tubos, árboles, personas pequeñas) con etiquetas de color, cámara que recorre y se acerca, y textos de alerta.

## 2. Auditoría breve (solo lo abierto en estas sesiones)
- Lo Que No Sabías: `agentes/fabrica.mjs`, `temas-auto.mjs`, `largo-auto.mjs`, `escenografo.mjs` -> `mexico/dibujado.mjs` -> Remotion (`src/`) -> pintor pixel (`src/components/fondos/*`) -> `subir.mjs`/`facebook.mjs`.
- Urban Files: `agentes/urban.mjs`, `urban-resubir.mjs`, `artista-pixel.mjs`, `pedidos.mjs`, mismo pintor pixel.
- Compartido: voz (`scripts/voz.mjs`), render (`scripts/lote.mjs`), `llm.mjs`, GitHub Actions, latido `pulso.yml`.
- No auditado a fondo: oficina 3D, workflows antiguos, Brayant, Lote 30.

## 3. Herramientas gratuitas (sin contratar nada)
| Herramienta | Para qué | Coste / límite | Nota |
|---|---|---|---|
| Remotion + three.js (@remotion/three) | Perfil científico y estilizado | 0 en GitHub público; Remotion es gratis para personas y equipos pequeños (revisar su licencia) | Elegida para la prueba; render por CPU (`--gl=swangle`) |
| Blender (headless) | Mejor luz y modelos, rigging | Gratis (GPL); sin GPU es lento | Segunda fase |
| Modelos CC0 (Quaternius, Kenney, Poly Haven) | Animales, edificios, HDRI | CC0 | Evita modelar desde cero; verificar cada licencia |
| MakeHuman / MPFB | Cuerpos humanos | Gratis | No logra parecido fiel a un artista por sí solo |

## 4. Límite real: Urban Files realista
Humanos 3D reconocibles, con expresiones y movimiento, **no se consiguen de forma automática y gratuita con calidad documental**. Requiere un artista 3D que modele cada cantante, o servicios de pago de imagen a video, que además tienen reglas sobre el uso de la imagen de personas reales. No se debe prometer. Alternativa gratuita: personajes 3D estilizados (no retratos) con escenarios 3D, claramente presentados como recreación.

## 5. Descubrimiento en Instagram (sin implementar)
Opciones a comprobar: el conector `instagram_public` de Windsor (datos públicos de cuentas profesionales que el dueño indique; plan de prueba), o que el dueño pegue enlaces de Reels en el chat. No se debe raspar Instagram. Medir vistas/seguidores solo cuando el dato exista; no inventar. Wikipedia pasa a ser solo consulta; fuentes primarias para afirmar.

## 6. Arquitectura objetivo
`compartido/` (fuentes, verificación, cola, control de calidad) · `lqns/` (tendencias, fórmulas, storyboard JSON, perfil estilizado, perfil científico) · `urbanfiles/` (motor propio). Cada motor con su carpeta; el pixel actual se mantiene hasta que el 3D supere la revisión visual.

## 7. Fases y estado
1 Auditoría: parcial. 2 Referencias: hecha (con lo visible). 3 Tecnología: inicial. 4 Arquitectura: propuesta (arriba). 5 LQNS 3D: **solo una prueba de 9 s sin voz** (`motor3d/`). 6 Urban Files 3D: no empezado. 7 Pruebas: ver `motor3d/salida/`. 8-9 Validación y migración: no.

## 8. Siguientes pasos concretos
1. Revisar la prueba y decidir si el estilo sirve.
2. Storyboard en JSON (escena: modelo, movimiento, cámara, texto, etiqueta, transición) y biblioteca de modelos reutilizables.
3. Añadir voz (es-MX-JorgeNeural) y sincronizar subtítulos con `voz.mjs`.
4. Segundo perfil con un tema de ingeniería (central eléctrica).
5. Solo entonces conectar con el generador de guiones.

## 9. Reglas que se mantienen
No pagar sin permiso, no publicar pruebas, no copiar videos ajenos, verificar afirmaciones, no declarar terminado lo que no produce calidad.
