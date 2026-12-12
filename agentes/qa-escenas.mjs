// CONTROL DE CALIDAD VISUAL de las escenas, ANTES de gastar render y ANTES de publicar. El dueño no debe tener que revisar nada:
//   1. REPRESENTACION: cada toma debe MOSTRAR lo que dice su frase (objeto, accion del personaje o efecto), no solo caras.
//   2. RELEVANCIA: si la frase pide algo concreto (robo, atado, barco, juicio...), la toma lo tiene.
//   3. VARIEDAD: nunca dos tomas iguales seguidas.
//   4. PINTURA: cada toma se pinta de verdad; si sale rota, negra o vacia, se reemplaza.
// Lo que falla se REPARA solo. Si algo no se puede reparar, el informe lo dice (ok=false) y la fabrica NO publica ese video.
import {lienzo, W, H} from '../src/components/fondos/olmecas.mjs';
import {validarToma, pintarToma} from '../src/components/fondos/escenas14.mjs';

const fondoDe = (t) => (typeof t.fondo === 'string' ? t.fondo : t.fondo?.tipo);
const clon = (x) => JSON.parse(JSON.stringify(x));
const representacion = (t) => (t.props?.length ?? 0) + (t.sujetos?.some((s) => s.accion) ? 1 : 0) + (t.efectos?.length ?? 0);
const firma = (t) => JSON.stringify([fondoDe(t), (t.props ?? []).map((p) => p.tipo).sort(), (t.sujetos ?? []).map((s) => [s.ficha, s.accion ?? '', Math.round((s.x ?? 0) / 40)]), (t.efectos ?? [])]);
const GENERICAS = ['pensando', 'idea', 'asustado'];

/** Aplica una regla (fondo / props / accion / efectos) a una toma. */
const aplicar = (t, r, fichas, prefer = null) => {
  const o = clon(t);
  if (r.fondo) o.fondo = {tipo: r.fondo};
  if (r.props?.length) o.props = clon(r.props);
  if (r.efectos?.length) o.efectos = [...new Set([...(o.efectos ?? []), ...r.efectos])].slice(0, 2);
  if (r.accion) {
    if (!o.sujetos?.length) { const f = prefer ?? Object.keys(fichas)[0]; if (f) o.sujetos = [{ficha: f, x: 270, s: 150, y: 430, mira: 0}]; }
    if (o.sujetos?.length) o.sujetos = o.sujetos.map((s, j) => (j === 0 ? {...s, accion: r.accion} : s));
  }
  return o;
};

/** ¿La toma cumple lo que pide su frase? */
const cumple = (t, r, accion) => {
  const okFondo = !r.fondo || fondoDe(t) === r.fondo;
  const okProps = !r.props?.length || r.props.some((p) => t.props?.some((q) => q.tipo === p.tipo));
  const okEfectos = !r.efectos?.length || r.efectos.every((e) => t.efectos?.includes(e));
  const okAccion = !accion || t.sujetos?.some((s) => s.accion === accion);
  return okFondo && okProps && okEfectos && okAccion;
};

/** Pinta la toma y mide: devuelve {ok, motivo}. Detecta excepciones, pantallas casi negras y escenas planas (vacias). */
export const pinturaSana = (toma, fichas, t = 0.8) => {
  try {
    const d = new Uint8ClampedArray(W * H * 4); pintarToma(lienzo(d), t, validarToma(toma, {fichas}).toma, fichas);
    let suma = 0, suma2 = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 37) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; suma += l; suma2 += l * l; n++; }
    const media = suma / n, desv = Math.sqrt(Math.max(0, suma2 / n - media * media));
    if (media < 9) return {ok: false, motivo: `casi negra (luz media ${media.toFixed(1)})`};
    if (desv < 6) return {ok: false, motivo: `escena plana o vacía (variación ${desv.toFixed(1)})`};
    return {ok: true, motivo: ''};
  } catch (e) { return {ok: false, motivo: 'error al pintar: ' + String(e.message ?? e).slice(0, 80)}; }
};

/**
 * spec.escenas[i].tomas se repara EN SITIO. textos[i] = texto de la escena i. reglas = lista [regex, {fondo,props,accion,efectos}].
 * frases = funcion que parte un texto en frases. Devuelve el informe.
 */
