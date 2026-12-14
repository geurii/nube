// MOTOR 3D: escribe el plan del video (un escenario por frase, personajes/objetos animados, tomas de camara que cambian
// cada ~2,5 s, rotulos y cifras) a partir del guion de la fabrica y los tiempos de la voz.
// Una IA gratuita elige escenario y piezas del catalogo para cada frase; si no hay IA, deciden reglas por palabras clave.
// Solo usa piezas que existen en motor3d/kit.py: nunca se inventa un dibujo.
// Uso: node motor3d/plan.mjs <guion-auto.json> <tiempos.json> <plan.json> [semilla]
import fs from 'node:fs';
const [rutaG, rutaT, rutaP, semillaTxt] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(rutaG, 'utf8')); const T = JSON.parse(fs.readFileSync(rutaT, 'utf8'));
const semilla = [...(semillaTxt || g.titulo || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%ñ ]/g, ' ').replace(/\s+/g, ' ').trim();

export const MUNDOS = {
  selva: 'selva tropical con arboles y helechos', campo: 'campo verde con valla de madera, colinas y nubes (granja, pueblo, naturaleza tranquila)',
  ciudad: 'calle de ciudad con edificios, farolas y autos', laboratorio: 'laboratorio de ciencia con frascos de colores',
  espacio: 'espacio con estrellas y planetas', oceano: 'fondo del mar con algas y corales', cielo: 'por encima de las nubes',
  desierto: 'desierto con dunas y cactus', montana: 'montanas nevadas con pinos', casa: 'sala de una casa con sofa, ventana y lampara',
  escenario: 'tarima de concierto de noche con pantalla, luces de colores y publico', estudio: 'estudio de grabacion de musica con consola y microfono',
};
export const PIEZAS = {
  persona: 'una persona (sin nombre real); acciones: hablar, caminar, correr, senalar, sorpresa, saltar', mono: 'mono macaco', gallina: 'gallina',
  dinosaurio: 'dinosaurio de cuello largo', ballena: 'ballena', peces: 'cardumen de peces', adn: 'doble helice de ADN', globo: 'la Tierra',
  reloj: 'reloj con las agujas corriendo (tiempo, anos, horas)', cohete: 'cohete despegando', avion: 'avion volando', cerebro: 'cerebro',
  corazon: 'corazon latiendo (cuerpo, sangre, amor)', monedas: 'pilas de monedas de oro (dinero, precio, millones)', cofre: 'cofre del tesoro que se abre',
  auto: 'auto', volcan: 'volcan con lava y humo', bombilla: 'bombilla que se enciende (idea, invento)', huevo: 'nido con huevos',
  oso: 'oso pardo', perro: 'perro', gato: 'gato', tiburon: 'tiburon', pajaro: 'pajaro volando (aves)', manzana: 'manzanas (fruta, comida)',
  celular: 'celular con mensajes (telefono, redes, internet, app)', libro: 'libro abierto (leer, escuela, historia escrita)',
};
const ANCLA = {persona: 'cabeza', mono: 'cabeza', gallina: 'cabeza', dinosaurio: 'cabeza', ballena: 'cabeza', peces: 'cuerpo', oso: 'cabeza', perro: 'cabeza', gato: 'cabeza', tiburon: 'cabeza', pajaro: 'cuerpo'};
const ACCIONES = ['hablar', 'caminar', 'correr', 'senalar', 'sorpresa', 'saltar'];

