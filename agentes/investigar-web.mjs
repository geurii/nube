// Investigación web general: ninguna fuente institucional es requisito. Se recupera el contenido de páginas reales; Wikipedia se excluye como fuente única.
const UA = 'Mozilla/5.0 (compatible; FabricaDeVideos/2.0; educational research)';
export const FUENTES_INSTITUCIONALES = [
  {id:'smithsonian',nombre:'Smithsonian Institution',dominio:'si.edu'},
  {id:'nasa',nombre:'NASA',dominio:'nasa.gov'},
  {id:'national-archives',nombre:'US National Archives',dominio:'archives.gov'},
  {id:'library-of-congress',nombre:'Library of Congress',dominio:'loc.gov'},
  {id:'noaa',nombre:'NOAA',dominio:'noaa.gov'},
  {id:'usgs',nombre:'US Geological Survey',dominio:'usgs.gov'},
  {id:'pubmed',nombre:'PubMed / NCBI',dominio:'pubmed.ncbi.nlm.nih.gov'},
  {id:'unesco',nombre:'UNESCO',dominio:'unesco.org'},
  {id:'nintendo',nombre:'Nintendo (fuente oficial)',dominio:'nintendo.com'},
  {id:'nintendo-jp',nombre:'Nintendo Co., Ltd. (historia corporativa)',dominio:'nintendo.co.jp'},
];
const SIN_WIKI = /(^|\.)(wikipedia|wikimedia|wikiwand|dbpedia|wikidata)\./i;
const limpiar = (h) => String(h ?? '')
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
  .replace(/\s+/g, ' ').trim();
const hostDe = (url) => { try { return new URL(url).hostname.toLowerCase().replace(/^www\./,''); } catch { return ''; } };
const pertenece = (url, dominio) => { const h=hostDe(url); return h===dominio || h.endsWith('.'+dominio); };
const destino = (href) => {
  try { const u = href.startsWith('//') ? 'https:' + href : href; const real = new URL(u).searchParams.get('uddg'); return real ? decodeURIComponent(real) : u; }
  catch { return null; }
};
export const buscarDuckDuckGo = async (consulta, max = 6) => {
  const r = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(consulta)}`, {headers: {'User-Agent': UA}, signal: AbortSignal.timeout(25000)});
  if (!r.ok) throw new Error('buscador ' + r.status);
  const html = await r.text(), salida = [];
  // No asumir el orden de class/href ni que result__snippet sea un <a>:
  // DuckDuckGo cambia el marcado entre variantes y puede omitir el snippet.
  const enlaces = [...html.matchAll(/<a\b(?=[^>]*\bclass=["'][^"']*\bresult__a\b[^"']*["'])[^>]*>/gi)];
  for (let i = 0; i < enlaces.length; i++) {
    const inicio = enlaces[i].index;
    const etiqueta = enlaces[i][0];
    const href = /\bhref=["']([^"']+)["']/i.exec(etiqueta)?.[1];
    const cierre = html.indexOf('</a>', inicio + etiqueta.length);
    if (!href || cierre < 0) continue;
    const url = destino(href);
    if (!url || !/^https?:/.test(url) || SIN_WIKI.test(hostDe(url))) continue;
    const titulo = limpiar(html.slice(inicio + etiqueta.length, cierre));
    const siguiente = enlaces[i + 1]?.index ?? html.length;
    const bloque = html.slice(cierre + 4, siguiente);
    const sm = /<([a-z][\w:-]*)\b(?=[^>]*\bclass=["'][^"']*\bresult__snippet\b[^"']*["'])[^>]*>([\s\S]*?)<\/\1>/i.exec(bloque);
    const texto = limpiar(sm?.[2] ?? '');
    // El snippet es opcional: la página institucional real se consulta después.
    if (!titulo) continue;
    salida.push({titulo:titulo.slice(0,160),url,texto:texto.slice(0,500),host:hostDe(url)});
    if (salida.length >= max) break;
  }
  return salida;
};

// Versión "lite" de DuckDuckGo: otra puerta del mismo buscador, a veces abierta cuando la normal no responde desde GitHub.
export const buscarDuckDuckGoLite = async (consulta, max = 6) => {
  const r = await fetch(`https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(consulta)}`, {headers: {'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9'}, signal: AbortSignal.timeout(25000)});
  if (!r.ok) throw new Error('buscador lite ' + r.status);
  const html = await r.text(), salida = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>/gi)) {
    const url = destino(m[1].replace(/&amp;/g, '&'));
    if (!url || !/^https?:/.test(url) || SIN_WIKI.test(hostDe(url))) continue;
    const titulo = limpiar(m[2]);
    const resto = html.slice(m.index + m[0].length, m.index + m[0].length + 1500);
    const texto = limpiar(/class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/i.exec(resto)?.[1] ?? '');
    if (!titulo) continue;
    salida.push({titulo: titulo.slice(0, 160), url, texto: texto.slice(0, 500), host: hostDe(url)});
    if (salida.length >= max) break;
  }
  return salida;
};

// Mwmbl (12 dic 2026): buscador abierto sin fines de lucro con API JSON gratis y sin llave. Desde servidores devuelve
// resultados reales (DuckDuckGo responde 202 sin resultados a los robots y Bing da resultados genericos).
const textoMwmbl = (partes) => (Array.isArray(partes) ? partes.map((x) => x?.value ?? '').join('') : String(partes ?? '')).replace(/\s+/g, ' ').trim();
export const buscarMwmbl = async (consulta, max = 10) => {
  const r = await fetch(`https://api.mwmbl.org/search?s=${encodeURIComponent(consulta)}`, {headers: {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', Accept: 'application/json'}, redirect: 'follow', signal: AbortSignal.timeout(25000)});
  if (!r.ok) throw new Error('mwmbl ' + r.status);
  const d = await r.json().catch(() => []), salida = [];
  for (const x of Array.isArray(d) ? d : []) {
    const url = String(x?.url ?? '');
    if (!/^https?:/.test(url) || SIN_WIKI.test(hostDe(url))) continue;
    const titulo = textoMwmbl(x.title);
    if (!titulo) continue;
    salida.push({titulo: titulo.slice(0, 160), url, texto: textoMwmbl(x.extract).slice(0, 500), host: hostDe(url)});
    if (salida.length >= max) break;
  }
  return salida;
};

