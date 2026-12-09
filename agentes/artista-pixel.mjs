// ARTISTA EN PIXEL ART, lo mas parecido posible y SIN la cadena generica de todos:
//   node agentes/artista-pixel.mjs "Nombre del artista" [--rasgos archivo.json]
//   1. Busca al artista en Wikipedia y toma su foto principal (solo para MIRAR su aspecto; la foto NO se guarda en el repositorio).
//   2. Un modelo con vision describe SOLO lo visible: piel, pelo, barba, gafas, gorra, aretes, tatuajes, cadena y colgante, ropa y forma de la cara.
//   3. El color real de la piel se MIDE en la foto (no solo se confia en la descripcion) y se mezcla.
//   4. Los rasgos se traducen a la ficha de pixel art con SOLO los accesorios que ese artista lleva (antes todos heredaban la misma cadena dorada).
//   5. Control de calidad: rasgos validos, el dibujo se pinta sin error y el color de piel dibujado coincide con el medido. Deja un PNG de vista previa.
// Salida: personajes-artistas/<slug>.json (ficha), estado/artistas/<slug>.json (rasgos y fuentes) y estado/artistas/<slug>.png (vista previa).
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {confirmados} from './detalles.mjs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const UA = 'FabricaDeVideos/1.0 (fichas de personajes en pixel art)';
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const slugDe = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const hexOk = (h) => /^#[0-9a-fA-F]{6}$/.test(String(h ?? ''));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------------------------------------------------------------- vocabulario que el dibujo (busto) entiende
export const VOCAB = {
  pelo: ['calvo', 'rapado', 'fade', 'corto', 'copete', 'lineup', 'rizado', 'rizos', 'rizoCorto', 'rizoLineup', 'locs', 'locsAtras', 'trenzas', 'pompa'],
  barba: ['nada', 'sombra', 'fina', 'perfilada', 'chiva', 'candado', 'llena', 'larga'],
  gafas: ['no', 'redondas', 'cuadradas', 'negras', 'oscuras', 'espejo'],
  gorra: ['no', 'gorra', 'gorraBandana', 'pava', 'negra'],
  aretes: ['no', 'oro', 'plata'],
  cadena: ['no', 'fina', 'cubana', 'tenis'],
  metal: ['oro', 'plata'],
  cara: ['ancha', 'normal', 'alargada'],
  mandibula: ['fuerte', 'normal', 'suave'],
  genero: ['hombre', 'mujer'],
  nariz: ['fina', 'normal', 'ancha'], cejas: ['finas', 'normales', 'gruesas'], ojos: ['pequenos', 'normales', 'grandes'], separacionOjos: ['cerca', 'normal', 'lejos'],
  simbolo: ['ninguno', 'diablo', 'hoja', 'corona', 'estrella', 'calavera', 'cruz', 'corazon', 'rayo', 'llama', 'alas', 'dado'],
};
// Simbolos confirmados por el dueno (colgante de su cadena). Se aplican por nombre, sin depender de la foto.
const SIMBOLOS_CONOCIDOS = [[/^anuel/, 'diablo'], [/^jon-?z/, 'hoja']];
// Rasgos confirmados por el dueno: mandan sobre lo que vea la IA en la foto.
const CONFIRMADOS = [[/^karol-g/, {peloColor: '#e9c873'}]];
const PEINADO_DE = {'karol-g': 'ondulado', 'cardi-b': 'liso', 'natti-natasha': 'cola', tokischa: 'corto', shakira: 'rizado', 'young-miko': 'corto', 'taylor-swift': 'ondulado', 'billie-eilish': 'corto', 'yailin-la-mas-viral': 'cola', 'la-perversa': 'rizado'};
const elige = (v, lista, d) => (lista.includes(v) ? v : d);

