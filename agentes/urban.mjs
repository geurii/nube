// URBAN FILES AUTOMATICO: 3 videos al dia (9:00, 15:00 y 21:00 de Republica Dominicana) sobre la CARRERA MUSICAL de artistas urbanos.
// POR SEGURIDAD (no hay nadie revisando): nada de delitos, juicios, muertes, drogas, armas, parejas, rumores ni peleas. Solo musica y trayectoria,
// con hechos que esten en Wikipedia y verificados por una segunda IA. Ante la duda no se publica.
// Uso: node agentes/urban.mjs uplan | urevisar <slug> | uhecho <slug> <publicado|fallido>
import fs from 'node:fs';
import crypto from 'node:crypto';
import {pedirIA} from './ia-paciente.mjs';
import {validarGuion, CTA, slugDe} from './temas-auto.mjs';

const RUTA = 'oficina-salida/urbanfiles/estado.json';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const estado = () => ({videos: [], slots: {}, ...leer(RUTA, {})});
const guardar = (e) => { fs.mkdirSync('oficina-salida/urbanfiles', {recursive: true}); fs.writeFileSync(RUTA, JSON.stringify(e, null, 2) + '\n'); };
const salida = (k, v) => { console.log(`${k}=${v}`); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const SENSIBLE = /\b(arrest\w*|detenid\w*|detencion|carcel|prision|preso|condena\w*|juicio|demand\w*|denunci\w*|acus\w*|delito\w*|crimen\w*|criminal\w*|fiscal\w*|tribunal|juez|policia\w*|fbi|drog\w*|cocaina|marihuana|narco\w*|arma\w*|pistola|disparo\w*|tiroteo|balacera|asesin\w*|homicid\w*|muert\w*|murio|falleci\w*|suicid\w*|violen\w*|agresi\w*|golpe\w*|abus\w*|sexual\w*|acoso|pareja|novi[oa]\w*|romance|matrimonio|casad\w*|divorc\w*|infidel\w*|embaraz\w*|hij[oa]s?|rumor\w*|polemic\w*|controversi\w*|tiraera|enemist\w*|rivalidad|escandalo\w*|menor(es)? de edad|enfermedad|depresion|adiccion\w*|pandilla\w*|extorsi\w*|fraude|estafa\w*|evasion|impuestos)\b/;
export const esSensible = (t) => SENSIBLE.test(norm(t));

const HORAS_RD = [9, 15, 21];
const turno = () => { const rd = new Date(Date.now() - 4 * 3600_000), h = rd.getUTCHours(); const pasados = HORAS_RD.filter((x) => x <= h); return pasados.length ? `${rd.toISOString().slice(0, 10)}-${pasados.at(-1)}` : null; };

const articulo = async (titulo) => {
  const r = await fetch(`https://es.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(titulo)}`, {headers: {'User-Agent': 'UrbanFilesBot/1.0'}, signal: AbortSignal.timeout(20000)});
  const p = Object.values((await r.json()).query?.pages ?? {})[0];
  if (!p || p.missing !== undefined) return null;
  // se quitan enteras las oraciones con temas delicados: el guionista ni las ve
  const texto = String(p.extract ?? '').split(/\n==+ *(?:Véase también|Referencias|Notas|Enlaces externos|Controversias|Polémicas|Problemas legales|Vida personal)/i)[0]
    .split(/(?<=[.!?])\s+|\n+/).filter((o) => o.trim() && !o.startsWith('=') && !esSensible(o)).join(' ').slice(0, 7000);
  return texto.length >= 1200 ? {titulo: p.title, texto, url: 'https://es.wikipedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_'))} : null;
};
const json = (r) => { try { return JSON.parse(r.texto.slice(r.texto.indexOf('{'), r.texto.lastIndexOf('}') + 1)); } catch { return null; } };
const pedir = (m, o) => pedirIA(m, o, {esperas: 2, pausaMs: 60_000});
const ANGULOS = ['como empezo en la musica', 'la cancion o el disco que lo hizo conocido', 'colaboraciones que marcaron su carrera', 'premios, records y cifras de su musica', 'un dato poco conocido de su trayectoria musical'];

export const validarUrban = (g, texto) => {
  const fallos = validarGuion(g, texto);
  if (fallos.length) return fallos;
  const todo = [g.titulo, g.ganchoTexto, g.descripcion, ...g.escenas].join(' ');
  const m = norm(todo).match(SENSIBLE);
  if (m) fallos.push(`prohibido hablar de "${m[0]}": solo musica y trayectoria`);
  return fallos;
};

