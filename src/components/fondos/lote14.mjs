// Lote 14 (serie Urban Files): la historia del trapero que salio de prision el mismo dia que estreno su disco.
// Estilo ficha policial (pared de estaturas, placa, flash, sellos rojos). Pixel art animado, sin fotos ni caras reales.
import {W, H, hs, cl, mix, R, ruido, persona, palmera} from './olmecas.mjs';
import {gente, METAL, CONCRETO} from './lote3.mjs';
import {MADERA, poli} from './lote11a.mjs';

const PARED = R('#2c2e32', '#45484e', '#5e6268', '#7a7e84', '#9a9ea4');
const NOCHE_PR = R('#03040c', '#080c1e', '#10163a', '#1c1f52', '#2c2560');
const PAPEL = R('#5a4a30', '#9a8660', '#d2c294', '#f4ecd0');
const ORO = R('#3a2408', '#7a5214', '#c08a24', '#f0c048', '#fff0a0');
const NEGRO_ARMA = R('#08090b', '#16181c', '#262a30', '#3c424a', '#5a626c');
const ROJO = [220, 30, 36], AZUL = [40, 90, 255];

// flash de camara de fichaje
const flash = (g, t, cada = 1.6) => { const f = (t % cada) / cada; if (f < 0.06) g.rect(0, 0, W, H, [255, 255, 255], 0.55 * (1 - f / 0.06)); };
// luces de patrulla barriendo la escena
const sirena = (g, t, x, y, f = 1) => { const on = Math.sin(t * 9) > 0; g.luz(x - 30, y, 220, on ? ROJO : [60, 0, 0], 0.55 * f); g.luz(x + 30, y, 220, on ? [20, 20, 60] : AZUL, 0.55 * f); };
// pared de estaturas con lineas y numeros en pies
const paredFicha = (g, t) => {
  g.degradado(0, H, PARED);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (ruido(x / 9, y / 9) > 0.72) g.rect(x, y, 2, 2, [40, 42, 46], 0.35);
  for (let k = 0; k <= 16; k++) { const y = 860 - k * 40; g.rect(0, y, W, k % 4 === 0 ? 5 : 2, [16, 16, 18], 0.85); if (k % 4 === 0) { g.rect(18, y - 26, 34, 22, [16, 16, 18], 0.85); g.rect(W - 52, y - 26, 34, 22, [16, 16, 18], 0.85); } }
  g.luz(270, 330, 420, [255, 250, 235], 0.25);
};
// silueta de fichaje de frente (sin rostro): cabeza, cuello y hombros con borde de luz, y placa en el pecho
const fichado = (g, t, x, y, s) => {
  const hx = x + Math.sin(t * 0.7) * 3, hy = y - s * 0.78;
  g.luz(hx, hy, s * 0.5, [255, 255, 255], 0.3);
  const SOMBRA = R('#050507', '#0b0b0f', '#121218', '#1c1c24');
  poli(g, [[x - s * 0.42, y], [x - s * 0.4, y - s * 0.4], [x - s * 0.3, y - s * 0.52], [x - s * 0.08, y - s * 0.58], [x + s * 0.08, y - s * 0.58], [x + s * 0.3, y - s * 0.52], [x + s * 0.4, y - s * 0.4], [x + s * 0.42, y]], (px, py) => g.tono(SOMBRA, 0.2 + (px - x) / s * -0.4, px, py));
  g.rect(hx - s * 0.06, hy + s * 0.1, s * 0.12, s * 0.14, SOMBRA[1]);
  g.bola(hx, hy, s * 0.12, s * 0.155, SOMBRA, -0.8, -0.4);
  g.disco(hx, hy - s * 0.1, s * 0.125, s * 0.07, [6, 6, 8]); // pelo
  for (let a = -2.6; a < -0.5; a += 0.01) g.set(hx + Math.cos(a) * s * 0.122, hy + Math.sin(a) * s * 0.158, [200, 200, 210], 0.55); // borde de luz
  g.linea(x - s * 0.3, y - s * 0.52, x - s * 0.08, y - s * 0.58, [170, 170, 180], 2, 0.45);
  g.rect(x - s * 0.27, y - s * 0.36, s * 0.54, s * 0.2, [10, 10, 12]);
  g.rect(x - s * 0.25, y - s * 0.34, s * 0.5, s * 0.16, [232, 232, 226]);
};
// pistola de costado (silueta de evidencia), mirando a la derecha
const pistola = (g, x, y, s) => {
  const T = (px, py) => g.tono(NEGRO_ARMA, 0.7 - (py - y) / s * 0.9, px, py);
  poli(g, [[x, y], [x + s, y], [x + s, y + s * 0.17], [x, y + s * 0.17]], T); // corredera
  poli(g, [[x + s * 0.06, y + s * 0.17], [x + s * 0.9, y + s * 0.17], [x + s * 0.9, y + s * 0.24], [x + s * 0.06, y + s * 0.24]], T); // armazon
  poli(g, [[x + s * 0.04, y + s * 0.22], [x + s * 0.3, y + s * 0.22], [x + s * 0.24, y + s * 0.62], [x - s * 0.04, y + s * 0.6]], T); // empunadura
  g.linea(x + s * 0.3, y + s * 0.24, x + s * 0.48, y + s * 0.24, NEGRO_ARMA[1], 3); g.linea(x + s * 0.48, y + s * 0.24, x + s * 0.44, y + s * 0.36, NEGRO_ARMA[1], 3); g.linea(x + s * 0.3, y + s * 0.36, x + s * 0.44, y + s * 0.36, NEGRO_ARMA[1], 3); // guardamonte
  g.rect(x, y, s, 2, NEGRO_ARMA[4]); for (let k = 0; k < 6; k++) g.rect(x + s * 0.06 + k * 6, y + 4, 2, s * 0.1, NEGRO_ARMA[1]);
  for (let k = 0; k < 5; k++) g.linea(x + s * 0.02 + k * 2, y + s * 0.3 + k * s * 0.05, x + s * 0.24, y + s * 0.3 + k * s * 0.05, NEGRO_ARMA[0], 1, 0.6);
};
const cargador = (g, x, y, s) => { g.rect(x, y, s * 0.2, s, NEGRO_ARMA[2]); g.rect(x, y, s * 0.2, s * 0.08, NEGRO_ARMA[4]); g.rect(x + s * 0.04, y + s * 0.1, s * 0.12, 2, [196, 150, 60]); };
const bala = (g, x, y, s) => { g.rect(x, y + s * 0.3, s * 0.3, s * 0.7, [190, 140, 50]); g.disco(x + s * 0.15, y + s * 0.3, s * 0.15, s * 0.3, [200, 120, 70]); g.rect(x, y + s * 0.3, 1, s * 0.7, [250, 210, 120]); };
// carro de noche (sedan), mirando a la derecha
const carro = (g, x, y, s, color = R('#0a0c10', '#1a1e26', '#2e3440', '#4a5260', '#7a8494')) => {
  poli(g, [[x - s, y], [x - s, y - s * 0.22], [x - s * 0.5, y - s * 0.26], [x - s * 0.28, y - s * 0.46], [x + s * 0.3, y - s * 0.46], [x + s * 0.55, y - s * 0.26], [x + s, y - s * 0.2], [x + s, y]], (px, py) => g.tono(color, 0.9 - (py - (y - s * 0.46)) / (s * 0.46) * 0.6, px, py));
  poli(g, [[x - s * 0.24, y - s * 0.28], [x - s * 0.2, y - s * 0.42], [x + s * 0.26, y - s * 0.42], [x + s * 0.48, y - s * 0.28]], [30, 40, 56]);
  for (const k of [-0.6, 0.6]) { g.disco(x + k * s, y, s * 0.16, s * 0.16, [8, 8, 10]); g.disco(x + k * s, y, s * 0.08, s * 0.08, METAL[2]); }
  g.luz(x + s * 0.98, y - s * 0.16, s * 0.5, [255, 240, 200], 0.5); g.rect(x - s, y - s * 0.18, 6, s * 0.06, [255, 40, 40]);
};
const patrulla = (g, t, x, y, s) => { carro(g, x, y, s, R('#0c0c10', '#e6e8ec', '#f4f6f8', '#ffffff', '#ffffff')); g.rect(x - s * 0.2, y - s * 0.24, s * 0.5, s * 0.06, [16, 30, 80]); const on = Math.sin(t * 9) > 0; g.rect(x - s * 0.12, y - s * 0.54, s * 0.12, s * 0.08, on ? ROJO : [80, 10, 10]); g.rect(x, y - s * 0.54, s * 0.12, s * 0.08, on ? [20, 30, 90] : AZUL); };
const ciudadNoche = (g, t) => {
  g.degradado(0, 620, NOCHE_PR);
  for (let i = 0; i < 80; i++) g.set(hs(i, 1) * W, hs(i, 2) * 360, [220, 220, 255], 0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i)));
  for (let i = 0; i < 9; i++) { const x = i * 64 - 10, h = 120 + hs(i, 7) * 200; g.rect(x, 620 - h, 58, h, [14, 16, 30]); for (let yy = 630 - h; yy < 610; yy += 16) for (let xx = x + 6; xx < x + 54; xx += 12) if (hs(xx, yy) > 0.55) g.rect(xx, yy, 6, 8, [255, 210, 120], 0.7); }
  g.degradado(620, H, R('#06060a', '#101218', '#1a1c24', '#101218'));
  for (let i = 0; i < 10; i++) g.rect((i * 70 - (t * 140) % 70), 800, 36, 5, [220, 200, 120], 0.5);
};
// estudio casero: microfono y audifonos con ondas
const microfono = (g, t, x, y, s) => {
  g.linea(x, y + s * 0.4, x, y + s * 1.6, METAL[1], s * 0.06);
  g.rect(x - s * 0.5, y + s * 1.6, s, s * 0.06, METAL[0]);
  g.bola(x, y, s * 0.24, s * 0.4, METAL);
  for (let k = -3; k <= 3; k++) g.linea(x - s * 0.2, y + k * s * 0.09, x + s * 0.2, y + k * s * 0.09, METAL[0], 1, 0.6);
  g.disco(x, y, s * 0.55, s * 0.62, [30, 30, 36], 0.35);
};
const sello = (g, x0, y0, x1, y1, a, c = [200, 30, 30]) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const borde = y < y0 + 8 || y > y1 - 8 || x < x0 + 8 || x > x1 - 8; if (borde && hs(x, y) > 0.15) g.set(x, y, c, a); } };
const ficha = (g, t, k) => {
  g.degradado(0, H, R('#0c0a08', '#1c1610', '#2a2018'));
  g.rect(50, 180, 440, 600, PAPEL[2]); g.rect(50, 150, 200, 40, PAPEL[1]);
  for (let y = 180; y < 780; y += 2) for (let x = 50; x < 490; x += 2) if (ruido(x / 14, y / 14) > 0.7) g.rect(x, y, 2, 2, PAPEL[1], 0.25);
  g.rect(80, 230, 190, 260, PARED[3]); for (let j = 0; j < 7; j++) g.rect(80, 250 + j * 36, 190, 2, [40, 40, 44]);
  persona(g, 175, 500, 250, 0, {pose: 'quieto', sombra: true}); g.disco(175, 290, 32, 36, [12, 10, 14]);
  for (let j = 0; j < 9; j++) g.rect(300, 250 + j * 26, 160 - (j % 3) * 30, 6, [90, 80, 60]);
  for (let j = 0; j < 5; j++) g.rect(80, 530 + j * 26, 380 - (j % 2) * 80, 6, [90, 80, 60]);
  if (k > 0) sello(g, 100, 640, 440, 740, cl(k), [30, 160, 70]);
};

