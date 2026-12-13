# Guía de una página · la fábrica de videos

## Qué hace la máquina
Cada hora, GitHub mira `config/fabrica.json`. Si es una hora de producción: toma un tema de un **Short viral verificado** de YouTube (mínimo 500.000 vistas), busca los datos en **al menos 2 páginas web**, escribe un guion de 5 escenas usando **solo** lo que dicen esas páginas, lo verifica (y comprueba que cuenta **el mismo hecho** del Short viral), dibuja el video en pixel art (fondos y objetos que muestran lo que se dice), lo narra, lo renderiza (~10 min) y lo revisa (imagen, sonido, duración, coherencia). **Nunca repite un tema ya publicado** (lista en `config/temas-hechos.json`). Con `publicarAuto` encendido, lo que pasa la revisión se publica solo en YouTube, Facebook, Instagram y TikTok; si no, queda esperando tu aprobación. Te llega un aviso al celular en palabras simples.

## Cómo se cambia el horario
Panel (https://geurii.github.io/nube/) → "Horario y videos por día": escribe las horas de República Dominicana (ej. `10, 18`) y los videos por día → "Aplicar" → en GitHub pulsa **Submit new issue**. En menos de un minuto Jules confirma. (Alternativa: editar `config/fabrica.json`; horas en UTC = hora RD + 4.)
Pausar / reanudar: botones del mismo panel. Publicación automática: botones Apagar/Activar.

## Qué hacer si algo falla
1. **Te llega "Un video falló y se saltó"**: no hagas nada; la fábrica sigue con el siguiente. El motivo está en el panel (sección Videos).
2. **"Fábrica sin video por ahora"**: ningún tema viral dio un guion que pase las reglas (faltaron páginas web o las IA gratuitas estaban llenas). Se reintenta solo; no hagas nada.
2b. **"Video apartado: no se publica"**: el guion era flojo o el tema ya estaba publicado. No hagas nada.
3. **3 fallos seguidos**: la fábrica se pausa sola y avisa. Pide ayuda (a Jules en el panel o a Claude) y manda el motivo.
4. **No llega ningún video en un día**: mira la pestaña Actions del repositorio → "Fabrica - produccion automatica" → la última corrida; el paso en rojo dice dónde falló.
5. Ver cuotas de IA: panel → "Cuotas de IA de hoy". Cambiar topes: `config/cuotas.json`.

## Lo que aún no está hecho (honesto)
- **Temas**: desde el 11 dic salen solo de Shorts virales verificados de YouTube (`radar-viral/pool.json`). Instagram y TikTok no se pueden leer sin iniciar sesión, así que hoy no aportan temas.
- **Fuentes de los datos**: se buscan en la web (Mwmbl primero desde el 12 dic; luego DuckDuckGo/Bing y un lector externo). Si una página no se deja leer, el tema se aparta 12 h; a los 3 fallos se descarta. Gemini con búsqueda de Google se usa cuando tiene cuota.
- Revisión con Gemini (relevancia imagen-guion por visión): no conectada; hoy la coherencia se comprueba por reglas.
- **Estilo 3D (13 dic)**: el dueño aprobó el estilo diorama 3D (Blender, gratis en GitHub; código en `motor3d/`). Cada frase tiene su propio escenario y la cámara cambia de toma cada ~2,5 s. La fábrica lo usa cuando `config/fabrica.json` tiene `"motor": "3d"`; para volver al dibujo anterior basta cambiarlo a `"pixel"`. Hoy hay 12 escenarios (selva, campo, ciudad, laboratorio, espacio, océano, cielo, desierto, montaña, casa, tarima de concierto y estudio) y 19 piezas animadas; un tema que necesite otra cosa se arma con las piezas que más se acercan. **El video largo diario también va en 3D** (16:9, ~9 min, una escena por oración, sin fotos: ya no falla por falta de fotos libres); 20 máquinas de GitHub lo dibujan a la vez en ~1,5 h.
- **Cambiar el estilo desde el teléfono**: en el panel, apartado «Horario y producción», botones «Usar 3D» y «Usar dibujo anterior» para los Shorts de Lo Que No Sabías, para el video largo y para Urban Files.
- Fichas y fondos genéricos: ya hay cielo, espacio, mar, cocina, hospital, carretera y sala; cada video usa los fondos de su tema y un protagonista fijo (12 dic). Desde el 12 dic también hay selva de día, mono, ADN, escalera de la evolución y ramas del ancestro; aun así, animales y naturaleza tienen pocas piezas.
- Si un video revisado no se puede subir, la fábrica lo reintenta sola (3 veces en 72 h) y solo avisa si falla las 3.
- **Urban Files sin Wikipedia (13 dic)**: el tema de cada video sale de un video que ya es viral sobre el artista (mínimo 100.000 vistas en las últimas 6 semanas, API oficial de YouTube) y los datos de páginas web y noticias. Wikipedia solo se usa para mirar la foto principal del artista al hacer su ficha de dibujo. La Oficina antigua, que elegía temas con Wikipedia, tiene el horario apagado.
- **Urban Files en 3D (13 dic)**: cada artista sale hecho en 3D con su ficha (piel, pelo, barba, gorra, cadena). Si un artista aún no tiene ficha, se pasa a otro (nunca una cara inventada). Los videos siguen sin publicarse: llegan al teléfono y a la página de descargas.
- **Video largo en 3D**: sin tarima ni estudio de grabación (son 6 veces más lentos de dibujar; el 13 dic dos partes pasaron el límite de GitHub y el largo de ese día se terminó con un rescate).
- Versión en inglés y flujo de nuevas fichas con fotos reales: pendientes.
- **Primer video del motor nuevo publicado**: 12 dic 06:51 UTC, "Un mono macaco con el 93% de tu ADN" (YouTube, Facebook, Instagram y TikTok).
- La copia pública del MP4 para las redes falla con "Bad credentials" (token de GitHub vencido); las redes usan un enlace temporal de 24 h y funcionan igual.