// Buscador alternativo: DuckDuckGo puede limitar IPs de GitHub Actions (429/403).
// Bing se consulta de forma independiente para que una caída del primero no agote la selección editorial.
// Bing entrega enlaces de seguimiento (bing.com/ck/a?...&u=a1<base64>): se decodifica la dirección real de la página.
const realDeBing = (href) => {
  try {
    const h = String(href).replace(/&amp;/g, '&');
    const u = new URL(h);
    if (!/(^|\.)bing\.com$/i.test(u.hostname)) return h;
    const enc = u.searchParams.get('u');
    if (!enc) return null;
    const b = enc.replace(/^a1/, '').replace(/-/g, '+').replace(/_/g, '/');
    const real = Buffer.from(b + '='.repeat((4 - (b.length % 4)) % 4), 'base64').toString('utf8');
    return /^https?:\/\/[^\s]+$/i.test(real) ? real : null;
  } catch { return null; }
};
export const buscarBing = async (consulta, max = 6) => {
  const r = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(consulta)}&count=10&setlang=es`, {
    headers: {'User-Agent': UA, 'Accept-Language': 'es,en;q=0.8'},
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error('Bing ' + r.status);
  const html = await r.text();
  const salida = [];
  for (const m of html.matchAll(/<li[^>]*class=["'][^"']*b_algo[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const bloque = m[1];
    const href = realDeBing(/<h2[^>]*>\s*<a[^>]*href=["']([^"']+)["']/i.exec(bloque)?.[1] ?? '');
    const titulo = limpiar(/<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(bloque)?.[1] ?? '');
    const texto = limpiar(/<p[^>]*>([\s\S]*?)<\/p>/i.exec(bloque)?.[1] ?? '');
    if (!href || !/^https?:\/\//i.test(href) || SIN_WIKI.test(hostDe(href)) || !titulo) continue;
    salida.push({titulo:titulo.slice(0,160),url:href,texto:texto.slice(0,500),host:hostDe(href)});
    if (salida.length >= max) break;
  }
  return salida;
};
// Buscador con API real (no se deja bloquear como DuckDuckGo/Bing desde GitHub Actions): Ollama web search, con la misma llave OLLAMA_API_KEY
// que ya usan los LLM de la fábrica. Devuelve el texto de cada página (content), que sirve aunque luego la página no se pueda abrir.
export const buscarOllama = async (consulta, max = 6) => {
  const llave = (process.env.OLLAMA_API_KEY ?? '').trim();
  if (!llave) throw new Error('sin OLLAMA_API_KEY');
  const r = await fetch('https://ollama.com/api/web_search', {
    method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${llave}`},
    body: JSON.stringify({query: consulta, max_results: Math.min(10, Math.max(1, max))}), signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error('Ollama web_search ' + r.status);
  const j = await r.json();
  const salida = [];
  for (const x of j.results ?? []) {
    const url = String(x.url ?? ''), titulo = limpiar(String(x.title ?? ''));
    if (!/^https?:\/\//i.test(url) || SIN_WIKI.test(hostDe(url)) || !titulo) continue;
    const contenido = String(x.content ?? x.snippet ?? '').replace(/\s+/g, ' ').trim();
    salida.push({titulo: titulo.slice(0, 160), url, texto: contenido.slice(0, 500), contenido: contenido.slice(0, 5200), host: hostDe(url)});
    if (salida.length >= max) break;
  }
  return salida;
};
export const buscarEnLaWeb = async (consulta, max = 6) => {
  const errores = [];
  for (const buscador of [buscarOllama, buscarDuckDuckGo, buscarBing]) {
    try {
      const resultados = await buscador(consulta, max);
      if (resultados.length) return resultados;
      errores.push('sin resultados');
    } catch (e) { errores.push(String(e.message ?? e)); }
  }
  throw new Error(`Buscadores no disponibles: ${errores.join('; ')}`);
};