export const controlYReparo = ({spec, textos, fichas, reglas, frases, reparto = [], pintar = true, mundo = [], protagonista = null}) => {
  const rep = {total: 0, sinRepresentacion: 0, noCumplian: 0, repetidas: 0, rotas: 0, irreparables: 0, reparadas: 0, fallos: []};
  const ficha0 = protagonista && fichas[protagonista] ? protagonista : Object.keys(fichas)[0];
  let giro = 0;
  spec.escenas.forEach((esc, ei) => {
    const fr = frases(textos[ei] ?? '');
    esc.tomas = esc.tomas.map((t0, k, todas) => {
      let t = t0; rep.total++;
      const f = fr[Math.min(Math.max(0, fr.length - 1), Math.floor((k * fr.length) / Math.max(1, todas.length)))] ?? '';
      const match = reglas.filter(([re]) => re.test(f));
      const primera = match.find(([, r]) => r.fondo || r.props?.length || r.efectos?.length)?.[1];
      const accion = match.map(([, r]) => r.accion).find(Boolean);
      const rolLista = (reparto.find(([re]) => re.test(f))?.[1] ?? []).filter((k) => fichas[k]); // oficio que nombra la frase (guardia, juez, medico...)
      const rol = rolLista.length ? rolLista[(ei * 5 + k) % rolLista.length] : (protagonista && fichas[protagonista] ? protagonista : null); // rota entre las variantes del oficio: nunca la misma cara una y otra vez
      let reparada = false;
      // 1) relevancia: lo que la frase pide
      if ((primera && !cumple(t, primera, null)) || (accion && !cumple(t, {}, accion))) { rep.noCumplian++; t = aplicar(t, primera ?? {}, fichas, rol); if (accion) t = aplicar(t, {accion}, fichas, rol); reparada = true; }
      // 2) representacion: nunca solo caras
      if (representacion(t) === 0) {
        rep.sinRepresentacion++; reparada = true;
        if (t.sujetos?.length) t = aplicar(t, {accion: GENERICAS[giro++ % GENERICAS.length]}, fichas, rol);
        else t = {...t, props: [{tipo: 'lupaGrande'}]};
      }
      if (rolLista.length && rol && t.sujetos?.length && !t.sujetos.some((s) => rolLista.includes(s.ficha))) { t = {...t, sujetos: t.sujetos.map((s, j) => (j === 0 ? {...s, ficha: rol} : s))}; rep.oficios = (rep.oficios ?? 0) + 1; reparada = true; }
      if (reparada) rep.reparadas++;
      return t;
    });
    // 3) variedad: dos tomas iguales seguidas -> se espeja y rota el fondo
    const ALT = mundo.length ? mundo : ['museo', 'ciudadNoche', 'biblioteca', 'callejon', 'oficinaModerna', 'laboratorio']; // con mundo del tema, la variedad se queda dentro de el
    for (let k = 1; k < esc.tomas.length; k++) if (firma(esc.tomas[k]) === firma(esc.tomas[k - 1])) {
      rep.repetidas++; const t = clon(esc.tomas[k]);
      t.sujetos = (t.sujetos ?? []).map((s) => ({...s, x: 540 - (s.x ?? 270), mira: -(s.mira ?? 0)}));
      if (!t.props?.length) { const otro = ALT.filter((x) => x !== fondoDe(t)); if (otro.length) t.fondo = {tipo: otro[(ei + k) % otro.length]}; }
      esc.tomas[k] = t;
    }
    // 4) pintura real: ninguna toma rota, negra o vacia
    if (pintar) esc.tomas = esc.tomas.map((t) => {
      let r = pinturaSana(t, fichas);
      if (r.ok) return t;
      rep.rotas++; rep.fallos.push(`escena ${ei + 1}: toma ${r.motivo}`);
      const seguro = {fondo: {tipo: mundo[0] ?? 'ciudadNoche'}, props: mundo.length ? [] : [{tipo: 'lupaGrande'}], sujetos: ficha0 ? [{ficha: ficha0, x: 270, s: 170, y: 400, mira: 0, accion: 'pensando'}] : []};
      r = pinturaSana(seguro, fichas);
      if (r.ok) { rep.reparadas++; return seguro; }
      rep.irreparables++; rep.fallos.push(`escena ${ei + 1}: ni el reemplazo seguro se pinta (${r.motivo})`); return t;
    });
  });
  // medidas finales (despues de reparar)
  let conRep = 0, n = 0; for (const esc of spec.escenas) for (const t of esc.tomas) { n++; if (representacion(t) > 0) conRep++; }
  rep.cobertura = n ? +(conRep / n).toFixed(2) : 0;
  if (rep.cobertura < 0.9) rep.fallos.push(`solo ${Math.round(rep.cobertura * 100)} % de las tomas muestran algo más que caras`);
  if (rep.irreparables) rep.fallos.push(`${rep.irreparables} toma(s) no se pudieron reparar`);
  rep.ok = rep.irreparables === 0 && rep.cobertura >= 0.9; // lo reparado no cuenta como fallo: solo lo que NO se pudo arreglar
  return rep;
};
