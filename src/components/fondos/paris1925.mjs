// Piezas de época (Paris, 1925) para el pintor automatico. Pixel art dibujado por codigo en el mismo lienzo 540x960 que lote14.
// Cada pieza es (g, t, ...) y no depende de lote14: el interprete (escenas14.mjs) las junta con el catalogo de Urban Files.
import {W, H, hs, cl, mix, R, ruido} from './olmecas.mjs';
import {poli} from './lote11a.mjs';

const HIERRO = R('#120e0c', '#2a2018', '#4a3828', '#7a5e44', '#b08a64');
const PIEDRA = R('#2a2622', '#4a443c', '#6e665a', '#948a78', '#bcb09a');
const MADERA = R('#1a0e06', '#3a2010', '#5a3418', '#7a4a24', '#a06a38');
const ORO = R('#3a2408', '#7a5214', '#c08a24', '#f0c048', '#fff0a0');
const CIELO_DUSK = R('#0a0e26', '#1a2250', '#3a3a78', '#7a5a86', '#d28a78', '#f2b27a');

// ---- Torre Eiffel: y = suelo, s = altura en px. Entramado de hierro con cruces, plataformas y baliza.
export const torreEiffel = (g, t, x, y, s = 700) => {
  const mitad = (f) => s * (0.02 + 0.27 * (1 - f) ** 2.1);
  for (let py = 0; py < s; py++) {
    const f = py / s, hw = mitad(f), yy = Math.round(y - py);
    if (f > 0.97) { g.rect(x - 1, yy, 2, 1, HIERRO[3]); continue; }
    const arco = f < 0.14 ? Math.sqrt(Math.max(0, 1 - (f / 0.14) ** 2)) * 0.62 : 0; // la gran abertura de la base
    for (const k of [-1, 1]) {
      const exterior = x + k * hw, ancho = Math.max(3, hw * (0.26 + 0.14 * (1 - f)));
      for (let q = 0; q < ancho; q++) g.set(exterior - k * q, yy, g.tono(HIERRO, 0.62 + (k < 0 ? 0.22 : 0) - q / ancho * 0.3 + (ruido(q, py * 0.5) - 0.5) * 0.2, exterior - k * q, yy));
      if (f > 0.14 && f < 0.97) { // rieles interiores
        const xi = x + k * hw * 0.45;
        g.set(xi, yy, HIERRO[4]); g.set(xi + k, yy, HIERRO[2]);
      }
    }
    if (arco === 0 && f >= 0.14) { // relleno de entramado: cruces en X entre niveles
      const tramo = Math.max(10, s * 0.032 * (1 - f * 0.5)), v = (py % tramo) / tramo;
      const a = x - hw * 0.9 + (x + hw * 0.9 - (x - hw * 0.9)) * v, b = x + hw * 0.9 - (hw * 1.8) * v;
      g.set(a, yy, HIERRO[3]); g.set(b, yy, HIERRO[3]); g.set(a + 1, yy, HIERRO[2]); g.set(b + 1, yy, HIERRO[2]);
      if (py % Math.round(tramo) === 0) g.rect(x - hw * 0.95, yy, hw * 1.9, 2, HIERRO[3]);
    } else if (arco > 0) { // el arco: viga curva entre las patas
      const ya = f / 0.14, borde = hw * (0.95 - Math.sqrt(Math.max(0, 1 - ya * ya)) * 0.62);
      if (Math.abs(ya - 0.995) < 0.01) g.rect(x - borde, yy, borde * 2, 1, HIERRO[2]);
    }
  }
  for (const [f, ancho, alto] of [[0.14, 1.12, 10], [0.35, 0.86, 8], [0.72, 0.62, 6]]) { // plataformas
    const hw = mitad(f) * ancho, yy = y - s * f;
    g.rect(x - hw - 6, yy - alto, hw * 2 + 12, alto, HIERRO[1]);
    g.rect(x - hw - 6, yy - alto, hw * 2 + 12, 2, [214, 170, 120]);
    for (let q = -hw; q < hw; q += 6) g.rect(x + q, yy - alto + 3, 2, alto - 4, HIERRO[3]);
    for (let q = -hw; q < hw; q += 14) g.luz(x + q, yy - alto * 0.5, 9, [255, 214, 120], 0.35); // luces de la plataforma
  }
  const on = Math.sin(t * 3) > 0.2; // baliza de la punta
  g.rect(x - 1, y - s - 26, 2, 26, HIERRO[3]);
  g.luz(x, y - s - 28, on ? 54 : 30, [255, 80, 70], on ? 0.8 : 0.4);
};

