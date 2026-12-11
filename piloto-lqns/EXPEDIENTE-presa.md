# Expediente · Piloto LQNS #2 "¿Una presa enciende una ciudad?"
Estado real: **renderizado y medido** (corrida de GitHub 48771642345). **No revisado por Geuri. No publicado.**

## Idea y razón
Mostrar un proceso físico real, de principio a fin, en un solo mundo 3D con cámara continua: agua del embalse → tubería → turbina → generador → luz en la ciudad. Tema propio, no copiado de ninguna referencia.

## Fuente (verificada el 11 dic 2026)
U.S. Department of Energy, "How Hydropower Works": https://www.energy.gov/cmei/water/how-hydropower-works
Respalda: el agua baja por una tubería (penstock), mueve una turbina, que acciona un generador; la energía depende del caudal y de la caída (altura).
No respalda: ninguna cifra. El guion no usa cifras.

## Guion (voz es-MX-JorgeNeural, Edge TTS; 33,0 s)
Ver `guion-presa.json`. Cierre fijo del canal incluido.

## Producción
Escena 3D original y procedural (Blender/bpy 5.2.5, Cycles, CPU) en `escena_presa.py`; voz `voz-presa.mjs`; composición de rótulos y subtítulos `componer.py`; flujo `.github/workflows/piloto-lqns.yml` (12 partes de render). Sin activos de terceros: todo sale de código. Licencias: Blender (GPL, uso libre de la salida), Edge TTS (voz del sistema, ya usada por la fábrica).

## Medidas reales (`salida-presa/`)
- 1080x1920, 32,96 s, 791 cuadros de video, audio presente (media -20,8 dB, pico -2,6 dB).
- Movimiento medio entre cuadros 2,22; solo 4 de 801 cuadros casi sin movimiento.

## Comparación con la ficha de referencias (12 criterios)
| # | Criterio | Resultado |
|---|----------|-----------|
| 1 | 1080x1920, 24 fps, 40-61 s | Cumple formato; **dura 33 s, no llega a 40** |
| 2 | Movimiento continuo | Cumple (cámara siempre en movimiento) |
| 3 | Cada toma ilustra lo que se dice | Parcial: la toma 2 ("Primero el agua") es un plano casi vacío del lago |
| 4 | Rótulo ±0,3 s de la palabra | Sin medir con precisión; a ojo, en tiempo |
| 5 | Subtítulos arriba, palabra por palabra | Cumple |
| 6 | Un mundo 3D continuo | Cumple |
| 7 | ≥1 acción física animada por frase clave | Cumple a medias: gotas bajando, turbina girando, luces encendiéndose; falta vapor/partículas |
| 8 | Rótulos con línea guía + pie con fuente | Cumple, pero "EMBALSE" salió sin línea guía visible |
| 9 | Cambio de escala de cámara | Cumple |
| 10 | Sin personajes copiados | Cumple (no hay personajes) |
| 11 | Acabado comparable a la referencia | **No cumple**: materiales planos, sin brillo ni partículas ni desenfoque, sin personas pequeñas para dar escala |
| 12 | Ritmo (corte cada ~2,2 s) | Cumple de forma aproximada (5 tomas en 33 s, más lento) |

## Defectos conocidos
1. Toma 2 casi vacía (lago azul plano); el embalse parece un bloque.
2. La turbina se lee como un tanque verde con aspas naranjas, no como una turbina reconocible.
3. Falta el "momento problema/emergencia" de la referencia: este guion es lineal.
4. La primera palabra del subtítulo sale sin el signo "¿".
5. Final sin tarjeta de cierre; la cámara solo se aleja.
6. Resolución de render 720x1280 ampliada a 1080x1920 (se nota algo de suavizado).
7. No he visto el MP4 en movimiento fotograma a fotograma, solo la hoja de fotogramas.

## No verificado
- Que el acabado se acerque a la referencia (hoy no lo hace).
- Las referencias son grabaciones de pantalla de un tramo; no sé con qué programa se hicieron.
