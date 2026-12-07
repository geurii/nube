# TRASPASO · Fábrica automática de videos (Urban Files + Lo Que No Sabías)
Fecha: 7 dic 2026 · Escrito por Claude para el próximo chat. Léelo COMPLETO antes de hacer nada.
Responde SIEMPRE en español. El usuario es exigente, está sin dinero y su plan de Claude termina el **13 de diciembre de 2026**.
Después de esa fecha NO habrá Claude: todo lo que no quede funcionando solo, en la nube, se pierde.

---

## 0. Cómo trabajar en este chat (obligatorio)
1. **Cuida los tokens.** Lee solo los archivos que necesitas, con `grep`/`sed -n`. No releas archivos. No hagas planes largos: ejecuta.
2. **Una prueba real de punta a punta vale más que diez cambios.** No declares nada "listo" sin: ejecutarlo en GitHub Actions, revisar fotogramas, revisar el audio y entregar el archivo.
3. **No arregles un error creando diez.** Cambios pequeños, probados uno a uno, con commit después de cada uno que funcione.
4. **Estados explícitos** en todo informe: diseñado → implementado → ejecutado → renderizado → revisado → entregado → publicado.
5. **Nada se publica sin que el usuario lo apruebe una vez** (después, la publicación automática queda autorizada solo con el horario que él configure en su panel).
6. Si algo no se puede, dilo claro, con el bloqueo exacto y la alternativa. Nunca prometas viralidad ni cifras.
7. Usuario: Instagram `urbanfiles._` (Urban Files) y el canal de YouTube "Lo Que No Sabías". Su correo y datos personales son privados: nunca en servicios externos.

## 1. Meta real (sin maquillaje)
- Meta del usuario: monetizar. YouTube exige 1.000 suscriptores + 4.000 h públicas en 12 meses, o 1.000 suscriptores + 10 M vistas válidas de Shorts en 90 días.
- Estado 7 dic (`oficina-salida/lqns/analitica.json`): 52 suscriptores, 9.911 vistas/28 días, 53,7 h en 12 meses, retención media 75,5 %, 43 s de duración media. **Antes del 13 no se llega a monetizar.**
- Por eso el objetivo de estos días es **dejar una máquina 100 % autónoma en la nube** (GitHub Actions + APIs gratuitas) que siga produciendo y publicando sola después del 13, sin Claude y sin la laptop.
- Instagram Urban Files (6 dic): 5.379 vistas/30 días, 94,3 % de no seguidores, 29 seguidores, 230 visitas al perfil. Ganan los **casos legales/criminales con cara grande + número en la portada** (≈10× sobre las tiraeras/beef). La pregunta final de sí/no genera comentarios.

## 2. Decisiones del usuario que NO se discuten (7 dic 2026)
- **Todo funcional y automático en la nube.** La laptop (4 GB RAM) no debe ser necesaria. Los PowerShell que se dejaron en su laptop deben funcionar o reemplazarse por un solo acceso directo que funcione.
- **El repositorio `geurii/nube` es PÚBLICO a propósito** (para que GitHub Actions no frene la producción). Consecuencia: **jamás** poner claves en código, en la página ni en archivos del repo: solo en GitHub Secrets.
- **Se ELIMINAN los 8 espectadores del panel de guion** (`agentes/panel-guion.mjs`, `mexico/evaluar*`, umbrales de retención 55 %/70 %). Razón del usuario: son IA, no público real. Ningún guion vuelve a frenarse por "gusto".
- **Se MANTIENE el revisor técnico** (Gemini, `agentes/panel.mjs` o equivalente): solo frena por video chueco/torcido, subtítulos tapados, imagen negra o rota, audio ausente o ininteligible, imágenes sin relación con lo narrado. Si un video falla, **se salta y la cola sigue**; nunca se detiene toda la producción.
- **El estilo pixel art es el de Urban Files / el que Claude dibuja en `src/components/fondos/lote14.mjs`.** La fábrica debe aprender a generarlo sola (ver §5).
- **Funciones pedidas para el panel:** ajustar hora(s) de subida y cantidad de videos por día; apartado bonito para añadir/quitar cuentas; marcador de YouTube que diga suscriptores y horas (o vistas de Shorts) que faltan para monetizar y que **desaparece al llegar a la meta**; estado de cada video en palabras simples (sin que él tenga que preguntar por qué falló); **chat con Jules** para hablarle y personalizar como habla con Claude.
- **La página actual va con lag y la sección "Manual" se traba y vuelve al estado anterior (no se reinicia ni se queda fija).** Hay que rehacerla ligera y profesional. La oficina 3D puede quedarse como decoración, pero el control real va en la página nueva.
- **El enfoque NO es "una oficina"**: es un **deshuesadero automático de videos virales** bien gestionado. Las llamadas a APIs deben repartirse para que las cuotas no se acaben antes de tiempo.
- El lote grande de videos largos de Lo Que No Sabías nunca salió: no se repite ese enfoque. Primero UN video de punta a punta, luego la cola.

