// Fondos y objetos GENERICOS para los temas que llegan de los Shorts virales (11 dic 2026): cuerpo humano, comida, espacio,
// fondo del mar, carreteras y objetos de casa. Mismo lienzo 540x960 y mismas herramientas que generico14.
// La franja y=735-800 queda limpia (subtitulos) y el centro (y 300-480) sin objetos grandes (ahi van los personajes).
import {W, H, hs, R, ruido} from './olmecas.mjs';
import {poli} from './lote11a.mjs';

const lamp = (g, x, y, r, c = [255, 214, 140], a = 0.3) => g.luz(x, y, r, c, a);

export const hospital = (g, t) => {
  g.degradado(0, H, R('#d8ecee', '#bcdade', '#a4cad0', '#8cb6be'));
  g.rect(0, 440, W, 150, [118, 168, 176]); g.rect(0, 436, W, 6, [232, 246, 248]);
  // ventana con cielo
  g.rect(330, 80, 176, 210, [80, 120, 138]); g.rect(338, 88, 160, 194, [176, 218, 242]);
  g.disco(380, 150, 40, 14, [255, 255, 255], 0.7); g.rect(415, 88, 6, 194, [232, 242, 246]); g.rect(338, 182, 160, 6, [232, 242, 246]);
  // monitor de signos vitales con latido que avanza
  g.rect(40, 100, 200, 150, [34, 40, 46]); g.rect(48, 108, 184, 134, [6, 22, 18]);
  const paso = Math.floor(t * 14);
  let px = 52, py = 180;
  for (let k = 0; k < 44; k++) {
    const fase = (k + paso) % 16;
    const y = fase === 0 ? 140 : fase === 1 ? 210 : fase === 2 ? 170 : 180;
    const x = 52 + k * 4;
    g.linea(px, py, x, y, [90, 240, 150], 2); px = x; py = y;
  }
  g.rect(52, 222, 60, 12, [90, 240, 150], 0.5); g.rect(170, 222, 50, 12, [240, 200, 90], 0.6);
  // cama con sabanas blancas
  g.rect(40, 560, 460, 18, [150, 160, 170]); g.rect(50, 500, 440, 62, [244, 248, 250]); g.rect(50, 500, 440, 8, [210, 224, 230]);
  g.disco(110, 500, 56, 20, [255, 255, 255]); g.rect(58, 578, 12, 60, [130, 140, 150]); g.rect(470, 578, 12, 60, [130, 140, 150]);
  // suelo de baldosas
  g.rect(0, 630, W, H - 630, [190, 206, 210]);
  for (let y = 640; y < H; y += 46) g.rect(0, y, W, 3, [160, 178, 184]);
  for (let x = 0; x < W; x += 60) g.rect(x, 630, 3, H - 630, [160, 178, 184]);
  // soporte de suero
  g.rect(470, 300, 6, 260, [170, 180, 190]); g.rect(450, 296, 46, 6, [170, 180, 190]); g.rect(456, 304, 26, 50, [220, 240, 250], 0.7);
  lamp(g, 270, 30, 280, [235, 250, 255], 0.22);
};

export const cocina = (g, t) => {
  g.degradado(0, H, R('#f4e4c4', '#ead2a4', '#dcc08c', '#c8a874'));
  // azulejos detras de la encimera
  for (let y = 380; y < 540; y += 26) for (let x = 0; x < W; x += 36) g.rect(x + ((y / 26) % 2) * 18, y, 32, 22, [236, 244, 246], 0.85);
  // muebles altos
  for (let i = 0; i < 4; i++) { const x = 20 + i * 130; g.rect(x, 60, 118, 150, [150, 96, 58]); g.rect(x + 6, 66, 106, 138, [176, 118, 74]); g.rect(x + 50, 120, 18, 6, [230, 210, 160]); }
  // refrigerador a la izquierda
  g.rect(20, 260, 110, 380, [220, 226, 232]); g.rect(20, 400, 110, 4, [170, 176, 184]); g.rect(110, 300, 6, 70, [150, 156, 164]); g.rect(110, 430, 6, 90, [150, 156, 164]);
  // encimera y horno
  g.rect(130, 540, W - 130, 24, [90, 84, 80]); g.rect(130, 564, W - 130, 80, [176, 118, 74]);
  g.rect(360, 470, 150, 70, [60, 60, 66]); for (let k = 0; k < 2; k++) g.disco(400 + k * 70, 486, 22, 6, [30, 30, 34]);
  // vapor de la olla
  g.rect(380, 430, 50, 40, [140, 146, 156]);
  for (let k = 0; k < 4; k++) g.disco(395 + k * 8 + Math.sin(t * 2 + k) * 6, 410 - k * 26 - (t * 20) % 26, 14, 10, [255, 255, 255], 0.35);
  // fruta en la encimera
  const fr = [[230, 40, 40], [250, 190, 40], [120, 190, 60], [230, 40, 40]];
  for (let i = 0; i < 4; i++) g.disco(200 + i * 30, 526, 16, 15, fr[i]);
  g.rect(0, 644, W, H - 644, [200, 170, 120]);
  for (let x = 0; x < W; x += 54) g.rect(x, 644, 3, H - 644, [170, 140, 96]);
  lamp(g, 300, 40, 260, [255, 236, 190], 0.25);
};

export const espacio = (g, t) => {
  g.degradado(0, H, R('#000006', '#02061a', '#08122e', '#0e2048'));
  for (let i = 0; i < 160; i++) { const x = hs(i, 1) * W, y = hs(i, 2) * 620, b = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); g.rect(x, y, hs(i, 3) > 0.9 ? 3 : 2, hs(i, 3) > 0.9 ? 3 : 2, [255, 255, 255], b * 0.9); }
  // brillo de la atmosfera (detras de la Tierra) y curva de la Tierra vista desde muy alto
  for (let k = 5; k >= 1; k--) g.disco(270, 1380, 820 + k * 7, 760 + k * 7, [120, 190, 255], 0.12);
  g.disco(270, 1380, 820, 760, [24, 70, 150]);
  for (let y = 620; y < H; y += 4) for (let x = 0; x < W; x += 6) if (ruido(x / 70 + t * 0.05, y / 40) > 0.62) g.rect(x, y, 6, 4, [250, 252, 255], 0.55);
  for (let y = 700; y < H; y += 6) for (let x = 0; x < W; x += 8) if (ruido(x / 90 + 7, y / 60 + 3) > 0.7) g.rect(x, y, 8, 6, [70, 130, 70], 0.5);
  // el Sol
  lamp(g, 460, 120, 200, [255, 244, 210], 0.4); g.disco(460, 120, 20, 20, [255, 252, 230]);
};

