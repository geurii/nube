// RADAR VIRAL (Lo Que No Sabías): el tema de cada Short sale de un Short REAL que ya se hizo viral. Wikipedia NO elige temas.
//   1. Busca con la API oficial de YouTube (Data API v3) los Shorts más vistos del nicho, en español y en inglés (config/radar-viral.json).
//   2. Lee los datos oficiales de cada video: vistas, likes, comentarios, duración, fecha y suscriptores del canal. Nada se estima.
//   3. Solo pasa lo que supera el mínimo de vistas (por defecto 500.000) y dura como un Short.
//   4. Una IA gratuita lee el título y la descripción y dice qué hecho cuenta, si sirve para el canal y con qué búsqueda se comprueba.
// Resultado: radar-viral/pool.json, con el enlace, el canal, las vistas y la fecha de consulta de cada candidato.
// Gasto: unas 100 unidades de cuota por búsqueda (de 10.000 al día, compartidas con la subida de videos), una vez al día.
// Nunca lanza: si YouTube o la IA fallan, se conserva la lista anterior. Uso: node agentes/radar-viral.mjs [--forzar]
import fs from 'node:fs';
import {pedirIA} from './ia-paciente.mjs';

const RUTA = 'radar-viral/pool.json';
const API = 'https://www.googleapis.com/youtube/v3';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
export const normTema = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const config = () => ({minVistas: 500000, maxDuracionS: 90, busquedasPorDia: 6, horasEntreActualizaciones: 20, ventanasDias: [45, 400], consultas: [], ...leer('config/radar-viral.json', {})});
export const leerPool = () => leer(RUTA, {actualizado: null, candidatos: []});
const guardarPool = (p) => { fs.mkdirSync('radar-viral', {recursive: true}); fs.writeFileSync(RUTA, JSON.stringify(p, null, 1)); };

/** Títulos que delatan un Short que no es un hecho comprobable (memes, ediciones de películas, bromas, POV...). */
export const TITULO_NO_APTO = /\btop\s*\d+|^\s*\d+\s|\b\d+\s+(weird|weirdest|shocking|amazing|surprising|crazy|insane|fun|cool|simple)\b|facts about|food facts|\bpart\s*\d|\bparte\s*\d|#edit\b|\bedits?\b|relatable|\bmeme|\bprank|\bpov\b|\bskit|\basmr\b|#anime|\btrailer\b|\bmovie\b|\bfilm\b|\bscene\b|\bcosplay|\bunboxing|\btutorial\b|\brecipe\b|\breceta\b|\bbroma\b|lego|minecraft|roblox|fortnite|\bsong\b|\bcanci[oó]n\b|school ?safety|lockdown|active shooter|shooting|shooter|tiroteo|lock doors|lock(ing)? (the )?classroom|classroom doors?|cerrar con llave las aulas|aulas? cerrad|\bwar\b|\bguerra\b/i;
/** Duración ISO 8601 de YouTube (PT1M5S) a segundos. */
export const segundosDe = (iso) => {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(iso ?? ''));
  return m ? (+(m[1] ?? 0)) * 86400 + (+(m[2] ?? 0)) * 3600 + (+(m[3] ?? 0)) * 60 + (+(m[4] ?? 0)) : null;
};

/** Puntaje de viralidad: vistas totales (escala log), velocidad (vistas por día) y tamaño relativo al canal (vistas / suscriptores). */
export const puntaje = ({vistas, publicado, suscriptores}, ahora = Date.now()) => {
  const dias = Math.max(1, (ahora - Date.parse(publicado)) / 86400_000);
  const vpd = vistas / dias;
  const ratio = suscriptores > 0 ? vistas / suscriptores : null;
  return {vistasPorDia: Math.round(vpd), ratio: ratio === null ? null : +ratio.toFixed(2), puntaje: +(2 * Math.log10(Math.max(1, vistas)) + Math.log10(vpd + 1) + (ratio ? Math.min(2, Math.log10(ratio + 1)) : 0)).toFixed(3)};
};

