# TRASPASO PARA LA SESIÓN EN LA PC (continuación de la sesión de nube del 7 dic 2026)

Pega esto como primer mensaje en la sesión nueva (la que corre en la PC, carpeta "videos ia"). Responde SIEMPRE en español, claro y sin tecnicismos. El usuario no es programador y quiere que las cosas queden hechas, no explicaciones largas.

## Quién y para qué
- Usuario con dos canales: **Lo Que No Sabías** (YouTube, historias con giro) y **Urban Files** (Instagram `urbanfiles._`). Meta: monetizar. Su plan de Claude termina el **13 dic 2026** y no podrá renovarlo: todo debe seguir funcionando solo, sin Claude ni la laptop.
- Repositorio público: github.com/geurii/nube. Ramas: `main` (workflows que deben ser visibles para los cron) y `mexico-prueba` (código y datos de la fábrica). **Jamás claves en el repo**: solo GitHub Secrets. Datos personales del usuario, privados.

## Reglas que no se negocian
- Nada se publica sin permiso del usuario, salvo `publicarAuto=true` en `config/fabrica.json` (hoy apagado).
- Informar el estado real (diseñado → implementado → ejecutado → renderizado → revisado → entregado → publicado). Nunca decir "listo" sin verificar. No inventar cifras (suscriptores, vistas, dinero).
- Sin nombres reales de personas, sin sexualización, marcas, personas privadas ni letras de canciones. Hechos solo de fuentes verificables.
- Antes de borrar o sobrescribir algo, mirar qué es. (En esta sesión se sobrescribió por error `agentes/jules.mjs` y hubo que restaurarlo desde git: no repetir. Comprobar con `ls` antes de crear archivos.)
- Reglas completas del proyecto: `CLAUDE.md` (vigentes) y `docs/archivo/` (antiguas, no aplican). Guía de una página: `docs/GUIA.md`.

## Lo que existe y funciona (verificado en la nube)
- **Fábrica automática** (`.github/workflows/fabrica.yml`, en main): cada hora (:07 y :37) mira `config/fabrica.json` (horasUTC [14] = 10:00 hora RD, 1 video/día). Elige tema de Wikipedia, escribe guion verificado contra el texto (`agentes/temas-auto.mjs`), crea escenas (`agentes/escenografo.mjs`), dibuja y renderiza (`mexico/dibujado.mjs`, `scripts/lote.mjs`), revisa (`agentes/fabrica.mjs revisar`: resolución, audio, duración, pantalla negra, imagen congelada, coherencia de época) y deja el estado en `cola/*.json`. Un video que falla se salta; 3 fallos seguidos pausan la fábrica y avisan al celular (ntfy). Se dispara a mano cambiando `mexico/fabrica.txt` en `mexico-prueba`.
- Dos videos de prueba hechos 100 % por la fábrica y revisados: fósil (descartado, usaba imagen de París) y **"El misterio de la mina perdida"** (OK, 61,3 s, 9 personajes, 16 fondos, sin elementos de época equivocada). No se publicó ninguno.
- **Coherencia de época**: fichas `-1925` solo para guiones de París/Francia/1925; fichas `*-gen` + 8 fondos genéricos (museo, laboratorio, excavación, biblioteca, tribunal, oficinaModerna, ciudadDia, puerto) para el resto (`src/components/fondos/generico14.mjs`, `escenas14.mjs`).
- **Cuotas de IA** (`agentes/cuotas.mjs`, topes en `config/cuotas.json`, caché en `estado/`). Proveedores gratuitos en `agentes/llm.mjs`.
- **Cifras reales del canal**: `.github/workflows/metricas.yml` (cada 6 h) → `estado/metricas.json`. Dato del 7 dic: 52 suscriptores, 53,7 h vistas (12 meses), 9.911 vistas (28 días).
- **Panel** (`docs/index.html`): cifras, marcador de monetización (desaparece al cumplir meta), horario, cuentas, estado de videos, chat con Jules. Las órdenes (horario/pausa/publicar) viajan como issues `JULES-CMD` y las aplica `panel-ordenes.yml` (`agentes/panel-jules.mjs`). Las preguntas libres las contesta Jules original (`agentes/jules.mjs` + `jules-movil.yml`).
- Panel de 8 espectadores eliminado (`agentes/panel-guion.mjs` es un stub que aprueba).

## Pendiente (en orden)
1. **GitHub Pages**: el panel da 404 en geurii.github.io/nube hasta que el usuario guarde en https://github.com/geurii/nube/settings/pages → Source "Deploy from a branch" → rama `main`, carpeta `/docs` → Save. GitHub no permite hacerlo por automatización.
2. **Verificar el cron**: desde que se subió a main (11:56 UTC) no había corrido ninguna ejecución programada de la fábrica (GitHub retrasa los cron). Comprobar en Actions que dispara a las 14:07/14:37 UTC y que produce solo.
3. **Depurar la PC** (tarea de esta sesión): revisar espacio, programas de inicio y temporales; en la carpeta del proyecto buscar videos viejos en `out\` y `node_modules` que ya no se usen (la fábrica corre en la nube). **Dar la lista y esperar el "sí" del usuario antes de borrar nada.**
4. Calidad: añadir revisión de relevancia imagen-frase (hoy algunas tomas no encajan con lo que se dice) y ampliar catálogo de fondos/objetos.
5. Conectar `publicarAuto` con `mexico-publicar.yml` (apagado; requiere confirmación explícita del usuario).
6. Versión en inglés de Lo Que No Sabías (el usuario creará la cuenta), flujo de fichas con fotos reales (Gemini rellena ficha, hoja comparativa, aprobación), camino automático de Urban Files, prueba de 24 h sin supervisión.
7. Actualizar `estado/estado.json` al terminar cada tarea.

## Límites conocidos del entorno de nube (para no perder tiempo)
- La sesión de nube no puede activar Pages ni ver la PC; `git push` funciona; la API pública de GitHub permite leer ejecuciones y logs sin token.
- Los workflows con `cron`, `issues` o `issue_comment` solo corren si el archivo está en `main`.
- Remotion no se puede ejecutar fuera de Actions en la nube (sin node_modules); en la PC sí puede probarse con `npm install`.