export const fondoMarino = (g, t) => {
  g.degradado(0, H, R('#1c7aa8', '#125c8c', '#0a3e6a', '#052444', '#021428'));
  // rayos de luz desde la superficie
  for (let k = 0; k < 6; k++) { const x = 40 + k * 95 + Math.sin(t + k) * 12; for (let y = 0; y < 700; y += 10) g.rect(x + y * 0.13, y, 40, 10, [190, 230, 255], 0.07 * (1 - y / 700)); }
  // burbujas que suben
  for (let i = 0; i < 26; i++) { const x = hs(i, 5) * W + Math.sin(t * 2 + i) * 6, y = H - ((t * 60 + hs(i, 6) * H) % H); g.disco(x, y, 3 + (i % 3) * 2, 3 + (i % 3) * 2, [210, 240, 255], 0.45); }
  // fondo de arena con rocas y algas que se mecen
  poli(g, [[0, 820], [120, 800], [260, 830], [400, 805], [W, 825], [W, H], [0, H]], [176, 156, 108]);
  for (let i = 0; i < 5; i++) g.disco(60 + i * 110, 840 + (i % 2) * 20, 40, 22, [90, 96, 100]);
  for (let i = 0; i < 9; i++) { const x0 = 30 + i * 60; for (let s = 0; s < 10; s++) { const y = 830 - s * 18, x = x0 + Math.sin(t * 1.6 + s * 0.6 + i) * (s * 1.6); g.rect(x, y, 8, 18, [40, 140 + (i % 3) * 20, 80], 0.9); } }
  // pez lejano
  const px = ((t * 50) % (W + 160)) - 80; g.disco(px, 260, 26, 10, [250, 180, 60], 0.8); poli(g, [[px - 24, 260], [px - 40, 248], [px - 40, 272]], [250, 180, 60]);
};

export const carretera = (g, t) => {
  g.degradado(0, 470, R('#5a8cc8', '#88b4dc', '#c4dcec', '#f4ecd0'));
  poli(g, [[0, 440], [120, 380], [260, 420], [380, 370], [W, 420], [W, 480], [0, 480]], [110, 140, 96]);
  g.rect(0, 470, W, H - 470, [96, 132, 80]);
  // autopista en perspectiva
  poli(g, [[230, 470], [310, 470], [W + 120, H], [-120, H]], [70, 72, 78]);
  for (let k = -1; k <= 1; k += 2) poli(g, [[270 + k * 2, 470], [270 + k * 6, 470], [270 + k * 130, H], [270 + k * 110, H]], [230, 220, 150]);
  // rayas del carril que avanzan
  for (let i = 0; i < 9; i++) { const v = ((i / 9 + t * 0.25) % 1); const y = 470 + v * v * (H - 470), w = 2 + v * 14, hgt = 6 + v * 40; g.rect(270 - w / 2, y, w, hgt, [250, 250, 250], 0.9); }
  // filas de coches (atasco) con luces de freno
  const colores = [[200, 40, 40], [40, 90, 180], [230, 230, 230], [60, 60, 66], [240, 190, 40]];
  for (let fila = 0; fila < 5; fila++) {
    const v = 0.15 + fila * 0.18, y = 470 + v * v * (H - 470), s = 0.3 + v * 1.1;
    for (const lado of [-1, 1]) {
      const x = 270 + lado * (40 + v * 150), c = colores[(fila + (lado > 0 ? 2 : 0)) % colores.length];
      if (y > 700 && y < 810) continue; // franja de subtitulos limpia
      g.rect(x - 34 * s, y - 26 * s, 68 * s, 30 * s, c); g.rect(x - 24 * s, y - 40 * s, 48 * s, 16 * s, c); g.rect(x - 20 * s, y - 36 * s, 40 * s, 10 * s, [170, 210, 230], 0.8);
      const freno = (Math.floor(t * 2) + fila) % 3 !== 0; g.rect(x - 32 * s, y - 14 * s, 10 * s, 6 * s, freno ? [255, 40, 40] : [120, 20, 20]); g.rect(x + 22 * s, y - 14 * s, 10 * s, 6 * s, freno ? [255, 40, 40] : [120, 20, 20]);
    }
  }
  lamp(g, 430, 70, 220, [255, 244, 200], 0.22);
};

export const salaCasa = (g, t) => {
  g.degradado(0, H, R('#e8d8bc', '#d8c4a0', '#c8b088', '#b49a70'));
  // ventana con cortinas
  g.rect(300, 90, 200, 230, [120, 150, 170]); g.rect(308, 98, 184, 214, [180, 214, 236]); g.rect(396, 98, 6, 214, [240, 236, 226]);
  poli(g, [[288, 80], [340, 80], [326, 330], [288, 330]], [170, 60, 60]); poli(g, [[460, 80], [512, 80], [512, 330], [474, 330]], [170, 60, 60]);
  // cuadro y lampara de pie
  g.rect(60, 110, 150, 110, [120, 84, 50]); g.rect(68, 118, 134, 94, [110, 160, 140]); g.disco(110, 160, 24, 18, [240, 200, 100], 0.8);
  g.rect(40, 330, 6, 260, [80, 70, 60]); poli(g, [[16, 290], [70, 290], [56, 340], [30, 340]], [250, 236, 200]); lamp(g, 43, 320, 150 + Math.sin(t * 2) * 6, [255, 220, 150], 0.3);
  // sofa
  g.rect(90, 520, 360, 90, [70, 100, 150]); g.rect(90, 470, 360, 60, [84, 118, 170]); g.rect(70, 490, 40, 120, [62, 90, 136]); g.rect(430, 490, 40, 120, [62, 90, 136]);
  g.rect(140, 500, 60, 40, [230, 190, 90]); g.rect(340, 500, 60, 40, [230, 120, 90]);
  // piso de madera y alfombra
  g.rect(0, 630, W, H - 630, [150, 104, 64]); for (let y = 640; y < H; y += 28) g.rect(0, y, W, 2, [120, 80, 46]);
  g.disco(270, 880, 230, 50, [170, 60, 60], 0.85); g.disco(270, 880, 190, 38, [220, 180, 110], 0.85);
  lamp(g, 400, 200, 220, [255, 240, 200], 0.18);
};

