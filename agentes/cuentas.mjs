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
