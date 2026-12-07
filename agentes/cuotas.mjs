// CUOTAS DE IA: presupuesto diario por proveedor, contador persistente, reparto de llamadas y caché de respuestas.
// Objetivo: que las cuotas gratuitas no se acaben antes de tiempo y que la fábrica reparta las llamadas entre TODOS los proveedores.
//   estado/cuotas.json    -> contadores del día (se reinician solos cada día, hora de República Dominicana UTC-4)
//   config/cuotas.json    -> topes diarios editables (si falta un proveedor se usa TOPES_POR_DEFECTO)
//   estado/cache-llm.json -> respuestas ya obtenidas (misma pregunta = cero gasto; máximo 300, 14 días)
// Los workflows guardan estado/ en el repositorio al terminar, así el conteo sobrevive entre ejecuciones.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const RUTA = path.resolve('estado', 'cuotas.json');
const RUTA_CFG = path.resolve('config', 'cuotas.json');
const RUTA_CACHE = path.resolve('estado', 'cache-llm.json');
// Topes conservadores (por debajo de los planes gratuitos habituales). Se pueden cambiar en config/cuotas.json sin tocar código.
export const TOPES_POR_DEFECTO = {Gemini: 200, Groq: 400, Cerebras: 400, OpenRouter: 40, Mistral: 250, SambaNova: 250, 'NVIDIA NIM': 250, Cohere: 60, 'Z.ai (GLM)': 150, 'Ollama Cloud': 80, LLM7: 150, Requesty: 80, Pollinations: 60, OVHcloud: 60, Cloudflare: 100};
const MAX_LIMITES = 80; // doce 429 en un día = ese proveedor descansa hasta mañana (la mayoría de 429 son límites POR MINUTO: con 3 se eliminaban proveedores buenos a media tarde)

const hoy = () => new Date(Date.now() - 4 * 3600_000).toISOString().slice(0, 10);
const leerJson = (ruta, defecto) => { try { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch { return defecto; } };
const escribir = (ruta, datos) => { try { fs.mkdirSync(path.dirname(ruta), {recursive: true}); fs.writeFileSync(ruta, JSON.stringify(datos, null, 1)); } catch { /* sin disco: se sigue sin persistir */ } };

const cargar = () => {
  const e = leerJson(RUTA, null);
  if (!e || e.fecha !== hoy()) return {fecha: hoy(), usadas: {}, limites: {}, agotados: {}};
  return {usadas: {}, limites: {}, agotados: {}, ...e};
};
let estado = cargar();
const sincronizar = () => { if (estado.fecha !== hoy()) estado = {fecha: hoy(), usadas: {}, limites: {}, agotados: {}}; };

export const topeDe = (nombre) => Number(leerJson(RUTA_CFG, {})[nombre] ?? TOPES_POR_DEFECTO[nombre] ?? 100);
export const usadasDe = (nombre) => { sincronizar(); return estado.usadas[nombre] ?? 0; };
export const restante = (nombre) => { sincronizar(); return estado.agotados[nombre] ? 0 : Math.max(0, topeDe(nombre) - usadasDe(nombre)); };
export const hayCupo = (nombre) => restante(nombre) > 0;
export const fraccion = (nombre) => restante(nombre) / Math.max(1, topeDe(nombre));
export const registrar = (nombre) => { sincronizar(); estado.usadas[nombre] = (estado.usadas[nombre] ?? 0) + 1; escribir(RUTA, estado); };
/** Un 429: no es seguro que sea el tope diario (puede ser por minuto). A la tercera vez en el día, el proveedor descansa hasta mañana. */
export const registrarLimite = (nombre) => { sincronizar(); estado.limites[nombre] = (estado.limites[nombre] ?? 0) + 1; if (estado.limites[nombre] >= MAX_LIMITES) estado.agotados[nombre] = true; escribir(RUTA, estado); };
export const agotar = (nombre) => { sincronizar(); estado.agotados[nombre] = true; escribir(RUTA, estado); };
export const resumenCuotas = () => { sincronizar(); return {fecha: estado.fecha, proveedores: Object.fromEntries(Object.keys({...TOPES_POR_DEFECTO, ...estado.usadas}).map((n) => [n, {usadas: usadasDe(n), tope: topeDe(n), agotado: !!estado.agotados[n]}]))}; };

// ---- caché de respuestas
const clave = (mensajes, opciones) => crypto.createHash('sha1').update(JSON.stringify([mensajes, !!opciones?.json, opciones?.temperatura ?? 0])).digest('hex').slice(0, 20);
export const cacheGet = (mensajes, opciones) => {
  const c = leerJson(RUTA_CACHE, {}), k = clave(mensajes, opciones), x = c[k];
  return x && Date.now() - x.ts < 14 * 86400_000 ? {texto: x.texto, proveedor: x.proveedor + ' (caché)', modelo: x.modelo} : null;
};
export const cachePut = (mensajes, opciones, r) => {
  const c = leerJson(RUTA_CACHE, {});
  c[clave(mensajes, opciones)] = {texto: r.texto, proveedor: r.proveedor, modelo: r.modelo, ts: Date.now()};
  const claves = Object.keys(c);
  if (claves.length > 300) for (const k of claves.sort((a, b) => c[a].ts - c[b].ts).slice(0, claves.length - 300)) delete c[k];
  escribir(RUTA_CACHE, c);
};
