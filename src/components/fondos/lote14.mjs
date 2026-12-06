// Lote 14 (serie Urban Files): la historia del trapero que salio de prision el mismo dia que estreno su disco.
// Estilo ficha policial (pared de estaturas, placa, flash, sellos rojos). Pixel art animado, sin fotos ni caras reales.
import {W, H, hs, cl, mix, R, ruido, persona, palmera, lienzo} from './olmecas.mjs';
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
  busto(g, 0, 175, 340, 84, {}); g.rect(50, 490, 250, 50, PAPEL[2]); g.rect(270, 230, 30, 260, PAPEL[2]); g.rect(50, 230, 30, 260, PAPEL[2]);
  for (let j = 0; j < 9; j++) g.rect(300, 250 + j * 26, 160 - (j % 3) * 30, 6, [90, 80, 60]);
  for (let j = 0; j < 3; j++) g.rect(80, 680 + j * 26, 380 - (j % 2) * 80, 6, [90, 80, 60]);
  if (k > 0) sello(g, 100, 525, 440, 640, cl(k), [30, 160, 70]);
};


// ---------------------------------------------------------------- personaje detallado (trapero generico, no es retrato de nadie)
const PIEL_T = R('#3a2216', '#6a4430', '#9a6a4c', '#c4906a', '#e0b08a', '#f4d0ac'); // piel clara
const PELO = R('#050405', '#0e0b0c', '#1c1618', '#2e2628');
const HOODIE = R('#060608', '#101014', '#1c1c22', '#2a2a32', '#3a3a44');
const TATU = [34, 40, 60];
// busto de frente: cabeza con volumen, ojos, cejas, barba tramada, pelo en degradado, orejas, cuello, sudadera y cadena de oro
// s = ancho de la cabeza; (cx, cy) = centro de la cabeza; mira: -1..1 (ojos a los lados); parpadeo por tiempo
const PIEL_O = R('#140a06', '#2a170e', '#432818', '#5e3a24', '#7a5034', '#946a48'); // piel oscura
const PIEL_C = R('#2e1a10', '#5a3a24', '#86593c', '#ad7a56', '#c99a72', '#e0b890'); // piel canela
// looks de personas publicas, en pixel art por rasgos conocidos (no son fotos)
const ANUEL = {cara: {ancho: 1, alto: 1.02, mandibula: 0.55, ojo: 0.9, sep: 1, nariz: 1.1, ceja: 1}, pelo: 'rizoCorto', gafas: true, barba: 'llena', tatuajes: true, plata: true, estampado: true, liso: true, uniforme: R('#1e0a06', '#3a140c', '#5a2014', '#74301c', '#8a4026')};
const NAAY = {cara: {ancho: 0.9, alto: 1.06, mandibula: 0.68, ojo: 1.12, sep: 0.96, nariz: 1.3, ceja: 0.75}, piel: PIEL_O, pelo: 'locs', gorro: true, barba: 'chiva', liso: true, plata: true, uniforme: R('#8a8a86', '#b0b0aa', '#d0d0ca', '#e6e6e0', '#f6f6f2')};
const HUAN = {cara: {ancho: 0.94, alto: 1, mandibula: 0.62, ojo: 1.05, sep: 0.94, nariz: 0.95, ceja: 0.9}, piel: PIEL_C, pelo: 'rizos', barba: 'chiva', tatuajes: true, liso: true, plata: true, colgante: true, peloColor: R('#140c06', '#2a1a0e', '#46301a', '#6a4a28'), uniforme: R('#8a8478', '#b0aa9c', '#cec8ba', '#e2ddd0', '#f0ece2')};
const ARCANGEL = {cara: {ancho: 1.1, alto: 1.06, mandibula: 0.38, ojo: 0.95, sep: 1.06, nariz: 1.35, ceja: 1.25}, piel: PIEL_C, pelo: 'calvo', gafas: false, barba: 'larga', tatuajes: true, liso: true, uniforme: R('#04060c', '#0a0e1a', '#141c30', '#1e2a46', '#2a3a5e')};
const KAROL = {cara: {ancho: 1.12, alto: 0.9, mandibula: 0.4, ojo: 0.95, sep: 1.06, nariz: 0.9, ceja: 1, labios: 1.05, labioColor: [200, 110, 110], onda: 1, mechas: 22, rasgado: 0.3}, mujer: true, cadena: false, peloMujer: R('#04203a', '#0a3a6a', '#1460a0', '#2a8ad0', '#60b8f0'), uniforme: R('#1a0a14', '#341428', '#4e1e3c', '#6a2a52', '#883a6a')};
const ARCOIRIS = [[230, 40, 60], [250, 140, 30], [250, 220, 50], [60, 200, 90], [50, 140, 240], [150, 70, 220]];
const BLAZER = R('#a8a49c', '#c8c4bc', '#dedad2', '#eeebe4', '#faf8f4');
const busto = (g, t, cx, cy, s, {mira = 0, serio = true, audifonos = false, uniforme = null, cadena = true, arcoiris = false, traje = false, mujer = false, peloMujer = R('#140a06', '#2a160c', '#4a2a16', '#6a4022', '#8a5a30'), piel = PIEL_T, pelo = 'fade', gafas = false, gorro = false, barba = 'corta', estampado = false, liso = false, colgante = false, plata = false, tatuajes = false, flequillo = false, peloColor = PELO, sinBrazos = false, gesto = null, cara = {}, cuelloAlto = false, aros = false, tatuCara = false, capucha = false, camisa = null, pin = false, tatuCuello = true, aretes = true, viejo = false, policia = false, labios = false} = {}) => {
  const C = {ancho: 1, alto: 1, mandibula: 0.55, ojo: 1, sep: 1, nariz: 1, ceja: 1, labios: 1, labioColor: [190, 40, 70], onda: 0, mechas: 40, rasgado: 0, ...cara};
  const MARCO = gafas === 'negras' || gafas === 'oscuras' ? [20, 20, 24] : gafas === 'espejo' ? [196, 198, 206] : [240, 236, 226], LENTE = gafas === 'negras' ? [30, 34, 44] : gafas === 'espejo' ? [150, 160, 178] : [214, 150, 96];
  const PIEL_T = piel, PELO = peloColor;
  const rx = s * 0.5 * C.ancho, ry = s * 0.64 * C.alto;
  const ropa = uniforme ?? HOODIE;
  // hombros y torso
  if (mujer) { // silueta femenina con proporciones reales: brazos, hombros finos, busto natural y cintura
    if (!sinBrazos) for (const k of [-1, 1]) poli(g, [[cx + k * s * 0.62, cy + s * 0.7], [cx + k * s * 0.98, cy + s * 0.86], [cx + k * s * 1.02, cy + s * 1.6], [cx + k * s * 0.96, cy + s * 2.3], [cx + k * s * 0.76, cy + s * 2.3], [cx + k * s * 0.78, cy + s * 1.2]], (px, py) => g.tono(cuelloAlto ? BLAZER : PIEL_T, cl(0.55 - k * 0.15 - Math.abs(px - cx - k * s * 0.88) / s * 0.8), px, py));
    const contorno = (y) => { const v = (y - cy) / s; return v < 0.95 ? 0.7 : v < 1.45 ? 0.74 + Math.sin((v - 0.95) / 0.5 * Math.PI) * 0.04 : v < 1.95 ? 0.74 - (v - 1.45) * 0.3 : 0.59 + (v - 1.95) * 0.35; };
    for (let y = Math.floor(cy + s * 0.9); y < cy + s * 2.3; y++) { const w = contorno(y) * s; for (let x = Math.floor(cx - w); x <= cx + w; x++) { const u = (x - cx) / w, v = (y - cy) / s; let l = 0.55 - u * 0.25 + (ruido(x / 9, y / 9) - 0.5) * 0.08; for (const k of [-1, 1]) { const d = ((u - k * 0.42) ** 2) / 0.09 + ((v - 1.22) ** 2) / 0.07; if (d < 1) l += (1 - d) * 0.18 - (v > 1.3 ? (v - 1.3) * 1.4 * (1 - d) : 0); } g.set(x, y, cuelloAlto && Math.abs(u) > 0.5 - (v - 0.9) * 0.08 ? g.tono(BLAZER, cl(0.6 - u * 0.2), x, y) : g.tono(ropa, cl(l), x, y)); if (cuelloAlto && Math.abs(Math.abs(u) - (0.5 - (v - 0.9) * 0.08)) < 0.02) g.set(x, y, BLAZER[0]); } }
    for (let y = Math.floor(cy + s * 1.85); y < cy + s * 2.3; y++) { const w = contorno(y) * s; g.set(cx - w, y, ropa[0]); g.set(cx + w, y, ropa[0]); }
  } else {
  const ho = 1; poli(g, [[cx - s * 1.5 * ho, cy + s * 2.2], [cx - s * 1.38 * ho, cy + s * 1.05], [cx - s * 0.9 * ho, cy + s * 0.72], [cx - s * 0.26, cy + s * 0.62], [cx + s * 0.26, cy + s * 0.62], [cx + s * 0.9 * ho, cy + s * 0.72], [cx + s * 1.38 * ho, cy + s * 1.05], [cx + s * 1.5 * ho, cy + s * 2.2]], (px, py) => { const c = g.tono(ropa, cl(0.62 - (px - cx) / s * 0.22 - (py - cy - s * 0.7) / s * 0.18 + (ruido(px / 7, py / 7) - 0.5) * 0.12), px, py); if (!estampado) return c; const gx = (px - cx) / (s * 0.24) + 10, gy = (py - cy) / (s * 0.24) + 10, fx = gx - Math.floor(gx), fy = gy - Math.floor(gy); if (fx < 0.07 || fy < 0.07) return [Math.round(c[0] * 0.55 + 60), Math.round(c[1] * 0.5 + 14), Math.round(c[2] * 0.5 + 10)]; const d = Math.abs(fx - 0.5) + Math.abs(fy - 0.5); return d < 0.2 && d > 0.1 ? [Math.min(255, c[0] + 120), Math.min(255, c[1] + 96), Math.min(255, c[2] + 60)] : c; });
  // pliegues y contorno de la sudadera
  for (const k of [-1, 1]) { g.linea(cx + k * s * 0.62, cy + s * 0.9, cx + k * s * 0.82, cy + s * 2.2, ropa[0], 3, 0.7); g.linea(cx + k * s * 1.38, cy + s * 1.05, cx + k * s * 1.5, cy + s * 2.2, ropa[0], 4); }
  }
  if (camisa && !mujer) { poli(g, [[cx - s * 0.3, cy + s * 0.62], [cx + s * 0.3, cy + s * 0.62], [cx + s * 0.1, cy + s * 1.5], [cx - s * 0.1, cy + s * 1.5]], (px, py) => g.tono(R(...[0.55, 0.75, 0.9, 1].map((f) => '#' + camisa.map((c) => Math.round(c * f).toString(16).padStart(2, '0')).join(''))), cl(0.7 - (px - cx) / s * 0.4), px, py)); for (const k of [-1, 1]) { poli(g, [[cx + k * s * 0.3, cy + s * 0.62], [cx + k * s * 0.1, cy + s * 0.66], [cx + k * s * 0.2, cy + s * 0.9]], camisa.map((c) => Math.round(c * 0.8))); g.linea(cx + k * s * 0.3, cy + s * 0.62, cx + k * s * 0.1, cy + s * 1.5, ropa[0], 3); } }
  if (policia && !mujer) { const AZ = [74, 156, 226]; poli(g, [[cx - s * 0.34, cy + s * 0.62], [cx + s * 0.34, cy + s * 0.62], [cx + s * 0.14, cy + s * 1.45], [cx - s * 0.14, cy + s * 1.45]], (px, py) => g.tono(R('#2a6aa8', '#3a86c8', '#4a9ce2', '#6ab4f0'), cl(0.62 - (px - cx) / s * 0.4), px, py)); for (const k of [-1, 1]) { g.linea(cx + k * s * 0.34, cy + s * 0.62, cx + k * s * 0.14, cy + s * 1.45, ropa[0], 4); g.linea(cx + k * s * 0.14, cy + s * 1.45, cx + k * s * 0.1, cy + s * 2.2, [120, 124, 136], 2, 0.8); } g.linea(cx - s * 0.08, cy + s * 0.66, cx + s * 0.02, cy + s * 1.2, [20, 20, 24], 2); g.rect(cx - s * 0.06, cy + s * 1.2, s * 0.16, s * 0.22, [24, 40, 80]); g.rect(cx - s * 0.04, cy + s * 1.23, s * 0.12, s * 0.06, [200, 220, 255]); g.disco(cx + s * 0.02, cy + s * 1.35, s * 0.03, s * 0.03, PIEL_T[3]);
    const F = {P: ['11110', '10001', '11110', '10000', '10000'], O: ['01110', '10001', '10001', '10001', '01110'], L: ['10000', '10000', '10000', '10000', '11111'], I: ['111', '010', '010', '010', '111'], C: ['01111', '10000', '10000', '10000', '01111'], A: ['01110', '10001', '11111', '10001', '10001']}; const q = Math.max(2, Math.round(s * 0.022)); let lx = cx + s * 0.27; const ly = cy + s * 1.0; for (const ch of 'POLICIA') { const m = F[ch]; for (let j = 0; j < 5; j++) for (let i = 0; i < m[j].length; i++) if (m[j][i] === '1') g.rect(lx + i * q, ly + j * q, q, q, [240, 242, 246]); lx += (m[0].length + 1) * q; } for (let k = 0; k < 3; k++) g.linea(lx + k * q * 2.2, ly + q * 5, lx + q * 2 + k * q * 2.2, ly, [240, 242, 246], Math.max(2, q * 0.8)); }
  if (mujer && cuelloAlto) { const hb = sinBrazos ? 0.8 : 1.05; poli(g, [[cx - s * hb, cy + s * 0.98], [cx - s * 0.7, cy + s * 0.68], [cx + s * 0.7, cy + s * 0.68], [cx + s * hb, cy + s * 0.98], [cx + s * 0.7, cy + s * 0.98], [cx - s * 0.7, cy + s * 0.98]], (px, py) => Math.abs(px - cx) > s * 0.36 ? g.tono(BLAZER, cl(0.62 - (px - cx) / s * 0.15), px, py) : g.tono(ropa, cl(0.6 - (px - cx) / s * 0.2), px, py)); g.rect(cx - s * 0.36, cy + s * 0.68, s * 0.72, s * 0.32, ropa[2]); g.rect(cx - s * 0.2, cy + ry * 0.8, s * 0.4, s * 0.68 - ry * 0.8 + s * 0.04, ropa[3]); g.rect(cx - s * 0.2, cy + ry * 0.8, s * 0.4, 3, ropa[4]); for (let k = 1; k < 3; k++) g.rect(cx - s * 0.2, cy + ry * 0.8 + k * s * 0.07, s * 0.4, 2, ropa[1], 0.6); for (const k of [-1, 1]) g.linea(cx + k * s * 0.36, cy + s * 0.7, cx + k * s * 0.38, cy + s * 1.0, BLAZER[0], 2); } else
  if (mujer) { const hb = sinBrazos ? 0.8 : 1.05; poli(g, [[cx - s * hb, cy + s * 0.98], [cx - s * 0.7, cy + s * 0.68], [cx + s * 0.7, cy + s * 0.68], [cx + s * hb, cy + s * 0.98], [cx, cy + s * 1.12]], (px, py) => g.tono(PIEL_T, cl(0.62 - (px - cx) / s * 0.15 - (py - cy - s * 0.7) / s * 0.4), px, py)); for (const k of [-1, 1]) g.linea(cx + k * s * 0.12, cy + s * 0.8, cx + k * s * 0.55, cy + s * 0.76, PIEL_T[2], 2, 0.8); for (let a = 0.5; a < Math.PI - 0.5; a += 0.05) g.set(Math.round(cx + Math.cos(a) * s * 0.3), Math.round(cy + s * 0.62 + Math.sin(a) * s * 0.36), ORO[4]); g.disco(cx, cy + s * 0.98, 4, 4, ORO[4]); } else
  if (traje) { poli(g, [[cx - s * 0.3, cy + s * 0.62], [cx + s * 0.3, cy + s * 0.62], [cx, cy + s * 1.5]], [230, 230, 226]); poli(g, [[cx - s * 0.06, cy + s * 0.7], [cx + s * 0.06, cy + s * 0.7], [cx + s * 0.08, cy + s * 1.4], [cx, cy + s * 1.5], [cx - s * 0.08, cy + s * 1.4]], [120, 20, 30]); } else
  if (!uniforme || capucha) { // capucha detras del cuello y cordones
    poli(g, [[cx - s * 0.72, cy + s * 0.78], [cx - s * 0.5, cy + s * 0.5], [cx + s * 0.5, cy + s * 0.5], [cx + s * 0.72, cy + s * 0.78], [cx + s * 0.3, cy + s * 0.95], [cx - s * 0.3, cy + s * 0.95]], (px, py) => g.tono(ropa, 0.35 + (py - cy - s * 0.5) / s * 0.3, px, py));
    for (const k of [-1, 1]) { g.linea(cx + k * s * 0.18, cy + s * 0.92, cx + k * s * 0.2, cy + s * 1.55, [210, 210, 214], 3); g.rect(cx + k * s * 0.2 - 3, cy + s * 1.55, 6, 10, [170, 170, 176]); }
  } else if (!liso) { g.rect(cx - s * 0.04, cy + s * 0.95, s * 0.08, s * 1.2, ropa[1]); for (let k = 0; k < 4; k++) g.disco(cx, cy + s * (1.05 + k * 0.3), 4, 4, ropa[0]); }
  // cuello con sombra de la barbilla
  g.rect(cx - s * 0.24, cy + s * 0.38, s * 0.48, s * 0.4, PIEL_T[2]);
  for (let y = cy + s * 0.38; y < cy + s * 0.56; y++) for (let x = cx - s * 0.24; x < cx + s * 0.24; x++) if (hs(x, y) > 0.35) g.set(x, y, PIEL_T[1]);
  // tatuajes en el cuello (lineas finas)
  if (tatuCuello) g.linea(cx + s * 0.1, cy + s * 0.5, cx + s * 0.2, cy + s * 0.68, TATU, 2, 0.8); if (tatuCuello) g.linea(cx + s * 0.06, cy + s * 0.6, cx + s * 0.18, cy + s * 0.58, TATU, 2, 0.8); if (tatuCuello) g.disco(cx - s * 0.14, cy + s * 0.6, s * 0.035, s * 0.035, TATU, 0.8);
  if (tatuajes) { for (let k = 0; k < 7; k++) { const a = hs(k, 41), b2 = hs(k, 42); g.linea(cx + (a - 0.5) * s * 0.44, cy + s * (0.42 + b2 * 0.2), cx + (hs(k, 43) - 0.5) * s * 0.44, cy + s * (0.5 + hs(k, 44) * 0.24), TATU, 2, 0.85); } g.disco(cx, cy + s * 0.6, s * 0.08, s * 0.07, TATU, 0.55); g.disco(cx - s * 0.03, cy + s * 0.58, s * 0.02, s * 0.015, PIEL_T[3], 0.6); g.disco(cx + s * 0.03, cy + s * 0.58, s * 0.02, s * 0.015, PIEL_T[3], 0.6); }
  // cadena de oro
  const MET = plata ? R('#3a3a40', '#6a6a74', '#a0a0aa', '#d0d0d8', '#ffffff') : ORO; if (cadena) for (let a = 0.15; a < Math.PI - 0.15; a += 0.07) { const x = cx + Math.cos(a) * s * 0.42, y = cy + s * 0.62 + Math.sin(a) * s * 0.42; g.disco(x, y, plata ? 5 : 4, plata ? 4 : 3, MET[Math.sin(a * 9 + t * 4) > 0.6 ? 4 : 3]); g.set(x - 1, y - 1, MET[1]); }
  if (colgante) { const px = cx, py = cy + s * 1.1, u = Math.max(2, Math.round(s * 0.028)); g.rect(px - u * 6, py - u * 4, u * 12, u * 11, MET[2]); g.rect(px - u * 5, py - u * 3, u * 10, u * 9, MET[1]); const D6 = ['111', '100', '111', '101', '111'], D2 = ['111', '001', '111', '100', '111']; [D6, D2].forEach((d, n) => d.forEach((f, j) => [...f].forEach((c, i) => { if (c === '1') g.rect(px - u * 4 + n * u * 4 + i * u, py - u * 2 + j * u * 1.4, u, u * 1.4, MET[4]); }))); if (Math.sin(t * 5) > 0.7) g.luz(px + u * 3, py - u * 2, u * 6, [255, 255, 255], 0.7); }
  if (mujer) { // melena larga detras de la cabeza, cae sobre los hombros
    for (let y = Math.floor(cy - s * 0.75); y < cy + s * 1.35; y++) for (let x = Math.floor(cx - s * 0.78); x <= cx + s * 0.78; x++) {
      const v = (y - cy) / s, u = (x - cx) / s, ancho = (v < 0 ? 0.66 * Math.sqrt(Math.max(0, 1 - (v / 0.75) ** 2)) + 0.06 : 0.72 - Math.max(0, v - 0.6) * 0.3) + (v > 0 ? Math.sin(v * 12) * C.onda * 0.08 + C.onda * 0.08 : 0);
      if (Math.abs(u) > ancho) continue;
      if (cuelloAlto && v > 0.5 && Math.abs(u) < 0.36 + (v - 0.5) * 0.05) continue;
      const mecha = Math.sin(u * C.mechas + v * 6 + Math.sin(v * 9 + t) * 0.6 + Math.sin(v * 16) * C.onda * 6);
      g.set(x, y, g.tono(peloMujer, cl(0.45 - u * 0.5 + mecha * 0.18 - Math.max(0, v - 0.8) * 0.3), x, y));
    }
  }
  if (pelo === 'locs') for (let i = -9; i <= 9; i++) { const x0 = cx + i * s * 0.075, largo = s * (0.95 + hs(i, 51) * 0.45); for (let y = cy - ry * 0.5; y < cy + largo; y += 2) { const x = x0 + Math.sin((y - cy) / s * 5 + i) * s * 0.03 + Math.sign(i) * Math.max(0, (y - cy) / s) * s * 0.12; g.rect(x - s * 0.03, y, s * 0.06, 3, g.tono(PELO, cl(0.45 + Math.sin(y * 0.5 + i) * 0.2 - Math.abs(i) * 0.02), x, y)); } }
  if (pelo === 'rizos') for (let y = Math.floor(cy - ry - s * 0.05); y < cy + s * 1.0; y += 3) for (let x = Math.floor(cx - s * 0.78); x <= cx + s * 0.78; x += 3) { const u = (x - cx) / (s * 0.78 + Math.max(0, y - cy) * 0.12), v = (y - cy - s * 0.2) / (s * 0.9); if (u * u + v * v > 1 || hs(x, y) > 0.92 || (y > cy + ry * 0.55 && Math.abs(x - cx) < s * 0.42)) continue; const r = 2 + hs(x, y + 1) * 3; g.disco(x, y, r, r, g.tono(PELO, cl(0.5 - u * 0.3 + (hs(y, x) - 0.5) * 0.6), x, y)); }
  // orejas
  if (!mujer && pelo !== 'rizos') for (const k of [-1, 1]) { if (!aretes) { g.bola(cx + k * rx * 0.98, cy + s * 0.02, s * 0.09, s * 0.15, PIEL_T, -k * 0.6, -0.4); continue; } g.bola(cx + k * rx * 0.98, cy + s * 0.02, s * 0.09, s * 0.15, PIEL_T, -k * 0.6, -0.4); g.disco(cx + k * rx * 0.98, cy + s * 0.12, 3, 3, ORO[4]); }
  // cabeza con luz lateral (llave desde la izquierda) y relleno frio
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const ancho = v > 0.35 ? 1 - (v - 0.35) * C.mandibula : 1; // mandibula mas estrecha
    if (u * u / (ancho * ancho) + v * v > 1) continue;
    const q = u * u / (ancho * ancho) + v * v;
    let luz = 0.62 - u * 0.32 - v * 0.1 + Math.sqrt(Math.max(0, 1 - q)) * 0.2;
    luz -= Math.exp(-((u + 0.38) ** 2 + (v + 0.12) ** 2) / 0.02) * 0.25 + Math.exp(-((u - 0.38) ** 2 + (v + 0.12) ** 2) / 0.02) * 0.25; // cuencas
    luz -= Math.exp(-((u - 0.1) ** 2 / 0.006 + (v - 0.18) ** 2 / 0.03)) * 0.25; // sombra de la nariz
    g.set(x, y, q > 0.9 ? PIEL_T[0] : g.tono(PIEL_T, cl(luz), x, y));
  }
  // pelo: fade corto con volumen arriba (en ella: flequillo y raya al medio)
  if (mujer) { for (let y = Math.floor(cy - ry - s * 0.06); y < cy - ry * 0.3; y++) for (let x = Math.floor(cx - rx * 1.06); x <= cx + rx * 1.06; x++) { const u = (x - cx) / (rx * 1.06), v = (y - (cy - ry * 0.3)) / (ry * 0.8); const lado = Math.abs(u) > 0.08 + (y - (cy - ry)) / ry * 0.9; if (u * u + v * v <= 1 && (lado || y < cy - ry * 0.75)) g.set(x, y, g.tono(peloMujer, cl(0.5 - u * 0.4 + Math.sin(u * 30) * 0.12), x, y)); } } else if (pelo === 'calvo') { for (let y = Math.floor(cy - ry * 0.95); y < cy - ry * 0.4; y++) for (let x = Math.floor(cx - rx * 0.7); x <= cx + rx * 0.2; x++) { const u = (x - cx + rx * 0.25) / (rx * 0.45), v = (y - cy + ry * 0.72) / (ry * 0.22), d = u * u + v * v; if (d < 1) g.set(x, y, PIEL_T[5], (1 - d) * 0.55); } for (const k of [-1, 1]) for (let y = cy - ry * 0.35; y < cy + ry * 0.1; y++) for (let x = cx + k * rx * 0.9; Math.abs(x - cx) < rx * 1.0; x += k) if (hs(x, y) > 0.7) g.set(x, y, PELO[1], 0.5); } else {
  if (pelo === 'copete') { // peinado hacia atras: frente descubierta, rulo alto sobre la frente y mechones que suben y se van hacia los lados
    const fr = (x) => { const u = (x - cx) / rx; const a = Math.min(1, Math.abs(u)), t2 = cl((a - 0.62) / 0.36); return cy - ry * 0.8 + u * u * ry * 0.12 + t2 * t2 * (3 - 2 * t2) * ry * 0.62; };
    const dentro = (x, y) => { const u = (x - cx) / (rx * 1.12), v = (y - (cy - ry * 0.66)) / (ry * 0.76); return u * u + v * v <= 1 && y <= fr(x); };
    for (let y = Math.floor(cy - ry * 1.5); y < cy - ry * 0.1; y++) for (let x = Math.floor(cx - rx * 1.25); x <= cx + rx * 1.25; x++) { if (!dentro(x, y)) continue; const u = (x - cx) / rx, d = (fr(x) - y) / (ry * 0.22); const rulo = d < 1 ? 0.22 * Math.sin(d * Math.PI) - (d < 0.18 ? 0.25 : 0) : 0; g.set(x, y, g.tono(PELO, cl(0.58 - u * 0.15 + rulo + (ruido(x / 4, y / 4) - 0.5) * 0.12), x, y)); }
    for (let i = 0; i < 110; i++) { const u0 = hs(i, 61) * 1.7 - 0.85; let x = cx + u0 * rx, y = fr(x) - 3 - hs(i, 64) * ry * 0.1; const c = hs(i, 62) > 0.55 ? PELO[4] ?? PELO[3] : PELO[1]; for (let k = 0; k < 22; k++) { const ang = -Math.PI / 2 + u0 * (0.5 + k * 0.08); const nx = x + Math.cos(ang) * s * 0.025, ny = y + Math.sin(ang) * s * 0.025; if (!dentro(nx, ny)) break; g.linea(x, y, nx, ny, c, 1, 0.35); x = nx; y = ny; } }
    for (let y = Math.floor(cy - ry * 1.45); y < cy - ry * 0.1; y++) for (let x = Math.floor(cx - rx * 1.15); x <= cx + rx * 1.15; x++) if (dentro(x, y) && (!dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1))) g.set(x, y, PELO[0], 0.8);
    for (let x = cx - rx * 0.84; x <= cx + rx * 0.84; x++) { const y0 = fr(x); g.set(x, y0 + 1, PIEL_T[1], 0.6); g.set(x, y0 + 2, PIEL_T[1], 0.3); } } else
  if (pelo === 'rizado') { const fr = (x) => cy - ry * 0.52 + ((x - cx) / rx) ** 2 * ry * 0.12; const dentro = (x, y) => { const u = (x - cx) / (rx * 1.22), v = (y - (cy - ry * 0.6)) / (ry * 0.78); const bump = (ruido(x / 9, y / 9) - 0.5) * 0.22; if (u * u + v * v > 1 + bump) return false; if (Math.abs(x - cx) < rx * 0.9 && y > fr(x)) return false; if (Math.abs(x - cx) >= rx * 0.9 && y > cy - ry * 0.05) return false; return true; }; for (let y = Math.floor(cy - ry * 1.45); y < cy; y++) for (let x = Math.floor(cx - rx * 1.3); x <= cx + rx * 1.3; x++) if (dentro(x, y)) g.set(x, y, g.tono(PELO, cl(0.28 - (x - cx) / rx * 0.12 + (ruido(x / 3, y / 3) - 0.5) * 0.35), x, y)); for (let i = 0; i < 340; i++) { const x = cx + (hs(i, 91) * 2 - 1) * rx * 1.25, y = cy - ry * 1.45 + hs(i, 92) * ry * 1.4; if (!dentro(x, y)) continue; const r = s * (0.022 + hs(i, 93) * 0.018); for (let a = 0; a < Math.PI * 1.6; a += 0.35) g.set(x + Math.cos(a + i) * r, y + Math.sin(a + i) * r, hs(i, 94) > 0.4 ? PELO[2] : PELO[3] ?? PELO[2], 0.85); } for (let x = cx - rx * 0.8; x <= cx + rx * 0.8; x += 2) { const y0 = fr(x); if (hs(x, 96) > 0.35) g.disco(x, y0 + 1, 2.5, 2 + hs(x, 97) * 3, PELO[0]); } } else
  if (pelo === 'lineup' || pelo === 'rizoLineup' || pelo === 'rapado') { const frente = (u) => cy - ry * 0.64 + Math.pow(Math.abs(u), 4) * ry * 0.4; for (let y = Math.floor(cy - ry * 1.06); y < cy - ry * 0.2; y++) for (let x = Math.floor(cx - rx * 1.03); x <= cx + rx * 1.03; x++) { const u = (x - cx) / (rx * 1.03), v = (y - cy) / (ry * 1.04); if (u * u + v * v > 1 || y > frente(u)) continue; g.set(x, y, g.tono(PELO, cl((Math.abs(u) > 0.82 ? 0.62 : 0.4) + (ruido(x / 3, y / 3) - 0.5) * 0.3), x, y), pelo === 'rapado' ? (hs(x, y) > 0.3 ? 0.62 : 0.3) : Math.abs(u) > 0.82 ? 0.75 : 1); } if (pelo === 'rizoLineup') { for (let y = cy - ry * 1.04; y < cy - ry * 0.62; y += 3) for (let x = cx - rx * 0.9; x <= cx + rx * 0.9; x += 3) { const u = (x - cx) / (rx * 1.03), v = (y - cy) / (ry * 1.04); if (u * u + v * v > 0.92 || y > frente(u) - 2) continue; g.disco(x + hs(x, y) * 2, y, 2, 2, hs(x, y + 3) > 0.5 ? PELO[0] : PELO[3], 0.9); } } else if (pelo === 'lineup') for (let i = 0; i < 260; i++) { const u = (hs(i, 71) * 2 - 1) * 0.86, x = cx + u * rx, yTop = cy - ry * Math.sqrt(Math.max(0, 1 - u * u)) * 1.0, y = yTop + hs(i, 72) * (frente(u) - yTop) * 0.92, l = s * (0.035 + hs(i, 73) * 0.03); g.linea(x, y, x + u * s * 0.02, Math.min(frente(u) - 1, y + l), hs(i, 74) > 0.5 ? PELO[0] : PELO[3], 2, 0.9); } for (let x = -rx * 0.8; x <= rx * 0.8; x += 3) { const u = x / rx, y0 = frente(u); g.rect(cx + x, y0 - 2, 2, 3 + hs(x, 75) * 3, PELO[0]); } } else {
  for (let y = Math.floor(cy - ry - s * 0.08); y < cy - ry * 0.35; y++) for (let x = Math.floor(cx - rx * 1.02); x <= cx + rx * 1.02; x++) {
    const u = (x - cx) / (rx * 1.02), v = (y - (cy - ry * 0.35)) / (ry * 0.74);
    if (u * u + v * v > 1) continue;
    const borde = v > 0.86 && Math.abs(u) < 0.62;
    if (borde && hs(x, y) > 0.5) continue; // linea del pelo irregular
    if (arcoiris) { const c = ARCOIRIS[Math.min(5, Math.max(0, Math.floor((u + 1) / 2 * 6)))]; const k = 0.6 + (ruido(x / 3, y / 3) - 0.5) * 0.5 - (v + 1) * 0.1; g.set(x, y, c.map((n) => Math.round(n * k))); } else
    g.set(x, y, g.tono(PELO, cl(0.5 - u * 0.4 + (ruido(x / 3, y / 3) - 0.5) * 0.6), x, y));
  }
  for (const k of [-1, 1]) for (let y = cy - ry * 0.45; y < cy + ry * 0.1; y++) for (let x = cx + k * rx * 0.86; Math.abs(x - cx) < rx * 1.0; x += k) if (hs(x, y) > 0.55) g.set(x, y, PELO[1], 0.8); // patillas en degradado
  }
  }
  if (pelo === 'rizoCorto') { for (let y = Math.floor(cy - ry - s * 0.1); y < cy - ry * 0.55; y += 3) for (let x = Math.floor(cx - rx * 0.8); x <= cx + rx * 0.8; x += 3) { const u = (x - cx) / (rx * 0.8), v = (y - (cy - ry * 0.55)) / (ry * 0.55); if (u * u + v * v > 1 && v < 0) continue; g.disco(x, y, 3, 3, g.tono(PELO, 0.3 + hs(x, y) * 0.5, x, y)); } for (let i = -4; i <= 4; i++) { const x = cx + i * s * 0.07; g.linea(x, cy - ry * 0.62, x + s * 0.03, cy - ry * 0.5 + hs(i, 61) * s * 0.05, PELO[1], 4); } }
  if (gorro === 'pava') { const PAJA = R('#5a4220', '#8a6a34', '#b8944e', '#d8b874', '#f0dca6'), yb = cy - ry * 0.56; for (let y = Math.floor(cy - ry * 1.28); y < yb; y++) for (let x = Math.floor(cx - rx * 1.0); x <= cx + rx * 1.0; x++) { const u = (x - cx) / (rx * 1.0), v = (y - yb) / (ry * 0.72); if (u * u * (v < -0.6 ? 1.4 : 1) + v * v * 0.5 > 0.5 && v < -0.6) continue; if (Math.abs(u) > 1) continue; const trama = ((x + y) % 4 < 2) !== ((x - y) % 6 < 3); g.set(x, y, g.tono(PAJA, cl(0.62 - u * 0.3 + (trama ? 0.12 : -0.08)), x, y)); } g.rect(cx - rx * 1.0, yb - s * 0.12, rx * 2.0, s * 0.08, [36, 26, 18]); for (let y = Math.floor(yb - s * 0.07); y < yb + s * 0.09; y++) for (let x = Math.floor(cx - rx * 1.85); x <= cx + rx * 1.85; x++) { const u = (x - cx) / (rx * 1.85), v = (y - yb - s * 0.01) / (s * 0.08); if (u * u + v * v > 1) continue; const trama = ((x * 2 + y) % 5 < 2); g.set(x, y, g.tono(PAJA, cl(0.5 - u * 0.25 - v * 0.2 + (trama ? 0.12 : -0.06)), x, y)); } for (let x = -rx * 1.84; x < rx * 1.84; x += 2) g.set(Math.round(cx + x), Math.round(yb + s * 0.01 + s * 0.08 * Math.sqrt(Math.max(0, 1 - (x / (rx * 1.85)) ** 2))), PAJA[0]); } else
  if (gorro) { for (let y = Math.floor(cy - ry - s * 0.14); y < cy - ry * 0.42; y++) for (let x = Math.floor(cx - rx * 1.08); x <= cx + rx * 1.08; x++) { const u = (x - cx) / (rx * 1.08), v = (y - (cy - ry * 0.42)) / (ry * 0.72); if (u * u + v * v > 1) continue; const n = ruido(x / 16, y / 16), c = gorro === 'negra' ? (n > 0.6 ? [34, 34, 40] : [20, 20, 24]) : n > 0.62 ? [70, 66, 62] : n > 0.45 ? [150, 144, 132] : [214, 208, 196]; g.set(x, y, c.map((q) => Math.round(q * (0.85 - u * 0.2)))); } if (gorro === 'negra') { g.disco(cx, cy - ry * 0.4, rx * 1.22, s * 0.1, [10, 10, 12]); g.disco(cx, cy - ry * 0.43, rx * 1.12, s * 0.06, [26, 26, 30]); for (let x = -rx * 1.15; x < rx * 1.15; x += 3) g.set(Math.round(cx + x), Math.round(cy - ry * 0.4 + s * 0.095 * Math.sqrt(Math.max(0, 1 - (x / (rx * 1.22)) ** 2))), [70, 70, 80]); g.disco(cx, cy - ry * 0.82, s * 0.07, s * 0.06, ORO[3]); g.disco(cx, cy - ry * 0.82, s * 0.035, s * 0.03, ORO[1]); } else g.rect(cx - rx * 1.06, cy - ry * 0.5, rx * 2.12, s * 0.07, [120, 114, 104]); }
  if (pelo === 'locs') for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { const x0 = cx + k * rx * (0.78 + j * 0.14); for (let y = cy - ry * 0.45; y < cy + s * (0.85 + j * 0.15); y += 2) { const x = x0 + Math.sin((y - cy) / s * 6 + j) * s * 0.02 + k * Math.max(0, (y - cy) / s) * s * 0.1; g.rect(x - s * 0.03, y, s * 0.06, 3, g.tono(PELO, cl(0.5 + Math.sin(y * 0.5 + j) * 0.2), x, y)); } }
  // cejas gruesas, un poco fruncidas
  for (const k of [-1, 1]) { if (mujer) { g.linea(cx + k * s * 0.1, cy - s * 0.14, cx + k * s * 0.24, cy - s * 0.19, [30, 16, 12], Math.max(2, s * 0.02)); g.linea(cx + k * s * 0.24, cy - s * 0.19, cx + k * s * 0.33, cy - s * 0.15, [30, 16, 12], Math.max(2, s * 0.018)); } else g.linea(cx + k * s * 0.08, cy - s * 0.12 + (serio ? 2 : 0) * C.ceja, cx + k * s * 0.33 * C.sep, cy - s * (0.16 + (C.ceja - 1) * 0.05), PELO[0], Math.max(3, s * 0.06 * C.ceja)); }
  // ojos con parpado y brillo; parpadeo
  const cerrado = (t % 3.2) < 0.12;
  for (const k of [-1, 1]) {
    const ex = cx + k * s * 0.2 * C.sep, ey = cy - s * 0.04;
    if (cerrado || (gesto === 'guino' && k > 0)) { g.linea(ex - s * 0.09, ey, ex + s * 0.09, ey + (gesto === 'guino' ? -s * 0.02 : 0), PIEL_T[0], 3); continue; }
    if (gesto === 'sorpresa') { g.disco(ex, ey, s * 0.1, s * 0.07, [236, 230, 222]); g.disco(ex, ey, s * 0.04, s * 0.045, [30, 18, 12]); g.set(ex - 2, ey - 2, [255, 255, 255]); continue; }
    g.disco(ex, ey, s * 0.095 * C.ojo, s * 0.04 * C.ojo, [226, 220, 210]);
    g.disco(ex + mira * s * 0.04, ey, s * 0.042 * C.ojo, s * 0.04 * C.ojo, [40, 24, 16]);
    g.disco(ex + mira * s * 0.04, ey, s * 0.02, s * 0.02, [6, 4, 4]);
    g.set(ex + mira * s * 0.04 - 2, ey - 2, [255, 255, 255]); g.set(ex + mira * s * 0.04 - 1, ey - 2, [255, 255, 255]);
    g.linea(ex - s * 0.1, ey - s * 0.035, ex + s * 0.1, ey - s * 0.04, PIEL_T[0], 3); // parpado superior
    g.linea(ex - s * 0.07, ey + s * 0.05, ex + s * 0.07, ey + s * 0.05, PIEL_T[1], 1, 0.7); // ojera
  }
  // nariz: puente iluminado, aletas y fosas
  g.linea(cx - s * 0.03, cy - s * 0.02, cx - s * 0.04, cy + s * 0.17, PIEL_T[4], 2, 0.7);
  g.disco(cx, cy + s * 0.2, s * 0.09 * C.nariz, s * 0.05 * C.nariz, PIEL_T[2]); g.disco(cx - s * 0.04 * C.nariz, cy + s * 0.22, s * 0.025, s * 0.015, PIEL_T[0]); g.disco(cx + s * 0.04 * C.nariz, cy + s * 0.22, s * 0.025, s * 0.015, PIEL_T[0]);
  // barba corta tramada y bigote (en ella: pestanas, labios y aretes)
  if (mujer) { for (const k of [-1, 1]) { const ex = cx + k * s * 0.2, ey = cy - s * 0.04; for (let q = -2; q <= 2; q++) g.linea(ex + q * s * 0.035, ey - s * 0.04, ex + q * s * 0.045 + k * 2, ey - s * 0.075, [10, 6, 6], 2); g.disco(cx + k * rx * 1.0, cy + s * 0.2, s * 0.035, s * 0.035, ORO[4]); } for (const k of [-1, 1]) { g.disco(cx + k * s * 0.27, cy + s * 0.12, s * 0.07, s * 0.035, [230, 120, 120], 0.35); g.linea(cx + k * s * 0.29, cy - s * 0.05, cx + k * s * (0.35 + C.rasgado * 0.06), cy - s * (0.09 + C.rasgado * 0.04), [10, 6, 6], 2 + Math.round(C.rasgado * 2)); } g.disco(cx, cy + s * 0.3, s * 0.12 * C.labios, s * 0.05 * C.labios, C.labioColor); g.disco(cx, cy + s * 0.32, s * 0.07, s * 0.018, [255, 170, 190], 0.6); g.linea(cx - s * 0.11 * C.labios, cy + s * 0.3, cx + s * 0.11 * C.labios, cy + s * 0.3, C.labioColor.map((q) => Math.round(q * 0.45)), 2); g.disco(cx - s * 0.03, cy + s * 0.28, s * 0.03, s * 0.012, [230, 140, 160]); } else {
  for (let y = Math.floor(cy + s * 0.18); y < cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry; const ancho = v > 0.35 ? 1 - (v - 0.35) * C.mandibula : 1;
    if (u * u / (ancho * ancho) + v * v > 0.97) continue;
    const zona = (v > 0.36 && (Math.abs(u) > 0.5 ? v > 0.5 : true)) || (v > 0.27 && v < 0.36 && Math.abs(u) < 0.26);
    const boca = Math.abs(u) < 0.24 && v > 0.42 && v < 0.5;
    const zonaB = (barba === 'llena' || barba === 'larga') ? (v > 0.18 && Math.abs(u) > 0.55) || v > 0.27 : barba === 'chiva' ? (v > 0.62 && Math.abs(u) < 0.22) || (v > 0.28 && v < 0.36 && Math.abs(u) < 0.24) : barba === 'perfilada' ? (v > 0.29 && v < 0.345 && Math.abs(u) < 0.34) || (v > 0.02 && u * u / (ancho * ancho) + v * v > 0.66 - Math.max(0, v - 0.3) * 0.35) || (v > 0.6 && Math.abs(u) > 0.1) : barba === 'fina' ? (v > 0.3 && v < 0.335 && Math.abs(u) < 0.25) || (v > 0.68 && Math.abs(u) < 0.1 - (v - 0.68) * 0.1) || (v > 0.54 && v < 0.68 && Math.abs(u) < 0.035) : barba === 'candado' ? (v > 0.27 && v < 0.38 && Math.abs(u) < 0.36) || (v > 0.3 && v < 0.62 && Math.abs(u) > 0.26 && Math.abs(u) < 0.38) || (v > 0.52 && Math.abs(u) < 0.36) : zona;
    if (barba !== 'nada' && zonaB && !boca && hs(x, y) > (barba === 'llena' || barba === 'candado' || barba === 'perfilada' ? 0.06 : barba === 'fina' ? 0.42 : barba === 'sombra' ? 0.62 : 0.3)) g.set(x, y, hs(x + 1, y) > 0.5 ? PELO[1] : PELO[2], 0.9);
  }
  // barba larga y tupida que baja del menton (Arcangel)
  if (barba === 'larga') for (let y = Math.floor(cy + ry * 0.6); y < cy + ry + s * 0.34; y++) { const v = (y - cy - ry * 0.6) / (ry * 0.4 + s * 0.34); const w = rx * (0.78 - v * 0.42) * (1 + Math.sin(y * 0.5) * 0.03); for (let x = Math.floor(cx - w); x <= cx + w; x++) { const n = hs(x, y); if (Math.abs(x - cx) > w - 3 && n < 0.5) continue; g.set(x, y, n > 0.7 ? PELO[3] ?? PELO[2] : n > 0.35 ? PELO[1] : PELO[0], 0.96); } }
  }
  if (!mujer && gesto !== 'dientes') {
  // boca seria
  if (labios) { g.disco(cx, cy + s * 0.275, s * 0.12, s * 0.032, [150, 86, 70]); g.disco(cx, cy + s * 0.315, s * 0.11, s * 0.04, [176, 104, 86]); g.disco(cx - s * 0.02, cy + s * 0.31, s * 0.04, s * 0.012, [214, 150, 130], 0.7); }
  g.linea(cx - s * 0.12, cy + s * 0.29 + (serio ? 1 : -1), cx + s * 0.12, cy + s * 0.29, [60, 26, 20], 3);
  g.linea(cx - s * 0.1, cy + s * 0.32, cx + s * 0.1, cy + s * 0.32, PIEL_T[3], 2, 0.7);
  }
  if (audifonos) { for (let a = Math.PI * 1.08; a < Math.PI * 1.92; a += 0.02) g.disco(cx + Math.cos(a) * rx * 1.12, cy - s * 0.05 + Math.sin(a) * ry * 1.08, 4, 4, [20, 20, 24]); for (const k of [-1, 1]) { g.bola(cx + k * rx * 1.05, cy + s * 0.02, s * 0.14, s * 0.2, METAL, -k * 0.5, -0.5); g.disco(cx + k * rx * 1.05, cy + s * 0.02, s * 0.08, s * 0.12, [200, 40, 60], 0.6); } }  if (gesto === 'dientes') { const w = s * 0.17; for (let dx = -w; dx <= w; dx++) { const u = dx / w, y0 = cy + s * 0.315 - s * 0.03 * u * u, h = s * 0.075 * (1 - u * u) + 2; g.rect(cx + dx, y0 - 2, 1, h + 4, [120, 50, 44]); g.rect(cx + dx, y0, 1, h * 0.62, Math.round(dx) % 9 === 0 ? [214, 212, 206] : [250, 250, 246]); g.rect(cx + dx, y0 + h * 0.62, 1, h * 0.38, [70, 22, 20]); } for (const k of [-1, 1]) g.linea(cx + k * w * 1.05, cy + s * 0.27, cx + k * w * 1.25, cy + s * 0.22, PIEL_T[1], 2, 0.7); }
  if (gesto === 'sonrisa' || gesto === 'guino') { g.disco(cx, cy + s * 0.3, s * 0.13, s * 0.06, mujer ? [190, 40, 70] : [70, 24, 20]); g.rect(cx - s * 0.1, cy + s * 0.27, s * 0.2, s * 0.03, [250, 250, 246]); }
  if (gesto === 'sorpresa') { g.disco(cx, cy + s * 0.31, s * 0.07, s * 0.09, [50, 14, 14]); g.disco(cx, cy + s * 0.34, s * 0.04, s * 0.03, [190, 70, 80]); }
  if (mujer && cuelloAlto) { const U = uniforme ?? R('#6a7078', '#868c94', '#a0a6ae', '#b8bec6', '#d0d4da'); for (let y = Math.floor(cy + ry * 0.86); y < cy + s * 0.74; y++) { const yc = (y - cy) / ry; for (let x = Math.floor(cx - s * 0.25); x <= cx + s * 0.25; x++) { const u = (x - cx) / rx, ancho = yc < 1 ? Math.sqrt(Math.max(0, 1 - yc * yc)) * (1 - (yc - 0.35) * C.mandibula) : 0; if (Math.abs(u) < ancho) continue; g.set(x, y, g.tono(U, cl(0.62 - (x - cx) / s * 0.6), x, y)); } } for (let k = 1; k < 3; k++) g.rect(cx - s * 0.2, cy + ry + k * s * 0.07, s * 0.4, 2, U[1], 0.5); }
  if (viejo) { const A = PIEL_T[1]; for (let k = 0; k < 3; k++) { const y = cy - s * (0.24 + k * 0.045); g.linea(cx - s * 0.2, y + 2, cx, y, A, 2, 0.45); g.linea(cx, y, cx + s * 0.2, y + 2, A, 2, 0.45); } for (const k of [-1, 1]) { const ex = cx + k * s * 0.21; for (let a = 0.3; a < 2.8; a += 0.08) g.set(ex + Math.cos(a) * s * 0.08, cy + s * 0.04 + Math.sin(a) * s * 0.035, A, 0.55); for (let q = -1; q <= 1; q++) g.linea(ex + k * s * 0.12, cy - s * 0.04 + q * s * 0.025, ex + k * s * 0.17, cy - s * 0.04 + q * s * 0.04, A, 1, 0.55); g.linea(cx + k * s * 0.09, cy + s * 0.2, cx + k * s * 0.16, cy + s * 0.33, A, 2, 0.55); g.linea(cx + k * s * 0.16, cy + s * 0.35, cx + k * s * 0.2, cy + s * 0.45, A, 2, 0.4); g.linea(cx + k * s * 0.1, cy - s * 0.115, cx + k * s * 0.32, cy - s * 0.125, [226, 206, 170], Math.max(3, s * 0.035), 0.75); } g.linea(cx, cy - s * 0.14, cx, cy - s * 0.09, A, 2, 0.4); for (let a2 = 0.6; a2 < Math.PI - 0.6; a2 += 0.04) g.set(cx + Math.cos(a2) * rx * 0.55, cy + ry * 0.98 + Math.sin(a2) * s * 0.06, A, 0.5); }
  if (pin) { const px = cx + s * 0.55, py = cy + s * 1.0; g.rect(px, py, s * 0.1, s * 0.07, [240, 240, 240]); for (let k = 0; k < 3; k++) g.rect(px, py + k * s * 0.025, s * 0.1, s * 0.012, [200, 30, 40]); g.rect(px, py, s * 0.045, s * 0.035, [30, 50, 120]); }
  if (tatuCara) { const T = [40, 36, 44]; for (let i = 0; i < 9; i++) { const x = cx - s * 0.3 + i * s * 0.03, y = cy - s * 0.27 + Math.sin(i * 1.7) * s * 0.012; g.linea(x, y, x + s * 0.025, y - s * 0.012 + (i % 2) * s * 0.02, T, 2, 0.75); } g.linea(cx + s * 0.3, cy + s * 0.03, cx + s * 0.33, cy + s * 0.08, T, 2, 0.8); g.linea(cx + s * 0.33, cy + s * 0.03, cx + s * 0.3, cy + s * 0.08, T, 2, 0.8); g.disco(cx - s * 0.33, cy + s * 0.02, 3, 3, T, 0.8); }
  if (aros) for (const k of [-1, 1]) for (let a = 0; a < 6.28; a += 0.1) g.disco(cx + k * rx * 1.0 + Math.cos(a) * s * 0.045, cy + s * 0.16 + Math.sin(a) * s * 0.055, 2, 2, ORO[3]);
  if (gafas === 'redondas') { for (const k of [-1, 1]) { const ex = cx + k * s * 0.205, ey = cy - s * 0.035, r = s * 0.125; g.disco(ex, ey, r, r * 0.92, [236, 196, 120], 0.2); for (let a = 0; a < Math.PI * 2; a += 0.03) g.set(ex + Math.cos(a) * r, ey + Math.sin(a) * r * 0.92, ORO[3]); for (let a = 0; a < Math.PI * 2; a += 0.03) g.set(ex + Math.cos(a) * (r - 1), ey + Math.sin(a) * (r * 0.92 - 1), ORO[2], 0.7); g.linea(ex - r * 0.5, ey - r * 0.4, ex - r * 0.2, ey - r * 0.6, [255, 250, 230], 2, 0.6); g.linea(ex + k * r, ey - r * 0.2, cx + k * rx * 0.98, ey - r * 0.3, ORO[3], 2); } g.linea(cx - s * 0.08, cy - s * 0.07, cx + s * 0.08, cy - s * 0.07, ORO[3], 2); } else
  if (gafas === 'espejo' || gafas === 'oscuras') { for (const k of [-1, 1]) { const ex = cx + k * s * 0.215, ey = cy - s * 0.04; for (let dy = -s * 0.12; dy <= s * 0.13; dy++) { const v = dy / (s * 0.13), w = s * 0.175 * (dy < 0 ? 1 - Math.pow(-dy / (s * 0.12), 4) * 0.25 : Math.sqrt(Math.max(0, 1 - v * v))); g.rect(ex - w, ey + dy, w * 2, 1, MARCO); const wi = w - 4; if (wi > 0 && dy > -s * 0.1 && dy < s * 0.11) { const q = cl(0.5 + dy / (s * 0.25)); g.rect(ex - wi, ey + dy, wi * 2, 1, gafas === 'oscuras' ? [Math.round(14 + q * 22), Math.round(16 + q * 24), Math.round(26 + q * 30)] : [Math.round(200 - q * 80), Math.round(206 - q * 70), Math.round(220 - q * 50)]); } } g.linea(ex - s * 0.1, ey + s * 0.07, ex + s * 0.07, ey - s * 0.08, [245, 248, 255], 3, gafas === 'oscuras' ? 0.25 : 0.7); g.linea(ex + k * s * 0.17, ey - s * 0.08, cx + k * rx * 0.98, ey - s * 0.07, MARCO, 3); g.linea(cx + k * s * 0.09, cy - s * 0.205, cx + k * s * 0.34, cy - s * 0.215, PELO[0], Math.max(3, s * 0.05)); } g.linea(cx - s * 0.05, cy - s * 0.14, cx + s * 0.05, cy - s * 0.14, MARCO, 3); g.linea(cx - s * 0.04, cy - s * 0.06, cx + s * 0.04, cy - s * 0.06, MARCO, 2); } else
  if (gafas) for (const k of [-1, 1]) { const ex = cx + k * s * 0.21, ey = cy - s * 0.05; g.rect(ex - s * 0.19, ey - s * 0.1, s * 0.38, s * 0.2, MARCO); g.rect(ex - s * 0.15, ey - s * 0.065, s * 0.3, s * 0.13, LENTE, 0.92); g.rect(ex - s * 0.13, ey - s * 0.055, s * 0.08, s * 0.03, [255, 220, 180], 0.6); if (k < 0) g.rect(cx - s * 0.03, ey - s * 0.05, s * 0.06, s * 0.04, MARCO); g.rect(ex + k * s * 0.19 - (k > 0 ? 0 : s * 0.12), ey - s * 0.08, s * 0.12, s * 0.04, MARCO); }
};