const escribir = async (art, angulo) => {
  let correcciones = '';
  for (let i = 0; i < 4; i++) {
    const r = await pedir([
      {role: 'system', content: 'Eres guionista de videos verticales de 58 segundos del canal Urban Files (musica urbana). Escribes en español dominicano neutro. Respondes solo JSON valido.'},
      {role: 'user', content: `TEXTO FUENTE sobre "${art.titulo}":\n"""\n${art.texto}\n"""\n\nEscribe sobre: ${angulo}.\nREGLAS:\n- Usa SOLO hechos del TEXTO FUENTE. No inventes cifras, fechas ni citas.\n- PROHIBIDO: delitos, juicios, muertes, drogas, armas, vida amorosa o familiar, rumores, peleas. Solo musica y carrera.\n- Exactamente 5 escenas. Entre 130 y 142 palabras en total. Las escenas 1, 2 y 3 juntas deben tener cerca del 70 % de las palabras.\n- La primera frase empieza con "¿Sabías que", tiene maximo 14 palabras y nombra al artista.\n- La escena 5 termina exactamente con: ${CTA}\n- Frases completas.\nFormato: {"titulo":"","ganchoTexto":"maximo 6 palabras","descripcion":"2 frases y 5 hashtags del artista, sin #viral ni #fyp","escenas":["","","","",""]}${correcciones ? `\n\nCORRIGE ESTO:\n${correcciones}` : ''}`},
    ], {maxTokens: 1800, temperatura: 0.5 + i * 0.1, json: true}).catch(() => null);
    if (!r) return null;
    const g = json(r);
    if (!g) { correcciones = 'La respuesta no era JSON valido.'; continue; }
    const fallos = validarUrban(g, art.texto);
    if (fallos.length) { correcciones = fallos.join('\n'); console.log('  guion rechazado: ' + fallos[0]); continue; }
    const v = await pedir([{role: 'system', content: 'Eres verificador de datos. Respondes solo JSON valido.'}, {role: 'user', content: `TEXTO FUENTE:\n"""\n${art.texto}\n"""\n\nGUION:\n${g.escenas.join('\n')}\n${g.descripcion}\n\nLista cada afirmacion que NO este respaldada por el TEXTO FUENTE o lo contradiga. Formato: {"no_respaldadas":[]}`}], {maxTokens: 700, temperatura: 0.1, json: true}).catch(() => null);
    const vj = v && json(v);
    if (!vj || !Array.isArray(vj.no_respaldadas)) return null; // sin verificacion no se produce
    if (vj.no_respaldadas.length) { correcciones = 'Quita o cambia, no estan en la fuente:\n- ' + vj.no_respaldadas.join('\n- '); console.log('  verificador: ' + String(vj.no_respaldadas[0]).slice(0, 120)); continue; }
    return g;
  }
  return null;
};

/** Escenas del video: el artista (su ficha) en lugares y con objetos que van con lo que dice cada frase. */
const AMBIENTES = [[/disco|album|sencillo|grab|estudio|produc/, 'corcho', 'vinilo'], [/concierto|gira|tarima|escenario|presenta|festival/, 'escenario', 'microfono'], [/premio|record|millon|lista|billboard|numero|grammy|exito/, 'escenario', 'vinilo'],
  [/barrio|naci|creci|infancia|comenz|empez|inicio/, 'barrioNoche', 'microfono'], [/video|youtube|redes|internet|plataforma/, 'discoteca', 'celular'], [/mundo|internacional|europa|estados unidos|viaj/, 'ciudadNoche', 'avion'], [/radio|television|programa|pelicula/, 'residencial', 'tele'], [/colabor|junto|remix|con /, 'discoteca', 'microfono']];