## 3. El miedo principal del usuario: los personajes (léelo dos veces)
Cada persona real debe verse **exactamente como es**: sus rasgos, su forma de cara, su tono de piel, su pelo, su barba, sus tatuajes **en el lugar exacto** y su joyería. Nada de "toyos" ni caras genéricas.
Reglas aprendidas (no repetir errores):
- **Tatuajes de cuello: SOLO si la persona real los tiene y se ven en la foto de esa época.** (Error pasado: se puso tatuajes de cuello a todos; ahora `tatuCuello` es `false` por defecto y solo ANUEL, ARCANGEL y CDOB lo tienen.)
- **Cadenas distintas para cada personaje** (`cadena`: cubana, tenis, medalla, oro/plata). Nunca la misma cadena en todos.
- **Variantes por época o por suceso** = otra ficha del mismo personaje: ANUEL (actual) vs ANUEL21 (dic 2021, gorra azul, barba corta cerrada, cubanas plateadas); ROCHY vs ROCHY_GORRA; Anuel preso con uniforme caqui; después de un accidente, etc. El mismo personaje solo sale dos veces en una toma si la historia lo pide (antes/después).
- **Siempre desde fotos reales** de esa fecha: Wikimedia `commons.wikimedia.org/wiki/Special:FilePath/<archivo>?width=700`, `og:image` de Apple Music, o `og:image` de artículos de prensa (Diario Libre, Listín, El Nuevo Diario funcionan con `curl -A "Mozilla/5.0"`). La API de Commons limita peticiones.
- No sexualizar a nadie. Sin logos/marcas reales (gorra NY → gorra lisa). Sin personas privadas. Sin letras de canciones.
- Casos de delitos sexuales contra menores: NO se tocan.

**Sistema que hay que construir para que esto funcione sin Claude ("ficha de personaje"):**
1. `personajes/<slug>.json` = parámetros de `busto()` (vocabulario fijo, §5) + fuentes de las fotos + fecha/época + notas ("sin tatuaje de cuello", "lentes sin aro dorados").
2. Personaje nuevo → la fábrica busca 2-3 fotos reales, un modelo con visión gratuito (Gemini) rellena la ficha SOLO con el vocabulario permitido, se dibuja una **hoja de comparación** (foto real al lado del pixel) y **se le manda al usuario para aprobar** en el panel/chat antes de usarlo en un video. El usuario corrige en lenguaje normal ("cara más ancha", "quítale la gorra", "piel más oscura") y Jules lo traduce a parámetros. Una ficha aprobada se reutiliza siempre.
3. Mientras la ficha no esté aprobada, el video espera; la cola sigue con otros videos.

