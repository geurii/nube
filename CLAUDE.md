# Lo Que No Sabías / Urban Files · reglas vigentes (consolidado el 7 dic 2026)

Responde SIEMPRE en español, claro y sin tecnicismos. Lee `estado/estado.json` y `config/fabrica.json` antes de actuar.
Las reglas antiguas y contradictorias están archivadas en `docs/archivo/CLAUDE-hasta-2026-12-07.md` (no se aplican). Si algo choca, manda este archivo.

## Qué es esto
Una fábrica 100 % en la nube (GitHub Actions + IA gratuita) que escribe, dibuja, narra, renderiza y revisa videos verticales sin la laptop ni Claude.
Un solo diseño para los dos canales: **Lo Que No Sabías** (YouTube, historias con giro; ver `.github/workflows/fabrica.yml`) y **Urban Files** (Instagram `urbanfiles._`, mismo motor, otro estilo de temas).
Meta del usuario: monetizar. Nunca prometer resultados ni inventar cifras (suscriptores, vistas, dinero): las cifras del canal (suscriptores, horas) se leen solas de YouTube cada 6 h (`metricas.yml` → `estado/metricas.json`).

## Reglas que no se negocian
- **Claves**: JAMÁS en el repositorio (es público). Solo en GitHub Secrets.
- **Permisos**: nada se publica sin el visto bueno del usuario, salvo que él active `publicarAuto` en el panel. Datos personales del usuario, privados.
- **Honestidad**: informar el estado real (diseñado → implementado → ejecutado → renderizado → revisado → entregado → publicado). Nunca decir "listo" de lo que no se verificó.
- **Temas (orden del dueño, 11 dic 2026)**: el tema de cada video sale SOLO de un Short viral verificado (`agentes/radar-viral.mjs`: API oficial de YouTube, mínimo 500.000 vistas; se guardan enlace, canal, vistas y fecha de consulta). **Wikipedia NO elige temas ni es fuente** de los videos de LQNS. Sin respaldo viral no se produce. **Urban Files (orden del dueño, 13 dic)**: el tema sale de un video viral reciente del artista (mínimo 100.000 vistas en las últimas 6 semanas, API de YouTube; `config/urbanfiles.json` → `viral`) y los datos de páginas web y noticias, nunca de Wikipedia (solo se mira su foto principal para hacer la ficha del artista). La Oficina antigua (`oficina.yml`), que usaba Wikipedia, tiene el horario apagado.
- **Contenido**: sin nombres reales de personas ni sexualización, marcas, personas privadas, letras de canciones. Los hechos se comprueban en la web (mínimo 2 sitios, `agentes/fuentes-hechos.mjs`) y el guion se verifica contra ese texto; si el hecho viral resulta falso, se descarta.
- **Un video que falla se salta**; la cola sigue (`cola/<slug>.json`). Con 3 fallos seguidos la fábrica se pausa y avisa al teléfono.
- **No borrar videos publicados antes de 24 h.**