export const escenasUrban = (g) => {
  const ficha = g.ficha, nombre = 'uf' + g.slug.replace(/[^a-z0-9]/g, '').slice(0, 20);
  const base = [['discoteca', 'microfono'], ['escenario', 'microfono'], ['ciudadNoche', 'vinilo'], ['barrioNoche', 'microfono']];
  const escenas = g.escenas.map((frase, i) => {
    const t = norm(frase);
    const hallados = AMBIENTES.filter(([re]) => re.test(t)).map(([, f, p]) => [f, p]);
    const lista = [...hallados, base[i % 4], base[(i + 1) % 4]];
    const tomas = Array.from({length: 4}, (_, k) => {
      const [fondo, prop] = lista[k % lista.length];
      const conArtista = k % 2 === 0 || !hallados.length; // alterna: artista / objeto del que se habla
      return {fondo, props: conArtista ? [] : [{tipo: prop}, {tipo: prop === 'vinilo' ? 'microfono' : 'vinilo', x: 420, y: 330, s: 90}], sujetos: conArtista ? [{ficha, x: k % 4 === 0 ? 270 : 220 + (i % 2) * 100, s: k === 0 ? 145 : 125}] : [], efectos: i === 4 ? ['confeti'] : k === 0 && i === 0 ? ['flash'] : !conArtista ? [k % 4 === 1 ? 'rayos' : 'confeti'] : [], textos: i === 0 && k === 0 ? [String(g.artista).toUpperCase().slice(0, 18)] : []};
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
  // con publicar=false solo se hacen videos cuando se pide una prueba a mano
  if (cfg.publicar !== true && process.env.GITHUB_EVENT_NAME !== 'push') return nada('publicar=false: no se producen videos (cambialo a true en config/urbanfiles.json)');
  if (!t && process.env.FORZAR !== '1') return nada('todavia no es la primera hora de hoy (9:00 RD)');
  const turnoId = t ?? `forzado-${new Date().toISOString().slice(0, 13)}`;
  const s = e.slots[turnoId] ?? {intentos: 0};
  if (s.hecho && process.env.FORZAR !== '1') return nada(`el turno ${turnoId} ya se hizo`);
  if (s.intentos >= 3) return nada(`el turno ${turnoId} ya fallo 3 veces; se espera al siguiente`);
  e.slots[turnoId] = {...s, intentos: s.intentos + 1}; guardar(e);
  const {crearArtista} = await import('./artista-pixel.mjs');
  const veces = (a) => e.videos.filter((v) => v.artista === a).length;
  const ultimo = (a) => Math.max(-1, ...e.videos.map((v, i) => (v.artista === a ? i : -1)));
  const artistas = [...(cfg.artistas ?? [])].sort((a, b) => ultimo(a.nombre) - ultimo(b.nombre));
  for (const a of artistas.slice(0, 5)) {
    console.log('Urban Files: probando con ' + a.nombre);
    const art = await articulo(a.wikipedia).catch(() => null);
    if (!art) { console.log('  sin articulo utilizable'); continue; }
    // sin dibujo propio y parecido no hay video: nunca se usa una cara generica para una persona real
    const as = slugDe(a.nombre);
    let ficha = leer(`personajes-artistas/${as}.json`, null), informe = leer(`estado/artistas/${as}.json`, null);
    if (!ficha || !informe?.ok) { const r = await crearArtista(a.nombre).catch((x) => { console.log('  dibujo: ' + x.message); return null; }); ficha = r?.ficha; informe = r?.informe; }
    if (!ficha || !informe?.ok) { console.log('  no se pudo dibujar al artista; se pasa a otro'); continue; }
    const g = await escribir(art, ANGULOS[(veces(a.nombre) + e.videos.length) % ANGULOS.length]);
    if (!g) { console.log('  no salio un guion verificado'); continue; }
    const slug = `uf-${as}-${crypto.createHash('sha1').update(g.escenas.join('')).digest('hex').slice(0, 5)}`;
    fs.mkdirSync('personajes', {recursive: true});
    fs.writeFileSync(`personajes/uf-${as}.json`, JSON.stringify({...ficha, slug: `uf-${as}`, epoca: 'artista', aprobado: true}, null, 1) + '\n');
    fs.mkdirSync('mexico/guion-auto', {recursive: true});
    fs.writeFileSync(`mexico/guion-auto/${slug}.json`, JSON.stringify({slug, serie: 'urban-files', artista: a.nombre, ficha: `uf-${as}`, titulo: g.titulo, ganchoTexto: g.ganchoTexto, descripcion: g.descripcion, fuentes: [art.url], escenas: g.escenas}, null, 2) + '\n');
    e.videos.push({slug, artista: a.nombre, turno: turnoId, estado: 'pendiente', fecha: new Date().toISOString()}); guardar(e);
    return salida('tema', slug);
  }
  nada('no se logro preparar ningun video en este turno; se reintenta');
};

const [, , cmd, a1, a2] = process.argv;
if (process.argv[1]?.endsWith('urban.mjs')) {
  if (cmd === 'uplan') await planear();
  else if (cmd === 'urevisar') {
    const {revisarVideo} = await import('./fabrica.mjs');
    const r = revisarVideo(`out/serie/lqns-${a1}-subida.mp4`, fs.existsSync('registro.txt') ? fs.readFileSync('registro.txt', 'utf8') : '');
    console.log('revision: ' + (r.ok ? 'APROBADO' : r.fallos.join('; ')));
    if (!r.ok) process.exitCode = 1;
  } else if (cmd === 'uhecho') {
    const e = estado(), v = e.videos.find((x) => x.slug === a1);
    if (v) { v.estado = a2; if (a2 === 'publicado') e.slots[v.turno] = {...e.slots[v.turno], hecho: true}; guardar(e); }
  }
}
