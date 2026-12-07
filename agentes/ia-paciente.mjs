// IA PACIENTE: los proveedores gratuitos tienen limites POR MINUTO. Cuando todos estan "descansando", chatAlternativo devuelve null al instante.
// Aqui se espera y se reintenta (en vez de rendirse), mostrando en el registro que paso, para que un video no se pierda por una racha de 429.
import {chatAlternativo} from './llm.mjs';
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
export const pedirIA = async (mensajes, opciones = {}, {esperas = 8, pausaMs = 150_000} = {}) => {
  for (let i = 0; i <= esperas; i++) {
    const r = await chatAlternativo(mensajes, opciones).catch((e) => { console.log('  IA: error ' + String(e.message ?? e).slice(0, 100)); return null; });
    if (r) return r;
    if (i < esperas) { console.log(`  IA: ningún proveedor respondió; espero ${Math.round(pausaMs / 1000)} s y reintento (${i + 1}/${esperas})`); await dormir(pausaMs); }
  }
  return null;
};