// ---- reglas de respaldo (sin IA)
const REGLAS_PIEZA = [
  [/\b(macac|mono|simio|primate|chimpanc|gorila)/, 'mono'], [/\b(gallin|pollo)/, 'gallina'], [/\b(dinosaur|jurasic)/, 'dinosaurio'],
  [/\b(ballena|cachalote)/, 'ballena'], [/\b(tiburon)/, 'tiburon'], [/\b(pez|peces|atun|salmon)/, 'peces'], [/\b(adn|genetic|genoma|gen )/, 'adn'],
  [/\b(oso|osos|grizzly)\b/, 'oso'], [/\b(perro|perros|perrit|canin|cachorr)/, 'perro'], [/\b(gato|gatos|gatit|felin)/, 'gato'],
  [/\b(pajaro|ave |aves|paloma|cuervo|loro|aguila|colibri)/, 'pajaro'], [/\b(manzana|fruta|frutas|naranja|platano|comida)/, 'manzana'],
  [/\b(celular|telefono|movil|app|redes|internet|whatsapp|mensaje)/, 'celular'], [/\b(libro|libros|leer|lectura|biblioteca|escrit|novela)/, 'libro'],
  [/\b(tierra|planeta|mundo entero|campo magnetico)/, 'globo'], [/\b(reloj|hora|minuto|segundo|anos|siglo|tiempo)/, 'reloj'],
  [/\b(cohete|nasa|astronaut|lanzamiento|orbita)/, 'cohete'], [/\b(avion|vuelo|piloto|aeropuerto)/, 'avion'], [/\b(cerebro|mente|neurona|memoria)/, 'cerebro'],
  [/\b(corazon|sangre|latido)/, 'corazon'], [/\b(dinero|dolar|precio|millon|moneda|pago|fortuna|cost)/, 'monedas'], [/\b(tesoro|cofre|oro|hallazgo)/, 'cofre'],
  [/\b(auto|carro|coche|conduc|carretera)/, 'auto'], [/\b(volcan|lava|erupcion)/, 'volcan'], [/\b(idea|invent|descubr|bombilla|electric)/, 'bombilla'],
  [/\b(huevo|nido)/, 'huevo'],
];
const REGLAS_MUNDO = [
  [/\b(selva|jungla|amazon|mono|macac|primate)/, 'selva'], [/\b(espacio|planeta|luna|estrella|cohete|astronaut|orbita|galaxia)/, 'espacio'],
  [/\b(mar|oceano|ballena|tiburon|pez|peces|submarin|profundidad)/, 'oceano'], [/\b(oso|osos|bosque|grizzly)/, 'montana'], [/\b(cielo|nube|avion|vuelo|estratosfera|altura|salt)/, 'cielo'],
  [/\b(desierto|arena|egipto|piramide|sahara)/, 'desierto'], [/\b(montana|nieve|hielo|everest|frio|volcan)/, 'montana'],
  [/\b(laboratorio|cientific|estudio|experimento|adn|genetic|cerebro|medic)/, 'laboratorio'], [/\b(ciudad|calle|edificio|auto|carro|trafico)/, 'ciudad'],
  [/\b(casa|hogar|familia|cama|cocina|sala)/, 'casa'], [/\b(granja|gallina|huevo|campo|pueblo|vaca)/, 'campo'],
  [/\b(concierto|tarima|festival|estadio|coliseo|show)/, 'escenario'], [/\b(cancion|album|grabac|sencillo|remix)/, 'estudio'],
];
const accionDe = (t) => (/\b(salt|brinc)/.test(t) ? 'saltar' : /\b(corr|huy|escap)/.test(t) ? 'correr' : /\b(camin|viaj|cruz|lleg)/.test(t) ? 'caminar'
  : /\b(imposible|nadie|sorpren|increibl|\?)/.test(t) ? 'sorpresa' : /\b(descubr|encontr|mir|ahi|este|esta)/.test(t) ? 'senalar' : 'hablar');