// objetos
export const cerebro = (g, t, x, y, w, h) => {
  const cx = x + w / 2, cy = y + h / 2, rx = w * 0.46, ry = h * 0.36, p = 1 + Math.sin(t * 3) * 0.02;
  g.disco(cx + 8, cy + 12, rx, ry, [0, 0, 0], 0.3);
  g.disco(cx, cy, rx * p, ry * p, [236, 150, 170]); g.disco(cx - rx * 0.2, cy - ry * 0.25, rx * 0.55, ry * 0.45, [250, 186, 200], 0.6);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; g.linea(cx + Math.cos(a) * rx * 0.2, cy + Math.sin(a) * ry * 0.2, cx + Math.cos(a + 0.4) * rx * 0.85, cy + Math.sin(a + 0.4) * ry * 0.85, [190, 90, 120], 3); }
  g.linea(cx, cy - ry, cx, cy + ry * 0.8, [180, 80, 110], 4);
  g.rect(cx - 12, cy + ry * 0.8, 24, h * 0.18, [220, 130, 150]);
};
export const manzana = (g, t, x, y, w, h) => {
  const cx = x + w / 2, cy = y + h * 0.55, r = Math.min(w, h) * 0.4;
  g.disco(cx + 8, cy + 14, r, r * 0.9, [0, 0, 0], 0.3);
  g.disco(cx - r * 0.25, cy, r * 0.75, r * 0.85, [200, 30, 40]); g.disco(cx + r * 0.25, cy, r * 0.75, r * 0.85, [200, 30, 40]);
  g.disco(cx - r * 0.35, cy - r * 0.3, r * 0.22, r * 0.3, [255, 255, 255], 0.55 + Math.sin(t * 3) * 0.1); // brillo (cera)
  g.rect(cx - 3, cy - r * 1.05, 6, r * 0.3, [90, 60, 30]); g.disco(cx + r * 0.22, cy - r * 0.95, r * 0.22, r * 0.1, [80, 170, 60]);
};

/** CIELO de dia visto desde muy alto, con nubes que SUBEN (sensacion de caida) y el suelo lejano abajo: saltos, caidas, aviones, vuelo. */
export const cielo = (g, t) => {
  g.degradado(0, H, R('#2a62b8', '#4a86d0', '#7eb2e4', '#b8d8f2', '#e4f0f8'));
  lamp(g, 430, 110, 220, [255, 248, 220], 0.35); g.disco(430, 110, 26, 26, [255, 252, 236]);
  // suelo muy lejano: campos y un rio, visto desde arriba (abajo de la franja de subtitulos)
  g.rect(0, 830, W, H - 830, [118, 150, 92]);
  for (let i = 0; i < 14; i++) g.rect(hs(i, 7) * W, 830 + hs(i, 8) * 110, 30 + hs(i, 9) * 70, 14 + hs(i, 4) * 20, hs(i, 5) > 0.5 ? [150, 170, 96] : [96, 128, 78], 0.8);
  poli(g, [[0, 900], [140, 880], [300, 910], [W, 870], [W, 884], [300, 924], [140, 894], [0, 914]], [120, 170, 210]);
  g.rect(0, 826, W, 8, [200, 222, 236], 0.6);
  // nubes que suben: el que mira esta cayendo
  for (let i = 0; i < 9; i++) {
    const v = (hs(i, 2) + t * 0.18) % 1, y = 840 - v * 900, x = hs(i, 1) * (W + 120) - 60, a = 0.55 + 0.35 * hs(i, 3);
    for (let k = 0; k < 4; k++) g.disco(x + k * 34 - 50, y + (k % 2) * 10, 46 + k * 6, 22 + (k % 3) * 6, [255, 255, 255], a);
  }
  // lineas de velocidad
  for (let i = 0; i < 12; i++) { const x = hs(i, 6) * W, y = (hs(i, 7) * H - t * 900 * (0.6 + hs(i, 8))) % H; g.rect(x, y < 0 ? y + H : y, 2, 60, [255, 255, 255], 0.25); }
};

/** CAMPO de dia: colinas verdes, arboles redondos, flores y pajaros lejanos (animales, naturaleza, granja, insectos). */
export const campo = (g, t) => {
  g.degradado(0, 520, R('#5aa0e0', '#86bdec', '#bcdcf4', '#e8f2f8'));
  lamp(g, 90, 110, 200, [255, 248, 220], 0.3); g.disco(90, 110, 24, 24, [255, 252, 236]);
  for (let i = 0; i < 4; i++) { const x = ((hs(i, 3) * W + t * 12 * (1 + i % 2)) % (W + 160)) - 80, y = 90 + hs(i, 4) * 150; for (let k = 0; k < 3; k++) g.disco(x + k * 30, y + (k % 2) * 6, 34, 16, [255, 255, 255], 0.85); }
  // colinas lejanas y cercanas
  poli(g, [[0, 470], [90, 420], [200, 450], [330, 400], [450, 440], [W, 415], [W, 560], [0, 560]], [126, 176, 110]);
  poli(g, [[0, 520], [140, 490], [300, 515], [420, 480], [W, 505], [W, H], [0, H]], [96, 158, 76]);
  g.rect(0, 600, W, H - 600, [84, 142, 66]);
  // arboles redondos
  for (let i = 0; i < 6; i++) { const x = 30 + i * 95 + hs(i, 6) * 30, y = 470 + hs(i, 7) * 40, r = 34 + hs(i, 8) * 16; g.rect(x - 4, y, 8, 40, [104, 72, 44]); g.disco(x, y - 6, r, r * 0.9, [60, 120, 56]); g.disco(x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.45, [84, 150, 70], 0.8); }
  // flores y hierba que se mece
  for (let i = 0; i < 40; i++) { const x = hs(i, 9) * W, y = 610 + hs(i, 10) * 330, m = Math.sin(t * 2 + i) * 2; if (y > 725 && y < 805) continue; g.rect(x + m, y, 3, 10, [70, 130, 56]); if (i % 3 === 0) g.disco(x + m, y - 2, 4, 4, i % 2 ? [250, 220, 80] : [240, 120, 140]); }
  // pajaros lejanos
  for (let i = 0; i < 3; i++) { const x = ((t * 40 + i * 170) % (W + 60)) - 30, y = 200 + i * 30 + Math.sin(t * 3 + i) * 6, a = Math.sin(t * 8 + i) * 4; g.rect(x - 8, y - a, 8, 2, [50, 50, 60]); g.rect(x, y - a, 8, 2, [50, 50, 60]); }
};

