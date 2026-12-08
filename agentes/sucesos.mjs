// SUCESOS PRIMERO: si la frase cuenta que algo pasa, las tomas de esa frase muestran el suceso a pantalla completa.
// Es una regla fija (no depende de la IA). Se aplica al final, despues del control de calidad de personajes.
// REGLA DE ORO: ante la duda NO se dibuja un desastre. Cada suceso exige su contexto (un "edificio" solo no es un derrumbe,
// una "ola de robos" no es una ola, "lava dinero" no es un volcan). Pruebas: node agentes/probar-sucesos.mjs
const limpio = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const FIGURADA = /\bolas? de (crimen\w*|robo\w*|calor|frio|protesta\w*|panico|rumor\w*|violencia|critica\w*|fraude\w*|estafa\w*|indignacion|compras|suicidios)/g;
const HAY_LIQUIDO = /\b(inundacion\w*|inund\w+|tsunami|maremoto|riada|melaza|desbord\w+|alud|presa|represa|diluvio|\bolas?\b)/;
const HAY_DESASTRE = /\b(inundacion\w*|inund\w+|tsunami|maremoto|riada|melaza|alud|avalancha|incendi\w*|llamas|explosion\w*|explot\w*|terremoto|sismo|erupcion|volcan|tornado|huracan|derrumb\w*|naufrag\w*|catastrofe|desastre)/;
const BLANDO = /\b(tanque|cisterna|deposito)s?\b/;

// c = clausula, e = escena completa, t = todo el guion (sin acentos y sin las "olas" figuradas)
const REGLAS_SUCESO = [
  [['evTanque', 'evTanqueRompe'], (c, e, t) => BLANDO.test(c) && /\b(explot\w*|revent\w*|estall\w*|romp\w*|rompio|colaps\w*)/.test(e)],
  [['evTanque'], (c, e, t) => (BLANDO.test(c) || /\bgalones\b/.test(c)) && /\b(melaza|inundacion\w*|cerveza|derrame|explot\w*|explosion)/.test(t)],
  [['evOla'], (c) => /\b(ola|olas|tsunami|maremoto|riada|megatsunami|marejada)\b/.test(c)],
  [['evInundacion'], (c, e, t) => /\b(inundacion\w*|inund[aoe]\w*|sumergid\w*|anegad\w*|diluvio)\b/.test(c) || (HAY_LIQUIDO.test(t) && /\b(atrapad\w*|ahog\w+)/.test(c))],
  [['evCaballos'], (c, e, t) => /\b(caballo|carreta)\w*/.test(c) && HAY_LIQUIDO.test(t) && /\b(arrastr\w*|inund\w*|ahog\w*|atrapad\w*|ola|barr\w+)/.test(e)],
  [['evDerrumbe'], (c) => /\b(derrumb\w*|se vino abajo|se vinieron abajo)/.test(c) || (/\b(colaps\w*|desplom\w*|destru\w*|arras[ao]\w*|arrastr\w*|demol\w*|aplast\w*)/.test(c) && /\b(edificio|casa|puente|techo|torre|barrio|ciudad|vivienda|muro|estructura)\w*/.test(c))],
  [['evCamion'], (c) => /\b(camion|camiones)\b/.test(c) && /\b(lanz\w*|arroj\w*|arrastr\w*|volo|volaron|volcad\w*|volco|empuj\w*|despedid\w*)/.test(c)],
  [['evGente'], (c, e, t) => HAY_DESASTRE.test(t) && /\b(gritaba|gritaban|gritaron|gritos|gritando|panico|huia|huian|huyo|huyeron|huyendo|corria|corrian|corrieron|evacua\w*|multitud)\b/.test(c)],
  [['evRescate'], (c, e, t) => HAY_DESASTRE.test(t) && /\b(rescat\w*|socorr\w*|bomberos|salvaron vidas|heroes|sobrevivientes|supervivientes)\b/.test(c)],
  [['evIncendio'], (c) => /\b(incendio\w*|incendi[ao]\w*|en llamas|envuelto en llamas|ardio|ardia|ardiendo|ardieron|se quemo|se quemaron|quemandose)\b/.test(c)],
  [['evExplosion'], (c) => /\b(explosion\w*|exploto|explotaron|explotar|explotando|explota|detono|detonacion\w*|detonaron|bombazo)\b|\b(exploto|estallo) (el|la) (bomba|caldera|planta|fabrica|mina|reactor|dirigible)\b|\bbomba\b.*\bestall\w*/.test(c)],
  [['evNaufragio'], (c, e) => /\b(naufrag\w*)\b/.test(c) || (/\b(hundi\w*|se hunde|se fue a pique)\b/.test(c) && /\b(barco|buque|nave|navio|titanic|submarino|embarcacion|crucero|velero)\b/.test(e))],
  [['evAvion'], (c, e) => /\b(avion|aviones|aeronave|avioneta|helicoptero|dirigible|vuelo)\b/.test(e) && /\b(cae|caer|cayo|cayeron|cayendo|caida del avion|estrell\w*|se desplom\w*|en picada|accidente aereo)\b/.test(c) && !/\bparacaidas\b|\bsalto\b/.test(c)],
  [['evChoque'], (c) => /\b(choco|chocaron|chocando|choque|colision\w*|se estrello)\b/.test(c) && /\b(auto|autos|carro|carros|coche|coches|camion|camiones|tren|trenes|vehiculo|vehiculos|autobus|moto)\b/.test(c)],
  [['evTerremoto'], (c) => /\b(terremoto|sismo|temblor de tierra|temblo la tierra)\w*/.test(c)],
  [['evVolcan'], (c) => /\b(volcan\w*|erupcion|erupciono|rio de lava|colada de lava)\b/.test(c)],
  [['evTornado'], (c) => /\b(tornado|huracan|ciclon|tifon)\w*/.test(c)],
];
const liquidoDe = (t) => (/\b(melaza|miel|jarabe)\b/.test(t) ? 'melaza' : /\b(petroleo|crudo)\b/.test(t) && !/\bagua\b.*\binund/.test(t) ? 'petroleo' : /\b(volcan|erupcion)/.test(t) ? 'lava' : /\b(lodo|barro|fango|alud)\b/.test(t) ? 'lodo' : 'agua');

