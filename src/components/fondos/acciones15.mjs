// ACCIONES Y OBJETOS (lote 15): lo que faltaba para CONTAR la historia en pixel art, no solo mostrar caras.
//  - ACCIONES: se dibujan ENCIMA de un personaje (amarrado, esposado, amordazado, vendado, llorando, pensando, idea, asustado).
//  - PIEZAS15: objetos y escenas nuevas (cuadros, caja fuerte, sacos de dinero, cofre, linterna, puerta forzada, barco, fuego, cueva, bosque...).
// Mismo lenguaje visual del canal: lienzo 540x960, contornos oscuros, sombreado por luz con tramado (g.tono), rampas de 4-5 tonos.
import {W, H, hs, cl, R, ruido} from './olmecas.mjs';
import {poli} from './lote11a.mjs';
const _paletas = new Map();
const Rm = (...hex) => { const k = hex.join(); let v = _paletas.get(k); if (!v) { v = R(...hex); _paletas.set(k, v); } return v; }; // las paletas se calculan UNA vez (antes se reinterpretaban en cada pixel)

// ruido de valor PRECALCULADO (tabla 256x256, 8 muestras por unidad): igual aspecto que ruido() pero ~10 veces mas rapido por pixel
const TABLA_RUIDO = (() => { const a = new Float32Array(256 * 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) a[j * 256 + i] = ruido(i / 8, j / 8); return a; })();
const rt = (u, v) => TABLA_RUIDO[(((v * 8) | 0) & 255) * 256 + (((u * 8) | 0) & 255)];
const n_ = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
const CONTORNO = [18, 12, 10];
const SOGA = Rm('#3a2410', '#6a4824', '#9a6c38', '#c89a58', '#e8c682');
const ACERO = Rm('#2a2e38', '#4a505e', '#7a8294', '#aab2c4', '#dce2f0');
const ORO = Rm('#3a2408', '#7a5214', '#c08a24', '#f0c048', '#fff0a0');
const TELA = Rm('#6a6458', '#a09a8a', '#cfc9b6', '#ece7d4');

/** Linea gruesa con "trenzado" (dos tonos que alternan a lo largo): cuerdas, cadenas, correas. */
const trenza = (g, x1, y1, x2, y2, grosor, rampa, fase = 0) => {
  const L = Math.hypot(x2 - x1, y2 - y1), pasos = Math.max(2, Math.ceil(L / 2));
  g.linea(x1, y1 + 1, x2, y2 + 1, CONTORNO, grosor + 3, 0.85);
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
    const tono = ((i + fase) >> 1) % 2 ? 0.78 : 0.45;
    g.disco(x, y, grosor / 2, grosor / 2, g.tono(rampa, tono, x, y));
    g.disco(x - grosor * 0.15, y - grosor * 0.2, grosor / 5, grosor / 5, rampa[4], 0.55);
  }
};

const piel = (o) => (Array.isArray(o?.piel) && o.piel.length ? o.piel : Rm('#5a3418', '#8a5a34', '#b9825a', '#d9a47a'));

// pequeña tipografia pixel (solo simbolos que usamos)
const GLIFO = {'?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'], '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'], Z: ['11111', '00010', '00100', '01000', '11111']};
const glifo = (g, ch, x, y, q, c) => { (GLIFO[ch] ?? []).forEach((fila, j) => [...fila].forEach((v, i) => { if (v === '1') g.rect(x + i * q, y + j * q, q, q, c); })); };