/** ACANTILADO junto al mar, de dia: pared de roca con repisas y nidos, olas abajo y aves marinas (aves, nidos, costa, huevos de aves). */
export const acantilado = (g, t) => {
  g.degradado(0, 560, R('#4c8cd4', '#7cb0e2', '#b4d4ee', '#dceaf4'));
  for (let i = 0; i < 3; i++) { const x = ((hs(i, 2) * W + t * 10) % (W + 160)) - 80; for (let k = 0; k < 3; k++) g.disco(x + k * 32, 120 + i * 60 + (k % 2) * 6, 36, 15, [255, 255, 255], 0.8); }
  // mar abajo con olas
  g.degradado(560, H, R('#2a78b0', '#1e5e92', '#164a76'));
  for (let i = 0; i < 18; i++) { const y = 580 + (i % 6) * 60, x = ((hs(i, 4) * W + t * 30 * (i % 2 ? 1 : -1)) % W + W) % W; if (y > 725 && y < 805) continue; g.rect(x, y, 40, 4, [220, 240, 250], 0.6); }
  // pared de roca a la izquierda, con capas y repisas
  poli(g, [[0, 0], [230, 0], [250, 120], [220, 260], [260, 420], [230, 600], [250, 760], [270, H], [0, H]], [120, 104, 92]);
  for (let y = 40; y < H; y += 46) { const ancho = 200 + Math.sin(y) * 30; g.rect(0, y, ancho, 6, [90, 78, 70], 0.8); }
  // repisas con nidos y huevos
  for (const [x, y] of [[150, 230], [120, 400], [170, 560]]) { g.rect(x - 70, y, 140, 12, [100, 88, 78]); g.disco(x, y - 4, 26, 9, [150, 120, 80]); poli(g, [[x - 8, y - 12], [x + 10, y - 18], [x + 14, y - 8], [x - 4, y - 4]], [236, 232, 214]); }
  // espuma al pie de la roca
  for (let k = 0; k < 6; k++) g.disco(240 + k * 14, 600 + Math.sin(t * 3 + k) * 6, 16, 8, [240, 248, 252], 0.7);
  // aves marinas que planean
  for (let i = 0; i < 4; i++) { const x = 280 + ((t * 35 + i * 70) % 260), y = 160 + i * 55 + Math.sin(t * 2 + i) * 10, a = Math.sin(t * 6 + i) * 5; g.rect(x - 12, y - a, 12, 3, [250, 250, 250]); g.rect(x, y - a, 12, 3, [250, 250, 250]); g.rect(x - 2, y - 1, 5, 4, [40, 40, 48]); }
};

