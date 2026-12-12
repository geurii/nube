// ESCENOGRAFO: convierte las 5 escenas del guion en escenas declarativas (JSON) que dibuja el intérprete (escenas14.mjs).
// Una llamada pequeña a un LLM gratuito por escena (con caché). Si el LLM no responde o devuelve basura, entra un respaldo
// determinista por palabras clave: SIEMPRE sale una escena válida y VARIADA (muchos personajes, fondos distintos, grupos).
// Jamás se rechaza un video por esto. Uso: node agentes/escenografo.mjs <slug> [--sin-llm]
//   lee mexico/guion-auto/<slug>.json (o mexico/guiones.json) y escribe mexico/auto/<slug>.json (con "origen" por escena).
import fs from 'node:fs';
import crypto from 'node:crypto';
import {chatAlternativo} from './llm.mjs';
import {controlYReparo} from './qa-escenas.mjs';
import {aplicarSucesos} from './sucesos.mjs';
import {compilarTema, catalogoParaLLM, validarToma, PIEZAS, esParis, sanear} from '../src/components/fondos/escenas14.mjs';

export const cargarFichas = (dir = 'personajes', contexto = 'paris') => {
  const f = {};
  for (const n of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json') : []) { const j = JSON.parse(fs.readFileSync(`${dir}/${n}`, 'utf8')); if (j.aprobado && j.epoca !== 'artista' && ((contexto === 'paris') === (j.epoca !== 'generico'))) f[j.slug] = j; }
  // canal de artistas (Urban Files): ademas de los oficios, los artistas dibujados por agentes/artista-pixel.mjs
  if (contexto === 'artistas' && fs.existsSync('personajes-artistas')) for (const n of fs.readdirSync('personajes-artistas').filter((x) => x.endsWith('.json'))) { const j = JSON.parse(fs.readFileSync(`personajes-artistas/${n}`, 'utf8')); if (j.aprobado && j.slug) f[j.slug] = j; }
  return f;
};

// ---- respaldo determinista -------------------------------------------------------------------------------------------
// fondo + props por palabras clave de la frase
const REGLAS = [
  [/eiffel|torre/i, {fondo: 'parisNoche', props: [{tipo: 'torreEiffel', x: 270, y: 800, s: 640, capa: 'atras'}]}],
  [/oficial|funcionario|gobierno|ministerio|falsific|papel/i, {fondo: 'oficinaMinisterio', props: [{tipo: 'sobreCarta', x: 140, y: 560, w: 260, h: 170}]}],
  [/hotel|reuni[oó]n|lujo|secreto|cit[oó]/i, {fondo: 'hotelLujo', props: [{tipo: 'mesaReunion', y: 670}]}],
  [/contrato|documento|firm/i, {fondo: 'oficinaMinisterio', props: [{tipo: 'documento', x: 130, y: 250, w: 280, h: 340}, {tipo: 'selloRojo', x: 100, y: 420, w: 340, h: 100, desde: 0.5}]}],
  [/dinero|pag[oó]|soborno|cobr/i, {fondo: 'cafeParis', props: [{tipo: 'maletin', x: 270, y: 470, s: 200}]}],
  [/tren|hu[iy][oó]|escap|austria|viaj|volvi/i, {fondo: 'estacionTren'}],
  [/peri[oó]dico|noticia|prensa/i, {fondo: 'cafeParis', props: [{tipo: 'periodico', x: 100, y: 190, w: 340, h: 440}]}],
  [/polic[ií]a|arrest|sospech|avis[oó]/i, {fondo: 'parisNoche', efectos: ['sirena']}],
  [/v[ií]ctima|verg[uü]enza|denunci/i, {fondo: 'cafeParis'}],
  [/c[aá]rcel|preso|prisi[oó]n/i, {fondo: 'celda'}],
  [/concierto|esc[eé]nario|canci[oó]n|artista/i, {fondo: 'escenario'}],
  [/pasaporte|visa/i, {fondo: 'consulado', props: [{tipo: 'pasaporte', x: 150, y: 300, w: 240, h: 330}]}],
  [/estafador o genio|opinas|crees/i, {fondo: 'hotelLujo', props: [{tipo: 'encuesta', y: 540, si: 0.5, no: 0.5}]}],
];
// quien sale en pantalla, por palabras clave (se usan las fichas que existan)
const REPARTO = [
  [/policía|policia|avis[oó]/i, ['policia-1925', 'comerciante-ebano-1925']],
  [/comerciantes|chatarra|varios|hotel|lujo/i, ['comerciante-1925', 'comerciante-gordo-1925', 'comerciante-ebano-1925']],
  [/v[ií]ctima|ansioso|ascender|poderosos|pag[oó]|soborno/i, ['victima-1925', 'comerciante-gordo-1925']],
  [/peri[oó]dico|noticia/i, ['periodista-1925', 'estafador-1925']],
  [/estafador|funcionario|falsific|mand[oó]|hombre|vend[ií]|volvi|hu[iy][oó]/i, ['estafador-1925']],
  [/genio|opinas|abajo/i, ['dama-1925', 'portero-hotel-1925', 'periodista-1925']],
];
// LOTE 15: reglas que MUESTRAN lo que dice la frase con las piezas y acciones nuevas (src/components/fondos/acciones15.mjs). Van primero: ganan sobre las genericas.
// accion = lo que le pasa al personaje (amarrado, esposado, amordazado, llorando, asustado, pensando, idea); efectos = capa por encima.
const NUEVAS_GEN = [
  [/amarr|\bat(?:ar|aron|an|ando|[oó])\b|atad[oa]s?|sogas?\b|cuerdas?\b|secuestr|prisioner|cautiv|encerr/i, {fondo: 'celda', accion: 'amarrado'}],
  [/polic[ií]a|uniforme|impostor|se hicieron pasar|fingi|disfraz/i, {fondo: 'ciudadNoche', props: [{tipo: 'patrulla', x: 400, y: 660, s: 150}]}],
  [/mordaza|amordaz|silenci|callar|tapar la boca/i, {fondo: 'celda', accion: 'amordazado'}],
  [/esposa|arrest|detuv|detenid|captur|apres/i, {fondo: 'ciudadNoche', props: [{tipo: 'patrulla', x: 400, y: 660, s: 150}], accion: 'esposado'}],
  [/caja fuerte|b[oó]veda|banco|cofre fuerte/i, {fondo: 'oficinaModerna', props: [{tipo: 'cajaFuerte', x: 270, y: 320, s: 300, abierta: true}]}],
  [/cuadro|pintur|obra de arte|lienzo|retrato|museo/i, {fondo: 'museo', props: [{tipo: 'cuadroArte', x: 130, y: 150, w: 280, h: 340}]}],
  [/rob[oó]|robar|robaron|ladr[oó]n|ladrones|hurt|sustra|se llev/i, {fondo: 'callejon', props: [{tipo: 'sombraLadron', x: 380, y: 720, s: 520}]}],
  [/puerta|forz|irrump|allan|se col[oó]|entraron|entr[oó] por/i, {fondo: 'ciudadNoche', props: [{tipo: 'puertaForzada', x: 150, y: 120, w: 240, h: 520}]}],
  [/ventana|cristal|vidrio|romp(i[oó]|e|en|ieron|er) (la|el|una|un|las|los) (ventana|vitrina|cristal|vidrio|puerta|cerradura)/i, {fondo: 'oficinaModerna', props: [{tipo: 'ventanaRota', x: 110, y: 120, w: 320, h: 380}]}],
  [/tesoro|cofre|enterrad|oro hall|hallazgo|descubri[oó] un/i, {fondo: 'cueva', props: [{tipo: 'cofre', x: 300, y: 660, s: 300}, {tipo: 'antorcha', x: 110, y: 640, s: 300}]}],
  [/cueva|caverna|subterr|gruta/i, {fondo: 'cueva', props: [{tipo: 'antorcha', x: 110, y: 640, s: 300}]}],
  [/bosque|monte|sendero|desapareci/i, {fondo: 'bosque'}],
  [/desierto|dunas|arena|sed\b|expedici/i, {fondo: 'desierto'}],
  [/barco|naufrag|oc[eé]ano|isla\b|navega|tripula|buque|traves[ií]a|\bmar\b/i, {fondo: 'mar', props: [{tipo: 'barco', x: 270, y: 560, s: 400}]}],
  [/huella|evidencia|pista|rastro|identific/i, {fondo: 'laboratorio', props: [{tipo: 'huellaDactilar', x: 270, y: 330, s: 300}]}],
  [/juez|juicio|sentencia|tribunal|condena|veredicto|justicia/i, {fondo: 'tribunal', props: [{tipo: 'balanza', x: 270, y: 300, s: 300}, {tipo: 'mazo', x: 270, y: 640, s: 260}]}],
  [/llave|cerradura|candado|secreto guardado/i, {fondo: 'oficinaModerna', props: [{tipo: 'llave', x: 270, y: 300, s: 260}]}],
  [/dinero|fortuna|bot[ií]n|millonari|d[oó]lares|euros|riqueza|pag[oó] /i, {fondo: 'oficinaModerna', props: [{tipo: 'sacoDinero', x: 270, y: 480, s: 230}]}],
  [/incendi|fuego|llamas|quem[oó]/i, {fondo: 'ciudadNoche', efectos: ['fuego']}],
  [/explo|estall|bomba|detonaci/i, {fondo: 'ciudadNoche', efectos: ['explosion']}],
  [/tormenta|rayo|relámpago|relampago|tempestad/i, {fondo: 'mar', efectos: ['relampago']}],
  [/llor|tristeza|dolor|perdi[oó] todo|lament/i, {accion: 'llorando'}],
  [/miedo|asust|terror|p[aá]nico|huy[oó]|escap/i, {accion: 'asustado'}],
  [/idea|se le ocurri|truco|plan\b|ingenio|descubri[oó] que|genial/i, {accion: 'idea'}],
  [/misterio|se pregunt|duda|nadie sabe|sin resolver|enigma/i, {accion: 'pensando'}],
  [/linterna|busc[oó]|b[uú]squeda|rastre/i, {fondo: 'callejon', props: [{tipo: 'linterna', x: 90, y: 640, s: 640}]}],
];
const OBJETO_FUERTE = new Set(['mono', 'adn', 'escaleraEvolucion', 'ramasAncestro', 'cuadroVacio', 'cuadroArte', 'cajaFuerte', 'puertaForzada', 'ventanaRota', 'huellaDactilar', 'barco', 'cofre', 'balanza', 'sombraLadron', 'sacoDinero', 'llave', 'patrulla']);
const REGLAS_GEN = [
  // OBJETOS QUE MUESTRAN LO QUE SE DICE (12 dic 2026): el Bloop salio con 31 tomas de caras bajo el agua y ningun objeto.
  // "tambien" = objetos que la IA puede elegir y se CONSERVAN si la frase dice esas palabras (el resto se quita).
  // EVOLUCION Y ANIMALES (13 dic 2026): el video de los monos salio sin ningun mono en pantalla; ahora la frase pide su dibujo.
  [/escalera|en l[ií]nea recta|se vuelve (lagarto|mono|humano)|\bpez\b.{0,40}\blagarto/i, {props: [{tipo: 'escaleraEvolucion'}]}],
  [/ancestro|antepasado|\bramas?\b|\bprimos?\b|parientes?\b|se separaron|se dividi[oó]/i, {props: [{tipo: 'ramasAncestro'}]}],
  [/\badn\b|gen[eé]tic|genoma|\bgenes\b|cromosoma/i, {fondo: 'laboratorio', props: [{tipo: 'adn'}]}],
  [/\bmonos?\b|macaco|chimpanc|\bsimios?\b|gorila|primate|orangut/i, {fondo: 'selva', props: [{tipo: 'mono'}]}],
  [/iceberg|hielo|glaciar|ant[aá]rtida|polo (sur|norte)|congelad/i, {fondo: 'mar', props: [{tipo: 'iceberg'}]}],
  [/ballena|cachalote|\borcas?\b|delf[ií]n/i, {props: [{tipo: 'ballena'}]}],
  [/sonido|ruido|escuch|grab(ó|o|ar|aci[oó]n|ado|aron)\b|\bo[ií]do\b|\bvoz\b|\bcanto|llamadas?\b|m[uú]sica|\beco\b|cuack|grito|retumb|zumbido/i, {props: [{tipo: 'ondas'}], tambien: ['microfono']}],
  [/reloj|\bhoras?\b|minutos?\b|segundos?\b|cuenta atr[aá]s/i, {props: [{tipo: 'reloj'}]}],
  [/d[oó]lares|millones de (pesos|euros)|precio|pag[oó]|vendi[oó]|cost[oó]|fortuna|billetes/i, {props: [{tipo: 'billetes'}], tambien: ['sacoDinero', 'contador']}],
  [/peri[oó]dico|noticia|prensa|titulares?\b/i, {props: [{tipo: 'periodico'}], tambien: ['tele']}],
  [/tel[eé]fono|celular|m[oó]vil\b|redes sociales|internet|mensaje de texto/i, {props: [{tipo: 'celular'}]}],
  [/televisi[oó]n|\btele\b|transmisi[oó]n|en vivo/i, {props: [{tipo: 'tele'}]}],
  [/\bcartas?\b|correo/i, {props: [{tipo: 'sobreCarta'}]}],
  [/documento|contrato|informe|certificado|papeles|firm[oó]/i, {props: [{tipo: 'documento'}], tambien: ['firma', 'selloRojo', 'pasaporte']}],
  [/barco|buque|velero|naveg/i, {props: [{tipo: 'barco'}]}],
  [/coraz[oó]n|latido/i, {props: [{tipo: 'corazon'}]}],
  [/kil[oó]metros|\bkm\b|distancia|recorri[oó]|a lo lejos/i, {props: [{tipo: 'mapa'}]}],
  // temas de los Shorts virales (fondos de src/components/fondos/generico15.mjs)
  [/cerebro|memoria|olvid|neuron|nervio|mente\b/i, {fondo: 'hospital', props: [{tipo: 'cerebro', x: 150, y: 220, w: 240, h: 200}]}],
  [/dolor|duele|herida|sangre|parto|dar a luz|beb[eé]|m[eé]dic|hospital|enfermedad|s[ií]ndrome|amputa|extremidad|gemel|cirug|paciente/i, {fondo: 'hospital'}],
  [/comida|alimento|fruta|manzana|cera\b|cocina|cocin|sabor|comer|verdura|az[uú]car|supermercado|miel/i, {fondo: 'cocina', props: [{tipo: 'manzana', x: 170, y: 200, w: 200, h: 220}]}],
  [/espacio|estratosfera|[oó]rbita|astronaut|sat[eé]lite|planeta|cohete|nave espacial|gravedad|velocidad del sonido|campo magn[eé]tico|n[uú]cleo de la tierra/i, {fondo: 'espacio'}],
  [/acantilad|\bnidos?\b|aves? marin|gaviota|ping[uü]ino/i, {fondo: 'acantilado'}],
  [/granja|insecto|hormiga|abeja|mariposa|\bvacas?\b|oveja|cerdo|elefante|jirafa|le[oó]n|tigre/i, {fondo: 'campo'}],
  [/cielo|nubes?\b|avi[oó]n|vuelo|paraca[ií]d|ca[ií]da libre|globo (aerost[aá]tico|de helio)|salt(a|ó|o|ar|aron) (desde |de )?(\d|lo alto|un avi)|de altura/i, {fondo: 'cielo'}],
  [/oc[eé]ano profundo|fondo del mar|bajo el agua|submarin|ballena|tibur[oó]n|profundidad|sonido del oc[eé]ano|sonidos del mar|bucea/i, {fondo: 'fondoMarino'}],
  [/tr[aá]fico|atasco|carretera|autopista|coche|carro|auto\b|conductor|frena|veh[ií]culo|camino/i, {fondo: 'carretera'}],
  [/casa|hogar|sala|sof[aá]|familia|objeto de casa|cada d[ií]a|vida diaria/i, {fondo: 'salaCasa'}],
  ...NUEVAS_GEN,
  [/fósil|fosil|cr[aá]neo|mand[ií]bula|hueso|arque|excav|descubr|hall[oó]|encontr|antig/i, {fondo: 'excavacion'}],
  [/museo|exhib|vitrina|colecci[oó]n|muestra|presentó|anunci/i, {fondo: 'museo'}],
  [/cient[ií]fic|an[aá]lisis|prueba|laboratorio|ex[aá]men|evidencia|dataci[oó]n|qu[ií]mic|descubri[oó] que|resultado/i, {fondo: 'laboratorio'}],
  [/libro|registro|archivo|estudi|investig|document|publicó|public/i, {fondo: 'biblioteca'}],
  [/juicio|tribunal|condena|ley|acus|demand|culpable/i, {fondo: 'tribunal'}],
  [/empresa|inversi|negocio|dinero|millonari|banco|fraude|acciones/i, {fondo: 'oficinaModerna'}],
  [/mapa|ruta|tesoro|isla|viaje|barco|mar|puerto|naveg/i, {fondo: 'puerto', props: [{tipo: 'mapa'}]}],
  [/periódico|periodico|noticia|prensa|p[uú]blico|gente|multitud|ciudad|calle/i, {fondo: 'ciudadDia'}],
  [/pista|sospech|investigador|detective|descubrimiento|caso/i, {fondo: 'biblioteca', props: [{tipo: 'lupaGrande'}]}],
  [/c[aá]rcel|preso|prisi[oó]n/i, {fondo: 'celda'}],
  [/estafador o genio|opinas|crees|genio/i, {fondo: 'ciudadNoche', props: [{tipo: 'encuesta', y: 540, si: 0.5, no: 0.5}]}],
];
const REPARTO_GEN = [
  // OFICIOS: quien sale en pantalla debe VESTIR como lo que dice la frase (un guardia lleva uniforme y gorra, no una sudadera).
  [/guardia|vigilante|(guardias?|agentes?|personal) de seguridad|centinela|custodi/i, ['guardia-gen', 'guardia-b-gen', 'guardia-c-gen']],
  [/\bjuez\b|jueza|jurado|fiscal|abogado|tribunal|magistrad/i, ['juez-gen', 'juez-b-gen', 'juez-c-gen']],
  [/m[eé]dic|doctor|hospital|enferm|cirug|paciente/i, ['medico-gen', 'medico-b-gen', 'medico-c-gen']],
  [/soldad|militar|ej[eé]rcito|guerra|batall|\bel general\b/i, ['soldado-gen', 'soldado-b-gen', 'soldado-c-gen']],
  [/marinero|capit[aá]n|tripula|naufrag|pirata|barco|buque/i, ['marinero-gen', 'marinero-b-gen', 'marinero-c-gen']],
  [/detective|investigador privado|inspector|sabueso/i, ['detective-gen', 'detective-b-gen', 'detective-c-gen', 'agente-gen']],
  [/ladr[oó]n|ladrones|criminal|asaltante|intruso|bandido|rob[oó]/i, ['ladron-gen', 'ladron-b-gen', 'ladron-c-gen']],
  [/explorador|arque[oó]log|expedici|excav|tesoro|cueva/i, ['explorador-gen', 'explorador-b-gen', 'explorador-c-gen', 'cientifico-gen']],
  [/cient[ií]fic|an[aá]lisis|prueba|laboratorio|fósil|fosil|cr[aá]neo|datac/i, ['cientifico-gen', 'mujer-ejecutiva-gen', 'hombre-traje-gen']],
  [/polic[ií]a|arrest|sospechos/i, ['agente-gen', 'hombre-oscuro-gen']],
  [/empresa|inversi|dinero|negocio|fraude|banco/i, ['hombre-traje-gen', 'mujer-ejecutiva-gen', 'hombre-oscuro-gen']],
  [/periódico|periodico|noticia|p[uú]blico|gente/i, ['joven-moreno-gen', 'mujer-morena-gen', 'hombre-casual-gen']],
  [/anciano|abuel|persona mayor|adulto mayor|d[eé]cadas despu[eé]s|a[nñ]os despu[eé]s/i, ['anciano-gen', 'cientifico-gen']],
];
const POSICIONES = {1: [{x: 270, s: 190}], 2: [{x: 150, s: 140}, {x: 390, s: 140}], 3: [{x: 100, s: 110}, {x: 270, s: 110}, {x: 440, s: 110}]};
const FONDOS_ROTA = ['parisNoche', 'cafeParis', 'hotelLujo', 'oficinaMinisterio', 'estacionTren'];
const frases = (texto) => texto.split(/(?<=[.!?¿…])\s+/).map((s) => s.trim()).filter((s) => s.length > 3);

export const respaldoEscena = (texto, fichas, primera, idxEscena = 0, contexto = 'paris', mundo = [], reparto = null) => {
  const REG = contexto === 'paris' ? REGLAS : REGLAS_GEN, REP = contexto === 'paris' ? REPARTO : REPARTO_GEN, ROTA = contexto === 'paris' ? FONDOS_ROTA : mundo.length ? mundo : ['ciudadDia', 'salaCasa', 'laboratorio', 'museo'];
  const ids = Object.keys(fichas);
  const fr = frases(texto);
  const n = Math.max(6, Math.min(8, fr.length * 2));
  const tomas = [];
  let prevFondo = null;
  for (let i = 0; i < n; i++) {
    const f = fr[i % Math.max(1, fr.length)] ?? texto;
    const reglas = REG.filter(([re]) => re.test(f)).filter(reglaPermitida(f, contexto === 'paris' ? [] : mundo));
    const r = reglas[(Math.floor(i / Math.max(1, fr.length))) % Math.max(1, reglas.length)];
    const toma = r ? JSON.parse(JSON.stringify(r[1])) : {fondo: ROTA[(i + idxEscena) % ROTA.length]};
    if (!toma.fondo) toma.fondo = ROTA[(i + idxEscena) % ROTA.length]; // reglas que solo dan una accion o un efecto: el fondo rota
    if (toma.fondo === prevFondo && !toma.props?.length) toma.fondo = ROTA[(i + idxEscena + 1) % ROTA.length]; // nunca dos fondos iguales seguidos
    prevFondo = toma.fondo;
    // reparto: 1 sujeto grande, o grupos de 2-3 en las tomas pares; si nada coincide, se rota por todo el elenco
    const decor = toma.props?.some((p) => ['periodico', 'documento', 'escaleraEvolucion'].includes(p.tipo)) || (toma.props?.some((p) => p.tipo === 'torreEiffel') && i % 2 === 0); // la torre sola en tomas pares, con gente delante en las impares
    if (ids.length && !decor) {
      const regla = REP.find(([re]) => re.test(f));
      let pool = (regla?.[1] ?? []).filter((k) => fichas[k]);
      const sinOficio = !pool.length && reparto;
      if (!pool.length) pool = reparto ? reparto.civiles : ids;
      const resto = reparto ? reparto.civiles : ids;
      const cuantos = i % 3 === 2 ? Math.min(3, pool.length > 1 ? 3 : 1) : i % 3 === 1 ? Math.min(2, pool.length) : 1;
      const elegidos = sinOficio ? [reparto.protagonista] : []; for (let k = 0; elegidos.length < cuantos && k < resto.length * 2 + pool.length; k++) { const id = (k < pool.length ? pool : resto)[(i + idxEscena + k) % (k < pool.length ? pool.length : resto.length)]; if (!elegidos.includes(id)) elegidos.push(id); }
      toma.sujetos = elegidos.map((id, k) => ({ficha: id, ...POSICIONES[elegidos.length][k], y: 400, mira: (k - (elegidos.length - 1) / 2) * -0.5, ...(i % 4 === 3 && k === 0 ? {gesto: 'sorpresa'} : {})}));
    }
    if (!toma.sujetos?.length) for (const q of toma.props ?? []) if (q.tipo === 'escaleraEvolucion' && q.y === undefined) Object.assign(q, {x: 30, y: 200, w: 480, h: 500});
    // lote 15: lo que le pasa al personaje (amarrado, esposado, llorando...) viene de cualquier regla que encaje con la frase; con un objeto grande en pantalla,
    // el personaje va mas chico y a un lado para que el objeto SE VEA (la historia se cuenta con la imagen, no solo con caras).
    const accion = reglas.map(([, v]) => v.accion).find(Boolean);
    const efectoRegla = reglas.map(([, v]) => v.efectos).find((x) => x?.length);
    if (efectoRegla && !toma.efectos?.length) toma.efectos = efectoRegla;
    if (toma.sujetos?.length) {
      if (accion) toma.sujetos.forEach((su) => { su.accion = accion; });
      if (toma.props?.some((q) => OBJETO_FUERTE.has(q.tipo))) { const lado = i % 2 ? 1 : -1; toma.sujetos = toma.sujetos.slice(0, 1).map((su) => ({...su, x: 270 + lado * 135, s: 118, y: 470})); }
    }
    if (i === 0 && !primera) { const num = /\d[\d.,]*/.exec(f); if (num) toma.textos = [{s: num[0].slice(0, 12), y: 120, size: 40, color: '#ffd84a', desde: 0.3}]; }
    tomas.push(toma);
  }
  return {tomas};
};

/** MUNDO DEL VIDEO (12 dic 2026): los fondos que pide el TEMA entero. Solo cuentan palabras fuertes (lugares y temas claros, no verbos
 *  sueltos como "romper" o "descubrir"). Las frases sin lugar claro usan este mundo en vez de rotar por museo/biblioteca/tribunal:
 *  asi un salto desde la estratosfera no sale en una discoteca, un hospital o un tribunal. */
const MUNDOS = [
  [/espacio|estratosfera|[oó]rbita|astronaut|sat[eé]lite|planeta|cohete|nave espacial|barrera del sonido|velocidad del sonido|\bluna\b|marte|galaxia|campo magn[eé]tico|n[uú]cleo de la tierra|gravedad/i, 'espacio'],
  [/cielo|nubes?\b|avi[oó]n|aviones|vuelo|volar|vol[oó]\b|paraca[ií]d|ca[ií]da libre|globo (aerost[aá]tico|de helio)|salt(a|ó|o|ar|aron) (desde |de )?(\d|lo alto|un avi)|de altura|atm[oó]sfera|p[aá]jaro|aves?\b/i, 'cielo'],
  [/hospital|m[eé]dic|doctor|cirug|paciente|enfermedad|s[ií]ndrome|\bparto|cerebro|neurona|sangre|herida|vacuna|\bdolor|duele|ri[ñn][oó]n|pulm[oó]n|est[oó]mago|o[ií]do interno/i, 'hospital'],
  [/comida|alimento|fruta|manzana|cocina|cocin|sabor|verdura|az[uú]car|\bmiel\b|\bpan\b|queso|chocolate|supermercado|nevera|refrigerador|arroz|leche|huevo frito|huevos? de gallina/i, 'cocina'],
  [/oc[eé]ano|fondo del mar|bajo el agua|submarin|ballena|tibur[oó]n|\bpez\b|peces|bucea|coral|pulpo|medusa|\bmarin[oa]s?\b|hidr[oó]fono/i, 'fondoMarino'],
  [/tr[aá]fico|atasco|carretera|autopista|\bcoches?\b|\bcarros?\b|conductor|veh[ií]culo|cami[oó]n|sem[aá]foro/i, 'carretera'],
  [/\bcasa\b|hogar|sof[aá]|dormitorio|\bcama\b|ba[ñn]o|ducha|televisor|lavadora|microondas|mueble/i, 'salaCasa'],
  [/f[oó]sil|dinosaur|arqueol[oó]g|excavaci|tumba|pir[aá]mide|momia|ruinas/i, 'excavacion'],
  [/museo|pintura|obra de arte|escultura|exposici[oó]n/i, 'museo'],
  [/laboratorio|cient[ií]fic|experimento|qu[ií]mic|microscop|bacteria|virus|c[eé]lula|\badn\b|gen[eé]tic|genoma|\bgenes\b/i, 'laboratorio'],
  [/juicio|tribunal|\bjuez|abogado|demand[oó]|condena/i, 'tribunal'],
  [/empresa|banco|inversi[oó]n|inversor|negocio|dinero|d[oó]lares|fraude|millonari|billete|moneda|sueldo|salario/i, 'oficinaModerna'],
  [/barco|buque|puerto|naveg|marinero|\bisla\b|crucero/i, 'puerto'],
  [/iceberg|hielo|glaciar|ant[aá]rtida|polo (sur|norte)|alta mar|mar abierto|\bolas?\b|tormenta en el mar|naufrag/i, 'mar'],
  [/c[aá]rcel|prisi[oó]n|preso|celda|recluso/i, 'celda'],
  [/cueva|caverna|gruta|\bmina\b|t[uú]nel/i, 'cueva'],
  [/selva|jungla|amazon[ií]a|\bmonos?\b|macaco|chimpanc|\bsimios?\b|gorila|primate|orangut/i, 'selva'],
  [/bosque/i, 'bosque'],
  [/desierto|duna|sahara/i, 'desierto'],
  [/ciudad|calle|edificio|rascacielos|multitud|avenida/i, 'ciudadDia'],
  [/libro|biblioteca|escuela|universidad|estudiante|profesor/i, 'biblioteca'],
  [/acantilad|\bnidos?\b|aves? marin|gaviota|ping[uü]ino|\bcosta\b|playa|\barao/i, 'acantilado'],
  [/animal|especie|mam[ií]fero|insecto|hormiga|abeja|mariposa|\bperros?\b|\bgatos?\b|\bvacas?\b|caballo|oveja|cerdo|granja|le[oó]n|tigre|elefante|jirafa|\bmonos?\b|serpiente|\branas?\b|tortuga|conejo|ardilla|zorro|\blobos?\b|\bosos?\b|naturaleza|\bplantas?\b|\bflor(es)?\b|[aá]rbol/i, 'campo'],
];
/** REPARTO DEL VIDEO (12 dic 2026): un PROTAGONISTA fijo para toda la historia y gente comun para las reacciones.
 *  Policias, detectives, guardias, jueces, soldados, marineros, exploradores, medicos o ladrones solo salen si la frase los nombra. */
const OFICIOS = /^(agente|detective|explorador|guardia|juez|ladron|marinero|medico|soldado)(-[a-z])?-gen$/;
export const repartoDelTema = (titulo, escenas, fichas, slug = '') => {
  const ids = Object.keys(fichas), todo = [titulo, ...escenas].join(' ');
  const civiles = ids.filter((id) => /-gen$/.test(id) && !OFICIOS.test(id));
  const mujer = /\buna (mujer|se[ñn]ora|chica|ni[ñn]a|abuela|madre|joven|cient[ií]fica|doctora|piloto)\b|\bella\b/i.test(todo);
  const regla = REPARTO_GEN.find(([re]) => re.test(titulo));
  const pref = (regla?.[1] ?? (mujer ? ['mujer-morena-gen', 'mujer-ejecutiva-gen'] : ['hombre-casual-gen', 'joven-moreno-gen', 'hombre-oscuro-gen', 'hombre-traje-gen'])).filter((id) => fichas[id]);
  let h = 0; for (const ch of slug || titulo || 'x') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const protagonista = pref.length ? pref[h % pref.length] : (civiles[0] ?? ids[0]);
  return {protagonista, civiles: civiles.length ? civiles : ids};
};
/** ¿La frase (o el titulo) pide ese oficio? */
const oficioPedido = (ficha, f, titulo = '') => !OFICIOS.test(ficha) || REPARTO_GEN.some(([re, lista]) => lista.includes(ficha) && (re.test(f) || re.test(titulo)));

const fuertes = (f) => new Set(MUNDOS.filter(([re]) => re.test(f)).map(([, fo]) => fo));
export const fondosDelTema = (titulo, escenas, contexto = 'generico') => {
  if (contexto === 'paris') return [];
  const todo = [titulo, ...escenas].join(' '), cuenta = new Map();
  for (const [re, fo] of MUNDOS) {
    const veces = (todo.match(new RegExp(re.source, 'gi')) ?? []).length + (re.test(titulo) ? 3 : 0);
    if (veces) cuenta.set(fo, (cuenta.get(fo) ?? 0) + veces);
  }
  const mundo = [...cuenta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([f]) => f);
  // VARIEDAD (12 dic 2026): con un solo mundo (ej. "Bloop": solo fondo del mar) las 30 tomas tenian el mismo fondo; se suma un companero coherente
  if (mundo.length === 1 && COMPANERO[mundo[0]]) mundo.push(COMPANERO[mundo[0]]);
  return mundo;
};
const COMPANERO = {selva: 'campo', fondoMarino: 'mar', mar: 'fondoMarino', puerto: 'mar', espacio: 'cielo', cielo: 'espacio', hospital: 'laboratorio', cocina: 'salaCasa', salaCasa: 'cocina', carretera: 'ciudadDia', ciudadDia: 'oficinaModerna', excavacion: 'museo', museo: 'excavacion', laboratorio: 'biblioteca', biblioteca: 'museo', tribunal: 'oficinaModerna', oficinaModerna: 'ciudadDia', celda: 'tribunal', cueva: 'bosque', bosque: 'campo', campo: 'bosque', desierto: 'excavacion', acantilado: 'cielo'};
/** Con un mundo definido, una regla de la frase solo puede cambiar el fondo a uno del mundo o a uno que la frase NOMBRE con palabra fuerte. */
const reglaPermitida = (f, mundo) => { const fu = fuertes(f); return ([, r]) => !r.fondo || !mundo.length || mundo.includes(r.fondo) || fu.has(r.fondo); };

/** RELEVANCIA imagen-frase: cada toma se empareja con la frase que suena en ese momento (reparto proporcional). Si la frase pide
 *  un lugar/objeto claro (reglas por palabras clave) y el fondo de la toma no es ninguno de los que esa frase pide, se corrige
 *  con el de la regla. Nunca rechaza: arregla y cuenta. Devuelve {tomas, corregidas, total}. */
export const alinearConFrases = (texto, tomas, contexto = 'paris', mundo = [], reparto = null, titulo = '') => {
  const REG = contexto === 'paris' ? REGLAS : REGLAS_GEN;
  const fr = frases(texto); let corregidas = 0;
  if (!fr.length || !tomas.length) return {tomas, corregidas, total: tomas.length};
  const nuevas = tomas.map((t, k) => {
    const f = fr[Math.min(fr.length - 1, Math.floor((k * fr.length) / tomas.length))];
    const reglas = REG.filter(([re]) => re.test(f)).filter(reglaPermitida(f, mundo));
    if (reparto && t.sujetos?.some((su) => !oficioPedido(su.ficha, f, titulo))) { let j = 0; t = {...t, sujetos: t.sujetos.map((su, n) => (oficioPedido(su.ficha, f, titulo) ? su : {...su, ficha: n === 0 ? reparto.protagonista : reparto.civiles[(k + j++) % reparto.civiles.length]}))}; corregidas++; }
    // OBJETOS, ACCIONES Y EFECTOS JUSTIFICADOS (12 dic 2026): en los temas generales la IA ponia una caja fuerte y al protagonista
    // AMARRADO para "lo mantiene seguro", y discos de vinilo para "ruedan en circulos". Ahora solo queda lo que la frase pide por sus
    // palabras (reglas) y las reacciones neutras (pensar, idea, susto); lo demas se quita y el control de calidad pone una reaccion.
    if (reparto) {
      const propsOk = new Set(reglas.flatMap(([, r]) => [...(r.props ?? []).map((q) => q.tipo), ...(r.tambien ?? [])]));
      const efectosOk = new Set(['glitch', ...reglas.flatMap(([, r]) => r.efectos ?? [])]);
      const accionesOk = new Set(['pensando', 'idea', 'asustado', ...reglas.map(([, r]) => r.accion).filter(Boolean)]);
      const props = (t.props ?? []).filter((q) => propsOk.has(q.tipo));
      const efectos = (t.efectos ?? []).filter((e) => efectosOk.has(e));
      const sujetos = (t.sujetos ?? []).map((su) => (!su.accion || accionesOk.has(su.accion) ? su : (({accion, ...resto}) => resto)(su)));
      if (props.length !== (t.props ?? []).length || efectos.length !== (t.efectos ?? []).length || sujetos.some((su, j) => su !== t.sujetos[j])) { t = {...t, props, efectos, sujetos}; corregidas++; }
    }
    const fondoActual = t.fondo?.tipo ?? t.fondo;
    if (!reglas.filter(([, r]) => r.fondo).length) {
      if (mundo.length && fondoActual && !mundo.includes(fondoActual) && !fuertes(f).has(fondoActual)) { t = {...t, fondo: mundo[k % mundo.length], props: (t.props ?? []).filter((q) => !OBJETO_FUERTE.has(q.tipo))}; corregidas++; }
      if (!reglas.length) return t;
    }
    let out = t, cambio = false;
    // 1) fondo: si la frase pide un lugar claro y el de la toma no es ninguno de los que pide, se corrige
    const conFondo = reglas.filter(([, r]) => r.fondo);
    if (conFondo.length && !conFondo.some(([, r]) => r.fondo === fondoActual)) { const r = JSON.parse(JSON.stringify(conFondo[0][1])); out = {...out, fondo: r.fondo, props: out.props?.length ? out.props : r.props}; cambio = true; }
    // 2) objeto: si la toma no trae ningun objeto y la frase pide uno, se agrega (la imagen debe MOSTRAR lo que se dice)
    if (!out.props?.length) { const conProps = reglas.find(([, r]) => r.props?.length); if (conProps) { out = {...out, props: JSON.parse(JSON.stringify(conProps[1].props))}; cambio = true; } }
    // 3) accion del personaje (amarrado, esposado, llorando...)
    const accion = reglas.map(([, r]) => r.accion).find(Boolean);
    if (accion && out.sujetos?.length && !out.sujetos.some((s) => s.accion)) { out = {...out, sujetos: out.sujetos.map((s, j) => (j === 0 ? {...s, accion} : s))}; cambio = true; }
    // 4) efecto (fuego, explosion, relampago)
    const efecto = reglas.map(([, r]) => r.efectos).find((x) => x?.length);
    if (efecto && !out.efectos?.length) { out = {...out, efectos: efecto}; cambio = true; }
    // 5) (12 dic 2026) con un objeto grande en pantalla (mono, ADN, escalera, caja fuerte...) la persona va chica y a un lado, como en el respaldo:
    //    si no, el objeto queda escondido detras de la cara y la imagen no cuenta lo que dice la voz.
    if (out.props?.some((q) => OBJETO_FUERTE.has(q.tipo)) && out.sujetos?.length && !(out.sujetos.length === 1 && out.sujetos[0].s <= 130)) { const lado = k % 2 ? 1 : -1; out = {...out, sujetos: out.sujetos.slice(0, 1).map((su) => ({...su, x: 270 + lado * 135, s: 118, y: 470}))}; cambio = true; }
    if (cambio) corregidas++;
    return out;
  });
  return {tomas: nuevas, corregidas, total: tomas.length};
};

// ---- LLM: una llamada pequeña por escena ---------------------------------------------------------------------------------
const PROMPT = (titulo, escenas, i, fichas, usado, contexto, mundo = [], reparto = null) => [
  {role: 'system', content: 'Eres escenografo de videos verticales en pixel art. Conviertes UNA escena de un guion en tomas dibujables usando SOLO el catalogo dado. Respondes UNICAMENTE con JSON valido y corto.'},
  {role: 'user', content: `${catalogoParaLLM(fichas, contexto)}\n\nTITULO DEL VIDEO: ${titulo}\n${mundo.length ? `FONDOS DEL TEMA (usalos salvo que la frase nombre otro lugar concreto): ${mundo.join(', ')}\n` : ''}${reparto ? `PROTAGONISTA DE LA HISTORIA (siempre esta ficha): ${reparto.protagonista}. Policias, detectives, guardias, jueces, soldados, marineros, exploradores, medicos y ladrones SOLO si la frase los nombra.\n` : ''}ESCENA ${i + 1} DE ${escenas.length} (voz, ~12 s): ${escenas[i]}\n${usado.fondos.length ? `YA USADO EN ESCENAS ANTERIORES (varia, no repitas igual): fondos ${usado.fondos.join(', ')}; personajes ${usado.fichas.join(', ')}.\n` : ''}\nDevuelve {"tomas":[{"fondo":"...","props":[{"tipo":"..."}],"sujetos":[{"ficha":"...","x":270,"y":400,"s":190}],"efectos":[],"textos":[]}]} con 6 a 8 tomas, en el orden en que la voz lo dice. Cada toma muestra lo que se dice en ese instante. Usa muchos personajes distintos (grupos de 2-3 en varias tomas) y un fondo distinto en cada toma seguida. REGLA DE ORO: cada toma debe MOSTRAR lo que dice la frase con un objeto, un escenario o una ACCION del personaje del catalogo (si los atan: accion "amarrado"; si los arrestan: "esposado"; si roban un cuadro: props "cuadroVacio"; si hay un barco: fondo "mar" y props "barco"; si abren una caja fuerte: "cajaFuerte"; si buscan de noche: "linterna"). Nunca pongas solo caras sin contexto: toda toma lleva al menos un objeto o una accion que represente la frase. Cuando hay un objeto grande, el personaje va chico (s 110-130) a un lado. Sin texto fuera del JSON.`},
];
const resumen = (tomas) => ({fondos: [...new Set(tomas.map((t) => t.fondo?.tipo ?? t.fondo).filter(Boolean))], fichas: [...new Set(tomas.flatMap((t) => (t.sujetos ?? []).map((s) => s.ficha)))]});

export const escenografo = async ({slug, titulo, escenas, nombre, usarLLM = true}) => {
  const contexto = esParis([titulo, ...escenas].join(' ')) ? 'paris' : 'generico';
  const fichas = cargarFichas('personajes', contexto);
  const mundo = fondosDelTema(titulo, escenas, contexto);
  const reparto = contexto === 'paris' ? null : repartoDelTema(titulo, escenas, fichas, slug);
  const clave = crypto.createHash('sha1').update(JSON.stringify([titulo, escenas, Object.keys(fichas), contexto, 'v4'])).digest('hex').slice(0, 16);
  const cache = `mexico/auto/.cache/${clave}.json`;
  const spec = {slug, nombre: nombre ?? 'uf' + slug.replace(/[^a-z0-9]/g, '').slice(0, 14), escenas: []};
  const avisos = [], origenes = [];
  const crudo = fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache, 'utf8')) : {escenas: []};
  let sinLLM = !usarLLM;
  const usado = {fondos: [], fichas: []};
  for (let i = 0; i < escenas.length; i++) {
    let esc = crudo.escenas[i] ?? null, origen = esc ? 'cache' : null;
    if (!esc && !sinLLM) {
      const r = await chatAlternativo(PROMPT(titulo, escenas, i, fichas, usado, contexto, mundo, reparto), {maxTokens: 1500, temperatura: 0.6, json: true}).catch(() => null);
      if (!r) sinLLM = true; // sin LLM disponible: no se insiste, el resto va con el respaldo
      else { try { const t = r.texto; esc = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); origen = `${r.proveedor}/${r.modelo}`; } catch { esc = null; } }
    }
    const utiles = (esc?.tomas ?? []).filter((t) => t && typeof t === 'object' && (validarToma(t, {fichas}).toma.sujetos.length || validarToma(t, {fichas}).toma.props.length));
    if (utiles.length >= 4) { crudo.escenas[i] = esc; esc = {tomas: utiles}; }
    else { if (esc) avisos.push(`escena ${i + 1}: el LLM no dio tomas útiles; entra el respaldo`); esc = respaldoEscena(escenas[i], fichas, i === 0, i, contexto, mundo, reparto); origen = 'respaldo'; }
    if (origen !== 'respaldo') { const al = alinearConFrases(escenas[i], esc.tomas, contexto, mundo, reparto, titulo); esc = {...esc, tomas: al.tomas}; if (al.corregidas) avisos.push(`escena ${i + 1}: ${al.corregidas} de ${al.total} tomas no encajaban con la frase y se corrigieron`); }
    esc = {...esc, tomas: esc.tomas.map((t, k) => sanear(t, contexto, i + k))};
    origenes.push(origen);
    const r2 = resumen(esc.tomas); usado.fondos.push(...r2.fondos); usado.fichas.push(...r2.fichas);
    spec.escenas.push({tomas: esc.tomas.slice(0, 8), origen});
  }
  if (crudo.escenas.some(Boolean)) { fs.mkdirSync('mexico/auto/.cache', {recursive: true}); fs.writeFileSync(cache, JSON.stringify(crudo)); }
  // CONTROL DE CALIDAD VISUAL (agentes/qa-escenas.mjs): cada toma debe mostrar lo que dice la frase, sin tomas iguales seguidas ni rotas. Repara solo.
  const reglasQA = contexto === 'paris' ? REGLAS : REGLAS_GEN.map(([re, r]) => [{test: (f) => re.test(f) && reglaPermitida(f, mundo)([re, r])}, r]);
  spec.qa = controlYReparo({spec, textos: escenas, fichas, reglas: reglasQA, reparto: contexto === 'paris' ? [] : REPARTO_GEN, frases, mundo, protagonista: reparto?.protagonista});
  if (spec.qa.reparadas) avisos.push(`control de calidad: ${spec.qa.reparadas} de ${spec.qa.total} tomas reparadas (sin objeto/acción ${spec.qa.sinRepresentacion}, no cumplían su frase ${spec.qa.noCumplian}, repetidas ${spec.qa.repetidas}, rotas ${spec.qa.rotas})`);
  { const su = aplicarSucesos({spec, textos: escenas}); if (su.cambiadas) avisos.push(`sucesos a pantalla completa: ${su.cambiadas} tomas (${su.detalle.join(' | ')})`); }
  spec.origenes = origenes; spec.contexto = contexto;
  const c = compilarTema(spec, fichas); // comprobación: debe compilar siempre
  const fichasUsadas = new Set(spec.escenas.flatMap((e) => e.tomas.flatMap((t) => (t.sujetos ?? []).map((s) => s.ficha))));
  const fondosUsados = new Set(spec.escenas.flatMap((e) => e.tomas.map((t) => t.fondo?.tipo ?? t.fondo)));
  return {spec, avisos: [...avisos, ...c.avisos], origenes, personajes: fichasUsadas.size, fondos: fondosUsados.size, piezas: Object.keys(PIEZAS).length};
};