/** Consultas de hoy: se rotan por día para cubrir toda la lista sin gastar cuota de más. */
export const consultasDeHoy = (c = config(), dia = Math.floor(Date.now() / 86400_000)) => {
  const lista = c.consultas ?? [], n = Math.min(lista.length, c.busquedasPorDia);
  return Array.from({length: n}, (_, i) => ({...lista[(dia * n + i) % lista.length], ventana: c.ventanasDias[i % c.ventanasDias.length]}));
};

const token = async () => {
  const id = (process.env.YT_CLIENT_ID || '').trim(), secreto = (process.env.YT_CLIENT_SECRET || '').trim();
  const refresh = (process.env.YT_REFRESH_TOKEN_CANAL || process.env.YT_REFRESH_TOKEN || '').trim();
  if (!id || !secreto || !refresh) throw new Error('faltan los secretos de YouTube (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN)');
  const r = await fetch('https://oauth2.googleapis.com/token', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({client_id: id, client_secret: secreto, refresh_token: refresh, grant_type: 'refresh_token'}), signal: AbortSignal.timeout(30000)});
  if (!r.ok) throw new Error(`el token de YouTube no sirvió (${r.status})`);
  return (await r.json()).access_token;
};
const api = async (tk, ruta, params) => {
  const r = await fetch(`${API}/${ruta}?${new URLSearchParams(params)}`, {headers: {Authorization: `Bearer ${tk}`}, signal: AbortSignal.timeout(30000)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`YouTube ${ruta} ${r.status}: ${String(j?.error?.message ?? '').slice(0, 160)}`);
  return j;
};
export {token as ytToken, api as ytApi}; // tambien los usa Urban Files (agentes/urban.mjs: el video viral de cada artista)

/** Ya hechos: títulos y temas de la cola y de los guiones automáticos (para no repetir). */
export const temasYaHechos = () => {
  const s = [];
  for (const dir of ['cola', 'mexico/guion-auto']) if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) { const x = leer(`${dir}/${f}`, {}); for (const k of ['titulo', 'fuenteTitulo']) if (x[k]) s.push(String(x[k])); }
  for (const t of leer('config/temas-hechos.json', {}).titulos ?? []) s.push(String(t)); // temas publicados antes de la fabrica (Bloop, Mary Celeste...)
  return [...new Set(s)];
};

const CLASIFICA = (lote, hechos) => [
  {role: 'system', content: 'Eres editor de un canal de Shorts en español de datos e historias reales sorprendentes. Respondes solo JSON valido.'},
  {role: 'user', content: `Estos son Shorts que YA se hicieron virales (vistas oficiales). Para cada uno decide si su TEMA sirve para un Short NUESTRO, original, animado, de 30 a 45 segundos, contando un hecho REAL y comprobable.\n\nSIRVE: un hecho o historia real concreta (persona u objeto + algo que parece imposible + un numero o lugar), sobre todo de cosas cercanas: cuerpo humano, comida, dinero, objetos de casa, empresas y sus trucos, inventos, animales, personas que hicieron algo increible, estafas ingeniosas.\nNO SIRVE: musica, deportes, bromas, vlogs, recetas, anuncios, memes o videos 'relatable', sketches, ediciones o escenas de peliculas o series (#edit), juguetes o videojuegos, ficcion o IA de fantasia, conspiraciones o pseudociencia, consejos medicos, politica, armas o tiroteos, seguridad escolar, contenido sexual, violencia o accidentes graficos, menores en riesgo, personas privadas, tragedias recientes, o un tema que ya hicimos. Si el video solo hace una pregunta vaga sin un hecho concreto que se pueda comprobar, NO sirve. Tampoco sirven: listas de varios datos ('10 datos sobre...', 'top 5'), datos sobre un famoso con nombre (deportista, artista, politico, papa, empresario conocido) porque no podemos nombrarlo, clips virales de rescates o de animales sin un hecho historico comprobable, ni temas donde el titulo y la descripcion no dejan claro de que trata. Una persona historica o anonima SI sirve si su hazaña se puede contar sin decir su nombre.\n\nTEMAS QUE YA HICIMOS (no repetir):\n${hechos.slice(0, 80).map((x) => '- ' + x).join('\n') || '- (ninguno)'}\n\nVIDEOS:\n${lote.map((c) => `[${c.id}] "${c.titulo}" · canal ${c.canal} · ${c.vistas.toLocaleString('es')} vistas\n   descripcion: ${String(c.descripcion ?? '').replace(/\s+/g, ' ').slice(0, 260)}\n   etiquetas: ${(c.etiquetas ?? []).slice(0, 8).join(', ')}`).join('\n')}\n\nPara CADA video devuelve:\n- id\n- apto (true/false)\n- motivo (corto, en español)\n- tema: UNA frase en español con el hecho concreto que cuenta el video, sin inventar nada que no se deduzca del titulo o la descripcion\n- familia: cuerpo | comida | dinero | objeto | empresa | ingenio | animal | naturaleza | ciencia | historia | otro\n- gancho: que tipo de gancho usa (pregunta imposible, numero enorme, contradiccion, transformacion, etc.)\n- busqueda: consulta corta en INGLES para comprobar el hecho en la web (sin nombres de canales)\nFormato: {"items":[{"id":"...","apto":true,"motivo":"...","tema":"...","familia":"...","gancho":"...","busqueda":"..."}]}`},
];
const jsonDe = (t) => { try { return JSON.parse(String(t).slice(String(t).indexOf('{'), String(t).lastIndexOf('}') + 1)); } catch { return null; } };