/** ONDAS DE SONIDO (12 dic 2026): un altavoz y arcos que salen y se desvanecen (sonido, ruido, voz, grabacion, eco). (x,y,w,h) */
export const ondas = (g, t, x, y, w, h) => {
  const cx = x + w * 0.16, cy = y + h / 2, r0 = Math.min(w, h) * 0.12;
  g.disco(cx + 4, cy + 6, r0 * 1.1, r0 * 1.1, [0, 0, 0], 0.25);
  g.rect(cx - r0 * 0.9, cy - r0 * 0.5, r0 * 0.7, r0, [40, 44, 56]);
  poli(g, [[cx - r0 * 0.25, cy - r0 * 0.5], [cx + r0 * 0.6, cy - r0 * 1.1], [cx + r0 * 0.6, cy + r0 * 1.1], [cx - r0 * 0.25, cy + r0 * 0.5]], [70, 76, 92]);
  for (let k = 0; k < 4; k++) {
    const fase = (t * 0.9 + k / 4) % 1, r = r0 * 1.4 + fase * (w * 0.78), a = Math.max(0, 1 - fase) * 0.95;
    for (let j = -16; j <= 16; j++) {
      const ang = (j / 16) * 0.75, ang2 = ((j + 1) / 16) * 0.75;
      if (j === 16) break;
      g.linea(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * (h / w) * 1.6, cx + Math.cos(ang2) * r, cy + Math.sin(ang2) * r * (h / w) * 1.6, [120, 230, 255], 5, a);
    }
  }
};
/** ICEBERG que flota: parte blanca arriba del agua y la parte grande, azulada, debajo (hielo, glaciar, Antartida). (x,y,w,h) */
export const iceberg = (g, t, x, y, w, h) => {
  const b = Math.sin(t * 1.4) * 4, ag = y + h * 0.42 + b;
  poli(g, [[x + w * 0.1, ag], [x + w * 0.3, ag + h * 0.5], [x + w * 0.62, ag + h * 0.56], [x + w * 0.9, ag + h * 0.22], [x + w * 0.86, ag]], [150, 200, 230]);
  poli(g, [[x + w * 0.14, ag], [x + w * 0.3, y + h * 0.12 + b], [x + w * 0.46, y + h * 0.2 + b], [x + w * 0.58, y + b], [x + w * 0.74, y + h * 0.18 + b], [x + w * 0.86, ag]], [244, 250, 255]);
  poli(g, [[x + w * 0.58, y + b], [x + w * 0.74, y + h * 0.18 + b], [x + w * 0.86, ag], [x + w * 0.66, ag]], [196, 224, 244]);
  g.rect(x, ag - 2, w, 5, [230, 246, 255], 0.7);
  for (let k = 0; k < 5; k++) g.rect(x + ((k * 53 + t * 30) % w), ag + 4 + (k % 2) * 6, 26, 3, [255, 255, 255], 0.45);
};
/** BALLENA que nada y sube y baja despacio, con su chorro (ballenas, animales marinos, cantos del mar). (x,y,w,h) */
export const ballena = (g, t, x, y, w, h) => {
  const b = Math.sin(t * 1.2) * 6, cx = x + w * 0.44, cy = y + h * 0.55 + b, rx = w * 0.4, ry = h * 0.26;
  const cola = Math.sin(t * 2.4) * h * 0.08;
  poli(g, [[cx + rx * 0.8, cy - ry * 0.1], [x + w * 0.98, cy - ry * 1.1 + cola], [x + w * 0.9, cy + cola * 0.4], [x + w * 0.98, cy + ry * 0.9 + cola], [cx + rx * 0.8, cy + ry * 0.2]], [52, 78, 110]);
  g.disco(cx, cy, rx, ry, [58, 86, 122]);
  g.disco(cx - rx * 0.15, cy + ry * 0.45, rx * 0.78, ry * 0.42, [176, 196, 214]);
  for (let k = 0; k < 6; k++) g.linea(cx - rx * 0.75 + k * rx * 0.2, cy + ry * 0.35, cx - rx * 0.7 + k * rx * 0.2, cy + ry * 0.75, [130, 150, 172], 2);
  g.disco(cx - rx * 0.62, cy - ry * 0.12, 7, 7, [250, 250, 250]); g.disco(cx - rx * 0.62, cy - ry * 0.12, 4, 4, [20, 24, 30]);
  poli(g, [[cx - rx * 0.1, cy + ry * 0.3], [cx + rx * 0.05, cy + ry * 1.15], [cx + rx * 0.25, cy + ry * 0.35]], [46, 70, 100]);
  const ch = (t * 1.5) % 1;
  if (ch < 0.6) for (let k = 0; k < 7; k++) g.disco(cx - rx * 0.3 + (k - 3) * 7 * ch * 2, cy - ry - ch * h * 0.4 + Math.abs(k - 3) * 6, 6, 6, [230, 246, 255], 0.75 - ch);
};

/** MONO MACACO sentado (13 dic 2026): pelo pardo, cara rosada, cola que se mueve, parpadea y mueve la cabeza (monos, simios, primates, evolucion, selva). (x,y,w,h) */
export const mono = (g, t, x, y, w, h) => {
  const cx = x + w * 0.5, base = y + h * 0.96, s = Math.min(w / 220, h / 260);
  const pelo = [138, 104, 72], peloOsc = [104, 76, 50], peloClaro = [176, 142, 104], cara = [226, 150, 140], caraOsc = [196, 118, 110];
  const cab = Math.sin(t * 1.6) * 4 * s, cola = Math.sin(t * 2.2) * 18 * s;
  // cola enroscada detras
  for (let k = 0; k < 14; k++) { const u = k / 13; g.disco(cx + 60 * s + u * 50 * s + Math.sin(u * 3 + t * 2.2) * 8 * s, base - 30 * s - u * 70 * s + cola * u, 9 * s, 9 * s, peloOsc); }
  // cuerpo y piernas dobladas
  g.disco(cx, base - 78 * s, 62 * s, 74 * s, pelo);
  g.disco(cx, base - 66 * s, 40 * s, 52 * s, peloClaro);
  g.disco(cx - 46 * s, base - 22 * s, 34 * s, 24 * s, peloOsc); g.disco(cx + 46 * s, base - 22 * s, 34 * s, 24 * s, peloOsc);
  g.disco(cx - 66 * s, base - 8 * s, 18 * s, 9 * s, caraOsc); g.disco(cx + 66 * s, base - 8 * s, 18 * s, 9 * s, caraOsc);
  // brazos: uno apoyado y otro que se rasca la cabeza
  g.linea(cx - 50 * s, base - 110 * s, cx - 40 * s, base - 30 * s, peloOsc, 18 * s); g.disco(cx - 38 * s, base - 28 * s, 12 * s, 9 * s, caraOsc);
  const rasca = Math.sin(t * 7) * 5 * s;
  g.linea(cx + 50 * s, base - 110 * s, cx + 78 * s, base - 160 * s, peloOsc, 18 * s); g.linea(cx + 78 * s, base - 160 * s, cx + 46 * s + rasca, base - 205 * s + cab, peloOsc, 16 * s); g.disco(cx + 44 * s + rasca, base - 206 * s + cab, 11 * s, 10 * s, caraOsc);
  // cabeza
  const hy = base - 170 * s + cab;
  g.disco(cx - 46 * s, hy - 4 * s, 15 * s, 17 * s, peloOsc); g.disco(cx + 46 * s, hy - 4 * s, 15 * s, 17 * s, peloOsc);
  g.disco(cx - 46 * s, hy - 4 * s, 8 * s, 10 * s, cara); g.disco(cx + 46 * s, hy - 4 * s, 8 * s, 10 * s, cara);
  g.disco(cx, hy - 6 * s, 44 * s, 42 * s, pelo);
  g.disco(cx, hy + 4 * s, 32 * s, 30 * s, cara);
  g.disco(cx, hy + 18 * s, 20 * s, 13 * s, caraOsc);
  g.rect(cx - 5 * s, hy + 14 * s, 3 * s, 3 * s, [90, 50, 50]); g.rect(cx + 2 * s, hy + 14 * s, 3 * s, 3 * s, [90, 50, 50]);
  g.linea(cx - 9 * s, hy + 24 * s, cx + 9 * s, hy + 24 * s, [110, 60, 60], 2);
  // cejas oscuras y ojos que parpadean
  g.rect(cx - 24 * s, hy - 16 * s, 16 * s, 4 * s, [60, 40, 28]); g.rect(cx + 8 * s, hy - 16 * s, 16 * s, 4 * s, [60, 40, 28]);
  const abierto = (t * 0.7) % 1 > 0.07;
  for (const d of [-14, 14]) { if (abierto) { g.disco(cx + d * s, hy - 4 * s, 7 * s, 7 * s, [250, 240, 230]); g.disco(cx + d * s + 1, hy - 4 * s, 4 * s, 4 * s, [40, 28, 20]); } else g.rect(cx + d * s - 7 * s, hy - 4 * s, 14 * s, 2, [80, 50, 40]); }
};

