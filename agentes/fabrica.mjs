// MOTOR SIN PARADAS. Subcomandos (los llama .github/workflows/fabrica.yml):
//   plan            decide si toca producir (hora en config/fabrica.json), siembra temas y escribe temas=[slug] en GITHUB_OUTPUT
//   revisar <slug>  revisión técnica del MP4 (ffprobe/ffmpeg). Marca la cola: revisado | fallido
//   marcar <slug> <estado> [motivo]
//   cierre          resumen en cola/resumen.json + aviso al teléfono
// Regla: un video que falla se SALTA; la cola sigue. Nada se publica salvo publicarAuto=true Y revisión aprobada.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {sembrar, yaPublicado} from './temas-auto.mjs';
import {avisarTelefono} from './aviso.mjs';
import {formatoActivo} from './cuentas.mjs';

const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const cfg = () => ({activo: true, horasUTC: [14], maxPorDia: 1, maxFallosSeguidos: 3, publicarAuto: false, ...leer('config/fabrica.json', {})});
const ahora = () => new Date().toISOString();
const salida = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); console.log(`${k}=${v}`); };
const cola = () => (fs.existsSync('cola') ? fs.readdirSync('cola').filter((f) => f.endsWith('.json') && f !== 'resumen.json' && f !== 'indice.json').map((f) => leer(`cola/${f}`, null)).filter(Boolean) : []);
const guardar = (c) => { fs.mkdirSync('cola', {recursive: true}); fs.writeFileSync(`cola/${c.slug}.json`, JSON.stringify({...c, actualizado: ahora()}, null, 2)); };
export const marcar = (slug, estado, motivo = '') => { const c = leer(`cola/${slug}.json`, {slug}); c.estado = estado; c.motivo = motivo; if (estado === 'dibujando') c.intentos = (c.intentos ?? 0) + 1; guardar(c); };

/** Revisión técnica del MP4. Devuelve {ok, fallos[], datos}. Los problemas de GUSTO no rechazan; solo imagen/sonido rotos. */
/** Coherencia imagen-guion: si el guion NO es de Paris 1925, ninguna toma puede usar fondos, objetos ni personajes de Paris/1925. */
export const revisarCoherencia = (rutaEscenas) => {
  const spec = leer(rutaEscenas, null); if (!spec) return [];
  const PARIS = ['parisNoche', 'hotelLujo', 'estacionTren', 'cafeParis', 'oficinaMinisterio', 'torreEiffel', 'trenNoche', 'sobreCarta', 'mesaReunion'];
  // control de calidad visual (agentes/qa-escenas.mjs): si algo NO se pudo reparar, el video no se publica
  const qa = spec.qa && spec.qa.ok === false ? [`control de calidad visual no aprobado: ${(spec.qa.fallos ?? []).join('; ').slice(0, 220)}`] : [];
  if (spec.contexto !== 'generico') return qa;
  const malos = new Set();
  for (const e of spec.escenas ?? []) for (const t of e.tomas ?? []) {
    const f = typeof t.fondo === 'string' ? t.fondo : t.fondo?.tipo;
    if (PARIS.includes(f)) malos.add(f);
    for (const p of t.props ?? []) if (PARIS.includes(p.tipo)) malos.add(p.tipo);
    for (const s of t.sujetos ?? []) if (/1925/.test(s.ficha ?? '')) malos.add(s.ficha);
  }
  return [...qa, ...(malos.size ? [`imagen de otra época/lugar en un tema sin relación con París 1925: ${[...malos].join(', ')}`] : [])];
};