// el escenario de rotacion menos usado hasta ahora (nunca el de la frase anterior): el video recorre todos los escenarios, no alterna dos
const menosUsado = (rot, usados, ...evitar) => rot.filter((m) => !evitar.includes(m)).sort((x, y) => (usados[x] ?? 0) - (usados[y] ?? 0))[0];
const porReglas = (frases) => {
  let previo = null; const rot = ['ciudad', 'campo', 'casa', 'laboratorio'], usados = {};
  return frases.map((f, i) => {
    const t = norm(f.texto);
    const piezas = [...new Set(REGLAS_PIEZA.filter(([re]) => re.test(t)).map(([, p]) => p))].slice(0, 2).map((tipo) => ({tipo}));
    if (!piezas.length || /\b(persona|hombre|mujer|nino|alguien|gente|cientific|piloto|amigo|tu |te )/.test(t + ' ')) piezas.unshift({tipo: 'persona', accion: accionDe(t)});
    let mundo = REGLAS_MUNDO.find(([re]) => re.test(t))?.[1];
    const explicito = mundo && new RegExp(`\\b(${{selva: 'selva|jungla', espacio: 'espacio|galaxia', oceano: 'mar|oceano', cielo: 'cielo|nubes', desierto: 'desierto', montana: 'montana|nieve', laboratorio: 'laboratorio', ciudad: 'ciudad|calle', casa: 'casa|hogar', campo: 'granja|campo'}[mundo]})`).test(t);
    // la escena cambia en cada frase, salvo que la frase nombre su lugar a proposito
    if (!mundo || (mundo === previo && !explicito)) mundo = menosUsado(rot, usados, previo, mundo) ?? 'ciudad';
    usados[mundo] = (usados[mundo] ?? 0) + 1; previo = mundo; return {frase: i, mundo, piezas: piezas.slice(0, 3)};
  });
};

// ---- IA (gratis, con respaldo): elige escenario y piezas que expliquen lo que dice cada frase
// el video largo tiene ~100 frases: se piden por lotes de 14 (cada lote conserva el numero real de la frase)
const porIA = async (frases) => {
  if (frases.length <= 14) return porIALote(frases, 0);
  const escenas = []; let origen = null;
  for (let a = 0; a < frases.length; a += 14) {
    const r = await porIALote(frases.slice(a, a + 14), a);
    if (r?.escenas) { escenas.push(...r.escenas); origen ??= r.origen; }
  }
  return escenas.length ? {escenas, origen} : null;
};
const porIALote = async (frases, base) => {
  let chatAlternativo;
  try { ({chatAlternativo} = await import('../agentes/llm.mjs')); } catch { return null; }
  const prompt = [{role: 'system', content: 'Eres director de arte de videos cortos de divulgacion en 3D. Respondes SOLO JSON valido.'},
    {role: 'user', content: `Video: "${g.titulo}". Para CADA frase elige un escenario 3D y de 1 a 3 piezas animadas que muestren lo que dice esa frase.
ESCENARIOS (usa solo estos nombres): ${Object.entries(MUNDOS).map(([k, v]) => `${k} = ${v}`).join('; ')}.
PIEZAS (solo estos nombres): ${Object.entries(PIEZAS).map(([k, v]) => `${k} = ${v}`).join('; ')}.
Reglas: la primera pieza es la protagonista; si la frase habla de una persona, usa "persona" con una accion (${ACCIONES.join(', ')}); nunca nombres reales;
cada frase va en un escenario DISTINTO al de la frase anterior (las escenas cambian siempre; elige el mas cercano al tema); "rotulo" es UNA palabra que aparece tal cual en esa frase y nombra a esa pieza (o "" si ninguna).
Frases:
${frases.map((f, i) => `${base + i}. ${f.texto}`).join('\n')}
Responde: {"escenas":[{"frase":${base},"mundo":"...","piezas":[{"tipo":"...","accion":"...","rotulo":"..."}]}]}`}];
  const r = await chatAlternativo(prompt, {maxTokens: 1900, temperatura: 0.3, json: true}).catch(() => null);
  if (!r) return null;
  try { const t = r.texto; const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); return {escenas: j.escenas, origen: `${r.proveedor}/${r.modelo}`}; } catch { return null; }
};