export const ACCIONES = {
  amarrado: {ayuda: 'el personaje esta AMARRADO con sogas al torso (secuestro, atado, prisionero)', f: (g, t, x, y, s) => {
    const gr = Math.max(5, s * 0.075), cuerpo = [y + s * 1.2, y + s * 1.62, y + s * 2.02];
    cuerpo.forEach((yy, k) => { // vueltas horizontales que "abrazan" el torso y los brazos
      const ancho = 1.36 - k * 0.02;
      let px = x - s * ancho, py = yy + Math.sin(0) * 3;
      for (let i = 1; i <= 16; i++) { const u = i / 16, qx = x - s * ancho + 2 * s * ancho * u, qy = yy + Math.sin(u * Math.PI) * s * 0.07; trenza(g, px, py, qx, qy, gr, SOGA, k * 3); px = qx; py = qy; }
    });
    trenza(g, x - s * 0.8, y + s * 0.95, x + s * 1.1, y + s * 2.0, gr * 0.9, SOGA, 1); // diagonales que cruzan el pecho
    trenza(g, x + s * 0.8, y + s * 0.95, x - s * 1.1, y + s * 2.0, gr * 0.9, SOGA, 2);
    g.disco(x, y + s * 1.55, gr * 1.5, gr * 1.3, SOGA[2]); g.disco(x, y + s * 1.55, gr * 0.9, gr * 0.8, SOGA[1]); // nudo
    g.linea(x - 2, y + s * 1.62, x - s * 0.22, y + s * 2.1 + Math.sin(t * 3) * 2, SOGA[1], gr * 0.55); g.linea(x + 3, y + s * 1.62, x + s * 0.2, y + s * 2.15 + Math.sin(t * 3 + 1) * 2, SOGA[2], gr * 0.55); // puntas sueltas
  }},
  esposado: {ayuda: 'el personaje tiene las manos ESPOSADAS al frente (detenido, arrestado, preso)', f: (g, t, x, y, s, o) => {
    const P = piel(o), yy = y + s * 1.9, r = s * 0.27, dx = s * 0.36;
    for (const k of [-1, 1]) { // munecas y punos
      g.disco(x + k * dx, yy + 2, r + 3, r * 0.9 + 3, CONTORNO); g.disco(x + k * dx, yy, r, r * 0.9, g.tono(P, 0.62, x, yy)); g.disco(x + k * dx - r * 0.25, yy - r * 0.3, r * 0.4, r * 0.3, P[3], 0.7);
      g.disco(x + k * dx, yy + r * 0.85, r * 0.95, r * 0.42, CONTORNO); g.disco(x + k * dx, yy + r * 0.78, r * 0.85, r * 0.34, g.tono(ACERO, 0.55, x, yy)); g.disco(x + k * dx - r * 0.3, yy + r * 0.7, r * 0.3, r * 0.1, ACERO[4]); // brazalete
    }
    for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4; g.disco(x - dx + 2 * dx * u, yy + r * 0.95 + Math.sin(u * Math.PI) * 7, 5, 3.5, CONTORNO); g.disco(x - dx + 2 * dx * u, yy + r * 0.92 + Math.sin(u * Math.PI) * 7, 3.6, 2.4, ACERO[i % 2 ? 2 : 3]); } // cadena
  }},
  amordazado: {ayuda: 'el personaje tiene la BOCA TAPADA con una tela (secuestrado, silenciado)', f: (g, t, x, y, s) => {
    const a = s * 0.5, yy = y + s * 0.3;
    poli(g, [[x - a - 4, yy - s * 0.12], [x + a + 4, yy - s * 0.12], [x + a + 6, yy + s * 0.13], [x - a - 6, yy + s * 0.13]], (px, py) => g.tono(TELA, 0.7 - (py - yy) / s * 0.6 + (rt(px / 4, py / 4) - 0.5) * 0.2, px, py));
    g.linea(x - a - 4, yy - s * 0.12, x + a + 4, yy - s * 0.12, CONTORNO, 2); g.linea(x - a - 6, yy + s * 0.13, x + a + 6, yy + s * 0.13, CONTORNO, 2);
    g.disco(x + a + 8, yy, s * 0.09, s * 0.09, TELA[2]); g.disco(x + a + 8, yy, s * 0.05, s * 0.05, TELA[1]); g.linea(x + a + 8, yy + 4, x + a + 18, yy + s * 0.26 + Math.sin(t * 4) * 2, TELA[2], 6); g.linea(x + a + 8, yy + 4, x + a + 26, yy + s * 0.2 + Math.sin(t * 4 + 1) * 2, TELA[1], 5); // nudo y puntas
  }},
  vendado: {ayuda: 'el personaje tiene los OJOS VENDADOS con una tela oscura (prisionero, adivinanza)', f: (g, t, x, y, s) => {
    const a = s * 0.5 + 6, yy = y - s * 0.06;
    poli(g, [[x - a, yy - s * 0.13], [x + a, yy - s * 0.13], [x + a + 2, yy + s * 0.12], [x - a - 2, yy + s * 0.12]], (px, py) => g.tono(Rm('#08080c', '#14141c', '#242432', '#3a3a4c'), 0.5 - (py - yy) / s * 0.5 + (rt(px / 3, py / 3) - 0.5) * 0.25, px, py));
    g.linea(x - a, yy - s * 0.13, x + a, yy - s * 0.13, [4, 4, 6], 2); g.linea(x - a - 2, yy + s * 0.12, x + a + 2, yy + s * 0.12, [4, 4, 6], 2);
    g.disco(x + a + 4, yy, s * 0.08, s * 0.08, [36, 36, 52]); g.linea(x + a + 4, yy + 3, x + a + 20, yy + s * 0.3 + Math.sin(t * 4) * 3, [30, 30, 44], 6);
  }},
  llorando: {ayuda: 'el personaje LLORA con lagrimas que caen (tristeza, perdida)', f: (g, t, x, y, s) => {
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const v = (t * 0.9 + i / 3 + (k > 0 ? 0.17 : 0)) % 1; const px = x + k * s * 0.26 + k * v * 6, py = y + s * 0.05 + v * s * 0.62; g.disco(px, py, 3.2 * (1 - v * 0.4), 5 * (1 - v * 0.4), [120, 200, 255], 1 - v * 0.7); g.disco(px - 1, py - 1, 1.2, 1.8, [230, 248, 255], 1 - v * 0.7); }
  }},
  pensando: {ayuda: 'el personaje PIENSA: burbuja de pensamiento con signo de pregunta (duda, misterio)', f: (g, t, x, y, s) => {
    const bx = x + s * 0.95, by = y - s * 0.95 + Math.sin(t * 2) * 3;
    for (const [dx, dy, r] of [[-s * 0.5, s * 0.42, 5], [-s * 0.28, s * 0.22, 8]]) { g.disco(bx + dx, by + dy + 1, r + 2, r + 2, CONTORNO); g.disco(bx + dx, by + dy, r, r, [240, 244, 252]); }
    g.disco(bx, by + 2, s * 0.5 + 3, s * 0.38 + 3, CONTORNO); g.disco(bx, by, s * 0.5, s * 0.38, [244, 247, 255]); g.disco(bx - s * 0.16, by - s * 0.12, s * 0.18, s * 0.1, [255, 255, 255], 0.7);
    glifo(g, '?', bx - 2.5 * Math.max(4, s * 0.075), by - 3.5 * Math.max(4, s * 0.075), Math.max(4, s * 0.075), [40, 60, 160]);
  }},
  idea: {ayuda: 'el personaje tiene una IDEA: bombilla encendida sobre la cabeza (descubrimiento, truco)', f: (g, t, x, y, s) => {
    const bx = x, by = y - s * 1.05, r = s * 0.2, p = 0.6 + Math.sin(t * 6) * 0.25;
    g.luz(bx, by, s * 0.9, [255, 230, 120], 0.35 * p);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 0.5; g.linea(bx + Math.cos(a) * (r + 8), by + Math.sin(a) * (r + 8), bx + Math.cos(a) * (r + 20), by + Math.sin(a) * (r + 20), [255, 224, 90], 3); }
    g.disco(bx, by + 1, r + 3, r + 3, CONTORNO); g.disco(bx, by, r, r, [255, 238, 130]); g.disco(bx - r * 0.3, by - r * 0.3, r * 0.35, r * 0.35, [255, 255, 220], 0.9);
    g.rect(bx - r * 0.45, by + r * 0.85, r * 0.9, r * 0.5, ACERO[2]); g.rect(bx - r * 0.45, by + r * 0.85, r * 0.9, 3, ACERO[4]); g.rect(bx - r * 0.3, by + r * 1.35, r * 0.6, r * 0.25, ACERO[1]);
  }},
  asustado: {ayuda: 'el personaje esta ASUSTADO: gotas de sudor y temblor (miedo, peligro)', f: (g, t, x, y, s) => {
    for (const [dx, ph] of [[-0.62, 0], [0.64, 0.5], [-0.5, 0.25]]) { const v = (t * 1.1 + ph) % 1, px = x + dx * s, py = y - s * 0.45 + v * s * 0.5; g.disco(px, py, 4, 6.5, [140, 210, 255], 1 - v * 0.6); g.disco(px - 1, py - 2, 1.4, 2.2, [240, 250, 255], 1 - v * 0.6); }
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) g.linea(x + k * (s * 0.72 + i * 7), y - s * 0.05 + i * 14 - 14, x + k * (s * 0.72 + i * 7 + 8), y - s * 0.05 + i * 14 - 14 + Math.sin(t * 40 + i) * 3, [235, 235, 245], 3, 0.7); // lineas de temblor
  }},
};
export const ACCIONES_LISTA = Object.keys(ACCIONES);
export const dibujarAccion = (g, t, nombre, x, y, s, o) => { const a = ACCIONES[nombre]; if (a) a.f(g, t, x, y, s, o); };