const D = [];
// 0 gancho: pared de estaturas, silueta con placa, flash de fichaje
D[0] = (g, t) => { paredFicha(g, t); const z = 1 + t * 0.03; busto(g, t, 270, 400, 200 * z, {mira: Math.sin(t * 0.8) * 0.3}); g.rect(270 - 170, 585, 340, 100, [10, 10, 12]); g.rect(270 - 162, 593, 324, 84, [232, 232, 226]); flash(g, t, 1.4); };
// 1 la discoteca en San Juan, de noche: neon y palmeras
D[1] = (g, t) => { ciudadNoche(g, t); g.rect(120, 380, 300, 240, [20, 10, 24]); g.rect(150, 420, 240, 70, [10, 4, 12]); const n = 0.6 + 0.4 * Math.abs(Math.sin(t * 3)); g.luz(270, 455, 200, [255, 40, 160], 0.45 * n); g.rect(150, 420, 240, 4, [255, 80, 200], n); g.rect(150, 486, 240, 4, [80, 220, 255], n); g.rect(240, 520, 60, 100, [255, 180, 80], 0.5); palmera(g, 70, 640, 300, t, 0.4); palmera(g, 470, 650, 280, t, 2.1); carro(g, mix(250, 420, cl(t / 3)), 760, 120); };
// 2 la policia detiene el carro: luces rojas y azules
D[2] = (g, t) => { ciudadNoche(g, t); carro(g, 330, 740, 130); patrulla(g, t, 130, 790, 120); sirena(g, t, 120, 660, 1.1); gente(g, 410, 860, 180, t * 0.4, {pose: 'quieto', sombra: true}); };
// 3 la evidencia sobre la mesa: tres pistolas, cargadores y balas
D[3] = (g, t) => { g.degradado(0, H, R('#05060a', '#0c0e14', '#161a22')); g.luz(270, 520, 360, [255, 250, 230], 0.22); g.rect(30, 300, 480, 520, [196, 192, 182]); for (let y = 300; y < 820; y += 2) for (let x = 30; x < 510; x += 2) if (ruido(x / 20, y / 20) > 0.66) g.rect(x, y, 2, 2, [176, 172, 162], 0.6); for (let x = 40; x < 500; x += 20) g.rect(x, 806, 2, x % 100 === 40 ? 12 : 6, [60, 60, 60]); g.rect(30, 800, 480, 2, [60, 60, 60]); const v = cl(t / 1.8); for (let k = 0; k < 3; k++) if (v > k * 0.25) pistola(g, 60 + k * 14, 330 + k * 100, 220); for (let k = 0; k < 12; k++) if (v > 0.6) cargador(g, 330 + (k % 6) * 28, 340 + Math.floor(k / 6) * 130, 100); for (let k = 0; k < 40; k++) if (v > 0.8) bala(g, 60 + (k % 20) * 22, 640 + Math.floor(k / 20) * 50, 34); sirena(g, t, 270, 80, 0.4); };
// 4 la corte: estrado de madera y el mazo que cae
D[4] = (g, t) => { g.degradado(0, H, R('#120a06', '#24140a', '#3a2010', '#24140a')); g.rect(0, 0, W, 300, [30, 20, 14]); for (let x = 20; x < W; x += 80) g.rect(x, 0, 30, 300, [46, 30, 18]); g.luz(270, 160, 200, [255, 220, 160], 0.3); persona(g, 210, 640, 330, 0, {pose: 'quieto', sombra: true}); g.rect(40, 520, 460, 440, MADERA[2]); for (let y = 540; y < H; y += 60) g.rect(40, y, 460, 4, MADERA[0]); g.rect(30, 500, 480, 24, MADERA[3]); const a = Math.max(0, Math.sin(t * 2.4)) ** 4; const gy = 430 - (1 - a) * 0 + a * -60; g.rect(330, 480, 120, 22, MADERA[1]); g.linea(380, gy, 300, gy - 70, MADERA[3], 12); g.rect(360, gy - 24, 70, 48, MADERA[4]); g.rect(360, gy - 24, 70, 6, MADERA[2]); if (a < 0.05 && Math.sin(t * 2.4) > -0.2) g.luz(400, 490, 120, [255, 240, 200], 0.4); };
// 5 la celda: barrotes, silueta sentada y luz de luna
const celda = (g, t, extra = {}) => { g.degradado(0, H, R('#05070c', '#0e1420', '#182234', '#0e1420')); g.rect(330, 160, 120, 90, [80, 110, 160]); for (let x = 340; x < 450; x += 24) g.rect(x, 160, 6, 90, [20, 24, 30]); for (let i = 0; i < 300; i++) { const q = hs(i, 3); g.linea(390, 250, mix(200, 480, q), 900, [140, 170, 220], 1, 0.03); } g.rect(60, 700, 300, 50, CONCRETO ? CONCRETO[2] : [80, 80, 80]); busto(g, t, 240, 470, 170, {uniforme: R('#3a3220', '#5a4c30', '#7a6a44', '#9a8a5c', '#b8a878'), cadena: false, mira: 0.6, ...extra}); for (let x = 0; x < W; x += 54) { g.rect(x + 10, 0, 12, H, METAL[1]); g.rect(x + 12, 0, 3, H, METAL[3]); } g.rect(0, 120, W, 14, METAL[1]); g.rect(0, 840, W, 14, METAL[1]); };
D[5] = (g, t) => celda(g, t);
// 6 los fans afuera de la carcel con carteles
D[6] = (g, t) => { g.degradado(0, 500, R('#2a3a6a', '#5a6a9a', '#a08aa0', '#e0a080')); g.rect(0, 300, W, 220, [80, 76, 70]); for (let x = 0; x < W; x += 30) g.rect(x, 290, 4, 30, [40, 40, 44]); for (let x = 0; x < W; x += 8) g.disco(x, 290, 6, 6, [90, 90, 96], 0.7); g.degradado(500, H, R('#2a2622', '#3a342e', '#4a423a')); for (let i = 0; i < 16; i++) { const x = (i * 71 + 30) % W, y = 560 + (i % 4) * 110; gente(g, x, y + 150, 210 + (i % 4) * 30, t * 0.6 + i, {pose: 'quieto', fase: i}); if (i % 2 === 0) { const sy = y - 40 + Math.sin(t * 4 + i) * 10; g.linea(x, sy + 30, x, y, MADERA[2], 4); g.rect(x - 52, sy - 26, 104, 64, [240, 236, 220]); g.rect(x - 40, sy - 10, 80, 8, [200, 30, 30]); g.rect(x - 40, sy + 8, 58, 8, [20, 20, 20]); } } };
// 7 desde adentro sigue sacando musica: microfono, ondas y luz roja de grabacion
D[7] = (g, t) => { g.degradado(0, H, R('#050308', '#0e0814', '#1a0e22', '#0e0814')); for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.rect(x + 2, y + 2, 36, 36, [22, 14, 28], 0.6); g.luz(270, 380, 320, [180, 60, 255], 0.3); busto(g, t, 270, 360, 190, {audifonos: true, mira: -0.2}); microfono(g, t, 300, 620, 170); if (Math.sin(t * 3) > 0) g.luz(470, 110, 30, [255, 30, 30], 0.9); g.disco(470, 110, 8, 8, [255, 60, 60]); };
// 8 se abre el porton: luz del amanecer y la silueta camina hacia afuera
D[8] = (g, t) => { const v = cl(t / 2.5); g.degradado(0, H, R('#1a1008', '#6a3a14', '#e08a30', '#ffd080', '#fff4d0')); g.luz(270, 420, 500, [255, 230, 160], 0.5); const ab = v * 200; g.rect(0, 0, 270 - ab, H, [30, 32, 36]); g.rect(270 + ab, 0, 270 - ab, H, [30, 32, 36]); for (let x = 0; x < 270 - ab; x += 30) g.rect(x + 8, 0, 6, H, [56, 60, 66]); for (let x = 270 + ab; x < W; x += 30) g.rect(x + 8, 0, 6, H, [56, 60, 66]); persona(g, 270, 900 - v * 120, 300 - v * 80, t, {sombra: true}); };
// 9 el estreno: disco de oro girando y luces de concierto
D[9] = (g, t) => { g.degradado(0, H, R('#020206', '#0a0614', '#140a24', '#0a0614')); for (let k = 0; k < 5; k++) { const a = Math.sin(t * 1.2 + k) * 0.5 + (k - 2) * 0.25; for (let i = 0; i < 26; i++) g.linea(270, 980, 270 + Math.sin(a + (i - 13) * 0.004) * 1100, 980 - Math.cos(a + (i - 13) * 0.004) * 1100, k % 2 ? [255, 200, 80] : [200, 80, 255], 1, 0.05); } const r = 170; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x, y); if (q > r) continue; const ang = Math.atan2(y, x) + t * 3; const surco = q > 60 && Math.floor(q / 6) % 2 === 0; g.set(270 + x, 420 + y, q < 58 ? (q < 8 ? [10, 8, 6] : g.tono(ORO, 0.5 + Math.cos(ang) * 0.3, x, y)) : g.tono(ORO, cl(0.35 + Math.cos(ang * 2) * 0.35 + (surco ? 0.1 : 0)), x, y)); } for (let i = 0; i < 18; i++) { const x = i * 32 + 10; gente(g, x, 1010, 220, t * 0.6 + i, {pose: 'quieto', sombra: true}); g.linea(x, 830, x + Math.sin(t * 4 + i) * 20, 760, [10, 8, 14], 10); } };
// 10 la ficha del caso: sello verde de LIBERADO
D[10] = (g, t) => { ficha(g, t, cl((t - 0.5) / 0.4)); };