## 4. Lo que existe hoy (para no rehacerlo)
### Repositorio y ramas
- `github.com/geurii/nube`. Rama `main` = Oficina/Jules/Lo Que No Sabías (documental). Rama `mexico-prueba` = serie dibujada Urban Files (la que SÍ funciona). No mezclar sus métricas.
- Clon en el contenedor: `/home/user/nube`. Commits: `git pull -q --rebase` (stash si hay cambios) y `git push -q -u origin <rama>`. Pie de commit con Co-Authored-By y Claude-Session (los da el sistema).
### Pipeline Urban Files (rama `mexico-prueba`, funciona)
- Guiones: `mexico/guiones.json` → `temas[]` con `slug, serie, titulo, descripcion (EN+ES+5 hashtags), fuentes[], escenas[5] (español, voz), en[][] (pares [es, en] para subtítulos en inglés; *palabra* = resaltada), ganchoTexto ("URBAN FILES\nNÚMERO")`.
- Planos: `mexico/dibujado.mjs` → `SERIE['<slug>'] = {nombre:'uf<tema>', registro:'REGISTRO_LOTE14', archivo:'PixelLote14', planos:[[5 grupos de 'uf<tema>:<escena>@<cam>']]}`. Cámaras: 0 normal (solo la 0 muestra `textos`), 1 zoom 1.7, 2 1.6, 3 1.25, 4 zoom izquierda, 5 zoom derecha.
- Dibujo: `src/components/fondos/lote14.mjs` (~900 líneas). `TEMAS14.<tema> = {planos:[fn(g,t)...], textos:{i:[{s,y,size,desde,color}]}}`. Lienzo 540×960 (se escala a 1080×1920). Los textos van centrados en x=270, fuente Press Start 2P, solo en cámara 0. **Banda de subtítulos ≈ y 745-790: no poner caras/sujetos ahí.** El registro de Remotion es automático (`PixelLote14.tsx`: `uf` + nombre del tema).
- Render: escribir el slug en `mexico/dibujar.txt` (cambiar el contenido para volver a disparar) → workflow "Mexico - video dibujado" (~8-10 min) → `mexico/dibujados/<slug>/{<slug>.mp4, hoja.jpg, medidas.json}`. Verificar: `ffprobe` ≈ 61 s 1080×1920, `volumedetect` ≈ -19 dB, `blackdetect` = 0, mirar `hoja.jpg` y el primer cuadro (el gancho "URBAN FILES" ocupa la parte de arriba los primeros 3 s: no poner textos ahí).
- Panel viejo: `mexico/evaluar.txt` → "Mexico - evaluar guiones" → `mexico/resultados/<slug>/estado.json`. **A eliminar** (decisión §2). Excepciones viejas en `mexico/excepciones.json`.
- Publicación: workflow "Mexico - publicar cada 6 horas" (revisar qué publica y dónde antes de tocarlo).
- Voz única: **es-MX-JorgeNeural, tono -6 Hz** (Edge). Nunca Gemini TTS ni es-DO-EmilioNeural. Sin música en el MP4.
- Herramientas de prueba locales (scratchpad, se pierden): preview de un tema = cargar `TEMAS14[tema].planos[i](lienzo, t)` y volcar rgba 540×960; `lookPrueba` y `bustoLibre` están exportados para probar caras.
### Piezas de dibujo ya hechas en `lote14.mjs` (el catálogo del pintor automático)
- `busto(g,t,cx,cy,s,{...})` parámetros: `cara{ancho,alto,mandibula,ojo,sep,nariz,ceja,labios}`, `piel` (PIEL_T clara, PIEL_C canela, PIEL_M morena media, PIEL_O oscura, PIEL_N bronceada), `pelo` (fade, corto, lineup, rizoLineup, rapado, rizoCorto, rizado, rizos, locs, locsAtras, trenzas, copete, pompa), `peloColor`, `barba` (nada, sombra, fina, corta, chiva, candado, perfilada, llena, larga, ozuna, preso), `gafas` (false, true, negras, oscuras, espejo, redondas, cuadradas, aro), `gorro` (false, negra, pava, gorra, gorraBandana) + `capColor`, `cadena` (true, cubana, tenis) + `plata`, `medalla`, `aretes`, `aretesPlata`, `tatuajes`, `tatuCuello`, `cuelloTatuado`, `frenteTatuada`, `tatuEntrecejo`, `tatuCara`, `uniforme` (paleta de ropa), `capucha`, `cuelloCamisa`, `traje`, `policia`, `viejo`, `mujer`/`peloMujer`, `labiosGruesos`, `labiosBrillo`, `pestanas`, `brillos`, `cejaFina`, `ojoColor`, `mira` (-1..1), `gesto` (sonrisa, guino, sorpresa), `serio`.
- Looks aprobados: ANUEL, ANUEL21, ARCANGEL, CDOB, OZUNA, FRET, FARRUKO, ALMIGHTY, ROCHY, ROCHY_GORRA, KAROL, ROJA, MIRE, ELLA y otros (buscar `^const [A-Z_]* = {` en lote14.mjs).
- Escenarios/props: paredFicha (ficha policial), celda, escenario (luces), barrioNoche (barrio dominicano), consulado, tele (TV con noticiero), celular/telefono/celViejo, pasaporte, banderaUSA, banderaIsla, documento, selloRojo, cinta (cinta policial), patrulla + sirenaCD, avion, motoHD + motorista, carro, lluviaBilletes/billete, contador ($ animado), encuesta (barras SÍ/NO), rotulo (dígitos pixel), corazon, emoji, microfono, lapida, vela, lluvia2, rayos, glitch, sacudida, flash, latido, retrato (busto dentro de un marco).
- Portadas: `export const portadas` (ozuna, anuelPerfil) + HTML con Press Start 2P (cargar el woff2 latin-básico `...K3nVivM.woff2` de `@remotion/google-fonts` y esperar `document.fonts.ready`) → PNG 1080×1920 con cara grande + número.

