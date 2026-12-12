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
- **Temas**: desde el 11 dic salen solo de Shorts virales verificados de YouTube (`radar-viral/pool.json`). Instagram y TikTok no se pueden leer sin iniciar sesión, así que hoy no aportan temas.
- **Fuentes de los datos**: se buscan en la web (Mwmbl primero desde el 12 dic; luego DuckDuckGo/Bing y un lector externo). Si una página no se deja leer, el tema se aparta 12 h; a los 3 fallos se descarta. Gemini con búsqueda de Google se usa cuando tiene cuota.
- Revisión con Gemini (relevancia imagen-guion por visión): no conectada; hoy la coherencia se comprueba por reglas.
- Fichas y fondos genéricos: ya hay cielo, espacio, mar, cocina, hospital, carretera y sala; cada video usa los fondos de su tema y un protagonista fijo (12 dic). Animales y naturaleza aún tienen pocas piezas.
- Si un video revisado no se puede subir, la fábrica lo reintenta sola (3 veces en 72 h) y solo avisa si falla las 3.
- Urban Files y la Oficina antigua todavía consultan Wikipedia para datos de artistas y documentales (no se tocaron).
- Versión en inglés y flujo de nuevas fichas con fotos reales: pendientes.
