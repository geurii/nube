// Fabrica de la serie de Mexico. Uso: node mexico/serie.mjs <panel|preparar|revisar-fotos> <slug>
// Nunca publica nada. Si algo falla, deja el motivo en mexico/resultados/<slug>/estado.json
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';

const [paso, slug] = process.argv.slice(2);
const TEMAS = JSON.parse(fs.readFileSync('mexico/temas.json', 'utf8'));
const tema = TEMAS[slug];
const texto = JSON.parse(fs.readFileSync(slug.endsWith('-en') ? 'mexico/ingles.json' : 'mexico/guiones.json', 'utf8')).temas.find((t) => t.slug === slug);
if ((!tema && paso !== 'panel') || !texto) throw new Error('tema desconocido: ' + slug);
const id = 'lqns-' + slug;
const dir = `mexico/resultados/${slug}`;
fs.mkdirSync(dir, {recursive: true});
const anotar = (datos) => {
  const antes = fs.existsSync(`${dir}/estado.json`) ? JSON.parse(fs.readFileSync(`${dir}/estado.json`, 'utf8')) : {};
  fs.writeFileSync(`${dir}/estado.json`, JSON.stringify({...antes, ...datos, publicado: false}, null, 1));
};
const TIPOS = ['hook', 'historia', 'historia', 'revelacion', 'veredicto'];
const guion = {
  titulo: texto.titulo, formato: 'short', plataforma: 'youtube', canal: 'lqns', voz: 'es-MX-JorgeNeural', velocidad: -2, tono: -6,
  audio: `audio/${id}.wav`, musica: 'musica/firma-canal.mp3', orientacion: 'vertical', personaje: {visible: false},
  creado: new Date().toISOString(), estilo: 'gancho', ganchoTexto: texto.ganchoTexto,
  publicacion: {titulo: texto.titulo, descripcion: texto.descripcion}, estado: 'pendiente_revision_del_usuario',
  escenas: texto.escenas.map((t, i) => ({tipo: TIPOS[i], texto: t})),
};
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const MINIMO = 70; // regla fija del canal

async function panel() {
  const {chatAlternativo, diagnosticoRespaldo} = await import('../agentes/llm.mjs');
  const {evaluarGuionConPanel} = await import('../agentes/panel-guion.mjs');
  let quien = null;
  const llamar = async (mensajes) => {
    const r = await chatAlternativo(mensajes, {maxTokens: 2500, json: true});
    if (!r) throw new Error('ningun proveedor respondio: ' + diagnosticoRespaldo.slice(-6).join(' | '));
    quien = r.proveedor + ' / ' + r.modelo;
    return JSON.parse(r.texto.slice(r.texto.indexOf('{'), r.texto.lastIndexOf('}') + 1));
  };
  let ultimo = '';
  for (let intento = 1; intento <= 4; intento++) {
    try {
      const r = await evaluarGuionConPanel({llamar, guion});
      const pasa = r.aprobado && (r.sinPanel || r.retencion >= MINIMO);
      anotar({fase: pasa ? 'guion_aprobado' : 'guion_rechazado', retencion: r.retencion, resumen: r.resumen, mejora: r.mejora, juez: quien});
      console.log(r.resumen);
      if (!pasa) process.exit(3);
      return;
    } catch (e) {
      ultimo = String(e.message ?? e).slice(0, 400);
      console.log(`panel intento ${intento}: ${ultimo}`);
      if (intento < 4) await esperar(5 * 60 * 1000);
    }
  }
  anotar({fase: 'panel_sin_respuesta', motivo: ultimo});
  process.exit(4);
}

const UA = {'User-Agent': 'LQNS-video/1.0'};
const pedir = async (url, que) => {
  for (let intento = 1; ; intento++) {
    const r = await fetch(url, {headers: UA});
    if (r.ok) return r;
    const pide = Number(r.headers.get('retry-after')) || 0;
    console.log(`${que}: respuesta ${r.status}, intento ${intento}, retry-after ${pide}`);
    if (intento >= 7 || (r.status !== 429 && r.status < 500) || pide > 600) throw new Error(`no se pudo bajar ${que}: ${r.status}`);
    await esperar(Math.max(pide, 30 * intento) * 1000);
  }
};
const ffmpeg = (entrada, filtro, salida) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', entrada, '-filter_complex', filtro, '-frames:v', '1', '-q:v', '2', salida], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr);
};
const cambiarArchivo = (ruta, cambios) => {
  let s = fs.readFileSync(ruta, 'utf8');
  for (const [a, b] of cambios) {
    if (!s.includes(a)) throw new Error(`${ruta} cambio: no se encontro (${a})`);
    s = s.replace(a, b);
  }
  fs.writeFileSync(ruta, s);
};

