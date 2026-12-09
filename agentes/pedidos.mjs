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

export const leerPedido = (mensaje) => {
  const tema = campo(mensaje, 'v[ií]deo').slice(0, 200), artista = campo(mensaje, 'artista').slice(0, 60), fotoRaw = campo(mensaje, 'foto');
  const detalles = campo(mensaje, 'detalles').slice(0, 300);
  const foto = /^https:\/\/\S+$/.test(fotoRaw) ? fotoRaw.slice(0, 500) : '';
  return tema || artista ? {tema, artista, foto, detalles} : null;
};

/** Guarda el pedido. Devuelve {texto, producir: 'urban'|'lqns'|''} para responder y arrancar la produccion. */
export const anotarPedido = (mensaje, cuenta) => {
  const p = leerPedido(mensaje);
  if (!p) return null;
  if (String(cuenta.id).includes('urbanfiles')) {
    if (!p.artista) return {texto: 'Me falta el nombre. Escríbelo así:\nartista: Nombre\nvideo: de qué quieres el video\nfoto: enlace (opcional)', producir: ''};
    if (p.detalles) guardarDetalles(slugDe(p.artista), p.detalles);
    const r = leer('estado/urban-pedidos.json', {pedidos: []});
    r.pedidos.push({...p, fecha: new Date().toISOString(), intentos: 0}); guardar('estado/urban-pedidos.json', r);
    return {texto: `Anotado: video de ${p.artista}${p.tema ? ` sobre «${p.tema}»` : ''}. Lo estoy haciendo; si sale bien te llega el aviso al teléfono en unos 20-40 minutos y NO se publica solo.`, producir: 'urban'};
  }
  const tema = p.tema.slice(0, 80);
  if (tema.length < 3) return null;
  const cola = leer('estado/temas-pedidos.json', {temas: []}); cola.temas ??= [];
  cola.temas.unshift({titulo: tema, cuenta: cuenta.id, origen: 'chat', fecha: new Date().toISOString()}); guardar('estado/temas-pedidos.json', cola);
  return {texto: `Anotado: «${tema}». Va primero en la fila. Necesito poder comprobar los datos con fuentes; si no puedo, no se hace. Se publica solo, como los demás.`, producir: 'lqns'};
};
