// FUENTES DE LOS HECHOS (sin Wikipedia): el tema ya viene de un Short viral; aquí solo se COMPRUEBA en la web lo que se va a contar.
//   1. Buscador web (Ollama web search con llave, DuckDuckGo o Bing) y lectura de las páginas. Wikipedia y sus copias se excluyen.
//   2. Si no alcanza: Gemini con la Búsqueda de Google (grounding), que devuelve el resumen y las páginas que lo respaldan.
//      Si las fuentes dicen que el hecho viral es FALSO o EXAGERADO, el tema se descarta (no repetimos mitos virales).
// Devuelve {titulo, texto, url, urls, extra, soloWeb} o {descartar, motivo} o null. Nunca lanza.
import {investigarEnLaWeb} from './investigar-web.mjs';
import {modelosGemini} from './gemini-modelos.mjs';

const WIKI = /wiki(pedia|media|wand|data)|dbpedia/i;
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const hostDe = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const conLimite = (p, ms) => { let t; return Promise.race([p, new Promise((r) => { t = setTimeout(() => r(null), ms); })]).finally(() => clearTimeout(t)); };

/** Páginas web legibles que de verdad hablan del tema (la mitad de las palabras clave de la búsqueda, como mínimo). */
export const paginasDelHecho = async (busqueda, max = 4) => {
  const pags = await conLimite(investigarEnLaWeb(busqueda, {maxPorFuente: 3}).catch(() => []), 100_000) ?? [];
  const claves = norm(busqueda).split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const vistos = new Set();
  return pags.filter((x) => String(x.texto ?? '').length >= 300 && !WIKI.test(x.url ?? '') && !WIKI.test(x.dominio ?? ''))
    .filter((x) => { const t = norm(x.texto); return !claves.length || claves.filter((w) => t.includes(w)).length >= Math.ceil(claves.length / 2); })
    .filter((x) => { const d = x.dominio || hostDe(x.url); if (vistos.has(d)) return false; vistos.add(d); return true; })
    .slice(0, max).map((x) => ({dominio: x.dominio || hostDe(x.url), url: x.url, texto: String(x.texto).slice(0, 2600)}));
};

const PIDE = (tema, busqueda) => `Research with Google Search this claim that went viral in a short video: "${tema}" (search terms: ${busqueda}).\nWrite a factual summary in English of 250-400 words with the exact numbers, dates, places and mechanism, and say clearly what is known and what is not.\nUse only what reliable sources say. Do not use Wikipedia.\nIf the sources show the viral claim is false, start your answer with "FALSE:". If it is exaggerated or misleading, start with "EXAGGERATED:" and explain the real version.`;

/** Gemini con la Búsqueda de Google. Devuelve {texto, fuentes[{titulo,url}], modelo} o null. */
export const investigarConGoogle = async (tema, busqueda) => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) return null;
  for (const m of await modelosGemini(key, 4)) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': key}, body: JSON.stringify({contents: [{role: 'user', parts: [{text: PIDE(tema, busqueda)}]}], tools: [{google_search: {}}], generationConfig: {temperature: 0.2, maxOutputTokens: 1600}}), signal: AbortSignal.timeout(90_000)}).catch(() => null);
    if (!r?.ok) { console.log(`  Gemini con Google (${m}): ${r ? r.status : 'sin respuesta'}`); continue; }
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
    const g = await investigarConGoogle(tema, busqueda);
    if (g) {
      if (/^\s*FALSE:/i.test(g.texto)) return {descartar: true, motivo: 'las fuentes dicen que el hecho viral es falso'};
      texto = `${texto}\n\n[RESUMEN CON BUSQUEDA DE GOOGLE, respaldado por: ${g.fuentes.map((x) => x.titulo).join(', ')}]\n${g.texto.replace(/^\s*EXAGGERATED:\s*/i, 'NOTE: the viral version is exaggerated. ')}`.trim();
      urls = [...urls, ...g.fuentes.map((x) => x.url)]; extra = [...new Set([...extra, ...g.fuentes.map((x) => x.titulo)])];
      if (/^\s*EXAGGERATED:/i.test(g.texto)) nota = 'la versión viral está exagerada: se cuenta la real';
    }
  }
  if (texto.length < 1200 || new Set(extra).size < 2) return null;
  return {titulo: busqueda, texto: texto.slice(0, 9000), url: urls[0], urls: [...new Set(urls)].slice(0, 8), extra, nota, soloWeb: true};
};
