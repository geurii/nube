import fs from 'node:fs';
import {chatAlternativo, diagnosticoRespaldo} from '../agentes/llm.mjs';
import {evaluarGuionConPanel} from '../agentes/panel-guion.mjs';
const guion = JSON.parse(fs.readFileSync('mexico/guion-paricutin.json', 'utf8'));
let quien = null;
const llamar = async (mensajes) => {
  const r = await chatAlternativo(mensajes, {maxTokens: 2500, json: true});
  if (!r) throw new Error('ningun proveedor respondio: ' + diagnosticoRespaldo.slice(-6).join(' | '));
  quien = r.proveedor + ' / ' + r.modelo;
  return JSON.parse(r.texto.slice(r.texto.indexOf('{'), r.texto.lastIndexOf('}') + 1));
};
let salida;
try { salida = {...(await evaluarGuionConPanel({llamar, guion})), juez: quien}; }
catch (e) { salida = {error: String(e.message ?? e).slice(0, 600)}; }
fs.writeFileSync('mexico/panel-resultado.json', JSON.stringify(salida, null, 1));
console.log(salida.resumen ?? salida.error);
