// TEMAS YA PUBLICADOS: nada se repite (Shorts, largo ni canal viejo). Junta la lista fija de config/temas-hechos.json
// con los enlaces de Wikipedia de todos los guiones guardados.
import fs from 'node:fs';
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const temasHechos = () => {
  const set = new Set();
  try { for (const t of JSON.parse(fs.readFileSync('config/temas-hechos.json', 'utf8')).titulos) set.add(norm(t)); } catch { /* sin lista fija */ }
  const archivos = ['mexico/guiones.json'];
  for (const dir of ['guion', 'guion/serie', 'mexico/guion-auto']) if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.json') && !f.endsWith('.palabras.json')) archivos.push(`${dir}/${f}`);
  for (const f of archivos) {
    let txt = ''; try { txt = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const m of txt.matchAll(/wikipedia\.org\/wiki\/([^"'\s\\)·]+)/g)) { try { set.add(norm(decodeURIComponent(m[1]).replace(/_/g, ' '))); } catch { /* enlace raro */ } }
  }
  return set;
};