// ---- calle de Paris de noche (edificios de mansarda, farolas de gas, adoquines). Con torre lejana opcional.
export const parisNoche = (g, t, {torre = true} = {}) => {
  g.degradado(0, 560, CIELO_DUSK);
  for (let i = 0; i < 40; i++) g.set(hs(i, 1) * W, hs(i, 2) * 220, [255, 250, 220], 0.5 + Math.sin(t * 2 + i) * 0.3);
  if (torre) torreEiffel(g, t, 400, 560, 470);
  g.rect(0, 560, W, 400, [26, 24, 28]);
  // fachadas haussmannianas: bloque de piedra, ventanas con balcon y tejado de mansarda de pizarra
  const edificios = [[-10, 150, 330], [140, 130, 390], [270, 120, 310], [390, 170, 360]];
  edificios.forEach(([bx, bw, bh], i) => {
    const top = 560 - bh;
    for (let yy = top; yy < 560; yy++) for (let xx = bx; xx < bx + bw; xx++) g.set(xx, yy, g.tono(PIEDRA, 0.18 + (xx - bx) / bw * 0.22 - (yy - top) / bh * 0.1, xx, yy));
    poli(g, [[bx - 6, top], [bx + 18, top - 46], [bx + bw - 18, top - 46], [bx + bw + 6, top]], (px, py) => g.tono(R('#080a10', '#141a26', '#222c3e', '#34425a'), 0.3 + (py - top + 46) / 46 * 0.5, px, py));
    for (let wy = top + 24; wy < 520; wy += 56) for (let wx = bx + 16; wx < bx + bw - 24; wx += 36) {
      const enc = hs(i * 100 + wy + wx, 7) > 0.45;
      g.rect(wx, wy, 18, 34, enc ? [255, 206, 110] : [18, 22, 36]);
      if (enc) g.luz(wx + 9, wy + 17, 34, [255, 190, 90], 0.25);
      g.rect(wx - 3, wy + 34, 24, 4, PIEDRA[4]); g.rect(wx - 2, wy, 1, 34, PIEDRA[1]);
    }
  });
  // adoquines con perspectiva
  for (let y = 560; y < H; y += 4) { const f = (y - 560) / 400; for (let x = 0; x < W; x += 5 + f * 14) { const c = hs(x * 3 + y, 9); g.rect(x, y, 3 + f * 12, 2 + f * 2, c > 0.5 ? [52, 50, 56] : [40, 38, 44]); } }
  // farolas de gas con halo que parpadea
  for (const lx of [60, 300, 500]) {
    g.rect(lx - 3, 400, 6, 200, [10, 10, 14]); g.rect(lx - 12, 398, 24, 8, [10, 10, 14]);
    g.rect(lx - 9, 360, 18, 38, [255, 222, 150]); g.rect(lx - 12, 354, 24, 6, [10, 10, 14]);
    g.luz(lx, 380, 150 + Math.sin(t * 6 + lx) * 8, [255, 200, 110], 0.6);
  }
};

// ---- salon de hotel de lujo: paneles, columnas, cortinas, candelabro, alfombra roja
export const hotelLujo = (g, t) => {
  g.degradado(0, H, R('#1c0e08', '#3a1e10', '#5a3018', '#3a1e10'));
  for (let y = 0; y < 640; y += 2) for (let x = 0; x < W; x += 2) if (ruido(x / 14, y / 6) > 0.7) g.rect(x, y, 2, 2, [90, 56, 30], 0.3);
  for (let x = 30; x < W; x += 170) { // paneles dorados de la pared
    g.rect(x, 130, 120, 420, ORO[1]); g.rect(x + 6, 136, 108, 408, [74, 30, 28]); g.rect(x + 6, 136, 108, 3, ORO[3]);
  }
  for (const cx of [70, 470]) { // columnas
    for (let y = 100; y < 660; y++) for (let x = cx - 26; x < cx + 26; x++) g.set(x, y, g.tono(PIEDRA, 0.55 + (x - cx) / 52 * 0.9 * -1 + (y % 3 === 0 ? 0.04 : 0), x, y));
    g.rect(cx - 34, 92, 68, 18, ORO[3]); g.rect(cx - 34, 650, 68, 20, ORO[2]);
  }
  for (const k of [-1, 1]) { // cortinas
    const x0 = k < 0 ? 98 : 372;
    for (let y = 70; y < 600; y++) for (let x = x0; x < x0 + 70; x++) g.set(x, y, g.tono(R('#2a0408', '#5a0a14', '#8a1420', '#b02430'), 0.5 + Math.sin((x - x0) * 0.5 + (k < 0 ? 0 : 2)) * 0.4, x, y));
  }
  g.rect(60, 54, W - 120, 14, ORO[3]);
  // candelabro
  const cx = 270, cy = 120, vib = Math.sin(t * 2) * 1.5;
  g.rect(cx - 1, 0, 2, cy - 30, ORO[2]);
  for (let k = -3; k <= 3; k++) { const px = cx + k * 26 + vib, py = cy + Math.abs(k) * 7; g.linea(cx, cy - 30, px, py, ORO[3], 1); g.rect(px - 3, py, 6, 20, [250, 244, 226]); g.luz(px, py - 4, 36, [255, 214, 130], 0.65 + Math.sin(t * 9 + k) * 0.08); }
  g.luz(cx, cy + 20, 260, [255, 210, 120], 0.35);
  // alfombra
  poli(g, [[130, H], [410, H], [350, 700], [190, 700]], (px, py) => g.tono(R('#2a0408', '#5a0a14', '#8a1420', '#b02430'), 0.4 + (py - 700) / 260 * 0.4, px, py));
  g.rect(190, 700, 160, 3, ORO[3]);
};

