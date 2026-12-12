import fs from 'node:fs';
import path from 'node:path';
import {hayCupo, fraccion, registrar, registrarLimite, cacheGet, cachePut} from './cuotas.mjs';
// Respaldo de modelos: si Groq se queda sin cuota, la oficina pasa sola a otros proveedores GRATIS (los que tengan llave en los secretos).
// Todos usan el formato "compatible con OpenAI". El modelo se elige solo: se pregunta a cada proveedor qué modelos tiene y se toma el mejor
// de una lista de preferencias. Si ningún proveedor tiene llave, devuelve null y todo sigue como antes. Nunca imprime llaves.
const PROVEEDORES = [
  {nombre: 'Cerebras', base: 'https://api.cerebras.ai/v1', clave: 'CEREBRAS_API_KEY', prefiere: [/gpt-oss/i, /llama.*70b/i, /qwen.*(235|32)b/i, /llama/i]},
  {nombre: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', clave: 'GEMINI_API_KEY', prefiere: [/gemini-.*flash(?!.*(lite|tts|image|live|preview-tts))/i, /gemini-.*flash/i], descarta: /tts|image|embed|live|audio/i},
  {nombre: 'OpenRouter', base: 'https://openrouter.ai/api/v1', clave: 'OPENROUTER_API_KEY', prefiere: [/(llama-3\.3-70b|gpt-oss-120b|qwen3.*235b|deepseek).*:free$/i, /:free$/i], soloGratis: true},
  {nombre: 'Mistral', base: 'https://api.mistral.ai/v1', clave: 'MISTRAL_API_KEY', prefiere: [/mistral-large/i, /mistral-medium/i, /mistral-small/i], descarta: /embed|ocr|moderation|codestral-embed/i},
  // MÁS PROVEEDORES GRATIS (verificados con la red el 22 nov 2026: la lista de modelos responde; los marcados sinLlave también contestan un chat sin ninguna llave)
  {nombre: 'Groq', base: 'https://api.groq.com/openai/v1', clave: 'GROQ_API_KEY', prefiere: [/gpt-oss-120b/i, /llama-3.3-70b/i, /gpt-oss/i, /llama/i], descarta: /whisper|tts|guard|orpheus|playai|prompt/i},
  {nombre: 'SambaNova', base: 'https://api.sambanova.ai/v1', clave: 'SAMBANOVA_API_KEY', prefiere: [/llama.*70b/i, /gpt-oss/i, /deepseek/i, /llama/i], descarta: /embed|whisper|e5/i},
  {nombre: 'NVIDIA NIM', base: 'https://integrate.api.nvidia.com/v1', clave: 'NVIDIA_API_KEY', prefiere: [/llama-3.3-70b/i, /gpt-oss/i, /llama.*70b/i, /mistral.*large/i], descarta: /embed|rerank|guard|vision|vl|tts|asr|retriev|clip|parse|safety|reward|nv-|riva/i},
  {nombre: 'Cohere', base: 'https://api.cohere.ai/compatibility/v1', clave: 'COHERE_API_KEY', prefiere: [/command-a/i, /command-r-plus/i, /command-r/i], descarta: /embed|rerank|vision/i},
  {nombre: 'Z.ai (GLM)', base: 'https://api.z.ai/api/paas/v4', clave: 'ZAI_API_KEY', prefiere: [/glm-4.5-flash/i, /flash/i, /glm/i], descarta: /vision|image|video|tts|asr|embed/i},
  {nombre: 'Ollama Cloud', base: 'https://ollama.com/v1', clave: 'OLLAMA_API_KEY', prefiere: [/gpt-oss.*120b/i, /gpt-oss/i, /qwen/i, /deepseek/i], descarta: /embed|vision|vl/i},
  {nombre: 'LLM7', base: 'https://api.llm7.io/v1', clave: 'LLM7_API_KEY', prefiere: [/llama.*70b/i, /gpt-oss/i, /qwen/i, /mistral/i, /gemma/i], descarta: /claude|opus|sonnet|haiku|fable|gpt-5|gpt-4|o1|o3|o4|gemini|embed|image|tts|whisper/i},
  {nombre: 'Requesty', base: 'https://router.requesty.ai/v1', clave: 'REQUESTY_API_KEY', prefiere: [/free/i, /gpt-oss/i, /llama.*70b/i], descarta: /embed|image|tts|whisper|claude|gpt-5|o1|o3|o4/i, soloGratis: true},
  {nombre: 'Pollinations', base: 'https://text.pollinations.ai/openai', clave: 'POLLINATIONS_API_KEY', sinLlave: true, prefiere: [/openai/i, /./], descarta: /image|audio|tts|whisper|embed/i},
  {nombre: 'OVHcloud', base: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', clave: 'OVH_API_KEY', sinLlave: true, prefiere: [/Llama-3_3-70B/i, /Qwen3.*27B/i, /gpt-oss/i, /nemotron/i], descarta: /tts|asr|stt|embed|whisper|riva|stable-diffusion|vl|omni|translate|solaria|olala/i},
  {nombre: 'Cloudflare', base: null, clave: 'CLOUDFLARE_API_TOKEN', cuenta: 'CLOUDFLARE_ACCOUNT_ID', prefiere: [/llama-3\.3-70b/i, /gpt-oss/i, /llama/i]},
];
export const diagnosticoRespaldo = [];
const nota = (t) => { console.log(t); diagnosticoRespaldo.push(t); };
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const modelos = new Map();
const bloqueadoHasta = new Map();
const modelosBloqueados = new Map(); // "Proveedor/modelo" -> hasta cuando (ms): limites por minuto de un modelo concreto
const rutaCooldown = path.resolve('oficina-salida', process.env.CANAL || 'lqns', 'cooldowns-ia.json');
const leerCooldowns = () => { try { return JSON.parse(fs.readFileSync(rutaCooldown, 'utf8')); } catch { return {}; } };
const guardarCooldowns = () => {
  try { fs.mkdirSync(path.dirname(rutaCooldown), {recursive: true}); fs.writeFileSync(rutaCooldown, JSON.stringify(Object.fromEntries(bloqueadoHasta), null, 2)); } catch { /* el ciclo puede continuar sin persistencia */ }
};
const cargarCooldowns = () => {
  const datos = leerCooldowns();
  for (const [nombre, hasta] of Object.entries(datos)) if (Number.isFinite(Number(hasta)) && Number(hasta) > Date.now()) bloqueadoHasta.set(nombre, Number(hasta));
};
cargarCooldowns();
export const proveedorEnCooldown = (nombre) => (bloqueadoHasta.get(nombre) ?? 0) > Date.now();
export const bloquearProveedor = (nombre, segundos = 900) => {
  bloqueadoHasta.set(nombre, Date.now() + Math.max(5, Math.min(Number(segundos) || 900, 86400)) * 1000);
  guardarCooldowns();
};

const elegirModelos = async (p, key) => {
  if (modelos.has(p.nombre)) return modelos.get(p.nombre);
  const lista = [];
  try {
    const r = await fetch(p.catalogo ?? `${p.base}/models`, {headers: {...(key ? {Authorization: `Bearer ${key}`} : {}), ...(p.cabeceras ?? {})}, signal: AbortSignal.timeout(8000)});
    if (r.status === 429) {
      bloquearProveedor(p.nombre, 900);
      nota(p.nombre + ': catálogo en límite (429); cooldown persistido durante 15 minutos.');
    } else if (r.status === 402) {
      bloquearProveedor(p.nombre, 21600);
      nota(p.nombre + ': catálogo responde 402; pausa de 6 horas para no repetir solicitudes sin saldo/facturación válida.');
    } else if (r.status === 401 || r.status === 403) {
      bloquearProveedor(p.nombre, 3600);
      nota(p.nombre + ': catálogo responde ' + r.status + '; pausa de 1 hora por credenciales/permisos.');
    } else if (r.status >= 500) {
      bloquearProveedor(p.nombre, 900);
      nota(p.nombre + ': catálogo responde ' + r.status + '; pausa de 15 minutos.');
    } else if (r.ok) {
      const j = await r.json();
      const ids = (Array.isArray(j) ? j : (j.data ?? [])).map((x) => String(x.id ?? x.name ?? '').replace(/^models\//, '')).filter((x) => x && !(p.descarta?.test(x)));
      for (const re of p.prefiere) for (const x of ids) if (re.test(x) && !lista.includes(x)) lista.push(x);
    }
  } catch { /* sin lista */ }
  const r = lista.slice(0, 4);
  modelos.set(p.nombre, r);
  return r;
};

/** Pide una respuesta a los proveedores de respaldo, en orden. Devuelve {texto, proveedor, modelo} o null. */
// Los cooldowns se conservan entre ejecuciones para no volver a gastar cuotas agotadas.
let ultimoBueno = null;
const ordenados = () => {
  const ahora = Date.now();
  const libres = PROVEEDORES.filter((p) => (bloqueadoHasta.get(p.nombre) ?? 0) <= ahora && hayCupo(p.nombre)); // sin cooldown y con presupuesto diario
  // primero los que tienen llave propia, y entre ellos el que más cupo le queda hoy: así las llamadas se reparten y ninguno se agota antes
  const conLlave = (p) => ((process.env[p.clave] || '').trim() ? 0 : 1);
  const orden = [...libres].sort((a, b) => conLlave(a) - conLlave(b) || fraccion(b.nombre) - fraccion(a.nombre) || (a.nombre === ultimoBueno ? -1 : b.nombre === ultimoBueno ? 1 : 0));
  return orden; // si todos están en cooldown, NO se consulta ninguno: proteger las cuotas agotadas
};
const descansar = (nombre, r, minimo = 900) => {
  const cabecera = r?.headers?.get?.('retry-after') ?? r?.headers?.get?.('x-ratelimit-reset-requests') ?? '';
  const segundos = Number.parseFloat(String(cabecera).replace(/s$/i, ''));
  const espera = Number.isFinite(segundos) && segundos > 0 ? segundos + 5 : minimo;
  bloquearProveedor(nombre, Math.max(5, espera));
};
const opciones_cache = (mensajes) => Array.isArray(mensajes) && mensajes.length > 0;
// PACIENCIA CON LOS LIMITES POR MINUTO (12 dic 2026): Groq y Cerebras cortan por minuto cuando se les piden varias cosas seguidas.
// Antes la fabrica se rendia en segundos y descartaba temas buenos; ahora, si todas las IA estan en su limite por minuto,
// espera a que se libere la primera (max. 75 s) y reintenta, hasta 2 veces. Los bloqueos largos (pago, cuota del dia) no se esperan.
export const chatAlternativo = async (mensajes, opciones = {}) => {
  for (let ronda = 1; ronda <= 3; ronda++) {
    const r = await chatUnaRonda(mensajes, opciones);
    if (r) return r;
    if (ronda === 3) break;
    const ahora = Date.now();
    const pronto = [...bloqueadoHasta.values(), ...modelosBloqueados.values()].filter((t) => t > ahora && t - ahora <= 75_000);
    if (!pronto.length) break;
    const espera = Math.min(...pronto) - ahora + 2000;
    nota(`Todas las IA están en su límite por minuto: se espera ${Math.round(espera / 1000)} s y se reintenta (ronda ${ronda + 1} de 3).`);
    await dormir(espera);
  }
  return null;
};
const chatUnaRonda = async (mensajes, {maxTokens = 2500, temperatura = 0.4, json = false} = {}) => {
  if (opciones_cache(mensajes)) { const c = cacheGet(mensajes, {json}); if (c) { nota('Respuesta tomada de la caché (cero gasto de cuota).'); return c; } }
  const limite = Date.now() + 180_000; // no permitir que el respaldo consuma toda la ventana de producción
  const disponibles = ordenados();
  if (!disponibles.length) { nota('Todos los respaldos están en cooldown; no se gastan más solicitudes.'); return null; }
  for (const p of disponibles) {
    if (Date.now() >= limite) { nota('Respaldo: se agotó la ventana de 3 minutos; se evita bloquear el ciclo.'); break; }
    const key = (process.env[p.clave] || '').trim();
    if ((!key && !p.sinLlave) || p.nombre === 'Cloudflare') continue; // los marcados sinLlave (Pollinations, OVHcloud) contestan sin ninguna llave: respaldo gratis automático
    const lista = await elegirModelos(p, key);
    if (!lista.length) { nota(`${p.nombre}: sin modelo`); continue; }
    let fallos = 0;
    for (const modelo of lista.slice(0, 3)) { // prueba hasta 3 modelos anunciados; se detiene en el primero que responda
      if ((modelosBloqueados.get(p.nombre + '/' + modelo) ?? 0) > Date.now()) continue; // este modelo esta en su limite por minuto: se prueba el siguiente del MISMO proveedor
      if (fallos >= 2) { descansar(p.nombre, {}); break; } // proveedor lento o caído: se pasa al siguiente sin perder minutos
      try {
        const r = await fetch(`${p.base}/chat/completions`, {
          method: 'POST', headers: {...(key ? {Authorization: `Bearer ${key}`} : {}), 'Content-Type': 'application/json', ...(p.cabeceras ?? {})}, signal: AbortSignal.timeout(Math.min(Math.max(18000, 12000 + maxTokens * 10), Math.max(1000, limite - Date.now()))), // pedidos largos (guion de 1.500 tokens) necesitan mas de 18 s
          body: JSON.stringify({model: modelo, messages: mensajes, temperature: temperatura, max_tokens: json ? Math.round(maxTokens * 1.8) : maxTokens, ...(json ? {response_format: {type: 'json_object'}} : {}), ...(/gpt-oss/i.test(modelo) && ['Cerebras', 'Groq'].includes(p.nombre) ? {reasoning_effort: 'low'} : {})}),
        });
        if (!r.ok) {
          const motivo = (await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 140);
          nota(p.nombre + '/' + modelo + ': ' + r.status + (motivo ? ' · ' + motivo : ''));
          if (r.status === 429) { // limite por minuto de ESTE modelo (en Groq cada modelo tiene su propio cupo): se bloquea el modelo, no el proveedor, y se prueba el siguiente
            registrarLimite(p.nombre);
            const ra = Number.parseFloat(r.headers?.get?.('retry-after') ?? '');
            modelosBloqueados.set(p.nombre + '/' + modelo, Date.now() + (Number.isFinite(ra) && ra > 0 ? Math.min(ra + 3, 600) : 60) * 1000);
            continue;
          }
          if (r.status === 402 && /FREE_LIMIT|retry after/i.test(motivo)) { descansar(p.nombre, null, 60); nota(p.nombre + ': limite gratis por IP; descansa 1 minuto.'); break; }
          if (r.status === 402) { descansar(p.nombre, r, 21600); nota(p.nombre + ': bloqueado 6 horas por HTTP 402.'); break; }
          if (r.status === 401 || r.status === 403) { descansar(p.nombre, r, 3600); nota(p.nombre + ': bloqueado 1 hora por HTTP ' + r.status + '.'); break; }
          if (r.status >= 500) { descansar(p.nombre, r, 900); nota(p.nombre + ': bloqueado 15 minutos por error del servidor.'); break; }
          fallos++;
          continue;
        }
        let texto = ((await r.json()).choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/gi, '');
        if (json) { const a = texto.indexOf('{'), b = texto.lastIndexOf('}'); try { JSON.parse(texto.slice(a, b + 1)); } catch { nota(`${p.nombre}/${modelo}: JSON roto (${texto.trim() ? texto.trim().length + ' letras' : 'vacío'})`); fallos++; continue; } }
        if (texto.trim()) { ultimoBueno = p.nombre; registrar(p.nombre); const res = {texto, proveedor: p.nombre, modelo}; cachePut(mensajes, {json}, res); return res; }
        nota(`${p.nombre}/${modelo}: vacío`);
      } catch (e) {
        fallos++;
        const detalle = String(e.message ?? e).slice(0, 50);
        nota(p.nombre + '/' + modelo + ': ' + detalle);
        if (e.name === 'TimeoutError' || /timed out|timeout|aborted/i.test(detalle)) {
          descansar(p.nombre, null, 240);
          nota(p.nombre + ': bloqueado 4 minutos tras timeout para evitar solicitudes repetidas que no responden.');
          break;
        }
      }
    }
    // si todos los modelos de este proveedor quedaron en su limite por minuto, el proveedor descansa hasta que se libere el primero
    const libera = lista.slice(0, 3).map((m) => modelosBloqueados.get(p.nombre + '/' + m) ?? 0);
    if (libera.length && libera.every((t) => t > Date.now())) descansar(p.nombre, null, Math.max(5, Math.ceil((Math.min(...libera) - Date.now()) / 1000)));
  }
  return null;
};
export const proveedoresConLlave = () => PROVEEDORES.filter((p) => p.nombre !== 'Cloudflare' && ((process.env[p.clave] || '').trim() || p.sinLlave === true)).map((p) => p.nombre);

/** Modelos de Groq que esta cuenta SÍ tiene, en orden de preferencia. Nunca devuelve una lista vacía. */
export const modelosDisponibles = async (key, base = 'https://api.groq.com/openai/v1') => {
  const preferidos = ['openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'qwen/qwen3-32b', 'meta-llama/llama-4-scout-17b-16e-instruct', 'openai/gpt-oss-120b'];
  try {
    const r = await fetch(`${base}/models`, {headers: {Authorization: `Bearer ${key}`}, signal: AbortSignal.timeout(20000)});
    if (r.ok) {
      const ids = ((await r.json()).data ?? []).map((x) => x.id);
      const buenos = preferidos.filter((m) => ids.includes(m));
      if (buenos.length) return buenos;
    }
  } catch { /* sin lista */ }
  return ['openai/gpt-oss-120b'];
};

/** Prueba UN proveedor con una petición real mínima (la usa el comprobador de llaves). Devuelve {estado: 'ok'|'error'|'sin-llave', detalle, ms}. */
export const probarProveedor = async (nombre) => {
  const p = PROVEEDORES.find((x) => x.nombre === nombre);
  if (!p || p.base === null) return {estado: 'error', detalle: 'proveedor no soportado'};
  const key = (process.env[p.clave] || '').trim();
  if (!key && !p.sinLlave) return {estado: 'sin-llave', detalle: `Falta guardar en GitHub: ${p.clave}`};
  const lista = await elegirModelos(p, key);
  if (!lista.length) return {estado: 'error', detalle: `${p.nombre}: no devolvió lista de modelos${key ? ' (¿llave inválida?)' : ''}`};
  let ultimo = '';
  for (const modelo of lista.slice(0, 2)) {
    const t0 = Date.now();
    try {
      const r = await fetch(`${p.base}/chat/completions`, {method: 'POST', headers: {...(key ? {Authorization: `Bearer ${key}`} : {}), 'Content-Type': 'application/json', ...(p.cabeceras ?? {})}, signal: AbortSignal.timeout(40000), body: JSON.stringify({model: modelo, messages: [{role: 'user', content: 'Responde solo: ok'}], max_tokens: 20, ...(/gpt-oss/i.test(modelo) && p.nombre === 'Cerebras' ? {reasoning_effort: 'low'} : {})})});
      const ms = Date.now() - t0;
      if (r.ok) return {estado: 'ok', detalle: `responde (${modelo}, ${(ms / 1000).toFixed(1)} s)${key ? '' : ' · sin cuenta'}`, ms};
      ultimo = `${p.nombre}: error ${r.status}${r.status === 429 ? ' (descansando: cuota agotada)' : r.status === 401 || r.status === 403 ? ' (llave inválida)' : ''}`;
    } catch (e) { ultimo = `${p.nombre}: ${String(e.message ?? e).slice(0, 60)}`; }
  }
  return {estado: 'error', detalle: ultimo};
};
