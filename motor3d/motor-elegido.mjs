// Que motor dibuja el proximo video: el de config/fabrica.json ("3d" o "pixel").
//   node motor3d/motor-elegido.mjs          -> Shorts de la fabrica ("motor")
//   node motor3d/motor-elegido.mjs largo    -> video largo diario ("largo": {"motor": ...})
// Seguro: si los 2 ultimos videos terminados fallaron POR EL MOTOR 3D (no por el guion ni por la revision),
// este turno se hace con el dibujo anterior para que el canal no se quede sin videos; el siguiente vuelve a probar el 3D.
// En el largo: si el intento anterior del dia fallo por el 3D, el siguiente usa el camino anterior (y el que sigue vuelve al 3D).
import fs from 'node:fs';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const largo = process.argv[2] === 'largo';
const cfg = leer('config/fabrica.json', {});
let motor = (largo ? cfg.largo?.motor : cfg.motor) || 'pixel';
if (motor === '3d' && largo) {
  // el plan del largo guarda el motivo del intento anterior del dia (motivoAnterior) antes de empezar uno nuevo
  const hoy = leer(`cola/largos/${new Date().toISOString().slice(0, 10)}.json`, {});
  if (/3D/.test(hoy.motivoAnterior ?? '')) { motor = 'pixel'; console.error('largo: el intento 3D anterior de hoy fallo -> este intento usa el camino anterior'); }
} else if (motor === '3d') {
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