/** Normaliza y VALIDA los rasgos (venga del modelo o de un archivo): lo raro se corrige a un valor seguro, nunca rompe el dibujo. */
export const normalizarRasgos = (r = {}) => {
  const o = {
    genero: elige(r.genero, VOCAB.genero, 'hombre'),
    piel: hexOk(r.piel) ? r.piel : null,
    pelo: elige(r.pelo_estilo ?? r.pelo, VOCAB.pelo, 'corto'),
    peloColor: hexOk(r.pelo_color ?? r.peloColor) ? (r.pelo_color ?? r.peloColor) : '#1a1410',
    barba: elige(r.barba, VOCAB.barba, 'nada'),
    gafas: elige(r.gafas, VOCAB.gafas, 'no'),
    gorra: elige(r.gorra, VOCAB.gorra, 'no'),
    gorraColor: hexOk(r.gorra_color ?? r.gorraColor) ? (r.gorra_color ?? r.gorraColor) : '#202830',
    capucha: r.capucha === true,
    aretes: elige(r.aretes, VOCAB.aretes, 'no'),
    aros: r.aros === true,
    tatuajesCuello: r.tatuajes_cuello === true || r.tatuajesCuello === true,
    tatuajesCara: r.tatuajes_cara === true || r.tatuajesCara === true,
    tatuajesBrazos: r.tatuajes_brazos === true || r.tatuajesBrazos === true,
    cadena: elige(r.cadena, VOCAB.cadena, 'no'),
    metal: elige(r.cadena_metal ?? r.metal, VOCAB.metal, 'oro'),
    colgante: r.colgante === true,
    simbolo: elige(r.simbolo, VOCAB.simbolo, 'ninguno'),
    nariz: elige(r.nariz, VOCAB.nariz, 'normal'), cejas: elige(r.cejas, VOCAB.cejas, 'normales'), ojos: elige(r.ojos, VOCAB.ojos, 'normales'), separacionOjos: elige(r.separacion_ojos ?? r.separacionOjos, VOCAB.separacionOjos, 'normal'),
    ojosColor: hexOk(r.ojos_color ?? r.ojosColor) ? (r.ojos_color ?? r.ojosColor) : null,
    ropa: hexOk(r.ropa_color ?? r.ropa) ? (r.ropa_color ?? r.ropa) : '#2a3040',
    cara: elige(r.cara, VOCAB.cara, 'normal'),
    mandibula: elige(r.mandibula, VOCAB.mandibula, 'normal'),
    confianza: Number.isFinite(Number(r.confianza)) ? Math.max(0, Math.min(1, Number(r.confianza))) : 0.5,
  };
  return o;
};

// ---------------------------------------------------------------- colores y rampas
const rampaPiel = (hex) => { const b = rgb(hex), b3 = [0.26, 0.46, 0.7, 0.94].map((f) => b.map((v) => v * f)); return [...b3, mezcla(b, [255, 240, 224], 0.2), mezcla(b, [255, 240, 224], 0.4)].map(aHex); };
const rampaPelo = (hex) => { const b = rgb(hex); return [b.map((v) => v * 0.3), b.map((v) => v * 0.62), b, mezcla(b, [255, 255, 255], 0.28)].map(aHex); };
const rampaRopa = (hex) => { const b = rgb(hex); return [0.22, 0.45, 0.72, 1, 1.28].map((f) => aHex(b.map((v) => v * f))); };

