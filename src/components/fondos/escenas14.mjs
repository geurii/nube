// INTERPRETE DE ESCENAS (pintor automatico). Convierte un JSON declarativo en planos de pixel art con las piezas del catalogo.
//   escena JSON  ->  validarTema()  ->  compilarTema()  ->  {planos, textos, series}  (misma forma que TEMAS14 en lote14.mjs)
// Reglas de oro: lista cerrada de piezas (lo que no existe se descarta, jamas rompe el render); sujetos grandes y centrados;
// nada de caras en la banda de subtitulos (y 735-800); gancho de los primeros 3 s sin textos arriba; 4-8 tomas por escena;
// si una toma es invalida se SUSTITUYE por una segura que muestra lo mismo. Nunca se rechaza el video por una toma.
import {W, H, R} from './olmecas.mjs';
import {PIEZAS14, LOOKS14, PIELES14, busto14} from './lote14.mjs';
import {ACCIONES, ACCIONES_LISTA, dibujarAccion, PIEZAS15} from './acciones15.mjs';
import {EVENTOS16} from './eventos16.mjs';
import {URBANAS17} from './urbanas17.mjs';
import {PIEZAS_GENERICAS, FONDOS_PARIS, PROPS_PARIS, FONDOS_GENERICOS as FONDOS_GENERICOS_14} from './generico14.mjs';
import {PIEZAS_VIRALES, FONDOS_VIRALES} from './generico15.mjs';
const FONDOS_GENERICOS = [...FONDOS_GENERICOS_14, ...FONDOS_VIRALES];
import {PIEZAS_PARIS, estacionTren, cafeParis, oficinaMinisterio, reloj, sobreCarta, torreEiffel, parisNoche, hotelLujo, mesaReunion, maletin, trenNoche, periodico, lluviaFina, sombreroEpoca, bigoteEpoca, kepiEpoca} from './paris1925.mjs';

const n_ = (v, d, a = -1e9, b = 1e9) => { const x = Number(v); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };

