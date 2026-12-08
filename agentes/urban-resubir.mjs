// URBAN FILES: sube a la pagina de Facebook los Reels que ya estan en Instagram (urbanfiles._), uno cada 4 horas,
// con el MISMO texto que tienen en Instagram. Nunca repite; un video que falla 3 veces se salta.
// Uso: WINDSOR_API_KEY=... node agentes/urban-resubir.mjs
import fs from 'node:fs';
import {subirATemporal, publicarConWindsor} from './facebook.mjs';
import {avisarTelefono} from './aviso.mjs';

const FB = '1457255264142834', IG = '17841423936753278', HORAS_ENTRE = 4;
const RUTA = 'oficina-salida/urbanfiles/facebook.json';
// video en el repositorio -> codigo del Reel ya publicado en Instagram
const VIEJOS = [
  ['anuel-karol-link', 'DgiO7qqRQEs'], ['tekashi-testigo-2020', 'DgiXViHB0gV'], ['anuel-delarose-rumor', 'DgispEUhifI'],
  ['lilnaay-huan62-criptox', 'DgkSihMRFpw'], ['anuel-arcangel-guerra', 'DgkjACKRjDi'], ['yankee-mireddys-millones', 'DglYDajBuve'],
  ['cdobleta-45-anos', 'DgnBX0ExZii'], ['bad-bunny-demanda-voz', 'Dgnghr2BRkv'], ['anuel-indulto-trump', 'DgnucJ_hXC2'],
  ['ozuna-kevin-fret', 'DgoTNdFxQEY'], ['rochy-visa', 'DgpfQGoxDMo'],
];
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const guardar = (j) => { fs.mkdirSync('oficina-salida/urbanfiles', {recursive: true}); fs.writeFileSync(RUTA, JSON.stringify(j, null, 2) + '\n'); };

const reg = {posts: [], fallos: {}, textos: {}, ...leer(RUTA, {})};
const hechos = new Set(reg.posts.map((p) => p.id));
const pendientes = VIEJOS.filter(([s]) => !hechos.has(s) && (reg.fallos[s] ?? 0) < 3);
if (!pendientes.length) { console.log('Urban Files: no quedan videos viejos por subir.'); process.exit(0); }
const ultimo = Math.max(0, ...reg.posts.map((p) => Date.parse(p.fecha) || 0));
if (Date.now() - ultimo < HORAS_ENTRE * 3600_000) { console.log(`Urban Files: el ultimo salio hace menos de ${HORAS_ENTRE} h; se espera. Quedan ${pendientes.length}.`); process.exit(0); }
const apiKey = (process.env.WINDSOR_API_KEY ?? '').trim();
if (!apiKey) { console.log('Urban Files: falta WINDSOR_API_KEY.'); process.exit(1); }

// los textos se leen una sola vez de Instagram y se guardan (el plan de prueba de Windsor solo da los ultimos 30 dias)
if (VIEJOS.some(([s]) => !reg.textos[s])) {
  const r = await fetch(`https://connectors.windsor.ai/instagram?api_key=${encodeURIComponent(apiKey)}&date_preset=last_29dT&fields=account_id,media_caption,media_permalink`, {signal: AbortSignal.timeout(180000)});
  const j = await r.json().catch(() => ({}));
  const filas = (j.data ?? j.result ?? []).filter((x) => !x.account_id || String(x.account_id) === IG);
  for (const [s, codigo] of VIEJOS) { const f = filas.find((x) => String(x.media_permalink ?? '').includes(codigo)); if (f?.media_caption) reg.textos[s] = f.media_caption; }
  console.log(`Urban Files: textos leidos de Instagram: ${Object.keys(reg.textos).length} de ${VIEJOS.length}.`);
  guardar(reg);
}

const [slug] = pendientes.find(([s]) => reg.textos[s]) ?? [];
if (!slug) { console.log('Urban Files: no pude leer los textos de Instagram; no se publica nada sin su texto.'); process.exit(1); }
const archivo = `mexico/dibujados/${slug}/${slug}.mp4`;
if (!fs.existsSync(archivo)) { console.log('Urban Files: no esta el video ' + archivo); reg.fallos[slug] = 3; guardar(reg); process.exit(1); }
try {
  const {url} = await subirATemporal({archivo, nombre: `${slug}.mp4`});
  await publicarConWindsor({apiKey, conector: 'facebook_organic', cuenta: FB, accion: 'create_reel', params: {video_url: url, description: reg.textos[slug]}});
  reg.posts.push({id: slug, fecha: new Date().toISOString()});
  guardar(reg);
  console.log(`Urban Files: publicado en Facebook "${slug}" (${reg.posts.length} de ${VIEJOS.length}).`);
} catch (e) {
  reg.fallos[slug] = (reg.fallos[slug] ?? 0) + 1;
  // si falla, tambien se espera antes del siguiente intento
  guardar(reg);
  const msg = String(e.message ?? e).split(apiKey).join('***').slice(0, 300);
  console.log(`Urban Files: fallo "${slug}": ${msg}`);
  if (reg.fallos[slug] >= 3) { try { avisarTelefono('alerta', 'Urban Files: un video no subio a Facebook', `${slug}: ${msg.slice(0, 200)}`); } catch { /* sin aviso */ } }
  process.exitCode = 1;
}