/** Sucesos de una escena, en el orden en que se cuentan. */
export const sucesosDe = (texto, guionEntero = texto) => {
  const t = limpio(guionEntero).replace(FIGURADA, ' '), e = limpio(texto).replace(FIGURADA, ' ');
  const eventos = [];
  // clausulas por puntuacion fuerte y comas; los numeros con coma (2,3) no se parten
  for (const c of e.split(/(?<=[.!?;])\s+|,\s+/)) for (const [tipos, vale] of REGLAS_SUCESO) if (vale(c, e, t)) for (const x of tipos) if (!eventos.includes(x)) eventos.push(x);
  return eventos;
};

/** Cambia las tomas de las frases con sucesos. spec.escenas[i] corresponde a textos[i]. Devuelve cuantas tomas cambiaron. */
export const aplicarSucesos = ({spec, textos}) => {
  const entero = textos.join(' '), t = limpio(entero).replace(FIGURADA, ' '), liquido = liquidoDe(t), conLiquido = HAY_LIQUIDO.test(t);
  let cambiadas = 0;
  const detalle = [];
  spec.escenas.forEach((esc, i) => {
    const eventos = sucesosDe(textos[i] ?? '', entero);
    if (!eventos.length || !esc.tomas?.length) return;
    // la ultima escena lleva el llamado a seguir: solo se cambian sus primeras tomas
    const ultima = i === spec.escenas.length - 1;
    while (!ultima && esc.tomas.length < Math.min(8, eventos.length)) esc.tomas.push({...esc.tomas[esc.tomas.length - 1]});
    const hasta = ultima ? Math.ceil(esc.tomas.length / 2) : esc.tomas.length;
    for (let k = 0; k < hasta; k++) {
      const tipo = eventos.length >= hasta ? eventos[k] : eventos[Math.min(eventos.length - 1, Math.floor(k * eventos.length / hasta))];
      const repetido = k > 0 && esc.tomas[k - 1].fondo?.tipo === tipo;
      esc.tomas[k] = {fondo: {tipo, liquido, conLiquido, fase: repetido ? 1 : 0}, props: [], sujetos: [], efectos: [], textos: esc.tomas[k].textos ?? [], camara: undefined};
      cambiadas++;
    }
    detalle.push(`escena ${i + 1}: ${eventos.join(', ')}`);
  });
  return {cambiadas, detalle};
};