export const PIEZAS = {
  ...PIEZAS14,
  ...PIEZAS_GENERICAS,
  ...PIEZAS_VIRALES,
  ...PIEZAS15,
  ...EVENTOS16,
  ...URBANAS17,
  parisNoche: {tipo: 'fondo', ayuda: PIEZAS_PARIS.parisNoche.ayuda, f: (g, t) => parisNoche(g, t)},
  hotelLujo: {tipo: 'fondo', ayuda: PIEZAS_PARIS.hotelLujo.ayuda, f: (g, t) => hotelLujo(g, t)},
  torreEiffel: {tipo: 'prop', ayuda: PIEZAS_PARIS.torreEiffel.ayuda, f: (g, t, p) => torreEiffel(g, t, n_(p.x, 270), n_(p.y, 800), n_(p.s, 640))},
  mesaReunion: {tipo: 'prop', ayuda: PIEZAS_PARIS.mesaReunion.ayuda, f: (g, t, p) => mesaReunion(g, t, n_(p.y, 640))},
  maletin: {tipo: 'prop', ayuda: PIEZAS_PARIS.maletin.ayuda, f: (g, t, p) => maletin(g, t, n_(p.x, 270), n_(p.y, 560), n_(p.s, 150), p.abierto !== false)},
  trenNoche: {tipo: 'prop', ayuda: PIEZAS_PARIS.trenNoche.ayuda, f: (g, t, p) => trenNoche(g, t, n_(p.y, 700), n_(p.s, 1))},
  periodico: {tipo: 'prop', ayuda: PIEZAS_PARIS.periodico.ayuda, f: (g, t, p) => periodico(g, t, n_(p.x, 100), n_(p.y, 200), n_(p.w, 340), n_(p.h, 440))},
  estacionTren: {tipo: 'fondo', ayuda: PIEZAS_PARIS.estacionTren.ayuda, f: (g, t) => estacionTren(g, t)},
  cafeParis: {tipo: 'fondo', ayuda: PIEZAS_PARIS.cafeParis.ayuda, f: (g, t) => cafeParis(g, t)},
  oficinaMinisterio: {tipo: 'fondo', ayuda: PIEZAS_PARIS.oficinaMinisterio.ayuda, f: (g, t) => oficinaMinisterio(g, t)},
  reloj: {tipo: 'prop', ayuda: PIEZAS_PARIS.reloj.ayuda, f: (g, t, p) => reloj(g, t, n_(p.x, 270), n_(p.y, 300), n_(p.s, 70))},
  sobreCarta: {tipo: 'prop', ayuda: PIEZAS_PARIS.sobreCarta.ayuda, f: (g, t, p) => sobreCarta(g, t, n_(p.x, 140), n_(p.y, 320), n_(p.w, 260), n_(p.h, 170))},
  lluviaFina: {tipo: 'efecto', ayuda: PIEZAS_PARIS.lluviaFina.ayuda, f: (g, t) => lluviaFina(g, t)},
};
export const FONDO_SEGURO = 'liso';
// piezas que muestran numeros: el LLM NO puede pedirlas (regla: nunca inventar cifras). Solo el guion manual las usa.
const SOLO_MANUAL = new Set(['contador']);
// objetos de mano: si hay un sujeto, se achican y bajan para no tapar la cara. Valores por defecto [x, y, w, h].
const MANO = {documento: [130, 300, 280, 360], pasaporte: [150, 280, 240, 330], periodico: [100, 200, 340, 440], celular: [170, 250, 200, 360], tele: [70, 240, 400, 300], lapida: [170, 300, 200, 280], selloRojo: [90, 420, 360, 110], sobreCarta: [140, 320, 260, 170], mapa: [110, 230, 320, 300], lupaGrande: [150, 260, 240, 300], manzana: [170, 220, 200, 220], cerebro: [150, 220, 240, 220]}; // manzana/cerebro (12 dic): tambien se bajan para no tapar caras
// decorados grandes: con sujetos van DETRAS de ellos
const DECORADO = new Set(['ondas', 'iceberg', 'ballena', 'mono', 'adn', 'escaleraEvolucion', 'ramasAncestro', 'torreEiffel', 'trenNoche', 'patrulla', 'carro', 'avion', 'moto', 'bandera', 'boveda', 'candado', 'vinilo', 'vela', 'corazon', 'cinta', 'reloj', 'vitrina', 'cuadroVacio', 'cuadroArte', 'cajaFuerte', 'puertaForzada', 'ventanaRota', 'huellaDactilar', 'barco', 'antorcha', 'linterna', 'balanza', 'mazo', 'cofre', 'sombraLadron', 'sacoDinero', 'llave']);
const BANDA = [735, 800]; // zona de subtitulos
const CAMARAS = [0, 1, 3, 2, 4, 5];