/** Traduce los rasgos a una ficha para escenas14.mjs (lookDeFicha). Solo lleva los accesorios que el artista tiene. */
export const rasgosAFicha = (nombre, rasgos, pielFinal) => {
  const r = rasgos, mujer = r.genero === 'mujer';
  const ancho = {ancha: 1.1, normal: 1, alargada: 0.9}[r.cara], alto = {ancha: 0.98, normal: 1.02, alargada: 1.1}[r.cara], mand = {fuerte: 0.38, normal: 0.48, suave: 0.6}[r.mandibula];
  const plata = r.metal === 'plata';
  const hn = createHash('sha1').update(String(nombre)).digest(); const v = (k) => hn[k] / 255; // 0..1 estable por nombre
  const busto = {
    cadena: r.cadena === 'no' ? false : r.cadena === 'fina' ? true : r.cadena, plata, colgante: r.simbolo && r.simbolo !== 'ninguno' ? r.simbolo : r.colgante, aretes: r.aretes !== 'no', aretesPlata: r.aretes === 'plata', aros: r.aros,
    tatuajes: r.tatuajesBrazos || r.tatuajesCuello || r.tatuajesCara, tatuCuello: r.tatuajesCuello, tatuCara: r.tatuajesCara, liso: true, serio: false,
    piel: rampaPiel(pielFinal), pelo: r.pelo, barba: r.barba, gafas: r.gafas === 'no' ? false : r.gafas, capucha: r.capucha,
    ...(r.gorra !== 'no' ? {gorro: r.gorra, capColor: rampaPelo(r.gorraColor)} : {}), uniforme: rampaRopa(r.ropa), peloColor: rampaPelo(r.peloColor),
    cara: {ancho: ancho * (0.96 + v(1) * 0.08), alto: alto * (0.97 + v(2) * 0.06), mandibula: mand * (0.92 + v(3) * 0.16), ojo: {pequenos: 0.84, normales: 0.95, grandes: 1.08}[r.ojos] * (0.95 + v(4) * 0.1), sep: {cerca: 0.88, normal: 1, lejos: 1.12}[r.separacionOjos] * (0.97 + v(5) * 0.06), nariz: {fina: 0.82, normal: 1, ancha: 1.2}[r.nariz] * (0.94 + v(6) * 0.12), ceja: {finas: 0.75, normales: 1, gruesas: 1.25}[r.cejas] * (0.95 + v(7) * 0.1)},
    ...(r.ojosColor ? {ojoColor: rgb(r.ojosColor)} : {}),
    cejaColor: rgb(rampaPelo(r.peloColor)[1]),
    ...(mujer ? {mujer: true, peinado: r.peinado ?? PEINADO_DE[slugDe(nombre)] ?? ['liso', 'ondulado', 'rizado', 'corto', 'cola'][hn[8] % 5], peloMujer: rampaPelo(r.peloColor), labios: true, pestanas: true} : {}),
  };
  return {slug: slugDe(nombre), descripcion: `${nombre} en pixel art (rasgos tomados de su foto publica; solo los accesorios que lleva)`, base: 'OTRO', epoca: 'artista', fotos: [], notas: 'persona real y publica: caricatura en pixel art; sin acusaciones ni hechos no verificados', aprobado: true, busto};
};

// ---------------------------------------------------------------- Wikipedia: texto y foto principal
const pedir = async (url, opciones = {}) => fetch(url, {headers: {'User-Agent': UA, ...(opciones.headers ?? {})}, signal: AbortSignal.timeout(25000)});
export const buscarArtista = async (nombre) => {
  const b = await (await pedir(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(nombre)}&srlimit=1&format=json`)).json();
  const titulo = b.query?.search?.[0]?.title; if (!titulo) return null;
  const j = await (await pedir(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=640&redirects=1&format=json&titles=${encodeURIComponent(titulo)}`)).json();
  const p = Object.values(j.query?.pages ?? {})[0];
  return {titulo: p?.title ?? titulo, resumen: String(p?.extract ?? '').slice(0, 1200), foto: p?.thumbnail?.source ?? null, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent((p?.title ?? titulo).replace(/ /g, '_'))};
};
const bajarFoto = async (url, destino) => { const r = await pedir(url); if (!r.ok) throw new Error('foto ' + r.status); const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 4000 || buf.length > 3_000_000) throw new Error('foto de tamaño raro'); fs.writeFileSync(destino, buf); return buf; };

/** Color de piel MEDIDO en la foto (zona de mejillas/frente de un retrato centrado). Devuelve [r,g,b] o null. */
export const medirPiel = (rutaFoto) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', rutaFoto, '-vf', 'crop=iw*0.16:ih*0.12:iw*0.42:ih*0.30,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {encoding: 'buffer', timeout: 30000});
  return r.status === 0 && r.stdout.length >= 3 ? [r.stdout[0], r.stdout[1], r.stdout[2]] : null;
};