const validar = (escenas, frases) => frases.map((f, i) => {
  const e = (escenas ?? []).find((x) => Number(x.frase) === i); if (!e || !MUNDOS[e.mundo]) return null;
  const palabras = new Set(norm(f.texto).split(' '));
  const piezas = (e.piezas ?? []).filter((p) => PIEZAS[p.tipo]).slice(0, 3).map((p) => ({tipo: p.tipo, ...(p.tipo === 'persona' ? {accion: ACCIONES.includes(p.accion) ? p.accion : accionDe(norm(f.texto))} : {}),
    ...(p.rotulo && palabras.has(norm(p.rotulo)) ? {rotulo: p.rotulo} : {})}));
  return piezas.length ? {frase: i, mundo: e.mundo, piezas} : null;
});

const frases = T.frases;
// ---- URBAN FILES: el protagonista es el artista (su ficha personajes/uf-*.json: piel, pelo, barba, gorra, cadena...), escenarios de musica
const UF = g.serie === 'urban-files';
const ARTISTAS = UF ? [{nombre: g.artista, ficha: g.ficha}, ...(g.otros ?? [])].filter((a) => a?.nombre && a?.ficha && fs.existsSync(`personajes/${a.ficha}.json`)) : [];
const nombreEn = (a, t) => norm(a.nombre).split(' ').filter((x) => x.length > 2).some((x) => t.includes(x));
const porReglasUF = (frases) => {
  const MUNDO_UF = [[/\b(concierto|tarima|festival|estadio|coliseo|show|gira|premio|escenario|presentac|public)/, 'escenario'],
    [/\b(cancion|tema|album|disco|estudio|grabac|sencillo|colabor|remix|musica|lanz|letra|video)/, 'estudio'],
    [/\b(ciudad|calle|barrio|caserio)/, 'ciudad'], [/\b(casa|familia|hijo|hija|madre|padre|boda|bebe|novia|esposa)/, 'casa'],
    [/\b(avion|viaj|vuelo)/, 'cielo']];
  const rot = ['escenario', 'estudio', 'ciudad', 'casa'], usados = {}; let previo = null;
  return frases.map((f, i) => {
    const t = norm(String(f.texto).replace(/seg[uú]n [^,]*,/gi, ' '));  // "Según De Último Minuto," es la fuente, no lo que pasa
    const quien = ARTISTAS.filter((a, k) => k === 0 || nombreEn(a, t)).slice(0, 2);
    const piezas = quien.map((a) => ({tipo: 'persona', ficha: a.ficha, nombre: a.nombre, accion: accionDe(t)}));
    const extra = REGLAS_PIEZA.filter(([re]) => re.test(t)).map(([, p]) => p).find((p) => ['monedas', 'reloj', 'avion', 'auto', 'corazon', 'bombilla', 'cofre', 'globo'].includes(p));
    if (extra && piezas.length < 3) piezas.push({tipo: extra});
    let mundo = MUNDO_UF.find(([re]) => re.test(t))?.[1];
    if (!mundo || mundo === previo) mundo = menosUsado(rot, usados, previo, mundo) ?? 'escenario';
    usados[mundo] = (usados[mundo] ?? 0) + 1; previo = mundo; return {frase: i, mundo, piezas};
  });
};
let origen = 'reglas', elegido = UF && ARTISTAS.length ? porReglasUF(frases) : porReglas(frases);
const ia = process.env.MOTOR3D_SIN_IA || (UF && ARTISTAS.length) ? null : await porIA(frases);
if (ia) { const v = validar(ia.escenas, frases); if (v.every(Boolean)) { elegido = v; origen = ia.origen; } else if (v.some(Boolean)) { elegido = v.map((x, i) => x ?? elegido[i]); origen = ia.origen + ' + reglas'; } }