/** ADN: doble helice que gira, con peldaños de colores (ADN, genes, genetica, genoma, herencia). (x,y,w,h) */
export const adn = (g, t, x, y, w, h) => {
  const cx = x + w / 2, n = 22, paso = h / n, amp = w * 0.36;
  const col = [[240, 90, 90], [250, 200, 70], [90, 180, 240], [120, 210, 120]];
  g.luz(cx, y + h / 2, Math.max(w, h) * 0.6, [140, 200, 255], 0.18);
  for (let i = 0; i <= n; i++) {
    const yy = y + i * paso, a = i * 0.55 + t * 2.2, x1 = cx + Math.sin(a) * amp, x2 = cx - Math.sin(a) * amp, z = Math.cos(a);
    g.linea(x1, yy, x2, yy, col[i % 4], 4);
    const atras = z < 0;
    g.disco(atras ? x1 : x2, yy, 8, 8, atras ? [70, 110, 170] : [80, 130, 200]);
    g.disco(atras ? x2 : x1, yy, 10, 10, [150, 200, 255]);
    g.disco((atras ? x2 : x1) - 3, yy - 3, 3, 3, [235, 248, 255]);
  }
};

/** ESCALERA FALSA de la evolucion: pez -> lagarto -> mono -> humano, aparecen uno tras otro con flechas (la idea equivocada de la evolucion en linea recta).
 *  Caja ancha (con personas): fila arriba. Caja alta (toma sin personas): una escalera de verdad, en diagonal y con figuras grandes. (x,y,w,h) */
export const escaleraEvolucion = (g, t, x, y, w, h) => {
  const diag = h > w * 0.7, k = diag ? Math.min(w / 300, h / 330) : Math.min(w / 480, h / 200);
  const vis = Math.min(4, Math.floor((t % 6) / 0.7) + 1);
  const pos = (i) => (diag ? [x + w * (0.13 + i * 0.25), y + h * (0.78 - i * 0.2)] : [x + (w / 4) * (i + 0.5), y + h * 0.6]);
  if (diag) for (let i = 0; i < 4; i++) { const [px, py] = pos(i), top = py + 42 * k; g.rect(px - w * 0.125, top, w * 0.25, y + h - top, [112, 92, 72], 0.92); g.rect(px - w * 0.125, top, w * 0.25, 6, [176, 150, 118]); }
  const sil = [
    (px, cy) => { g.disco(px, cy, 30 * k, 15 * k, [90, 150, 200]); poli(g, [[px + 26 * k, cy], [px + 46 * k, cy - 16 * k], [px + 46 * k, cy + 16 * k]], [70, 130, 180]); g.disco(px - 16 * k, cy - 4 * k, 4 * k, 4 * k, [20, 30, 40]); },
    (px, cy) => { g.disco(px, cy + 4 * k, 34 * k, 11 * k, [110, 160, 80]); g.disco(px - 34 * k, cy - 2 * k, 12 * k, 9 * k, [110, 160, 80]); g.linea(px + 30 * k, cy + 6 * k, px + 54 * k, cy + 14 * k, [100, 150, 70], 6 * k); for (const d of [-18, 16]) g.linea(px + d * k, cy + 10 * k, px + (d - 6) * k, cy + 26 * k, [90, 140, 64], 5 * k); g.disco(px - 38 * k, cy - 5 * k, 3 * k, 3 * k, [20, 30, 20]); },
    (px, cy) => { g.disco(px, cy, 20 * k, 28 * k, [138, 104, 72]); g.disco(px, cy - 36 * k, 16 * k, 15 * k, [138, 104, 72]); g.disco(px, cy - 32 * k, 10 * k, 9 * k, [226, 150, 140]); g.linea(px - 16 * k, cy - 6 * k, px - 26 * k, cy + 28 * k, [104, 76, 50], 8 * k); g.linea(px + 16 * k, cy - 6 * k, px + 26 * k, cy + 28 * k, [104, 76, 50], 8 * k); g.linea(px + 18 * k, cy + 20 * k, px + 40 * k, cy + 2 * k, [104, 76, 50], 5 * k); },
    (px, cy) => { g.disco(px, cy - 52 * k, 15 * k, 16 * k, [214, 168, 130]); g.rect(px - 9 * k, cy - 68 * k, 18 * k, 6 * k, [50, 34, 24]); g.rect(px - 16 * k, cy - 36 * k, 32 * k, 44 * k, [70, 110, 170]); g.rect(px - 15 * k, cy + 8 * k, 12 * k, 34 * k, [50, 56, 70]); g.rect(px + 3 * k, cy + 8 * k, 12 * k, 34 * k, [50, 56, 70]); },
  ];
  for (let i = 0; i < vis; i++) {
    const [px, cy] = pos(i);
    g.disco(px, cy + 44 * k, 34 * k, 7 * k, [0, 0, 0], 0.25);
    sil[i](px, cy);
    if (i < vis - 1) {
      const [nx, ny] = pos(i + 1), ax = px + (nx - px) * 0.3, ay = (diag ? cy + (ny - cy) * 0.3 - 30 * k : cy + 60 * k), bx = px + (nx - px) * 0.7, by = (diag ? cy + (ny - cy) * 0.7 - 30 * k : cy + 60 * k);
      g.linea(ax, ay, bx, by, [255, 255, 255], 4 * Math.max(1, k * 0.8));
      const ang = Math.atan2(by - ay, bx - ax), L = 14 * k;
      poli(g, [[bx + Math.cos(ang) * L * 0.6, by + Math.sin(ang) * L * 0.6], [bx + Math.cos(ang + 2.4) * L, by + Math.sin(ang + 2.4) * L], [bx + Math.cos(ang - 2.4) * L, by + Math.sin(ang - 2.4) * L]], [255, 255, 255]);
    }
  }
};

