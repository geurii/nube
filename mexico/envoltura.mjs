// Ejecuta la preparacion y, si falla, guarda el motivo para poder leerlo.
import fs from 'node:fs';
const lineas = [];
for (const m of ['log', 'warn', 'error']) { const o = console[m].bind(console); console[m] = (...a) => { lineas.push(a.join(' ').slice(0, 500)); o(...a); }; }
try { await import('./producir.mjs'); }
catch (e) {
  fs.mkdirSync('mexico/salida', {recursive: true});
  fs.writeFileSync('mexico/salida/error.txt', [String(e?.stack ?? e).slice(0, 2500), '--- ultimas notas', ...lineas.slice(-40)].join('\n'));
  process.exit(1);
}