// ---------------------------------------------------------------- caso 2: el rapero que testifico (2018-2020)
const T = [];
const ROPA_TRAJE = R('#06070c', '#10121c', '#1a1e2c', '#262c3e', '#343c52');
const KHAKI = R('#3a3220', '#5a4c30', '#7a6a44', '#9a8a5c', '#b8a878');
// 0 ficha con pelo de colores
T[0] = (g, t) => { paredFicha(g, t); const z = 1 + t * 0.03; busto(g, t, 270, 400, 200 * z, {arcoiris: true, mira: Math.sin(t * 0.8) * 0.3}); g.rect(100, 585, 340, 100, [10, 10, 12]); g.rect(108, 593, 324, 84, [232, 232, 226]); flash(g, t, 1.4); };
// 1 Nueva York de noche con patrullas
T[1] = (g, t) => { ciudadNoche(g, t); patrulla(g, t, 140, 790, 120); patrulla(g, t, 400, 820, 110); sirena(g, t, 140, 660, 1); sirena(g, t, 400, 690, 0.8); };
// 2 la corte federal y el mazo
T[2] = D[4];
// 3 en el estrado: traje, microfono y luz fria
T[3] = (g, t) => { g.degradado(0, H, R('#0a0c12', '#141a26', '#1e2636', '#141a26')); g.luz(270, 300, 320, [200, 220, 255], 0.25); busto(g, t, 270, 380, 180, {arcoiris: true, uniforme: ROPA_TRAJE, traje: true, cadena: false, mira: 0.7 * Math.sin(t * 0.6)}); g.rect(0, 640, W, 320, MADERA[2]); for (let y = 660; y < H; y += 50) g.rect(0, y, W, 4, MADERA[0]); g.rect(0, 630, W, 20, MADERA[3]); g.linea(330, 640, 300, 560, METAL[1], 6); g.bola(296, 548, 16, 22, METAL); };
// 4 la celda
T[4] = (g, t) => celda(g, t, {arcoiris: true});
// 5 el reloj de arena: los anos que no pago
T[5] = (g, t) => { g.degradado(0, H, R('#08060a', '#140c10', '#20141a', '#140c10')); g.luz(270, 480, 300, [255, 200, 120], 0.2); const v = cl(t / 3); for (const [y0, y1, dir] of [[300, 480, -1], [480, 660, 1]]) for (let y = y0; y < y1; y++) { const q = dir < 0 ? (y - y0) / (y1 - y0) : 1 - (y - y0) / (y1 - y0); const w = 20 + q * 120; g.rect(270 - w, y, 2 * w, 1, [180, 200, 220], 0.25); const lleno = dir < 0 ? y > y0 + (y1 - y0) * v : y > y1 - (y1 - y0) * v * 0.9; if (lleno) g.rect(270 - w + 4, y, 2 * w - 8, 1, ORO[3]); } g.rect(150, 290, 240, 14, MADERA[3]); g.rect(150, 656, 240, 14, MADERA[3]); g.linea(270, 480, 270, 660, ORO[4], 2); };
// 6 abril de 2020: el virus y el inhalador
T[6] = (g, t) => { g.degradado(0, H, R('#04100c', '#082018', '#0e3024', '#082018')); for (let i = 0; i < 14; i++) { const x = (hs(i, 1) * W + Math.sin(t + i) * 20), y = (hs(i, 2) * 700 + 100 + Math.cos(t * 0.7 + i) * 20), r = 16 + hs(i, 3) * 26; g.bola(x, y, r, r, R('#0a3a20', '#1a6a3a', '#3aa05a', '#7ad08a')); for (let a = 0; a < 6.28; a += 0.7) g.disco(x + Math.cos(a + t) * r * 1.3, y + Math.sin(a + t) * r * 1.3, 4, 4, [200, 60, 60]); } g.rect(210, 520, 120, 200, [60, 130, 200]); g.rect(210, 520, 120, 20, [40, 90, 150]); g.rect(240, 460, 60, 70, [220, 220, 226]); g.luz(270, 600, 200, [120, 200, 255], 0.2); };
// 7 en casa con grillete GPS: luz verde parpadeando
T[7] = (g, t) => { g.degradado(0, H, R('#140e0a', '#2a1e16', '#3e2c20', '#2a1e16')); g.rect(0, 640, W, 320, [60, 40, 30]); for (let x = 0; x < W; x += 60) g.rect(x, 640, 2, 320, [40, 26, 20]); g.rect(330, 160, 160, 220, [90, 140, 190]); g.rect(406, 160, 6, 220, [50, 40, 34]); g.rect(330, 266, 160, 6, [50, 40, 34]); g.rect(140, 200, 330 - 140, 460, [0, 0, 0], 0); for (const k of [0, 1]) { const x = 190 + k * 130; g.linea(x, 300, x + 10, 760, [40, 50, 80], 60); g.rect(x - 30, 760, 90, 40, [240, 240, 240]); } g.rect(160, 600, 80, 56, [24, 24, 28]); g.rect(160, 620, 80, 14, [10, 10, 12]); const on = Math.sin(t * 5) > 0; g.disco(222, 615, 6, 6, on ? [60, 255, 120] : [20, 60, 30]); if (on) g.luz(222, 615, 40, [60, 255, 120], 0.6); };
// 8 la ficha con sello
T[8] = (g, t) => { g.degradado(0, H, R('#0c0a08', '#1c1610', '#2a2018')); g.rect(50, 180, 440, 600, PAPEL[2]); g.rect(50, 150, 200, 40, PAPEL[1]); g.rect(80, 230, 190, 260, PARED[3]); for (let j = 0; j < 7; j++) g.rect(80, 250 + j * 36, 190, 2, [40, 40, 44]); busto(g, 0, 175, 340, 84, {arcoiris: true}); g.rect(50, 490, 250, 50, PAPEL[2]); g.rect(270, 230, 30, 260, PAPEL[2]); g.rect(50, 230, 30, 260, PAPEL[2]); for (let j = 0; j < 9; j++) g.rect(300, 250 + j * 26, 160 - (j % 3) * 30, 6, [90, 80, 60]); for (let j = 0; j < 3; j++) g.rect(80, 680 + j * 26, 380 - (j % 2) * 80, 6, [90, 80, 60]); const k = cl((t - 0.5) / 0.4); if (k > 0) sello(g, 100, 525, 440, 640, k, [200, 40, 40]); };