// ---- mesa de reunion (vista frontal): mantel, papeles, copas, cenicero con humo. y = borde superior de la mesa
export const mesaReunion = (g, t, y = 640, ancho = 520) => {
  const x0 = (W - ancho) / 2;
  for (let yy = y; yy < y + 150; yy++) for (let xx = x0; xx < x0 + ancho; xx++) g.set(xx, yy, g.tono(MADERA, 0.65 - (yy - y) / 150 * 0.5 + (ruido(xx / 40, yy / 3) - 0.5) * 0.2, xx, yy));
  g.rect(x0, y, ancho, 5, MADERA[4]); g.rect(x0, y + 5, ancho, 2, MADERA[0]);
  for (const [px, ang] of [[-150, -0.1], [-60, 0.07], [120, -0.05]]) { // hojas sueltas
    const cx = W / 2 + px, cy = y - 3;
    poli(g, [[cx - 34, cy], [cx + 34 + ang * 40, cy], [cx + 28, cy - 14], [cx - 28 + ang * 40, cy - 14]], [238, 232, 214]);
    for (let l = 0; l < 3; l++) g.rect(cx - 22, cy - 11 + l * 3, 36, 1, [120, 112, 100]);
  }
  for (const cx of [W / 2 - 20, W / 2 + 175]) { // copas
    g.rect(cx - 1, y - 24, 2, 22, [220, 230, 240]); g.rect(cx - 7, y - 3, 14, 3, [220, 230, 240]);
    poli(g, [[cx - 9, y - 46], [cx + 9, y - 46], [cx + 3, y - 24], [cx - 3, y - 24]], [200, 220, 240]); g.rect(cx - 6, y - 38, 12, 6, [150, 40, 54]);
  }
  const hx = W / 2 + 85; // cenicero y humo
  g.disco(hx, y - 3, 17, 5, [60, 60, 64]); g.disco(hx, y - 4, 13, 3, [26, 26, 30]);
  for (let k = 0; k < 18; k++) { const q = (t * 0.5 + k / 18) % 1; g.disco(hx + Math.sin(q * 8 + k) * 8 + q * 14, y - 8 - q * 110, 3 + q * 9, 3 + q * 9, [200, 200, 205], (1 - q) * 0.22); }
};

// ---- maletin de dinero (cerrado o abierto con fajos)
export const maletin = (g, t, x, y, s = 120, abierto = true) => {
  const A = R('#0e0804', '#2a1a0c', '#46301a', '#6a4a28', '#92683a');
  poli(g, [[x - s / 2, y], [x + s / 2, y], [x + s / 2 - 4, y + s * 0.5], [x - s / 2 + 4, y + s * 0.5]], (px, py) => g.tono(A, 0.7 - (py - y) / (s * 0.5) * 0.5, px, py));
  g.rect(x - s / 2, y, s, 3, A[4]);
  if (abierto) {
    poli(g, [[x - s / 2, y], [x - s / 2 + 6, y - s * 0.46], [x + s / 2 - 6, y - s * 0.46], [x + s / 2, y]], (px, py) => g.tono(A, 0.35 + (y - py) / (s * 0.5) * 0.3, px, py));
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const bx = x - s * 0.42 + k * s * 0.21, by = y - 14 - j * 3; g.rect(bx, by, s * 0.19, 14, [70, 120, 74]); g.rect(bx, by, s * 0.19, 2, [150, 196, 140]); g.rect(bx + s * 0.07, by, 4, 14, [230, 220, 190]); }
    g.luz(x, y - 12, s * 0.7, [190, 255, 190], 0.2);
  } else { g.rect(x - 10, y - 8, 20, 8, A[4]); g.rect(x - 4, y - 14, 8, 8, A[3]); }
  g.rect(x - 7, y + s * 0.2, 14, 8, ORO[3]); g.rect(x - 3, y + s * 0.2 + 2, 6, 4, ORO[1]);
};

