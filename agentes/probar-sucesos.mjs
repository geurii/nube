// Pruebas del motor de sucesos: cada frase debe dar EXACTAMENTE lo esperado (y nada cuando no pasa nada), y cada escena debe pintarse sin error.
// Uso: node agentes/probar-sucesos.mjs
import {sucesosDe} from './sucesos.mjs';
import {EVENTOS16} from '../src/components/fondos/eventos16.mjs';
import {lienzo, W, H} from '../src/components/fondos/olmecas.mjs';

const CASOS = [
  // [frase, contexto del guion, sucesos que DEBEN salir]
  ['Una ola de melaza arrasó las calles', '', ['evOla']],
  ['El tsunami golpeó la costa', '', ['evOla']],
  ['La cisterna de melaza explotó en Boston', '', ['evTanque', 'evTanqueRompe', 'evExplosion']],
  ['El avión venía cayendo sobre el lago', '', ['evAvion']],
  ['El avión se estrelló contra la montaña', '', ['evAvion']],
  ['El dirigible gigante cayó envuelto en llamas', '', ['evIncendio', 'evAvion']],
  ['Un incendio devoró la ciudad', '', ['evIncendio']],
  ['Los incendios duraron tres días', '', ['evIncendio']],
  ['El edificio quedó en llamas', '', ['evIncendio']],
  ['La calle quedó inundada', '', ['evInundacion']],
  ['El puente se derrumbó', '', ['evDerrumbe']],
  ['La explosión destruyó casas enteras', '', ['evDerrumbe', 'evExplosion']],
  ['El barco se hundió en la noche', '', ['evNaufragio']],
  ['Dos trenes chocaron de frente', '', ['evChoque']],
  ['Un terremoto sacudió la capital', '', ['evTerremoto']],
  ['El volcán entró en erupción', '', ['evVolcan']],
  ['El huracán arrancó los árboles', '', ['evTornado']],
  ['La fuerza lanzó un camión al puerto', '', ['evCamion']],
  ['La gente gritaba y huía', 'Hubo un gran incendio.', ['evGente']],
  ['Los bomberos rescataron a decenas', 'Hubo una explosión.', ['evRescate']],
  // NADA de esto es un desastre
  ['El museo es un edificio muy antiguo', '', []],
  ['Una ola de robos asustó al barrio', '', []],
  ['El hombre lava dinero en un banco', '', []],
  ['El ladrón huyó en un camión', '', []],
  ['El detective fue atrapado por la policía', '', []],
  ['Los transeúntes gritaban en la subasta', '', []],
  ['El juez destruyó las pruebas', '', []],
  ['Estalló un escándalo en la prensa', '', []],
  ['La empresa se hundió en deudas', '', []],
  ['El avión despegó puntual de Portland', '', []],
  ['Saltó del avión en paracaídas y cayó en el bosque', '', []],
  ['El pintor salvó el cuadro de su colección', '', []],
  ['El tanque de guerra cruzó la frontera', '', []],
  ['Se llama Juan y explotaba una mina de oro', '', []],
  ['¿Sabías que robaron trece obras en una noche?', '', []],
];
let mal = 0;
for (const [frase, ctx, esperado] of CASOS) {
  const real = sucesosDe(frase, `${ctx} ${frase}`);
  if ([...real].sort().join() !== [...esperado].sort().join()) { mal++; console.log(`FALLA: "${frase}" -> [${real}] (esperado [${esperado}])`); }
}
// cada escena, con cada liquido, en varios instantes: sin errores y sin pantalla vacia
const d = new Uint8ClampedArray(W * H * 4);
let pintadas = 0;
for (const [nombre, pieza] of Object.entries(EVENTOS16)) for (const liquido of ['agua', 'melaza', 'lodo', 'lava', 'petroleo', undefined]) for (const [t, fase, conLiquido] of [[0, 0, true], [1.7, 1, false], [9.3, 0, true]]) {
  try {
    d.fill(0); pieza.f(lienzo(d), t, {tipo: nombre, liquido, fase, conLiquido});
    const colores = new Set(); for (let i = 0; i < d.length; i += 4 * 997) colores.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    if (colores.size < 6) { mal++; console.log(`PLANA: ${nombre} ${liquido} t=${t}`); }
    pintadas++;
  } catch (e) { mal++; console.log(`ERROR: ${nombre} ${liquido} t=${t}: ${e.message}`); }
}
console.log(mal ? `${mal} FALLOS` : `OK: ${CASOS.length} frases y ${pintadas} pinturas correctas`);
process.exit(mal ? 1 : 0);