if (process.argv[1]?.endsWith('escenografo.mjs')) {
  const slug = process.argv[2];
  const origenGuion = fs.existsSync(`mexico/guion-auto/${slug}.json`) ? JSON.parse(fs.readFileSync(`mexico/guion-auto/${slug}.json`, 'utf8')) : JSON.parse(fs.readFileSync('mexico/guiones.json', 'utf8')).temas.find((t) => t.slug === slug);
  if (!origenGuion) throw new Error('guion no encontrado: ' + slug);
  if (origenGuion.serie === 'urban-files') { const {escenasUrban} = await import('./urban.mjs'); fs.mkdirSync('mexico/auto', {recursive: true}); fs.writeFileSync('mexico/auto/' + slug + '.json', JSON.stringify(escenasUrban(origenGuion), null, 1)); console.log('escenas de Urban Files listas: ' + slug); process.exit(0); }
  const r = await escenografo({slug, titulo: origenGuion.titulo, escenas: origenGuion.escenas, usarLLM: !process.argv.includes('--sin-llm')});
  fs.mkdirSync('mexico/auto', {recursive: true});
  fs.writeFileSync(`mexico/auto/${slug}.json`, JSON.stringify(r.spec, null, 1));
  console.log(`escenas de ${slug} listas · origen por escena: ${r.origenes.join(' | ')} · ${r.spec.escenas.map((e) => e.tomas.length).join('+')} tomas · ${r.personajes} personajes distintos · ${r.fondos} fondos distintos`);
  const q = r.spec.qa; console.log(`CONTROL DE CALIDAD VISUAL: ${q.ok ? 'APROBADO' : 'NO APROBADO'} · cobertura ${Math.round(q.cobertura * 100)} % · reparadas ${q.reparadas}/${q.total} · irreparables ${q.irreparables}${q.fallos.length ? ' · ' + q.fallos.join('; ') : ''}`);
  if (r.avisos.length) console.log('avisos:\n - ' + [...new Set(r.avisos)].join('\n - '));
}