// ---------------------------------------------------------------- caso 3: la pareja (2018-2021). Personajes propios en pixel art, no retratos.
const L = [];
const ELLA = {mujer: true, cadena: false, uniforme: R('#1a0610', '#3a0c22', '#5a1434', '#7a1e48', '#9a2a5c')};
const corazon = (g, x, y, r, c, a = 1) => { g.disco(x - r * 0.5, y - r * 0.2, r * 0.55, r * 0.55, c, a); g.disco(x + r * 0.5, y - r * 0.2, r * 0.55, r * 0.55, c, a); poli(g, [[x - r * 1.02, y - r * 0.05], [x + r * 1.02, y - r * 0.05], [x, y + r * 1.05]], c); };
const escenario = (g, t, tono = [255, 60, 140]) => { g.degradado(0, H, R('#04020a', '#0c0618', '#160a26', '#0c0618')); for (let k = 0; k < 4; k++) { const a = Math.sin(t * 0.9 + k * 1.7) * 0.35; for (let i = 0; i < 20; i++) g.linea(80 + k * 125, 0, 80 + k * 125 + Math.sin(a + (i - 10) * 0.01) * 1000, Math.cos(a + (i - 10) * 0.01) * 1000, k % 2 ? tono : [120, 80, 255], 1, 0.05); } };
// 0 los dos frente a frente bajo el foco, corazon que late
L[0] = (g, t) => { escenario(g, t); const late = 1 + Math.max(0, Math.sin(t * 5)) * 0.08; corazon(g, 270, 230, 70 * late, [230, 40, 90], 0.8); g.luz(270, 230, 160, [255, 80, 140], 0.4); busto(g, t, 150, 470, 150, {mira: 0.8}); busto(g, t, 395, 480, 140, {...ELLA, mira: -0.8}); };
// 1 en el estudio, cada uno con audifonos
L[1] = (g, t) => { g.degradado(0, H, R('#050308', '#0e0814', '#1a0e22', '#0e0814')); for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.rect(x + 2, y + 2, 36, 36, [22, 14, 28], 0.6); g.luz(270, 400, 320, [255, 60, 160], 0.25); busto(g, t, 150, 420, 140, {audifonos: true, mira: 0.8}); busto(g, t, 395, 430, 130, {...ELLA, audifonos: true, mira: -0.8}); microfono(g, t, 270, 620, 130); };
// 2 el concierto en Nueva York: dos siluetas juntas en tarima y el publico con luces
L[2] = (g, t) => { escenario(g, t, [255, 210, 80]); g.rect(0, 640, W, 60, [30, 20, 40]); g.luz(270, 560, 180, [255, 230, 200], 0.5); const v = cl(t / 2.5); persona(g, 230 + v * 22, 650, 230, 0, {pose: 'quieto', sombra: true}); persona(g, 310 - v * 22, 650, 215, 0, {pose: 'quieto', sombra: true, dir: -1}); if (v > 0.9) corazon(g, 270, 380, 26, [255, 70, 120], 0.9); for (let i = 0; i < 18; i++) { const x = i * 32 + 8; gente(g, x, 1010, 220, t * 0.6 + i, {pose: 'quieto', sombra: true}); if (i % 3 === 0) g.luz(x + 6, 790 + Math.sin(t * 3 + i) * 8, 10, [255, 255, 220], 0.9); } };
// 3 el anillo de compromiso con destellos
L[3] = (g, t) => { g.degradado(0, H, R('#0a0406', '#1a0a10', '#2a121c', '#1a0a10')); g.luz(270, 480, 280, [255, 200, 220], 0.25); g.rect(130, 520, 280, 200, [90, 14, 34]); g.rect(130, 520, 280, 20, [120, 24, 48]); poli(g, [[130, 520], [410, 520], [380, 380], [160, 380]], [110, 20, 42]); g.rect(170, 540, 200, 120, [40, 6, 16]); for (let a = 0; a < 6.28; a += 0.04) g.disco(270 + Math.cos(a) * 60, 560 + Math.sin(a) * 22, 5, 5, ORO[a > 3.14 ? 2 : 4]); poli(g, [[245, 520], [295, 520], [310, 500], [270, 470], [230, 500]], (px, py) => [200 + ((px + py) % 3) * 18, 230, 255]); for (let k = 0; k < 5; k++) { const a = t * 2 + k * 1.26, r = 40 + Math.sin(t * 4 + k) * 10; const x = 270 + Math.cos(a) * r, y = 495 + Math.sin(a) * r * 0.6; g.linea(x - 8, y, x + 8, y, [255, 255, 255], 2); g.linea(x, y - 8, x, y + 8, [255, 255, 255], 2); } };
// 4 el directo en el telefono
L[4] = (g, t) => { g.degradado(0, H, R('#040406', '#0a0a10', '#121220', '#0a0a10')); g.rect(130, 170, 280, 560, [16, 16, 20]); g.rect(142, 196, 256, 510, [30, 20, 40]); busto(g, t, 270, 400, 110, {mira: Math.sin(t) * 0.5}); g.rect(142, 196, 256, 4, [16, 16, 20]); g.rect(160, 216, 64, 26, [230, 30, 60]); for (let k = 0; k < 6; k++) { const y = 680 - ((t * 60 + k * 40) % 220); g.rect(160, y, 120 + (k % 3) * 30, 12, [255, 255, 255], 0.5); } corazon(g, 370, 660 - ((t * 90) % 260), 12, [255, 60, 100], 0.9); };
// 5 separados: cada uno en su lado y una grieta entre los dos
L[5] = (g, t) => { g.degradado(0, H, R('#06060c', '#0e1020', '#141830', '#0e1020')); const sep = cl(t / 2) * 30; busto(g, t, 140 - sep, 470, 140, {mira: -0.6}); busto(g, t, 400 + sep, 480, 130, {...ELLA, mira: 0.6}); let x = 270; for (let y = 120; y < 900; y += 20) { const nx = 270 + (hs(y, 4) - 0.5) * 40; g.linea(x, y - 20, nx, y, [255, 255, 255], 3, 0.8); x = nx; } corazon(g, 270, 230, 50, [120, 20, 40], 0.7); };
// 6 los fans pidiendo que vuelvan
L[6] = D[6];
// 7 el expediente abierto: dos fotos y un sello con signo de pregunta
L[7] = (g, t) => { g.degradado(0, H, R('#0c0a08', '#1c1610', '#2a2018')); g.rect(40, 180, 460, 600, PAPEL[2]); g.rect(40, 150, 200, 40, PAPEL[1]); for (const [x, o] of [[60, {}], [290, ELLA]]) { g.rect(x, 230, 190, 250, PARED[3]); for (let j = 0; j < 7; j++) g.rect(x, 250 + j * 34, 190, 2, [40, 40, 44]); busto(g, 0, x + 95, 340, 80, o); } g.rect(40, 480, 460, 50, PAPEL[2]); g.rect(250, 230, 40, 250, PAPEL[2]); g.rect(40, 230, 20, 250, PAPEL[2]); g.rect(480, 230, 20, 250, PAPEL[2]); for (let j = 0; j < 3; j++) g.rect(70, 680 + j * 26, 400 - (j % 2) * 80, 6, [90, 80, 60]); const k = cl((t - 0.5) / 0.4); if (k > 0) sello(g, 100, 525, 440, 640, k, [210, 40, 110]); };

// ---------------------------------------------------------------- caso 4: el rumor (dic 2026). Personajes propios en pixel art, no retratos.
const RS = [];
const ROJA = {cara: {ancho: 0.84, alto: 1.12, mandibula: 0.85, ojo: 1.18, sep: 0.96, nariz: 0.75, ceja: 1, labios: 0.95, labioColor: [210, 30, 90], onda: 0, mechas: 46, rasgado: 1}, mujer: true, cadena: false, flequillo: true, peloMujer: R('#2a0406', '#5a0a0e', '#8e1418', '#c42626', '#e85a4a'), uniforme: R('#08080a', '#141418', '#202028', '#30303a', '#44444e')};
const chat = (g, t, x, y, w, c, k) => { const v = cl((t - k) / 0.3); if (v <= 0) return; g.rect(x, y, w * v, 34, c, 0.9); g.rect(x + 14, y + 12, (w - 40) * v, 8, [255, 255, 255], 0.8); g.disco(x - 18, y + 17, 12, 12, [200, 200, 210]); };
// cuerpo entero de ella para tarima: busto + falda de cuero + piernas + botas altas, contraluz
const cuerpoEntero = (g, t, cx0, cy0, s, look, luz = [255, 50, 60]) => {
  const P = look.piel ?? PIEL_T;
  const beat = t * 2 * Math.PI * 1.1, sway = Math.sin(beat) * s * 0.06, bob = Math.abs(Math.sin(beat)) * s * 0.06;
  const cx = cx0 + sway, cy = cy0 + bob;
  g.luz(cx, cy + s * 1.6, s * 3.2, luz, 0.28);
  g.bola(cx0, cy0 + s * 4.78, s * 0.85, s * 0.1, R('#000000', '#08040a', '#10080e'));
  // segmento grueso sombreado entre dos puntos (anchos w0 -> w1)
  const tramo = (x0, y0, x1, y1, w0, w1, color) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; poli(g, [[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]], (px, py) => { const d = ((px - x0) * nx + (py - y0) * ny) / (Math.max(w0, w1) / 2); return color(d); }); };
  const piel = (d) => P[Math.max(0, Math.min(5, Math.round(3.4 + d * 1.3)))];
  const charol = (d) => { const l = 0.2 + Math.max(0, 1 - Math.abs(d - 0.45) / 0.18) * 0.7; return [Math.round(14 + l * 90), Math.round(12 + l * 80), Math.round(16 + l * 90)]; };
  // piernas: cadera -> rodilla -> tobillo; el tobillo queda fijo en el piso y la rodilla dobla al ritmo
  for (const k of [-1, 1]) {
    const hx = cx + k * s * 0.24, hy = cy + s * 2.62, ax = cx0 + sway * 0.5 + k * s * 0.26, ay = cy0 + s * 4.5;
    const dobla = Math.max(0, Math.sin(beat + (k > 0 ? Math.PI : 0))) * s * 0.22;
    const kx = (hx + ax) / 2 + k * dobla * 0.15, ky = (hy + ay) / 2 + dobla * 0.25;
    tramo(hx, hy, kx, ky, s * 0.46, s * 0.3, piel); g.disco(kx, ky, s * 0.15, s * 0.15, P[3]);
    tramo(kx, ky, ax, ay, s * 0.3, s * 0.2, piel);
    // bota: cubre la espinilla desde abajo de la rodilla hasta el tobillo, sigue el mismo angulo
    const bx = kx + (ax - kx) * 0.22, by = ky + (ay - ky) * 0.22;
    tramo(bx, by, ax, ay, s * 0.34, s * 0.25, charol); g.rect(bx - s * 0.17, by - 3, s * 0.34, 6, [40, 36, 44]);
    poli(g, [[ax - s * 0.14, ay - s * 0.06], [ax + k * s * 0.32, ay + s * 0.14], [ax + k * s * 0.32, ay + s * 0.24], [ax - s * 0.14, ay + s * 0.24]], charol); g.rect(ax - k * s * 0.12 - s * 0.03, ay + s * 0.1, s * 0.06, s * 0.16, [10, 10, 12]);
  }
  busto(g, t, cx, cy, s, {...look, sinBrazos: true});
  // falda de cuero con brillo
  for (let y = Math.floor(cy + s * 2.2); y < cy + s * 2.75; y++) { const w = s * (0.7 + (y - cy - s * 2.2) / s * 0.12); for (let x = Math.floor(cx - w); x <= cx + w; x++) { const u = (x - cx) / w, br = Math.exp(-((u + 0.35) ** 2) / 0.02) * 0.5 + Math.exp(-((u - 0.2) ** 2) / 0.05) * 0.15; g.set(x, y, [Math.round(16 + br * 160), Math.round(14 + br * 140), Math.round(18 + br * 150)]); } }
  g.rect(cx - s * 0.72, cy + s * 2.2, s * 1.44, s * 0.06, [50, 40, 44]); g.rect(cx - s * 0.08, cy + s * 2.19, s * 0.16, s * 0.08, ORO[4]);
  for (const k of [-1, 1]) g.bola(cx + k * s * 0.78, cy + s * 0.9, s * 0.17, s * 0.15, P, -k * 0.5, -0.6);
  // brazos: derecho en la cadera, izquierdo sube y baja el microfono al ritmo
  tramo(cx + s * 0.78, cy + s * 0.86, cx + s * 1.24, cy + s * 1.7, s * 0.3, s * 0.24, piel); g.disco(cx + s * 1.24, cy + s * 1.7, s * 0.12, s * 0.12, P[3]);
  tramo(cx + s * 1.24, cy + s * 1.7, cx + s * 0.76, cy + s * 2.18, s * 0.24, s * 0.18, piel); g.bola(cx + s * 0.72, cy + s * 2.2, s * 0.12, s * 0.1, P, -0.4, -0.4);
  const sube = Math.sin(beat * 0.5) * s * 0.1, mx = cx - s * 0.42, my = cy + s * 0.5 + sube, ex = cx - s * 1.14, ey = cy + s * 1.6 + sube * 0.5;
  tramo(cx - s * 0.78, cy + s * 0.86, ex, ey, s * 0.3, s * 0.24, piel); g.disco(ex, ey, s * 0.12, s * 0.12, P[3]);
  tramo(ex, ey, mx, my + s * 0.42, s * 0.24, s * 0.18, piel);
  g.rect(mx - s * 0.05, my + s * 0.12, s * 0.1, s * 0.42, [18, 18, 22]); g.disco(mx, my, s * 0.13, s * 0.15, [150, 150, 160]); for (let k = -2; k <= 2; k++) g.linea(mx - s * 0.12, my + k * s * 0.05, mx + s * 0.12, my + k * s * 0.05, [90, 90, 100], 1); g.disco(mx - s * 0.04, my - s * 0.05, s * 0.03, s * 0.03, [230, 230, 240]);
  g.bola(mx, my + s * 0.42, s * 0.11, s * 0.12, P, 0.4, -0.4); for (let k = 0; k < 3; k++) g.rect(mx - s * 0.08, my + s * (0.36 + k * 0.05), s * 0.16, 2, P[1]);
  // brillo de contraluz en el pelo
  for (let k = 0; k < 14; k++) { const a = hs(k, 71) * 6.28, x = cx + Math.cos(a) * s * 0.7, y = cy - s * 0.3 + Math.sin(a) * s * 0.7; if (Math.sin(t * 4 + k) > 0.6) { g.linea(x - 5, y, x + 5, y, [255, 230, 220], 2); g.linea(x, y - 5, x, y + 5, [255, 230, 220], 2); } }
};

// emojis en pixel art que saltan: risa, enamorada, diablo, sorpresa, fuego, ojos
const emoji = (g, t, tipo, x, y, r, desde = 0) => {
  const v = t - desde; if (v < 0) return; const p = v < 0.25 ? Math.sin(v / 0.25 * Math.PI * 0.75) * 1.25 : 1 + Math.sin(v * 6) * 0.04; const R2 = r * p; if (R2 < 2) return;
  const yy = y - Math.max(0, 0.25 - v) * 60;
  if (tipo === 'fuego') { for (let i = 0; i < 3; i++) { const s2 = R2 * (1 - i * 0.28), h = s2 * 1.6 + Math.sin(t * 9 + i) * s2 * 0.15; poli(g, [[x - s2, yy + s2 * 0.6], [x + s2, yy + s2 * 0.6], [x + s2 * 0.6, yy - h * 0.3], [x + Math.sin(t * 7) * s2 * 0.2, yy - h], [x - s2 * 0.6, yy - h * 0.3]], [[255, 90, 20], [255, 170, 30], [255, 240, 120]][i]); } return; }
  const cara = tipo === 'diablo' ? R('#2a0a4a', '#4a1a7a', '#7a3ab0', '#a060d8', '#c890f0') : R('#7a4a00', '#c08000', '#f0b020', '#ffd84a', '#fff0a0');
  if (tipo === 'diablo') for (const k of [-1, 1]) poli(g, [[x + k * R2 * 0.75, yy - R2 * 0.45], [x + k * R2 * 0.35, yy - R2 * 0.85], [x + k * R2 * 1.05, yy - R2 * 1.25]], cara[2]);
  g.bola(x, yy, R2, R2, cara, -0.4, -0.5);
  const ojo = (dx, cerr) => cerr ? g.linea(x + dx - R2 * 0.18, yy - R2 * 0.18, x + dx + R2 * 0.18, yy - R2 * 0.3, [60, 30, 0], Math.max(2, R2 * 0.1)) : g.disco(x + dx, yy - R2 * 0.2, R2 * 0.12, R2 * 0.17, [40, 20, 10]);
  if (tipo === 'risa') { for (const k of [-1, 1]) { g.linea(x + k * R2 * 0.45, yy - R2 * 0.3, x + k * R2 * 0.2, yy - R2 * 0.15, [60, 30, 0], Math.max(2, R2 * 0.1)); g.linea(x + k * R2 * 0.2, yy - R2 * 0.15, x + k * R2 * 0.45, yy - R2 * 0.05, [60, 30, 0], Math.max(2, R2 * 0.1)); g.disco(x + k * R2 * 0.75, yy + Math.sin(t * 6) * 2, R2 * 0.14, R2 * 0.22, [80, 180, 255]); } poli(g, [[x - R2 * 0.55, yy + R2 * 0.1], [x + R2 * 0.55, yy + R2 * 0.1], [x, yy + R2 * 0.6]], [90, 20, 20]); g.rect(x - R2 * 0.45, yy + R2 * 0.1, R2 * 0.9, R2 * 0.12, [255, 255, 255]); }
  if (tipo === 'enamorada') { for (const k of [-1, 1]) { const late = 1 + Math.max(0, Math.sin(t * 8)) * 0.15; g.disco(x + k * R2 * 0.42 - R2 * 0.1, yy - R2 * 0.25, R2 * 0.13 * late, R2 * 0.13 * late, [230, 30, 60]); g.disco(x + k * R2 * 0.42 + R2 * 0.1, yy - R2 * 0.25, R2 * 0.13 * late, R2 * 0.13 * late, [230, 30, 60]); poli(g, [[x + k * R2 * 0.42 - R2 * 0.24, yy - R2 * 0.2], [x + k * R2 * 0.42 + R2 * 0.24, yy - R2 * 0.2], [x + k * R2 * 0.42, yy + R2 * 0.05]], [230, 30, 60]); } g.linea(x - R2 * 0.35, yy + R2 * 0.35, x, yy + R2 * 0.5, [90, 40, 0], Math.max(2, R2 * 0.09)); g.linea(x, yy + R2 * 0.5, x + R2 * 0.35, yy + R2 * 0.35, [90, 40, 0], Math.max(2, R2 * 0.09)); }
  if (tipo === 'diablo') { for (const k of [-1, 1]) { ojo(k * R2 * 0.35, false); g.linea(x + k * R2 * 0.15, yy - R2 * 0.4, x + k * R2 * 0.55, yy - R2 * 0.5, [40, 10, 60], Math.max(2, R2 * 0.09)); } g.linea(x - R2 * 0.45, yy + R2 * 0.25, x, yy + R2 * 0.45, [40, 10, 60], Math.max(2, R2 * 0.09)); g.linea(x, yy + R2 * 0.45, x + R2 * 0.45, yy + R2 * 0.25, [40, 10, 60], Math.max(2, R2 * 0.09)); }
  if (tipo === 'sorpresa') { for (const k of [-1, 1]) { g.disco(x + k * R2 * 0.35, yy - R2 * 0.2, R2 * 0.16, R2 * 0.22, [255, 255, 255]); g.disco(x + k * R2 * 0.35, yy - R2 * 0.18, R2 * 0.08, R2 * 0.1, [30, 15, 5]); } g.disco(x, yy + R2 * 0.42, R2 * 0.18, R2 * 0.24, [90, 20, 20]); }
  if (tipo === 'ojos') { for (const k of [-1, 1]) { g.disco(x + k * R2 * 0.42, yy, R2 * 0.36, R2 * 0.5, [255, 255, 255]); g.disco(x + k * R2 * 0.42 + R2 * 0.12 * Math.sin(t * 2), yy + R2 * 0.05, R2 * 0.16, R2 * 0.2, [20, 20, 24]); } }
};