// orden del dueno (13 dic 2026): las escenas cambian siempre. Si dos frases seguidas quedaron en el mismo escenario, la segunda pasa al
// escenario vecino mas parecido (selva -> montana...), salvo que una pieza lo necesite (ballena, peces o tiburon en el oceano)
const VECINOS = {selva: ['montana', 'campo'], campo: ['montana', 'selva'], montana: ['campo', 'desierto'], desierto: ['montana', 'campo'], oceano: ['cielo', 'desierto'],
  cielo: ['espacio', 'campo'], espacio: ['cielo', 'laboratorio'], laboratorio: ['casa', 'espacio'], casa: ['ciudad', 'laboratorio'], ciudad: ['casa', 'campo'],
  escenario: ['estudio', 'ciudad'], estudio: ['escenario', 'casa']};
const NECESITA = {ballena: 'oceano', peces: 'oceano', tiburon: 'oceano'};
// VIDEO LARGO: sin tarima de concierto ni estudio de grabacion (sus luces son ~6 veces mas lentas de dibujar y el 13 dic dos partes
// del largo pasaron el limite de tiempo de GitHub). Pasan a un escenario rapido que no repita al de al lado.
if (g.formato === 'largo') for (let i = 0; i < elegido.length; i++) {
  const e = elegido[i]; if (!['escenario', 'estudio'].includes(e.mundo)) continue;
  const otro = (e.mundo === 'escenario' ? ['ciudad', 'casa', 'campo'] : ['casa', 'laboratorio', 'ciudad']).find((m) => MUNDOS[m] && m !== elegido[i - 1]?.mundo && m !== elegido[i + 1]?.mundo);
  elegido[i] = {...e, mundo: otro ?? 'ciudad'};
}
for (let i = 1; i < elegido.length; i++) {
  const e = elegido[i]; if (e.mundo !== elegido[i - 1].mundo || e.piezas.some((p) => NECESITA[p.tipo] === e.mundo)) continue;
  const otro = (VECINOS[e.mundo] ?? ['ciudad', 'casa']).find((m) => MUNDOS[m] && m !== elegido[i + 1]?.mundo);
  if (otro) elegido[i] = {...e, mundo: otro};
}

