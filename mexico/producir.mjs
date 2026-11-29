import fs from 'node:fs';
import {chatAlternativo, diagnosticoRespaldo} from '../agentes/llm.mjs';
import {crearVisuales} from '../agentes/visuales.mjs';
const id = 'lqns-paricutin-volcan-maizal';
const g = JSON.parse(fs.readFileSync('mexico/video.json', 'utf8'));
const llamar = async (mensajes, maxTokens = 2500) => {
  const r = await chatAlternativo(mensajes, {maxTokens, json: true});
  if (!r) throw new Error('ningun proveedor respondio: ' + diagnosticoRespaldo.slice(-6).join(' | '));
  return JSON.parse(r.texto.slice(r.texto.indexOf('{'), r.texto.lastIndexOf('}') + 1));
};
const informe = [];
const v = await crearVisuales({llamar, escenas: g.escenas, slug: id, tema: 'Volcan Paricutin, Michoacan, Mexico, erupcion de 1943 a 1952', nota: (t) => { console.log(t); informe.push(String(t).slice(0, 600)); }});
g.escenas.forEach((e, i) => { if (v.fondos[i]) e.fondo = v.fondos[i]; });
const sin = g.escenas.map((e, i) => (e.fondo?.length ? null : i + 1)).filter(Boolean);
fs.mkdirSync('mexico/salida', {recursive: true});
fs.writeFileSync('mexico/salida/informe.json', JSON.stringify({cobertura: v.cobertura, escenasSinImagen: sin, creditos: v.creditos, planos: g.escenas.map((e) => e.fondo?.length ?? 0), informe}, null, 1));
if (sin.length) throw new Error('escenas sin imagen: ' + sin.join(', '));
fs.mkdirSync('guion/serie', {recursive: true});
fs.writeFileSync(`guion/serie/${id}.json`, JSON.stringify(g, null, 2));