/** DOS RAMAS de un ancestro comun: un tronco que se divide en dos, con un mono en una rama y una persona en la otra (ancestro comun, evolucion en ramas, parientes, primos). (x,y,w,h) */
export const ramasAncestro = (g, t, x, y, w, h) => {
  const cx = x + w / 2, base = y + h, crece = Math.min(1, (t % 8) / 2.2);
  const tronco = [118, 84, 52];
  g.linea(cx, base, cx, base - h * 0.42, tronco, 22);
  g.disco(cx, base - h * 0.42, 22, 22, [150, 110, 70]);
  g.disco(cx, base - h * 0.42, 12, 12, [250, 220, 120], 0.5 + 0.4 * Math.sin(t * 3));
  const fin = [[x + w * 0.16, y + h * 0.12], [x + w * 0.84, y + h * 0.12]];
  for (const [fx, fy] of fin) {
    const ex = cx + (fx - cx) * crece, ey = base - h * 0.42 + (fy - (base - h * 0.42)) * crece;
    g.linea(cx, base - h * 0.42, ex, ey, tronco, 16);
    for (let k = 1; k < 4; k++) { const u = k / 4 * crece; g.disco(cx + (fx - cx) * u + 14, base - h * 0.42 + (fy - (base - h * 0.42)) * u, 14, 9, [80, 150, 70], 0.9); }
  }
  if (crece >= 1) {
    const [mx, my] = fin[0]; g.disco(mx, my, 42, 42, [250, 250, 245], 0.9); g.disco(mx, my - 4, 26, 24, [138, 104, 72]); g.disco(mx, my + 2, 17, 16, [226, 150, 140]); g.disco(mx - 26, my - 4, 8, 10, [104, 76, 50]); g.disco(mx + 26, my - 4, 8, 10, [104, 76, 50]); g.rect(mx - 9, my - 4, 4, 4, [40, 28, 20]); g.rect(mx + 5, my - 4, 4, 4, [40, 28, 20]);
    const [hx, hy] = fin[1]; g.disco(hx, hy, 42, 42, [250, 250, 245], 0.9); g.disco(hx, hy + 2, 22, 24, [214, 168, 130]); g.rect(hx - 22, hy - 24, 44, 12, [50, 34, 24]); g.rect(hx - 13, hy - 6, 9, 3, [40, 30, 24]); g.rect(hx + 4, hy - 6, 9, 3, [40, 30, 24]); g.rect(hx - 8, hy, 4, 4, [40, 28, 20]); g.rect(hx + 5, hy, 4, 4, [40, 28, 20]); g.linea(hx - 6, hy + 14, hx + 6, hy + 14, [140, 80, 70], 2);
  }
};

/** SELVA de dia: arboles enormes, lianas que se mecen, hojas grandes, rayos de luz y un mono colgado a lo lejos (selva, monos, primates, animales salvajes, Amazonas, jungla). */
export const selva = (g, t) => {
  g.degradado(0, H, R('#9fd08a', '#5f9e58', '#3c7440', '#2a5432', '#1e3f26'));
  for (let i = 0; i < 5; i++) { const x = 60 + i * 110; for (let y = 0; y < 700; y += 4) { const a = 0.08 * (1 - y / 700); g.rect(x - 30 + y * 0.13, y, 60, 4, [255, 250, 200], a); } }
  // troncos lejanos y cercanos
  for (let i = 0; i < 7; i++) { const x = hs(i, 11) * W, ancho = 18 + hs(i, 12) * 16; g.rect(x, 0, ancho, H, [52, 70, 44], 0.7); }
  for (const [x, ancho] of [[30, 54], [470, 62]]) { g.rect(x, 0, ancho, H, [78, 58, 40]); g.rect(x + ancho * 0.6, 0, ancho * 0.18, H, [100, 76, 52]); }
  // copa: hojas grandes arriba
  for (let i = 0; i < 26; i++) { const x = hs(i, 13) * W, y = hs(i, 14) * 190, m = Math.sin(t * 1.2 + i) * 3; g.disco(x + m, y, 40 + hs(i, 15) * 30, 20 + hs(i, 16) * 12, i % 3 ? [46, 110, 52] : [70, 140, 64], 0.95); }
  // lianas que se mecen
  for (let i = 0; i < 6; i++) { const x0 = 70 + i * 80 + hs(i, 17) * 30, largo = 260 + hs(i, 18) * 260, mec = Math.sin(t * 1.4 + i) * 10; for (let k = 0; k < largo; k += 6) { const u = k / largo; g.rect(x0 + Math.sin(u * 3.1) * 6 + mec * u, 120 + k, 4, 6, [60, 96, 44]); if (k % 48 === 0) g.disco(x0 + mec * u + 6, 120 + k, 8, 4, [80, 150, 70]); } }
  // mono lejano colgado de una liana, balanceandose
  { const a = Math.sin(t * 1.8) * 0.5, px = 360 + Math.sin(a) * 120, py = 150 + Math.cos(a) * 120; g.linea(360, 150, px, py, [60, 96, 44], 3); g.disco(px, py + 14, 11, 14, [110, 80, 54]); g.disco(px, py, 9, 8, [110, 80, 54]); g.disco(px, py + 2, 5, 4, [210, 140, 130]); g.linea(px, py + 26, px + 12, py + 40, [90, 66, 44], 3); }
  // helechos y hojas grandes abajo
  for (let i = 0; i < 14; i++) { const x = hs(i, 19) * W, y = 830 + hs(i, 20) * 120, m = Math.sin(t * 1.6 + i) * 4; poli(g, [[x, y], [x - 50 + m, y - 70], [x - 10, y - 20], [x + 10, y - 80 + m], [x + 20, y - 18], [x + 60 + m, y - 60], [x + 8, y]], i % 2 ? [40, 104, 48] : [58, 128, 58]); }
  for (let i = 0; i < 9; i++) { const x = hs(i, 21) * W, y = 610 + hs(i, 22) * 100, m = Math.sin(t * 1.3 + i) * 3; g.disco(x + m, y, 46, 18, [44, 100, 50], 0.9); }
  // mariposas
  for (let i = 0; i < 3; i++) { const x = ((t * 30 + i * 180) % (W + 40)) - 20, y = 420 + i * 60 + Math.sin(t * 3 + i) * 20, a = Math.abs(Math.sin(t * 12 + i)) * 7; g.disco(x - 4, y, 5, a + 1, [250, 200, 60]); g.disco(x + 4, y, 5, a + 1, [250, 200, 60]); }
};

