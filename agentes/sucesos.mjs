// SUCESOS PRIMERO: si la frase cuenta que algo pasa, las tomas de esa frase muestran el suceso a pantalla completa.
// Es una regla fija (no depende de la IA). Se aplica al final, despues del control de calidad de personajes.
const limpio = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const REGLAS_SUCESO = [
  [/\b(cisterna|tanque|deposito)s?\b.*\b(explot|revent|estall|romp)|\b(explot|revent|estall|romp)\w*\b.*\b(cisterna|tanque|deposito|presa|represa)/, ['evTanque', 'evTanqueRompe']],
  [/\b(cisterna|tanque|deposito|galones|presa|represa)\w*\b/, ['evTanque', 'evTanqueRompe']],
  [/\b(ola|olas|tsunami|maremoto|riada|avalancha)\b/, ['evOla']],
  [/\b(inund|ahog|sumerg|atrapad)\w*/, ['evInundacion']],
  [/\b(caballo|carreta)\w*/, ['evCaballos']],
  [/\b(derrumb|colaps|desplom|arrasa|arrastra|destru|demol)\w*|\bedificios?\b/, ['evDerrumbe']],
  [/\b(camion|camiones)\b/, ['evCamion']],
  [/\b(grit\w*|huy\w+|huir|corrian|panico|transeuntes|multitud)\b/, ['evGente']],
  [/\b(heroes?|rescat\w*|socorr\w*|salvaron|bomberos)\b/, ['evRescate']],
  [/\b(incendi\w*|llamas|ardio|ardiendo|quemad\w*|quemo)\b/, ['evIncendio']],
  [/\b(explot\w*|explosion\w*|estall\w*|bomba|detona\w*)\b/, ['evExplosion']],
  [/\b(naufrag\w*|hundi\w*|se hunde)\b/, ['evNaufragio']],
  [/\b(avion|aeronave|aterrizaje)\b.*\b(cae|cayo|estrell\w*|accident\w*)|\b(estrell\w*|cayo)\b.*\b(avion|aeronave)\b/, ['evAvion']],
  [/\b(choc\w+|colision\w*|accidente de (auto|carro|transito|coche))\b/, ['evChoque']],
  [/\b(terremoto|sismo|temblor)\w*/, ['evTerremoto']],
  [/\b(volcan\w*|erupcion\w*|lava)\b/, ['evVolcan']],
  [/\b(tornado|huracan|ciclon)\w*/, ['evTornado']],
];
const liquidoDe = (todo) => (/melaza|miel|jarabe|chocolate/.test(todo) ? 'melaza' : /petroleo|crudo|aceite/.test(todo) ? 'petroleo' : /\blava\b|volcan/.test(todo) ? 'lava' : /lodo|barro|fango|alud/.test(todo) ? 'lodo' : 'agua');

/** Cambia las tomas de las frases con sucesos. spec.escenas[i] corresponde a textos[i]. Devuelve cuantas tomas cambiaron. */
export const aplicarSucesos = ({spec, textos}) => {
  const todo = limpio(textos.join(' ')), liquido = liquidoDe(todo);
  let cambiadas = 0;
  const detalle = [];
  spec.escenas.forEach((esc, i) => {
    // sucesos en el orden en que se cuentan
    const frases = limpio(textos[i]).split(/(?<=[.!?,;])\s+/);
    const eventos = [];
    for (const fr of frases) {
      const hallados = REGLAS_SUCESO.map(([re, ev]) => ({pos: fr.search(re), ev})).filter((x) => x.pos >= 0).sort((a, b) => a.pos - b.pos);
      for (const h of hallados) for (const e of h.ev) if (!eventos.includes(e)) eventos.push(e);
    }
    if (!eventos.length || !esc.tomas?.length) return;
    // la ultima escena lleva el llamado a seguir: solo se cambian sus primeras tomas
    const limite = i === spec.escenas.length - 1 ? Math.ceil(esc.tomas.length / 2) : esc.tomas.length;
    while (esc.tomas.length < Math.min(8, eventos.length)) esc.tomas.push({...esc.tomas[esc.tomas.length - 1]});
    const hasta = Math.max(limite, Math.min(esc.tomas.length, i === spec.escenas.length - 1 ? limite : eventos.length));
    for (let k = 0; k < hasta; k++) {
      const pos = Math.min(eventos.length - 1, Math.floor(k * eventos.length / hasta)), tipo = eventos.length >= hasta ? eventos[k] : eventos[pos];
      const repetido = k > 0 && esc.tomas[k - 1].fondo?.tipo === tipo;
      esc.tomas[k] = {fondo: {tipo, liquido, fase: repetido ? 1 : 0}, props: [], sujetos: [], efectos: [], textos: esc.tomas[k].textos ?? [], camara: undefined};
      cambiadas++;
    }
    detalle.push(`escena ${i + 1}: ${eventos.join(', ')}`);
  });
  return {cambiadas, detalle};
};
