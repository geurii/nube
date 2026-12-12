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
};
export const FONDOS_VIRALES = ['hospital', 'cocina', 'espacio', 'fondoMarino', 'carretera', 'salaCasa', 'cielo', 'campo', 'acantilado'];
