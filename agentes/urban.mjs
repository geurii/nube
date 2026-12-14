// URBAN FILES AUTOMATICO: 3 videos al dia (9:00, 15:00 y 21:00 de Republica Dominicana) sobre la CARRERA MUSICAL de artistas urbanos.
// POR SEGURIDAD (no hay nadie revisando): nada de delitos, juicios, muertes, drogas, armas, parejas, rumores ni peleas. Solo musica y trayectoria,
// El TEMA sale de un video que YA es viral sobre el artista (API oficial de YouTube, vistas reales; orden del dueno 13 dic 2026:
// nada de Wikipedia). Los hechos salen de paginas web (nunca Wikipedia) y noticias, y los verifica una segunda IA. Ante la duda no se publica.
// Uso: node agentes/urban.mjs uplan | urevisar <slug> | uhecho <slug> <publicado|fallido>
import fs from 'node:fs';
import crypto from 'node:crypto';
import {pedirIA} from './ia-paciente.mjs';
import {CTA, slugDe, paginasWeb, limpiarCifras} from './temas-auto.mjs';
import {reunirFuentes} from './fuentes-hechos.mjs';

const RUTA = 'oficina-salida/urbanfiles/estado.json';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const estado = () => ({videos: [], slots: {}, ...leer(RUTA, {})});
const guardar = (e) => { fs.mkdirSync('oficina-salida/urbanfiles', {recursive: true}); fs.writeFileSync(RUTA, JSON.stringify(e, null, 2) + '\n'); };
const salida = (k, v) => { console.log(`${k}=${v}`); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const SENSIBLE = /\b(arrest\w*|detenid\w*|detencion|carcel|prision|preso|condena\w*|juicio|demand\w*|denunci\w*|acus\w*|delito\w*|crimen\w*|criminal\w*|fiscal\w*|tribunal|juez|policia\w*|fbi|drog\w*|cocaina|marihuana|narco\w*|arma\w*|pistola|disparo\w*|tiroteo|balacera|asesin\w*|homicid\w*|muert\w*|murio|falleci\w*|suicid\w*|violen\w*|agresi\w*|golpe\w*|abus\w*|sexual\w*|acoso|embaraz\w*|hij[oa]s?|menor(es)? de edad|enfermedad|depresion|adiccion\w*|pandilla\w*|extorsi\w*|fraude|estafa\w*|evasion|impuestos)\b/;
export const esSensible = (t) => SENSIBLE.test(norm(t));

const HORAS_RD = [9, 15, 21];
const turno = () => { const rd = new Date(Date.now() - 4 * 3600_000), h = rd.getUTCHours(); const pasados = HORAS_RD.filter((x) => x <= h); return pasados.length ? `${rd.toISOString().slice(0, 10)}-${pasados.at(-1)}` : null; };

// VIRAL: el video mas visto de las ultimas semanas que nombra al artista en su titulo (vistas oficiales de la API de YouTube).
// Se guarda 24 h por artista (estado/urban-virales.json) y se hacen como mucho 3 busquedas por turno: la subida de videos usa la misma cuota.
const RV = 'estado/urban-virales.json';
let busquedasYT = 0;
const RUIDO_TITULO = /\((?:[^)]*(?:video|oficial|official|visualizer|lyric|letra|audio|live|en vivo)[^)]*)\)|\[[^\]]*\]|#\S+|\b(?:official|oficial|video|videoclip|visualizer|lyrics?|letra|audio|music|musica|ft\.?|feat\.?|prod\.?|x)\b|[|_*~"“”«»]/gi;
export const temaDelViral = (titulo, nombre) => {
  const n = norm(nombre);
  return norm(String(titulo).replace(RUIDO_TITULO, ' ')).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !n.split(' ').includes(w)).slice(0, 8).join(' ');
};
// titulos que no sirven de tema: sexuales o censurados con asteriscos, comparaciones, reacciones, karaokes, covers, letras, idiomas sin alfabeto latino
export const EXPLICITO = /\w\*+\w|\b(sexo|sexual|sexy|sex|xxx|porno?|desnud\w*|nalgas?|culo|tetas?|tetitas?|totito|chocha|bicho|mamar|mamando|perreo intenso|onlyfans)\b/i;
const NO_TEMA = /\bvs\.?\b|\bversus\b|\breacci[oó]n|\breact\w*|\bkaraoke\b|\bcover\b|\btutorial\b|\bletras?\b|\blyrics?\b|\bparodia\b|\bimitaci[oó]n\b|\bia\b|\bai\b|\bmix\b|\bplaylist\b|\bcompilaci[oó]n\b|\bfull album\b|\b[aá]lbum completo\b/i;
const OTRO_ALFABETO = /[\u0400-\u04ff\u0600-\u06ff\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/;
export const tituloApto = (t) => !EXPLICITO.test(t) && !NO_TEMA.test(t) && !OTRO_ALFABETO.test(t) && !esSensible(t);
export let motivoViral = '';
// BUSQUEDA de fuentes para un video viral: corta, para que los buscadores la entiendan. Cancion: "artista + nombre de la cancion"
// ("Anuel AA Los Diablos"); otro video: "artista + 4 palabras clave" (sin palabras vacias). Una busqueda larga no encontraba nada.
const VACIAS_BUSQ = new Set(['when', 'what', 'this', 'that', 'with', 'from', 'have', 'because', 'didn', 'were', 'they', 'their', 'there', 'about', 'just', 'like', 'your', 'para', 'como', 'pero', 'porque', 'cuando', 'esta', 'este', 'esto', 'estos', 'sobre', 'tiene', 'quien', 'donde', 'todo', 'todos', 'nuevo', 'nueva', 'video', 'shorts', 'short', 'viral']);
export const busquedaDelViral = (titulo, nombre) => {
  const n = norm(nombre), sinParentesis = String(titulo).replace(/#\S+/g, ' ').replace(/\((?:[^)]*(?:video|oficial|official|visualizer|lyric|letra|audio|live|en vivo|remix)[^)]*)\)|\[[^\]]*\]/gi, ' ');
  const limpio = sinParentesis.replace(RUIDO_TITULO, ' ');
  const partes = sinParentesis.split(/\s[-–—]\s|\|/).map((x) => x.replace(RUIDO_TITULO, ' ').replace(/[^\p{L}\p{N}\s'&]/gu, ' ').replace(/\s+/g, ' ').trim()).filter((x) => x.length >= 2);
  const cancion = /video oficial|official|visualizer|videoclip|audio/i.test(titulo) ? partes.find((x) => !norm(x).includes(n)) : null;
  if (cancion) return `${nombre} ${cancion.split(' ').slice(0, 5).join(' ')}`;
  const pal = norm(limpio).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !n.split(' ').includes(w) && !VACIAS_BUSQ.has(w)).slice(0, 4);
  return `${nombre} ${pal.join(' ')}`.trim();
};
export const viralDeArtista = async (nombre, usados = [], c = {}) => {
  const minVistas = c.minVistas ?? 100000, dias = c.dias ?? 45, maxBusquedas = c.busquedasPorTurno ?? 4, maxDia = c.busquedasPorDia ?? 10, k = norm(nombre); motivoViral = '';
  const cache = leer(RV, {}), hoy = new Date().toISOString().slice(0, 10), cuenta = cache._cuenta?.dia === hoy ? cache._cuenta.n : 0;
  let lista = cache[k] && Date.now() - (Date.parse(cache[k].fecha) || 0) < 24 * 3600_000 ? cache[k].videos : null;
  if (!lista) {
    if (busquedasYT >= maxBusquedas || cuenta >= maxDia) { motivoViral = 'sin cupo de busquedas en YouTube en este turno'; return null; } // tope de cuota: el resto del dia se usa lo ya guardado
    busquedasYT++; cache._cuenta = {dia: hoy, n: cuenta + 1};
    try {
      const {ytToken, ytApi, segundosDe} = await import('./radar-viral.mjs');
      const tk = await ytToken();
      const s = await ytApi(tk, 'search', {part: 'snippet', type: 'video', order: 'viewCount', maxResults: '25', q: nombre, relevanceLanguage: 'es', publishedAfter: new Date(Date.now() - dias * 86400_000).toISOString(), safeSearch: 'moderate'});
      const ids = (s.items ?? []).map((it) => it?.id?.videoId).filter(Boolean);
      const v = ids.length ? await ytApi(tk, 'videos', {part: 'snippet,statistics,contentDetails,status', id: ids.join(','), maxResults: '50'}) : {items: []};
      lista = (v.items ?? []).map((x) => ({id: x.id, url: `https://www.youtube.com/watch?v=${x.id}`, titulo: String(x.snippet?.title ?? '').slice(0, 160), canal: String(x.snippet?.channelTitle ?? '').slice(0, 80), vistas: Number(x.statistics?.viewCount ?? 0), publicado: x.snippet?.publishedAt ?? '', duracionS: segundosDe(x.contentDetails?.duration), ninos: x.status?.madeForKids === true}));
      cache[k] = {fecha: new Date().toISOString(), videos: lista};
      for (const [q, x] of Object.entries(cache)) if (!q.startsWith('_') && Date.now() - (Date.parse(x.fecha) || 0) > 7 * 86400_000) delete cache[q];
      fs.mkdirSync('estado', {recursive: true}); fs.writeFileSync(RV, JSON.stringify(cache, null, 1) + '\n');
    } catch (err) { fs.mkdirSync('estado', {recursive: true}); fs.writeFileSync(RV, JSON.stringify(cache, null, 1) + '\n'); console.log('  YouTube (video viral): ' + String(err.message ?? err).slice(0, 160)); if (/quota/i.test(String(err.message ?? err))) busquedasYT = maxBusquedas; return null; }
  }
  const dias0 = (x) => Math.max(1, (Date.now() - (Date.parse(x.publicado) || Date.now())) / 86400_000);
  const aptos = lista.filter((x) => x.vistas >= minVistas && !x.ninos && norm(x.titulo).includes(k) && tituloApto(x.titulo) && !usados.includes(x.id) && temaDelViral(x.titulo, nombre).length >= 3)
    .sort((x, y) => y.vistas / Math.sqrt(dias0(y)) - x.vistas / Math.sqrt(dias0(x)));
  if (!aptos[0]) motivoViral = `sin un video viral apto de las ultimas ${dias / 7 | 0} semanas que lo nombre`;
  return aptos[0] ? {...aptos[0], consultado: cache[k]?.fecha ?? new Date().toISOString()} : null;
};
// NOTICIAS: titulares recientes (Google Noticias, gratis y sin llave). Miden quien esta viral y dan datos frescos; los delicados se descartan.
const desescapar = (s) => String(s).replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const parecido = (a, b) => { const p = (s) => new Set(norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 3)); const A = p(a), B = p(b); let n = 0; for (const w of A) if (B.has(w)) n++; return A.size && B.size ? n / Math.min(A.size, B.size) : 0; };
export const noticias = async (nombre, usadas = []) => {
  try {
    const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(`"${nombre}" when:7d`)}&hl=es-419&gl=US&ceid=US:es-419`, {headers: {'User-Agent': 'Mozilla/5.0 UrbanFilesBot'}, signal: AbortSignal.timeout(20000)});
    const items = (await r.text()).split('<item>').slice(1).map((x) => ({titulo: desescapar((x.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? ''), medio: desescapar((x.match(/<source[^>]*>([\s\S]*?)<\/source>/) ?? [])[1] ?? ''), fecha: (x.match(/<pubDate>([\s\S]*?)<\/pubDate>/) ?? [])[1] ?? ''}));
    const sobre = items.filter((x) => norm(x.titulo).includes(norm(nombre)));
    return {viral: sobre.length, limpias: sobre.filter((x) => x.medio && !esSensible(x.titulo) && !usadas.some((u) => parecido(u, x.titulo) > 0.6)).sort((p, q) => (Date.parse(q.fecha) || 0) - (Date.parse(p.fecha) || 0)).slice(0, 12)};
  } catch { return {viral: 0, limpias: []}; }
};
const LETRAS = /letras\.|lyric|genius\.com|musixmatch|cifraclub|songtexte|letrasyacordes/i; // paginas de letras de canciones: fuera
const sinDelicados = (texto) => String(texto).split(/(?<=[.!?])\s+|\n+/).filter((o) => o.trim() && !esSensible(o)).join(' ');

const json = (r) => { try { return JSON.parse(r.texto.slice(r.texto.indexOf('{'), r.texto.lastIndexOf('}') + 1)); } catch { return null; } };
const pedir = (m, o) => pedirIA(m, o, {esperas: 2, pausaMs: 60_000});
const ANGULOS = ['como empezo en la musica', 'la cancion o el disco que lo hizo conocido', 'colaboraciones que marcaron su carrera', 'premios, records y cifras de su musica', 'un dato poco conocido de su trayectoria musical'];

// Reglas propias de Urban Files: lo que se puede arreglar solo (cierre) se arregla; la verdad y los temas delicados no se negocian.
// Lo que se puede reparar sin cambiar los hechos se repara solo (las IA gratis fallan mucho el formato); la verdad y los temas delicados no se negocian.
const palabrasDe = (x) => String(x).trim().split(/\s+/).filter(Boolean).length;
export const arreglar = (g, artista = '', fuente = null) => {
  if (!Array.isArray(g?.escenas) || g.escenas.length !== 5) return g;
  let esc = g.escenas.map((x) => String(x ?? '').trim());
  // una oracion con una cifra que no esta en la fuente se quita entera
  if (fuente !== null) {
    const base = norm(fuente).replace(/[.,\s]/g, '');
    esc = esc.map((x) => x.replace(CTA, '').split(/(?<=[.!?…])\s+/).filter((o) => (o.match(/\d[\d.,]*/g) ?? []).every((c) => base.includes(c.replace(/[.,]/g, '')))).join(' '));
  }
  if (artista) {
    const primera = esc[0].split(/(?<=[?!.…])\s/)[0] ?? '';
    if (!/^¿Sab[ií]as que/i.test(primera)) esc[0] = `¿Sabías que esto es lo nuevo que se cuenta de ${artista}? ${esc[0]}`.trim(); // nunca dos "¿Sabías que" seguidos
  }
  // cada escena termina en punto, y antes del cierre fijo tambien
  const punto = (x) => (x && !/[.!?…]$/.test(x) ? x + '.' : x);
  esc = esc.map((x) => { const k = x.indexOf(CTA); return k < 0 ? punto(x) : `${punto(x.slice(0, k).trim())} ${x.slice(k)}`.trim(); });
  if (!norm(esc[4]).includes(norm(CTA))) esc[4] = (esc[4].replace(/(comparte|mandaselo|mándaselo|sigueme|sígueme)[^.!?]*[.!?]?\s*$/i, '').trim() + ' ' + CTA).trim();
  esc = esc.map((x) => x.replace(/\s*[;,:]+\s*(?=[.!?…])/g, '').replace(/([.!?…])(\s*\.)+(?=\s|$)/g, '$1').replace(/\s{2,}/g, ' ').trim());
  return {...g, escenas: esc};
};
export const validarUrban = (g) => {
  const e = g?.escenas;
  if (!Array.isArray(e) || e.length !== 5 || e.some((x) => !String(x).trim())) return ['faltan las 5 escenas'];
  if (!g.titulo || !g.descripcion) return ['faltan titulo o descripcion'];
  const fallos = [];
  const total = e.reduce((s, x) => s + palabrasDe(x), 0);
  if (total < 80 || total > 150) fallos.push(`el guion tiene ${total} palabras: deben ser unas 105 (cada escena unas 21)`);
  const cortada = e.join(' ').match(/(?:^|\s)(el|la|los|las|un|una|de|del|al|con|por|para|entre|su|sus|y|o)\s*[.!?…](?=\s|$)/i);
  if (cortada) fallos.push(`frase cortada que termina en "${cortada[1]}"`);
  const m = norm([g.titulo, g.ganchoTexto, g.descripcion, ...e].join(' ').replace(CTA, '')).match(SENSIBLE);
  if (m) fallos.push(`prohibido hablar de "${m[0]}": solo musica y trayectoria`);
  return fallos;
};

const escribir = async (art, angulo, viral = false) => {
  let correcciones = '';
  for (let i = 0; i < 4; i++) {
    const r = await pedir([
      {role: 'system', content: 'Eres guionista de videos verticales de 58 segundos del canal Urban Files (musica urbana). Escribes en español dominicano neutro. Respondes solo JSON valido.'},
      {role: 'user', content: `TEXTO FUENTE sobre "${art.titulo}":\n"""\n${art.texto}\n"""\n\nEscribe sobre: ${angulo}. ${viral ? 'Usa las NOTICIAS RECIENTES solo si hablan de ese mismo tema viral; si las usas, di "segun <medio>".' : 'Las NOTICIAS RECIENTES van de la mas nueva a la mas vieja: dale prioridad a la primera. Si traen algo musical nuevo (estreno, gira, concierto, colaboracion, premio, record), empieza por eso y di "segun <medio>".'}\nREGLAS:\n- Usa SOLO hechos del TEXTO FUENTE. No inventes cifras, fechas ni citas.\n- Nunca copies letras de canciones.\n- PROHIBIDO: delitos, juicios, muertes, drogas, armas, violencia, abuso, menores, hijos y salud. Se PUEDEN contar polemicas recientes (parejas, ex, tiraeras, rumores) SOLO citando el medio ("segun ..."), sin afirmar como cierto lo que no este confirmado y sin insultos. NO inventes reacciones, preocupaciones ni polemica que el titular no diga. Nunca cites "YouTube" ni una red social como medio.\n- Exactamente 5 escenas. Video corto: cada escena entre 18 y 23 palabras (unas 105 en total). Las escenas 1, 2 y 3 juntas deben tener cerca del 70 % de las palabras.\n- La primera frase empieza con "¿Sabías que", tiene maximo 14 palabras y nombra al artista.\n- La escena 5 termina exactamente con: ${CTA}\n- Frases completas.\nFormato: {"titulo":"","ganchoTexto":"maximo 6 palabras","descripcion":"2 frases y 5 hashtags del artista, sin #viral ni #fyp","escenas":["","","","",""]}${correcciones ? `\n\nCORRIGE ESTO:\n${correcciones}` : ''}`},
    ], {maxTokens: 1800, temperatura: 0.5 + i * 0.1, json: true}).catch(() => null);
    if (!r) return null;
    const g = limpiarCifras(arreglar(json(r), art.titulo.replace(/\s*\(.*\)$/, ''), art.texto));
    if (!g) { correcciones = 'La respuesta no era JSON valido.'; continue; }
    const fallos = validarUrban(g);
    if (fallos.length) { correcciones = fallos.join('\n'); console.log('  guion rechazado: ' + fallos[0]); continue; }
    const v = await pedir([{role: 'system', content: 'Eres verificador de datos. Respondes solo JSON valido.'}, {role: 'user', content: `TEXTO FUENTE:\n"""\n${art.texto}\n"""\n\nGUION:\n${g.escenas.join('\n').replace(CTA, '')}\n${g.descripcion}\n\nLista solo los HECHOS (nombres, fechas, cifras, sucesos) que NO esten en el TEXTO FUENTE o lo contradigan. Ignora preguntas, saludos, opiniones, adjetivos e invitaciones a compartir. Formato: {"no_respaldadas":[]}`}], {maxTokens: 700, temperatura: 0.1, json: true}).catch(() => null);
    const vj = v && json(v);
    if (!vj || !Array.isArray(vj.no_respaldadas)) return null; // sin verificacion no se produce
    if (vj.no_respaldadas.length) { correcciones = 'Quita o cambia, no estan en la fuente:\n- ' + vj.no_respaldadas.join('\n- '); console.log('  verificador: ' + String(vj.no_respaldadas[0]).slice(0, 120)); continue; }
    return g;
  }
  return null;
};

/** Escenas del video: cada frase tiene su escenario representativo; sale la cara DE QUIEN SE NOMBRA (su ficha), nunca una inventada.
 *  Solo el publico o los fans son relleno generico. */
const AMBIENTES = [
  [/barrio|naci|creci|infancia|comenz|empez|inicio|origen|joven|ciudad natal/, 'ufBarrio'],
  [/estudio|grab|produc|compon|compus|escrib/, 'ufEstudio'],
  [/premio|grammy|galardon|reconocimiento|nominad|gano|trofeo/, 'ufPremio'],
  [/record|lista|billboard|numero uno|ranking|puesto|exito|cifra|ventas/, 'ufListas'],
  [/youtube|spotify|redes|instagram|tiktok|viral|reproduccion|streaming|seguidores|video|internet|plataforma/, 'ufRedes'],
  [/gira|mundial|internacional|paises|europa|estados unidos|espana|mexico|colombia|dominicana|puerto rico|viaj/, 'ufGira'],
  [/disco|album|sencillo|cancion|tema|estreno|lanz|publico su|remix/, 'ufEstreno'],
  [/concierto|estadio|tarima|escenario|presentacion|festival|show|fans|lleno/, 'ufEstadio'],
];
const RELLENO = ['joven-moreno-gen', 'mujer-morena-gen', 'hombre-casual-gen'];
export const escenasUrban = (g) => {
  const nombre = 'uf' + g.slug.replace(/[^a-z0-9]/g, '').slice(0, 20);
  const otros = (g.otros ?? []).filter((o) => o.ficha && o.nombre);
  const base = ['ufEstadio', 'ufEstreno', 'ufRedes', 'ufEstudio', 'ufListas'];
  let ultimoFondo = '';
  const escenas = g.escenas.map((frase, i) => {
    const t = norm(frase);
    const hallados = AMBIENTES.filter(([re]) => re.test(t)).map(([re, f]) => ({f, pos: t.search(re)})).sort((x, y) => x.pos - y.pos).map((x) => x.f);
    const lista = [...new Set([...hallados, base[i % 5], base[(i + 2) % 5]])];
    const invitado = otros.find((o) => t.includes(norm(o.nombre)));
    const fans = /fans|publico|seguidores|gente/.test(t);
    const tomas = Array.from({length: 6}, (_, k) => {
      let fondo = lista[k % lista.length];
      if (fondo === ultimoFondo) fondo = lista[(k + 1) % lista.length];
      ultimoFondo = fondo;
      let sujetos = [];
      if (g.ficha && invitado && (k === 1 || k === 3)) sujetos = [{ficha: g.ficha, x: 150, s: 110}, {ficha: invitado.ficha, x: 390, s: 110}];
      else if (g.ficha && (k === 0 || (k === 2 && i % 2 === 0))) sujetos = [{ficha: g.ficha, x: 270, s: 140}];
      else if (fans && k === 3) sujetos = RELLENO.slice(0, 2).map((f, j) => ({ficha: f, x: 160 + j * 220, s: 100}));
      return {fondo, props: [], sujetos, efectos: k === 0 ? ['flash'] : i === 4 && k % 2 ? ['confeti'] : k === 3 ? ['rayos'] : [], textos: i === 0 && k === 0 ? [String(g.artista).toUpperCase().slice(0, 18)] : []};
    });
    return {tomas};
  });
  return {slug: g.slug, nombre, escenas, qa: {ok: true, fallos: []}, contexto: 'artistas', origenes: ['urban']};
};

const planear = async () => {
  const e = estado(), t = turno();
  const nada = (m) => { console.log('Urban Files: ' + m); salida('tema', ''); };
  const cfg = leer('config/urbanfiles.json', {});
  if (cfg.activo === false) return nada('apagado en config/urbanfiles.json');
  const RP = 'estado/urban-pedidos.json', rp = leer(RP, {pedidos: []});
  const pedido = rp.pedidos.find((p) => (p.intentos ?? 0) < 2);
  if (pedido) { pedido.intentos = (pedido.intentos ?? 0) + 1; fs.mkdirSync('estado', {recursive: true}); fs.writeFileSync(RP, JSON.stringify(rp, null, 2) + '\n'); }
  if (!t && !pedido && process.env.FORZAR !== '1') return nada('todavia no es la primera hora de hoy (9:00 RD)');
  { const sin = leer('estado/sin-tema.json', {}); if (!pedido && process.env.FORZAR !== '1' && Date.now() - (Date.parse(sin.ultimo ?? '') || 0) < 60 * 60_000) return nada('Lo Que No Sabias esta sin cuotas de IA; Urban Files espera para no chocar'); }
  const turnoId = pedido ? `pedido-${pedido.fecha}` : t ?? `forzado-${new Date().toISOString().slice(0, 13)}`;
  const s = e.slots[turnoId] ?? {intentos: 0};
  if (!pedido && s.hecho && process.env.FORZAR !== '1') return nada(`el turno ${turnoId} ya se hizo`);
  if (!pedido && s.intentos >= 3 && process.env.FORZAR !== '1') return nada(`el turno ${turnoId} ya fallo 3 veces; se espera al siguiente`);
  e.slots[turnoId] = {...s, intentos: s.intentos + 1}; guardar(e);
  const {crearArtista} = await import('./artista-pixel.mjs');
  const veces = (a) => e.videos.filter((v) => v.artista === a).length;
  const ultimo = (a) => Math.max(-1, ...e.videos.map((v, i) => (v.artista === a ? i : -1)));
  // los que salieron en los ultimos 6 videos descansan; entre el resto, primero los mas virales en noticias de la semana
  const recientes = new Set(e.videos.slice(-6).map((v) => v.artista));
  const libres = pedido ? [(cfg.artistas ?? []).find((a) => norm(a.nombre) === norm(pedido.artista)) ?? {nombre: pedido.artista, pais: 'latam'}] : (cfg.artistas ?? []).filter((a) => !recientes.has(a.nombre));
  const conNoticias = [];
  for (const a of libres) conNoticias.push({...a, n: await noticias(a.nombre, e.noticiasUsadas ?? [])});
  // PRIORIDAD: Republica Dominicana, Puerto Rico y Latinoamerica (cada turno empieza por uno distinto). USA y otros solo si ellos no traen noticia.
  const turnos = {'-9': ['rd', 'pr', 'latam'], '-15': ['pr', 'rd', 'latam'], '-21': ['rd', 'latam', 'pr']};
  const orden = Object.entries(turnos).find(([k]) => turnoId.endsWith(k))?.[1] ?? ['rd', 'pr', 'latam'];
  const puesto = (a) => (orden.includes(a.pais) ? orden.indexOf(a.pais) : 3);
  const horas = (a) => (a.n.limpias.length ? (Date.now() - (Date.parse(a.n.limpias[0].fecha) || 0)) / 3600_000 : Infinity);
  const grupo = (a) => (horas(a) <= 48 ? 0 : horas(a) < Infinity ? 10 : 20) + puesto(a);
  const artistas = conNoticias.sort((a, b) => grupo(a) - grupo(b) || b.n.viral - a.n.viral || ultimo(a.nombre) - ultimo(b.nombre));
  console.log('Urban Files: mas virales: ' + artistas.slice(0, 5).map((a) => `${a.nombre} (${a.n.viral})`).join(', '));
  for (const a of artistas.slice(0, cfg.motor === '3d' ? 10 : 6)) {  // en 3D se prueban mas: los que aun no tienen ficha se saltan
    console.log('Urban Files: probando con ' + a.nombre);
    // TEMA: un video que YA es viral sobre el artista (nunca Wikipedia). Un pedido del dueno trae su propio tema.
    const vir = pedido ? null : await viralDeArtista(a.nombre, e.viralesUsados ?? [], cfg.viral ?? {});
    if (!pedido && !vir) { console.log(`  ${motivoViral || 'sin video viral'}: se pasa a otro artista`); continue; }
    // sin dibujo propio y parecido no hay video: nunca se usa una cara generica para una persona real
    const as = slugDe(a.nombre);
    let ficha = leer(`personajes-artistas/${as}.json`, null), informe = leer(`estado/artistas/${as}.json`, null);
    if (pedido?.foto || pedido?.detalles || !ficha || !informe?.ok) { const r = await crearArtista(a.nombre, {fotoUrl: pedido?.foto ?? ''}).catch((x) => { console.log('  dibujo: ' + x.message); return null; }); ficha = r?.ficha; informe = r?.informe; }
    if (!ficha || !informe?.ok) { console.log('  sin foto para dibujarlo: el video sale sin cara (nunca una inventada)'); ficha = null; }
    // estilo 3D: el artista sale hecho con SU ficha (piel, pelo, barba, gorra...). Sin ficha se pasa a otro artista (la ficha se hace solo si hay tema viral)
    if (!ficha && cfg.motor === '3d' && !pedido) { console.log('  en 3D el artista sale con su ficha y no la tiene: se pasa a otro artista'); continue; }
    const tema = pedido ? (pedido.tema || 'música') : temaDelViral(vir.titulo, a.nombre);
    if (vir) console.log(`  viral: "${vir.titulo}" (${vir.vistas.toLocaleString('es')} vistas, ${vir.canal}) -> tema: ${tema}`);
    let art = pedido?.escenas ? {titulo: a.nombre, texto: pedido.guion, url: ''} : null;
    const esCancion = !!vir && /video oficial|official (music )?video|videoclip|visualizer|audio oficial/i.test(vir.titulo);
    // FUENTES: el mismo buscador que Lo Que No Sabias (agentes/fuentes-hechos.mjs: Mwmbl/DuckDuckGo/Bing + lector, o Gemini con Google;
    // nunca Wikipedia, videos ni redes) con minimo 2 sitios distintos; si no alcanza, el buscador de paginas de antes.
    let web = [], urls = [];
    if (!pedido?.escenas && vir) {
      const busq = busquedaDelViral(vir.titulo, a.nombre); console.log('  busqueda de fuentes: ' + busq);
      const f = await reunirFuentes({tema: vir.titulo, busqueda: busq}).catch(() => null);
      if (f?.descartar) { console.log(`  ${f.motivo}: se pasa a otro artista`); continue; }
      const sitios = [...new Set((f?.urls ?? []).map((u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }).filter((h) => h && !LETRAS.test(h)))];
      if (f?.texto && sitios.length >= 2) { web = [{dominio: sitios.slice(0, 4).join(', '), url: f.url, texto: f.texto}]; urls = f.urls; }
    }
    if (!pedido?.escenas && !web.length) {
      web = await paginasWeb(vir ? busquedaDelViral(vir.titulo, a.nombre) : `${a.nombre} ${tema}`, 4);
      if (web.length < 2) web = [...web, ...(await paginasWeb(`${a.nombre} ${tema.split(' ').slice(0, 2).join(' ')}`, 4))].filter((x, i, l) => l.findIndex((y) => y.url === x.url) === i).slice(0, 4);
      web = web.filter((x) => !LETRAS.test(x.url ?? ''));
      if (web.length < 2 || web.reduce((s, x) => s + sinDelicados(x.texto).length, 0) < 1500) web = [];
      urls = web.map((x) => x.url).filter(Boolean);
    }
    if (pedido?.tema) { const extra = await noticias(`${a.nombre} ${pedido.tema}`); a.n = {viral: a.n.viral, limpias: [...extra.limpias, ...a.n.limpias].slice(0, 12)}; }
    if (!art) {
      if (!web.length) { console.log('  sin fuentes suficientes (minimo 2 sitios con datos del tema)'); continue; }
      console.log(`  fuentes: ${web.map((x) => x.dominio).join(', ')}`);
      art = {titulo: a.nombre, texto: (vir ? `TEMA VIRAL (solo marca de que hablar; los datos salen de las fuentes de abajo): "${vir.titulo}" (${vir.vistas.toLocaleString('es')} vistas)\n\n` : '') + 'DATOS DE VARIAS PAGINAS sobre ' + a.nombre, url: urls[0] ?? ''};
    }
    if (a.n.limpias.length) art.texto += '\n\nNOTICIAS RECIENTES (titulares y su medio):\n' + a.n.limpias.map((x) => `- ${x.titulo} (medio: ${x.medio}; ${x.fecha.slice(0, 16)})`).join('\n');
    for (const p of web) { const limpio = sinDelicados(p.texto).slice(0, web.length === 1 ? 6000 : 2400); if (limpio.length > 300) art.texto += `\n\n[FUENTE: ${p.dominio}]\n${limpio}`; }
    const hechos = [...Object.values(leer('config/urbanfiles-textos.json', {})), ...e.videos.map((v) => v.texto ?? '')].filter(Boolean);
    art.texto += '\n\nTEMAS YA PUBLICADOS (PROHIBIDO repetirlos):\n' + e.videos.filter((v) => v.artista === a.nombre).map((v) => '- ' + v.titulo).join('\n');
    const g = pedido?.escenas ? {titulo: (pedido.tema || a.nombre).slice(0, 90), ganchoTexto: (pedido.tema || a.nombre).split(' ').slice(0, 6).join(' '), descripcion: pedido.escenas.slice(0, 2).join(' ').slice(0, 280) + ' #' + a.nombre.replace(/[^A-Za-z0-9]/g, '') + ' #UrbanFiles #Reggaeton #MusicaUrbana #Latino', escenas: pedido.escenas} : await escribir(art, vir ? `EL TEMA VIRAL ("${vir.titulo}"): cuenta lo que dicen las fuentes sobre eso (que es, cuando salio, cifras, con quien) y por que la gente lo esta viendo` : pedido?.tema ? `lo que pidio el dueno: ${pedido.tema}` : a.n.limpias.length ? 'LA NOTICIA O POLEMICA MAS RECIENTE y comentada de las NOTICIAS RECIENTES (no la historia vieja de su carrera)' : ANGULOS[(veces(a.nombre) + e.videos.length) % ANGULOS.length], !!vir);
    if (!g) { console.log('  no salio un guion verificado'); continue; }
    if (!pedido?.escenas && (hechos.some((h) => parecido(g.escenas.join(' '), h) > 0.55) || e.videos.some((v) => v.artista === a.nombre && parecido(v.titulo, g.titulo) > 0.6))) { console.log('  tema parecido a uno ya publicado; se pasa a otro'); continue; }
    e.noticiasUsadas = [...(e.noticiasUsadas ?? []), ...a.n.limpias.slice(0, 4).map((x) => x.titulo)].slice(-300);
    if (vir) e.viralesUsados = [...(e.viralesUsados ?? []), vir.id].slice(-300);
    // quien mas se nombra en el guion tambien sale con SU cara (nunca una inventada)
    const otros = [];
    for (const o of cfg.artistas ?? []) {
      if (o.nombre === a.nombre || otros.length >= 2 || !norm(g.escenas.join(' ')).includes(norm(o.nombre))) continue;
      const os = slugDe(o.nombre);
      let f = leer(`personajes-artistas/${os}.json`, null), inf = leer(`estado/artistas/${os}.json`, null);
      if (!f || !inf?.ok) { const r = await crearArtista(o.nombre).catch(() => null); f = r?.ficha; inf = r?.informe; }
      if (!f || !inf?.ok) continue;
      fs.mkdirSync('personajes', {recursive: true});
      fs.writeFileSync(`personajes/uf-${os}.json`, JSON.stringify({...f, slug: `uf-${os}`, epoca: 'artista', aprobado: true}, null, 1) + '\n');
      otros.push({nombre: o.nombre, ficha: `uf-${os}`});
    }
    const slug = `uf-${as}-${crypto.createHash('sha1').update(g.escenas.join('')).digest('hex').slice(0, 5)}`;
    fs.mkdirSync('personajes', {recursive: true});
    if (ficha) fs.writeFileSync(`personajes/uf-${as}.json`, JSON.stringify({...ficha, slug: `uf-${as}`, epoca: 'artista', aprobado: true}, null, 1) + '\n');
    fs.mkdirSync('mexico/guion-auto', {recursive: true});
    fs.writeFileSync(`mexico/guion-auto/${slug}.json`, JSON.stringify({slug, serie: 'urban-files', artista: a.nombre, respaldoViral: vir ? {url: vir.url, titulo: vir.titulo, canal: vir.canal, vistas: vir.vistas, publicado: vir.publicado, consultado: vir.consultado} : null, ficha: ficha ? `uf-${as}` : '', polemica: /polemic|rumor|\bex\b|pareja|tiraera|romance|novi|infidel|divorc/.test(norm(g.titulo + ' ' + g.escenas.join(' '))), titulo: g.titulo, ganchoTexto: g.ganchoTexto, descripcion: g.descripcion, otros, fuentes: urls, escenas: g.escenas}, null, 2) + '\n');
    if (pedido) { fs.writeFileSync(RP, JSON.stringify({pedidos: rp.pedidos.filter((p) => p !== pedido)}, null, 2) + '\n'); }
    e.videos.push({slug, titulo: g.titulo, texto: g.escenas.join(' '), artista: a.nombre, turno: turnoId, estado: 'pendiente', fecha: new Date().toISOString()}); guardar(e);
    return salida('tema', slug);
  }
  if (pedido && pedido.intentos >= 2) { const {avisarTelefono} = await import('./aviso.mjs'); avisarTelefono('alerta', `Urban Files: no pude hacer tu pedido de ${pedido.artista}`, 'No encontre fuentes que lo confirmen o el tema no esta permitido. Prueba con otro enfoque.'); }
  nada('no se logro preparar ningun video en este turno; se reintenta');
};

const [, , cmd, a1, a2] = process.argv;
if (process.argv[1]?.endsWith('urban.mjs')) {
  if (cmd === 'uplan') await planear();
  else if (cmd === 'urevisar') {
    const {revisarVideo} = await import('./fabrica.mjs');
    const r = revisarVideo(`out/serie/lqns-${a1}-subida.mp4`, fs.existsSync('registro.txt') ? fs.readFileSync('registro.txt', 'utf8') : '');
    const fallos = r.fallos.filter((f) => !(f.startsWith('duración') && r.datos.duracion >= 20 && r.datos.duracion <= 75));
    console.log('revision: ' + (fallos.length ? fallos.join('; ') : 'APROBADO (' + r.datos.duracion + ' s)'));
    if (fallos.length) process.exitCode = 1;
  } else if (cmd === 'uentregar') {
    // ENTREGA: el video queda en la pagina de descargas y llega un aviso al telefono. NO se publica en ninguna red.
    const {avisarTelefono} = await import('./aviso.mjs');
    const {spawnSync} = await import('node:child_process');
    const g = leer(`mexico/guion-auto/${a1}.json`, null);
    if (!g || !fs.existsSync(`mexico/dibujados/${a1}/${a1}.mp4`)) { console.log('entrega: falta el video o el guion'); process.exit(1); }
    const RE = 'oficina-salida/urbanfiles/entregas.json';
    const lista = leer(RE, {videos: []}).videos.filter((v) => v.slug !== a1);
    lista.unshift({slug: a1, artista: g.artista, titulo: g.titulo, descripcion: g.descripcion, fuentes: g.fuentes, fecha: new Date().toISOString(), polemica: g.polemica === true});
    // los videos de mas de 14 dias salen de la lista y del repositorio
    for (const v of lista.splice(30).concat(lista.filter((v) => Date.now() - Date.parse(v.fecha) > 14 * 86400_000))) { spawnSync('git', ['rm', '-q', '--ignore-unmatch', `mexico/dibujados/${v.slug}/${v.slug}.mp4`]); const k = lista.indexOf(v); if (k >= 0) lista.splice(k, 1); }
    fs.mkdirSync('oficina-salida/urbanfiles', {recursive: true});
    fs.writeFileSync(RE, JSON.stringify({videos: lista}, null, 2) + '\n');
    const e = estado(), v = e.videos.find((x) => x.slug === a1);
    if (v) { v.estado = 'listo'; e.slots[v.turno] = {...e.slots[v.turno], hecho: true}; guardar(e); }
    avisarTelefono('listo', `Urban Files: video de ${g.artista}`, `${g.titulo}\nDescarga y copia la descripcion: https://geurii.github.io/nube/urban.html`);
    console.log('entrega lista: ' + a1);
  } else if (cmd === 'uhecho') {
    const e = estado(), v = e.videos.find((x) => x.slug === a1);
    if (v) { v.estado = a2; if (a2 === 'listo') e.slots[v.turno] = {...e.slots[v.turno], hecho: true}; guardar(e); }
  }
}
