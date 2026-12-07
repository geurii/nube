// ESCENOGRAFO: convierte las 5 escenas del guion en escenas declarativas (JSON) que dibuja el intérprete (escenas14.mjs).
// Un solo LLM gratuito por video (1 llamada, con caché), lista cerrada de piezas. Si el LLM no responde o devuelve basura,
// entra un respaldo determinista por palabras clave: SIEMPRE sale una escena válida. Jamás se rechaza un video por esto.
// Uso: node agentes/escenografo.mjs <slug>   (lee mexico/guiones.json o mexico/guion-auto/<slug>.json; escribe mexico/auto/<slug>.json)
import fs from 'node:fs';
import crypto from 'node:crypto';
import {chatAlternativo} from './llm.mjs';
import {compilarTema, catalogoParaLLM, validarToma, PIEZAS} from '../src/components/fondos/escenas14.mjs';

export const cargarFichas = (dir = 'personajes') => {
  const f = {};
  for (const n of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json') : []) { const j = JSON.parse(fs.readFileSync(`${dir}/${n}`, 'utf8')); if (j.aprobado) f[j.slug] = j; }
  return f;
};

// ---- respaldo determinista: palabras clave del texto de la escena -> tomas con piezas reales del catálogo
const REGLAS = [
  [/eiffel|torre/i, {fondo: 'parisNoche', props: [{tipo: 'torreEiffel', x: 270, y: 800, s: 640, capa: 'atras'}]}],
  [/par[ií]s|francia|franc[eé]s/i, {fondo: 'parisNoche'}],
  [/hotel|reuni[oó]n|comerciante|chatarra|funcionario|gobierno/i, {fondo: 'hotelLujo', props: [{tipo: 'mesaReunion', y: 670}]}],
  [/contrato|documento|firm|papel/i, {fondo: 'hotelLujo', props: [{tipo: 'documento', x: 130, y: 250, w: 280, h: 340}, {tipo: 'selloRojo', x: 100, y: 420, w: 340, h: 100, desde: 0.5}]}],
  [/dinero|pago|soborno|millon|franco|d[oó]lar|cobr/i, {fondo: 'hotelLujo', props: [{tipo: 'maletin', x: 270, y: 470, s: 200}]}],
  [/tren|hu[iy]|escap|austria|viaj/i, {fondo: 'liso', color: [8, 10, 24], props: [{tipo: 'trenNoche', y: 640}]}],
  [/peri[oó]dico|denunci|noticia|prensa|vergüenza|verguenza/i, {fondo: 'liso', color: [34, 30, 28], props: [{tipo: 'periodico', x: 100, y: 190, w: 340, h: 440}]}],
  [/c[aá]rcel|preso|prisi[oó]n|celda/i, {fondo: 'celda'}],
  [/polic[ií]a|arrest|detenid|patrulla/i, {fondo: 'ciudadNoche', props: [{tipo: 'patrulla', x: 270, y: 640, s: 170}], efectos: ['sirena']}],
  [/avi[oó]n|vuelo|aeropuerto/i, {fondo: 'ciudadNoche', props: [{tipo: 'avion', x: 270, y: 380, s: 220}]}],
  [/tel[eé]fono|celular|mensaje|llamada/i, {fondo: 'liso', props: [{tipo: 'celular', x: 170, y: 220, w: 200, h: 380}]}],
  [/concierto|esc[eé]nario|canci[oó]n|disco|artista|m[uú]sica/i, {fondo: 'escenario'}],
  [/dinero|d[oó]lares|millones|\$/i, {fondo: 'liso', props: [{tipo: 'billetes'}]}],
  [/pasaporte|visa/i, {fondo: 'consulado', props: [{tipo: 'pasaporte', x: 150, y: 300, w: 240, h: 330}]}],
  [/pregunta|crees|opinas|s[ií] o no|estafador o genio/i, {fondo: 'liso', props: [{tipo: 'encuesta', y: 540, si: 0.5, no: 0.5}]}],
];
const fraseSuelta = (texto) => texto.split(/(?<=[.!?¿])\s+/).map((s) => s.trim()).filter((s) => s.length > 3);

export const respaldoEscena = (texto, fichas, primera) => {
  const frases = fraseSuelta(texto);
  const clave = (re) => Object.keys(fichas).find((k) => re.test(k));
  const sujeto = (/v[ií]ctima|comerciante|chatarra|poisson/i.test(texto) && clave(/comerciante/)) || clave(/estafador|protag/) || Object.keys(fichas)[0];
  const tomas = [];
  const usadas = new Set();
  let ultimoFondo = null;
  for (let i = 0; i < Math.max(4, Math.min(8, frases.length * 2)); i++) {
    const f = frases[i % Math.max(1, frases.length)] ?? texto;
    const reglas = REGLAS.filter(([re]) => re.test(f));
    const r = reglas.find(([, v]) => !usadas.has(JSON.stringify(v))) ?? reglas[0] ?? [null, {fondo: ultimoFondo ?? 'liso', color: [20 + (i * 9) % 30, 22, 44]}];
    usadas.add(JSON.stringify(r[1]));
    const toma = JSON.parse(JSON.stringify(r[1]));
    if (toma.fondo !== 'liso') ultimoFondo = toma.fondo; else if (ultimoFondo && !toma.props?.length) toma.fondo = ultimoFondo;
    if (sujeto && (i % 2 === 1 || !toma.props?.length) && !toma.props?.some((p) => ['torreEiffel', 'trenNoche', 'periodico'].includes(p.tipo))) toma.sujetos = [{ficha: sujeto, x: 270, y: 400, s: 190, mira: (i % 3 - 1) * 0.4}];
    if (i === 0 && !primera) { const num = /\d[\d.,]*/.exec(f); if (num) toma.textos = [{s: num[0].slice(0, 12), y: 120, size: 40, color: '#ffd84a', desde: 0.3}]; }
    tomas.push(toma);
  }
  return {tomas};
};

// ---- LLM: una llamada pequena por escena (JSON corto = no se trunca). Si una falla, solo esa escena usa el respaldo.
const PROMPT = (titulo, escenas, i, fichas) => [
  {role: 'system', content: 'Eres escenografo de videos verticales en pixel art. Conviertes UNA escena de un guion en tomas dibujables usando SOLO el catalogo dado. Respondes UNICAMENTE con JSON valido y corto.'},
  {role: 'user', content: `${catalogoParaLLM(fichas)}\n\nTITULO DEL VIDEO: ${titulo}\nESCENA ${i + 1} DE ${escenas.length} (voz, ~12 s): ${escenas[i]}\n\nDevuelve {"tomas":[{"fondo":"...","props":[{"tipo":"..."}],"sujetos":[{"ficha":"...","x":270,"y":400,"s":190}],"efectos":[],"textos":[]}]} con 5 a 7 tomas, en el orden en que la voz lo dice. Cada toma muestra lo que se dice en ese instante. Sin texto fuera del JSON.`},
];

export const escenografo = async ({slug, titulo, escenas, nombre, usarLLM = true}) => {
  const fichas = cargarFichas();
  const clave = crypto.createHash('sha1').update(JSON.stringify([titulo, escenas, Object.keys(fichas)])).digest('hex').slice(0, 16);
  const cache = `mexico/auto/.cache/${clave}.json`;
  let crudo = null, origen = 'respaldo';
  if (fs.existsSync(cache)) { crudo = JSON.parse(fs.readFileSync(cache, 'utf8')); origen = 'cache'; }
  else if (usarLLM) {
    crudo = {escenas: []};
    for (let i = 0; i < escenas.length; i++) {
      const r = await chatAlternativo(PROMPT(titulo, escenas, i, fichas), {maxTokens: 1400, temperatura: 0.5, json: true}).catch(() => null);
      let esc = null;
      if (r) { try { const t = r.texto; esc = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); origen = `${r.proveedor}/${r.modelo}`; } catch { esc = null; } }
      crudo.escenas.push(esc);
      if (!r) break; // sin LLM disponible: no se insiste, el resto va con el respaldo
    }
    if (!crudo.escenas.some(Boolean)) crudo = null;
  }
  const spec = {slug, nombre: nombre ?? 'uf' + slug.replace(/[^a-z0-9]/g, '').slice(0, 14), escenas: []};
  const avisos = [];
  escenas.forEach((texto, i) => {
    let esc = crudo?.escenas?.[i];
    const validas = (esc?.tomas ?? []).filter((t) => validarToma(t, {fichas}).toma && t && typeof t === 'object');
    if (!esc || validas.length < 2) { if (crudo) avisos.push(`escena ${i + 1}: el LLM no dio tomas útiles; entra el respaldo por palabras clave`); esc = respaldoEscena(texto, fichas, i === 0); }
    spec.escenas.push({tomas: esc.tomas.slice(0, 8)});
  });
  if (origen !== 'cache' && crudo) { fs.mkdirSync('mexico/auto/.cache', {recursive: true}); fs.writeFileSync(cache, JSON.stringify(crudo)); }
  const c = compilarTema(spec, fichas); // comprobación: debe compilar siempre
  return {spec, avisos: [...avisos, ...c.avisos], origen, piezas: Object.keys(PIEZAS).length};
};

if (process.argv[1]?.endsWith('escenografo.mjs')) {
  const slug = process.argv[2];
  const origenGuion = fs.existsSync(`mexico/guion-auto/${slug}.json`) ? JSON.parse(fs.readFileSync(`mexico/guion-auto/${slug}.json`, 'utf8')) : JSON.parse(fs.readFileSync('mexico/guiones.json', 'utf8')).temas.find((t) => t.slug === slug);
  if (!origenGuion) throw new Error('guion no encontrado: ' + slug);
  const r = await escenografo({slug, titulo: origenGuion.titulo, escenas: origenGuion.escenas, usarLLM: !process.argv.includes('--sin-llm')});
  fs.mkdirSync('mexico/auto', {recursive: true});
  fs.writeFileSync(`mexico/auto/${slug}.json`, JSON.stringify(r.spec, null, 1));
  console.log(`escenas de ${slug} listas (origen: ${r.origen}, ${r.spec.escenas.map((e) => e.tomas.length).join('+')} tomas)`);
  if (r.avisos.length) console.log('avisos:\n - ' + r.avisos.join('\n - '));
}
