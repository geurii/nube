// Prepara un video 100 % dibujado y animado (sin fotos). Uso: node mexico/dibujado.mjs <slug>
import fs from 'node:fs';

const pedido = process.argv[2];
// prueba en ingles: mismo dibujo y mismos hechos que el tema base, texto de mexico/ingles.json, voz Brian
const EN = pedido.endsWith('-en') ? JSON.parse(fs.readFileSync('mexico/ingles.json', 'utf8')).temas.find((t) => t.slug === pedido) : null;
const slug = EN ? EN.base : pedido;
const SERIE = {
  'paricutin-volcan-maizal': {nombre: 'mxparicutin', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[3,4],[2,5,6],[7,8,9],[10,11]]},
  'naica-cueva-cristales': {nombre: 'mxnaica', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3],[4,5],[6,7],[8,9,10,11]]},
  'teotihuacan-mercurio-piramide': {nombre: 'mxteotihuacan', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3],[4,5,6],[7,8],[9,10,11]]},
  'robo-museo-antropologia-1985': {nombre: 'mxmuseo', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3],[4,5,6],[7,8,9],[10,11,12]]},
  'guerra-de-los-pasteles': {nombre: 'mxpasteles', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[1,2],[3,4],[5,6,7],[8,9,0],[10,11]]},
  'coyolxauhqui-electricistas': {nombre: 'mxcoyolxauhqui', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3],[4,5],[6,7,8],[9,10,11]]},
  'tumba-escondida-palenque': {nombre: 'mxpalenque', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,2],[1,3],[4,5,6],[7,8,9],[10,11,12]]},
  'mariposas-monarca-1975': {nombre: 'mxmonarca', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3,4],[5,6,7],[8,9,10],[11,12,13]]},
  'cueva-inundada-tulum': {nombre: 'mxtulum', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3,4],[5,6,7],[8,9,10],[11,12,13]]},
  'cdmx-se-hunde': {nombre: 'mxhunde', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3,4],[5,6,7],[8,9,10],[11,12,13]]},
  'caso-avion-1971': {nombre: 'cfcaso1971', registro: 'REGISTRO_LOTE13', archivo: 'PixelLote13', planos: [[0,8],[1,2,3],[4,5,6],[7,8,9,10],[11,9]]},
  'anuel-carcel-disco': {nombre: 'ufanuel2016', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [[0,9],[1,2,3],[4,0,5],[6,7,5,6],[8,9,10]]},
  'anuel-delarose-rumor': {nombre: 'ufrose2026', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufrose2026:0','ufrose2026:0@1','ufrose2026:3','ufrose2026:3@2','ufrose2026:0@4','ufrose2026:0@5','ufrose2026:2'],['ufrose2026:1','ufrose2026:1@1','ufrose2026:1@3','ufrose2026:4','ufrose2026:4@1','ufrose2026:1@2','ufrose2026:1'],['ufrose2026:2','ufrose2026:2@1','ufrose2026:2@3','ufrose2026:0@1','ufrose2026:1@1'],['ufrose2026:5','ufrose2026:5@3','ufrose2026:6','ufrose2026:6@4','ufrose2026:6@5','ufrose2026:5@2','ufrose2026:4@1'],['ufrose2026:7','ufrose2026:7@1','ufrose2026:1','ufrose2026:1@1']]},
  'lilnaay-huan62-criptox': {nombre: 'ufcriptox2026', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufcriptox2026:0','ufcriptox2026:0@4','ufcriptox2026:0@5','ufcriptox2026:4','ufcriptox2026:4@2','ufcriptox2026:3'],['ufcriptox2026:1','ufcriptox2026:1@3','ufcriptox2026:2','ufcriptox2026:2@1'],['ufcriptox2026:3','ufcriptox2026:3@3','ufcriptox2026:5','ufcriptox2026:5@2','ufcriptox2026:7','ufcriptox2026:7@1','ufcriptox2026:4@1'],['ufcriptox2026:6','ufcriptox2026:6@3','ufcriptox2026:8','ufcriptox2026:8@4','ufcriptox2026:8@5','ufcriptox2026:9@1','ufcriptox2026:6@2'],['ufcriptox2026:9@3','ufcriptox2026:9','ufcriptox2026:10']]},
  'anuel-indulto-trump': {nombre: 'ufindulto2026', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufindulto2026:0','ufindulto2026:0@4','ufindulto2026:0@5','ufindulto2026:1','ufindulto2026:4','ufindulto2026:0@1'],['ufanuel2016:1','ufanuel2016:1@1','ufanuel2016:2','ufanuel2016:2@1','ufanuel2016:3','ufanuel2016:3@1','ufindulto2026:0@3'],['ufanuel2016:2@4','ufanuel2016:8','ufanuel2016:8@1','ufanuel2016:9','ufanuel2016:9@1'],['ufindulto2026:1@1','ufindulto2026:1@4','ufindulto2026:2','ufindulto2026:2@1','ufindulto2026:4','ufindulto2026:4@1','ufindulto2026:3','ufindulto2026:3@1','ufindulto2026:5','ufindulto2026:5@1','ufindulto2026:7'],['ufindulto2026:6','ufindulto2026:6@4','ufindulto2026:6@5','ufindulto2026:6@3','ufindulto2026:0@2']]},
  'rochy-visa': {nombre: 'ufrochyvisa', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufrochyvisa:0','ufrochyvisa:0@1','ufrochyvisa:1','ufrochyvisa:1@1'],['ufrochyvisa:12','ufrochyvisa:12@1','ufrochyvisa:2','ufrochyvisa:13','ufrochyvisa:13@1','ufrochyvisa:3'],['ufrochyvisa:4','ufrochyvisa:4@4','ufrochyvisa:4@5','ufrochyvisa:14','ufrochyvisa:14@1'],['ufrochyvisa:7','ufrochyvisa:7@1','ufrochyvisa:8','ufrochyvisa:15','ufrochyvisa:15@1','ufrochyvisa:9@1','ufrochyvisa:10','ufrochyvisa:10@4'],['ufrochyvisa:16','ufrochyvisa:16@4','ufrochyvisa:16@5','ufrochyvisa:11','ufrochyvisa:0@5']]},
  'ozuna-kevin-fret': {nombre: 'ufozuna2019', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufozuna2019:0','ufozuna2019:0@4','ufozuna2019:1','ufozuna2019:1@1','ufozuna2019:5','ufozuna2019:0@1'],['ufozuna2019:2','ufozuna2019:2@1','ufozuna2019:3','ufozuna2019:4','ufozuna2019:4@1','ufozuna2019:4@4','ufozuna2019:5','ufozuna2019:5@1'],['ufozuna2019:6','ufozuna2019:6@1','ufozuna2019:1@4','ufozuna2019:7','ufozuna2019:7@1','ufozuna2019:6@4'],['ufozuna2019:8','ufozuna2019:8@1','ufozuna2019:8@4','ufozuna2019:9','ufozuna2019:9@1','ufozuna2019:9@4'],['ufozuna2019:10','ufozuna2019:10@4','ufozuna2019:10@1','ufozuna2019:3@1','ufozuna2019:10@5']]},
  'bad-bunny-demanda-voz': {nombre: 'ufbadbunny2026', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufbadbunny2026:0','ufbadbunny2026:0@4','ufbadbunny2026:0@5','ufbadbunny2026:1','ufbadbunny2026:0@1'],['ufbadbunny2026:1@1','ufbadbunny2026:1@4','ufbadbunny2026:2','ufbadbunny2026:2@1','ufbadbunny2026:1@3','ufbadbunny2026:2@4'],['ufbadbunny2026:2@5','ufbadbunny2026:0@3','ufbadbunny2026:3','ufbadbunny2026:3@1','ufbadbunny2026:3@4'],['ufbadbunny2026:4','ufbadbunny2026:4@1','ufbadbunny2026:4@4','ufbadbunny2026:5','ufbadbunny2026:5@1','ufbadbunny2026:6','ufbadbunny2026:6@1','ufbadbunny2026:6@4'],['ufbadbunny2026:7','ufbadbunny2026:7@4','ufbadbunny2026:7@5','ufbadbunny2026:7@3','ufbadbunny2026:0@2']]},
  'cdobleta-45-anos': {nombre: 'ufcdobleta2026', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufcdobleta2026:0','ufcdobleta2026:0@4','ufcdobleta2026:0@5','ufcdobleta2026:4','ufcdobleta2026:0@1'],['ufcdobleta2026:1','ufcdobleta2026:1@1','ufcdobleta2026:1@3','ufcdobleta2026:2','ufcdobleta2026:2@1','ufcdobleta2026:2@4','ufcdobleta2026:2@5'],['ufcdobleta2026:3','ufcdobleta2026:3@1','ufcdobleta2026:3@3','ufcdobleta2026:0@3','ufcdobleta2026:4@1','ufcdobleta2026:4@3'],['ufcdobleta2026:4','ufcdobleta2026:4@3','ufcdobleta2026:5','ufcdobleta2026:5@1','ufcdobleta2026:5@4','ufcdobleta2026:6','ufcdobleta2026:6@1','ufcdobleta2026:6@3'],['ufcdobleta2026:7','ufcdobleta2026:7@4','ufcdobleta2026:7@5','ufcdobleta2026:7@3','ufcdobleta2026:0@2']]},
  'yankee-mireddys-millones': {nombre: 'ufyankee2024', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufyankee2024:0','ufyankee2024:0@4','ufyankee2024:0@5','ufyankee2024:1','ufyankee2024:1@4','ufyankee2024:1@5'],['ufyankee2024:1@1','ufyankee2024:2','ufyankee2024:2@4','ufyankee2024:2@5','ufyankee2024:2@3'],['ufyankee2024:3','ufyankee2024:3@1','ufyankee2024:3@3','ufyankee2024:4','ufyankee2024:4@1','ufyankee2024:4@3','ufyankee2024:2@1'],['ufyankee2024:5','ufyankee2024:5@1','ufyankee2024:5@3','ufyankee2024:6','ufyankee2024:6@1','ufyankee2024:6@3','ufyankee2024:3@4'],['ufyankee2024:7','ufyankee2024:7@4','ufyankee2024:7@5','ufyankee2024:7@3','ufyankee2024:0@1']]},
  'anuel-arcangel-guerra': {nombre: 'ufguerra2023', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [['ufguerra2023:0','ufguerra2023:0@4','ufguerra2023:0@5','ufguerra2023:1','ufguerra2023:1@3','ufguerra2023:0@1'],['ufguerra2023:2','ufguerra2023:2@1','ufguerra2023:2@4','ufguerra2023:2@5','ufguerra2023:2@3'],['ufguerra2023:3','ufguerra2023:3@1','ufguerra2023:3@3','ufguerra2023:1@2','ufguerra2023:4','ufguerra2023:4@1','ufguerra2023:4@3'],['ufguerra2023:5','ufguerra2023:5@3','ufguerra2023:1','ufguerra2023:6','ufguerra2023:6@4','ufguerra2023:6@5','ufguerra2023:6@3'],['ufguerra2023:7','ufguerra2023:7@4','ufguerra2023:7@5','ufguerra2023:7']]},
  'anuel-karol-link': {nombre: 'uflink2018', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [[0,7],[1,0],[2,3],[4,5],[6,7]]},
  'tekashi-testigo-2020': {nombre: 'uftestigo2018', registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: [[0,5],[1,0],[2,3],[5,4,6],[7,8]]},
  'evento-carrington-1859': {nombre: 'encarrington', registro: 'REGISTRO_LOTE12', archivo: 'PixelLote12', planos: [[6,5,7],[0,1],[2,3,4],[8,9,10,11],[12,13]]},
  'piedra-del-sol-enterrada': {nombre: 'mxpiedrasol', registro: 'REGISTRO_LOTE11', archivo: 'PixelLote11', planos: [[0,1],[2,3,4],[5,6,7],[8,9,10,11],[12,13,14]]},
  'chicxulub-meteorito-yucatan': {nombre: 'meteoro', registro: 'REGISTRO_LOTE3', archivo: 'PixelLote3', planos: [[0, 1, 2, 3], [4, 5, 6, 7], [17, 8, 9], [10, 11, 12, 13], [14, 15, 16, 18]]},
  'escuadron-201': {nombre: 'escuadron', registro: 'REGISTRO_LOTE3', archivo: 'PixelLote3', planos: [[0, 1, 2], [3, 4, 5], [6, 7, 8, 9], [10, 11, 12, 13], [14, 15, 16, 17]]},
  'bebes-del-milagro-1985': {nombre: 'sismo', registro: 'REGISTRO_LOTE3', archivo: 'PixelLote3', planos: [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9, 10], [11, 12, 13, 14], [15, 16, 17]]},
  'cabezas-olmecas-gigantes': {nombre: 'olmeca', registro: 'REGISTRO_OLMECAS', archivo: 'PixelOlmecas', planos: [[0, 1, 2, 3], [4, 6, 5, 7], [8, 9, 10, 11], [12, 13, 14, 15, 16], [17, 18, 19, 20]]},
};
// el catalogo cerrado del pintor se anexa a lote14.mjs al construir (idempotente): asi lote14.mjs no se reescribe a mano
{
  const f = 'src/components/fondos/lote14.mjs', parte = fs.readFileSync('src/components/fondos/catalogo14.part.txt', 'utf8');
  if (!fs.readFileSync(f, 'utf8').includes('export const PIEZAS14')) fs.appendFileSync(f, parte);
}
let tema = SERIE[slug];
// PINTOR AUTOMATICO: si no hay dibujo escrito a mano, se compila el JSON de escenas (mexico/auto/<slug>.json) con las piezas del catalogo
const rutaAuto = `mexico/auto/${slug}.json`;
if (!tema && fs.existsSync(`mexico/guion-auto/${slug}.json`)) { // siempre se regeneran las escenas (con cache): asi un guion nuevo nunca usa escenas viejas
  const {execFileSync} = await import('node:child_process');
  execFileSync('node', ['agentes/escenografo.mjs', slug], {stdio: 'inherit'}); // el LLM (con respaldo) escribe las escenas; ningun humano interviene
}
if (!tema && fs.existsSync(rutaAuto)) {
  const {compilarTema} = await import('../src/components/fondos/escenas14.mjs');
  const fichas = {};
  for (const f of fs.existsSync('personajes') ? fs.readdirSync('personajes').filter((n) => n.endsWith('.json') && n !== 'index.json') : []) { const j = JSON.parse(fs.readFileSync(`personajes/${f}`, 'utf8')); if (j.aprobado) fichas[j.slug] = j; }
  const c = compilarTema(JSON.parse(fs.readFileSync(rutaAuto, 'utf8')), fichas);
  if (c.avisos.length) console.log('avisos del pintor:\n - ' + c.avisos.join('\n - '));
  tema = {nombre: c.nombre, registro: 'REGISTRO_LOTE14', archivo: 'PixelLote14', planos: c.series};
}
const rutaGuionAuto = `mexico/guion-auto/${slug}.json`;
const texto = EN ?? (fs.existsSync(rutaGuionAuto) ? JSON.parse(fs.readFileSync(rutaGuionAuto, 'utf8')) : JSON.parse(fs.readFileSync('mexico/guiones.json', 'utf8')).temas.find((t) => t.slug === slug));
if (!tema || !texto) throw new Error('tema sin dibujos: ' + slug);
// DECISION DEL USUARIO (7 dic 2026): ya no hay panel de gusto ni umbral de retencion. El unico freno es el revisor tecnico DESPUES del render.
const id = 'lqns-' + pedido;
const TIPOS = ['hook', 'historia', 'historia', 'revelacion', 'veredicto'];
const guion = {
  titulo: texto.titulo, formato: 'short', plataforma: 'youtube', canal: 'lqns', voz: EN ? 'en-US-BrianNeural' : 'es-MX-JorgeNeural', velocidad: EN ? 0 : texto.serie === 'urban-files' ? 50 : 10, tono: -6,
  audio: `audio/${id}.wav`, musica: texto.serie === 'urban-files' ? null : 'musica/firma-canal.mp3', // Urban Files: solo voz (la musica se pone en la app) orientacion: 'vertical', personaje: {visible: false},
  creado: new Date().toISOString(), estilo: 'gancho', ganchoTexto: texto.ganchoTexto, serie: texto.serie,
  publicacion: {titulo: texto.titulo, descripcion: texto.descripcion}, estado: 'pendiente_revision_del_usuario',
  escenas: texto.escenas.map((t, i) => ({tipo: TIPOS[i], texto: t, fondo: tema.planos[i].map((p) => (typeof p === 'string' ? p : `${tema.nombre}:${p}`)), ...(texto.en ? {en: texto.en[i]} : {}), ...(texto.serie === 'urban-files' ? {grande: true} : {})})), // en: subtitulos traducidos (voz en espanol)
};
fs.mkdirSync('guion/serie', {recursive: true});
fs.writeFileSync(`guion/serie/${id}.json`, JSON.stringify(guion, null, 2));

const cambiar = (ruta, cambios) => {
  let s = fs.readFileSync(ruta, 'utf8');
  for (const [a, b] of cambios) {
    if (!s.includes(a)) throw new Error(`${ruta} cambio: no se encontro (${a})`);
    s = s.replace(a, b);
  }
  fs.writeFileSync(ruta, s);
};
// ajustes del motor solo en esta rama: planos repartidos por igual, sin fondo negro al empezar y registro de los dibujos
// en ingles la voz del guion manda (la regla de Jorge es solo para el espanol)
// en ingles los letreros dibujados tambien van en ingles (orden del usuario: nada en espanol)
if (EN) for (const f of ['src/components/fondos/lote11a.mjs', 'src/components/fondos/lote11b.mjs']) {
  let s = fs.readFileSync(f, 'utf8');
  for (const [a, b] of [["'+1200 AÑOS'", "'+1200 YEARS'"], ["'1800 AÑOS'", "'1800 YEARS'"], ["'+300 METROS'", "'+300 METERS'"], ["'+3 METROS'", "'+3 METERS'"], ["'+12 METROS'", "'+12 METERS'"], ["'3.5 METROS'", "'3.5 METERS'"], ["'+45 GRADOS'", "'+45°C'"], ["'YESO'", "'GYPSUM'"], ["'MERCURIO'", "'MERCURY'"], ["'MEXICAS'", "'THE MEXICA'"], ["'BLOQUEO'", "'BLOCKADE'"], ["'600 000 PESOS'", "'600,000 PESOS'"], ["'+100 PIEZAS'", "'+100 PIECES'"], ["'JUNIO 1989'", "'JUNE 1989'"], ["'25 DIC 1985'", "'DEC 25 1985'"], ["'ENERO 1975'", "'JANUARY 1975'"], ["'ENERO 2018'", "'JANUARY 2018'"], ["'+2 CM AL MES'", "'+2 CM A MONTH'"], ["'20 FEB 1943'", "'FEB 20 1943'"], ["'21 FEB 1978'", "'FEB 21 1978'"]]) s = s.split(a).join(b);
  if (/AÑOS|METROS|GRADOS|MERCURIO|BLOQUEO|PIEZAS|ENERO|JUNIO/.test(s.replace(/\/\/.*$/gm, ''))) throw new Error('quedan letreros en espanol en ' + f);
  fs.writeFileSync(f, s);
}
if (EN) cambiar('scripts/voz.mjs', [["if (!args.includes('--voz') && guion.composicion !== 'ninos') VOZ = 'es-MX-JorgeNeural';", "if (!args.includes('--voz') && guion.composicion !== 'ninos') VOZ = guion.voz || 'es-MX-JorgeNeural';"]]);
cambiar('src/Video.tsx', [
  ['if (lista.length < n) {', 'if (lista.length < 1) {'],
  ['return Array.from({length: n}).map((_, k) => {', 'const m = lista.length;\n    return Array.from({length: m}).map((_, k) => {'],
  ['(total * k) / n)', '(total * k) / m)'],
  ['(total * (k + 1)) / n)', '(total * (k + 1)) / m)'],
  ['ultimo: k === n - 1,', 'ultimo: k === m - 1,'],
]);
cambiar('src/components/Fondo.tsx', [
  ['const aparicion = interpolate(', 'const aparicion = indice === 0 ? 1 : interpolate('],
  ["import {REGISTRO_PINTADO} from './fondos/PixelPintado';", `import {REGISTRO_PINTADO} from './fondos/PixelPintado';\nimport {${tema.registro}} from './fondos/${tema.archivo}';`],
  ['REGISTRO_PINTADO[nombre] ??', `REGISTRO_PINTADO[nombre] ??\n      ${tema.registro}[nombre] ??`],
]);
console.log('guion dibujado listo:', guion.escenas.map((e) => e.fondo.length).join(' '), 'planos animados');