// 0 gancho: los dos frente a frente, luz roja, corazon con signo de pregunta
RS[0] = (g, t) => { escenario(g, t, [255, 40, 40]); const late = 1 + Math.max(0, Math.sin(t * 5)) * 0.08; corazon(g, 270, 230, 64 * late, [220, 30, 40], 0.8); g.luz(270, 230, 160, [255, 60, 60], 0.4); for (const [x, y, w, h] of [[252, 196, 38, 10], [280, 196, 10, 30], [262, 218, 28, 10], [262, 218, 10, 18], [262, 244, 10, 10]]) g.rect(x, y, w, h, [255, 255, 255]); busto(g, t, 150, 480, 150, {...ANUEL, mira: 0.8, gesto: Math.floor(t) % 3 === 2 ? 'sonrisa' : null}); busto(g, t, 395, 490, 140, {...ROJA, mira: -0.8, gesto: Math.floor(t * 1.5) % 3 === 1 ? 'guino' : 'sonrisa'}); emoji(g, t, 'enamorada', 470, 330, 34, 0.6); emoji(g, t, 'ojos', 70, 330, 30, 1.1); };
// 1 ella sola en tarima con el microfono, pelo rojo
RS[1] = (g, t) => { escenario(g, t, [255, 70, 90]); g.rect(0, 860, W, 100, [24, 14, 30]); for (let x = 0; x < W; x += 40) g.rect(x, 860, 38, 4, [80, 40, 90]); for (let i = 0; i < 30; i++) { const x = hs(i, 81) * W, y = 870 + hs(i, 82) * 80; g.disco(x, y, 3, 3, [255, 255, 255], 0.3 + 0.5 * (Math.sin(t * 5 + i) > 0)); } cuerpoEntero(g, t, 280, 250, 100, {...ROJA, mira: -0.5 + Math.sin(t * 0.8) * 0.2, gesto: Math.floor(t * 1.2) % 4 === 3 ? 'guino' : 'sonrisa'}); emoji(g, t, 'fuego', 470, 520, 30, 0.5); emoji(g, t, 'fuego', 80, 600, 26, 0.9); };
// 2 el estreno: pantalla gigante con los dos y barra de reproduccion
RS[2] = (g, t) => { g.degradado(0, H, R('#040304', '#0c080a', '#160c10', '#0c080a')); g.rect(40, 250, 460, 470, [20, 18, 22]); g.rect(54, 264, 432, 442, [40, 8, 12]); g.luz(270, 480, 260, [255, 40, 40], 0.3); busto(g, t, 180, 500, 110, {...ANUEL, mira: 0.7}); busto(g, t, 365, 505, 105, {...ROJA, mira: -0.7}); g.rect(54, 680, 432, 26, [10, 10, 12]); g.rect(70, 690, 400 * cl(t / 4), 6, [230, 30, 40]); poli(g, [[250, 440], [250, 520], [310, 480]], [255, 255, 255]); for (let k = 0; k < 6; k++) g.rect(40 + k * 80, 740, 60, 8, [255, 220, 120], 0.3 + 0.7 * (Math.sin(t * 4 + k) > 0)); };
// 3 la historia en el telefono: barras de progreso, etiqueta y el que habla
RS[3] = (g, t) => { g.degradado(0, H, R('#040406', '#0a0a10', '#121220', '#0a0a10')); g.rect(130, 170, 280, 560, [16, 16, 20]); g.rect(142, 196, 256, 510, [48, 20, 24]); busto(g, t, 270, 430, 110, {...ANUEL, mira: Math.sin(t) * 0.5}); for (let k = 0; k < 3; k++) g.rect(152 + k * 82, 206, 76, 4, [255, 255, 255], k === 0 ? 1 : 0.35); g.rect(152 + 0, 206, 76 * cl(t / 3), 4, [255, 255, 255]); const v = cl((t - 0.6) / 0.3); if (v > 0) { g.rect(170, 250, 200 * v, 30, [255, 255, 255], 0.92); g.rect(180, 262, 150 * v, 6, [200, 30, 40]); } };
// 4 la reaccion: el de cerca, signos de exclamacion y llamas
RS[4] = (g, t) => { g.degradado(0, H, R('#0a0204', '#1e0608', '#320a0e', '#1e0608')); for (let i = 0; i < 26; i++) { const x = hs(i, 7) * W, h = 80 + hs(i, 8) * 160 + Math.sin(t * 6 + i) * 30; poli(g, [[x - 26, H], [x + 26, H], [x + Math.sin(t * 3 + i) * 10, H - h]], i % 2 ? [255, 120, 30] : [230, 40, 20]); } busto(g, t, 270, 470, 190, {...ANUEL, mira: Math.sin(t * 2) * 0.3, gesto: 'sorpresa'}); emoji(g, t, 'sorpresa', 90, 420, 40, 0.4); emoji(g, t, 'diablo', 455, 400, 40, 0.8); for (const [x, d] of [[90, 0], [450, 0.4]]) { const y = 200 + Math.sin(t * 6 + d * 9) * 10; g.rect(x - 9, y, 18, 70, [255, 220, 60]); g.rect(x - 9, y + 84, 18, 18, [255, 220, 60]); } };
// 5 la pregunta en redes: burbujas de chat que van apareciendo
RS[5] = (g, t) => { g.degradado(0, H, R('#0e0612', '#1c0c22', '#2a1234', '#1c0c22')); g.luz(270, 420, 300, [255, 60, 140], 0.15); const C = [[230, 40, 90], [90, 70, 200], [40, 160, 120], [230, 120, 40], [200, 60, 200]]; for (let k = 0; k < 5; k++) { const v = cl((t - 0.2 - k * 0.45) / 0.2); if (v <= 0) continue; const y = 175 + k * 100, x0 = 70; g.disco(x0 - 26, y + 22, 20, 20, C[k]); g.rect(x0, y, 420 * v, 46, [250, 250, 252]); poli(g, [[x0, y + 30], [x0, y + 46], [x0 - 12, y + 46]], [250, 250, 252]); } emoji(g, t, 'risa', 455, 140, 34, 1.0); emoji(g, t, 'diablo', 90, 700, 34, 1.6); emoji(g, t, 'enamorada', 460, 690, 34, 2.1); };
// 6 los dos de espaldas, cada uno mirando su telefono, sin confirmar
RS[6] = (g, t) => { g.degradado(0, H, R('#06060c', '#0e1020', '#141830', '#0e1020')); g.luz(270, 300, 240, [255, 60, 60], 0.15); busto(g, t, 150, 480, 140, {...ANUEL, mira: -0.7}); busto(g, t, 395, 490, 130, {...ROJA, mira: 0.7}); for (const x of [150, 395]) { g.rect(x - 22, 640, 44, 74, [16, 16, 20]); g.rect(x - 18, 646, 36, 60, [90, 160, 230], 0.6 + 0.4 * Math.sin(t * 3 + x)); } for (let k = 0; k < 3; k++) g.disco(255 + k * 15, 230, 5, 5, [255, 255, 255], 0.4 + 0.6 * (Math.floor(t * 3) % 3 === k)); emoji(g, t, 'ojos', 270, 330, 36, 0.8); };
// 7 el expediente: dos fichas y sello de signo de pregunta
RS[7] = (g, t) => { g.degradado(0, H, R('#0c0a08', '#1c1610', '#2a2018')); g.rect(40, 180, 460, 600, PAPEL[2]); g.rect(40, 150, 200, 40, PAPEL[1]); for (const [x, o] of [[60, ANUEL], [290, ROJA]]) { g.rect(x, 230, 190, 250, PARED[3]); for (let j = 0; j < 7; j++) g.rect(x, 250 + j * 34, 190, 2, [40, 40, 44]); busto(g, 0, x + 95, 340, 80, o); } g.rect(40, 480, 460, 50, PAPEL[2]); g.rect(250, 230, 40, 250, PAPEL[2]); g.rect(40, 230, 20, 250, PAPEL[2]); g.rect(480, 230, 20, 250, PAPEL[2]); for (let j = 0; j < 3; j++) g.rect(70, 680 + j * 26, 400 - (j % 2) * 80, 6, [90, 80, 60]); const k = cl((t - 0.5) / 0.4); if (k > 0) sello(g, 100, 525, 440, 640, k, [200, 30, 40]); };

// ---------------------------------------------------------------- caso 5: Operacion Criptox (nov-dic 2026). Personajes propios, segun la Fiscalia.
const CX = [];
const corcho = (g) => { g.degradado(0, H, R('#3a2412', '#5a3a1e', '#6e4a26', '#5a3a1e')); for (let i = 0; i < 2600; i++) { const x = hs(i, 11) * W, y = hs(i, 12) * H; g.rect(x, y, 2, 2, hs(i, 13) > 0.5 ? [90, 60, 32] : [44, 28, 14], 0.7); } };
const polaroid = (g, t, x, y, o, gira = 0) => { const dy = Math.sin(t * 1.3 + gira) * 3; g.rect(x - 28, y + 8 + dy, 268, 314, [0, 0, 0], 0.35); g.rect(x, y + dy, 200, 250, [236, 230, 214]); g.rect(x + 12, y + 12 + dy, 176, 176, [60, 56, 60]); for (let j = 0; j < 6; j++) g.rect(x + 12, y + 26 + j * 28 + dy, 176, 2, [40, 38, 42]); busto(g, t, x + 100, y + 112 + dy, 88, o); const P = [236, 230, 214]; g.rect(x - 34, y + 188 + dy, 268, 126, P); g.rect(x - 34, y + dy, 46, 314, P); g.rect(x + 188, y + dy, 46, 314, P); g.rect(x - 34, y + dy, 268, 12, P); for (let j = 0; j < 2; j++) g.rect(x + 30, y + 272 + j * 16 + dy, 140 - j * 40, 6, [70, 64, 56]); g.disco(x + 100, y + 6 + dy, 10, 10, [220, 30, 40]); g.disco(x + 97, y + 3 + dy, 3, 3, [255, 160, 160]); };
const etiqueta = (g, x, y, w) => { g.rect(x, y, w, 34, [190, 40, 34]); g.rect(x + 4, y + 4, w - 8, 26, [214, 60, 44]); };
const OTRO = {uniforme: R('#0a1418', '#14262e', '#1e3a46', '#2a4e5e', '#3a667a')};
const YA = {piel: PIEL_C, cara: {ancho: 0.98, alto: 1.02, mandibula: 0.66, ojo: 1.28, sep: 1.04, nariz: 0.85, ceja: 1, labios: 1.3, labioColor: [150, 50, 50], onda: 0, mechas: 70, rasgado: 0.6}, mujer: true, cadena: true, peloMujer: R('#0a0604', '#1e120a', '#3a2412', '#7a5226', '#d0a050'), uniforme: R('#e8e0d8', '#f0eae2', '#f6f2ec', '#faf8f4', '#ffffff')};
const isla = [[70, 360], [140, 326], [230, 318], [300, 336], [360, 346], [420, 366], [470, 396], [505, 428], [484, 468], [432, 470], [384, 480], [334, 500], [284, 516], [236, 536], [196, 596], [160, 560], [118, 520], [88, 478], [66, 420]];
const pin = (g, t, x, y, k) => { const v = cl((t - k) / 0.25); if (v <= 0) return; const r = 18 + Math.sin(t * 6 + k * 5) * 4; g.disco(x, y, r * 1.9, r * 1.9, [255, 40, 40], 0.18); g.disco(x, y - 14 * v, 12, 12, [220, 30, 40]); g.disco(x, y - 14 * v, 5, 5, [255, 255, 255]); poli(g, [[x - 8, y - 8], [x + 8, y - 8], [x, y + 6]], [220, 30, 40]); };
const billete = (g, x, y, a = 1) => { g.rect(x, y, 90, 44, [70, 110, 70], a); g.rect(x + 4, y + 4, 82, 36, [130, 170, 110], a); g.disco(x + 45, y + 22, 12, 12, [70, 110, 70], a); g.rect(x + 10, y + 10, 18, 6, [70, 110, 70], a); };
const vinilo = (g, t, x, y, r) => { g.disco(x, y, r, r, [16, 16, 18]); for (let k = 0.3; k < 1; k += 0.12) for (let a = 0; a < 6.28; a += 0.05) g.set(Math.round(x + Math.cos(a) * r * k), Math.round(y + Math.sin(a) * r * k), [36, 36, 40]); g.disco(x, y, r * 0.3, r * 0.3, [220, 40, 110]); const a = t * 4; g.linea(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, [90, 90, 100], 3); g.disco(x, y, 6, 6, [10, 10, 10]); };
const bocina = (g, t, x, y, s) => { g.rect(x - s * 0.5, y - s * 0.8, s, s * 1.6, [20, 18, 24]); g.rect(x - s * 0.46, y - s * 0.76, s * 0.92, s * 1.52, [34, 30, 40]); const p = 1 + Math.max(0, Math.sin(t * 9)) * 0.08; for (const [dy, r] of [[-0.4, 0.3], [0.35, 0.4]]) { g.disco(x, y + dy * s, r * s * p, r * s * p, [12, 12, 14]); g.disco(x, y + dy * s, r * s * 0.7 * p, r * s * 0.7 * p, [50, 46, 56]); g.disco(x, y + dy * s, r * s * 0.25, r * s * 0.25, [80, 76, 90]); } };
const discoteca = (g, t) => { g.degradado(0, H, R('#0a0410', '#1a0a26', '#2a1040', '#1a0a26')); for (let k = 0; k < 5; k++) { const a = Math.sin(t * 0.8 + k * 1.3) * 0.4; for (let i = 0; i < 16; i++) g.linea(60 + k * 105, 0, 60 + k * 105 + Math.sin(a + (i - 8) * 0.012) * 1100, Math.cos(a + (i - 8) * 0.012) * 1100, k % 2 ? [255, 60, 200] : [80, 120, 255], 1, 0.05); } };
// 0 gancho: tablero de corcho con las dos fichas, hilo rojo y bocina detras
CX[0] = (g, t) => { corcho(g); g.luz(270, 450, 320, [255, 200, 140], 0.15); polaroid(g, t, 38, 300, NAAY, 0); polaroid(g, t, 302, 330, HUAN, 2); emoji(g, t, 'sorpresa', 460, 250, 32, 0.9); const v = cl(t / 0.8); g.linea(140, 306, 140 + 260 * v, 336, [220, 30, 40], 3); etiqueta(g, 130, 640, 280); };
// 1 mapa de la isla con cuatro pines y luces de patrulla
CX[1] = (g, t) => { g.degradado(0, H, R('#0c2a3a', '#14405a', '#1e5672', '#14405a')); for (let i = 0; i < 60; i++) { const x = (hs(i, 21) * W + t * 20) % W, y = hs(i, 22) * H; g.rect(x, y, 14, 2, [60, 120, 150], 0.5); } poli(g, isla.map(([x, y]) => [x + 4, y + 8]), [8, 24, 32]); poli(g, isla, (px, py) => g.tono(R('#4a5a2a', '#6a7a3a', '#8a9a4a', '#a8b45e'), cl(0.7 - (py - 320) / 400 + hs(px >> 3, py >> 3) * 0.15), px, py)); for (const [x, y, k] of [[210, 380, 0.3], [334, 478, 0.6], [272, 506, 0.9], [462, 444, 1.2]]) pin(g, t, x, y, k); const on = Math.sin(t * 8) > 0; g.luz(80, 120, 160, on ? [255, 30, 30] : [30, 60, 255], 0.35); g.luz(460, 120, 160, on ? [30, 60, 255] : [255, 30, 30], 0.35); };
// 2 rueda de reconocimiento: 16 siluetas que van apareciendo
CX[2] = (g, t) => { g.degradado(0, H, R('#141418', '#22222a', '#2e2e38', '#22222a')); for (let j = 0; j < 10; j++) g.rect(0, 300 + j * 50, W, 2, [70, 70, 80]); g.luz(270, 300, 300, [255, 255, 230], 0.2); for (let i = 0; i < 16; i++) { if (t < i * 0.12) continue; const x = 44 + (i % 8) * 64, y = i < 8 ? 560 : 820; persona(g, x, y, i < 8 ? 150 : 170, 0, {pose: 'quieto', sombra: true}); } };
// 3 letrero de neon en pared de ladrillo, parpadeo
CX[3] = (g, t) => { g.degradado(0, H, R('#140a10', '#22121a', '#2e1822', '#22121a')); for (let y = 0; y < H; y += 30) for (let x = (y / 30) % 2 ? -30 : 0; x < W; x += 60) { g.rect(x + 2, y + 2, 56, 26, [60, 30, 34]); g.rect(x + 2, y + 2, 56, 4, [76, 40, 44]); } const f = (Math.sin(t * 23) > 0.9 || Math.floor(t * 3) % 7 === 3) ? 0.3 : 1; g.luz(270, 330, 260, [90, 255, 120], 0.35 * f); g.luz(270, 470, 260, [255, 60, 200], 0.35 * f); g.rect(70, 380, 400, 6, [90, 255, 120], 0.8 * f); emoji(g, t, 'ojos', 270, 640, 40, 0.7); };
// 4 reproductor: vinilo girando, barra de progreso y bocina
CX[4] = (g, t) => { discoteca(g, t); bocina(g, t, 270, 300, 220); g.rect(70, 480, 400, 300, [24, 14, 34]); g.rect(78, 488, 384, 284, [44, 22, 64]); vinilo(g, t, 270, 610, 100); g.rect(100, 740, 340, 8, [60, 40, 80]); g.rect(100, 740, 340 * ((t / 6) % 1), 8, [255, 60, 160]); g.disco(100 + 340 * ((t / 6) % 1), 744, 9, 9, [255, 255, 255]); };
// 5 ciudad de noche: ruta punteada del telefono a la casa
CX[5] = (g, t) => { g.degradado(0, H, R('#04060c', '#080c18', '#0c1222', '#080c18')); for (let by = 0; by < 7; by++) for (let bx = 0; bx < 5; bx++) { const x = 20 + bx * 104, y = 150 + by * 110; g.rect(x, y, 84, 84, [18, 22, 34]); for (let i = 0; i < 6; i++) g.rect(x + 8 + (i % 3) * 24, y + 10 + Math.floor(i / 3) * 34, 12, 14, hs(bx * 7 + by, i) > 0.5 ? [255, 220, 120] : [40, 44, 60]); } const ruta = [[110, 830], [110, 690], [318, 690], [318, 360], [420, 360], [420, 250]]; let L = 0; const v = cl(t / 3) * 1050; for (let i = 1; i < ruta.length; i++) { const [x0, y0] = ruta[i - 1], [x1, y1] = ruta[i]; const d = Math.hypot(x1 - x0, y1 - y0); for (let s = 0; s < d; s += 18) { if (L + s > v) break; g.rect(x0 + (x1 - x0) * s / d - 4, y0 + (y1 - y0) * s / d - 4, 9, 9, [255, 240, 120]); } L += d; } g.rect(390, 200, 64, 50, [200, 40, 40]); poli(g, [[384, 202], [460, 202], [422, 170]], [230, 60, 60]); g.rect(80, 800, 60, 110, [16, 16, 20]); g.rect(86, 810, 48, 84, [255, 70, 120], 0.9); };
// 6 lluvia de billetes y torre que crece
CX[6] = (g, t) => { g.degradado(0, H, R('#08140c', '#102618', '#1a3a24', '#102618')); g.luz(270, 600, 300, [180, 255, 160], 0.2); for (let i = 0; i < 18; i++) { const y = ((t * 220 + hs(i, 31) * 960) % 1100) - 80, x = hs(i, 32) * 470 + Math.sin(t * 2 + i) * 20; billete(g, x, y, 0.85); } const n = Math.min(14, Math.floor(t * 5)); for (let k = 0; k < n; k++) billete(g, 225 + (k % 2) * 3, 860 - k * 16); emoji(g, t, 'sorpresa', 90, 330, 40, 0.6); };
// 7 la otra cancion: reproductor con la cantante y bocinas
CX[7] = (g, t) => { discoteca(g, t); bocina(g, t, 80, 560, 120); bocina(g, t, 460, 560, 120); g.rect(130, 300, 280, 380, [24, 14, 34]); g.rect(138, 308, 264, 364, [60, 22, 60]); busto(g, t, 270, 480, 120, {...YA, mira: Math.sin(t) * 0.4}); g.rect(160, 640, 220, 8, [60, 40, 80]); g.rect(160, 640, 220 * ((t / 5) % 1), 8, [255, 60, 160]); };
// 8 el tumbe: dos a un lado, el tercero separado por una grieta
CX[8] = (g, t) => { g.degradado(0, H, R('#0a0606', '#1a0c0c', '#2a1212', '#1a0c0c')); const sep = cl(t / 1.5) * 40; busto(g, t, 120 - sep * 0.3, 520, 110, {...NAAY, mira: 0.5}); busto(g, t, 250 - sep * 0.3, 540, 110, {...HUAN, mira: 0.5}); emoji(g, t, 'diablo', 450, 300, 36, 0.8); busto(g, t, 430 + sep, 520, 120, {gesto: 'sonrisa', uniforme: R('#141006', '#2a200c', '#3e3014', '#54421e', '#6a5428'), mira: -0.6}); let x = 345; for (let y = 120; y < 900; y += 20) { const nx = 345 + (hs(y, 9) - 0.5) * 40 + sep * 0.2; g.linea(x, y - 20, nx, y, [255, 60, 60], 3, 0.8); x = nx; } };
// 9 la balanza de la justicia que oscila
CX[9] = (g, t) => { g.degradado(0, H, R('#140e06', '#241a0c', '#342614', '#241a0c')); for (let x = 30; x < W; x += 90) { g.rect(x, 200, 30, 700, [52, 38, 20]); g.rect(x - 6, 190, 42, 16, [70, 52, 28]); } g.luz(270, 420, 260, [255, 220, 140], 0.35); const a = Math.sin(t * 1.6) * 0.18; g.rect(262, 330, 16, 400, ORO[2]); g.rect(200, 720, 140, 20, ORO[1]); const lx = Math.cos(a) * 150, ly = Math.sin(a) * 150; g.linea(270 - lx, 340 - ly, 270 + lx, 340 + ly, ORO[3], 8); for (const sg of [-1, 1]) { const x = 270 + sg * lx, y = 340 + sg * ly; g.linea(x, y, x - 50, y + 140, ORO[4], 2); g.linea(x, y, x + 50, y + 140, ORO[4], 2); g.bola(x, y + 150, 70, 18, ORO.slice(1)); } g.disco(270, 330, 18, 18, ORO[4]); };
// 10 encuesta final: dos barras que se llenan
CX[10] = (g, t) => { discoteca(g, t); g.rect(50, 300, 440, 80, [255, 255, 255], 0.95); for (const [y, p] of [[430, 0.52], [560, 0.48]]) { g.rect(60, y, 420, 90, [120, 20, 60]); g.rect(60, y, 420 * p * cl(t / 1.5), 90, [230, 40, 110]); g.rect(60, y, 420, 6, [255, 120, 180]); } emoji(g, t, 'diablo', 90, 780, 36, 0.8); emoji(g, t, 'risa', 450, 780, 36, 1.2); };

