// ORDENES DEL PANEL: el panel abre un issue con una linea  JULES-CMD {json}  -> se valida y se aplica a config/ (horario, pausa, publicar, monetizacion).
// Las preguntas libres las contesta Jules (agentes/jules.mjs, workflow jules-movil.yml); este archivo solo ejecuta ordenes exactas.
// Entrada por entorno: ISSUE_TITULO, ISSUE_CUERPO. Salida: jules-respuesta.md (el workflow la publica como comentario).
import fs from 'node:fs';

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
  } else if (c.accion === 'estilo') {
    // ESTILO de los videos por canal: "3d" (diorama 3D aprobado el 13 dic 2026, motor3d/) o "pixel" (el dibujo anterior)
    // canal "largo" = el video largo diario de Lo Que No Sabías (config/fabrica.json -> largo.motor)
    if (!['3d', 'pixel'].includes(c.motor) || !['lqns', 'urban', 'largo'].includes(c.canal)) respuesta = 'Estilo no válido (canal lqns, largo o urban; estilo 3d o pixel). No cambié nada.';
    else {
      const ruta = c.canal === 'urban' ? 'config/urbanfiles.json' : 'config/fabrica.json';
      const k = c.canal === 'urban' ? leer(ruta, {}) : cfg;
      if (c.canal === 'largo') k.largo = {...(k.largo ?? {}), motor: c.motor}; else k.motor = c.motor;
      guardar(ruta, k); cambio = true;
      const nombre = {lqns: 'Lo Que No Sabías (Shorts)', largo: 'El video largo de Lo Que No Sabías', urban: 'Urban Files'}[c.canal];
      respuesta = `Listo: ${nombre} usará ${c.motor === '3d' ? 'el estilo 3D (diorama animado)' : 'el dibujo anterior'} desde el próximo video.`;
    }
  } else if (c.accion === 'monetizacion') {
    if (!entero(c.suscriptores, 0, 1e9) || !entero(c.horasVistas, 0, 1e9)) respuesta = 'Los números deben ser enteros positivos. No cambié nada.';
    else { const m = leer('config/monetizacion.json', {}); m.actual = {suscriptores: c.suscriptores, horasVistas: c.horasVistas}; m.actualizado = new Date().toISOString(); guardar('config/monetizacion.json', m); cambio = true; respuesta = `Marcador actualizado: ${c.suscriptores} suscriptores y ${c.horasVistas} horas vistas (números que tú diste).`; }
  } else if (c.accion === 'cuenta' || c.accion === 'cuenta-nueva' || c.accion === 'cuenta-quitar') {
    // Cada cuenta tiene su apartado en el panel: idioma, nicho, formatos (Shorts / largo) y encendido. Se guarda en config/cuentas.json.
    const k = leer('config/cuentas.json', {cuentas: []}); k.cuentas ??= [];
    const posibles = k.idiomasPosibles ?? ['es', 'en'], redes = ['youtube', 'instagram', 'facebook', 'tiktok'];
    const limpio = (s, n) => String(s ?? '').replace(/\s+/g, ' ').replace(/[<>]/g, '').trim().slice(0, n);
    const slug = (s) => limpio(s, 40).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (c.accion === 'cuenta-nueva') {
      const nombre = limpio(c.nombre, 60), id = slug(nombre);
      if (!nombre || !id) respuesta = 'Escribe un nombre para la cuenta. No cambié nada.';
      else if (!redes.includes(c.red)) respuesta = 'Red no válida (youtube, instagram, facebook o tiktok). No cambié nada.';
      else if (!posibles.includes(c.idioma)) respuesta = `Idioma no válido. Opciones: ${posibles.join(', ')}. No cambié nada.`;
      else if (k.cuentas.some((q) => q.id === id)) respuesta = 'Ya existe una cuenta con ese nombre. No cambié nada.';
      else if (k.cuentas.length >= 20) respuesta = 'Máximo 20 cuentas. No cambié nada.';
      else {
        k.cuentas.push({id, nombre, red: c.red, canal: id, idioma: c.idioma, activa: false, nicho: limpio(c.nicho, 200), formatos: {shorts: true, largo: true}, estado: 'pendiente: falta conectar la cuenta'});
        guardar('config/cuentas.json', k); cambio = true;
        respuesta = `Cuenta "${nombre}" añadida (${c.red}, ${c.idioma}). Está APAGADA hasta que la conectes (mira "Cómo conectar" en su apartado) y la actives.`;
      }
    } else {
      const x = k.cuentas.find((q) => q.id === c.id);
      if (!x) respuesta = 'No encuentro esa cuenta. No cambié nada.';
      else if (c.accion === 'cuenta-quitar') {
        if (x.estado === 'conectada') respuesta = 'Esa cuenta está conectada y publicando: apágala en vez de quitarla. No cambié nada.';
        else { k.cuentas = k.cuentas.filter((q) => q.id !== x.id); guardar('config/cuentas.json', k); cambio = true; respuesta = `Cuenta "${x.nombre}" quitada de la lista.`; }
      } else if (c.idioma !== undefined && !posibles.includes(c.idioma)) respuesta = `Idioma no válido. Opciones: ${posibles.join(', ')}. No cambié nada.`;
      else {
        if (c.idioma !== undefined) x.idioma = c.idioma;
        if (c.activa !== undefined) x.activa = !!c.activa;
        if (c.nicho !== undefined) x.nicho = limpio(c.nicho, 200);
        if (c.formatos && typeof c.formatos === 'object') x.formatos = {shorts: c.formatos.shorts !== false, largo: c.formatos.largo !== false};
        guardar('config/cuentas.json', k); cambio = true;
        respuesta = `Cuenta "${x.nombre}": idioma ${x.idioma}, ${x.activa ? 'activa' : 'apagada'}, nicho ${x.nicho ? '"' + x.nicho + '"' : 'por defecto'}, Shorts ${x.formatos?.shorts === false ? 'no' : 'sí'}, largo ${x.formatos?.largo === false ? 'no' : 'sí'}. Se aplica desde el próximo video.`;
      }
    }
  } else respuesta = 'Esa orden no existe. Puedo: horario, pausa, publicar, monetizacion, cuenta, cuenta-nueva, cuenta-quitar.';
} else respuesta = 'Esto no es una orden del panel; Jules lo contestará en su propio hilo.';
fs.writeFileSync('jules-respuesta.md', respuesta + '\n');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `cambio=${cambio ? 1 : 0}\n`);
console.log(respuesta);