## 5. El trabajo a hacer, en orden (no saltarse pasos)
**A. Pintor automático (lo más importante: sin esto, después del 13 no hay videos).**
- Escenas declarativas en JSON: `{fondo:'barrioNoche'|..., sujetos:[{ficha:'rochy', x,y,s, mira, gesto}], props:[{tipo:'pasaporte', x,y,w,h}...], textos:[...], camaras:[...]}`. Un intérprete en `lote14`/nuevo módulo dibuja ese JSON con las piezas del catálogo.
- Un LLM gratuito convierte cada frase del guion en una escena JSON usando SOLO el catálogo (lista cerrada; el validador rechaza piezas que no existen y corrige posiciones: nada en la banda de subtítulos, sujetos grandes y centrados, un cambio de imagen cada 1,5-2 s).
- Antes del render: fotogramas de prueba y revisor técnico. Si una escena falla, se sustituye por otra del catálogo que muestre lo mismo; **nunca** se rechaza el video entero por una escena.
- Prueba de aceptación: el video de Lo Que No Sabías de §7 generado SIN que Claude escriba sus escenas a mano.

**B. Motor sin paradas.** Cola de temas → investigación con fuentes → guion → (sin panel de gusto) → voz → escenas → render → revisor técnico → portada → descripción → publicación según horario. Si un paso falla: reintento acotado y se pasa al siguiente video; el fallo queda explicado en una línea para el panel.

**C. Cuotas.** `agentes/llm.mjs` ya tiene varios proveedores (Cerebras, Groq, Gemini, OpenRouter, Mistral, SambaNova, NVIDIA NIM, Cohere...). Añadir presupuesto diario por proveedor, contador persistente, orden de respaldo, caché de respuestas y tamaño mínimo de prompt. Probar cada proveedor una vez con una llamada real pequeña; no asumir que una clave funciona porque aparece en un YAML. Desde el 3-7 dic los ciclos de la Oficina se detenían por "cuotas de IA agotadas".

**D. Panel nuevo (ligero, GitHub Pages, lee JSON del repo).** Marcador de monetización (se oculta al llegar), horario + videos/día, cuentas, estado por video, chat con Jules (vía workflow `jules.yml`/`oficina-salida/chat-pendiente/` o un worker gratuito que guarde las claves; NUNCA claves en el navegador ni en el repo público). Debe abrir rápido en el teléfono del usuario.

**E. Laptop.** Solo si hace falta: conectar con `list_computer_folders` + `request_computer_folder` (Remote Control en la app de escritorio de Claude) para arreglar/reemplazar los PowerShell. Si no hay computadora conectada, dejarlo documentado y no bloquear lo demás.

**F. Consolidar reglas.** `CLAUDE.md` tiene reglas viejas que se contradicen (personaje con lupa vs faceless; umbral 70 % vs 55 %; "sin nombres reales" en Lo Que No Sabías vs Urban Files que sí usa nombres). Dejar UNA especificación vigente por canal, con las decisiones de este documento.

