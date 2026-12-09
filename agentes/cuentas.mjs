// CUENTAS DEL PANEL (config/cuentas.json) vistas por la fabrica. Cada cuenta tiene idioma, nicho, formatos (shorts / largo) y encendido.
// Regla de seguridad: si el archivo falta o esta roto, NO se bloquea nada (la fabrica sigue con los valores por defecto).
import fs from 'node:fs';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
export const todas = () => { const k = leer('config/cuentas.json', null); return Array.isArray(k?.cuentas) ? k.cuentas : null; };
/** Cuentas ACTIVAS del canal. null = no hay archivo de cuentas (no se aplica ninguna restriccion). */
export const activasDe = (canal = 'lqns') => { const t = todas(); return t ? t.filter((c) => c.canal === canal && c.activa !== false) : null; };
/** ¿Alguna cuenta activa del canal quiere este formato ('shorts' | 'largo')? Sin archivo de cuentas: si. */
export const formatoActivo = (formato, canal = 'lqns') => { const a = activasDe(canal); return a === null ? true : a.some((c) => c.formatos?.[formato] !== false); };
/** Nicho elegido por el usuario para el canal (primera cuenta activa con nicho). Vacio = usar los temas por defecto. */
export const nichoDe = (canal = 'lqns') => String((activasDe(canal) ?? []).map((c) => c.nicho).find((n) => n && String(n).trim()) ?? '').trim();
/** Idiomas de las cuentas activas del canal (para avisar cuando falta la produccion en ese idioma). */
export const idiomasActivos = (canal = 'lqns') => [...new Set((activasDe(canal) ?? []).map((c) => c.idioma).filter(Boolean))];

// ---- FORMULA y TEMAS PEDIDOS desde el chat de cada cuenta (agentes/chat-cuenta.mjs)
const normT = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Formula/estilo escrita en el chat de la cuenta (primera cuenta activa del canal que tenga una). Vacio = la de siempre. */
export const formulaDe = (canal = 'lqns') => String((activasDe(canal) ?? []).map((c) => c.formula).find((f) => f && String(f).trim()) ?? '').replace(/\s+/g, ' ').trim().slice(0, 600);
/** Temas que el dueño pidio por chat, en orden de llegada. */
export const temasPedidos = () => (leer('estado/temas-pedidos.json', {temas: []}).temas ?? []).filter((t) => t?.titulo && !String(t.cuenta ?? '').includes('urbanfiles')).map((t) => t.titulo);
const escribirPedidos = (lista) => { try { fs.mkdirSync('estado', {recursive: true}); fs.writeFileSync('estado/temas-pedidos.json', JSON.stringify({temas: lista}, null, 2) + '\n'); } catch { /* sin disco */ } };
/** El tema ya se uso: sale de la cola. */
export const consumirPedido = (titulo) => { const p = leer('estado/temas-pedidos.json', {temas: []}).temas ?? []; const r = p.filter((t) => normT(t.titulo) !== normT(titulo)); if (r.length !== p.length) escribirPedidos(r); };
/** El tema no se pudo producir: se reintenta una vez mas y luego se descarta (para que un tema malo no bloquee la cola). */
export const fallaPedido = (titulo) => { const p = leer('estado/temas-pedidos.json', {temas: []}).temas ?? []; let c = false; const r = p.map((t) => { if (normT(t.titulo) === normT(titulo)) { c = true; return {...t, intentos: (t.intentos ?? 0) + 1}; } return t; }).filter((t) => (t.intentos ?? 0) < 2); if (c) escribirPedidos(r); };