const D = [];
// 0 gancho: pared de estaturas, silueta con placa, flash de fichaje
D[0] = (g, t) => { paredFicha(g, t); fichado(g, t, 270, 1000, 760 + Math.sin(t) * 6); flash(g, t, 1.4); };
// 1 la discoteca en San Juan, de noche: neon y palmeras
D[1] = (g, t) => { ciudadNoche(g, t); g.rect(120, 380, 300, 240, [20, 10, 24]); g.rect(150, 420, 240, 70, [10, 4, 12]); const n = 0.6 + 0.4 * Math.abs(Math.sin(t * 3)); g.luz(270, 455, 200, [255, 40, 160], 0.45 * n); g.rect(150, 420, 240, 4, [255, 80, 200], n); g.rect(150, 486, 240, 4, [80, 220, 255], n); g.rect(240, 520, 60, 100, [255, 180, 80], 0.5); palmera(g, 70, 640, 300, t, 0.4); palmera(g, 470, 650, 280, t, 2.1); carro(g, mix(250, 420, cl(t / 3)), 760, 120); };
// 2 la policia detiene el carro: luces rojas y azules
D[2] = (g, t) => { ciudadNoche(g, t); carro(g, 330, 740, 130); patrulla(g, t, 130, 790, 120); sirena(g, t, 120, 660, 1.1); gente(g, 410, 860, 180, t * 0.4, {pose: 'quieto', sombra: true}); };
// 3 la evidencia sobre la mesa: tres pistolas, cargadores y balas
D[3] = (g, t) => { g.degradado(0, H, R('#05060a', '#0c0e14', '#161a22')); g.luz(270, 520, 360, [255, 250, 230], 0.22); g.rect(30, 300, 480, 520, [196, 192, 182]); for (let y = 300; y < 820; y += 2) for (let x = 30; x < 510; x += 2) if (ruido(x / 20, y / 20) > 0.66) g.rect(x, y, 2, 2, [176, 172, 162], 0.6); for (let x = 40; x < 500; x += 20) g.rect(x, 806, 2, x % 100 === 40 ? 12 : 6, [60, 60, 60]); g.rect(30, 800, 480, 2, [60, 60, 60]); const v = cl(t / 1.8); for (let k = 0; k < 3; k++) if (v > k * 0.25) pistola(g, 60 + k * 14, 330 + k * 100, 220); for (let k = 0; k < 12; k++) if (v > 0.6) cargador(g, 330 + (k % 6) * 28, 340 + Math.floor(k / 6) * 130, 100); for (let k = 0; k < 40; k++) if (v > 0.8) bala(g, 60 + (k % 20) * 22, 640 + Math.floor(k / 20) * 50, 34); sirena(g, t, 270, 80, 0.4); };
// 4 la corte: estrado de madera y el mazo que cae
D[4] = (g, t) => { g.degradado(0, H, R('#120a06', '#24140a', '#3a2010', '#24140a')); g.rect(0, 0, W, 300, [30, 20, 14]); for (let x = 20; x < W; x += 80) g.rect(x, 0, 30, 300, [46, 30, 18]); g.luz(270, 160, 200, [255, 220, 160], 0.3); persona(g, 210, 640, 330, 0, {pose: 'quieto', sombra: true}); g.rect(40, 520, 460, 440, MADERA[2]); for (let y = 540; y < H; y += 60) g.rect(40, y, 460, 4, MADERA[0]); g.rect(30, 500, 480, 24, MADERA[3]); const a = Math.max(0, Math.sin(t * 2.4)) ** 4; const gy = 430 - (1 - a) * 0 + a * -60; g.rect(330, 480, 120, 22, MADERA[1]); g.linea(380, gy, 300, gy - 70, MADERA[3], 12); g.rect(360, gy - 24, 70, 48, MADERA[4]); g.rect(360, gy - 24, 70, 6, MADERA[2]); if (a < 0.05 && Math.sin(t * 2.4) > -0.2) g.luz(400, 490, 120, [255, 240, 200], 0.4); };
// 5 la celda: barrotes, silueta sentada y luz de luna
D[5] = (g, t) => { g.degradado(0, H, R('#05070c', '#0e1420', '#182234', '#0e1420')); g.rect(330, 160, 120, 90, [80, 110, 160]); for (let x = 340; x < 450; x += 24) g.rect(x, 160, 6, 90, [20, 24, 30]); for (let i = 0; i < 300; i++) { const q = hs(i, 3); g.linea(390, 250, mix(200, 480, q), 900, [140, 170, 220], 1, 0.03); } g.rect(60, 700, 300, 50, CONCRETO ? CONCRETO[2] : [80, 80, 80]); persona(g, 200, 760, 240, 0, {pose: 'quieto', sombra: true}); for (let x = 0; x < W; x += 54) { g.rect(x + 10, 0, 12, H, METAL[1]); g.rect(x + 12, 0, 3, H, METAL[3]); } g.rect(0, 120, W, 14, METAL[1]); g.rect(0, 840, W, 14, METAL[1]); };
// 6 los fans afuera de la carcel con carteles
D[6] = (g, t) => { g.degradado(0, 500, R('#2a3a6a', '#5a6a9a', '#a08aa0', '#e0a080')); g.rect(0, 300, W, 220, [80, 76, 70]); for (let x = 0; x < W; x += 30) g.rect(x, 290, 4, 30, [40, 40, 44]); for (let x = 0; x < W; x += 8) g.disco(x, 290, 6, 6, [90, 90, 96], 0.7); g.degradado(500, H, R('#2a2622', '#3a342e', '#4a423a')); for (let i = 0; i < 16; i++) { const x = (i * 71 + 30) % W, y = 560 + (i % 4) * 110; gente(g, x, y + 150, 210 + (i % 4) * 30, t * 0.6 + i, {pose: 'quieto', fase: i}); if (i % 2 === 0) { const sy = y - 40 + Math.sin(t * 4 + i) * 10; g.linea(x, sy + 30, x, y, MADERA[2], 4); g.rect(x - 52, sy - 26, 104, 64, [240, 236, 220]); g.rect(x - 40, sy - 10, 80, 8, [200, 30, 30]); g.rect(x - 40, sy + 8, 58, 8, [20, 20, 20]); } } };
// 7 desde adentro sigue sacando musica: microfono, ondas y luz roja de grabacion
D[7] = (g, t) => { g.degradado(0, H, R('#050308', '#0e0814', '#1a0e22', '#0e0814')); for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.rect(x + 2, y + 2, 36, 36, [22, 14, 28], 0.6); g.luz(270, 420, 300, [180, 60, 255], 0.25); microfono(g, t, 270, 380, 260); for (let k = 0; k < 4; k++) { const r = ((t * 120 + k * 70) % 280) + 60; for (let a = -0.9; a < 0.9; a += 0.02) { g.set(270 + Math.cos(a) * r, 380 + Math.sin(a) * r, [255, 200, 255], 0.6 * (1 - r / 340)); g.set(270 - Math.cos(a) * r, 380 + Math.sin(a) * r, [255, 200, 255], 0.6 * (1 - r / 340)); } } if (Math.sin(t * 3) > 0) g.luz(460, 120, 30, [255, 30, 30], 0.9); g.disco(460, 120, 8, 8, [255, 60, 60]); };
// 8 se abre el porton: luz del amanecer y la silueta camina hacia afuera
D[8] = (g, t) => { const v = cl(t / 2.5); g.degradado(0, H, R('#1a1008', '#6a3a14', '#e08a30', '#ffd080', '#fff4d0')); g.luz(270, 420, 500, [255, 230, 160], 0.5); const ab = v * 200; g.rect(0, 0, 270 - ab, H, [30, 32, 36]); g.rect(270 + ab, 0, 270 - ab, H, [30, 32, 36]); for (let x = 0; x < 270 - ab; x += 30) g.rect(x + 8, 0, 6, H, [56, 60, 66]); for (let x = 270 + ab; x < W; x += 30) g.rect(x + 8, 0, 6, H, [56, 60, 66]); persona(g, 270, 900 - v * 120, 300 - v * 80, t, {sombra: true}); };
// 9 el estreno: disco de oro girando y luces de concierto
D[9] = (g, t) => { g.degradado(0, H, R('#020206', '#0a0614', '#140a24', '#0a0614')); for (let k = 0; k < 5; k++) { const a = Math.sin(t * 1.2 + k) * 0.5 + (k - 2) * 0.25; for (let i = 0; i < 26; i++) g.linea(270, 980, 270 + Math.sin(a + (i - 13) * 0.004) * 1100, 980 - Math.cos(a + (i - 13) * 0.004) * 1100, k % 2 ? [255, 200, 80] : [200, 80, 255], 1, 0.05); } const r = 170; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x, y); if (q > r) continue; const ang = Math.atan2(y, x) + t * 3; const surco = q > 60 && Math.floor(q / 6) % 2 === 0; g.set(270 + x, 420 + y, q < 58 ? (q < 8 ? [10, 8, 6] : g.tono(ORO, 0.5 + Math.cos(ang) * 0.3, x, y)) : g.tono(ORO, cl(0.35 + Math.cos(ang * 2) * 0.35 + (surco ? 0.1 : 0)), x, y)); } for (let i = 0; i < 18; i++) { const x = i * 32 + 10; gente(g, x, 1010, 220, t * 0.6 + i, {pose: 'quieto', sombra: true}); g.linea(x, 830, x + Math.sin(t * 4 + i) * 20, 760, [10, 8, 14], 10); } };
// 10 la ficha del caso: sello verde de LIBERADO
D[10] = (g, t) => { ficha(g, t, cl((t - 0.5) / 0.4)); };

