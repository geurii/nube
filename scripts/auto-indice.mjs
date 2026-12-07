// Junta mexico/auto/<slug>.json en mexico/auto/temas.json y personajes/*.json en personajes/index.json (solo fichas aprobadas).
// Remotion lee estos dos indices al renderizar. Se ejecuta antes de cada render.
import fs from 'node:fs';
const leer = (dir, ok = () => true) => Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !['temas.json', 'index.json'].includes(f)).map((f) => JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'))).filter(ok).map((j) => [j.slug, j]));
fs.mkdirSync('mexico/auto', {recursive: true}); fs.mkdirSync('personajes', {recursive: true});
fs.writeFileSync('mexico/auto/temas.json', JSON.stringify(leer('mexico/auto')));
fs.writeFileSync('personajes/index.json', JSON.stringify(leer('personajes', (j) => j.aprobado === true)));
console.log('indices listos');
