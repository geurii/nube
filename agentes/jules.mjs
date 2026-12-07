// JULES: responde a la persona dueña del repositorio desde el panel (issues). Dos modos:
//   1) Orden estructurada: una linea  JULES-CMD {json}  -> se valida y se aplica a config/ (horario, pausa, publicar, monetizacion).
//   2) Pregunta libre -> respuesta del LLM con el estado real de la fabrica (nunca inventa cifras).
// Entrada por entorno: ISSUE_TITULO, ISSUE_CUERPO. Salida: jules-respuesta.md (el workflow la publica como comentario).
import fs from 'node:fs';
import {chatAlternativo} from './llm.mjs';

const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const guardar = (r, d) => fs.writeFileSync(r, JSON.stringify(d, null, 2) + '\n');
const titulo = process.env.ISSUE_TITULO ?? '', cuerpo = process.env.ISSUE_CUERPO ?? '';
const entero = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
let respuesta = '', cambio = false;

const orden = (cuerpo.match(/JULES-CMD\s*(\{.*\})/) ?? [])[1];
if (orden) {
  let c; try { c = JSON.parse(orden); } catch { c = null; }
  const cfg = leer('config/fabrica.json', {});
  if (!c) respuesta = 'No entendí la orden (JSON inválido). No cambié nada.';
  else if (c.accion === 'horario') {
    const h = [...new Set(c.horasUTC)].filter((x) => entero(x, 0, 23)).sort((a, b) => a - b);
    if (!h.length || h.length > 8 || !entero(c.maxPorDia, 1, 8)) respuesta = 'Horario no válido (1-8 horas entre 0 y 23 UTC, y de 1 a 8 videos por día). No cambié nada.';
    else { cfg.horasUTC = h; cfg.maxPorDia = Math.min(c.maxPorDia, h.length); guardar('config/fabrica.json', cfg); cambio = true; respuesta = `Listo. La fábrica producirá ${cfg.maxPorDia} video(s) al día a estas horas de República Dominicana: ${h.map((x) => `${String((x + 20) % 24).padStart(2, '0')}:00`).join(', ')}. Se aplica desde la próxima hora en punto.`; }
  } else if (c.accion === 'pausa') { cfg.activo = !!c.activo; guardar('config/fabrica.json', cfg); cambio = true; respuesta = cfg.activo ? 'Fábrica reanudada.' : 'Fábrica en pausa: no producirá hasta que la reanudes.'; }
  else if (c.accion === 'publicar') {
    if (c.activo && c.confirmo !== true) respuesta = 'Para activar la publicación automática necesito la confirmación explícita. No cambié nada.';
    else { cfg.publicarAuto = !!c.activo; guardar('config/fabrica.json', cfg); cambio = true; respuesta = cfg.publicarAuto ? 'Publicación automática ACTIVADA: los videos que pasen la revisión se publicarán solos.' : 'Publicación automática APAGADA: nada se publica sin tu aprobación.'; }
  } else if (c.accion === 'monetizacion') {
    if (!entero(c.suscriptores, 0, 1e9) || !entero(c.horasVistas, 0, 1e9)) respuesta = 'Los números deben ser enteros positivos. No cambié nada.';
    else { const m = leer('config/monetizacion.json', {}); m.actual = {suscriptores: c.suscriptores, horasVistas: c.horasVistas}; m.actualizado = new Date().toISOString(); guardar('config/monetizacion.json', m); cambio = true; respuesta = `Marcador actualizado: ${c.suscriptores} suscriptores y ${c.horasVistas} horas vistas (números que tú diste).`; }
  } else respuesta = 'Esa orden no existe. Puedo: horario, pausa, publicar, monetizacion.';
} else {
  const ctx = {resumen: leer('cola/resumen.json', null), config: leer('config/fabrica.json', {}), monetizacion: leer('config/monetizacion.json', {}), cuotas: leer('estado/cuotas.json', null)};
  const r = await chatAlternativo([
    {role: 'system', content: 'Eres Jules, el asistente de una fábrica automática de videos cortos. Respondes en español, claro y breve, sin tecnicismos, a una persona que no es programadora. Usa SOLO los datos del ESTADO; si algo no está ahí, di que no lo sabes. Nunca inventes cifras ni prometas resultados de dinero o vistas. No puedes cambiar código; los cambios de horario/pausa/publicación se hacen con los botones del panel.'},
    {role: 'user', content: `ESTADO:\n${JSON.stringify(ctx).slice(0, 5000)}\n\nPREGUNTA:\n${titulo}\n${cuerpo.slice(0, 1500)}`},
  ], {maxTokens: 500, temperatura: 0.3}).catch(() => null);
  respuesta = r?.texto?.trim() || 'Ahora mismo no pude consultar a la IA (cuotas del día). Intenta de nuevo en un rato; el estado de los videos está en el panel.';
}
fs.writeFileSync('jules-respuesta.md', respuesta + '\n');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `cambio=${cambio ? 1 : 0}\n`);
console.log(respuesta);