// ======================================================================================================
// OBJETOS Y ESCENARIOS NUEVOS (PIEZAS15). Cada pieza: (g, t, p) con p = {x, y, s, w, h, ...}. Se mezclan en PIEZAS de escenas14.mjs.
// ======================================================================================================
const MADERA = Rm('#1a0e06', '#3a2010', '#5a3418', '#7a4a24', '#a06a38');
const SACO = Rm('#3a2a12', '#6a4e22', '#9a7438', '#c09a52', '#dcc07a');
const PIEDRA = Rm('#0e1016', '#1e222c', '#323846', '#4a5264', '#6a7488');
const VERDE = Rm('#06180c', '#0e2c16', '#1a4a24', '#2a6c34', '#4a9650');
const ladrillo = Rm('#2a1210', '#4a2018', '#6a3026', '#8a4636', '#a85e48');

/** Caja con relieve: sombreado por luz con tramado, borde oscuro y brillo en la esquina superior izquierda. */
const caja = (g, x, y, w, h, rampa, luz = 0.62) => {
  for (let yy = Math.floor(y); yy < y + h; yy++) for (let xx = Math.floor(x); xx < x + w; xx++) g.set(xx, yy, g.tono(rampa, cl(luz - (xx - x) / w * 0.32 - (yy - y) / h * 0.22 + (rt(xx / 5, yy / 5) - 0.5) * 0.16), xx, yy));
  g.rect(x, y, w, 2, CONTORNO); g.rect(x, y + h - 2, w, 2, CONTORNO); g.rect(x, y, 2, h, CONTORNO); g.rect(x + w - 2, y, 2, h, CONTORNO);
  g.rect(x + 2, y + 2, Math.max(2, w * 0.4), 2, rampa[4], 0.55);
};
const marco = (g, x, y, w, h, grosor = 16) => { // marco dorado biselado
  caja(g, x, y, w, grosor, ORO, 0.75); caja(g, x, y + h - grosor, w, grosor, ORO, 0.45); caja(g, x, y, grosor, h, ORO, 0.7); caja(g, x + w - grosor, y, grosor, h, ORO, 0.4);
  for (const [cx, cy] of [[x, y], [x + w - grosor, y], [x, y + h - grosor], [x + w - grosor, y + h - grosor]]) { g.disco(cx + grosor / 2, cy + grosor / 2, grosor * 0.42, grosor * 0.42, ORO[3]); g.disco(cx + grosor / 2 - 1, cy + grosor / 2 - 1, grosor * 0.2, grosor * 0.2, ORO[4]); }
};
const llama = (g, t, x, y, s, k = 0) => { // llama animada que parpadea
  for (let i = 0; i < 4; i++) { const f = 1 - i * 0.22, ox = Math.sin(t * 9 + i * 1.7 + k) * s * 0.06 * (1 + i * 0.3); g.disco(x + ox, y - s * (0.34 + i * 0.1) * f, s * 0.3 * f, s * 0.5 * f, [[255, 80, 20], [255, 150, 30], [255, 210, 70], [255, 245, 190]][i], i === 0 ? 0.85 : 1); }
};
const GL2 = {$: ['00100', '01111', '10100', '01110', '00101', '11110', '00100']};
const simbolo = (g, ch, x, y, q, c) => (GL2[ch] ?? []).forEach((fila, j) => [...fila].forEach((v, i) => { if (v === '1') g.rect(x + i * q, y + j * q, q, q, c); }));