/** Pide a la IA que clasifique los candidatos nuevos (en lotes de 15). Los que no se puedan clasificar quedan "sin-clasificar" y se reintentan mañana. */
const clasificar = async (nuevos) => {
  const hechos = temasYaHechos();
  for (let i = 0; i < nuevos.length; i += 15) {
    const lote = nuevos.slice(i, i + 15);
    const r = await pedirIA(CLASIFICA(lote, hechos), {maxTokens: 3000, temperatura: 0.2, json: true}, {esperas: 2, pausaMs: 60_000}).catch(() => null);
    const j = r && jsonDe(r.texto);
    for (const c of lote) {
      const x = (j?.items ?? []).find((y) => String(y?.id) === c.id);
      if (!x) { c.estado = 'sin-clasificar'; continue; }
      c.ia = {apto: x.apto === true, motivo: String(x.motivo ?? '').slice(0, 160), tema: String(x.tema ?? '').slice(0, 220), familia: String(x.familia ?? 'otro').slice(0, 20), gancho: String(x.gancho ?? '').slice(0, 120), busqueda: String(x.busqueda ?? '').slice(0, 120), por: r.proveedor};
      c.estado = c.ia.apto && c.ia.tema && c.ia.busqueda ? 'libre' : 'no-apto';
      c.motivoEstado = c.estado === 'no-apto' ? c.ia.motivo || 'la IA lo marcó como no apto' : '';
    }
  }
};

