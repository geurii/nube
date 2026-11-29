// Prepara las imagenes del Paricutin SIN inteligencia artificial:
// dibujos pixel a pixel (maizal) + fotos reales de dominio publico (Wikimedia Commons).
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {dibujarMaizal, guardarPng} from './maizal.mjs';

const id = 'lqns-paricutin-volcan-maizal';
const g = JSON.parse(fs.readFileSync('mexico/video.json', 'utf8'));
for (const d of ['public/referencias', 'public/pintados', 'guion/serie', 'mexico/salida', 'tmp-mexico']) fs.mkdirSync(d, {recursive: true});

// 1) fotos libres: se comprueba la licencia en vivo antes de usarlas
const FOTOS = {
  noche: 'Paricutin 30 613.jpg', noche46: 'Seger 46 night.jpeg', humo: 'Paricutin 30 612.jpg',
  iglesia: 'Paricutin2.jpg', cono: 'Paricutín volcano.jpg',
};
const UA = {'User-Agent': 'LQNS-video/1.0'};
const creditos = [];
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
// la pagina de fotos limita las peticiones: si responde 429 se espera lo que pida y se reintenta con calma
const pedir = async (url, que) => {
  for (let intento = 1; ; intento++) {
    const r = await fetch(url, {headers: UA});
    if (r.ok) return r;
    const pide = Number(r.headers.get('retry-after')) || 0;
    console.log(`${que}: respuesta ${r.status}, intento ${intento}, retry-after ${pide}`);
    if (intento >= 7 || (r.status !== 429 && r.status < 500) || pide > 600) throw new Error('no se pudo bajar ' + que + ': ' + r.status + ' (retry-after ' + pide + ')');
    await esperar(Math.max(pide, 30 * intento) * 1000);
  }
};
for (const [clave, archivo] of Object.entries(FOTOS)) {
  const q = new URLSearchParams({action: 'query', format: 'json', titles: 'File:' + archivo, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960'});
  const j = await (await pedir('https://commons.wikimedia.org/w/api.php?' + q, 'datos de ' + archivo)).json();
  const i = Object.values(j.query.pages)[0]?.imageinfo?.[0];
  const licencia = i?.extmetadata?.LicenseShortName?.value ?? '';
  if (!/^(public domain|cc0)/i.test(licencia)) throw new Error('foto sin licencia libre: ' + archivo + ' (' + licencia + ')');
  const r = await pedir(i.thumburl || i.url, archivo);
  fs.writeFileSync(`tmp-mexico/${clave}.jpg`, Buffer.from(await r.arrayBuffer()));
  creditos.push({archivo, licencia, pagina: i.descriptionurl});
  await new Promise((ok) => setTimeout(ok, 12000));
}

// 2) encuadres verticales 540x960
const ffmpeg = (entrada, filtro, salida) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', entrada, '-filter_complex', filtro, '-frames:v', '1', '-q:v', '2', salida], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr);
};
// llena la pantalla recortando; fx/fy = punto de interes, z = acercamiento
const lleno = (foto, nombre, fx = 0.5, fy = 0.5, z = 1) => ffmpeg(`tmp-mexico/${foto}.jpg`,
  `scale=540:960:force_original_aspect_ratio=increase,scale=trunc(iw*${z}/2)*2:trunc(ih*${z}/2)*2:flags=lanczos,crop=540:960:(iw-540)*${fx}:(ih-960)*${fy}`, `public/referencias/mx-${nombre}.jpg`);
// foto grande en el centro-arriba sobre su propio fondo desenfocado (no tapa los subtitulos)
const marco = (foto, nombre, ancho = 1, fx = 0.5) => ffmpeg(`tmp-mexico/${foto}.jpg`,
  `split[a][b];[a]scale=540:960:force_original_aspect_ratio=increase,crop=540:960,boxblur=18:2,eq=brightness=-0.22[bg];[b]crop=iw*${ancho}:ih:(iw-iw*${ancho})*${fx}:0,scale=540:-2:flags=lanczos[fg];[bg][fg]overlay=0:410-h/2`, `public/referencias/mx-${nombre}.jpg`);

marco('noche', 'noche-a', 0.72); lleno('noche', 'noche-b', 0.5, 0.45, 1.05); marco('noche46', 'noche46-a', 0.7);
lleno('noche46', 'noche46-b', 0.5, 0.5, 1.15); lleno('noche', 'noche-c', 0.42, 0.75, 1.6);
lleno('humo', 'humo-a'); lleno('humo', 'humo-b', 0.45, 0.12, 1.45); lleno('humo', 'humo-c', 0.8, 0.8, 1.35);
marco('iglesia', 'iglesia-a', 0.92, 0.6); lleno('iglesia', 'iglesia-b', 0.8, 0.5, 1); lleno('iglesia', 'iglesia-c', 0.45, 0.65, 1.15);
marco('iglesia', 'iglesia-d', 0.55, 0.95);
marco('cono', 'cono-a', 0.85); lleno('cono', 'cono-b', 0.42, 0.5, 1.05);

// 3) ilustraciones del maizal
const D = {
  calma: {}, g1: {grieta: 0.4}, g2: {grieta: 0.75, humo: 0.08, semilla: 2}, g3: {grieta: 1, humo: 0.22, rocas: 14, semilla: 3},
  brota: {paleta: 'humo', humo: 0.72, monte: 0.1, rocas: 44, semilla: 4}, parcela: {semilla: 9},
  sale: {paleta: 'humo', grieta: 1, humo: 0.55, rocas: 30, ceniza: 220, semilla: 6},
  monte1: {paleta: 'humo', monte: 0.22, humo: 0.5, rocas: 26, ceniza: 200, semilla: 7},
  monte2: {paleta: 'humo', monte: 0.45, humo: 0.7, rocas: 30, ceniza: 260, semilla: 8},
  monte3: {paleta: 'ceniza', monte: 0.7, humo: 0.85, ceniza: 650, semilla: 10},
  monte4: {paleta: 'ceniza', monte: 1, humo: 0.95, ceniza: 900, semilla: 11},
  ceniza: {paleta: 'ceniza', ceniza: 1100, semilla: 12},
  terreno: {paleta: 'tarde', monte: 0.38, humo: 0.45, rocas: 18, semilla: 13},
};
for (const [n, o] of Object.entries(D)) guardarPng(`public/referencias/mx-${n}.png`, dibujarMaizal(o));

// 4) guion visual: cada cuadro acompana lo que dice la voz
const ESCENAS = [
  ['calma.png', 'g1.png', 'g2.png', 'g3.png', 'brota.png', 'noche-a.jpg', 'noche-b.jpg'],
  ['parcela.png', 'sale.png', 'noche-c.jpg', 'monte1.png', 'monte2.png', 'humo-a.jpg'],
  ['humo-b.jpg', 'noche46-a.jpg', 'monte3.png', 'monte4.png', 'ceniza.png', 'humo-c.jpg'],
  ['noche46-b.jpg', 'iglesia-a.jpg', 'iglesia-c.jpg', 'iglesia-b.jpg', 'iglesia-d.jpg'],
  ['cono-a.jpg', 'cono-b.jpg', 'humo-a.jpg', 'terreno.png', 'noche-a.jpg', 'calma.png'],
];
const FUEGO = /^(g1|g2|g3|brota|sale|monte1|monte2|terreno|noche)/;
const CENIZA = /^(monte3|monte4|ceniza|humo)/;
g.escenas.forEach((e, i) => {
  e.fondo = ESCENAS[i].map((archivo, k) => {
    const asset = `${id}-s${i + 1}-${String.fromCharCode(97 + k)}`;
    const capas = [{t: 'foto', archivo: 'mx-' + archivo, x0: 0, y0: 0, x1: 1, y1: 1, pixel: 2, zoom: 1, pan: false, onda: 1, ondaFuerza: 0, cielo: 0, cieloFuerza: 0, latido: FUEGO.test(archivo) ? 0.09 : 0.03}];
    if (FUEGO.test(archivo)) capas.push({t: 'particulas', tipo: 'brasas', n: 45, color: '#ff9a3c'}, {t: 'particulas', tipo: 'brasas', n: 18, color: '#ffd24a'});
    else if (CENIZA.test(archivo)) capas.push({t: 'particulas', tipo: 'nieve', n: 90, color: '#b9b4ac'}, {t: 'particulas', tipo: 'nieve', n: 40, color: '#7d7973'});
    else capas.push({t: 'particulas', tipo: 'polvo', n: 24, color: '#f2dfb0'}, {t: 'particulas', tipo: 'polvo', n: 12, color: '#ffffff'});
    fs.writeFileSync(`public/pintados/${asset}.json`, JSON.stringify({cielo: ['#0b0a12', '#241c2c', '#4a2f33'], capas}));
    return 'pintado:' + asset;
  });
});
fs.writeFileSync('mexico/salida/informe.json', JSON.stringify({metodo: 'sin IA: dibujos propios y fotos libres', creditos, planos: g.escenas.map((e) => e.fondo.length)}, null, 1));
fs.writeFileSync(`guion/serie/${id}.json`, JSON.stringify(g, null, 2));

// 5) solo en esta rama de prueba: se muestran todos los cuadros preparados, repartidos por igual (gancho mas rapido, nunca mas de 3 s)
const v = process.env.RUTA_VIDEO_TSX || 'src/Video.tsx';
let s = fs.readFileSync(v, 'utf8');
const cambios = [
  ['return Array.from({length: n}).map((_, k) => {', 'const m = lista.length;\n    return Array.from({length: m}).map((_, k) => {'],
  ['(total * k) / n)', '(total * k) / m)'],
  ['(total * (k + 1)) / n)', '(total * (k + 1)) / m)'],
  ['ultimo: k === n - 1,', 'ultimo: k === m - 1,'],
];
for (const [a, b] of cambios) {
  if (!s.includes(a)) throw new Error('Video.tsx cambio: no se pudo ajustar el ritmo (' + a + ')');
  s = s.replace(a, b);
}
fs.writeFileSync(v, s);
console.log('imagenes listas:', g.escenas.map((e) => e.fondo.length).join(' '));
