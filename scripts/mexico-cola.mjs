// Cola de Mexico: un video cada 6 horas. Cuando los 15 esten publicados, reanuda los que quedan del lote de 30 (tambien cada 6 horas).
// Solo publica los que estan "aprobado" Y tienen su video en la rama mexico-prueba. Uno solo por ejecucion y nunca repite.
import fs from 'node:fs';
const COLA = 'agentes/mexico-cola.json', LOTE = 'agentes/lote-30-publicacion.json';
const HORA = 3600 * 1000;
const MARGEN = 65 * 60 * 1000; // la ejecucion de cada hora espera como mucho esto hasta la hora exacta
const leer = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (d !== undefined) return d; throw e; } };
const guardar = (f, x) => fs.writeFileSync(f, JSON.stringify(x, null, 2) + '\n');
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const publicado = (v) => v.estado.startsWith('publicado');
const esperar = (ms) => new Promise((o) => setTimeout(o, ms));

const reanudarAnteriores = (cola) => {
  if (cola.anterioresReanudados || !cola.videos.every(publicado)) return false;
  const l = leer(LOTE);
  if (l.fase !== 'pausado') return false;
  Object.assign(l, {fase: 'ready_to_publish', intervalMinutes: cola.intervaloHoras * 60, nextAt: cola.nextAt, reanudadoEn: new Date().toISOString()});
  guardar(LOTE, l);
  cola.anterioresReanudados = true; cola.fase = 'terminada';
  console.log('Los 15 de Mexico ya salieron: se reanudan los anteriores cada ' + cola.intervaloHoras + ' horas.');
  return true;
};

const paso = process.argv[2];
const cola = leer(COLA);

if (paso === '--prepare') {
  // una subida que quedo a medias no se repite sola: se marca para revisarla a mano
  for (const v of cola.videos) if (v.estado === 'publicando') v.estado = 'publicado_revisar';
  const cambio = reanudarAnteriores(cola);
  guardar(COLA, cola);
  out('cambio', String(cambio));
  const sig = cola.videos.find((v) => v.estado === 'aprobado');
  const falta = cola.nextAt ? Date.parse(cola.nextAt) - Date.now() : 0;
  if (cola.fase !== 'activa' || !sig || falta > MARGEN) {
    out('enabled', 'false');
    console.log(cola.fase !== 'activa' ? 'La cola no esta activa.' : !sig ? 'No hay videos aprobados pendientes (faltan por dibujar).' : 'Todavia no toca. Siguiente: ' + cola.nextAt);
    process.exit(0);
  }
  out('enabled', 'true'); out('tema', sig.slug); out('id', 'lqns-' + sig.slug);
  console.log('Toca: ' + sig.slug + ' a las ' + (cola.nextAt ?? 'ahora'));
} else if (paso === '--wait') {
  const falta = cola.nextAt ? Date.parse(cola.nextAt) - Date.now() : 0;
  if (falta > 0) await esperar(falta);
} else if (paso === '--reserve') {
  const v = cola.videos.find((x) => x.slug === process.env.TEMA);
  if (cola.fase !== 'activa' || !v || v.estado !== 'aprobado') throw new Error('El video ya no esta aprobado o la cola se pauso.');
  if (cola.nextAt && Date.parse(cola.nextAt) - Date.now() > 60000) throw new Error('Todavia no es la hora.');
  v.estado = 'publicando'; v.reservadoEn = new Date().toISOString();
  guardar(COLA, cola);
} else if (paso === '--finalize') {
  const v = cola.videos.find((x) => x.slug === process.env.TEMA);
  const id = 'lqns-' + v.slug;
  const lista = (n) => leer(`oficina-salida/lqns/${n}.json`, {posts: []}).posts ?? [];
  const redes = {
    youtube: leer('oficina-salida/lqns/producidos.json', []).includes(v.slug),
    facebook: lista('facebook').some((p) => p.id === id),
    instagram: lista('instagram').some((p) => p.id === id),
    tiktok: lista('tiktok').some((p) => p.id === id),
  };
  const faltan = Object.keys(redes).filter((k) => !redes[k]);
  v.redes = redes;
  v.estado = faltan.length ? 'publicado_con_pendientes' : 'publicado';
  cola.nextAt = new Date(Date.parse(v.reservadoEn) + cola.intervaloHoras * HORA).toISOString();
  if (faltan.length) console.log('::warning::' + id + ' sin confirmacion en: ' + faltan.join(', '));
  else console.log(id + ' confirmado en las cuatro redes. Siguiente: ' + cola.nextAt);
  reanudarAnteriores(cola);
  guardar(COLA, cola);
} else throw new Error('paso desconocido');