// --- fichas de personaje: parametros de busto() en JSON. base = nombre de un look existente; piel por nombre; rampas como listas de hex
const RAMPAS = ['peloColor', 'uniforme', 'capColor', 'peloMujer', 'piel']; // 'piel' puede ser una rampa de hex (artistas: color exacto medido en su foto)
export const lookDeFicha = (ficha = {}) => {
  const base = LOOKS14[String(ficha.base ?? '').toUpperCase()] ?? {};
  const o = {...base, ...(ficha.busto ?? {})};
  for (const k of RAMPAS) if (Array.isArray(o[k]) && typeof o[k][0] === 'string') o[k] = R(...o[k].filter((h) => /^#[0-9a-fA-F]{6}$/.test(h)));
  if (typeof o.piel === 'string') o.piel = PIELES14[o.piel] ?? PIELES14.canela;
  if (!o.cejaColor) o.cejaColor = o.pelo === 'calvo' || o.pelo === 'rapado' ? [40, 26, 18] : [24, 15, 10];
  if (o.cadena === undefined) o.cadena = false; // SIN cadena por defecto: cada personaje lleva solo los accesorios que su ficha pide (antes TODOS heredaban la misma cadena dorada del dibujo)
  delete o.tatuCuello_epoca;
  return o;
};

const dibujarSujeto = (g, t, su, fichas) => {
  const ficha = fichas[su.ficha];
  const o = lookDeFicha(ficha);
  const gesto = ['sonrisa', 'guino', 'sorpresa'].includes(su.gesto) ? su.gesto : null;
  busto14(g, t, su.x, su.y, su.s, {...o, mira: su.mira, ...(gesto ? {gesto, serio: false} : {})});
  const c = o.cara ?? {};
  if (ficha?.sombrero) sombreroEpoca(g, su.x, su.y, su.s, {ancho: c.ancho ?? 1, alto: c.alto ?? 1, ...(Array.isArray(ficha.sombreroColor) ? {color: R(...ficha.sombreroColor)} : {})});
  if (ficha?.kepi) kepiEpoca(g, su.x, su.y, su.s, {ancho: c.ancho ?? 1, alto: c.alto ?? 1});
  if (ficha?.bigote) bigoteEpoca(g, su.x, su.y, su.s, {alto: c.alto ?? 1});
  if (su.accion) dibujarAccion(g, t, su.accion, su.x, su.y, su.s, o); // lo que le pasa al personaje: amarrado, esposado, amordazado...
};

// --- validador de una toma. Devuelve {toma, avisos}. Corrige en vez de rechazar.
export const validarToma = (raw, {fichas = {}, primera = false} = {}) => {
  const avisos = [];
  const r = raw && typeof raw === 'object' ? raw : {};
  const fondoN = typeof r.fondo === 'string' ? r.fondo : r.fondo?.tipo;
  let fondo = {tipo: FONDO_SEGURO};
  if (PIEZAS[fondoN]?.tipo === 'fondo') fondo = {tipo: fondoN, ...(typeof r.fondo === 'object' ? r.fondo : {})};
  else if (fondoN) avisos.push(`fondo "${fondoN}" no existe: se usa fondo liso`);
  const sujetos = [];
  for (const s of (Array.isArray(r.sujetos) ? r.sujetos : []).slice(0, 3)) {
    if (!fichas[s?.ficha]) { avisos.push(`personaje "${s?.ficha}" sin ficha aprobada: se omite`); continue; }
    const solo = (r.sujetos.length === 1);
    const tam = n_(s.s, solo ? 135 : 100, 80, solo ? 145 : 115);
    let y = n_(s.y, 380, 230, 520);
    y = Math.min(y, BANDA[0] - 0.64 * tam - 6); // la cara entera queda sobre la banda de subtitulos
    sujetos.push({ficha: s.ficha, x: n_(s.x, 270, 120, 420), y, s: tam, mira: n_(s.mira, 0, -1, 1), gesto: s.gesto, ...(ACCIONES_LISTA.includes(s.accion) ? {accion: s.accion} : {})});
  }
  const props = [];
  for (const p of (Array.isArray(r.props) ? r.props : []).slice(0, 5)) {
    const nombre = p?.tipo;
    if (PIEZAS[nombre]?.tipo !== 'prop' || SOLO_MANUAL.has(nombre)) { avisos.push(`pieza "${nombre}" no existe: se omite`); continue; }
    const q = {...p};
    for (const k of ['x', 'w']) if (q[k] != null) q[k] = n_(q[k], undefined, -40, W + 40);
    for (const k of ['y', 'h']) if (q[k] != null) q[k] = n_(q[k], undefined, -40, H);
    if (q.y != null && q.h != null && q.y + q.h > BANDA[0] && q.y < BANDA[1] && q.h < 600) q.y = Math.max(30, BANDA[0] - q.h - 8); // sube el objeto: no tapa subtitulos
    props.push(q);
  }
  if (sujetos.length) { // ningun objeto tapa una cara
    const bajoCara = Math.max(...sujetos.map((u) => u.y + 0.8 * u.s)) + 8, techo = BANDA[0] - 6;
    for (let i = props.length - 1; i >= 0; i--) {
      const q = props[i];
      if (DECORADO.has(q.tipo)) { q.capa = 'atras'; continue; }
      if (q.tipo === 'mesaReunion' || q.capa === 'atras') continue;
      const caja = MANO[q.tipo] ? [q.x ?? MANO[q.tipo][0], q.y ?? MANO[q.tipo][1], q.w ?? MANO[q.tipo][2], q.h ?? MANO[q.tipo][3]] : q.tipo === 'maletin' ? [(q.x ?? 270) - (q.s ?? 150) / 2, q.y ?? 560, q.s ?? 150, (q.s ?? 150) * 0.55] : q.tipo === 'pistola' ? [q.x ?? 150, q.y ?? 420, q.s ?? 240, (q.s ?? 240) * 0.62] : null;
      if (!caja) continue;
      const [x, y, w, h] = caja;
      const toca = sujetos.some((u) => x < u.x + 0.62 * u.s && x + w > u.x - 0.62 * u.s && y < u.y + 0.7 * u.s && y + h > u.y - 0.75 * u.s);
      if (!toca) continue;
      const k = Math.min(1, (techo - bajoCara) / h);
      if (k < 0.4) { props.splice(i, 1); avisos.push(`"${q.tipo}" tapaba una cara y no cabe: se omite`); continue; }
      const nw = w * k, nh = h * k, nx = Math.min(W - nw - 10, Math.max(10, x + (w - nw) / 2)), ny = bajoCara;
      if (MANO[q.tipo]) Object.assign(q, {x: nx, y: ny, w: nw, h: nh}); else if (q.tipo === 'maletin') Object.assign(q, {x: nx + nw / 2, y: ny, s: nw}); else Object.assign(q, {x: nx, y: ny, s: nw});
      avisos.push(`"${q.tipo}" se baja y achica para no tapar la cara`);
    }
  }
  const efectos = (Array.isArray(r.efectos) ? r.efectos : []).filter((e) => (PIEZAS[e]?.tipo === 'efecto') || (avisos.push(`efecto "${e}" no existe`), false)).slice(0, 2);
  const textos = [];
  for (const x of (Array.isArray(r.textos) ? r.textos : []).slice(0, 3)) {
    if (typeof x?.s !== 'string' || !x.s.trim()) continue;
    let y = n_(x.y, 120, 60, 880);
    if (y > BANDA[0] - 26 && y < BANDA[1] + 26) y = BANDA[0] - 40; // fuera de la banda
    if (primera && y < 190) y = 200; // el gancho "URBAN FILES" ocupa arriba los primeros 3 s
    const size = n_(x.size, 30, 18, 52);
    textos.push({s: String(x.s).toUpperCase().slice(0, 28), y, size, desde: n_(x.desde, 0.3, 0, 3), color: /^#[0-9a-fA-F]{6}$/.test(x.color) ? x.color : '#ffffff'});
  }
  return {toma: {fondo, sujetos, props, efectos, textos, camara: Number.isInteger(r.camara) && r.camara >= 0 && r.camara <= 5 ? r.camara : null}, avisos};
};

export const pintarToma = (g, t, toma, fichas = {}) => {
  // Red de seguridad: una pieza que falle NO tumba el render del video; se omite y el resto se pinta.
  const seguro = (fn) => { try { fn(); } catch (e) { if (!pintarToma.avisado?.has(e.message)) { (pintarToma.avisado ??= new Set()).add(e.message); console.warn('pieza omitida: ' + e.message); } } };
  const f = PIEZAS[toma.fondo.tipo] ?? PIEZAS[FONDO_SEGURO];
  seguro(() => f.f(g, t, toma.fondo));
  for (const p of toma.props.filter((q) => q.capa === 'atras')) seguro(() => PIEZAS[p.tipo].f(g, t, p));
  for (const s of toma.sujetos) seguro(() => dibujarSujeto(g, t, s, fichas));
  for (const p of toma.props.filter((q) => q.capa !== 'atras')) seguro(() => PIEZAS[p.tipo].f(g, t, p));
  for (const e of toma.efectos) seguro(() => PIEZAS[e].f(g, t, {}));
};

// --- tema completo: spec = {nombre, escenas:[{tomas:[...]}]}  ->  planos/textos/series (la forma de TEMAS14 + el agrupado por escena)
export const compilarTema = (spec, fichas = {}) => {
  const avisos = [], planos = [], textos = {}, series = [];
  let camPrev = -1;
  (spec.escenas ?? []).forEach((esc, ei) => {
    let tomas = (Array.isArray(esc?.tomas) ? esc.tomas : []).map((raw, ti) => validarToma(raw, {fichas, primera: ei === 0 && ti < 2}));
    tomas.forEach((v) => avisos.push(...v.avisos.map((a) => `escena ${ei + 1}: ${a}`)));
    tomas = tomas.map((v) => v.toma);
    if (!tomas.length) { avisos.push(`escena ${ei + 1} vacia: se rellena con fondo liso`); tomas = [validarToma({}).toma]; }
    // minimo 4 tomas por escena (cambio de imagen cada 1,5-2 s): se repiten con otra camara; maximo 8
    tomas = tomas.slice(0, 8);
    const refs = [];
    const emitir = (toma, repetida) => {
      const idx = planos.length;
      planos.push((g, t) => pintarToma(g, t, toma, fichas));
      if (toma.textos.length && !repetida) textos[idx] = toma.textos;
      let cam = toma.textos.length && !repetida ? 0 : (toma.camara ?? CAMARAS[(camPrev + 1) % CAMARAS.length]);
      if (cam === camPrev && !(toma.textos.length && !repetida)) cam = CAMARAS[(CAMARAS.indexOf(cam) + 1) % CAMARAS.length];
      camPrev = cam;
      refs.push(`${spec.nombre}:${idx}@${cam}`);
    };
    if (ei === 0 && tomas[0] && !tomas[0].efectos.includes('flash') && PIEZAS.flash) tomas[0].efectos = ['flash', ...tomas[0].efectos].slice(0, 2); // gancho visual: destello al arrancar
    for (const tm of tomas) emitir(tm, false);
    for (let k = 0; refs.length < 4; k++) emitir(tomas[k % tomas.length], true);
    series.push(refs);
  });
  return {nombre: spec.nombre, planos, textos, series, avisos};
};

// --- texto que se le da al LLM: la lista cerrada de piezas y las reglas, sin nada mas
export const catalogoParaLLM = (fichas = {}, contexto = 'paris') => {
  const lista = (tipo) => Object.entries(PIEZAS).filter(([k, v]) => v.tipo === tipo && !SOLO_MANUAL.has(k) && (contexto === 'paris' || !(FONDOS_PARIS.includes(k) || PROPS_PARIS.includes(k)))).map(([k, v]) => `  - ${k}: ${v.ayuda}`).join('\n');
  return [
    'FONDOS (campo "fondo", uno por toma):', lista('fondo'),
    'PROPS (lista "props": {tipo,x,y,w,h,s,...}; lienzo 540x960; capa:"atras" los pone detras de los personajes):', lista('prop'),
    'EFECTOS (lista "efectos", maximo 2):', lista('efecto'),
    'ACCIONES de un personaje (campo "accion" dentro de cada sujeto; muestran lo que le pasa; usalas cuando la frase lo cuente):', Object.entries(ACCIONES).map(([k, v]) => `  - ${k}: ${v.ayuda}`).join('\n'),
    'PERSONAJES (campo "sujetos": {ficha,x,y,s,mira,gesto,accion}; solo estas fichas):', Object.entries(fichas).map(([k, v]) => `  - ${k}: ${v.descripcion ?? ''}`).join('\n') || '  (ninguno)',
    'REGLAS: 4 a 8 tomas por escena; cada toma = un cambio de imagen de 1,5-2 s; un sujeto grande y centrado (s 150-230, y 300-480) o dos sujetos (s 110-150); NADA entre y=735 y y=800 (subtitulos); textos de maximo 3 palabras en MAYUSCULAS en el idioma de la voz, y 100-200 o 600-700; usa cada ficha solo si la historia la pide.',
  ].join('\n');
};

// --- coherencia de epoca/lugar: si el guion NO es de Paris 1925, ninguna toma puede usar fondos, objetos ni personajes de Paris.
export const esParis = (texto) => /par[ií]s|franc[eé]s|francia|eiffel|1925/i.test(texto);
const ROTA_GEN = ['museo', 'ciudadDia', 'biblioteca', 'laboratorio', 'excavacion', 'oficinaModerna', 'puerto', 'tribunal'];
export const sanear = (toma, contexto, i = 0) => {
  if (contexto === 'paris' || !toma) return toma;
  const t = JSON.parse(JSON.stringify(toma));
  const nombre = typeof t.fondo === 'string' ? t.fondo : t.fondo?.tipo;
  if (FONDOS_PARIS.includes(nombre)) t.fondo = {tipo: ROTA_GEN[i % ROTA_GEN.length]};
  t.props = (t.props ?? []).filter((p) => !PROPS_PARIS.includes(p?.tipo));
  t.sujetos = (t.sujetos ?? []).filter((su) => !/1925/.test(su?.ficha ?? ''));
  return t;
};
export {FONDOS_GENERICOS};