export const TEMAS14 = {
  anuel2016: {planos: D, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}, {s: 'APR 3 2016', y: 680, size: 30, desde: 0.2, color: '#111111'}],
    1: [{s: 'SAN JUAN, PR', y: 170, size: 34, desde: 0.3, color: '#ff7ad8'}],
    3: [{s: '3 GUNS', y: 160, size: 44, desde: 0.3, color: '#ffffff'}, {s: '152 ROUNDS', y: 230, size: 34, desde: 1.4, color: '#ff4040'}],
    4: [{s: 'ASKED: 18 MO', y: 150, size: 30, desde: 0.2, color: '#ffffff'}, {s: 'GOT: 30 MO', y: 220, size: 40, desde: 1.2, color: '#ff4040'}],
    6: [{s: '#FREEANUEL', y: 150, size: 40, desde: 0.2, color: '#ffffff'}],
    8: [{s: 'JULY 17 2018', y: 160, size: 38, desde: 0.4, color: '#ffffff'}],
    9: [{s: 'SAME DAY', y: 150, size: 44, desde: 0.2, color: '#ffd84a'}, {s: 'NEW ALBUM', y: 700, size: 40, desde: 0.6, color: '#ffffff'}],
    10: [{s: 'RELEASED', y: 690, size: 42, desde: 0.7, color: '#1e9a48'}],
  }},
};