export const revisarVideo = (mp4, registro = '') => {
  const fallos = [];
  if (!fs.existsSync(mp4) || fs.statSync(mp4).size < 300_000) return {ok: false, fallos: ['no existe el MP4 o está vacío'], datos: {}};
  const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', mp4], {encoding: 'utf8'});
  let m = {}; try { m = JSON.parse(p.stdout); } catch { return {ok: false, fallos: ['ffprobe no pudo leer el video'], datos: {}}; }
  const dur = Number(m.format?.duration ?? 0), v = (m.streams ?? []).find((s) => s.codec_type === 'video'), a = (m.streams ?? []).find((s) => s.codec_type === 'audio');
  if (!v) fallos.push('no tiene imagen'); else if (v.width !== 1080 || v.height !== 1920) fallos.push(`resolución ${v.width}x${v.height} (debe ser 1080x1920)`);
  if (!a) fallos.push('no tiene audio');
  if (dur < 25 || dur > 52) fallos.push(`duración ${dur.toFixed(1)} s (debe estar entre 25 y 52 s: los Shorts del canal duran 30-45 s)`);
  const datos = {duracion: +dur.toFixed(1)};
  if (a) {
    const f = spawnSync('ffmpeg', ['-hide_banner', '-i', mp4, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
    const media = Number((f.match(/mean_volume:\s*(-?[\d.]+)/) ?? [])[1]), max = Number((f.match(/max_volume:\s*(-?[\d.]+)/) ?? [])[1]);
    datos.volumenMedio = media; datos.volumenMax = max;
    if (!Number.isFinite(media) || media < -35) fallos.push(`audio casi mudo (media ${media} dB)`);
    if (max >= 0.5) fallos.push(`audio saturado (pico ${max} dB)`);
  }
  const n = spawnSync('ffmpeg', ['-hide_banner', '-i', mp4, '-vf', 'blackdetect=d=0.8:pix_th=0.06', '-an', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
  const negros = [...n.matchAll(/black_duration:([\d.]+)/g)].map((x) => Number(x[1]));
  if (negros.length) fallos.push(`pantalla negra ${negros.reduce((s, x) => s + x, 0).toFixed(1)} s`);
  // fotogramas casi idénticos entre sí = imagen congelada / fondo vacío
  const c = spawnSync('ffmpeg', ['-hide_banner', '-i', mp4, '-vf', 'freezedetect=n=0.003:d=3', '-an', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
  const congelado = [...c.matchAll(/freeze_duration:\s*([\d.]+)/g)].map((x) => Number(x[1]));
  if (congelado.some((x) => x >= 4)) fallos.push(`imagen congelada ${Math.max(...congelado).toFixed(1)} s`);
  if (/ERROR|Unhandled|Error:/i.test(registro) && /subtitulos? tapad|fondo vac/i.test(registro)) fallos.push('el registro de render reporta subtítulos tapados o fondos vacíos');
  return {ok: fallos.length === 0, fallos, datos};
};

// Lista ligera de videos para el panel (se rehace en cada latido para que el estado publicado aparezca enseguida)
const escribirIndice = (todos) => { if (fs.existsSync('cola')) fs.writeFileSync('cola/indice.json', JSON.stringify(todos.map((x) => ({slug: x.slug, titulo: x.titulo, estado: x.estado, motivo: x.motivo, actualizado: x.actualizado, viral: x.respaldoViral ? {url: x.respaldoViral.url, vistas: x.respaldoViral.vistas, canal: x.respaldoViral.canal} : null})), null, 1)); };
const NO_CUENTA = new Set(['fallido', 'reemplazado']);
const [, , cmd, a1, a2, ...resto] = process.argv;
if (cmd === 'plan') {
  const c = cfg();
  salida('publicar', c.publicarAuto ? '1' : '0'); // el trabajo "publicar" de fabrica.yml solo corre si esto es 1
  const h = new Date();
  const hoy = h.toISOString().slice(0, 10), hora = h.getUTCHours();
  const todos = cola();
  escribirIndice(todos);
  const hechos = [...todos].filter((x) => x.estado !== 'pendiente').sort((x, y) => (y.actualizado ?? '').localeCompare(x.actualizado ?? ''));
  let fallosSeguidos = 0; for (const x of hechos) { if (x.estado === 'fallido') fallosSeguidos++; else break; }
  const forzado = process.env.FORZAR === '1';
  let motivo = '';
  if (!c.activo && !forzado) motivo = 'fábrica apagada en config/fabrica.json';
  else if (!forzado && !c.horasUTC.some((x) => x <= hora)) motivo = `todavía no es hora de producir (ahora ${hora} UTC; horas ${c.horasUTC.join(', ')} UTC)`;
  else if (!forzado && !formatoActivo('shorts')) motivo = 'ninguna cuenta activa tiene los Shorts encendidos (apartado de cuentas del panel)';
  // separación mínima entre videos (config minHorasEntre): evita dos publicaciones seguidas cuando la fábrica "se pone al día"
  // (12 dic 2026) un video FALLIDO o APARTADO no ocupa hueco: no se publico, asi que ni frena la separacion entre videos ni cuenta para el maximo del dia.
  // Para no entrar en un bucle, como mucho maxPorDia + 3 intentos al dia.
  else if (!forzado && c.minHorasEntre && Date.now() - Math.max(0, ...todos.filter((x) => !NO_CUENTA.has(x.estado) && x.estado !== 'pendiente').map((x) => Date.parse(x.slotAt ?? '') || 0)) < c.minHorasEntre * 3600_000) motivo = `esperando: el último video salió hace menos de ${c.minHorasEntre} h`;
  // si GitHub retrasa el cron, la producción pendiente de una hora ya pasada se recupera en la siguiente corrida del mismo día
  // (12 dic 2026) un tema PENDIENTE (devuelto a la cola para rehacerlo) todavia no se produjo: no ocupa el turno que lo va a producir
  else if (!forzado && (todos.filter((x) => x.slotDia === hoy && !NO_CUENTA.has(x.estado) && x.estado !== 'pendiente').length >= Math.min(c.maxPorDia, c.horasUTC.filter((x) => x <= hora).length) || todos.filter((x) => x.slotDia === hoy).length >= c.maxPorDia + 3)) motivo = 'ya se produjo lo que tocaba hasta ahora';
  else if (!forzado && fallosSeguidos >= c.maxFallosSeguidos && Date.now() - (Date.parse(hechos[0]?.actualizado ?? '') || 0) < 6 * 3600_000) motivo = `${c.maxFallosSeguidos} fallos seguidos: fábrica en pausa 6 h desde el último fallo (se reanuda sola)`;
  // REINTENTO DE PUBLICACION (12 dic 2026): un video del motor nuevo (con respaldo viral) que paso la revision tecnica pero no se
  // pudo publicar (fallo pasajero de GitHub, YouTube o la red) se vuelve a publicar solo: max. 3 intentos, el primero 1 h despues
  // de terminar el video (para no pisar la publicacion normal) y luego cada 30 min. No vuelve a dibujar nada.
  const porPublicar = c.publicarAuto && c.activo !== false ? todos.filter((x) => x.estado === 'revisado' && x.respaldoViral && (x.intentosPublicar ?? 0) < 3
    && Date.now() - (Date.parse(x.creado ?? '') || 0) < 72 * 3600_000
    && Date.now() - (Date.parse(x.ultimoIntentoPublicar ?? '') || 0) > 30 * 60_000
    && Date.now() - (Date.parse(x.actualizado ?? '') || 0) > 60 * 60_000).sort((x, y) => (x.creado ?? '').localeCompare(y.creado ?? ''))[0] : null;
  // tras 3 intentos fallidos se avisa UNA vez al telefono (el video queda guardado sin publicar)
  for (const x of todos.filter((v) => v.estado === 'revisado' && v.respaldoViral && (v.intentosPublicar ?? 0) >= 3 && !v.avisoSinPublicar)) {
    x.avisoSinPublicar = ahora(); guardar(x);
    await Promise.resolve(avisarTelefono('alerta', 'Un video no se pudo publicar', `"${x.titulo}" pasó la revisión pero la subida falló 3 veces. Queda guardado sin publicar; la fábrica sigue con los siguientes.`)).catch(() => {});
  }
  if (porPublicar) {
    porPublicar.intentosPublicar = (porPublicar.intentosPublicar ?? 0) + 1; porPublicar.ultimoIntentoPublicar = ahora(); guardar(porPublicar);
    console.log(`Reintento de publicación ${porPublicar.intentosPublicar}/3: ${porPublicar.titulo}`);
    salida('temas', JSON.stringify([porPublicar.slug])); salida('motivo', 'reintento de publicación'); salida('solo_publicar', '1');
  } else if (motivo) { console.log('No se produce: ' + motivo); salida('temas', '[]'); salida('motivo', motivo); }
  else {
    let pendiente = todos.find((x) => x.estado === 'pendiente' && (x.intentos ?? 0) < 2);
    // DESCANSO DE CUOTAS: si hace poco no hubo forma de escribir un guion, no se vuelve a gastar IA en cada latido (cada 15 min); se espera 50 min
    const SIN = 'estado/sin-tema.json', sin = leer(SIN, {});
    const espera = !pendiente && !forzado && Date.now() - (Date.parse(sin.ultimo ?? '') || 0) < 50 * 60_000;
    if (espera) console.log('Descanso de cuotas de IA: se reintenta en unos ' + Math.ceil((50 * 60_000 - (Date.now() - Date.parse(sin.ultimo))) / 60_000) + ' min.');
    else if (!pendiente) { const s = await sembrar(); pendiente = s ? leer(`cola/${s}.json`, null) : null; fs.mkdirSync('estado', {recursive: true}); if (!s) fs.writeFileSync(SIN, JSON.stringify({...sin, ultimo: new Date().toISOString()}, null, 1)); else fs.rmSync(SIN, {force: true}); }
    if (!pendiente) {
      const aviso = leer(SIN, {});
      // un solo aviso cada 6 h, y solo si ya pasaron 8 h sin video
      if (!espera && Date.now() - (Date.parse(hechos[0]?.actualizado ?? '') || 0) > 8 * 3600_000 && Date.now() - (Date.parse(aviso.avisado ?? '') || 0) > 6 * 3600_000) { avisarTelefono('alerta', 'Fábrica sin video por ahora', `Probé ${leer('estado/ultimo-sembrado.json', {}).probados ?? 'varios'} temas virales y ninguno dio un guion que pase las reglas (faltaron fuentes web o la IA escribió algo que no cumple). No se publica nada malo. La fábrica reintenta sola; este aviso se repite como mucho cada 6 h.`); fs.writeFileSync(SIN, JSON.stringify({...aviso, avisado: new Date().toISOString()}, null, 1)); }
      salida('temas', '[]'); salida('motivo', espera ? 'descanso de cuotas' : 'sin tema');
    }
    else { pendiente.slotDia = hoy; pendiente.slotAt = ahora(); guardar(pendiente); salida('temas', JSON.stringify([pendiente.slug])); salida('motivo', 'ok'); }
  }
} else if (cmd === 'revisar') {
  const slug = a1, mp4 = `out/serie/lqns-${slug}-subida.mp4`;
  const reg = fs.existsSync(`mexico/dibujados/${slug}/registro.txt`) ? fs.readFileSync(`mexico/dibujados/${slug}/registro.txt`, 'utf8') : '';
  const r = revisarVideo(mp4, reg);
  const inco = revisarCoherencia(`mexico/auto/${slug}.json`); if (inco.length) { r.ok = false; r.fallos.push(...inco); }
  { const gA = leer(`mexico/guion-auto/${slug}.json`, null); const rep = gA && yaPublicado(`${gA.titulo ?? ''} ${(gA.escenas ?? []).join(' ')} ${(gA.hashtags ?? []).join(' ')}`); if (rep) { r.ok = false; r.fallos.push(`tema ya publicado en el canal (${rep}): no se repite`); } }
  const dir = `mexico/dibujados/${slug}`; fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(`${dir}/revision.json`, JSON.stringify({fecha: ahora(), ...r}, null, 2));
  marcar(slug, r.ok ? 'revisado' : 'fallido', r.ok ? '' : 'revisión técnica: ' + r.fallos.join('; '));
  console.log(r.ok ? 'REVISIÓN OK' : 'REVISIÓN FALLÓ: ' + r.fallos.join('; '));
  salida('ok', r.ok ? '1' : '0');
} else if (cmd === 'marcar') marcar(a1, a2, resto.join(' '));
else if (cmd === 'cierre') {
  const todos = cola();
  const cuenta = (e) => todos.filter((x) => x.estado === e).length;
  const res = {fecha: ahora(), pendiente: cuenta('pendiente'), dibujando: cuenta('dibujando'), revisado: cuenta('revisado'), publicado: cuenta('publicado'), fallido: cuenta('fallido'), ultimos: todos.sort((x, y) => (y.actualizado ?? '').localeCompare(x.actualizado ?? '')).slice(0, 10).map((x) => ({slug: x.slug, titulo: x.titulo, estado: x.estado, motivo: x.motivo}))};
  fs.writeFileSync('cola/resumen.json', JSON.stringify(res, null, 2));
  // LIMPIEZA para que el repositorio no crezca sin fin: los MP4 publicados o fallidos hace mas de 14 dias salen (siguen en las redes; la hoja.jpg se conserva)
  for (const x of todos) {
    const mp4 = `mexico/dibujados/${x.slug}/${x.slug}.mp4`;
    if (['publicado', 'fallido'].includes(x.estado) && Date.now() - (Date.parse(x.actualizado ?? '') || Date.now()) > 14 * 86400_000 && fs.existsSync(mp4)) spawnSync('git', ['rm', '-q', '--ignore-unmatch', mp4]);
  }
  escribirIndice(todos);
  const u = res.ultimos[0];
  // aviso en palabras simples (12 dic 2026): "Video listo para revisar" con estado "reemplazado" confundia
  const TIT = {fallido: 'Un video falló y se saltó', reemplazado: 'Video apartado: no se publica', revisado: cfg().publicarAuto ? 'Video listo: se publica ahora' : 'Video listo para revisar', publicado: 'Video publicado'};
  const EST = {fallido: 'falló', reemplazado: 'apartado', revisado: 'pasó la revisión', publicado: 'publicado', pendiente: 'en espera', dibujando: 'dibujándose'};
  if (u && process.env.AVISO !== '0') avisarTelefono(u.estado === 'fallido' ? 'alerta' : u.estado === 'reemplazado' ? 'info' : 'listo', TIT[u.estado] ?? 'Estado de la fábrica', `${u.titulo}\nEstado: ${EST[u.estado] ?? u.estado}${u.motivo ? '\n' + u.motivo : ''}\nPublicados: ${res.publicado} · Listos: ${res.revisado} · Fallidos: ${res.fallido}`);
}