## Estilo del video (vigente)
- Short vertical 1080x1920, **30-45 s** (guion de 85-108 palabras; la revisión acepta 25-52 s). **Estilo aprobado por el usuario el 13 dic 2026: diorama 3D** (motor `motor3d/`, Blender gratis en GitHub): escenario 3D distinto por cada frase (12 mundos en `motor3d/kit.py`; dos frases seguidas nunca repiten escenario), piezas animadas (personas, animales, objetos), cámara siempre en movimiento y una toma nueva cada ~2,5 s. Nunca quedarse en la misma escena. Se activa con `"motor": "3d"` en `config/fabrica.json` (sin esa clave, la fábrica usa el pixel art de `src/components/fondos/`).
- **Video largo diario** (16:9, ~9 min, 5 secretos): desde el 13 dic 2026 también en el **estilo 3D** (orden del dueño): una escena por oración, cámara nueva cada ~2,5 s, subtítulos abajo, título arriba solo al inicio; no usa fotos. Se activa con `"largo": {"motor": "3d"}` en `config/fabrica.json`.
- Primera frase: "¿Sabías que …" de máx. 14 palabras: pregunta imposible con un NÚMERO (cantidad, precio, tiempo, tamaño). Prohibido abrir con un año o fecha. Titular en pantalla que no repite la voz palabra por palabra. Una sola idea, escalada, revelación al 62-78 %. Pregunta final de dos opciones que conecte con el inicio ("¿Estafador o genio?" solo si alguien engañó o se arriesgó).
- Título: una escena que se puede dibujar (persona u objeto + acción imposible + número o lugar). Prohibido: misterio, secreto, enigma, "cambió la historia", "Parte X", "mito o realidad", inglés. Nada de series.
- Cierre fijo en voz y texto: "Comparte este video con un amigo que haría lo mismo, sígueme" (nunca "Mándaselo").
- Subtítulos arriba (~23 % del alto) y el titular del gancho encima de ellos, arriba del todo (nunca se corta: si no cabe en 2 líneas la letra se achica); los primeros planos de una persona encuadran la cara entera. Bloques de hasta 4 palabras, la palabra actual en un recuadro azul; píldora con la cifra cuando la voz la dice; rótulos con línea hacia el objeto; pie "Ilustración simplificada". Nada tapa las caras. (En el motor pixel: subtítulos blancos con borde negro y palabra actual en amarillo.)
- **Personajes con ficha** (`personajes/*.json`): cejas oscuras SIEMPRE; piel y rasgos coherentes. Fichas de época solo para París 1925; fichas `-gen` para el resto. Fondos de París solo si el guion trata de París/Francia/1925 (la revisión lo comprueba).
- Voz única: `es-MX-JorgeNeural` (tono -6 Hz). Nunca Gemini ni otra voz. Música: solo la del usuario en `public/musica/` (TikTok/IG a -20 dB; YouTube libre de derechos o solo voz).
- Descripción: la pregunta del gancho + 1 frase + el llamado fijo + 5 hashtags específicos del tema (nunca #viral, #fyp, #shorts). **Nunca enlaces.**

## Cómo funciona la fábrica
`fabrica.yml` (cada hora) → `agentes/fabrica.mjs plan` (¿toca hoy según `config/fabrica.json`?) → `agentes/temas-auto.mjs` (tema del radar viral `radar-viral/pool.json` + fuentes web + guion verificado) → `agentes/escenografo.mjs` (escenas con IA o respaldo por reglas) → `mexico/dibujado.mjs` + `scripts/lote.mjs` (render) → `fabrica.mjs revisar` (revisión técnica: resolución, audio, duración, pantalla negra, imagen congelada, coherencia de época) → `cola/`.
Motor 3D en la fábrica: `voz3d` → `render3d` (12 partes a la vez) → `final3d` en `fabrica.yml`; `motor3d/motor-elegido.mjs` usa el dibujo anterior en un turno si el 3D falló 2 veces seguidas. Largo en 3D: `largo.yml` → voz y plan 3D en el trabajo `largo` (`motor3d/largo.mjs`, `voz.mjs` con `VOZ_LARGO=1`) → `render3d` (20 partes; cada una monta su trozo con `componer.py` y `SEGMENTO=1`) → `final3d` (`motor3d/unir.py` + revisión del largo) → `publicar`; si un intento 3D del largo falla, el siguiente intento del día usa el camino anterior. Urban Files en 3D desde el 13 dic (`config/urbanfiles.json` → `"motor": "3d"`): el artista sale con su ficha (piel, pelo, barba, gorra, cadena); sin ficha se pasa a otro artista; voz a +50 % (~35 s), como antes; si un video 3D falla, el siguiente usa el dibujo anterior (`estado/urban-3d.json`). En el largo no se usan la tarima ni el estudio (6 veces más lentos de dibujar) y cada parte tiene 340 min de margen. El estilo de cada canal se cambia desde el panel (orden `estilo`).
Cuotas de IA: `agentes/cuotas.mjs` (topes diarios en `config/cuotas.json`, caché). Avisos al teléfono: ntfy (`NTFY_TOPIC`).
Panel (`docs/index.html`, GitHub Pages): marcador de monetización, horario, cuentas, estado de cada video y chat con Jules. Las órdenes del panel viajan como issues (`JULES-CMD`) y las aplica `panel-ordenes.yml`; las preguntas libres las contesta Jules (`jules-movil.yml`).
**Eliminado**: el panel de 8 espectadores (`agentes/panel-guion.mjs` es solo un stub que aprueba). La única revisión que frena un video es la técnica.

Radar viral: `radar-viral.yml` (diario, y la fábrica lo refresca si tiene más de 20 h) → `radar-viral/pool.json`. Consultas y mínimo de vistas en `config/radar-viral.json`. Gasta ~600 unidades de cuota de YouTube al día (la subida de videos usa la misma cuota).

## Pendientes conocidos
Ver `docs/GUIA.md` (sección "Lo que aún no está hecho"). Al terminar cada tarea, actualizar `estado/estado.json`.