// ---- tren de noche (vapor), pasando de derecha a izquierda; y = linea de los rieles
export const trenNoche = (g, t, y = 700, s = 1) => {
  g.rect(0, y, W, 30, [22, 20, 24]); g.rect(0, y, W, 3, [120, 120, 130]);
  for (let x = -((t * 260) % 40); x < W; x += 40) g.rect(x, y + 8, 22, 6, MADERA[1]);
  const x0 = W - ((t * 140) % (W + 760)) + 180; // locomotora llega por la derecha
  const L = (px) => x0 + px * s;
  // locomotora
  for (let yy = y - 120 * s; yy < y; yy++) for (let xx = L(-220); xx < L(0); xx++) g.set(xx, yy, g.tono(R('#050608', '#0e1014', '#1c2026', '#2e343c'), 0.7 - (yy - (y - 120 * s)) / (120 * s) * 0.7, xx, yy));
  g.rect(L(-60), y - 170 * s, 36 * s, 56 * s, [10, 12, 14]); g.rect(L(-210), y - 150 * s, 40 * s, 40 * s, [10, 12, 14]); // chimenea y cabina
  g.rect(L(-200), y - 138 * s, 20 * s, 16 * s, [255, 206, 110]); g.luz(L(-190), y - 130 * s, 50, [255, 200, 100], 0.4);
  g.disco(L(-4), y - 70 * s, 12 * s, 12 * s, [255, 244, 200]); g.luz(L(10), y - 70 * s, 200 * s, [255, 240, 190], 0.45); // faro
  for (const px of [-175, -120, -65]) { g.disco(L(px), y - 26 * s, 26 * s, 26 * s, [16, 16, 18]); g.disco(L(px), y - 26 * s, 12 * s, 12 * s, [90, 90, 100]); g.linea(L(px), y - 26 * s, L(px + 14 * Math.cos(t * 6)), y - 26 * s + 14 * Math.sin(t * 6), [150, 150, 160], 2); }
  for (let k = 0; k < 14; k++) { const q = (t * 0.7 + k / 14) % 1; g.disco(L(-50) + q * 160 * s, y - 180 * s - q * 130, 8 + q * 30, 8 + q * 22, [220, 220, 228], (1 - q) * 0.45); } // vapor
  // vagones con ventanas iluminadas
  for (let v = 0; v < 3; v++) {
    const vx = L(-230 - v * 330);
    for (let yy = y - 100 * s; yy < y - 10 * s; yy++) for (let xx = vx - 310 * s; xx < vx - 10 * s; xx++) g.set(xx, yy, g.tono(R('#0a0c10', '#1a2030', '#2a3248', '#3e4a66'), 0.75 - (yy - (y - 100 * s)) / (90 * s) * 0.6, xx, yy));
    for (let w = 0; w < 6; w++) { g.rect(vx - 290 * s + w * 46 * s, y - 80 * s, 30 * s, 30 * s, [255, 210, 120]); g.luz(vx - 275 * s + w * 46 * s, y - 65 * s, 40, [255, 200, 100], 0.25); }
  }
};

// ---- periodico de epoca (titular grande, columnas, foto). titular: 0..3 cambia el diseno del titular
export const periodico = (g, t, x, y, w = 340, h = 440, giro = -0.04) => {
  const dx = (yy) => (yy - y) * giro;
  g.rect(x + 10, y + 12, w, h, [0, 0, 0], 0.4);
  for (let yy = 0; yy < h; yy++) g.rect(x + dx(y + yy), y + yy, w, 1, [232 - yy * 0.03, 224 - yy * 0.03, 198 - yy * 0.04]);
  g.rect(x + 12 + dx(y + 20), y + 14, w - 24, 8, [20, 18, 16]); // cabecera
  g.rect(x + 12 + dx(y + 30), y + 30, w - 24, 2, [20, 18, 16]);
  for (let k = 0; k < 3; k++) g.rect(x + 12 + k * 18 + dx(y + 44), y + 40, 14 + (k === 1 ? 70 : 20 + k * 22), 30, [20, 18, 16]); // titular en bloques
  g.rect(x + 12 + dx(y + 100), y + 84, w * 0.45, h * 0.28, [96, 90, 80]); // foto granulada
  for (let k = 0; k < 120; k++) g.set(x + 12 + hs(k, 3) * w * 0.45 + dx(y + 100), y + 84 + hs(k, 4) * h * 0.28, [150, 144, 130]);
  for (let c = 0; c < 2; c++) for (let l = 0; l < 22; l++) { const yy = y + 84 + l * 7 + (c === 0 ? 0 : 0); if (c === 0 && l > 17) continue; g.rect(x + (c === 0 ? 12 + w * 0.5 : 12) + dx(yy), yy + (c === 0 ? 0 : h * 0.3 + 6), w * 0.38 - (hs(l, c + 5) * 20), 2, [60, 56, 50]); }
};