/** Actualiza el radar si la lista tiene más de N horas (o con forzar). Devuelve el pool. */
export const actualizarRadar = async ({forzar = false} = {}) => {
  const c = config(), pool = leerPool();
  const edadH = (Date.now() - (Date.parse(pool.actualizado ?? '') || 0)) / 3600_000;
  if (!forzar && edadH < c.horasEntreActualizaciones) { console.log(`Radar viral: lista de hace ${edadH.toFixed(1)} h, no se gasta cuota.`); return pool; }
  const registro = {fecha: new Date().toISOString(), busquedas: 0, unidades: 0, nuevos: 0, aptos: 0, errores: []};
  let tk;
  try { tk = await token(); } catch (e) { registro.errores.push(String(e.message ?? e)); pool.ultimoIntento = registro; guardarPool(pool); console.log('Radar viral: ' + registro.errores[0]); return pool; }
  const vistos = new Set(pool.candidatos.map((x) => x.id)), ids = new Map();
  for (const q of consultasDeHoy(c)) {
    try {
      const desde = new Date(Date.now() - q.ventana * 86400_000).toISOString();
      const j = await api(tk, 'search', {part: 'snippet', type: 'video', videoDuration: 'short', order: 'viewCount', maxResults: '50', q: q.q, relevanceLanguage: q.idioma, publishedAfter: desde, safeSearch: 'moderate'});
      registro.busquedas++; registro.unidades += 100;
      for (const it of j.items ?? []) { const id = it?.id?.videoId; if (id && !vistos.has(id) && !ids.has(id)) ids.set(id, {consulta: q.q, idioma: q.idioma, ventana: q.ventana}); }
    } catch (e) { registro.errores.push(String(e.message ?? e)); if (/quota/i.test(String(e.message))) break; }
  }
  const nuevos = [], lista = [...ids.keys()];
  const canales = new Map();
  for (let i = 0; i < lista.length; i += 50) {
    try {
      const j = await api(tk, 'videos', {part: 'snippet,statistics,contentDetails,status', id: lista.slice(i, i + 50).join(','), maxResults: '50'}); registro.unidades += 1;
      for (const v of j.items ?? []) {
        const vistas = Number(v.statistics?.viewCount ?? 0), dur = segundosDe(v.contentDetails?.duration);
        if (vistas < c.minVistas || !dur || dur > c.maxDuracionS || v.status?.madeForKids || ['10', '17', '20'].includes(String(v.snippet?.categoryId)) || TITULO_NO_APTO.test(String(v.snippet?.title ?? ''))) continue; // musica, deportes, videojuegos, memes y ediciones fuera
        const o = ids.get(v.id);
        nuevos.push({id: v.id, url: `https://www.youtube.com/shorts/${v.id}`, titulo: String(v.snippet?.title ?? '').slice(0, 160), canal: String(v.snippet?.channelTitle ?? '').slice(0, 80), canalId: v.snippet?.channelId, descripcion: String(v.snippet?.description ?? '').slice(0, 600), etiquetas: (v.snippet?.tags ?? []).slice(0, 12), idioma: v.snippet?.defaultAudioLanguage ?? v.snippet?.defaultLanguage ?? o.idioma, categoria: v.snippet?.categoryId, vistas, likes: Number(v.statistics?.likeCount ?? 0) || null, comentarios: Number(v.statistics?.commentCount ?? 0) || null, publicado: v.snippet?.publishedAt, duracionS: dur, consulta: o.consulta, ventanaDias: o.ventana, consultado: registro.fecha});
        canales.set(v.snippet?.channelId, null);
      }
    } catch (e) { registro.errores.push(String(e.message ?? e)); }
  }
  const idsCanales = [...canales.keys()].filter(Boolean);
  for (let i = 0; i < idsCanales.length; i += 50) {
    try { const j = await api(tk, 'channels', {part: 'statistics', id: idsCanales.slice(i, i + 50).join(','), maxResults: '50'}); registro.unidades += 1; for (const ch of j.items ?? []) canales.set(ch.id, ch.statistics?.hiddenSubscriberCount ? null : Number(ch.statistics?.subscriberCount ?? 0) || null); } catch (e) { registro.errores.push(String(e.message ?? e)); }
  }
  for (const n of nuevos) Object.assign(n, {suscriptores: canales.get(n.canalId) ?? null}, puntaje({vistas: n.vistas, publicado: n.publicado, suscriptores: canales.get(n.canalId) ?? 0}));
  // los que ayer quedaron sin clasificar se reintentan
  const pendientes = [...nuevos, ...pool.candidatos.filter((x) => x.estado === 'sin-clasificar')];
  await clasificar(pendientes);
  registro.nuevos = nuevos.length; registro.aptos = pendientes.filter((x) => x.estado === 'libre').length;
  // repetidos por tema (dos videos virales del mismo hecho): se queda el de más puntaje
  const todos = [...pool.candidatos.filter((x) => x.estado !== 'sin-clasificar'), ...pendientes];
  const porTema = new Map();
  for (const x of todos.filter((y) => y.estado === 'libre').sort((a, b) => b.puntaje - a.puntaje)) { const k = normTema(x.ia?.tema).split(' ').filter((w) => w.length > 3).slice(0, 6).join(' '); if (porTema.has(k)) { x.estado = 'no-apto'; x.motivoEstado = 'mismo hecho que otro video viral con más puntaje'; } else porTema.set(k, x.id); }
  // límite de tamaño: los no aptos de hace más de 30 días salen; como máximo 500 candidatos
  const limite = Date.now() - 30 * 86400_000;
  pool.candidatos = todos.filter((x) => x.estado !== 'no-apto' || (Date.parse(x.consultado) || 0) > limite).sort((a, b) => b.puntaje - a.puntaje).slice(0, 500);
  pool.actualizado = registro.busquedas ? registro.fecha : pool.actualizado; // si YouTube no respondió, se reintenta en la próxima corrida
  pool.ultimoIntento = registro;
  pool.historial = [registro, ...(pool.historial ?? [])].slice(0, 30);
  guardarPool(pool);
  console.log(`Radar viral: ${registro.busquedas} búsquedas (~${registro.unidades} unidades), ${registro.nuevos} Shorts virales nuevos, ${registro.aptos} aptos.${registro.errores.length ? ' Errores: ' + registro.errores.join(' | ') : ''}`);
  return pool;
};

