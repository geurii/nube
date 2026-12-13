// MOTOR 3D para el VIDEO LARGO (16:9, ~9 min): convierte el guion del largo (guion/serie/lqns-<slug>.json, de agentes/largo-auto.mjs)
// en el guion que leen motor3d/voz.mjs y motor3d/plan.mjs: una frase por oracion. Cada frase tiene su propio escenario y la camara
// cambia cada ~2,5 s, asi el video largo nunca se queda en la misma escena (orden del dueno, 13 dic 2026).
// Uso: node motor3d/largo.mjs <guion-largo.json> <salida.json>
import fs from 'node:fs';
const [entrada, salida] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(entrada, 'utf8'));
const nPal = (t) => t.split(/\s+/).filter(Boolean).length;
// una oracion muy larga se parte en la coma mas cercana a la mitad (si las dos mitades tienen al menos 8 palabras)
const partirLarga = (t) => {
  if (nPal(t) <= 38) return [t];
  const pal = t.split(' '); let mejor = -1;
  for (let i = 7; i < pal.length - 8; i++) if (/,$/.test(pal[i]) && (mejor < 0 || Math.abs(i - pal.length / 2) < Math.abs(mejor - pal.length / 2))) mejor = i;
  return mejor < 0 ? [t] : [pal.slice(0, mejor + 1).join(' '), pal.slice(mejor + 1).join(' ')];
};
const frases = [];
for (const e of g.escenas ?? []) {
  const texto = String(typeof e === 'string' ? e : e?.texto ?? '').replace(/\s+/g, ' ').trim();
  if (!texto) continue;
  const inicio = frases.length; let cur = '';
  for (const o of texto.split(/(?<=[.!?…])\s+/u)) {
    cur = cur ? `${cur} ${o}` : o;
    if (nPal(cur) >= 7) { frases.push(...partirLarga(cur)); cur = ''; }
  }
  if (cur) { if (frases.length > inicio) frases[frases.length - 1] += ` ${cur}`; else frases.push(cur); }  // un pedazo corto se une a la oracion anterior de la misma escena
}
if (!frases.length) { console.error('el guion del largo no tiene texto'); process.exit(1); }
fs.writeFileSync(salida, JSON.stringify({titulo: g.titulo, ganchoTexto: g.titulo, formato: 'largo', escenas: frases}, null, 1));
console.log(`largo 3D: ${frases.length} frases (${frases.reduce((a, f) => a + nPal(f), 0)} palabras)`);