// rotulos de respaldo: la palabra de la frase que nombra a la pieza
for (const e of elegido) for (const p of e.piezas) if (!p.rotulo) {
  const re = REGLAS_PIEZA.find(([, q]) => q === p.tipo)?.[0]; const w = re && [...frases[e.frase].palabras].reverse().find((x) => re.test(norm(x.texto)));
  if (w) p.rotulo = w.texto;
}
const LUG = ['centro', 'derecha', 'izquierda'];
const persona0 = semilla % 4;
const plan = {fps: 24, muestras: 8, semilla, origen, sets: [], tomas: [], rotulos: [], cifras: [], pie: 'Ilustración simplificada', titulo: g.ganchoTexto ?? ''};
elegido.forEach((e, i) => {
  const id = `s${i}`; let personas = 0;
  plan.sets.push({id, mundo: e.mundo, piezas: e.piezas.map((p, k) => ({tipo: p.tipo, id: `${p.tipo}${k}`, lugar: LUG[k], ...(p.accion ? {accion: p.accion} : {}),
    ...(p.tipo === 'persona' ? {variante: persona0 + 2 * (personas++)} : {}), ...(p.ficha ? {ficha: p.ficha} : {})}))}); // la misma persona protagonista en todo el video
  e.piezas.forEach((p, k) => {  // Urban Files: el nombre del artista aparece cuando la voz lo dice
    if (!p.nombre || plan.rotulos.some((r) => r.texto === p.nombre.toUpperCase() && r.frase >= i - 1)) return;
    const pal = norm(p.nombre).split(' ').filter((x) => x.length > 2); const w = frases[i].palabras.find((x) => pal.includes(norm(x.texto)));
    if (w) plan.rotulos.push({frase: i, palabra: w.texto, texto: p.nombre.toUpperCase(), ancla: `${id}.persona${k}.cabeza`, color: ['azul', 'naranja', 'verde'][k % 3]});
  });
  e.piezas.forEach((p, k) => {
    if (!p.rotulo) return; const w = [...frases[i].palabras].find((x) => norm(x.texto) === norm(p.rotulo)) ?? [...frases[i].palabras].find((x) => norm(x.texto).includes(norm(p.rotulo)));
    if (w && !plan.rotulos.some((r) => r.frase === i && r.ancla.startsWith(`${id}.${p.tipo}${k}`)))
      plan.rotulos.push({frase: i, palabra: w.texto, texto: w.texto.replace(/[^\wÁÉÍÓÚÑáéíóúñ% ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase(), ancla: `${id}.${p.tipo}${k}.${ANCLA[p.tipo] ?? 'centro'}`, color: ['azul', 'naranja', 'verde'][k % 3]});
  });
});
// cifras: la pildora aparece cuando la voz dice el numero (numero + lo que mide, sin articulos ni posesivos)
frases.forEach((f, i) => f.palabras.forEach((w, j) => {
  if (!/\d/.test(w.texto)) return;
  const num = w.texto.replace(/[¿?¡!,.:;'"‘’“”«»()]/g, '').replace(/^(unos|unas|cerca|casi|mas|más)\s+/i, '');
  if (!/\d/.test(num)) return;
  const sig = f.palabras.slice(j + 1, j + 5).map((x) => x.texto.replace(/[¿?¡!,.:;]/g, '')).filter(Boolean);
  const UNIDAD = /^(años|anos|metros|km|kilometros|kilómetros|kilos|kg|toneladas|grados|°c|millones|mil|veces|horas|dias|días|minutos|segundos|personas|dolares|dólares|litros|por|cm|centimetros|centímetros|semanas|meses|siglos|pies|millas)$/i;
  let cola = [];
  if (/^(de|del)$/i.test(sig[0] ?? '')) cola = [sig[0], ...sig.slice(1).filter((x) => !/^(tu|su|sus|tus|el|la|los|las|un|una)$/i.test(x)).slice(0, 1)];
  else if (UNIDAD.test(sig[0] ?? '')) { cola = [sig[0]]; if (/^(de|del)$/i.test(sig[1] ?? '') && sig[2]) cola.push(sig[1], sig[2]); }
  // un numero suelto ("8") no dice nada: solo con lo que mide, con %, o si es grande
  if (cola.length || /%/.test(num) || /millones|mil/i.test(num) || Number(num.replace(/[^\d]/g, '')) >= 1000) plan.cifras.push({frase: i, palabra: w.texto, texto: [num, ...cola].join(' ')});
}));
// tomas: cambio de plano cada ~2,5 s; cada toma con otra camara y otro foco; cambio de escenario en cada frase
const CAMS = ['abierto', 'cerca', 'lado', 'orbita', 'picado', 'contra'];
let c = 0;
frases.forEach((f, i) => {
  const a = i === 0 ? 0 : f.inicio - 0.12, b = i === frases.length - 1 ? 999 : frases[i + 1].inicio - 0.12;
  const dur = (i === frases.length - 1 ? T.duracion : b) - a; const n = Math.max(1, Math.round(dur / 2.5));
  const piezas = plan.sets[i].piezas;
  for (let k = 0; k < n; k++) {
    const cam = k === 0 && i > 0 ? 'abierto' : CAMS[(c++) % CAMS.length];
    plan.tomas.push({desde: +(a + dur * k / n).toFixed(3), hasta: k === n - 1 ? +b.toFixed(3) : +(a + dur * (k + 1) / n).toFixed(3), set: `s${i}`, camara: cam === 'abierto' && k > 0 ? 'cerca' : cam, foco: piezas[k % piezas.length].id});
  }
});
fs.writeFileSync(rutaP, JSON.stringify(plan, null, 1));
console.log(`plan 3d (${origen}): ${plan.sets.map((s) => `${s.mundo}[${s.piezas.map((p) => p.tipo + (p.accion ? ':' + p.accion : '')).join('+')}]`).join(' | ')}; ${plan.tomas.length} tomas, ${plan.rotulos.length} rotulos, ${plan.cifras.length} cifras`);
