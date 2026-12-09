// PEDIDOS DIRECTOS DEL DUENO (sin depender de ninguna IA). En el chat se escribe:
//   video: de que quieres el video
//   artista: nombre            (Urban Files)
//   foto: enlace de una foto   (opcional, para dibujar a un artista que no tiene foto publica)
// Urban Files los produce enseguida; Lo Que No Sabias los pone primeros en su cola.
import fs from 'node:fs';
import {guardarDetalles} from './detalles.mjs';
import {slugDe} from './artista-pixel.mjs';
const leer = (r, d) => { try { return JSON.parse(fs.readFileSync(r, 'utf8')); } catch { return d; } };
const guardar = (r, d) => { fs.mkdirSync(r.split('/').slice(0, -1).join('/') || '.', {recursive: true}); fs.writeFileSync(r, JSON.stringify(d, null, 2) + '\n'); };
const campo = (m, nombre) => (new RegExp(`^[ \\t]*${nombre}[ \\t]*:[ \\t]*(.+)$`, 'im').exec(m)?.[1] ?? '').trim();

// El guion del dueno va al final del mensaje, despues de "guion:". Se respeta tal cual y se reparte en 5 escenas.
export const partirGuion = (texto) => {
  const t = String(texto).replace(/\r/g, '').trim();
  const parrafos = t.split(/\n\s*\n/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (parrafos.length === 5) return parrafos;
  const frases = t.replace(/\s+/g, ' ').split(/(?<=[.!?…])\s+/).filter(Boolean);
  if (frases.length < 5) return null;
  const total = frases.join(' ').split(' ').length, escenas = [];
  let actual = [], palabras = 0;
  frases.forEach((f, i) => {
    actual.push(f); palabras += f.split(' ').length;
    const faltan = 5 - escenas.length - 1;
    if (faltan > 0 && (palabras >= (total * (escenas.length + 1)) / 5 || frases.length - i - 1 === faltan)) { escenas.push(actual.join(' ')); actual = []; }
  });
  escenas.push(actual.join(' '));
  return escenas.length === 5 && escenas.every(Boolean) ? escenas : null;
};
export const leerPedido = (entrada) => {
  const corte = /^[ \t]*gui[oó]n[ \t]*:/im.exec(entrada);
  const guion = corte ? entrada.slice(corte.index + corte[0].length).trim().slice(0, 2000) : '';
  const mensaje = corte ? entrada.slice(0, corte.index) : entrada;
  const tema = campo(mensaje, 'v[ií]deo').slice(0, 200), artista = campo(mensaje, 'artista').slice(0, 60), fotoRaw = campo(mensaje, 'foto');
  const detalles = campo(mensaje, 'detalles').slice(0, 300);
  const foto = /^https:\/\/\S+$/.test(fotoRaw) ? fotoRaw.slice(0, 500) : '';
  return tema || artista || guion ? {tema, artista, foto, detalles, guion} : null;
};

/** Guarda el pedido. Devuelve {texto, producir: 'urban'|'lqns'|''} para responder y arrancar la produccion. */
export const anotarPedido = (mensaje, cuenta) => {
  const p = leerPedido(mensaje);
  if (!p) return null;
  const escenas = p.guion ? partirGuion(p.guion) : null;
  const palabras = p.guion ? p.guion.split(/\s+/).length : 0;
  if (p.guion && (!escenas || palabras < 60 || palabras > 170)) return {texto: `No pude usar ese guion: tiene ${palabras} palabras. Necesito entre 60 y 170 (Lo Que No Sabías: entre 105 y 170) y al menos 5 frases terminadas en punto.`, producir: ''};
  if (String(cuenta.id).includes('urbanfiles')) {
    if (!p.artista) return {texto: 'Me falta el nombre. Escríbelo así:\nartista: Nombre\nvideo: de qué quieres el video\nfoto: enlace (opcional)', producir: ''};
    p.escenas = escenas;
    if (p.detalles) guardarDetalles(slugDe(p.artista), p.detalles);
    const r = leer('estado/urban-pedidos.json', {pedidos: []});
    r.pedidos.push({...p, fecha: new Date().toISOString(), intentos: 0}); guardar('estado/urban-pedidos.json', r);
    return {texto: `Anotado: video de ${p.artista}${p.tema ? ` sobre «${p.tema}»` : ''}. Lo estoy haciendo; si sale bien te llega el aviso al teléfono en unos 20-40 minutos y NO se publica solo.`, producir: 'urban'};
  }
  if (p.guion) {
    if (palabras < 105) return {texto: `Para Lo Que No Sabías el guion necesita al menos 105 palabras (tiene ${palabras}), para que el video dure lo suficiente.`, producir: ''};
    const slug = 'mio-' + Date.now().toString(36);
    const titulo = (p.tema || escenas[0].split(/(?<=[.!?…])\s+/)[0]).slice(0, 90);
    if (!/s[ií]gueme/i.test(escenas[4])) escenas[4] += ' Comparte este video con un amigo que haría lo mismo, sígueme';
    guardar(`mexico/guion-auto/${slug}.json`, {slug, serie: 'lqns', titulo, ganchoTexto: titulo.split(' ').slice(0, 6).join(' '), descripcion: escenas.slice(0, 2).join(' ').slice(0, 300), fuentes: [], notas_verificacion: 'Guion escrito por el dueño', escenas});
    guardar(`cola/${slug}.json`, {slug, titulo, estado: 'pendiente', motivo: '', intentos: 0, creado: new Date().toISOString(), actualizado: new Date().toISOString()});
    return {texto: 'Anotado tu guion, tal como lo escribiste. Lo estoy haciendo y SE PUBLICA SOLO cuando pase la revisión técnica. Revisa tú los datos: no los voy a verificar.', producir: 'lqns'};
  }
  const tema = p.tema.slice(0, 80);
  if (tema.length < 3) return null;
  const cola = leer('estado/temas-pedidos.json', {temas: []}); cola.temas ??= [];
  cola.temas.unshift({titulo: tema, cuenta: cuenta.id, origen: 'chat', fecha: new Date().toISOString()}); guardar('estado/temas-pedidos.json', cola);
  return {texto: `Anotado: «${tema}». Va primero en la fila. Necesito poder comprobar los datos con fuentes; si no puedo, no se hace. Se publica solo, como los demás.`, producir: 'lqns'};
};