// ---------------------------------------------------------------- caso 6: la guerra (dic 2023). Rasgos de cada uno en pixel art.
const GU = [];
const rayo = (g, t, x, y0, y1) => { let px = x, py = y0; for (let y = y0 + 40; y <= y1; y += 40) { const nx = x + (hs(y, Math.floor(t * 8)) - 0.5) * 70; g.linea(px, py, nx, y, [255, 255, 200], 6); g.linea(px, py, nx, y, [255, 240, 120], 12, 0.3); px = nx; py = y; } };
const arbol = (g, t, x, y, s) => { for (let k = 0; k < 4; k++) poli(g, [[x - s * (0.35 + k * 0.15), y + k * s * 0.3 + s * 0.3], [x + s * (0.35 + k * 0.15), y + k * s * 0.3 + s * 0.3], [x, y + k * s * 0.3 - s * 0.15]], [20 + k * 6, 90 + k * 12, 50 + k * 6]); g.rect(x - s * 0.08, y + s * 1.2, s * 0.16, s * 0.2, MADERA[2]); for (let i = 0; i < 14; i++) { const a = hs(i, 91), b = hs(i, 92); g.disco(x + (a - 0.5) * s * (0.4 + b * 0.8), y + b * s * 1.1, 5, 5, [[255, 60, 60], [255, 220, 60], [80, 160, 255]][i % 3], Math.sin(t * 5 + i) > 0 ? 1 : 0.4); } poli(g, [[x - 12, y - s * 0.1], [x + 12, y - s * 0.1], [x, y - s * 0.3]], [255, 230, 80]); };
const nieve = (g, t) => { for (let i = 0; i < 70; i++) { const x = (hs(i, 93) * W + Math.sin(t + i) * 12) % W, y = (hs(i, 94) * H + t * 60) % H; g.rect(x, y, 4, 4, [255, 255, 255], 0.8); } };
// 0 cara a cara: rojo contra azul, rayo en el medio
GU[0] = (g, t) => { g.degradado(0, H, R('#140404', '#2a0808', '#3e0c0c')); for (let y = 0; y < H; y++) for (let x = 270 + Math.round(Math.sin(y * 0.05) * 10); x < W; x += 2) g.rect(x, y, 2, 1, [8, 14, 40]); g.luz(130, 480, 220, [255, 40, 40], 0.3); g.luz(410, 480, 220, [40, 100, 255], 0.3); busto(g, t, 135, 470, 140, {...ANUEL, mira: 0.8, gesto: Math.floor(t * 2) % 3 === 1 ? 'sonrisa' : null}); busto(g, t, 405, 480, 140, {...ARCANGEL, mira: -0.8}); rayo(g, t, 270, 120, 900); emoji(g, t, 'fuego', 270, 250, 36, 0.3); };
// 1 calendario de diciembre: los dias se tachan
GU[1] = (g, t) => { g.degradado(0, H, R('#0c0c10', '#18181e', '#24242c')); g.rect(50, 220, 440, 520, [236, 232, 222]); g.rect(50, 220, 440, 70, [200, 30, 40]); for (let d = 0; d < 21; d++) { const x = 66 + (d % 7) * 60, y = 310 + Math.floor(d / 7) * 130; g.rect(x, y, 52, 110, [250, 248, 242]); g.rect(x, y, 52, 4, [200, 196, 186]); const dia = d + 1; const marca = [10, 17, 18, 19].indexOf(dia); if (marca >= 0 && t > 0.3 + marca * 0.5) { g.disco(x + 26, y + 55, 24, 24, [200, 30, 40], 0.85); emoji(g, t, 'fuego', x + 26, y + 50, 14, 0.3 + marca * 0.5); } } };
// 2 la demanda: el exmanager entre los dos, papeles y mazo
GU[2] = (g, t) => { g.degradado(0, H, R('#120c06', '#22180c', '#342414')); g.luz(270, 400, 280, [255, 220, 150], 0.25); busto(g, t, 270, 430, 120, {uniforme: R('#141418', '#24242c', '#363640', '#4a4a56', '#5e5e6a'), traje: true, cadena: false, mira: Math.sin(t) * 0.6}); busto(g, t, 90, 560, 100, {...ANUEL, mira: 0.8}); busto(g, t, 450, 570, 100, {...ARCANGEL, mira: -0.8}); for (let k = 0; k < 6; k++) { const x = 80 + ((k * 97 + t * 40) % 380), y = 140 + ((k * 61 + t * 90) % 120); g.rect(x, y, 60, 76, [240, 236, 226]); for (let j = 0; j < 4; j++) g.rect(x + 8, y + 12 + j * 14, 44, 4, [120, 116, 108]); } const a = Math.sin(t * 4) * 0.4; g.linea(420, 820, 420 + Math.cos(a - 2) * 90, 820 + Math.sin(a - 2) * 90, MADERA[3], 10); g.rect(340, 840, 160, 24, MADERA[2]); };
// 3 Feliz Navidad 8: Arcangel con arbol, nieve y microfono
GU[3] = (g, t) => { g.degradado(0, H, R('#04081a', '#0a1430', '#122048', '#0a1430')); nieve(g, t); arbol(g, t, 440, 280, 150); busto(g, t, 230, 460, 160, {...ARCANGEL, mira: 0.6, gesto: Math.floor(t * 2) % 4 === 1 ? 'sonrisa' : null}); microfono(g, t, 230, 720, 140); emoji(g, t, 'diablo', 90, 280, 36, 0.6); };
// 4 Glock Glock Glock: Anuel en el estudio con el reloj de 10 minutos
GU[4] = (g, t) => { g.degradado(0, H, R('#0a0404', '#1a0808', '#2a0c0c', '#1a0808')); for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.rect(x + 2, y + 2, 36, 36, [30, 10, 12], 0.6); g.luz(270, 400, 300, [255, 40, 40], 0.3); busto(g, t, 270, 430, 160, {...ANUEL, audifonos: true, mira: Math.sin(t * 1.5) * 0.5}); microfono(g, t, 270, 700, 130); g.rect(360, 150, 150, 60, [10, 10, 12]); g.rect(366, 156, 138, 48, [40, 10, 10]); const seg = Math.floor(t * 30) % 60; for (let i = 0; i < 4; i++) g.rect(376 + i * 32, 166, 22, 28, [255, 40, 40], 0.4 + 0.6 * ((seg + i) % 2)); emoji(g, t, 'fuego', 80, 220, 34, 0.5); };
// 5 Narcan: vinilo girando y bocinas que vibran
GU[5] = (g, t) => { discoteca(g, t); bocina(g, t, 90, 560, 130); bocina(g, t, 450, 560, 130); vinilo(g, t, 270, 520, 130); busto(g, t, 270, 830, 80, {...ARCANGEL, mira: 0}); emoji(g, t, 'sorpresa', 270, 260, 36, 0.5); };
// 6 Bichota: Anuel recuerda a Karol G en una burbuja
GU[6] = (g, t) => { g.degradado(0, H, R('#08041a', '#140a30', '#20104a', '#140a30')); busto(g, t, 160, 600, 140, {...ANUEL, mira: 0.7, gesto: 'sonrisa'}); for (let k = 0; k < 3; k++) g.disco(250 + k * 30, 420 - k * 40, 10 + k * 5, 10 + k * 5, [255, 255, 255], 0.85); g.disco(390, 250, 140, 130, [255, 255, 255], 0.92); busto(g, t, 390, 230, 90, {...KAROL, mira: -0.5, gesto: 'guino'}); g.rect(250, 380, 280, 30, [255, 255, 255], 0.92); emoji(g, t, 'sorpresa', 470, 520, 34, 0.8); emoji(g, t, 'risa', 80, 300, 34, 1.2); };
// 7 ring de boxeo con marcador: quien gano
GU[7] = (g, t) => { g.degradado(0, H, R('#06060a', '#101018', '#1a1a26')); g.luz(270, 500, 300, [255, 255, 220], 0.25); poli(g, [[40, 900], [500, 900], [440, 640], [100, 640]], [40, 60, 140]); for (let k = 0; k < 3; k++) g.linea(100 - k * 20, 640 - k * 50, 440 + k * 20, 640 - k * 50, [[220, 40, 40], [240, 240, 240], [40, 80, 220]][k], 6); busto(g, t, 150, 560, 110, {...ANUEL, mira: 0.7}); busto(g, t, 390, 565, 110, {...ARCANGEL, mira: -0.7}); for (const [y, c, p] of [[150, [220, 40, 40], 0.55], [250, [40, 90, 230], 0.45]]) { g.rect(60, y, 420, 70, [24, 24, 30]); g.rect(60, y, 420 * p * cl(t / 1.5), 70, c); } emoji(g, t, 'risa', 470, 340, 30, 0.9); emoji(g, t, 'diablo', 70, 340, 30, 1.3); };

// ---------------------------------------------------------------- caso 7: Daddy Yankee y Mireddys (dic 2024). Rasgos propios.
const YANKEE = {cara: {ancho: 1.14, alto: 0.96, mandibula: 0.3, ojo: 0.95, sep: 1.0, nariz: 1.3, ceja: 0.85}, pelo: 'lineup', gafas: 'espejo', barba: 'nada', gesto: 'dientes', plata: true, liso: true, uniforme: R('#0a0a0c', '#16161a', '#222228', '#303038', '#40404a')};
const MIRE = {cuelloAlto: true, aros: true, cara: {ancho: 0.92, alto: 1.08, mandibula: 0.55, ojo: 0.95, sep: 1, nariz: 0.88, ceja: 1.15, labios: 1.05, labioColor: [160, 70, 64], onda: 0, mechas: 50, rasgado: 0.9}, mujer: true, cadena: false, peloMujer: R('#2a0408', '#4a0a10', '#6e1418', '#8e2222', '#b03a30'), uniforme: R('#6a7078', '#868c94', '#a0a6ae', '#b8bec6', '#d0d4da')};
const HERMANA = {cara: {ancho: 0.98, alto: 0.96, mandibula: 0.5, ojo: 0.98, sep: 1.04, nariz: 0.9, ceja: 0.95, labios: 1, labioColor: [190, 80, 90], onda: 0.8, mechas: 30, rasgado: 0.2}, mujer: true, cadena: false, peloMujer: R('#1a0804', '#3a140a', '#5a2412', '#7a361c', '#9a4c2a'), uniforme: R('#0a1a14', '#123024', '#1a4634', '#245c46', '#307458')};
const boveda = (g, t, x, y, r, abierta) => { g.disco(x, y, r + 14, r + 14, [60, 64, 72]); g.disco(x, y, r, r, [110, 116, 128]); g.disco(x, y, r * 0.86, r * 0.86, [140, 146, 158]); const a = t * (abierta ? 0.6 : 0.1); for (let k = 0; k < 6; k++) g.linea(x, y, x + Math.cos(a + k * 1.047) * r * 0.6, y + Math.sin(a + k * 1.047) * r * 0.6, [70, 74, 84], 8); g.disco(x, y, r * 0.18, r * 0.18, [200, 170, 60]); };
const candado = (g, t, x, y, s) => { const b = Math.abs(Math.sin(t * 3)) * 4; for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) g.disco(x + Math.cos(a) * s * 0.32, y - s * 0.1 + Math.sin(a) * s * 0.38 - b, 7, 7, [170, 174, 184]); g.rect(x - s * 0.45, y - s * 0.1, s * 0.9, s * 0.7, ORO[2]); g.rect(x - s * 0.45, y - s * 0.1, s * 0.9, 8, ORO[4]); g.disco(x, y + s * 0.18, 10, 10, [40, 30, 10]); g.rect(x - 4, y + s * 0.18, 8, 24, [40, 30, 10]); };
const anillo = (g, x, y, r, c = ORO) => { for (let a = 0; a < 6.28; a += 0.03) g.disco(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, 5, 5, a > 3.5 && a < 5 ? c[4] : c[2]); };
const YK = [];
// 0 gancho: la foto de boda rota en dos, anillos que se separan
YK[0] = (g, t) => { corcho(g); const sep = Math.min(14, t * 10); polaroid(g, t, 44 - sep, 260, {...YANKEE, mira: 0.6}, 0); polaroid(g, t, 296 + sep, 270, {...MIRE, mira: -0.6}, 1); for (let y = 250; y < 600; y += 20) g.linea(270 + hs(y, 3) * 20 - 10, y, 270 + hs(y + 20, 3) * 20 - 10, y + 20, [20, 10, 8], 4); anillo(g, 230 - sep, 740, 40); anillo(g, 310 + sep, 750, 40); emoji(g, t, 'sorpresa', 270, 860, 34, 0.8); };
// 1 el anuncio: telefono con la noticia y los dos separados por el corazon roto
YK[1] = (g, t) => { g.degradado(0, H, R('#140608', '#260a10', '#3a1018', '#260a10')); g.luz(270, 420, 280, [255, 80, 120], 0.25); busto(g, t, 140, 520, 120, {...YANKEE, mira: 0.7}); busto(g, t, 400, 530, 120, {...MIRE, mira: -0.7}); const r = 60, k = Math.min(1, t / 1.2) * 18; for (const sg of [-1, 1]) g.disco(270 + sg * (36 + k), 250, r * 0.62, r * 0.62, [220, 30, 50]); poli(g, [[270 - 70 - k, 270], [270 + 70 + k, 270], [270 + k * 0.3, 360]], [220, 30, 50]); for (let y = 220; y < 360; y += 14) g.rect(268 + (Math.floor(y / 14) % 2 ? 6 : -6), y, 6, 14, [30, 6, 10]); g.rect(170, 760, 200, 150, [18, 18, 22]); g.rect(178, 768, 184, 134, [240, 240, 236]); g.rect(178, 768, 184, 26, [200, 30, 40]); for (let j = 0; j < 4; j++) g.rect(190, 806 + j * 22, 160 - j * 25, 8, [90, 90, 96]); };
// 2 las empresas: el edificio del sello con las dos hermanas en la oficina
YK[2] = (g, t) => { g.degradado(0, H, R('#060a14', '#0c1426', '#142038', '#0c1426')); g.rect(60, 120, 420, 520, [26, 30, 40]); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) g.rect(80 + i * 66, 200 + j * 62, 46, 40, hs(i, j * 7 + Math.floor(t)) > 0.4 ? [255, 220, 140] : [40, 46, 60], 0.9); g.rect(60, 130, 420, 56, [200, 160, 40]); g.rect(66, 136, 408, 44, [20, 20, 24]); busto(g, t, 170, 820, 110, {...MIRE, mira: 0.5}); busto(g, t, 380, 830, 105, {...HERMANA, mira: -0.5}); };
// 3 la boveda: billetes que intentan salir y una X roja (bloqueado)
YK[3] = (g, t) => { g.degradado(0, H, R('#06100a', '#0c1c12', '#14281a', '#0c1c12')); g.luz(270, 480, 300, [120, 255, 160], 0.2); boveda(g, t, 270, 470, 170, true); for (let k = 0; k < 10; k++) { const v = (t * 0.6 + k * 0.1) % 1; const x = 270 + Math.cos(k * 2.4) * v * 260, y = 470 + Math.sin(k * 2.4) * v * 300 - v * 100; billete(g, x - 45, y - 22, 1 - v * 0.6); } if (t > 1.2) { const a = Math.min(1, (t - 1.2) * 3); g.linea(110, 310, 110 + 320 * a, 310 + 320 * a, [230, 30, 40], 26); g.linea(430, 310, 430 - 320 * a, 310 + 320 * a, [230, 30, 40], 26); } emoji(g, t, 'ojos', 450, 820, 36, 0.4); };
// 4 la demanda: corte, mazo y Yankee serio
YK[4] = (g, t) => { g.degradado(0, H, R('#120c06', '#22180c', '#342414')); g.luz(270, 380, 280, [255, 220, 150], 0.25); for (let x = 40; x < W; x += 110) { g.rect(x, 120, 40, 560, [70, 56, 40]); g.rect(x - 8, 110, 56, 18, [96, 78, 56]); } busto(g, t, 270, 470, 150, {...YANKEE, mira: Math.sin(t) * 0.4, traje: true, cadena: false}); for (let k = 0; k < 5; k++) { const x = 60 + ((k * 97 + t * 40) % 400), y = 140 + ((k * 61 + t * 90) % 110); g.rect(x, y, 60, 76, [240, 236, 226]); for (let j = 0; j < 4; j++) g.rect(x + 8, y + 12 + j * 14, 44, 4, [120, 116, 108]); } const a = Math.sin(t * 4) * 0.4; g.rect(330, 860, 180, 26, MADERA[2]); g.linea(420, 840, 420 + Math.cos(a - 2) * 90, 840 + Math.sin(a - 2) * 90, MADERA[3], 12); };
// 5 el acuerdo: calendario en el 20 y candado sobre el dinero congelado
YK[5] = (g, t) => { g.degradado(0, H, R('#04081a', '#0a1430', '#122048', '#0a1430')); for (let i = 0; i < 40; i++) g.rect(hs(i, 5) * W, hs(i, 6) * H, 3, 3, [180, 220, 255], 0.6); for (let k = 0; k < 9; k++) billete(g, 90 + (k % 3) * 120, 560 + Math.floor(k / 3) * 60, 0.95); for (let x = 70; x < 480; x += 8) g.rect(x, 540 + Math.sin(x * 0.1 + t * 2) * 4, 6, 6, [160, 220, 255], 0.5); candado(g, t, 270, 520, 160); g.rect(150, 150, 240, 200, [236, 232, 222]); g.rect(150, 150, 240, 50, [200, 30, 40]); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) g.rect(160 + i * 46, 210 + j * 46, 40, 40, [250, 248, 242]); const v = Math.min(1, t / 0.8); g.disco(270, 290, 40 * v, 40 * v, [200, 30, 40], 0.75); };
// 6 el presidente de vuelta: Yankee en su escritorio con traje
YK[6] = (g, t) => { g.degradado(0, H, R('#0e0a04', '#1e1608', '#30220c', '#1e1608')); g.luz(270, 420, 300, [255, 210, 120], 0.3); for (let k = 0; k < 12; k++) g.rect(hs(k, 8) * W, ((hs(k, 9) * H + t * 50) % H), 8, 14, ORO[3], 0.7); busto(g, t, 270, 480, 170, {...YANKEE, traje: true, mira: Math.sin(t * 0.8) * 0.3}); g.rect(40, 740, 460, 40, MADERA[3]); g.rect(40, 780, 460, 180, MADERA[2]); g.rect(200, 700, 140, 40, ORO[2]); g.rect(206, 706, 128, 28, [30, 24, 10]); emoji(g, t, 'fuego', 90, 220, 34, 0.6); };
// 7 encuesta: quien tiene la razon
YK[7] = (g, t) => { g.degradado(0, H, R('#06060a', '#101018', '#1a1a26')); g.luz(270, 500, 300, [255, 255, 220], 0.2); busto(g, t, 150, 600, 110, {...YANKEE, mira: 0.7}); busto(g, t, 390, 605, 110, {...MIRE, mira: -0.7}); for (const [y, c, p] of [[150, [230, 170, 40], 0.5], [250, [200, 60, 120], 0.5]]) { g.rect(60, y, 420, 70, [24, 24, 30]); g.rect(60, y, 420 * p * cl(t / 1.5), 70, c); } emoji(g, t, 'diablo', 70, 360, 30, 1.0); emoji(g, t, 'sorpresa', 470, 360, 30, 1.4); };

