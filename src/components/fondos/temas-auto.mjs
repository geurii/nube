// Temas del pintor automatico: se leen de mexico/auto/temas.json (indice generado por scripts/auto-indice.mjs) y personajes/index.json.
import specs from '../../../mexico/auto/temas.json';
import fichas from '../../../personajes/index.json';
import {compilarTema} from './escenas14.mjs';

export const TEMAS_AUTO = Object.fromEntries(Object.values(specs).map((spec) => {
  const c = compilarTema(spec, fichas);
  return [c.nombre.replace(/^uf/, ''), {planos: c.planos, textos: c.textos}];
}));
