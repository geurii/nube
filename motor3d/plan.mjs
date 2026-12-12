// MOTOR 3D: escribe el plan del diorama (mundo, piezas, tomas de camara, rotulos y cifras) a partir del guion y los tiempos de la voz.
// Solo usa piezas que existen en motor3d/kit.py. Si el guion pide algo que el kit aun no tiene, lo dice (sale con codigo 3)
// y la fabrica sigue con el motor anterior: nunca se inventa un dibujo que no corresponde al tema.
// Uso: node motor3d/plan.mjs <guion-auto.json> <tiempos.json> <plan.json>
import fs from 'node:fs';
const [rutaG, rutaT, rutaP] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(rutaG, 'utf8')); const T = JSON.parse(fs.readFileSync(rutaT, 'utf8'));
const texto = T.frases.map((f) => f.texto).join(' ').toLowerCase();
// catalogo del kit: palabra clave -> pieza, rotulo y color
const KIT = [
  {re: /\b(macacos?|monos?|simios?|primates?|chimpanc\w*|gorilas?)\b/, pieza: 'mono', ancla: 'cabeza', color: 'cafe', en: 'asiento', accion: 'rascar'},
  {re: /\b(adn|genétic\w*|genoma|genes?)\b/, pieza: 'adn', ancla: 'centro', color: 'azul', pos: [1.55, 0.5, 0.9]},
];
const MUNDOS = [{re: /selva|jungla|monos?|macaco|primate|simio/, mundo: 'selva'}];
const mundo = MUNDOS.find((m) => m.re.test(texto))?.mundo;
const piezas = KIT.filter((k) => k.re.test(texto));
if (!mundo || !piezas.length) { console.log('motor 3d: el kit aun no tiene piezas para este tema'); process.exit(3); }
const plan = {mundo, semilla: 7, fps: 24, muestras: 16, piezas: [], tomas: [], rotulos: [], cifras: [], pie: 'Ilustración simplificada'};
for (const k of piezas) plan.piezas.push({tipo: k.pieza, id: k.pieza, ...(k.en ? {en: k.en} : {pos: k.pos}), ...(k.accion ? {accion: k.accion} : {})});
// rotulos: la palabra exacta que dice la voz, en mayusculas, apuntando a su pieza
T.frases.forEach((f, i) => {
  for (const k of piezas) {
    const p = [...f.palabras].reverse().find((w) => k.re.test(w.texto.toLowerCase())); // la palabra mas especifica suele ir al final ("mono macaco")
    if (p && !plan.rotulos.some((r) => r.ancla.startsWith(k.pieza))) plan.rotulos.push({frase: i, palabra: p.texto, texto: p.texto.replace(/[^\wÁÉÍÓÚÑáéíóúñ]/g, '').toUpperCase(), ancla: `${k.pieza}.${k.ancla}`, color: k.color});
  }
  // cifras: la pildora aparece cuando la voz dice el numero (numero + lo que mide, sin articulos ni posesivos)
  f.palabras.forEach((w, j) => {
    if (!/\d/.test(w.texto)) return;
    const resto = f.palabras.slice(j + 1, j + 5).map((x) => x.texto.replace(/[¿?¡!,.]/g, '')).filter((x) => !/^(tu|su|sus|tus|el|la|los|las|un|una|con|y)$/i.test(x));
    const corte = resto.findIndex((x, n) => n > 0 && /^(de|del)$/i.test(x)); const cola = (corte > 0 ? resto.slice(0, corte) : resto).slice(0, 3);
    plan.cifras.push({frase: i, palabra: w.texto, texto: [w.texto.replace(/[¿?¡!,]/g, ''), ...cola].join(' ')});
  });
});
// tomas: un cambio de plano cada ~3,2 s como en las referencias; la camara siempre se mueve (acercarse, rodear, revelar)
const CAMARAS = [
  {de: [1.2, -10.5, 3.4], a: [0.7, -7.2, 2.6], mira: [0.6, 0.3, 1.6], mira2: [0.7, 0.3, 1.7], lente: 38, fstop: 2.2},
  {de: [-1.4, -5.4, 2.4], a: [-0.7, -4.8, 2.3], mira: [0.75, 0.3, 1.85], mira2: [0.85, 0.3, 1.9], lente: 38, fstop: 2.2},
  {de: [4.2, -5.5, 2.8], a: [3.2, -4.8, 2.4], mira: [1.4, 0.4, 1.8], mira2: [1.0, 0.3, 1.7], lente: 40, fstop: 2.4},
  {de: [-3.5, -7.5, 4.5], a: [-2.2, -6.8, 3.6], mira: [0.4, 0.3, 1.4], mira2: [0.6, 0.3, 1.6], lente: 36, fstop: 2.6},
];
const dur = T.duracion; const n = Math.max(1, Math.round(dur / 3.2));
for (let i = 0; i < n; i++) plan.tomas.push({desde: +(dur * i / n).toFixed(3), hasta: i === n - 1 ? 999 : +(dur * (i + 1) / n).toFixed(3), camara: CAMARAS[i % CAMARAS.length]});
fs.writeFileSync(rutaP, JSON.stringify(plan, null, 1));
console.log(`plan 3d: mundo ${mundo}, piezas ${plan.piezas.map((p) => p.tipo).join('+')}, ${plan.tomas.length} tomas, ${plan.rotulos.length} rotulos, ${plan.cifras.length} cifras`);
