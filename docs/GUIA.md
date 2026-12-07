# Guía de una página · la fábrica de videos

## Qué hace la máquina
Cada hora, GitHub mira `config/fabrica.json`. Si es una hora de producción: elige un tema real de Wikipedia, escribe un guion de 5 escenas usando **solo** lo que dice la fuente, lo verifica contra el texto, dibuja el video en pixel art, lo narra, lo renderiza (~10 min) y lo revisa (imagen, sonido, duración, coherencia). Si pasa, queda "listo esperando tu aprobación" y te llega un aviso al celular. **No publica nada solo** mientras `publicarAuto` esté apagado.

## Cómo se cambia el horario
Panel (https://geurii.github.io/nube/) → "Horario y videos por día": escribe las horas de República Dominicana (ej. `10, 18`) y los videos por día → "Aplicar" → en GitHub pulsa **Submit new issue**. En menos de un minuto Jules confirma. (Alternativa: editar `config/fabrica.json`; horas en UTC = hora RD + 4.)
Pausar / reanudar: botones del mismo panel. Publicación automática: botones Apagar/Activar.

## Qué hacer si algo falla
1. **Te llega "Un video falló y se saltó"**: no hagas nada; la fábrica sigue con el siguiente. El motivo está en el panel (sección Videos).
2. **"No se pudo escribir un guion verificado"**: se acabaron las cuotas gratis del día o Wikipedia no respondió. Se reintenta solo a la próxima hora.
3. **3 fallos seguidos**: la fábrica se pausa sola y avisa. Pide ayuda (a Jules en el panel o a Claude) y manda el motivo.
4. **No llega ningún video en un día**: mira la pestaña Actions del repositorio → "Fabrica - produccion automatica" → la última corrida; el paso en rojo dice dónde falló.
5. Ver cuotas de IA: panel → "Cuotas de IA de hoy". Cambiar topes: `config/cuotas.json`.

## Lo que aún no está hecho (honesto)
- Para que la hora automática y las órdenes del panel funcionen, los archivos `fabrica.yml`, `panel-ordenes.yml` y `docs/` deben estar en la rama **main** y GitHub Pages activado (Settings → Pages → main /docs). Hasta entonces la fábrica se dispara cambiando `mexico/fabrica.txt` en la rama `mexico-prueba`.
- Publicación automática conectada a `mexico-publicar.yml`: falta enlazarla (apagada).
- Revisión con Gemini (relevancia imagen-guion por visión): no conectada; hoy la coherencia se comprueba por reglas.
- Versión en inglés y flujo de nuevas fichas con fotos reales: pendientes.
- Fichas y fondos genéricos son un primer catálogo; cada tema nuevo puede pedir piezas que no existen todavía.