async function preparar() {
  throw new Error('BLOQUEADO el 29 nov 2026: el usuario no quiere fotos reales. No se crean mas videos con fotos.');
  for (const d of ['public/referencias', 'public/pintados', 'guion/serie', 'tmp-mexico']) fs.mkdirSync(d, {recursive: true});
  const creditos = [];
  for (const [clave, archivo] of Object.entries(tema.fotos)) {
    const q = new URLSearchParams({action: 'query', format: 'json', titles: 'File:' + archivo, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960'});
    const j = await (await pedir('https://commons.wikimedia.org/w/api.php?' + q, 'datos de ' + archivo)).json();
    const i = Object.values(j.query.pages)[0]?.imageinfo?.[0];
    const licencia = i?.extmetadata?.LicenseShortName?.value ?? '';
    if (!/^(public domain|cc0)/i.test(licencia)) throw new Error(`foto sin licencia libre: ${archivo} (${licencia})`);
    fs.writeFileSync(`tmp-mexico/${clave}.jpg`, Buffer.from(await (await pedir(i.thumburl || i.url, archivo)).arrayBuffer()));
    creditos.push({archivo, licencia, pagina: i.descriptionurl});
    await esperar(12000);
  }
  guion.escenas.forEach((e, i) => {
    e.fondo = tema.escenas[i].map((cuadro, k) => {
      const [foto, modo, a, b, z] = cuadro.split(' ');
      const letra = String.fromCharCode(97 + k);
      const nombre = `mx-${slug}-${i + 1}${letra}.jpg`;
      // m = foto entera arriba sobre su fondo difuminado (sin llegar a los subtitulos); l = pantalla llena
      const filtro = modo === 'm'
        ? `split[a][b];[a]scale=540:960:force_original_aspect_ratio=increase,crop=540:960,boxblur=18:2,eq=brightness=-0.22[bg];[b]crop=iw*${a}:ih:(iw-iw*${a})*${b}:0,scale=540:620:force_original_aspect_ratio=decrease:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:390-h/2`
        : `scale=540:960:force_original_aspect_ratio=increase,scale=trunc(iw*${z}/2)*2:trunc(ih*${z}/2)*2:flags=lanczos,crop=540:960:(iw-540)*${a}:(ih-960)*${b}`;
      ffmpeg(`tmp-mexico/${foto}.jpg`, filtro, `public/referencias/${nombre}`);
      const brasas = tema.ambiente === 'brasas';
      const capas = [{t: 'foto', archivo: nombre, x0: 0, y0: 0, x1: 1, y1: 1, pixel: 2, zoom: 1, pan: false, onda: 1, ondaFuerza: 0, cielo: 0, cieloFuerza: 0, latido: brasas ? 0.07 : 0.03},
        {t: 'particulas', tipo: brasas ? 'brasas' : 'polvo', n: brasas ? 40 : 24, color: brasas ? '#ff9a3c' : '#f2dfb0'},
        {t: 'particulas', tipo: brasas ? 'brasas' : 'polvo', n: 12, color: brasas ? '#ffd24a' : '#ffffff'}];
      const asset = `${id}-s${i + 1}-${letra}`;
      fs.writeFileSync(`public/pintados/${asset}.json`, JSON.stringify({cielo: ['#0b0a12', '#241c2c', '#4a2f33'], capas}));
      return 'pintado:' + asset;
    });
  });
  fs.writeFileSync(`guion/serie/${id}.json`, JSON.stringify(guion, null, 2));
  // ajustes del motor solo en esta rama: cuadros repartidos por igual (maximo 3 s) y sin fondo negro en el primer instante
  cambiarArchivo('src/Video.tsx', [
    ['return Array.from({length: n}).map((_, k) => {', 'const m = lista.length;\n    return Array.from({length: m}).map((_, k) => {'],
    ['(total * k) / n)', '(total * k) / m)'],
    ['(total * (k + 1)) / n)', '(total * (k + 1)) / m)'],
    ['ultimo: k === n - 1,', 'ultimo: k === m - 1,'],
  ]);
  cambiarArchivo('src/components/Fondo.tsx', [['const aparicion = interpolate(', 'const aparicion = indice === 0 ? 1 : interpolate(']]);
  anotar({fase: 'imagenes_listas', creditos});
}

function revisar() {
  const mp4 = `out/serie/${id}-subida.mp4`;
  const correr = (cmd, args) => {
    const r = spawnSync(cmd, args, {encoding: 'utf8'});
    if (r.status !== 0) throw new Error(cmd + ': ' + r.stderr);
    return r.stdout + r.stderr;
  };
  const m = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,width,height', '-of', 'json', mp4], {encoding: 'utf8'}).stdout);
  const dur = Number(m.format.duration);
  const video = m.streams.find((s) => s.codec_type === 'video');
  const volumen = Number(/mean_volume: (-?[\d.]+)/.exec(correr('ffmpeg', ['-hide_banner', '-i', mp4, '-vn', '-af', 'volumedetect', '-f', 'null', '-']))?.[1]);
  const fallas = [];
  if (!(dur >= 40 && dur <= 75)) fallas.push('duracion rara: ' + dur);
  if (video?.width !== 1080 || video?.height !== 1920) fallas.push('tamano de imagen incorrecto');
  if (!m.streams.some((s) => s.codec_type === 'audio') || !(volumen > -35)) fallas.push('sin audio audible: ' + volumen);
  fs.copyFileSync(mp4, `${dir}/${slug}.mp4`);
  correr('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', `fps=32/${dur},scale=270:480,tile=8x4`, '-frames:v', '1', `${dir}/hoja.jpg`]);
  anotar({fase: fallas.length ? 'video_con_fallas' : 'listo_para_revisar', duracion: dur, volumenMedio: volumen, fallas});
  if (fallas.length) throw new Error(fallas.join('; '));
}

try {
  if (paso === 'panel') await panel();
  else if (paso === 'preparar') await preparar();
  else if (paso === 'revisar') revisar();
  else throw new Error('paso desconocido: ' + paso);
} catch (e) {
  anotar({fase: 'fallo_en_' + paso, motivo: String(e.stack ?? e).slice(0, 1200)});
  throw e;
}