// ---------------------------------------------------------------- caso 8: CDobleta y los 45 anos (oct 2026). Rasgos propios.
const CDOB = {cara: {ancho: 1.04, alto: 1.02, mandibula: 0.42, ojo: 0.9, sep: 1.04, nariz: 1.05, ceja: 1.05}, piel: PIEL_C, pelo: 'rizoLineup', gafas: 'redondas', barba: 'fina', labios: true, tatuCara: true, tatuajes: true, capucha: true, uniforme: R('#3a0608', '#6a1014', '#981c20', '#bc2e2c', '#d84a40')};
// sargento Eliezer Ramos Velez: piel clara, pelo al ras castano claro, barba de dos dias, uniforme de la Policia de PR
const SGT = {cara: {ancho: 1.02, alto: 1.0, mandibula: 0.46, ojo: 0.95, sep: 1.0, nariz: 1.0, ceja: 0.9}, piel: PIEL_T, pelo: 'rapado', barba: 'sombra', cadena: false, liso: true, policia: true, peloColor: R('#3a2614', '#5a3c20', '#7a5630', '#9a7244'), uniforme: R('#04070f', '#0a1020', '#121c34', '#1c2a4a', '#283a60')};
// retrato enmarcado: el busto se dibuja aparte y se recorta al marco
const retrato = (g, t, x0, y0, w, h, look, s, fondo) => { const d2 = new Uint8ClampedArray(W * H * 4), g2 = lienzo(d2); g2.degradado(y0, y0 + h, fondo); busto(g2, t, x0 + w / 2, y0 + h * 0.42, s, look); for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) { const i = (y * W + x) * 4; g.set(x, y, [d2[i], d2[i + 1], d2[i + 2]]); } const b = 10; g.rect(x0 - b, y0 - b, w + 2 * b, b, ORO[2]); g.rect(x0 - b, y0 + h, w + 2 * b, b, ORO[1]); g.rect(x0 - b, y0, b, h, ORO[2]); g.rect(x0 + w, y0, b, h, ORO[1]); g.rect(x0 - b, y0 - b, w + 2 * b, 3, ORO[4]); g.linea(x0 - b, y0 + 36, x0 + 36, y0 - b, [10, 10, 12], 14); };
const residencial = (g, t) => { g.degradado(0, H, R('#04060e', '#0a0e1c', '#12182c', '#0a0e1c')); for (const [x, w, h] of [[0, 200, 520], [210, 150, 440], [370, 170, 560]]) { g.rect(x, H - 260 - h, w, h, [36, 38, 48]); for (let i = 0; i < Math.floor(w / 40); i++) for (let j = 0; j < Math.floor(h / 60); j++) g.rect(x + 14 + i * 40, H - 240 - h + j * 60, 22, 30, hs(x + i, j) > 0.55 ? [255, 210, 130] : [22, 24, 32], 0.9); } g.rect(0, H - 260, W, 260, [28, 28, 34]); };
// letrero pixel dentro de la escena (se mueve con la camara, nunca queda vacio)
const GLIFO = {'4': ['10010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '11110'], Y: ['10001', '01010', '00100', '00100', '00100'], E: ['11111', '10000', '11110', '10000', '11111'], A: ['01110', '10001', '11111', '10001', '10001'], R: ['11110', '10001', '11110', '10010', '10001'], S: ['01111', '10000', '01110', '00001', '11110'], ' ': ['000', '000', '000', '000', '000'], '?': ['01110', '10001', '00110', '00000', '00100']};
const rotulo = (g, txt, cx, cy, q, c) => { const ancho = [...txt].reduce((a, ch) => a + (GLIFO[ch][0].length + 1) * q, -q); let x = cx - ancho / 2; for (const ch of txt) { const m = GLIFO[ch]; for (let j = 0; j < 5; j++) for (let i = 0; i < m[j].length; i++) if (m[j][i] === '1') g.rect(x + i * q, cy - 2.5 * q + j * q, q, q, c); x += (m[0].length + 1) * q; } };
const sirenaCD = (g, t) => { const on = Math.floor(t * 4) % 2; g.luz(120, 420, 260, on ? [255, 40, 40] : [40, 80, 255], 0.35); g.luz(420, 420, 260, on ? [40, 80, 255] : [255, 40, 40], 0.35); };
const CD = [];
// 0 gancho: ficha con la pared de estaturas y el 45 gigante
CD[0] = (g, t) => { paredFicha(g, t); const z = 1 + t * 0.03; busto(g, t, 270, 400, 190 * z, {...CDOB, mira: Math.sin(t * 0.8) * 0.3, gesto: 'dientes'}); g.rect(110, 630, 320, 84, [10, 10, 12]); g.rect(118, 638, 304, 68, [232, 232, 226]); rotulo(g, '45 YEARS', 270, 672, 6, [16, 16, 20]); flash(g, t, 1.4); };
// 1 la noche del 29 de marzo: entrada del residencial con luces de patrulla y una vela
CD[1] = (g, t) => { residencial(g, t); sirenaCD(g, t); retrato(g, t, 140, 250, 260, 300, {...SGT, mira: 0}, 100 * (1 + t * 0.015), R('#0c1428', '#16223e', '#203256')); for (const [x, c] of [[176, [230, 40, 60]], [206, [255, 255, 255]], [334, [230, 40, 60]], [364, [255, 255, 255]]]) { g.linea(x, 640, x + 4, 590, [40, 110, 50], 3); g.disco(x + 4, 586, 10, 9, c); g.disco(x + 4, 586, 4, 4, [255, 220, 80]); } g.rect(150, 700, 240, 16, [240, 200, 40]); for (let x = 150; x < 390; x += 40) g.rect(x, 700, 20, 16, [20, 20, 24]); const fl = 1 + Math.sin(t * 9) * 0.15; g.rect(258, 830, 24, 60, [236, 230, 214]); g.disco(270, 822, 8 * fl, 14 * fl, [255, 200, 80]); g.luz(270, 830, 90, [255, 200, 120], 0.3); g.rect(200, 896, 140, 44, [30, 50, 120]); g.disco(270, 918, 16, 16, ORO[3]); };
// 2 la acusacion: corte federal, mazo y la amenaza de pena de muerte
CD[2] = (g, t) => { g.degradado(0, H, R('#120c06', '#22180c', '#342414')); g.luz(270, 380, 280, [255, 220, 150], 0.25); for (let x = 40; x < W; x += 110) { g.rect(x, 120, 40, 560, [70, 56, 40]); g.rect(x - 8, 110, 56, 18, [96, 78, 56]); } busto(g, t, 270, 480, 150, {...CDOB, mira: Math.sin(t) * 0.4}); const a = Math.sin(t * 4) * 0.4; g.rect(330, 860, 180, 26, MADERA[2]); g.linea(420, 840, 420 + Math.cos(a - 2) * 90, 840 + Math.sin(a - 2) * 90, MADERA[3], 12); };
// 3 el acuerdo: papel firmado y la barra de 27 a 32 anos
CD[3] = (g, t) => { g.degradado(0, H, R('#0a0c10', '#14181e', '#1e242c')); g.rect(110, 220, 320, 400, [240, 236, 226]); for (let j = 0; j < 9; j++) g.rect(140, 270 + j * 30, 260 - (j % 3) * 40, 6, [120, 116, 108]); const v = Math.min(1, t / 1.2); for (let x = 0; x < 160 * v; x += 2) g.rect(160 + x, 580 + Math.sin(x * 0.15) * 8, 3, 3, [20, 30, 120]); g.rect(60, 640, 420, 36, [30, 34, 44]); g.rect(60 + 420 * 27 / 50, 640, 420 * 5 / 50, 36, [60, 200, 100]); };
// 4 la fiscalia pide 45: la barra se pasa del rango y se pone roja
CD[4] = (g, t) => { g.degradado(0, H, R('#140404', '#2a0808', '#3e0c0c')); g.luz(270, 420, 300, [255, 40, 40], 0.25); const v = Math.min(1, t / 1.5); g.rect(60, 560, 420, 60, [30, 34, 44]); g.rect(60 + 420 * 27 / 50, 560, 420 * 5 / 50, 60, [60, 200, 100], 0.8); g.rect(60, 560, 420 * (32 + 13 * v) / 50, 18, [230, 40, 40]); g.linea(60 + 420 * 45 / 50, 540, 60 + 420 * 45 / 50, 640, [255, 255, 255], 4); busto(g, t, 270, 880, 90, {...CDOB, mira: 0}); flash(g, t, 1.8); };
// 5 pidio perdon: microfono en la corte
CD[5] = (g, t) => { g.degradado(0, H, R('#0a0806', '#1a140c', '#2a2014', '#1a140c')); g.luz(270, 380, 260, [255, 230, 180], 0.3); busto(g, t, 270, 450, 160, {...CDOB, mira: -0.2}); microfono(g, t, 270, 720, 130); g.rect(60, 820, 420, 140, MADERA[2]); g.rect(60, 820, 420, 14, MADERA[3]); };
// 6 la apelacion: corte de Boston con columnas y nieve
CD[6] = (g, t) => { g.degradado(0, H, R('#0a1020', '#142038', '#1e3050', '#142038')); nieve(g, t); poli(g, [[60, 330], [480, 330], [270, 200]], [200, 200, 206]); g.rect(70, 330, 400, 30, [180, 180, 188]); for (let x = 90; x < 460; x += 70) { g.rect(x, 360, 34, 320, [214, 214, 220]); g.rect(x - 6, 360, 46, 12, [190, 190, 198]); } g.rect(50, 680, 440, 40, [170, 170, 178]); for (let k = 0; k < 4; k++) { const x = 100 + ((k * 120 + t * 60) % 340), y = 760 + (k % 2) * 40; g.rect(x, y, 60, 76, [240, 236, 226]); for (let j = 0; j < 4; j++) g.rect(x + 8, y + 12 + j * 14, 44, 4, [120, 116, 108]); } };
// 7 encuesta: rebajarle o no
CD[7] = (g, t) => { g.degradado(0, H, R('#06060a', '#101018', '#1a1a26')); g.luz(270, 560, 300, [255, 255, 220], 0.2); busto(g, t, 270, 610, 130, {...CDOB, mira: 0}); for (const [y, c, p] of [[150, [60, 200, 100], 0.5], [250, [230, 40, 40], 0.5]]) { g.rect(60, y, 420, 70, [24, 24, 30]); g.rect(60, y, 420 * p * cl(t / 1.5), 70, c); } emoji(g, t, 'sorpresa', 70, 380, 30, 1.0); emoji(g, t, 'ojos', 470, 380, 30, 1.4); };

// ---------------------------------------------------------------- caso 9: Anuel indultado por Trump (dic 2026)
const selloRojo = (g, t, x, y, w, h, c, desde = 0) => { const v = t - desde; if (v < 0) return; const z = v < 0.18 ? 1.8 - v / 0.18 * 0.8 : 1; const W2 = w * z, H2 = h * z; for (let k = 0; k < 7; k++) { g.rect(x - W2 / 2 + k, y - H2 / 2 + k, W2 - 2 * k, 1, c, 0.9); g.rect(x - W2 / 2 + k, y + H2 / 2 - k, W2 - 2 * k, 1, c, 0.9); g.rect(x - W2 / 2 + k, y - H2 / 2 + k, 1, H2 - 2 * k, c, 0.9); g.rect(x + W2 / 2 - k, y - H2 / 2 + k, 1, H2 - 2 * k, c, 0.9); } if (v < 0.25) g.rect(0, 0, W, H, [255, 255, 255], 0.3 * (1 - v / 0.25)); };
const bandera = (g, t, x, y, w, h) => { for (let j = 0; j < 13; j++) for (let i = 0; i < w; i += 2) { const ola = Math.sin(i * 0.04 - t * 3) * 6; g.rect(x + i, y + j * h / 13 + ola, 2, h / 13 + 1, j % 2 ? [240, 240, 236] : [190, 30, 40]); } for (let i = 0; i < w * 0.42; i += 2) { const ola = Math.sin(i * 0.04 - t * 3) * 6; g.rect(x + i, y + ola, 2, h * 7 / 13, [30, 44, 100]); } for (let k = 0; k < 20; k++) g.set(x + 8 + (k % 5) * w * 0.08, y + 10 + Math.floor(k / 5) * h * 0.1 + Math.sin((8 + (k % 5) * w * 0.08) * 0.04 - t * 3) * 6, [255, 255, 255]); };
const firma = (g, t, x, y, largo, desde = 0) => { const v = cl((t - desde) / 1.2); for (let i = 0; i < largo * v; i += 1.5) g.rect(x + i, y + Math.sin(i * 0.18) * 10 * Math.sin(i * 0.05), 3, 3, [20, 30, 110]); };

const PIEL_N = R('#4a2414', '#8a4c2c', '#c27646', '#e2965e', '#f0b47e', '#f8d0a4'); // bronceado anaranjado
const TRUMP = {cara: {ancho: 1.16, alto: 1.02, mandibula: 0.18, ojo: 0.68, sep: 1.06, nariz: 1.05, ceja: 0.75, labios: 0.8}, piel: PIEL_N, pin: true, pelo: 'copete', peloColor: R('#8a7448', '#b8a070', '#d8c494', '#ecdcb6', '#faf2da'), barba: 'nada', traje: true, cadena: false, tatuCuello: false, aretes: false, viejo: true, liso: true, uniforme: R('#060a18', '#0c142a', '#141e3c', '#1e2a52', '#2a3866')};
const confeti = (g, t, desde = 0, n = 70) => { const v = t - desde; if (v < 0) return; const C3 = [[255, 216, 74], [255, 255, 255], [230, 40, 60], [60, 120, 255], [80, 220, 120]]; for (let i = 0; i < n; i++) { const x = (hs(i, 51) * W + Math.sin(v * 3 + i) * 20) % W, y = -20 + ((hs(i, 52) * 400 + v * (160 + hs(i, 53) * 160)) % (H + 40)), a = v * 6 + i; g.rect(x, y, 6 + Math.cos(a) * 4, 8, C3[i % 5]); } };
const rayos = (g, t, x, y, c, n = 10) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + t * 0.6; g.linea(x, y, x + Math.cos(a) * 520, y + Math.sin(a) * 520, c, 18, 0.07); } };
const latido = (t, f = 2.2) => 1 + Math.sin(t * f) * 0.012;
const AI = [];
// 0 gancho: ficha de 2016, el sello PARDONED cae sobre el letrero y la imagen tiembla
AI[0] = (g, t) => { paredFicha(g, t); const sacude = t > 0.5 && t < 0.8 ? Math.sin(t * 90) * 6 : 0; const z = (1 + t * 0.03) * latido(t); busto(g, t, 270 + sacude, 400 + Math.sin(t * 2) * 3, 190 * z, {...ANUEL, mira: Math.sin(t * 0.8) * 0.3}); g.rect(110 + sacude, 630, 320, 84, [10, 10, 12]); g.rect(118 + sacude, 638, 304, 68, [232, 232, 226]); selloRojo(g, t, 270 + sacude, 672, 330, 96, [220, 30, 36], 0.5); flash(g, t, 1.6); };
// 1 Trump firma el indulto en el escritorio de la Casa Blanca
AI[1] = (g, t) => { g.degradado(0, H, R('#0a1024', '#142040', '#1e2e58', '#142040')); rayos(g, t, 270, 300, [255, 230, 160]); g.luz(270, 300, 300, [255, 230, 180], 0.25); bandera(g, t, 360, 120, 160, 120); g.rect(40, 120, 70, 420, [120, 20, 30]); g.rect(40, 120, 70, 20, ORO[2]); busto(g, t, 270, 360 + Math.sin(t * 2) * 3, 150 * latido(t), {...TRUMP, mira: Math.sin(t * 1.3) * 0.35}); g.rect(0, 600, W, 360, MADERA[1]); g.rect(0, 600, W, 20, MADERA[3]); g.rect(140, 640, 260, 170, [244, 240, 228]); g.rect(140, 640, 260, 26, [24, 44, 90]); for (let j = 0; j < 3; j++) g.rect(165, 685 + j * 20, 200 - (j % 2) * 50, 5, [130, 126, 118]); firma(g, t, 175, 785, 160, 0.2); const p = cl((t - 0.2) / 1.2); g.linea(175 + 160 * p, 785 + Math.sin(t * 20) * 4, 215 + 160 * p, 715, [20, 20, 24], 7); g.disco(355, 760, 26, 26, ORO[3], 0.5); };
// 2 la lista del Departamento de Justicia baja y se para en su nombre
AI[2] = (g, t) => { g.degradado(0, H, R('#0a0c12', '#141820', '#1e242e')); const off = Math.max(0, 1 - t / 0.7) * 300; g.rect(50, 150, 440, 600, [244, 244, 240]); for (let j = -8; j < 14; j++) { const y = 220 + j * 36 + off; if (y < 205 || y > 735) continue; g.rect(70, y, 150, 8, [90, 90, 96]); g.rect(240, y, 110, 8, [150, 150, 156]); g.rect(370, y, 100, 8, [150, 150, 156]); g.rect(60, y + 22, 420, 1, [210, 210, 214]); } g.rect(50, 150, 440, 50, [24, 44, 90]); const v = cl((t - 0.7) / 0.4); g.rect(56, 466, 428 * v, 46, [255, 220, 40], 0.85); if (v >= 1 && Math.floor(t * 4) % 2) g.rect(52, 462, 436, 54, [255, 255, 255], 0.15); for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; g.disco(270 + Math.cos(a) * 230, 489 + Math.sin(a) * 40, 4, 4, [255, 240, 140], 0.8); } };
// 3 el mismo dia: indulto postumo a Billie Holiday (gardenias que caen y microfono antiguo, sin cara)
AI[3] = (g, t) => { g.degradado(0, H, R('#120c06', '#2a1e10', '#3e2e1a', '#2a1e10')); g.luz(270, 420, 280 + Math.sin(t * 3) * 20, [255, 210, 150], 0.3); for (let k = 0; k < 400; k++) g.set(hs(k, 1) * W, (hs(k, 2) * H + t * 20) % H, [255, 230, 190], 0.15); microfono(g, t, 270, 560, 170); const fl = (x, y, r, a0) => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + a0; g.disco(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.5, [248, 244, 232]); } g.disco(x, y, r * 0.35, r * 0.35, [236, 220, 150]); }; for (let i = 0; i < 6; i++) fl(60 + i * 85 + Math.sin(t * 2 + i) * 20, (hs(i, 9) * 300 + t * 90) % (H + 80) - 40, 22 + (i % 3) * 8, t + i); };
// 4 pantalla dividida: Trump levanta el indulto firmado y a Anuel le llega el papel
AI[4] = (g, t) => { g.degradado(0, H, R('#0a1024', '#142040', '#1e2e58')); g.rect(270, 0, 270, H, [30, 8, 14]); g.luz(405, 420, 260, [255, 60, 80], 0.25); g.luz(135, 420, 260, [255, 230, 160], 0.25); busto(g, t, 135, 430 + Math.sin(t * 2) * 3, 105 * latido(t), {...TRUMP, mira: 0.4}); busto(g, t, 405, 430 + Math.abs(Math.sin(t * 3)) * -10, 105 * latido(t, 3), {...ANUEL, mira: -0.4}); g.rect(266, 0, 8, H, [255, 255, 255]); const v = cl((t - 0.3) / 0.9), px = 160 + v * 240, py = 640 - Math.sin(v * Math.PI) * 220; g.rect(px - 40, py - 28, 80, 56, [244, 240, 228]); g.rect(px - 40, py - 28, 80, 10, [24, 44, 90]); for (let j = 0; j < 3; j++) g.rect(px - 30, py - 8 + j * 10, 60, 3, [130, 126, 118]); if (v >= 1) confeti(g, t, 1.2, 50); };
// 5 sin motivo: Anuel, signos de pregunta que rebotan y el disco nuevo girando
AI[5] = (g, t) => { g.degradado(0, H, R('#08040e', '#140a22', '#201034', '#140a22')); rayos(g, t, 270, 430, [180, 80, 255], 8); g.luz(270, 360, 300, [180, 80, 255], 0.25); busto(g, t, 270, 430 + Math.sin(t * 2) * 4, 150 * latido(t), {...ANUEL, mira: Math.sin(t * 1.5) * 0.6}); vinilo(g, t, 440, 820, 70 + Math.sin(t * 4) * 3); for (let k = 0; k < 3; k++) rotulo(g, '?', 90 + k * 180, 240 - Math.abs(Math.sin(t * 4 + k)) * 40, 12, [255, 216, 74]); };
// 6 encuesta: se lo merecia
AI[6] = (g, t) => { g.degradado(0, H, R('#06060a', '#101018', '#1a1a26')); g.luz(270, 560, 300, [255, 255, 220], 0.2); busto(g, t, 270, 590 + Math.sin(t * 2) * 3, 130 * latido(t), {...ANUEL, mira: Math.sin(t) * 0.3}); for (const [y, c, p] of [[150, [60, 200, 100], 0.62], [250, [230, 40, 40], 0.38]]) { g.rect(60, y, 420, 70, [24, 24, 30]); g.rect(60, y, 420 * p * cl(t / 1.5), 70, c); } emoji(g, t, 'sorpresa', 70, 380, 30, 1.0); emoji(g, t, 'ojos', 470, 380, 30, 1.4); };
// 7 Anuel en el escenario con confeti
AI[7] = (g, t) => { escenario(g, t, [255, 60, 60]); busto(g, t, 270, 470 + Math.abs(Math.sin(t * 3)) * -12, 170 * latido(t, 3), {...ANUEL, mira: Math.sin(t * 1.2) * 0.4}); confeti(g, t, 0, 60); };