export const PIEZAS15 = {
  // ---------------- props
  cuadroVacio: {tipo: 'prop', ayuda: 'MARCO DORADO VACIO colgado en la pared con tiras de lienzo cortado (robo de arte) (x,y esquina, w,h)', f: (g, t, p) => {
    const x = n_(p.x, 120), y = n_(p.y, 200), w = n_(p.w, 300), h = n_(p.h, 360);
    g.rect(x + 6, y + 8, w, h, [0, 0, 0], 0.35); marco(g, x, y, w, h, 18);
    for (let yy = y + 18; yy < y + h - 18; yy++) for (let xx = x + 18; xx < x + w - 18; xx++) g.set(xx, yy, g.tono(Rm('#0c0a0c', '#16121a', '#201a24'), 0.45 + (rt(xx / 14, yy / 14) - 0.5) * 0.5, xx, yy)); // pared oscura donde estaba el cuadro
    for (let i = 0; i < 6; i++) { const lx = x + 22 + i * ((w - 50) / 6); g.linea(lx, y + h - 20, lx + 4, y + h - 20 + 26 + hs(i, 3) * 20 + Math.sin(t * 2 + i) * 2, [214, 196, 150], 5); } // tiras de lienzo cortado
    g.linea(x + w / 2, y - 22, x + 28, y + 6, [30, 24, 20], 2); g.linea(x + w / 2, y - 22, x + w - 28, y + 6, [30, 24, 20], 2);
  }},
  cuadroArte: {tipo: 'prop', ayuda: 'cuadro famoso: marco dorado con un paisaje pintado (obra de arte, museo) (x,y esquina, w,h)', f: (g, t, p) => {
    const x = n_(p.x, 120), y = n_(p.y, 200), w = n_(p.w, 300), h = n_(p.h, 360), gr = 18;
    g.rect(x + 6, y + 8, w, h, [0, 0, 0], 0.35);
    for (let yy = y + gr; yy < y + h - gr; yy++) for (let xx = x + gr; xx < x + w - gr; xx++) { const u = (xx - x - gr) / (w - 2 * gr), v = (yy - y - gr) / (h - 2 * gr); const col = v < 0.5 ? g.tono(Rm('#f4b46a', '#e8905a', '#9a4a6a', '#3a2a5a'), 0.2 + v * 1.1 + (rt(xx / 9, yy / 9) - 0.5) * 0.2, xx, yy) : g.tono(Rm('#10240e', '#1c3c18', '#2c5c26', '#487a38'), 0.3 + (1 - v) * 0.9 + Math.sin(u * 7 + v * 3) * 0.12, xx, yy); g.set(xx, yy, col); }
    g.disco(x + w * 0.68, y + h * 0.32, w * 0.09, w * 0.09, [255, 236, 150]); g.disco(x + w * 0.68, y + h * 0.32, w * 0.06, w * 0.06, [255, 250, 210]);
    for (let k = 0; k < 3; k++) for (let xx = x + gr; xx < x + w - gr; xx += 2) { const yy = y + h * (0.52 + k * 0.1) + Math.sin(xx * 0.03 + k * 2) * h * 0.04; g.rect(xx, yy, 2, y + h - gr - yy, g.tono(Rm('#08140a', '#102410', '#1c3a1a'), 0.5 - k * 0.15, xx, yy)); }
    marco(g, x, y, w, h, gr);
  }},
  cajaFuerte: {tipo: 'prop', ayuda: 'CAJA FUERTE de acero con rueda de combinacion; abierta:true la muestra abierta con oro (robo, secreto, banco) (x,y centro, s ancho, abierta)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 430), s = n_(p.s, 260), a = !!p.abierta, w = s, h = s * 0.95;
    g.rect(x - w / 2 + 8, y - h / 2 + 10, w, h, [0, 0, 0], 0.4); caja(g, x - w / 2, y - h / 2, w, h, ACERO, 0.55);
    if (a) { for (let yy = y - h / 2 + 14; yy < y + h / 2 - 14; yy++) for (let xx = x - w / 2 + 14; xx < x + w / 2 - 14; xx++) g.set(xx, yy, g.tono(Rm('#04040a', '#0e0e18', '#1c1a24'), 0.5 + (rt(xx / 12, yy / 12) - 0.5) * 0.4, xx, yy)); for (let i = 0; i < 3; i++) caja(g, x - w * 0.32 + i * w * 0.2, y + h * 0.18 - i * 2, w * 0.18, h * 0.1, ORO, 0.7); g.luz(x, y + h * 0.1, w * 0.7, [255, 220, 100], 0.22); poli(g, [[x + w / 2 - 12, y - h / 2 + 12], [x + w / 2 + w * 0.34, y - h / 2 + 30], [x + w / 2 + w * 0.34, y + h / 2 - 22], [x + w / 2 - 12, y + h / 2 - 12]], (px, py) => g.tono(ACERO, 0.45 - (px - x) / w * 0.1, px, py)); }
    else { caja(g, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, ACERO, 0.7); g.disco(x, y, w * 0.2, w * 0.2, CONTORNO); g.disco(x, y, w * 0.18, w * 0.18, g.tono(ACERO, 0.8, x, y)); for (let k = 0; k < 24; k++) { const an = k * Math.PI / 12; g.linea(x + Math.cos(an) * w * 0.14, y + Math.sin(an) * w * 0.14, x + Math.cos(an) * w * 0.17, y + Math.sin(an) * w * 0.17, CONTORNO, 2); } const an = t * 1.4; g.linea(x, y, x + Math.cos(an) * w * 0.13, y + Math.sin(an) * w * 0.13, [220, 40, 40], 4); g.disco(x, y, w * 0.04, w * 0.04, ORO[3]); g.rect(x + w * 0.27, y - 10, w * 0.12, 20, ORO[3]); g.rect(x + w * 0.27, y - 10, w * 0.12, 4, ORO[4]); }
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.disco(x + dx * (w / 2 - 9), y + dy * (h / 2 - 9), 3, 3, ACERO[4]);
  }},
  sacoDinero: {tipo: 'prop', ayuda: 'SACO DE DINERO atado con el simbolo $ (robo, botin, fortuna) (x,y centro, s tamano)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 520), s = n_(p.s, 210);
    g.disco(x + 8, y + s * 0.45, s * 0.46, s * 0.1, [0, 0, 0], 0.4);
    poli(g, [[x - s * 0.12, y - s * 0.32], [x + s * 0.12, y - s * 0.32], [x + s * 0.22, y - s * 0.1], [x + s * 0.46, y + s * 0.25], [x + s * 0.38, y + s * 0.46], [x - s * 0.38, y + s * 0.46], [x - s * 0.46, y + s * 0.25], [x - s * 0.22, y - s * 0.1]], (px, py) => g.tono(SACO, cl(0.66 - (px - x) / s * 0.55 - (py - y) / s * 0.15 + (rt(px / 6, py / 6) - 0.5) * 0.25), px, py));
    g.linea(x - s * 0.2, y - s * 0.12, x + s * 0.2, y - s * 0.12, SACO[0], 6); g.linea(x - s * 0.2, y - s * 0.14, x + s * 0.2, y - s * 0.14, SACO[3], 3);
    poli(g, [[x - s * 0.14, y - s * 0.32], [x - s * 0.3, y - s * 0.5], [x - s * 0.12, y - s * 0.4], [x, y - s * 0.52], [x + s * 0.12, y - s * 0.4], [x + s * 0.3, y - s * 0.5], [x + s * 0.14, y - s * 0.32]], (px, py) => g.tono(SACO, 0.55 + (px - x) / s * 0.2, px, py));
    simbolo(g, '$', x - 2.5 * (s * 0.045), y + s * 0.02, Math.max(4, s * 0.045), ORO[4]);
  }},
  llave: {tipo: 'prop', ayuda: 'LLAVE antigua dorada (secreto, acceso, cerradura) (x,y centro, s largo)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 460), s = n_(p.s, 240), r = s * 0.16, b = Math.sin(t * 2) * 4;
    g.luz(x, y, s * 0.7, [255, 220, 110], 0.18);
    for (let a = 0; a < 6.28; a += 0.05) { g.disco(x - s * 0.32 + Math.cos(a) * r, y + b + Math.sin(a) * r, 5, 5, ORO[a > 3 && a < 5.2 ? 4 : 2]); }
    g.rect(x - s * 0.18, y + b - 6, s * 0.62, 12, CONTORNO); g.rect(x - s * 0.18, y + b - 4, s * 0.62, 8, g.tono(ORO, 0.6, x, y)); g.rect(x - s * 0.18, y + b - 4, s * 0.62, 3, ORO[4]);
    for (const [dx, h] of [[0.28, 0.2], [0.36, 0.14], [0.44, 0.22]]) { g.rect(x + s * dx, y + b + 4, 9, s * h, CONTORNO); g.rect(x + s * dx + 1, y + b + 4, 7, s * h - 1, ORO[3]); }
  }},
  cofre: {tipo: 'prop', ayuda: 'COFRE DEL TESORO de madera abierto con monedas de oro brillando (tesoro, hallazgo) (x,y centro, s ancho)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 520), s = n_(p.s, 300), w = s, h = s * 0.42;
    g.luz(x, y - h * 0.4, s * 0.9, [255, 215, 90], 0.3 + Math.sin(t * 4) * 0.05);
    poli(g, [[x - w * 0.46, y - h * 0.15], [x - w * 0.4, y - h * 1.0], [x + w * 0.4, y - h * 1.0], [x + w * 0.46, y - h * 0.15]], (px, py) => g.tono(MADERA, cl(0.5 - (px - x) / w * 0.4 - (py - y) / h * 0.1 + (rt(px / 4, py / 12) - 0.5) * 0.2), px, py)); // tapa abierta
    caja(g, x - w / 2, y - h * 0.2, w, h * 1.2, MADERA, 0.6);
    for (let i = 0; i < 18; i++) { const mx = x - w * 0.42 + hs(i, 1) * w * 0.84, my = y - h * 0.35 + hs(i, 2) * h * 0.2; g.disco(mx, my + 1, 8, 5, CONTORNO); g.disco(mx, my, 7, 4.2, ORO[2 + (i % 3 === 0 ? 1 : 0)]); g.disco(mx - 2, my - 1, 2, 1.4, ORO[4]); }
    for (const dx of [-0.3, 0.3]) g.rect(x + w * dx - 5, y - h * 0.2, 10, h * 1.2, ACERO[1]); g.rect(x - 9, y + h * 0.1, 18, 22, ORO[3]); g.rect(x - 3, y + h * 0.18, 6, 9, CONTORNO);
  }},
  puertaForzada: {tipo: 'prop', ayuda: 'PUERTA FORZADA de madera con astillas y marco roto (entrada, allanamiento, robo) (x,y esquina, w,h)', f: (g, t, p) => {
    const x = n_(p.x, 150), y = n_(p.y, 140), w = n_(p.w, 250), h = n_(p.h, 520);
    g.rect(x - 14, y - 14, w + 28, h + 14, CONTORNO); caja(g, x - 10, y - 10, w + 20, h + 10, MADERA, 0.4); caja(g, x, y, w, h, MADERA, 0.62);
    for (const [px, py] of [[0.12, 0.08], [0.56, 0.08], [0.12, 0.5], [0.56, 0.5]]) { g.rect(x + w * px, y + h * py, w * 0.32, h * 0.36, CONTORNO); g.rect(x + w * px + 3, y + h * py + 3, w * 0.32 - 6, h * 0.36 - 6, g.tono(MADERA, 0.42, x, y)); }
    for (const dy of [0.12, 0.8]) { g.rect(x - 8, y + h * dy, 16, 40, ACERO[1]); g.disco(x, y + h * dy + 8, 4, 4, ACERO[4]); }
    g.disco(x + w * 0.86, y + h * 0.52, 12, 12, ORO[3]); g.disco(x + w * 0.86 - 3, y + h * 0.52 - 3, 4, 4, ORO[4]);
    poli(g, [[x + w * 0.62, y + h * 0.46], [x + w * 0.99, y + h * 0.44], [x + w * 0.95, y + h * 0.58], [x + w * 0.7, y + h * 0.62], [x + w * 0.66, y + h * 0.54]], [10, 8, 12]); // hueco de la cerradura reventada
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, L = 28 + hs(i, 4) * 38; g.linea(x + w * 0.8, y + h * 0.52, x + w * 0.8 + Math.cos(a) * L, y + h * 0.52 + Math.sin(a) * L, MADERA[4 - (i % 2)], 4); } // astillas
    g.linea(x + w * 0.2, y + h * 0.9, x + w * 0.92, y + h * 0.3, ACERO[2], 7); g.linea(x + w * 0.2, y + h * 0.9 - 2, x + w * 0.92, y + h * 0.3 - 2, ACERO[4], 2); // palanca
  }},
  ventanaRota: {tipo: 'prop', ayuda: 'VENTANA ROTA con cristales quebrados en forma de estrella (entrada por la fuerza, robo, tormenta) (x,y esquina, w,h)', f: (g, t, p) => {
    const x = n_(p.x, 130), y = n_(p.y, 180), w = n_(p.w, 280), h = n_(p.h, 360);
    caja(g, x - 12, y - 12, w + 24, h + 24, MADERA, 0.5);
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) g.set(xx, yy, g.tono(Rm('#050814', '#0c1428', '#16254a', '#26407a'), 0.35 + (yy - y) / h * 0.4 + (rt(xx / 20, yy / 20) - 0.5) * 0.2, xx, yy));
    g.rect(x + w / 2 - 5, y, 10, h, MADERA[3]); g.rect(x, y + h / 2 - 5, w, 10, MADERA[3]);
    const cx = x + w * 0.62, cy = y + h * 0.42;
    for (let i = 0; i < 12; i++) { const a = i * 0.52 + hs(i, 2) * 0.25, L = 60 + hs(i, 3) * 110; g.linea(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, [226, 240, 255], 2); }
    for (let r = 26; r < 100; r += 28) for (let i = 0; i < 12; i++) { const a = i * 0.52, b = (i + 1) * 0.52; g.linea(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(b) * (r + hs(i, r) * 8), cy + Math.sin(b) * (r + hs(i, r) * 8), [190, 214, 240], 1.5); }
    g.disco(cx, cy, 14, 14, [8, 10, 20]); for (let i = 0; i < 7; i++) { const a = i * 0.9, L = 18 + hs(i, 8) * 24; poli(g, [[cx + Math.cos(a) * L, cy + Math.sin(a) * L], [cx + Math.cos(a + 0.3) * (L + 10), cy + Math.sin(a + 0.3) * (L + 10)], [cx + Math.cos(a - 0.2) * (L + 8), cy + Math.sin(a - 0.2) * (L + 8)]], [226, 240, 255]); }
  }},
  huellaDactilar: {tipo: 'prop', ayuda: 'HUELLA DACTILAR grande con luz de escaner (pista, evidencia, identidad) (x,y centro, s tamano)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 400), s = n_(p.s, 280);
    g.luz(x, y, s * 0.8, [90, 190, 255], 0.2);
    g.disco(x, y, s * 0.5, s * 0.58, [10, 18, 34]); g.disco(x, y, s * 0.48, s * 0.56, [16, 30, 56]);
    for (let r = 6; r < s * 0.46; r += 7) for (let a = Math.PI * 0.95; a < Math.PI * 2.05; a += 0.02) { const gap = Math.sin(a * 5 + r * 0.35) > 0.82; if (gap) continue; g.disco(x + Math.cos(a) * r * 0.92, y + s * 0.08 + Math.sin(a) * r * 1.12, 2.3, 2.3, [110, 210, 255]); }
    for (let r = 10; r < s * 0.4; r += 8) for (let a = 0.1; a < Math.PI - 0.1; a += 0.03) { if (Math.sin(a * 7 + r * 0.5) > 0.7) continue; g.disco(x + Math.cos(a) * r * 0.8, y + s * 0.08 + Math.sin(a) * r * 0.62, 2, 2, [70, 160, 230]); }
    const v = (t * 0.5) % 1, ly = y - s * 0.5 + v * s * 1.1; g.rect(x - s * 0.5, ly, s, 5, [150, 235, 255], 0.8); g.rect(x - s * 0.5, ly - 6, s, 12, [90, 200, 255], 0.18);
  }},
  antorcha: {tipo: 'prop', ayuda: 'ANTORCHA encendida con llama que parpadea (cueva, noche, exploracion) (x,y base, s alto)', f: (g, t, p) => {
    const x = n_(p.x, 120), y = n_(p.y, 560), s = n_(p.s, 260);
    g.luz(x, y - s * 0.7, s * 1.3, [255, 150, 50], 0.32 + Math.sin(t * 11) * 0.05);
    g.rect(x - 7, y - s * 0.62, 14, s * 0.62, CONTORNO); g.rect(x - 5, y - s * 0.62, 10, s * 0.62, g.tono(MADERA, 0.55, x, y)); g.rect(x - 9, y - s * 0.66, 18, 20, ACERO[1]); g.rect(x - 9, y - s * 0.66, 18, 5, ACERO[3]);
    llama(g, t, x, y - s * 0.66, s * 0.5);
  }},
  barco: {tipo: 'prop', ayuda: 'BARCO DE VELAS antiguo que se mece (viaje, naufragio, piratas, exploradores) (x,y casco, s ancho)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 520) + Math.sin(t * 1.6) * 6, s = n_(p.s, 360), r = Math.sin(t * 1.6 + 1) * 0.03;
    poli(g, [[x - s * 0.5, y - s * 0.08], [x + s * 0.5, y - s * 0.08], [x + s * 0.36, y + s * 0.12], [x - s * 0.34, y + s * 0.12]], (px, py) => g.tono(MADERA, cl(0.55 - (px - x) / s * 0.35 - (py - y) / s * 0.3 + (rt(px / 8, py / 3) - 0.5) * 0.2), px, py));
    g.rect(x - s * 0.5, y - s * 0.1, s, 5, ORO[2]); g.rect(x - 4, y - s * 0.9, 8, s * 0.84, CONTORNO); g.rect(x - 2, y - s * 0.9, 4, s * 0.84, MADERA[4]);
    for (const [dx, top, hh, ww] of [[-0.02, 0.84, 0.46, 0.42], [-0.02, 0.36, 0.34, 0.34]]) { const px0 = x - s * ww / 2, py0 = y - s * top; poli(g, [[px0, py0], [px0 + s * ww, py0 + s * 0.02], [px0 + s * ww * 0.92, py0 + s * hh], [px0 + s * 0.02, py0 + s * hh * 0.96]], (qx, qy) => g.tono(Rm('#8a7e66', '#bdb095', '#e6dcc0', '#fbf4dc'), cl(0.65 - (qx - px0) / (s * ww) * 0.5 + Math.sin((qy - py0) * 0.2 + t) * 0.04), qx, qy)); }
    poli(g, [[x, y - s * 0.9], [x + s * 0.16, y - s * 0.84 + r * 40], [x, y - s * 0.78]], [200, 40, 50]);
    g.linea(x - s * 0.5, y - s * 0.06, x, y - s * 0.9, CONTORNO, 2); g.linea(x + s * 0.5, y - s * 0.06, x, y - s * 0.9, CONTORNO, 2);
  }},
  sombraLadron: {tipo: 'prop', ayuda: 'SILUETA NEGRA DE LADRON con antifaz y saco al hombro, agachado y sigiloso (robo, intruso, misterio) (x,y pies, s alto)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 700), s = n_(p.s, 520), b = Math.sin(t * 3) * 3, N = [6, 6, 12];
    g.luz(x, y - s * 0.5, s * 0.8, [120, 140, 255], 0.1);
    g.disco(x, y + 4, s * 0.26, s * 0.03, [0, 0, 0], 0.5);
    poli(g, [[x - s * 0.1, y - s * 0.46], [x - s * 0.14, y], [x - s * 0.04, y], [x, y - s * 0.3], [x + s * 0.06, y], [x + s * 0.16, y], [x + s * 0.12, y - s * 0.46]], N); // piernas
    poli(g, [[x - s * 0.18, y - s * 0.46 + b], [x - s * 0.2, y - s * 0.8 + b], [x + s * 0.12, y - s * 0.82 + b], [x + s * 0.18, y - s * 0.46 + b]], N); // torso inclinado
    g.disco(x - s * 0.04, y - s * 0.9 + b, s * 0.085, s * 0.095, N); poli(g, [[x - s * 0.13, y - s * 0.94 + b], [x + s * 0.05, y - s * 0.98 + b], [x + s * 0.04, y - s * 0.93 + b]], [20, 20, 40]); // cabeza y gorra
    g.rect(x - s * 0.1, y - s * 0.915 + b, s * 0.12, s * 0.025, [230, 230, 240]); // antifaz (ojos)
    g.disco(x + s * 0.26, y - s * 0.62 + b, s * 0.17, s * 0.2, [60, 44, 22]); g.disco(x + s * 0.26, y - s * 0.62 + b, s * 0.15, s * 0.18, g.tono(SACO, 0.45, x, y)); // saco al hombro
    g.linea(x + s * 0.1, y - s * 0.78 + b, x + s * 0.22, y - s * 0.74 + b, N, s * 0.05);
  }},
  linterna: {tipo: 'prop', ayuda: 'LINTERNA con haz de luz que ilumina la oscuridad (busqueda de noche, sigilo) (x,y origen, s largo del haz, ang direccion en radianes)', f: (g, t, p) => {
    const x = n_(p.x, 90), y = n_(p.y, 640), L = n_(p.s, 640), ang = n_(p.ang, -0.7) + Math.sin(t * 1.5) * 0.04, apertura = 0.3;
    const x0 = Math.max(0, Math.floor(Math.min(x, x + Math.cos(ang) * L) - L * 0.4)), x1 = Math.min(W, Math.ceil(Math.max(x, x + Math.cos(ang) * L) + L * 0.4));
    const y0 = Math.max(0, Math.floor(Math.min(y, y + Math.sin(ang) * L) - L * 0.4)), y1 = Math.min(H, Math.ceil(Math.max(y, y + Math.sin(ang) * L) + L * 0.4));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const dx = xx - x, dy = yy - y, d = Math.hypot(dx, dy); if (d < 6 || d > L) continue;
      let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da)); const q = 1 - Math.abs(da) / apertura; if (q <= 0) continue;
      g.set(xx, yy, [255, 246, 196], Math.min(0.5, (1 - d / L) ** 1.3 * 0.55 * Math.min(1, q * 2.2)));
    }
    g.luz(x + Math.cos(ang) * 40, y + Math.sin(ang) * 40, 70, [255, 250, 220], 0.5);
    g.rect(x - 24, y - 9, 48, 18, CONTORNO); g.rect(x - 22, y - 7, 44, 14, ACERO[2]); g.rect(x - 22, y - 7, 44, 4, ACERO[4]); g.rect(x + 8, y - 11, 18, 22, ACERO[1]); g.disco(x + 26, y, 9, 11, [255, 250, 220]);
  }},
  // ---------------- escenarios nuevos
  cueva: {tipo: 'fondo', ayuda: 'CUEVA oscura de roca con estalactitas y luz calida al fondo (exploracion, tesoro, misterio)', f: (g, t) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - W / 2) / (W / 2), v = (y - 380) / 380, q = Math.hypot(u * 1.1, v * 0.9); g.set(x, y, g.tono(PIEDRA, cl(0.55 - q * 0.55 + (rt(x / 10, y / 10) - 0.5) * 0.4 + (rt(x / 3, y / 3) - 0.5) * 0.12), x, y)); }
    g.luz(W / 2, 430, 300, [255, 170, 80], 0.32 + Math.sin(t * 5) * 0.04);
    for (let i = 0; i < 11; i++) { const x = 20 + i * 50 + hs(i, 1) * 24, L = 80 + hs(i, 2) * 190; poli(g, [[x - 20, 0], [x + 20, 0], [x + hs(i, 3) * 8 - 4, L]], (px, py) => g.tono(PIEDRA, cl(0.62 - py / L * 0.3 - (px - x) / 40 * 0.2), px, py)); }
    g.rect(0, 640, W, 320, [12, 12, 18]); for (let x = 0; x < W; x += 4) g.rect(x, 640 + Math.sin(x * 0.04) * 8, 4, 320, g.tono(PIEDRA, 0.4 + rt(x / 20, 3) * 0.3, x, 650));
  }},
  bosque: {tipo: 'fondo', ayuda: 'BOSQUE de noche con luna, arboles oscuros y niebla (leyenda, desaparicion, naturaleza)', f: (g, t) => {
    g.degradado(0, H, Rm('#04081a', '#0a1430', '#142446', '#1e3458'));
    g.disco(400, 150, 54, 54, [236, 240, 214]); g.disco(400, 150, 70, 70, [200, 215, 220], 0.12); g.luz(400, 150, 260, [180, 200, 255], 0.22);
    for (let capa = 0; capa < 3; capa++) for (let i = 0; i < 7; i++) { const x = (i * 95 + capa * 47 + hs(i, capa) * 30) % (W + 60) - 20, base = 640 + capa * 70, alto = 360 - capa * 40 + hs(i, 4 + capa) * 90, c = capa === 0 ? [0.25, 0.5] : capa === 1 ? [0.4, 0.62] : [0.55, 0.78];
      g.rect(x - 9, base - alto * 0.4, 18, alto * 0.4 + 40, g.tono(Rm('#080604', '#1a1008', '#2a1a0e'), 0.4 + capa * 0.1, x, base));
      for (let k = 0; k < 4; k++) poli(g, [[x - 70 + k * 6, base - alto * (0.2 + k * 0.18)], [x + 70 - k * 6, base - alto * (0.2 + k * 0.18)], [x, base - alto * (0.55 + k * 0.18)]], (px, py) => g.tono(VERDE, cl(c[0] + (py - base) / -alto * 0.3 + (rt(px / 8, py / 8) - 0.5) * 0.3), px, py)); }
    for (let i = 0; i < 5; i++) g.disco((t * 14 + i * 130) % (W + 200) - 100, 700 + i * 30, 160, 16, [180, 200, 230], 0.08);
  }},
  desierto: {tipo: 'fondo', ayuda: 'DESIERTO de dunas al atardecer con sol grande (expedicion, ruinas, sed)', f: (g, t) => {
    g.degradado(0, 520, Rm('#2a1a4a', '#7a3a6a', '#e0704a', '#ffc06a', '#ffe8a0'));
    g.disco(270, 470, 90, 90, [255, 236, 170]); g.disco(270, 470, 130, 130, [255, 190, 100], 0.2); g.luz(270, 470, 330, [255, 160, 80], 0.25);
    for (let capa = 0; capa < 4; capa++) for (let x = 0; x < W; x++) { const y = 520 + capa * 70 + Math.sin(x * 0.012 + capa * 2.1) * (28 + capa * 8) + Math.sin(x * 0.04 + capa) * 6; g.rect(x, y, 1, H - y, g.tono(Rm('#4a2418', '#8a4a28', '#c8783a', '#e8a258', '#f6c27a'), cl(0.2 + capa * 0.16 + Math.sin(x * 0.012 + capa * 2.1 + 0.8) * 0.18 + (rt(x / 3, y / 3) - 0.5) * 0.15), x, y)); }
    for (let i = 0; i < 4; i++) { const x = 60 + i * 130, y = 760 + (i % 2) * 40; g.rect(x - 5, y - 70, 10, 74, [24, 62, 34]); g.rect(x - 20, y - 52, 8, 30, [24, 62, 34]); g.rect(x - 20, y - 22, 20, 8, [24, 62, 34]); g.rect(x + 12, y - 62, 8, 34, [24, 62, 34]); g.rect(x, y - 30, 20, 8, [24, 62, 34]); }
  }},
  mar: {tipo: 'fondo', ayuda: 'MAR ABIERTO de noche con luna y olas animadas (travesia, naufragio, misterio del mar)', f: (g, t) => {
    g.degradado(0, 520, Rm('#02040e', '#060c24', '#0e1c44', '#1c3468'));
    for (let i = 0; i < 40; i++) g.set(hs(i, 1) * W, hs(i, 2) * 430, [230, 236, 255], 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)));
    g.disco(150, 200, 48, 48, [240, 244, 224]); g.luz(150, 200, 240, [180, 200, 255], 0.2);
    for (let y = 520; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - 520) / 440, ola = Math.sin(x * 0.05 + y * 0.12 - t * 2 + Math.sin(y * 0.05) * 2); g.set(x, y, g.tono(Rm('#041028', '#082044', '#10386a', '#1c5a96'), cl(0.2 + (1 - v) * 0.45 + ola * 0.12 + (rt(x / 20, y / 6) - 0.5) * 0.15), x, y)); }
    for (let y = 530; y < 760; y += 8) { const w = 22 + (y - 530) * 0.25, off = Math.sin(t * 2 + y * 0.3) * 10; g.rect(150 - w / 2 + off, y, w, 3, [220, 232, 255], 0.35 - (y - 530) / 700); }
  }},
  callejon: {tipo: 'fondo', ayuda: 'CALLEJON oscuro de ladrillo con farola y suelo mojado (persecucion, crimen, noche)', f: (g, t) => {
    g.degradado(0, H, Rm('#04040a', '#0a0a14', '#14121c'));
    for (const lado of [0, 1]) for (let y = 0; y < 760; y++) { const prof = 150 + y * 0.18; for (let x = 0; x < prof; x++) { const xx = lado ? W - 1 - x : x, ly = Math.floor(y / 18), lx = Math.floor((x + (ly % 2) * 22) / 44); g.set(xx, y, ((y % 18) < 2 || ((x + (ly % 2) * 22) % 44) < 2) ? ladrillo[0] : g.tono(ladrillo, cl(0.45 - x / prof * 0.4 + hs(lx, ly) * 0.25 + (rt(xx / 6, y / 6) - 0.5) * 0.2), xx, y)); } }
    g.luz(270, 220, 280, [255, 200, 110], 0.28 + Math.sin(t * 7) * 0.03); g.rect(262, 150, 16, 220, [30, 30, 36]); g.disco(270, 150, 26, 18, [255, 226, 150]); g.disco(270, 150, 14, 9, [255, 248, 210]);
    for (let y = 760; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, g.tono(Rm('#06060c', '#10101c', '#1c1c2c', '#2c2c44'), cl(0.3 + (y - 760) / 200 * 0.15 + (rt(x / 14, y / 5) - 0.5) * 0.3), x, y));
    g.disco(270, 840, 120, 30, [255, 210, 120], 0.12); g.rect(40, 700, 56, 70, [40, 52, 44]); g.rect(36, 692, 64, 12, [60, 76, 64]);
  }},
  // ---------------- efectos (se dibujan encima de toda la toma)
  fuego: {tipo: 'efecto', ayuda: 'LLAMAS que suben por abajo de la pantalla (incendio, destruccion, peligro)', f: (g, t) => {
    for (let x = 0; x < W; x += 6) { const h = 90 + hs(x, 3) * 110 + Math.sin(t * 8 + x * 0.1) * 26; for (let k = 0; k < 4; k++) g.disco(x + 3, 740 - h * (0.1 + k * 0.18), 18 - k * 3, h * 0.28, [[255, 70, 20], [255, 140, 30], [255, 205, 70], [255, 242, 180]][k], 0.8); }
    g.luz(270, 700, 420, [255, 120, 40], 0.22);
  }},
  explosion: {tipo: 'efecto', ayuda: 'EXPLOSION con destello y humo que se expande (accidente, estallido, sorpresa)', f: (g, t) => {
    const v = (t * 0.7) % 1, r = 30 + v * 170, EX = 390, EY = 230;
    g.luz(EX, EY, r * 1.6, [255, 180, 60], 0.5 * (1 - v)); for (let k = 0; k < 14; k++) { const a = k * 0.45, L = r * (0.7 + hs(k, 2) * 0.5); poli(g, [[EX + Math.cos(a - 0.12) * r * 0.3, EY + Math.sin(a - 0.12) * r * 0.3], [EX + Math.cos(a) * L, EY + Math.sin(a) * L], [EX + Math.cos(a + 0.12) * r * 0.3, EY + Math.sin(a + 0.12) * r * 0.3]], [[255, 90, 30], [255, 170, 40], [255, 230, 120]][k % 3]); }
    g.disco(EX, EY, r * 0.5, r * 0.5, [255, 240, 190], 0.9 * (1 - v)); for (let i = 0; i < 8; i++) g.disco(EX + Math.cos(i) * r * 0.7, EY + Math.sin(i) * r * 0.7 - v * 40, 30 + v * 30, 30 + v * 30, [60, 56, 60], 0.35 * v);
  }},
  relampago: {tipo: 'efecto', ayuda: 'RELAMPAGO que ilumina la escena de golpe (tormenta, tension, golpe de suerte)', f: (g, t) => {
    const ciclo = (t % 2.2); if (ciclo > 0.5) return; const a = 1 - ciclo / 0.5;
    g.rect(0, 0, W, H, [220, 230, 255], 0.28 * a); let x = 200 + (Math.floor(t / 2.2) % 3) * 70, y = 0;
    for (let i = 0; i < 9; i++) { const nx = x + (hs(i, Math.floor(t / 2.2)) - 0.5) * 90, ny = y + 90; g.linea(x, y, nx, ny, [255, 255, 255], 6 * a + 2); g.linea(x, y, nx, ny, [180, 200, 255], 14 * a, 0.3); x = nx; y = ny; }
  }},
  // ---------------- mas objetos
  balanza: {tipo: 'prop', ayuda: 'BALANZA DE LA JUSTICIA dorada (juicio, ley, condena) (x,y centro, s ancho)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 420), s = n_(p.s, 320), b = Math.sin(t * 1.4) * 0.05;
    g.luz(x, y, s * 0.8, [255, 220, 120], 0.18); g.rect(x - 7, y - s * 0.4, 14, s * 0.78, CONTORNO); g.rect(x - 5, y - s * 0.4, 10, s * 0.78, g.tono(ORO, 0.6, x, y)); caja(g, x - s * 0.18, y + s * 0.36, s * 0.36, s * 0.08, ORO, 0.55);
    const ay = y - s * 0.38, dx = s * 0.4, dy = Math.sin(b) * dx; g.linea(x - dx, ay + dy, x + dx, ay - dy, CONTORNO, 9); g.linea(x - dx, ay + dy, x + dx, ay - dy, ORO[3], 5); g.disco(x, ay, 12, 12, ORO[4]);
    for (const k of [-1, 1]) { const px = x + k * dx, py = ay - k * dy; g.linea(px, py, px - s * 0.14, py + s * 0.3, CONTORNO, 3); g.linea(px, py, px + s * 0.14, py + s * 0.3, CONTORNO, 3); poli(g, [[px - s * 0.17, py + s * 0.3], [px + s * 0.17, py + s * 0.3], [px + s * 0.12, py + s * 0.37], [px - s * 0.12, py + s * 0.37]], (qx, qy) => g.tono(ORO, 0.7 - (qx - px) / s * 0.8, qx, qy)); }
  }},
  mazo: {tipo: 'prop', ayuda: 'MAZO DE JUEZ sobre su base de madera (sentencia, tribunal) (x,y centro, s tamano)', f: (g, t, p) => {
    const x = n_(p.x, 270), y = n_(p.y, 560), s = n_(p.s, 260), g2 = Math.max(0, Math.sin(t * 6) * 10);
    g.disco(x, y + s * 0.2, s * 0.4, s * 0.07, [0, 0, 0], 0.4); caja(g, x - s * 0.3, y + s * 0.08, s * 0.6, s * 0.14, MADERA, 0.6);
    const ax = x - s * 0.04, ay = y - s * 0.12 - g2; g.linea(ax, ay + s * 0.2, ax + s * 0.3, ay - s * 0.15, CONTORNO, 14); g.linea(ax, ay + s * 0.2, ax + s * 0.3, ay - s * 0.15, g.tono(MADERA, 0.6, ax, ay), 9);
    poli(g, [[ax + s * 0.2, ay - s * 0.3], [ax + s * 0.44, ay - s * 0.18], [ax + s * 0.36, ay], [ax + s * 0.12, ay - s * 0.12]], (qx, qy) => g.tono(MADERA, cl(0.7 - (qy - ay) / s * 0.9 + (rt(qx / 5, qy / 5) - 0.5) * 0.2), qx, qy));
  }},
};