// ---- adornos de hombre de 1925: sombrero de fieltro y bigote. Se dibujan encima del busto con su misma geometria.
export const sombreroEpoca = (g, cx, cy, s, {ancho = 1, alto = 1, color = R('#0a0a0c', '#1a1a1e', '#2c2c32', '#44444c', '#62626c')} = {}) => {
  const rx = s * 0.5 * ancho, ry = s * 0.64 * alto, yb = cy - ry * 0.46, hc = s * 0.46, wc = rx * 0.86;
  for (let y = Math.floor(yb - hc); y < yb; y++) for (let x = Math.floor(cx - wc); x <= cx + wc; x++) { // copa alta, ligeramente afilada, con hendidura central
    const v = (yb - y) / hc, u = (x - cx) / (wc * (1 - v * 0.1));
    if (Math.abs(u) > 1) continue;
    if (v > 0.9 && Math.abs(u) > 0.85) continue; // esquinas redondeadas
    const pellizco = v > 0.7 && Math.abs(u) < 0.16 ? 0.28 : 0; // hendidura de arriba
    g.set(x, y, g.tono(color, cl(0.66 - u * 0.4 - pellizco + (1 - v) * 0.08), x, y));
  }
  g.rect(cx - wc, yb - s * 0.1, wc * 2, s * 0.1, [8, 8, 10]); // cinta
  g.rect(cx - wc, yb - s * 0.1, wc * 2, 2, [96, 96, 106]);
  for (let y = Math.floor(yb - 3); y < yb + s * 0.06; y++) for (let x = Math.floor(cx - rx * 1.45); x <= cx + rx * 1.45; x++) { // ala con la punta delantera caida
    const u = (x - cx) / (rx * 1.45), v = (y - yb - s * 0.015) / (s * 0.055);
    if (u * u + v * v > 1) continue;
    g.set(x, y, g.tono(color, cl(0.55 - u * 0.25 - v * 0.25), x, y));
  }
  g.rect(cx - rx * 1.02, yb + s * 0.04, rx * 2.04, 2, [0, 0, 0], 0.55);
};
export const bigoteEpoca = (g, cx, cy, s, {alto = 1, color = [30, 20, 12]} = {}) => {
  const ry = s * 0.64 * alto, y = cy + ry * 0.22;
  for (const k of [-1, 1]) for (let i = 0; i < s * 0.2; i++) { const u = i / (s * 0.2); g.rect(cx + k * (1 + i), y + u * u * s * 0.045 - (1 - u) * 1, 1, Math.max(1, 5 - u * 4), color); }
};

// ---- guardia de espacio: lluvia suave opcional para dar atmosfera
export const lluviaFina = (g, t, n = 90) => { for (let k = 0; k < n; k++) { const x = (hs(k, 41) * W + t * 30) % W, y = (hs(k, 42) * H + t * 560) % H; g.linea(x, y, x - 3, y + 12, [190, 200, 230], 1, 0.35); } };

export const PIEZAS_PARIS = {
  parisNoche: {tipo: 'fondo', ayuda: 'calle de Paris de noche con edificios de mansarda, farolas y la torre Eiffel lejana'},
  hotelLujo: {tipo: 'fondo', ayuda: 'salon de hotel de lujo de 1925: candelabro, columnas, cortinas rojas, alfombra'},
  torreEiffel: {tipo: 'prop', ayuda: 'torre Eiffel de hierro (x centro, y suelo, s altura en px)'},
  mesaReunion: {tipo: 'prop', ayuda: 'mesa de reunion con papeles, copas y humo (y = borde superior de la mesa)'},
  maletin: {tipo: 'prop', ayuda: 'maletin de cuero con fajos de billetes (abierto true/false)'},
  trenNoche: {tipo: 'prop', ayuda: 'tren de vapor nocturno pasando (y = linea de rieles)'},
  periodico: {tipo: 'prop', ayuda: 'periodico de epoca con titular y foto'},
  lluviaFina: {tipo: 'efecto', ayuda: 'lluvia fina de atmosfera'},
};