export const PIEZAS_VIRALES = {
  campo: {tipo: 'fondo', ayuda: 'campo verde de dia con colinas, arboles, flores y pajaros (animales, naturaleza, granja, insectos)', f: (g, t) => campo(g, t)},
  acantilado: {tipo: 'fondo', ayuda: 'acantilado de roca junto al mar, de dia, con nidos y aves marinas (aves, nidos, huevos de aves, costa)', f: (g, t) => acantilado(g, t)},
  cielo: {tipo: 'fondo', ayuda: 'cielo azul de dia visto desde muy alto, con nubes que suben y el suelo lejano abajo (salto, caida libre, paracaidas, avion, vuelo, altura)', f: (g, t) => cielo(g, t)},
  hospital: {tipo: 'fondo', ayuda: 'habitacion de hospital con monitor de latidos, cama y ventana (cuerpo humano, dolor, salud, medicina, parto, cerebro)', f: (g, t) => hospital(g, t)},
  cocina: {tipo: 'fondo', ayuda: 'cocina de casa con nevera, estufa, olla con vapor y frutas (comida, alimentos, frutas, cocinar, supermercado)', f: (g, t) => cocina(g, t)},
  espacio: {tipo: 'fondo', ayuda: 'el espacio negro con estrellas y la curva de la Tierra abajo (espacio, estratosfera, astronautas, satelites, planeta, salto desde muy alto)', f: (g, t) => espacio(g, t)},
  fondoMarino: {tipo: 'fondo', ayuda: 'fondo del mar con rayos de luz, burbujas, algas y un pez (oceano profundo, animales marinos, sonidos del mar, buceo)', f: (g, t) => fondoMarino(g, t)},
  carretera: {tipo: 'fondo', ayuda: 'autopista en perspectiva con coches parados y luces de freno (trafico, atascos, coches, conductores, viajes por carretera)', f: (g, t) => carretera(g, t)},
  salaCasa: {tipo: 'fondo', ayuda: 'sala de una casa con sofa, ventana con cortinas, lampara y alfombra (hogar, objetos de casa, vida diaria, familia)', f: (g, t) => salaCasa(g, t)},
  cerebro: {tipo: 'prop', ayuda: 'cerebro humano rosado que late (mente, memoria, dolor, nervios, olvidar) (x,y,w,h)', f: (g, t, p) => cerebro(g, t, p.x ?? 150, p.y ?? 220, p.w ?? 240, p.h ?? 220)},
  manzana: {tipo: 'prop', ayuda: 'manzana roja brillante (fruta, comida, cera, alimentos) (x,y,w,h)', f: (g, t, p) => manzana(g, t, p.x ?? 170, p.y ?? 220, p.w ?? 200, p.h ?? 220)},
  ondas: {tipo: 'prop', ayuda: 'ondas de sonido saliendo de un altavoz (sonido, ruido, voz, grabacion, eco, cantos) (x,y,w,h)', f: (g, t, p) => ondas(g, t, p.x ?? 110, p.y ?? 200, p.w ?? 320, p.h ?? 200)},
  iceberg: {tipo: 'prop', ayuda: 'iceberg blanco flotando, con la parte grande bajo el agua (hielo, glaciar, Antartida, frio extremo) (x,y,w,h)', f: (g, t, p) => iceberg(g, t, p.x ?? 120, p.y ?? 190, p.w ?? 300, p.h ?? 250)},
  ballena: {tipo: 'prop', ayuda: 'ballena grande que nada y lanza su chorro (ballenas, animales marinos, cantos) (x,y,w,h)', f: (g, t, p) => ballena(g, t, p.x ?? 90, p.y ?? 190, p.w ?? 360, p.h ?? 220)},
  mono: {tipo: 'prop', ayuda: 'mono macaco sentado que se rasca la cabeza y parpadea (monos, simios, primates, evolucion) (x,y,w,h)', f: (g, t, p) => mono(g, t, p.x ?? 150, p.y ?? 200, p.w ?? 240, p.h ?? 280)},
  adn: {tipo: 'prop', ayuda: 'doble helice de ADN que gira (ADN, genes, genetica, genoma, herencia) (x,y,w,h)', f: (g, t, p) => adn(g, t, p.x ?? 190, p.y ?? 170, p.w ?? 160, p.h ?? 330)},
  escaleraEvolucion: {tipo: 'prop', ayuda: 'pez, lagarto, mono y humano en fila con flechas: la idea equivocada de la evolucion en linea recta (x,y,w,h)', f: (g, t, p) => escaleraEvolucion(g, t, p.x ?? 30, p.y ?? 110, p.w ?? 480, p.h ?? 200)},
  ramasAncestro: {tipo: 'prop', ayuda: 'tronco que se divide en dos ramas, con un mono en una y una persona en la otra (ancestro comun, evolucion en ramas, parientes) (x,y,w,h)', f: (g, t, p) => ramasAncestro(g, t, p.x ?? 70, p.y ?? 100, p.w ?? 400, p.h ?? 300)},
  selva: {tipo: 'fondo', ayuda: 'selva de dia con arboles enormes, lianas, hojas grandes, rayos de luz y un mono colgado a lo lejos (selva, jungla, monos, primates, animales salvajes)', f: (g, t) => selva(g, t)},
};
export const FONDOS_VIRALES = ['hospital', 'cocina', 'espacio', 'fondoMarino', 'carretera', 'salaCasa', 'cielo', 'campo', 'acantilado', 'selva'];