/** Candidatos libres y aptos, del más viral al menos viral. */
// Orden de las auditorias del canal (11 dic 2026): primero los temas CERCANOS al espectador (cuerpo, comida, dinero, objetos de casa,
// empresas, personas que hicieron algo imposible); luego ciencia/animales/naturaleza; al final historia lejana y "otro".
const PRIORIDAD_FAMILIA = {cuerpo: 0, comida: 0, dinero: 0, objeto: 0, empresa: 0, persona: 0, ingenio: 0, animal: 1, ciencia: 1, naturaleza: 1, historia: 2, otro: 2};
const prioridadDe = (x) => PRIORIDAD_FAMILIA[normTema(x.ia?.familia ?? 'otro')] ?? 2;
export const candidatosLibres = (pool = leerPool()) => pool.candidatos.filter((x) => x.estado === 'libre' && !(Date.parse(x.aplazadoHasta ?? '') > Date.now()) && !TITULO_NO_APTO.test(x.titulo ?? '') && !TITULO_NO_APTO.test(x.ia?.tema ?? '')).sort((a, b) => prioridadDe(a) - prioridadDe(b) || b.puntaje - a.puntaje);
/** Cambia el estado de un candidato (usado, descartado...) y lo guarda. */
/** Fallo pasajero (sin fuentes ese momento, la IA no escribió un guion válido): el tema se aparta unas horas; a los 3 fallos se descarta. */
export const aplazarCandidato = (id, motivo = '', horas = 12, maxFallos = 3) => {
  const pool = leerPool(), x = pool.candidatos.find((y) => y.id === id);
  if (!x) return;
  const ahora = new Date().toISOString();
  x.fallos = (x.fallos ?? 0) + 1;
  if (x.fallos >= maxFallos) Object.assign(x, {estado: 'descartado', motivoEstado: `${maxFallos} intentos fallidos: ${motivo}`.slice(0, 200), cambiado: ahora});
  else Object.assign(x, {aplazadoHasta: new Date(Date.now() + horas * 3600_000).toISOString(), motivoEstado: String(motivo).slice(0, 200), cambiado: ahora});
  guardarPool(pool);
};

export const marcarCandidato = (id, estado, motivo = '') => {
  const pool = leerPool(), x = pool.candidatos.find((y) => y.id === id);
  if (!x) return;
  Object.assign(x, {estado, motivoEstado: String(motivo).slice(0, 200), cambiado: new Date().toISOString()});
  guardarPool(pool);
};

if (process.argv[1]?.endsWith('radar-viral.mjs')) {
  const p = await actualizarRadar({forzar: process.argv.includes('--forzar')});
  const libres = candidatosLibres(p);
  console.log(`Candidatos libres: ${libres.length}`);
  for (const x of libres.slice(0, 15)) console.log(`  ${x.vistas.toLocaleString('es')} vistas · ${x.duracionS} s · ${x.canal} · ${x.titulo}\n     tema: ${x.ia?.tema}`);
}