## 6. Reglas de contenido vigentes
**Urban Files (Instagram):** voz en español (Jorge), subtítulos en INGLÉS, ~61 s, sin música en el MP4, gancho "URBAN FILES + número", casos reales del género urbano verificados con prensa primaria (lo no confirmado se dice "no confirmado"), pregunta final binaria, CTA de voz fijo "Comparte este video con un amigo que haría lo mismo, sígueme", descripción EN+ES + 5 hashtags específicos (#UrbanFiles siempre). Preferir RD y temas legales/criminales con cara + número. Las tiraeras rinden poco.
**Lo Que No Sabías (YouTube):** español, faceless (sin presentador ni mascota; las escenas pueden mostrar figuras), pixel art detallado con sombreado y movimiento continuo, primera frase ≤14 palabras con "¿Sabías que…?" + cifra concreta, titular gigante en pregunta los primeros 3 s (última línea en roja), un cambio de imagen cada 1,5-2 s, revelación al 65-75 %, veredicto "¿Estafador o genio?" en los últimos 10-15 s, subtítulos blancos con borde negro y palabra actual en amarillo, 5 hashtags específicos (nunca #viral ni #fyp), sin nombres reales de personas en video ni en código (regla del canal: se dice "un estafador", "un conde falso").
**Ambos:** verificar con fuentes primarias; no inventar cifras, fechas ni citas; no sexualizar; no marcas falsas; no personas privadas; no letras de canciones.

## 7. Primer trabajo del nuevo chat: video de Lo Que No Sabías (prueba de punta a punta del pintor automático)
**Tema:** el hombre que vendió la Torre Eiffel (París, 1925), **dos veces**.
Hechos a verificar antes de escribir (fuentes: sitio oficial toureiffel.paris "Who sold the Eiffel Tower?", Smithsonian "The Smoothest Con Man That Ever Lived", Mental Floss): en 1925 un estafador que se hacía pasar por funcionario del gobierno francés reunió en un hotel de lujo a comerciantes de chatarra y les dijo que la torre se iba a desmontar por su costo de mantenimiento; escogió a un recién llegado a París, cobró el pago (y un soborno), le dio un contrato sin valor y huyó a Austria; la víctima no denunció por vergüenza; el estafador volvió e intentó venderla otra vez. (Las cifras de dinero varían según la fuente: usar solo las que confirme la fuente oficial o decir "una fortuna"; las 7.300 toneladas de hierro sí salen en el sitio oficial.)
Estructura: gancho "¿Sabías que un hombre vendió la Torre Eiffel… y la víctima nunca lo denunció?" → la reunión secreta en el hotel → la víctima elegida → el pago y la huida → la revelación: volvió para venderla otra vez → "¿Estafador o genio?".
Escenas nuevas que necesita el catálogo: París 1925 (torre Eiffel pixel detallada, calles, farolas), hotel de lujo, mesa de reunión con hombres de traje y sombrero (época 1920), documentos/contrato con sello, maletín de dinero, tren nocturno hacia Austria, periódico de época.

## 8. Pendientes sueltos del usuario
- `entregas/rochy-visa.mp4` entregado (63 % aprobado por escrito por el usuario). Descripción en `mexico/guiones.json` (slug `rochy-visa`). Falta que él lo suba.
- Ozuna (`ozuna-kevin-fret`): entregado + portada `entregas/portada-ozuna.png`; el usuario lo iba a subir el 6 dic a las 7:30 pm.
- Farruko/Almighty (`farruko-almighty-100k`, tema `farruko2017`): dibujado, NO renderizado (sin entrada en SERIE). Personajes FARRUKO y ALMIGHTY reutilizables.
- Foto de perfil: el usuario usa una imagen hecha por él en Flow (Anuel preso en pixel). Biografía ya cambiada.
- El usuario cree en un patrón "cada 3 publicaciones una despega": medirlo con datos (vistas a 24 h por publicación).
- Pedirle cada 24 h: vistas, tiempo promedio y % que lo salta de los últimos reels.

## 9. Definición de "terminado" para el 13 de diciembre
1. Un video de Lo Que No Sabías y uno de Urban Files generados de punta a punta **sin que Claude escriba escenas**, revisados y entregados.
2. La cola produce y publica sola según el horario del panel durante al menos 24 h seguidas sin intervención.
3. El panel abre rápido en el teléfono, muestra el marcador de monetización, el horario, las cuentas, el estado de cada video y el chat con Jules.
4. Un documento final de 1 página en el repo: "qué hace la máquina, cómo se cambia el horario, qué hacer si algo falla" en palabras simples.
