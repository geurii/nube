// METRICAS REALES para el panel: convierte la analitica de YouTube (agentes/analytics.mjs) en estado/metricas.json.
// Nunca inventa: si YouTube no respondio, deja el ultimo dato bueno y anota el error y la fecha del dato.
import fs from 'node:fs';
const CANAL = (process.env.CANAL || 'lqns').trim();
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const a = leer(`oficina-salida/${CANAL}/analitica.json`, null);
const prev = leer('estado/metricas.json', {});
const salida = {...prev, canal: CANAL, comprobado: new Date().toISOString()};
if (!a?.meta) salida.error = 'Aún no hay datos de YouTube (revisa los secretos YT_* y que la YouTube Analytics API esté activada).';
else {
  const m = a.meta, v = a.ultimos28Dias ?? {};
  Object.assign(salida, {
    datoDe: a.fecha, error: a.error && a.fechaError > a.fecha ? a.error : null,
    suscriptores: m.suscriptores, horas12Meses: m.horas12Meses, vistasShorts90: m.vistasShorts90,
    vistas28: v.views ?? null, minutos28: v.estimatedMinutesWatched ?? null, retencionPct28: v.averageViewPercentage ?? null,
    suscriptoresGanados28: v.subscribersGained ?? null, suscriptoresPerdidos28: v.subscribersLost ?? null,
    porVideo: (a.porVideo ?? []).slice(0, 8).map((x) => ({id: x.id, vistas: x.vistas, retencionPct: x.retencionPct})),
  });
  if (a.error && !salida.error) salida.error = null;
}
fs.mkdirSync('estado', {recursive: true});
fs.writeFileSync('estado/metricas.json', JSON.stringify(salida, null, 2));
console.log(salida.error ? 'Métricas: ' + salida.error : `Métricas: ${salida.suscriptores ?? '?'} suscriptores, ${salida.horas12Meses} h (12 meses), dato de ${salida.datoDe}`);
