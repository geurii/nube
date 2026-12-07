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
- **Contenido**: sin nombres reales de personas ni sexualización, marcas, personas privadas, letras de canciones. Hechos solo de fuentes verificables (Wikipedia + verificación contra el texto); si no se puede respaldar, se descarta el tema.
- **Un video que falla se salta**; la cola sigue (`cola/<slug>.json`). Con 3 fallos seguidos la fábrica se pausa y avisa al teléfono.
- **No borrar videos publicados antes de 24 h.**

## Estilo del video (vigente)
- Short vertical 1080x1920, unos 60 s (la voz se ajusta sola a 59,7-61,2 s; guion de 125-148 palabras), pixel art dibujado por código (`src/components/fondos/`), muchos personajes y muchas tomas distintas (4-8 por escena, un cambio cada 1,5-2 s).
- Primera frase: "¿Sabías que …" de máx. 14 palabras con una cifra o año de la fuente. Titular gigante en forma de pregunta los primeros 3 s. Revelación al 62-78 %. Pregunta final de dos opciones.
- Cierre fijo en voz y texto: "Comparte este video con un amigo que haría lo mismo, sígueme" (nunca "Mándaselo").
- Subtítulos blancos, borde negro, palabra actual en amarillo, siempre visibles (banda y 735-800). Nada tapa las caras.
- **Personajes con ficha** (`personajes/*.json`): cejas oscuras SIEMPRE; piel y rasgos coherentes. Fichas de época solo para París 1925; fichas `-gen` para el resto. Fondos de París solo si el guion trata de París/Francia/1925 (la revisión lo comprueba).
- Voz única: `es-MX-JorgeNeural` (tono -6 Hz). Nunca Gemini ni otra voz. Música: solo la del usuario en `public/musica/` (TikTok/IG a -20 dB; YouTube libre de derechos o solo voz).
- Descripción: 2 frases + 5 hashtags específicos del tema (nunca #viral ni #fyp).

## Cómo funciona la fábrica
`fabrica.yml` (cada hora) → `agentes/fabrica.mjs plan` (¿toca hoy según `config/fabrica.json`?) → `agentes/temas-auto.mjs` (tema de Wikipedia + guion verificado) → `agentes/escenografo.mjs` (escenas con IA o respaldo por reglas) → `mexico/dibujado.mjs` + `scripts/lote.mjs` (render) → `fabrica.mjs revisar` (revisión técnica: resolución, audio, duración, pantalla negra, imagen congelada, coherencia de época) → `cola/`.
Cuotas de IA: `agentes/cuotas.mjs` (topes diarios en `config/cuotas.json`, caché). Avisos al teléfono: ntfy (`NTFY_TOPIC`).
Panel (`docs/index.html`, GitHub Pages): marcador de monetización, horario, cuentas, estado de cada video y chat con Jules. Las órdenes del panel viajan como issues (`JULES-CMD`) y las aplica `panel-ordenes.yml`; las preguntas libres las contesta Jules (`jules-movil.yml`).
**Eliminado**: el panel de 8 espectadores (`agentes/panel-guion.mjs` es solo un stub que aprueba). La única revisión que frena un video es la técnica.

## Pendientes conocidos
Ver `docs/GUIA.md` (sección "Lo que aún no está hecho"). Al terminar cada tarea, actualizar `estado/estado.json`.
