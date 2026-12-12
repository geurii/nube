// FUENTES DE LOS HECHOS (sin Wikipedia): el tema ya viene de un Short viral; aquí solo se COMPRUEBA en la web lo que se va a contar.
//   1. Buscador web (Ollama web search con llave, Mwmbl, DuckDuckGo o Bing) con 3 variantes de la consulta, y lectura de las páginas
//      (directa; si GitHub no la deja abrir, con el lector externo r.jina.ai). Wikipedia, videos y redes sociales se excluyen.
//   2. Si no alcanza: Gemini con la Búsqueda de Google (grounding), que devuelve el resumen y las páginas que lo respaldan.
//      Si las fuentes dicen que el hecho viral es FALSO o EXAGERADO, el tema se descarta (no repetimos mitos virales).
// Devuelve {titulo, texto, url, urls, extra, soloWeb} o {descartar, motivo} o null. Nunca lanza.
import {buscarOllama, buscarDuckDuckGo, buscarDuckDuckGoLite, buscarBing, buscarMwmbl} from './investigar-web.mjs';
import {modelosGemini} from './gemini-modelos.mjs';

const WIKI = /wiki(pedia|media|wand|data)|dbpedia/i;
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const hostDe = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const conLimite = (p, ms) => { let t; return Promise.race([p, new Promise((r) => { t = setTimeout(() => r(null), ms); })]).finally(() => clearTimeout(t)); };

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const limpiar = (h) => String(h ?? '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\s+/g, ' ').trim();
const NO_ES_FUENTE = /youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|reddit\.com|pinterest\.|dailymotion\.|vimeo\.|quora\.com|(^|\.)x\.com$|twitter\.com|threads\.net|9gag\.com|imdb\.com|amazon\.|ebay\.|aliexpress\.|etsy\.com|spotify\.com|soundcloud\.com/i;
const parrafos = (lineas) => lineas.map((x) => x.trim()).filter((x) => x.length > 60 && /[.,;:]/.test(x) && x !== x.toUpperCase() && !/cookie|subscribe|newsletter|sign in|log in|all rights reserved|privacy policy/i.test(x)).join(' ');
const parrafosHtml = (html) => [...String(html).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => limpiar(m[1])).filter((x) => x.length > 45).join(' ');
let lectorCerrado = false; // si el lector externo rechaza a GitHub (401/403/429), no se insiste en el resto de la corrida
/** Lector externo (r.jina.ai, gratis): abre la página desde sus servidores cuando GitHub no la deja abrir directamente. */
const lectorExterno = async (url) => {
  if (lectorCerrado) return {texto: '', error: 'lector cerrado'};
  const r = await fetch('https://r.jina.ai/' + url, {headers: {Accept: 'text/plain', 'X-Return-Format': 'text', 'User-Agent': UA}, signal: AbortSignal.timeout(35000)}).catch(() => null);
  if (!r?.ok) { if (r && [401, 403, 429].includes(r.status)) lectorCerrado = true; return {texto: '', error: r ? 'lector ' + r.status : 'lector sin respuesta'}; }
  return {texto: parrafos((await r.text()).split(/\n+/))};
};
/** Copia guardada en el Internet Archive (web.archive.org): sirve cuando la página bloquea a GitHub. */
const copiaArchivada = async (url) => {
  const r = await fetch(`https://web.archive.org/web/2026id_/${url}`, {headers: {'User-Agent': UA}, signal: AbortSignal.timeout(30000), redirect: 'follow'}).catch(() => null);
  if (!r?.ok) return {texto: '', error: r ? 'archivo ' + r.status : 'archivo sin respuesta'};
  return {texto: parrafosHtml(await r.text())};
};
/** Texto legible de una página: directo; si no, copia del Internet Archive; si no, lector externo; si no, el texto del buscador. */
const leerPagina = async (res) => {
  let motivo = '';
  try {
    const r = await fetch(res.url, {headers: {'User-Agent': UA, 'Accept-Language': 'en,es;q=0.8'}, signal: AbortSignal.timeout(15000), redirect: 'follow'});
    if (r.ok) {
      const t = parrafosHtml(await r.text());
      if (t.length >= 400) return {texto: t, via: 'directo'};
      motivo = 'directo: poco texto';
    } else motivo = 'directo ' + r.status;
  } catch (e) { motivo = 'directo: ' + String(e.name ?? e).slice(0, 30); }
  const a = await copiaArchivada(res.url);
  if (a.texto.length >= 400) return {texto: a.texto, via: 'archivo'};
  const j = await lectorExterno(res.url);
  if (j.texto.length >= 400) return {texto: j.texto, via: 'lector'};
  const delBuscador = String(res.contenido ?? '');
  if (delBuscador.length >= 300) return {texto: delBuscador, via: 'buscador'};
  return {texto: '', via: '', motivo: `${motivo}; ${a.error ?? 'archivo: poco texto'}; ${j.error ?? 'lector: poco texto'}`};
};

const PALABRAS_VACIAS = ['does', 'what', 'when', 'where', 'which', 'with', 'that', 'this', 'from', 'have', 'they', 'their', 'there', 'about', 'into', 'than', 'then', 'them', 'were', 'been', 'only', 'still', 'today', 'explained', 'facts', 'true', 'story', 'really', 'much', 'many', 'some', 'most', 'very'];
const MOTORES = [['Ollama', buscarOllama], ['Mwmbl', buscarMwmbl], ['DuckDuckGo', buscarDuckDuckGo], ['DuckDuckGo lite', buscarDuckDuckGoLite], ['Bing', buscarBing]];
/** Resultados de varios buscadores que mencionan el tema en su título o resumen (Bing a veces devuelve basura a los robots: se filtra). */
const candidatosDe = async (consulta, claves) => {
  const vistos = new Map();
  for (const [nombre, buscar] of MOTORES) {
    if (String(process.env.FUENTES_SALTAR ?? '').split(',').includes(nombre)) continue; // solo para pruebas
    let r = [];
    try { r = await buscar(consulta, 10); } catch (e) { if (!/sin OLLAMA_API_KEY/.test(String(e.message))) console.log(`  ${nombre}: ${String(e.message ?? e).slice(0, 80)}`); continue; }
    const rel = r.filter((x) => { const d = hostDe(x.url); if (!d || WIKI.test(d) || NO_ES_FUENTE.test(d)) return false; const t = norm(`${x.titulo} ${x.texto} ${x.url}`); return !claves.length || claves.filter((w) => t.includes(w)).length >= Math.min(2, claves.length); });
    console.log(`  ${nombre} (${consulta}): ${r.length} resultados, ${rel.length} relevantes`);
    for (const x of rel) if (!vistos.has(x.url)) vistos.set(x.url, x);
    if (vistos.size >= 6) break;
  }
  return [...vistos.values()];
};

/** Páginas web legibles que de verdad hablan del tema (la mitad de las palabras clave de la búsqueda, como mínimo). Sin Wikipedia, sin videos ni redes. */
/** ANCLAS (12 dic 2026): los nombres propios de la busqueda (Soyuz, Chile, LEGO, Earth...). Una pagina que no nombra NINGUNO no habla del hecho:
 *  "Soyuz 1 203 structural failures" trajo un articulo de "grandes fallas estructurales" y dos textos de leyes, y el guion salio de un puente. */
export const anclasDe = (busqueda) => [...new Set((String(busqueda ?? '').match(/\b[A-Z][A-Za-z0-9'-]{2,}/g) ?? []).map(norm).filter((w) => !PALABRAS_VACIAS.includes(w) && !['why', 'how', 'the', 'man', 'woman'].includes(w)))];
export const paginasDelHecho = async (busqueda, max = 4) => {
  const claves = [...new Set(norm(busqueda).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !PALABRAS_VACIAS.includes(w)))];
  const anclas = anclasDe(busqueda);
  const vistos = new Set(), probados = new Set(), salida = [];
  for (const consulta of [busqueda, `${busqueda} explained`, `${busqueda} facts`]) {
    for (const x of await candidatosDe(consulta, claves)) {
      const dominio = hostDe(x.url);
      if (vistos.has(dominio) || probados.has(x.url)) continue;
      probados.add(x.url);
      const p = await leerPagina(x);
      const t = norm(p.texto);
      const coinciden = claves.filter((w) => t.includes(w)).length;
      if (p.texto.length < 300) { console.log(`    ${dominio}: no se pudo leer (${p.motivo})`); continue; }
      if (claves.length && coinciden < Math.ceil(claves.length / 2)) { console.log(`    ${dominio}: no habla del tema (${coinciden}/${claves.length} palabras clave)`); continue; }
      if (anclas.length && !anclas.some((w) => new RegExp('\\b' + w.replace(/[^a-z0-9]/g, '') + '\\b').test(t))) { console.log(`    ${dominio}: no nombra ${anclas.join(' / ')}: no habla de este hecho`); continue; }
      vistos.add(dominio); salida.push({dominio, url: x.url, texto: p.texto.slice(0, 2600)});
      console.log(`    ${dominio}: sirve (${p.via}, ${p.texto.length} letras)`);
      if (salida.length >= max) break;
    }
    if (salida.length >= Math.min(3, max)) break;
  }
  console.log(`  páginas útiles: ${salida.length}${salida.length ? ' (' + salida.map((x) => x.dominio).join(', ') + ')' : ''}`);
  return salida;
};

/** Groq "compound" (modelo con búsqueda web incluida) como segunda vía. Devuelve {texto, fuentes[{titulo,url}]} o null. */
export const investigarConGroq = async (tema, busqueda) => {
  const key = (process.env.GROQ_API_KEY || '').trim();
  if (!key) return null;
  for (const modelo of ['groq/compound']) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${key}`}, body: JSON.stringify({model: modelo, temperature: 0.2, max_tokens: 1400, messages: [{role: 'user', content: PIDE(tema, busqueda)}]}), signal: AbortSignal.timeout(90_000)}).catch(() => null);
    if (!r?.ok) { console.log(`  Groq con búsqueda (${modelo}): ${r ? r.status + ' ' + (await r.text().catch(() => '')).slice(0, 120) : 'sin respuesta'}`); continue; }
    const j = await r.json().catch(() => ({}));
    const m = j.choices?.[0]?.message ?? {};
    const texto = String(m.content ?? '').trim();
    const fuentes = [];
    for (const t of m.executed_tools ?? []) for (const x of t?.search_results?.results ?? []) if (x?.url && !WIKI.test(x.url)) fuentes.push({titulo: hostDe(x.url), url: x.url});
    const unicos = [...new Map(fuentes.map((x) => [x.titulo, x])).values()];
    if (texto.length >= 500 && unicos.length >= 2) return {texto, fuentes: unicos, modelo};
    console.log(`  Groq con búsqueda (${modelo}): respuesta corta o sin fuentes (${texto.length} letras, ${unicos.length} fuentes)`);
  }
  return null;
};

const PIDE = (tema, busqueda) => `Research with Google Search this claim that went viral in a short video: "${tema}" (search terms: ${busqueda}).\nWrite a factual summary in English of 250-400 words with the exact numbers, dates, places and mechanism, and say clearly what is known and what is not.\nUse only what reliable sources say. Do not use Wikipedia.\nIf the sources show the viral claim is false, start your answer with "FALSE:". If it is exaggerated or misleading, start with "EXAGGERATED:" and explain the real version.`;

/** Gemini con la Búsqueda de Google. Devuelve {texto, fuentes[{titulo,url}], modelo} o null. */
export const investigarConGoogle = async (tema, busqueda) => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) return null;
  for (const m of [...new Set([...(await modelosGemini(key, 4)), 'gemini-2.5-flash', 'gemini-2.0-flash'])]) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': key}, body: JSON.stringify({contents: [{role: 'user', parts: [{text: PIDE(tema, busqueda)}]}], tools: [{google_search: {}}], generationConfig: {temperature: 0.2, maxOutputTokens: 1600}}), signal: AbortSignal.timeout(90_000)}).catch(() => null);
    if (!r?.ok) { console.log(`  Gemini con Google (${m}): ${r ? r.status + ' ' + (await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 140) : 'sin respuesta'}`); continue; }
    const j = await r.json().catch(() => ({}));
    const c = j.candidates?.[0];
    const texto = (c?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
    const fuentes = (c?.groundingMetadata?.groundingChunks ?? []).map((x) => ({titulo: String(x.web?.title ?? ''), url: String(x.web?.uri ?? '')})).filter((x) => x.url && !WIKI.test(x.titulo));
    if (texto.length >= 500 && fuentes.length >= 2) return {texto, fuentes, modelo: m};
    console.log(`  Gemini con Google (${m}): respuesta corta o sin fuentes (${texto.length} letras, ${fuentes.length} fuentes)`);
  }
  return null;
};

/** Reúne las fuentes de un hecho. Exige al menos 2 sitios distintos (o 2 páginas que respaldan la respuesta de Google). */
export const reunirFuentes = async ({tema, busqueda}) => {
  const pags = await paginasDelHecho(busqueda);
  let texto = pags.map((x) => `[FUENTE: ${x.dominio}]\n${x.texto}`).join('\n\n'), urls = pags.map((x) => x.url), extra = pags.map((x) => x.dominio), nota = '';
  if (pags.length < 2 || texto.length < 1800) {
    const g = (await investigarConGoogle(tema, busqueda)) ?? (await investigarConGroq(tema, busqueda));
    if (g) {
      if (/^\s*FALSE:/i.test(g.texto)) return {descartar: true, motivo: 'las fuentes dicen que el hecho viral es falso'};
      texto = `${texto}\n\n[RESUMEN CON BUSQUEDA WEB, respaldado por: ${g.fuentes.map((x) => x.titulo).join(', ')}]\n${g.texto.replace(/^\s*EXAGGERATED:\s*/i, 'NOTE: the viral version is exaggerated. ')}`.trim();
      urls = [...urls, ...g.fuentes.map((x) => x.url)]; extra = [...new Set([...extra, ...g.fuentes.map((x) => x.titulo)])];
      if (/^\s*EXAGGERATED:/i.test(g.texto)) nota = 'la versión viral está exagerada: se cuenta la real';
    }
  }
  if (texto.length < 1200 || new Set(extra).size < 2) return null;
  return {titulo: busqueda, texto: texto.slice(0, 9000), url: urls[0], urls: [...new Set(urls)].slice(0, 8), extra, nota, soloWeb: true};
};

// Diagnóstico: node agentes/fuentes-hechos.mjs "consulta en inglés"
if (process.argv[1]?.endsWith('fuentes-hechos.mjs')) {
  const q = process.argv.slice(2).join(' ') || 'why do paper cuts hurt so much';
  const f = await reunirFuentes({tema: q, busqueda: q});
  console.log(f ? `RESULTADO: ${f.descartar ? 'descartar: ' + f.motivo : `${f.extra.length} fuentes (${f.extra.join(', ')}), ${f.texto.length} letras`}` : 'RESULTADO: sin fuentes suficientes');
}