// ---------------------------------------------------------------- modelo con vision
const PROMPT_VISION = `Mira la foto de esta persona publica y describe SOLO lo que se VE (aspecto fisico y accesorios). No intentes adivinar quien es. Responde SOLO JSON con estas claves exactas:
{"genero":"hombre|mujer","piel":"#rrggbb (color medio de la piel de la cara a plena luz)","pelo_estilo":"${VOCAB.pelo.join('|')}","pelo_color":"#rrggbb","barba":"${VOCAB.barba.join('|')}","gafas":"${VOCAB.gafas.join('|')}","gorra":"${VOCAB.gorra.join('|')}","gorra_color":"#rrggbb","capucha":true|false,"aretes":"${VOCAB.aretes.join('|')}","aros":true|false,"tatuajes_cuello":true|false,"tatuajes_cara":true|false,"tatuajes_brazos":true|false,"cadena":"${VOCAB.cadena.join('|')}","cadena_metal":"oro|plata","nariz":"fina|normal|ancha","cejas":"finas|normales|gruesas","ojos":"pequenos|normales|grandes","separacion_ojos":"cerca|normal|lejos","ojos_color":"#rrggbb","colgante":true|false,"simbolo":"${VOCAB.simbolo.join('|')}","ropa_color":"#rrggbb (color de la prenda de arriba)","cara":"ancha|normal|alargada","mandibula":"fuerte|normal|suave","confianza":0.0-1.0}
Para simbolo: solo si este artista es ampliamente conocido por un emblema, apodo o logo que encaje en la lista, si no estas seguro pon ninguno. Si algo no se ve, pon el valor mas neutro ("no", false). No inventes accesorios que no se vean.`;
const PROVEEDORES_VISION = [
  {nombre: 'Groq', base: 'https://api.groq.com/openai/v1', clave: 'GROQ_API_KEY', modelos: []},
  {nombre: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', clave: 'GEMINI_API_KEY', modelos: ['gemini-flash-latest']},
  {nombre: 'NVIDIA', base: 'https://integrate.api.nvidia.com/v1', clave: 'NVIDIA_API_KEY', modelos: []},
  {nombre: 'OpenRouter', base: 'https://openrouter.ai/api/v1', clave: 'OPENROUTER_API_KEY', modelos: [], soloGratis: true},
];
// los nombres de modelos cambian y los viejos se apagan: cada vez se le pregunta al proveedor que modelos con vision tiene hoy
const ES_VISION = /vision|scout|maverick|pixtral|[-_]vl|llava|gemini.*flash|gemma-3|llama-4|gpt-4o|mistral-small-3|mistral-medium-3|phi-4-multimodal|kimi.*vl/i, NO_VISION = /embed|whisper|tts|guard|imagen|veo|live|audio|rerank|image-generation|preview-tts|lite-preview/i;
const modelosVision = async (p, llave) => {
  const lista = [...p.modelos];
  try {
    const r = await fetch(p.base + '/models', {headers: {Authorization: 'Bearer ' + llave}, signal: AbortSignal.timeout(20000)});
    if (r.ok) { const j = await r.json(); const ids = (j.data ?? j.models ?? []).map((m) => String(m.id ?? m.name ?? '').replace(/^models\//, '')).filter((id) => id && ES_VISION.test(id) && !NO_VISION.test(id) && (!p.soloGratis || /:free$/.test(id))); for (const id of ids) if (!lista.includes(id)) lista.push(id); }
  } catch { /* se usan los fijos */ }
  return lista.slice(0, 5);
};
export const describirFoto = async (buf, nota = console.log) => {
  const url = 'data:image/jpeg;base64,' + buf.toString('base64');
  for (const p of PROVEEDORES_VISION) {
    const llave = (process.env[p.clave] ?? '').trim(); if (!llave) continue;
    const modelos = await modelosVision(p, llave); nota('  visión ' + p.nombre + ': modelos ' + (modelos.join(', ') || 'ninguno'));
    for (const modelo of modelos) for (let intento = 1; intento <= 3; intento++) {
      try {
        const r = await fetch(p.base + '/chat/completions', {method: 'POST', headers: {Authorization: 'Bearer ' + llave, 'Content-Type': 'application/json'}, signal: AbortSignal.timeout(60000),
          body: JSON.stringify({model: modelo, temperature: 0.1, max_tokens: 900, messages: [{role: 'user', content: [{type: 'text', text: PROMPT_VISION}, {type: 'image_url', image_url: {url}}]}]})});
        if (!r.ok) { const c = (await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 120); nota('  visión ' + p.nombre + '/' + modelo + ': ' + r.status + ' ' + c); if ((r.status === 429 || r.status === 503) && intento < 3) { await new Promise((x) => setTimeout(x, 20000)); continue; } break; }
        const t = (await r.json()).choices?.[0]?.message?.content ?? '';
        const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
        if (j && typeof j === 'object') { nota('  visión: ' + p.nombre + '/' + modelo + ' describió la foto'); return {rasgos: j, fuente: p.nombre + '/' + modelo}; }
      } catch (e) { nota('  visión ' + p.nombre + '/' + modelo + ': ' + String(e.message ?? e).slice(0, 80)); if (intento < 3) { await new Promise((x) => setTimeout(x, 10000)); continue; } break; }
    }
  }
  return null;
};

// ---------------------------------------------------------------- dibujo y control de calidad
const vistaPrevia = async (ficha, destino) => {
  const base = path.resolve('src/components/fondos');
  const {lienzo, W, H} = await import(pathToFileURL(path.join(base, 'olmecas.mjs')).href);
  const {validarToma, pintarToma} = await import(pathToFileURL(path.join(base, 'escenas14.mjs')).href);
  const fichas = {[ficha.slug]: ficha};
  const toma = validarToma({fondo: {tipo: 'liso', color: [36, 40, 60]}, sujetos: [{ficha: ficha.slug, x: 270, y: 380, s: 200}]}, {fichas}).toma;
  const d = new Uint8ClampedArray(W * H * 4); pintarToma(lienzo(d), 0.6, toma, fichas);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-vf', 'crop=540:760:0:0,scale=iw*0.8:ih*0.8:flags=neighbor', destino], {input: Buffer.from(d.buffer), timeout: 60000});
  // piel dibujada: promedio de la zona de mejillas del propio dibujo (cara centrada en 270,380)
  let sr = 0, sg = 0, sb = 0, n = 0; for (let y = 372; y < 392; y++) for (let x = 246; x < 294; x++) { const i = (y * W + x) * 4; sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++; }
  return {ok: r.status === 0 && fs.existsSync(destino), pielDibujada: [sr / n, sg / n, sb / n]};
};

export const crearArtista = async (nombre, {rasgosArchivo = null, nota = console.log, fotoUrl = ''} = {}) => {
  const slug = slugDe(nombre); if (!slug) throw new Error('nombre vacío');
  fs.mkdirSync('personajes-artistas', {recursive: true}); fs.mkdirSync('estado/artistas', {recursive: true});
  const informe = {nombre, slug, fecha: new Date().toISOString(), fuentes: [], avisos: []};
  const art = fotoUrl ? {url: fotoUrl, foto: fotoUrl} : await buscarArtista(nombre).catch(() => null);
  if (art) informe.fuentes.push(art.url);
  let crudos = null, tmp = null, pielMedida = null;
  if (rasgosArchivo) { crudos = JSON.parse(fs.readFileSync(rasgosArchivo, 'utf8')); informe.origenRasgos = 'archivo'; }
  else if (art?.foto) {
    tmp = path.join(process.env.TEMP ?? '/tmp', `artista-${slug}.jpg`);
    try { const buf = await bajarFoto(art.foto, tmp); pielMedida = medirPiel(tmp); const v = await describirFoto(buf, nota); if (v) { crudos = v.rasgos; informe.origenRasgos = v.fuente; } } catch (e) { informe.avisos.push('foto: ' + String(e.message ?? e).slice(0, 100)); }
  } else informe.avisos.push('Wikipedia no tiene foto principal de este artista');
  if (!crudos) { informe.avisos.push('no hubo descripcion de la foto: se usan rasgos neutros SIN accesorios (confianza baja)'); crudos = {confianza: 0.1}; informe.origenRasgos = 'neutro'; }
  const rasgos = normalizarRasgos(crudos);
  for (const [re, datos] of CONFIRMADOS) if (re.test(slug)) Object.assign(rasgos, datos);
  Object.assign(rasgos, confirmados(slug)); // correcciones del dueno
  if (confirmados(slug).piel) pielMedida = null;
  const conocido = SIMBOLOS_CONOCIDOS.find(([re]) => re.test(slug)); rasgos.simbolo = conocido ? conocido[1] : 'ninguno'; // los simbolos solo salen de la lista confirmada por el dueno: el modelo no inventa emblemas de personas reales
  if (rasgos.simbolo !== 'ninguno') { rasgos.colgante = true; if (rasgos.cadena === 'no') rasgos.cadena = 'cubana'; }
  // piel: la descripcion del modelo se contrasta con el color medido en la foto
  let pielFinal = rasgos.piel ?? (pielMedida ? aHex(pielMedida) : '#b9825a');
  if (rasgos.piel && pielMedida) { const d = dist(rgb(rasgos.piel), pielMedida); pielFinal = d < 70 ? aHex(mezcla(rgb(rasgos.piel), pielMedida, 0.5)) : rasgos.piel; informe.pielDistanciaModeloFoto = Math.round(d); }
  const ficha = rasgosAFicha(nombre, rasgos, pielFinal);
  // CONTROL DE CALIDAD
  const fallos = [];
  const v = await vistaPrevia(ficha, `estado/artistas/${slug}.png`).catch((e) => ({ok: false, error: String(e.message ?? e)}));
  if (!v.ok) fallos.push('el dibujo no se pudo pintar: ' + (v.error ?? ''));
  else { const dp = dist(v.pielDibujada, rgb(pielFinal)); informe.pielDibujadaDistancia = Math.round(dp); if (dp > 95) informe.avisos.push(`el color medido en la zona de las mejillas del dibujo difiere (${Math.round(dp)}): normal con barba, gafas o tatuajes en esa zona`); }
  if (informe.origenRasgos === 'neutro') fallos.push('sin descripcion de la foto: dibujo generico, hay que reintentar');
  if (ficha.busto.cadena && ficha.busto.cadena !== false && rasgos.cadena === 'no') fallos.push('cadena puesta sin que el artista la lleve');
  informe.rasgos = rasgos; informe.pielFinal = pielFinal; informe.confianza = rasgos.confianza; informe.fallos = fallos; informe.ok = fallos.length === 0;
  fs.writeFileSync(`personajes-artistas/${slug}.json`, JSON.stringify(ficha, null, 1) + '\n');
  fs.writeFileSync(`estado/artistas/${slug}.json`, JSON.stringify(informe, null, 2) + '\n');
  if (tmp) fs.rmSync(tmp, {force: true});
  return {ficha, informe};
};

if (process.argv[1]?.endsWith('artista-pixel.mjs')) {
  const args = process.argv.slice(2), i = args.indexOf('--rasgos'), archivo = i >= 0 ? args[i + 1] : null;
  const nombres = args.filter((a, k) => !a.startsWith('--') && (i < 0 || k !== i + 1));
  for (const n of nombres) {
    const {informe} = await crearArtista(n, {rasgosArchivo: archivo});
    console.log(`${informe.ok ? 'OK ' : 'REVISAR'} ${n}: origen ${informe.origenRasgos} · confianza ${informe.confianza} · accesorios: cadena ${informe.rasgos.cadena}${informe.rasgos.colgante ? '+colgante' : ''}, aretes ${informe.rasgos.aretes}, gafas ${informe.rasgos.gafas}, gorra ${informe.rasgos.gorra}, tatuajes ${[informe.rasgos.tatuajesCuello && 'cuello', informe.rasgos.tatuajesCara && 'cara', informe.rasgos.tatuajesBrazos && 'brazos'].filter(Boolean).join('/') || 'no'}${informe.fallos.length ? ' · FALLOS: ' + informe.fallos.join('; ') : ''}${informe.avisos.length ? ' · avisos: ' + informe.avisos.join('; ') : ''}`);
  }
}