// ---------------------------------------------------------------- caso 10: la voz de EoO y la demanda de 16 millones (ene 2026)
const BENITO = {cara: {ancho: 0.92, alto: 1.1, mandibula: 0.42, ojo: 0.9, sep: 0.98, nariz: 1.3, ceja: 1.1}, piel: PIEL_T, pelo: 'rizado', gafas: 'oscuras', barba: 'chiva', labios: true, camisa: [176, 206, 236], cadena: false, liso: true, uniforme: R('#5a4a3c', '#7a6a5a', '#9a8a78', '#b8a894', '#d2c4b0')};
const telefono = (g, t, x, y, w, h, onda = 1) => { g.rect(x - 6, y - 6, w + 12, h + 12, [14, 14, 16]); g.rect(x, y, w, h, [11, 20, 26]); for (let k = 0; k < 40; k++) g.set(x + hs(k, 7) * w, y + hs(k, 8) * h, [30, 44, 50]); g.rect(x, y, w, h * 0.1, [32, 44, 52]); g.disco(x + w * 0.14, y + h * 0.05, h * 0.03, h * 0.03, [140, 150, 156]); const by = y + h * 0.45, bh = h * 0.13; g.rect(x + w * 0.08, by, w * 0.84, bh, [0, 92, 75]); g.disco(x + w * 0.2, by + bh / 2, bh * 0.32, bh * 0.32, [220, 240, 236]); poli(g, [[x + w * 0.185, by + bh * 0.36], [x + w * 0.185, by + bh * 0.64], [x + w * 0.225, by + bh * 0.5]], [0, 92, 75]); const p = (t * 0.6) % 1; for (let i = 0; i < 22; i++) { const bx = x + w * 0.3 + i * w * 0.026, a = (0.25 + hs(i, 3) * 0.7) * (0.7 + Math.sin(t * 9 + i) * 0.3 * onda); g.rect(bx, by + bh / 2 - bh * 0.35 * a, Math.max(2, w * 0.014), bh * 0.7 * a, i / 22 < p ? [120, 240, 200] : [170, 200, 196]); } g.rect(x + w * 0.74, by + bh * 0.72, w * 0.1, 3, [120, 200, 255]); };
const consola = (g, t, y) => { g.rect(0, y, W, H - y, [26, 26, 32]); g.rect(0, y, W, 14, [60, 60, 70]); for (let i = 0; i < 12; i++) { const x = 30 + i * 41; g.rect(x, y + 40, 6, 140, [12, 12, 14]); g.rect(x - 8, y + 70 + Math.sin(t * 2 + i) * 40 + 40, 22, 12, [200, 200, 210]); for (let j = 0; j < 8; j++) g.rect(x + 14, y + 170 - j * 14, 8, 10, j < 3 + Math.abs(Math.sin(t * 6 + i)) * 5 ? (j > 5 ? [255, 60, 60] : [80, 230, 120]) : [30, 40, 34]); } };
const BB = [];
// 0 gancho: Benito con la pava y una nota de voz que vale 16 millones
BB[0] = (g, t) => { g.degradado(0, H, R('#04140c', '#0a2418', '#123622', '#0a2418')); g.luz(270, 360, 300, [80, 255, 160], 0.2); const z = 1 + t * 0.03; busto(g, t, 270, 380, 170 * z, {...BENITO, mira: Math.sin(t * 0.8) * 0.3}); telefono(g, t, 150, 560, 240, 170); };
// 1 la nota de voz de WhatsApp en primer plano
BB[1] = (g, t) => { g.degradado(0, H, R('#020806', '#06140e', '#0a2016')); g.luz(270, 460, 300, [60, 255, 150], 0.18); telefono(g, t, 90, 160, 360, 560, 1.4); };
// 2 el estudio: la nota de voz entra a la consola
BB[2] = (g, t) => { g.degradado(0, H, R('#0a0612', '#160c24', '#221236')); g.luz(270, 300, 280, [255, 120, 200], 0.2); bocina(g, t, 90, 360, 120); bocina(g, t, 450, 360, 120); telefono(g, t, 200, 220, 140, 110); for (let i = 0; i < 40; i++) { const x = 270 + Math.sin(i * 0.5 + t * 4) * 30, y = 340 + i * 6; g.disco(x, y, 3, 3, [120, 240, 200], 0.6); } consola(g, t, 600); };
// 3 el contador de reproducciones subiendo
BB[3] = (g, t) => { g.degradado(0, H, R('#040404', '#0c0c0c', '#161616')); g.disco(270, 330, 120, 120, [30, 215, 96]); poli(g, [[240, 270], [240, 390], [330, 330]], [10, 10, 10]); for (let i = 0; i < 12; i++) { const h = 40 + i * i * 2.6 * cl(t / 1.4); g.rect(60 + i * 36, 700 - h, 26, h, [30, 215, 96], 0.85); } g.rect(50, 702, 440, 4, [80, 80, 80]); };
// 4 la demanda en un tribunal de Puerto Rico
BB[4] = (g, t) => { g.degradado(0, H, R('#120c06', '#22180c', '#342414')); g.luz(270, 380, 280, [255, 220, 150], 0.25); for (let x = 40; x < W; x += 110) { g.rect(x, 120, 40, 560, [70, 56, 40]); g.rect(x - 8, 110, 56, 18, [96, 78, 56]); } g.rect(150, 330, 240, 300, [244, 240, 228]); for (let j = 0; j < 8; j++) g.rect(175, 380 + j * 26, 190 - (j % 3) * 40, 6, [120, 116, 108]); selloRojo(g, t, 270, 590, 200, 60, [220, 30, 36], 0.6); const a = Math.sin(t * 4) * 0.4; g.rect(330, 860, 180, 26, MADERA[2]); g.linea(420, 840, 420 + Math.cos(a - 2) * 90, 840 + Math.sin(a - 2) * 90, MADERA[3], 12); };
// 5 que la quiten de todas las plataformas
BB[5] = (g, t) => { g.degradado(0, H, R('#08080c', '#121218', '#1c1c24')); const C2 = [[30, 215, 96], [250, 40, 60], [250, 60, 140], [240, 240, 240]]; for (let k = 0; k < 4; k++) { const x = 90 + (k % 2) * 220, y = 260 + Math.floor(k / 2) * 230; g.rect(x, y, 140, 140, C2[k]); g.rect(x + 10, y + 10, 120, 120, [20, 20, 26]); poli(g, [[x + 55, y + 45], [x + 55, y + 95], [x + 95, y + 70]], C2[k]); if (t > 0.4 + k * 0.3) { g.linea(x - 6, y - 6, x + 146, y + 146, [230, 30, 30], 12); g.linea(x + 146, y - 6, x - 6, y + 146, [230, 30, 30], 12); } } };
// 6 no es la primera vez: 2023
BB[6] = (g, t) => { g.degradado(0, H, R('#140408', '#260a12', '#3a101c', '#260a12')); g.luz(270, 420, 300, [255, 80, 120], 0.22); busto(g, t, 270, 470, 150, {...BENITO, gafas: false, mira: -0.3}); g.rect(330, 150, 160, 160, [240, 236, 226]); g.rect(330, 150, 160, 40, [200, 30, 40]); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) g.rect(342 + i * 29, 200 + j * 26, 20, 16, j === 2 && i === 3 ? [200, 30, 40] : [190, 186, 176]); };
// 7 encuesta: le deben pagar
BB[7] = (g, t) => { g.degradado(0, H, R('#06060a', '#101018', '#1a1a26')); g.luz(270, 560, 300, [255, 255, 220], 0.2); busto(g, t, 270, 600, 125, {...BENITO, mira: 0}); for (const [y, c] of [[150, [60, 200, 100]], [250, [230, 40, 40]]]) { g.rect(60, y, 420, 70, [24, 24, 30]); g.rect(60, y, 210 * cl(t / 1.5), 70, c); } emoji(g, t, 'sorpresa', 70, 380, 30, 1.0); emoji(g, t, 'ojos', 470, 380, 30, 1.4); };

export const TEMAS14 = {
  anuel2016: {planos: D, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}, {s: 'APR 3 2016', y: 636, size: 30, desde: 0.2, color: '#111111'}],
    1: [{s: 'SAN JUAN, PR', y: 170, size: 34, desde: 0.3, color: '#ff7ad8'}],
    3: [{s: '3 GUNS', y: 160, size: 44, desde: 0.3, color: '#ffffff'}, {s: '152 ROUNDS', y: 230, size: 34, desde: 1.4, color: '#ff4040'}],
    4: [{s: 'ASKED: 18 MO', y: 150, size: 30, desde: 0.2, color: '#ffffff'}, {s: 'GOT: 30 MO', y: 220, size: 40, desde: 1.2, color: '#ff4040'}],
    6: [{s: '#FREEANUEL', y: 150, size: 40, desde: 0.2, color: '#ffffff'}],
    8: [{s: 'JULY 17 2018', y: 160, size: 38, desde: 0.4, color: '#ffffff'}],
    9: [{s: 'SAME DAY', y: 150, size: 44, desde: 0.2, color: '#ffd84a'}, {s: 'NEW ALBUM', y: 240, size: 34, desde: 0.6, color: '#ffffff'}],
    10: [{s: 'RELEASED', y: 583, size: 42, desde: 0.7, color: '#1e9a48'}],
  }},
  testigo2018: {planos: T, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}, {s: 'NOV 2018', y: 636, size: 32, desde: 0.2, color: '#111111'}],
    1: [{s: 'NEW YORK', y: 170, size: 40, desde: 0.3, color: '#ffffff'}],
    2: [{s: 'MIN: 47 YEARS', y: 150, size: 36, desde: 0.3, color: '#ff4040'}],
    3: [{s: 'THE WITNESS', y: 150, size: 40, desde: 0.3, color: '#ffffff'}],
    5: [{s: '24 MONTHS', y: 170, size: 42, desde: 0.3, color: '#ffd84a'}, {s: '13 ALREADY SERVED', y: 230, size: 26, desde: 1.2, color: '#ffffff'}],
    6: [{s: 'APRIL 2020', y: 160, size: 42, desde: 0.3, color: '#ffffff'}],
    7: [{s: 'GPS', y: 150, size: 48, desde: 0.3, color: '#5aff8a'}],
    8: [{s: 'EARLY RELEASE', y: 583, size: 32, desde: 0.7, color: '#c82020'}],
  }},
  link2018: {planos: L, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}],
    1: [{s: '2018', y: 160, size: 54, desde: 0.2, color: '#ffd84a'}],
    2: [{s: 'NOV 2018 - NYC', y: 150, size: 34, desde: 0.3, color: '#ffffff'}],
    3: [{s: '2019', y: 170, size: 54, desde: 0.2, color: '#ffd84a'}],
    4: [{s: 'APRIL 20 2021', y: 130, size: 34, desde: 0.2, color: '#ffffff'}, {s: 'LIVE', y: 229, size: 16, desde: 0, color: '#ffffff'}],
    6: [{s: 'THE FANS', y: 150, size: 44, desde: 0.2, color: '#ffffff'}],
    7: [{s: 'TO BE CONTINUED?', y: 583, size: 26, desde: 0.7, color: '#d22a78'}],
  }},
  rose2026: {planos: RS, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}],
    1: [{s: 'DE LA ROSE', y: 150, size: 46, desde: 0.2, color: '#ff4a4a'}, {s: 'PUERTO RICO', y: 215, size: 30, desde: 0.8, color: '#ffffff'}],
    2: [{s: 'NEW VIDEO', y: 150, size: 44, desde: 0.2, color: '#ffffff'}, {s: 'RHLM 2', y: 215, size: 36, desde: 0.8, color: '#ffd84a'}],
    3: [{s: 'THE STORY', y: 120, size: 40, desde: 0.2, color: '#ffffff'}],
    5: [{s: 'TOGETHER?', y: 100, size: 44, desde: 0.2, color: '#ff5a8a'}, {s: 'ARE THEY DATING?', y: 198, size: 20, desde: 0.4, color: '#ffffff'}, {s: "IT'S JUST PROMO", y: 298, size: 20, desde: 0.85, color: '#ffffff'}, {s: 'THEY LOOK GOOD', y: 398, size: 20, desde: 1.3, color: '#ffffff'}, {s: 'ANUEL IN LOVE?', y: 498, size: 20, desde: 1.75, color: '#ffffff'}, {s: 'WAIT FOR IT...', y: 598, size: 20, desde: 2.2, color: '#ffffff'}],
    6: [{s: 'NOT CONFIRMED', y: 150, size: 36, desde: 0.3, color: '#ffffff'}],
    7: [{s: 'RUMOR', y: 583, size: 44, desde: 0.7, color: '#c82020'}],
  }},
  criptox2026: {planos: CX, textos: {
    0: [{s: 'URBAN FILES', y: 110, size: 40, desde: 0, color: '#ffffff'}, {s: 'SONG = EVIDENCE?', y: 210, size: 30, desde: 0.3, color: '#ffd84a'}, {s: 'PER PROSECUTORS', y: 657, size: 18, desde: 0.5, color: '#ffffff'}],
    1: [{s: '30 RAIDS', y: 170, size: 48, desde: 0.2, color: '#ffffff'}, {s: 'AT ONCE', y: 240, size: 30, desde: 0.8, color: '#ff4a4a'}],
    2: [{s: '16 CHARGED', y: 160, size: 44, desde: 0.3, color: '#ffffff'}],
    3: [{s: 'GLIZZY', y: 330, size: 64, desde: 0, color: '#7dff8a'}, {s: 'ZAZA', y: 470, size: 72, desde: 0, color: '#ff5ad8'}, {s: 'PER PROSECUTORS', y: 160, size: 24, desde: 0.4, color: '#ffffff'}],
    4: [{s: 'THE VIDEO', y: 110, size: 40, desde: 0.2, color: '#ffffff'}, {s: '= PROPAGANDA?', y: 850, size: 30, desde: 0.8, color: '#ffd84a'}],
    5: [{s: 'ORDER BY PHONE', y: 110, size: 30, desde: 0.2, color: '#ffffff'}],
    6: [{s: 'RD$72 MILLION', y: 160, size: 38, desde: 0.2, color: '#7dff8a'}, {s: 'UNDER 1 YEAR', y: 230, size: 28, desde: 0.9, color: '#ffffff'}],
    7: [{s: 'CHOKO PONLA', y: 150, size: 36, desde: 0.2, color: '#ff5ad8'}, {s: 'PA LLEVAR', y: 210, size: 36, desde: 0.2, color: '#ff5ad8'}, {s: 'CODED MESSAGE?', y: 760, size: 30, desde: 0.9, color: '#ffd84a'}],
    8: [{s: 'THE "TUMBE"', y: 170, size: 44, desde: 0.2, color: '#ff4a4a'}],
    9: [{s: 'NO VERDICT', y: 150, size: 46, desde: 0.2, color: '#ffffff'}, {s: 'HUAN62 DENIES IT', y: 830, size: 26, desde: 0.8, color: '#ffd84a'}],
    10: [{s: 'WHO IS MORE GUILTY?', y: 340, size: 22, desde: 0, color: '#c8205a'}, {s: 'THE SELLER', y: 475, size: 30, desde: 0.3, color: '#ffffff'}, {s: 'THE SINGER', y: 605, size: 30, desde: 0.5, color: '#ffffff'}],
  }},
  guerra2023: {planos: GU, textos: {
    0: [{s: 'URBAN FILES', y: 90, size: 36, desde: 0, color: '#ffffff'}, {s: 'VS', y: 380, size: 70, desde: 0.2, color: '#ffd84a'}],
    1: [{s: 'DEC 2023', y: 255, size: 34, desde: 0, color: '#ffffff'}, {s: '10 DAYS', y: 150, size: 46, desde: 0.3, color: '#ff4a4a'}, {s: '4 DISS TRACKS', y: 800, size: 30, desde: 1.8, color: '#ffd84a'}],
    2: [{s: 'THE EX-MANAGER', y: 120, size: 32, desde: 0.2, color: '#ffffff'}, {s: "ARCANGEL'S IN-LAW", y: 760, size: 24, desde: 0.9, color: '#ffd84a'}],
    3: [{s: 'FELIZ NAVIDAD 8', y: 140, size: 30, desde: 0.2, color: '#ff4a4a'}, {s: 'DEC 10', y: 200, size: 30, desde: 0.6, color: '#ffffff'}],
    4: [{s: 'GLOCK GLOCK GLOCK', y: 290, size: 26, desde: 0.2, color: '#ff4a4a'}, {s: 'DEC 17', y: 110, size: 30, desde: 0.6, color: '#ffffff'}],
    5: [{s: 'NARCAN', y: 150, size: 50, desde: 0.2, color: '#5ab0ff'}, {s: 'DEC 18', y: 215, size: 30, desde: 0.6, color: '#ffffff'}],
    6: [{s: 'BICHOTA', y: 396, size: 26, desde: 0.3, color: '#2a6ad0'}, {s: 'DEC 19', y: 110, size: 30, desde: 0.2, color: '#ffffff'}],
    7: [{s: 'WHO WON?', y: 90, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'ANUEL', y: 185, size: 30, desde: 0.4, color: '#ffffff'}, {s: 'ARCANGEL', y: 285, size: 30, desde: 0.6, color: '#ffffff'}],
  }},
  yankee2024: {planos: YK, textos: {
    0: [{s: '~30 YEARS', y: 660, size: 40, desde: 1.0, color: '#ffd84a'}],
    1: [{s: 'DEC 2024', y: 120, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'DIVORCE', y: 790, size: 26, desde: 0.6, color: '#ffffff'}],
    2: [{s: 'EL CARTEL RECORDS', y: 147, size: 26, desde: 0, color: '#f0c048'}, {s: 'THE SISTERS', y: 680, size: 32, desde: 0.6, color: '#ffffff'}],
    3: [{s: '$100M', y: 160, size: 56, desde: 0.2, color: '#7dff8a'}, {s: 'BLOCKED', y: 800, size: 40, desde: 1.4, color: '#ff4a4a'}],
    4: [{s: 'THE LAWSUIT', y: 150, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'SAN JUAN, PR', y: 740, size: 26, desde: 0.8, color: '#ffd84a'}],
    5: [{s: 'DEC 20', y: 162, size: 30, desde: 0, color: '#ffffff'}, {s: 'DEAL', y: 380, size: 40, desde: 0.6, color: '#ffffff'}, {s: '$75M FROZEN', y: 800, size: 38, desde: 1.0, color: '#5ab0ff'}],
    6: [{s: 'PRESIDENT AGAIN', y: 130, size: 34, desde: 0.2, color: '#f0c048'}],
    7: [{s: "WHO'S RIGHT?", y: 90, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'DADDY YANKEE', y: 185, size: 28, desde: 0.4, color: '#ffffff'}, {s: 'MIREDDYS', y: 285, size: 30, desde: 0.6, color: '#ffffff'}],
  }},
  cdobleta2026: {planos: CD, textos: {
    1: [{s: 'SGT. ELIEZER RAMOS VELEZ', y: 105, size: 20, desde: 0.1, color: '#ffffff'}, {s: 'MARCH 29 2024', y: 160, size: 28, desde: 0.5, color: '#ffd84a'}, {s: 'CAROLINA, PR', y: 206, size: 22, desde: 0.9, color: '#ffffff'}],
    2: [{s: 'DEATH PENALTY?', y: 150, size: 38, desde: 0.3, color: '#ff4a4a'}],
    3: [{s: 'PLEA DEAL', y: 140, size: 44, desde: 0.2, color: '#ffffff'}, {s: '27 - 32 YEARS', y: 705, size: 36, desde: 0.8, color: '#5aff8a'}],
    4: [{s: 'PROSECUTORS ASK', y: 300, size: 30, desde: 0.2, color: '#ffffff'}, {s: '45', y: 400, size: 80, desde: 0.8, color: '#ff4a4a'}],
    5: [{s: '"LO SIENTO"', y: 150, size: 44, desde: 0.3, color: '#ffffff'}],
    6: [{s: 'FIRST CIRCUIT', y: 110, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'BOSTON', y: 170, size: 30, desde: 0.6, color: '#5ab0ff'}],
    7: [{s: 'REDUCE IT?', y: 90, size: 44, desde: 0.2, color: '#ffffff'}, {s: 'YES', y: 185, size: 30, desde: 0.4, color: '#ffffff'}, {s: 'NO', y: 285, size: 30, desde: 0.6, color: '#ffffff'}],
  }},
  indulto2026: {planos: AI, textos: {
    0: [{s: 'PARDONED', y: 672, size: 40, desde: 0.5, color: '#dc1e24'}],
    1: [{s: 'DEC 2 2026', y: 80, size: 36, desde: 0.2, color: '#ffffff'}],
    2: [{s: '59 PARDONS', y: 100, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'EMMANUEL GAZMEY-SANTIAGO', y: 489, size: 17, desde: 1.1, color: '#111111'}],
    3: [{s: 'BILLIE HOLIDAY', y: 120, size: 32, desde: 0.2, color: '#ffffff'}, {s: 'SAME DAY', y: 175, size: 26, desde: 0.6, color: '#ffd84a'}],
    4: [{s: 'SIGNED', y: 120, size: 40, desde: 0.2, color: '#ffd84a'}],
    5: [{s: 'NO REASON GIVEN', y: 120, size: 30, desde: 0.2, color: '#ffffff'}],
    6: [{s: 'DESERVED IT?', y: 90, size: 40, desde: 0.2, color: '#ffffff'}, {s: 'YES', y: 185, size: 30, desde: 0.4, color: '#ffffff'}, {s: 'NO', y: 285, size: 30, desde: 0.6, color: '#ffffff'}],
  }},
  badbunny2026: {planos: BB, textos: {
    1: [{s: 'VOICE NOTE', y: 110, size: 40, desde: 0.2, color: '#ffffff'}],
    2: [{s: 'SOLO DE MI 2018', y: 110, size: 28, desde: 0.2, color: '#ffffff'}, {s: 'EoO 2025', y: 165, size: 30, desde: 0.7, color: '#5aff8a'}],
    3: [{s: '750M+', y: 560, size: 70, desde: 0.3, color: '#ffffff'}, {s: 'STREAMS', y: 630, size: 26, desde: 0.6, color: '#5aff8a'}],
    4: [{s: 'JAN 5 2026', y: 110, size: 38, desde: 0.2, color: '#ffffff'}, {s: '$16,000,000', y: 590, size: 22, desde: 0.6, color: '#dc1e24'}],
    5: [{s: 'TAKE IT DOWN', y: 140, size: 40, desde: 0.2, color: '#ff4a4a'}],
    6: [{s: 'NOT THE FIRST', y: 110, size: 34, desde: 0.2, color: '#ffffff'}, {s: '2023', y: 172, size: 36, desde: 0.5, color: '#ffd84a'}],
    7: [{s: 'PAY HER?', y: 90, size: 44, desde: 0.2, color: '#ffffff'}, {s: 'YES', y: 185, size: 30, desde: 0.4, color: '#ffffff'}, {s: 'NO', y: 285, size: 30, desde: 0.6, color: '#ffffff'}],
  }},
};

// hoja de control: todas las caras juntas para comprobar que nadie se parece
export const galeria = (g, t) => { g.degradado(0, H, R('#101014', '#1a1a20', '#24242c')); const L = [ANUEL, ARCANGEL, NAAY, YANKEE, ROJA, KAROL, YA, MIRE]; L.forEach((o, i) => busto(g, t, 75 + (i % 4) * 130, 160 + Math.floor(i / 4) * 420, 70, o)); };
export const bustoPrueba = (g, t, cx, cy, s, o) => busto(g, t, cx, cy, s, {...o, piel: PIEL_T, uniforme: R('#5a4a3c', '#7a6a5a', '#9a8a78', '#b8a894', '#d2c4b0')});
