// Que motor dibuja el proximo video: el de config/fabrica.json ("3d" o "pixel").
// Seguro: si los 2 ultimos videos terminados fallaron POR EL MOTOR 3D (no por el guion ni por la revision),
// este turno se hace con el dibujo anterior para que el canal no se quede sin videos; el siguiente vuelve a probar el 3D.
import fs from 'node:fs';
let motor = 'pixel';
try { motor = JSON.parse(fs.readFileSync('config/fabrica.json', 'utf8')).motor || 'pixel'; } catch {}
if (motor === '3d') {
  try {
    const hechos = fs.readdirSync('cola').filter((f) => f.endsWith('.json') && !['resumen.json', 'indice.json'].includes(f))
      .map((f) => { try { return JSON.parse(fs.readFileSync(`cola/${f}`, 'utf8')); } catch { return null; } })
      .filter((x) => x && x.estado && x.estado !== 'pendiente' && x.estado !== 'dibujando')
      .sort((a, b) => (b.actualizado ?? '').localeCompare(a.actualizado ?? ''));
    const fallos3d = hechos.slice(0, 2).filter((x) => x.estado === 'fallido' && /3D/.test(x.motivo ?? '')).length;
    if (fallos3d >= 2) { motor = 'pixel'; console.error('motor 3D: 2 fallos seguidos del render 3D -> este turno usa el dibujo anterior'); }
  } catch {}
}
console.log(motor);
