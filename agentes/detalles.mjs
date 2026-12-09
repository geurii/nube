// Correcciones del dueno sobre como se ve un artista ("pelo rubio, rizado, barba llena, gafas, tatuajes en la cara").
// Mandan sobre lo que vea la IA en la foto. Se guardan en config/rasgos-confirmados.json y valen para siempre.
import fs from 'node:fs';
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const REGLAS = [
  [/pelo rubio|rubi[oa]\b/, {peloColor: '#e9c873'}], [/pelo negro/, {peloColor: '#15100c'}], [/pelo castano|pelo marron/, {peloColor: '#5a3a1e'}], [/pelo rojo|pelirroj/, {peloColor: '#9a2f1c'}], [/pelo azul/, {peloColor: '#1f6fb8'}], [/pelo rosa/, {peloColor: '#e58fb0'}], [/pelo blanco|pelo gris|canas/, {peloColor: '#c9c6c0'}], [/pelo verde/, {peloColor: '#3c9a52'}],
  [/\btrenzas\b/, {pelo: 'trenzas'}], [/\b(locs|dreads|rastas)\b/, {pelo: 'locs'}], [/\brizad[oa]|\brizos\b/, {pelo: 'rizoCorto', peinado: 'rizado'}], [/\bondulad[oa]\b/, {peinado: 'ondulado'}], [/\blis[oa]\b/, {peinado: 'liso'}], [/pelo corto|melena corta/, {pelo: 'corto', peinado: 'corto'}], [/\bcola\b/, {peinado: 'cola'}], [/\brapado\b/, {pelo: 'rapado'}], [/\bcalvo\b/, {pelo: 'calvo'}], [/\bfade\b|degradado/, {pelo: 'fade'}],
  [/sin barba/, {barba: 'nada'}], [/barba llena|barba grande/, {barba: 'llena'}], [/barba larga/, {barba: 'larga'}], [/\bchiva\b/, {barba: 'chiva'}], [/\bcandado\b/, {barba: 'candado'}], [/barba corta|barba fina/, {barba: 'fina'}],
  [/sin gafas|sin lentes/, {gafas: 'no'}], [/(?<!sin )\b(gafas|lentes)\b/, {gafas: 'negras'}], [/sin gorra/, {gorra: 'no'}], [/(?<!sin )\bgorra\b/, {gorra: 'gorra'}],
  [/tatuajes? en la cara/, {tatuajesCara: true}], [/tatuajes? en el cuello/, {tatuajesCuello: true}], [/tatuajes? en los brazos/, {tatuajesBrazos: true}], [/sin tatuajes/, {tatuajesCara: false, tatuajesCuello: false, tatuajesBrazos: false}],
  [/sin cadena/, {cadena: 'no', colgante: false}], [/(?<!sin )\bcadena\b/, {cadena: 'cubana'}], [/\boro\b/, {metal: 'oro'}], [/\bplata\b/, {metal: 'plata'}], [/\baretes\b/, {aretes: 'oro'}],
  [/piel clara|piel blanca/, {piel: '#e0b295'}], [/piel trigue|piel canela/, {piel: '#b9825a'}], [/piel morena|piel oscura|piel negra/, {piel: '#7a4a30'}],
];
const RUTA = 'config/rasgos-confirmados.json';
const todos = () => { try { return JSON.parse(fs.readFileSync(RUTA, 'utf8')); } catch { return {}; } };
export const rasgosDeTexto = (texto) => { const t = norm(texto), o = {}; for (const [re, v] of REGLAS) if (re.test(t)) Object.assign(o, v); return o; };
export const confirmados = (slug) => todos()[slug] ?? {};
export const guardarDetalles = (slug, texto) => { const r = rasgosDeTexto(texto); if (!Object.keys(r).length) return false; const j = todos(); j[slug] = {...j[slug], ...r}; fs.mkdirSync('config', {recursive: true}); fs.writeFileSync(RUTA, JSON.stringify(j, null, 1) + '\n'); return true; };