const extraerPagina = (html) => {
  const title=/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '';
  const desc=/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']+)/i.exec(html)?.[1] ?? '';
  const parrafos=[...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>limpiar(m[1])).filter(x=>x.length>45);
  const texto=[limpiar(desc),...parrafos].filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  return {titulo:limpiar(title).slice(0,180),texto:texto.slice(0,5200)};
};
const leerFuenteGeneral = async (resultado) => {
  const dominio = hostDe(resultado.url);
  // Si el buscador ya trajo el texto de la página (Ollama), sirve aunque la página no se deje abrir.
  const delBuscador = (resultado.contenido ?? '').length >= 400 ? {idioma: 'web', tipo: 'fuente_consultada', institucion: dominio, dominio, titulo: resultado.titulo, url: resultado.url, texto: resultado.contenido, apoyo: false} : null;
  try {
    const r = await fetch(resultado.url, {headers: {'User-Agent': UA}, signal: AbortSignal.timeout(18000), redirect: 'follow'});
    if (!r.ok) return delBuscador;
    const pagina = extraerPagina(await r.text());
    if (pagina.texto.length < 220) return delBuscador;
    return {idioma: 'web', tipo: 'fuente_consultada', institucion: dominio, dominio, titulo: pagina.titulo || resultado.titulo, url: resultado.url, texto: pagina.texto, apoyo: false};
  } catch { return delBuscador; }
};
const leerFuente = async (resultado, institucion) => {
  try {
    const r=await fetch(resultado.url,{headers:{'User-Agent':UA},signal:AbortSignal.timeout(18000),redirect:'follow'});
    if(!r.ok) return null;
    const html=await r.text(), pagina=extraerPagina(html);
    if(pagina.texto.length<220) return null;
    return {idioma:'institucional',tipo:'fuente_primaria_o_institucional',institucion:institucion.nombre,dominio:institucion.dominio,titulo:pagina.titulo||resultado.titulo,url:resultado.url,texto:pagina.texto,apoyo:false};
  } catch { return null; }
};
/** Busca primero en toda la web, sin exigir dominios institucionales; si no hay páginas legibles, intenta organismos oficiales como respaldo. */
export const investigarEnLaWeb = async (tema,{maxPorFuente=2,minimoDominios=0}={}) => {
  let paginas = [];
  try {
    const resultados = await buscarEnLaWeb(tema, Math.max(4, maxPorFuente * 3));
    paginas = (await Promise.all(resultados.map(leerFuenteGeneral))).filter(Boolean);
  } catch { /* se intenta el respaldo institucional */ }

  const dominios = () => new Set(paginas.map(f => String(f.dominio || hostDe(f.url)).toLowerCase().replace(/^www\./,'')));
  // Respaldo directo: si el buscador falla, consultar páginas corporativas oficiales conocidas.
  // El tema ya fue elegido; el buscador no puede convertir un fallo de búsqueda en descarte editorial.
  if (/nintendo|hanafuda|cartas japonesas/i.test(tema)) {
    const directas = [
      {url:'https://www.nintendo.co.jp/corporate/en/history/index.html',dominio:'nintendo.co.jp',institucion:'Nintendo Co., Ltd. (historia corporativa)'},
      {url:'https://www.nintendo.com/us/about/',dominio:'nintendo.com',institucion:'Nintendo (sitio corporativo oficial)'},
    ];
    const leidas = await Promise.all(directas.map(async x => {
      try {
        const r = await fetch(x.url,{headers:{'User-Agent':UA},signal:AbortSignal.timeout(18000),redirect:'follow'});
        if (!r.ok) return null;
        const pagina = extraerPagina(await r.text());
        if (pagina.texto.length < 220) return null;
        return {idioma:'institucional',tipo:'fuente_primaria_o_institucional',institucion:x.institucion,dominio:x.dominio,titulo:pagina.titulo,url:x.url,texto:pagina.texto,apoyo:false};
      } catch { return null; }
    }));
    for (const fuente of leidas.filter(Boolean)) {
      if (!dominios().has(fuente.dominio)) paginas.push(fuente);
    }
  }

  // Si la búsqueda general no trae suficientes dominios independientes, completar con organismos oficiales.
  if (dominios().size < minimoDominios) {
    const grupos = await Promise.all(FUENTES_INSTITUCIONALES.map(async inst => {
      try {
        const resultados = await buscarEnLaWeb(`site:${inst.dominio} ${tema}`, Math.max(1, Math.min(2, maxPorFuente)));
        const validos = resultados.filter(x => pertenece(x.url, inst.dominio)).slice(0, Math.max(1, Math.min(2, maxPorFuente)));
        return (await Promise.all(validos.map(x => leerFuente(x, inst)))).filter(Boolean);
      } catch { return []; }
    }));
    const vistos = dominios();
    for (const fuente of grupos.flat()) {
      const dominio = String(fuente.dominio || hostDe(fuente.url)).toLowerCase().replace(/^www\./,'');
      if (!dominio || vistos.has(dominio)) continue;
      paginas.push(fuente);
      vistos.add(dominio);
      if (vistos.size >= minimoDominios) break;
    }
  }

  const urls = new Set();
  return paginas.filter(f => {
    const k = String(f.url ?? '').split('#')[0];
    if (!k || urls.has(k)) return false;
    urls.add(k);
    return true;
  });
};
/** Descubre temas desde los ocho dominios oficiales, no desde Wikipedia. */
export const descubrirTemasEnFuentes = async (consulta,max=16) => {
  const grupos=await Promise.all(FUENTES_INSTITUCIONALES.map(async inst=>{
    try { return (await buscarEnLaWeb(`site:${inst.dominio} ${consulta}`,3)).filter(x=>pertenece(x.url,inst.dominio)).map(x=>x.titulo.replace(/ \| .*$/,'').trim()).filter(Boolean); }
    catch { return []; }
  }));
  return [...new Set(grupos.flat())].slice(0,max);
};
