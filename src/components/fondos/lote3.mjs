// Tres videos en pixel art ANIMADO (meteorito, Escuadron 201, sismo de 1985). Sin fotos. Reutiliza las piezas de olmecas.mjs.
import {W, H, hs, cl, mix, R, ruido, lienzo, cielo, nubes, monte, suelo, agua, selva, palmera, hoja, luciernagas, niebla, persona, polvo, B,
  NOCHE, ATARDECER, DIA, TIERRA, SELVA_LEJOS, SELVA_CERCA, SIERRA, VERDES} from './olmecas.mjs';
export {W, H};

const ROPAS = [[70, 110, 170], [172, 68, 62], [226, 222, 208], [86, 128, 92], [214, 164, 66], [110, 92, 140]];
const PANTALONES = [[46, 60, 92], [52, 48, 52], [96, 80, 60], [36, 44, 70]];
const gente = (g, x, y, s, t, o = {}) => {
  const k = Math.abs(Math.round((o.fase ?? x / 90) * 3));
  return persona(g, x, y, s, t, {moderno: true, tela: ROPAS[k % ROPAS.length], pantalon: PANTALONES[k % PANTALONES.length], ...o});
};
const soldado = (o = {}) => ({tela: [112, 118, 72], pantalon: [82, 86, 52], gorra: [96, 100, 60], ...o});
const ROCA = R('#120d0c', '#2a201c', '#463428', '#65492f', '#8a6538', '#b58a4c');
const FUEGO = R('#3a0703', '#8c1504', '#d93a08', '#ff7a12', '#ffd24a', '#fff3c0');
const HUMO = R('#14121a', '#27232c', '#3f393f', '#5c5356', '#807576', '#a89c98');
const METAL = R('#20262e', '#3c4754', '#5e6c7c', '#8795a4', '#b5c1cc', '#e3eaef');
const MAR = R('#04122c', '#082246', '#0e3a66', '#175888', '#2a7ca8');
const CONCRETO = R('#1c1b20', '#38363c', '#57535a', '#7a747a', '#9f989a', '#c6bfbb');

const estrellas = (g, t, n, alto = H) => { for (let i = 0; i < n; i++) { const b = Math.sin(t * 2 + i * 1.7); if (b > -0.5) g.set(hs(i, 1) * W, hs(i, 2) * alto, [225, 232, 255], b > 0.4 ? 1 : 0.5); } };
const noche = (g, t) => { g.degradado(0, H, R('#02030a', '#070b1e', '#101838', '#070b1e', '#02030a')); estrellas(g, t, 150, 700); };
const humo = (g, t, x, y, n, alto, ancho, fuego = 0, sem = 1) => {
  for (let i = 0; i < n; i++) {
    const v = (i / n + t * 0.16) % 1;
    const cx = x + (hs(i, sem) - 0.5) * ancho * (0.35 + v) + Math.sin(v * 6 + t + sem) * 14 * v, cy = y - v * alto + (hs(i, sem + 1) - 0.5) * 20;
    const r = (7 + v * 34) * (0.6 + hs(i, 7) * 0.6);
    g.bola(cx, cy, r, r * 0.85, fuego && v < 0.25 ? FUEGO : HUMO, -0.4, -0.7);
  }
};
const llamas = (g, t, x, y, s, f = 0) => {
  g.luz(x, y, s * 2.6, [255, 140, 40], 0.55);
  for (let k = 0; k < 5; k++) g.disco(x + Math.sin(t * 11 + k * 2 + f) * s * 0.18, y - k * s * 0.3, s * (0.55 - k * 0.09), s * (0.62 - k * 0.1), FUEGO[Math.min(5, 1 + k)]);
};
const chispas = (g, t, x, y, n, r, vel = 1) => {
  for (let i = 0; i < n; i++) {
    const v = (t * vel * (0.5 + hs(i, 3)) + hs(i, 4)) % 1, a = hs(i, 5) * Math.PI * 2;
    const px = x + Math.cos(a) * r * v, py = y + Math.sin(a) * r * v + v * v * r * 0.5;
    g.linea(px - Math.cos(a) * 9 * (1 - v), py - Math.sin(a) * 9 * (1 - v), px, py, FUEGO[v < 0.4 ? 5 : v < 0.7 ? 4 : 3], 2, 1 - v * 0.7);
  }
};
const anillo = (g, cx, cy, rx, ry, grosor, c, a = 1) => { const n = Math.ceil((rx + ry) * 1.6); for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; g.disco(cx + Math.cos(an) * rx, cy + Math.sin(an) * ry, grosor, grosor, c, a); } };
const planeta = (g, t, cx, cy, r, {polvoNivel = 0, giro = 1} = {}) => {
  g.luz(cx, cy, r * 1.35, [90, 160, 255], 0.35);
  for (let y = Math.max(0, (cy - r) | 0); y < Math.min(H, cy + r); y++) for (let x = Math.max(0, (cx - r) | 0); x < Math.min(W, cx + r); x++) {
    const u = (x - cx) / r, v = (y - cy) / r, q = u * u + v * v;
    if (q > 1) continue;
    const z = Math.sqrt(1 - q), lon = Math.atan2(u, z) + t * 0.12 * giro, lat = Math.asin(v);
    const tierra = ruido(lon * 2.6 + 9, lat * 3.1) * 0.7 + ruido(lon * 7, lat * 8) * 0.3 > 0.55;
    const nube = ruido(lon * 4 + t * 0.2, lat * 9) > 0.66;
    const luz = cl(0.18 + (-u * 0.55 - v * 0.45 + z * 0.65) * 0.75);
    const cafe = polvoNivel * cl(ruido(lon * 3 - t * 0.5, lat * 5) * 1.8 - 0.2 + polvoNivel - 0.5);
    g.set(x, y, g.tono(tierra ? VERDES : MAR, luz, x, y));
    if (nube) g.set(x, y, [230, 238, 245], 0.65 * luz);
    if (cafe > 0.05) g.set(x, y, g.tono(ROCA, luz * 0.75, x, y), cl(cafe * 1.3));
    if (q > 0.93) g.set(x, y, [130, 195, 255], (q - 0.93) * 9);
  }
};
const asteroide = (g, t, cx, cy, r, dx = -1, dy = -0.75, cola = 1) => {
  const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  if (cola) {
    for (let i = 26; i >= 0; i--) {
      const v = i / 26, w = r * (1.15 - v * 0.9) + Math.sin(t * 22 + i) * 2;
      g.disco(cx + ux * v * r * 6, cy + uy * v * r * 6, w, w, FUEGO[Math.max(0, 5 - Math.floor(v * 5.5))], 0.75 * (1 - v * 0.75));
    }
    g.luz(cx, cy, r * 3.6, [255, 150, 60], 0.65);
  }
  for (let y = Math.floor(cy - r * 1.2); y < cy + r * 1.2; y++) for (let x = Math.floor(cx - r * 1.2); x < cx + r * 1.2; x++) {
    const u = (x - cx) / r, v = (y - cy) / r, a = Math.atan2(v, u) + t * 0.8, q = Math.hypot(u, v);
    const borde = 0.86 + ruido(a * 2.4, 3) * 0.3;
    if (q > borde) continue;
    const giroU = Math.cos(a) * q, giroV = Math.sin(a) * q;
    const luz = 0.52 - u * 0.28 - v * 0.3 + (ruido(giroU * 4 + 7, giroV * 4) - 0.5) * 0.7 + (ruido(x / 3, y / 3) - 0.5) * 0.18;
    g.set(x, y, q > borde - 0.05 ? [24, 14, 12] : g.tono(ROCA, luz, x, y));
    if (cola && u * ux + v * uy < -0.45 && q > 0.55) g.set(x, y, FUEGO[3], (q - 0.55) * 1.4);
  }
};
const dino = (g, x, y, s, t, tipo = 0, dir = 1, fase = 0, color = [16, 22, 20]) => {
  const luzC = color.map((c) => Math.min(255, c + 26));
  const paso = Math.sin(t * 2.4 + fase);
  const cuello = Math.sin(t * 1.3 + fase) * s * 0.04;
  for (const [dx, f] of [[-0.26, 1], [-0.13, -1], [0.17, -1], [0.3, 1]]) if (tipo === 0 || dx < 0) g.linea(x + dir * dx * s, y - s * 0.2, x + dir * (dx * s + paso * f * s * 0.05), y + s * 0.12, color, s * 0.085);
  g.disco(x, y - s * 0.25, s * 0.36, s * (tipo === 0 ? 0.19 : 0.16), color);
  g.disco(x - dir * s * 0.04, y - s * 0.31, s * 0.27, s * 0.09, luzC, 0.6);
  for (let i = 0; i <= 14; i++) { const v = i / 14; g.disco(x - dir * (s * 0.28 + v * s * 0.6), y - s * 0.23 + Math.sin(t * 2 + v * 3 + fase) * s * 0.05 * v + v * s * 0.05, s * 0.1 * (1 - v) + 1, s * 0.075 * (1 - v) + 1, color); }
  if (tipo === 0) { // cuello largo
    const hx = x + dir * s * 0.7, hy = y - s * 0.86 + cuello;
    for (let i = 0; i <= 16; i++) { const v = i / 16; g.disco(mix(x + dir * s * 0.24, hx, v), mix(y - s * 0.3, hy, v * v * 0.3 + v * 0.7), s * (0.11 - v * 0.06), s * (0.11 - v * 0.06), color); }
    g.disco(hx + dir * s * 0.06, hy, s * 0.11, s * 0.062, color);
    g.rect(hx + dir * s * 0.08, hy - s * 0.025, 3, 3, [255, 214, 110]);
  } else { // carnivoro
    const hx = x + dir * s * 0.42, hy = y - s * 0.55 + cuello;
    g.linea(x + dir * s * 0.2, y - s * 0.3, hx, hy, color, s * 0.17);
    g.disco(hx + dir * s * 0.12, hy - s * 0.02, s * 0.2, s * 0.1, color);
    const abre = Math.max(0, Math.sin(t * 2.2 + fase)) * s * 0.07;
    g.linea(hx + dir * s * 0.05, hy + s * 0.07, hx + dir * s * 0.27, hy + s * 0.07 + abre, color, s * 0.055);
    for (let k = 0; k < 6; k++) g.rect(hx + dir * (s * 0.12 + k * s * 0.028), hy + s * 0.055, 2, 4, [220, 216, 196]);
    g.rect(hx + dir * s * 0.12, hy - s * 0.06, 3, 3, [255, 214, 110]);
    g.linea(x + dir * s * 0.22, y - s * 0.22, x + dir * s * 0.34, y - s * 0.14 + paso * 3, color, s * 0.04);
  }
};
const paisajeJurasico = (g, t, rampaCielo, fuegoCielo = 0) => {
  cielo(g, t, rampaCielo, 500, fuegoCielo ? 0 : 40);
  nubes(g, t, 90, fuegoCielo ? [255, 150, 90] : [255, 214, 190], 6);
  monte(g, 500, 150, SIERRA, 3, t * 4);
  g.degradado(470, 700, R('#2f5844', '#1f403c', '#12391b', '#0a2314', '#06160c'));
  selva(g, 506, t, SELVA_LEJOS, 11, 0.8, 4);
  suelo(g, 590, TIERRA);
  palmera(g, 32, 640, 250, t, 1.3); palmera(g, 515, 625, 225, t, 4.4);
};
const COSTA = [[-30, 800], [40, 745], [120, 715], [152, 640], [135, 560], [128, 470], [146, 385], [190, 345], [280, 322], [370, 305], [455, 285], [500, 318], [478, 385], [492, 425], [455, 465], [470, 505], [440, 540], [452, 590], [430, 612], [442, 665], [405, 735], [392, 800], [400, 990], [-30, 990]];
// la forma y el relieve del mapa se calculan UNA vez; en cada cuadro solo se mueve el agua
let TIERRAS = null;
const calcularMapa = () => {
  const m = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const qx = x + (ruido(x / 26, y / 26) - 0.5) * 22, qy = y + (ruido(x / 26 + 9, y / 26) - 0.5) * 22;
    let dentro = false;
    for (let a = 0, b = COSTA.length - 1; a < COSTA.length; b = a++) {
      const [ax, ay] = COSTA[a], [bx, by] = COSTA[b];
      if ((ay > qy) !== (by > qy) && qx < ((bx - ax) * (qy - ay)) / (by - ay) + ax) dentro = !dentro;
    }
    const n = ruido(x / 46, y / 46) * 0.55 + ruido(x / 13, y / 13) * 0.3 + ruido(x / 4, y / 4) * 0.15;
    m[y * W + x] = dentro ? 10 + n : n;
  }
  return m;
};
const mapaYucatan = (g, t) => {
  TIERRAS ??= calcularMapa();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = TIERRAS[y * W + x];
    if (v >= 10) g.set(x, y, g.tono(VERDES, (v - 10) * 1.25 - 0.22, x, y));
    else { const o = Math.sin(x * 0.05 + y * 0.09 + t * 1.5 + v * 7); g.set(x, y, g.tono(MAR, 0.45 + o * 0.12 + v * 0.2, x, y)); }
  }
};
const cenote = (g, t, nadador) => {
  g.degradado(0, H, R('#0a120c', '#142018', '#1c2a20', '#0a120c', '#050806'));
  for (let y = 80; y < 700; y++) for (let x = 0; x < W; x++) {
    const pared = Math.abs(x - 270) - (150 + ruido(y / 40, x < 270 ? 1 : 9) * 80);
    if (pared > 0) g.set(x, y, g.tono(R('#0c0c0a', '#22201a', '#3c372a', '#5a523c', '#7c7154'), 0.55 - pared / 220 + (ruido(x / 9, y / 22) - 0.5) * 0.6, x, y));
  }
  for (let k = -3; k <= 3; k++) for (let y = 40; y < 500; y += 3) { const x = 270 + k * 18 + (y - 40) * k * 0.11 + Math.sin(t * 0.8 + k) * 6; g.rect(x - 5, y, 11, 3, [200, 255, 220], 0.13 + 0.05 * Math.sin(t * 2 + k)); }
  for (let i = 0; i < 16; i++) { const x = 20 + i * 34 + hs(i, 2) * 16, l = 60 + hs(i, 3) * 150; for (let k = 0; k < l; k += 2) g.rect(x + Math.sin(k / 26 + t + i) * 4 * (k / l), 70 + k, 2, 2, [64, 96, 44]); }
  agua(g, t, 480, 760, R('#032a30', '#075058', '#0f8280', '#2fb8a6', '#8fe8cc'), [220, 255, 240]);
  if (nadador) {
    const x = 120 + t * 80, y = 590 + Math.sin(t * 2) * 6;
    for (let i = 1; i < 9; i++) anillo(g, x - i * 22, y + 6, 8 + i * 4, 3 + i, 1, [220, 255, 245], 0.6 - i * 0.065);
    g.linea(x - 46, y + 8, x + 10, y, [186, 120, 78], 16); g.linea(x - 22, y + 4, x + 8, y, [30, 90, 180], 19); g.linea(x - 40, y + 7, x - 20, y + 4, [190, 40, 46], 18);
    g.bola(x + 26, y - 10, 14, 14, R('#4a2a18', '#8a5632', '#c08052', '#e0a878')); g.disco(x + 23, y - 20, 14, 8, [24, 14, 8]);
    const br = Math.sin(t * 6);
    g.linea(x + 4, y, x + 30 + br * 26, y - 14 + Math.abs(br) * 16, [200, 132, 88], 9);
    for (let i = 0; i < 10; i++) g.disco(x - 54 - hs(i, Math.floor(t * 8)) * 30, y + 4 - hs(i, 6) * 20, 3, 2, [235, 255, 250], 0.8);
  }
};
const avion = (g, t, x, y, s, {dir = 1, inclina = 0} = {}) => {
  const rot = (u, v) => [x + dir * (u * Math.cos(inclina) - v * Math.sin(inclina)) * s, y + (u * Math.sin(inclina) + v * Math.cos(inclina)) * s];
  const parte = (u0, v0, u1, v1, c, gr) => { const a = rot(u0, v0), b = rot(u1, v1); g.linea(a[0], a[1], b[0], b[1], c, Math.max(1, gr * s)); };
  parte(-0.9, -0.02, -1.02, -0.4, METAL[1], 0.14); parte(-0.86, 0, -1.08, 0.06, METAL[2], 0.09);
  parte(-0.05, -0.02, -0.34, -0.3, METAL[1], 0.13); // ala lejana
  const pasos = Math.ceil(s * 1.9);
  for (let i = 0; i <= pasos; i++) {
    const v = i / pasos, u = -0.95 + v * 1.75, r = 0.07 + Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62) * 0.2;
    const alto = Math.ceil(r * s * 2);
    for (let k = 0; k <= alto; k++) {
      const q = k / alto, [px, py] = rot(u, -r + q * r * 2);
      g.rect(px, py, 2, 2, q < 0.05 || q > 0.95 ? METAL[0] : g.tono(METAL, 0.98 - q * 0.82 + (q > 0.18 && q < 0.3 ? 0.14 : 0), px | 0, py | 0));
    }
  }
  parte(0.7, 0, 0.9, 0, METAL[1], 0.3);
  parte(-0.12, -0.2, 0.2, -0.17, [120, 200, 235], 0.12); parte(-0.12, -0.25, 0.14, -0.22, [225, 248, 255], 0.03);
  parte(0.18, 0.05, -0.3, 0.46, METAL[3], 0.17); parte(0.18, 0.02, -0.3, 0.43, METAL[5], 0.04); // ala cercana
  parte(-0.97, -0.34, -1.01, -0.2, [20, 130, 70], 0.07); parte(-0.93, -0.2, -0.95, -0.08, [200, 40, 40], 0.07); // franjas verde y roja
  const [hx, hy] = rot(0.94, 0);
  g.disco(hx, hy, s * 0.05, s * 0.07, [30, 30, 34]);
  g.disco(hx + dir * s * 0.02, hy, s * 0.035, s * 0.34, [200, 214, 224], 0.28);
  const a = t * 34; g.linea(hx, hy - Math.cos(a) * s * 0.34, hx, hy + Math.cos(a) * s * 0.34, [40, 40, 46], 3, 0.8);
};
const cieloAire = (g, t, rampaCielo, vel = 60) => {
  g.degradado(0, H, rampaCielo);
  for (let i = 0; i < 14; i++) {
    const x = (((hs(i, 11) * (W + 300) - t * vel * (0.5 + hs(i, 12))) % (W + 300)) + W + 300) % (W + 300) - 150, y = 90 + hs(i, 13) * 720;
    for (let k = 0; k < 6; k++) g.disco(x + k * 20 - 50, y + Math.sin(k * 2) * 7, 24 + hs(i, k) * 18, 9 + hs(k, i) * 8, [255, 236, 224], 0.2);
  }
};
const barcoGrande = (g, t, x, y, s) => {
  const bal = Math.sin(t * 1.6) * 4;
  for (let j = 0; j < s * 0.22; j++) g.rect(x - s + j * 1.6, y + j + bal, s * 2 - j * 2.4, 1, j < 4 ? METAL[4] : j > s * 0.15 ? [130, 36, 32] : METAL[2]);
  g.rect(x - s * 0.45, y - s * 0.22 + bal, s * 0.75, s * 0.22, METAL[3]); g.rect(x - s * 0.25, y - s * 0.38 + bal, s * 0.35, s * 0.16, METAL[4]);
  for (let i = 0; i < 9; i++) g.rect(x - s * 0.4 + i * s * 0.08, y - s * 0.14 + bal, 6, 8, [255, 224, 130]);
  for (const cx of [-0.15, 0.12]) { g.rect(x + cx * s, y - s * 0.56 + bal, s * 0.09, s * 0.18, [150, 44, 36]); humo(g, t, x + cx * s + 8, y - s * 0.58 + bal, 12, 150, 40, 0, 3 + cx * 10); }
  g.linea(x + s * 0.55, y + bal, x + s * 0.55, y - s * 0.5 + bal, METAL[1], 4);
};
const edificio = (g, x, base, w, h, tilt, sem, {luces = 0.5, roto = 0} = {}) => {
  for (let j = 0; j < h; j++) {
    const v = j / h, desp = tilt * v * v * h, y = base - j + Math.abs(tilt) * v * w * 0.2;
    for (let i = 0; i < w; i++) {
      if (roto && v > 1 - roto * (0.3 + ruido(i / 17, sem) * 0.7)) continue;
      const px = x + i + desp, win = i % 18 > 4 && i % 18 < 14 && j % 24 > 8 && j % 24 < 19;
      let c = g.tono(CONCRETO, 0.62 - (i / w) * 0.34 + (ruido(i / 6 + sem, j / 9) - 0.5) * 0.25 - (j % 24 < 3 ? 0.22 : 0), px | 0, y | 0);
      if (win) c = hs((i / 18) | 0, (j / 24) | 0, sem) < luces ? [255, 214, 120] : [26, 34, 52];
      if (roto && Math.abs(ruido(i / 23 + sem, j / 23) - 0.5) < 0.02) c = [14, 10, 12];
      g.rect(px, y, 1, 1.9, c);
    }
  }
};
const escombros = (g, y0, alto, sem, n = 90) => {
  for (let i = 0; i < n; i++) {
    const v = i / n, x = hs(i, sem) * (W + 60) - 30, y = y0 + v * alto + (hs(i, sem + 2) - 0.5) * 26;
    const w = 18 + hs(i, 4) * 62, a = (hs(i, 5) - 0.5) * 1.2, gr = 9 + hs(i, 6) * 20;
    g.linea(x - Math.cos(a) * w / 2, y - Math.sin(a) * w / 2 + 3, x + Math.cos(a) * w / 2, y + Math.sin(a) * w / 2 + 3, [12, 10, 12], gr + 3);
    g.linea(x - Math.cos(a) * w / 2, y - Math.sin(a) * w / 2, x + Math.cos(a) * w / 2, y + Math.sin(a) * w / 2, CONCRETO[1 + (i % 4)], gr);
    g.linea(x - Math.cos(a) * w / 2, y - Math.sin(a) * w / 2 - gr / 3, x + Math.cos(a) * w / 2, y + Math.sin(a) * w / 2 - gr / 3, CONCRETO[2 + (i % 4)], 2);
    if (i % 9 === 0) g.linea(x, y - 8, x + (hs(i, 8) - 0.5) * 50, y - 34, [90, 52, 34], 3);
  }
};
const ciudad = (g, t, rampaCielo, sacude = 0, roto = 0) => {
  cielo(g, t, rampaCielo, 616, roto ? 0 : 30);
  nubes(g, t, 90, [255, 224, 205], 5);
  monte(g, 560, 120, SIERRA, 9, 0);
  const s = sacude * Math.sin(t * 38) * 9;
  [[8, 92, 250], [112, 74, 190], [196, 108, 320], [318, 80, 215], [408, 118, 280]].forEach(([x, w, h], i) => edificio(g, x + s * (i % 2 ? 1 : -1), 610, w, h, sacude * Math.sin(t * 9 + i) * 0.07 + (roto && i % 2 ? 0.12 : 0), i + 2, {luces: roto ? 0.05 : 0.35, roto: roto && i % 2 === 0 ? roto : 0}));
  suelo(g, 612, R('#121218', '#24232a', '#3a3840', '#524f56', '#6c676c'));
};
const rescatista = (g, x, y, s, t, o = {}) => { gente(g, x, y, s, t, {tela: [222, 112, 30], pantalon: [44, 48, 62], ...o}); g.disco(x - (o.dir ?? 1) * s * 0.02, y - s * 1.06, s * 0.125, s * 0.07, [240, 196, 50]); };
const bebe = (g, t, x, y, s) => {
  g.luz(x, y, s * 3.4, [255, 214, 140], 0.65 + Math.sin(t * 2) * 0.07);
  g.bola(x, y + s * 0.1, s * 1.25, s * 0.62, R('#7a6a52', '#b8a888', '#e4d8bc', '#fff4dc'));
  for (let k = -2; k <= 2; k++) g.linea(x - s * 0.2 + k * s * 0.34, y - s * 0.38, x - s * 0.5 + k * s * 0.34, y + s * 0.56, [190, 170, 138], 3);
  const cx = x - s * 0.72, cy = y - s * 0.16 + Math.sin(t * 2.4) * 2;
  g.bola(cx, cy, s * 0.48, s * 0.46, R('#8a4a34', '#c07a58', '#e8a882', '#ffd0ac'));
  for (const l of [-1, 1]) g.linea(cx + l * s * 0.17 - 7, cy - 3, cx + l * s * 0.17 + 7, cy - 3 + Math.sin(t * 3) * 1, [90, 42, 30], 3);
  g.disco(cx, cy + s * 0.19, s * 0.07, s * 0.05 + Math.max(0, Math.sin(t * 5)) * 3, [150, 60, 56]);
  g.disco(cx - s * 0.26, cy + s * 0.1, s * 0.09, s * 0.06, [240, 130, 110], 0.55);
};
const ondas = (g, t, x, y, c, n = 4) => { for (let i = 0; i < n; i++) { const v = (t * 0.7 + i / n) % 1; anillo(g, x, y, 14 + v * 170, 10 + v * 118, 1.6, c, 0.85 * (1 - v)); } };
const bandera = (g, t, x, y, w, h) => {
  g.linea(x, y - 20, x, y + h + 250, METAL[3], 8); g.disco(x, y - 26, 8, 8, [255, 214, 90]);
  for (let i = 0; i < w; i++) {
    const o = Math.sin(i / 34 - t * 4.4) * 14 * (i / w), c = i < w / 3 ? [14, 118, 66] : i < (2 * w) / 3 ? [238, 238, 230] : [196, 34, 44];
    const sombra = Math.cos(i / 34 - t * 4.4) * 0.22 * (i / w);
    for (let j = 0; j < h; j++) g.set(x + 4 + i, y + j + o, c.map((v) => cl(v * (1 + sombra), 0, 255)));
  }
};
const mapaPacifico = (g, t, u, destino = 0) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = Math.sin(x * 0.06 + y * 0.11 + t * 1.6 + ruido(x / 60, y / 60) * 7); g.set(x, y, g.tono(MAR, 0.5 + o * 0.14 + ruido(x / 30, y / 30) * 0.18, x, y)); }
  const isla = (cx, cy, rx, ry, s) => { for (let y = cy - ry * 1.4; y < cy + ry * 1.4; y++) for (let x = cx - rx * 1.4; x < cx + rx * 1.4; x++) { const q = Math.hypot((x - cx) / rx, (y - cy) / ry) + (ruido(x / 17 + s, y / 17) - 0.5) * 0.8; if (q < 1) g.set(x, y, g.tono(VERDES, 0.75 - q * 0.3 + (ruido(x / 6, y / 6) - 0.5) * 0.4, x | 0, y | 0)); else if (q < 1.14) g.set(x, y, [216, 196, 138]); } };
  const A = destino ? [150, 560] : [455, 330], Bp = destino ? [380, 260] : [95, 520];
  if (destino) { isla(150, 590, 70, 105, 3); isla(190, 720, 45, 52, 8); isla(405, 235, 52, 88, 5); } else { isla(505, 290, 105, 120, 2); isla(80, 540, 55, 85, 6); isla(120, 650, 36, 40, 11); }
  const punto = (v) => [mix(A[0], Bp[0], v), mix(A[1], Bp[1], v) - Math.sin(v * Math.PI) * 130];
  for (let v = 0; v < u; v += 0.03) { const [x, y] = punto(v); g.disco(x, y, 5, 5, [255, 222, 90]); }
  const [px, py] = punto(u);
  const [qx, qy] = punto(Math.max(0, u - 0.04));
  avion(g, t, px, py, 46, {dir: Bp[0] < A[0] ? -1 : 1, inclina: Math.atan2(py - qy, Math.abs(px - qx) || 1)});
};

// ================================================================ METEORITO
const M = [];
M[0] = (g, t) => { // gancho: la cicatriz se enciende bajo la peninsula
  mapaYucatan(g, t);
  const k = cl(t / 1.6);
  for (let a = 0; a < Math.PI * 2 * k; a += 0.012) { const rr = 1 + (ruido(a * 6, 2) - 0.5) * 0.07; g.disco(262 + Math.cos(a) * 165 * rr, 440 + Math.sin(a) * 165 * rr, 7, 7, FUEGO[3], 0.9); g.disco(262 + Math.cos(a) * 165 * rr, 440 + Math.sin(a) * 165 * rr, 3, 3, FUEGO[5]); }
  g.luz(262, 440, 230, [255, 120, 40], 0.5 * k + Math.sin(t * 5) * 0.06);
  anillo(g, 262, 440, 95 * k, 95 * k, 2, FUEGO[4], 0.7);
  chispas(g, t, 262, 440, 50, 260 * k, 0.7);
  nubes(g, t * 3, 160, [255, 255, 255], 4);
};
M[1] = (g, t) => { noche(g, t); planeta(g, t, 270, 520, 205 + t * 6); asteroide(g, t, 590 - t * 62, 90 + t * 52, 34 + t * 5, 1, -0.8); };
M[2] = (g, t) => { paisajeJurasico(g, t, ATARDECER); dino(g, 175 + t * 9, 640, 230, t, 0, 1); dino(g, 440 - t * 14, 668, 150, t, 1, -1, 2); asteroide(g, t, 520 - t * 40, 120 + t * 28, 13 + t * 3, 1, -0.7); luciernagas(g, t, 8); };
M[3] = (g, t) => { paisajeJurasico(g, t, R('#2a0c18', '#58142a', '#992a22', '#d9561c', '#ffa028', '#ffe070'), 1); asteroide(g, t, 560 - t * 105, 40 + t * 92, 46 + t * 9, 1, -0.88); dino(g, 150 - t * 20, 648, 200, t * 3, 0, -1); dino(g, 400 - t * 38, 678, 160, t * 3, 1, -1, 1); polvo(g, t * 2, 300, 690, 26, 420); chispas(g, t, 560 - t * 105, 40 + t * 92, 40, 200); };
M[4] = (g, t) => { noche(g, t); planeta(g, t, 270, 500, 245); const k = cl(t / 1.2); asteroide(g, t, mix(560, 215, k), mix(70, 440, k), 44 - k * 16, 1, -0.95); if (k >= 1) { const v = t - 1.2; g.luz(215, 440, 80 + v * 300, [255, 236, 170], 0.95); for (let i = 0; i < 3; i++) anillo(g, 215, 440, 20 + v * (150 - i * 38), (20 + v * (150 - i * 38)) * 0.72, 3, FUEGO[5 - i], cl(1 - v * 0.45)); chispas(g, v, 215, 440, 90, 330, 0.9); } };
M[5] = (g, t) => { paisajeJurasico(g, t, R('#12060a', '#3a0e14', '#7a1c10', '#c8480e', '#ffa51e', '#fff0a8'), 1); const k = cl(t / 0.5); g.luz(270, 520, 130 + k * 300, [255, 220, 130], 0.9); g.disco(270, 540, 40 + t * 42, 30 + t * 30, FUEGO[4], cl(1.1 - t * 0.35)); humo(g, t * 2.4, 270, 545, 70, 170 + t * 105, 130 + t * 55, 1, 4); for (let i = 0; i < 2; i++) anillo(g, 270, 565, 30 + ((t + i * 0.5) % 1.4) * 330, 8 + ((t + i * 0.5) % 1.4) * 48, 4, [255, 228, 170], 0.65); chispas(g, t, 270, 520, 80, 360, 0.8); };
M[6] = (g, t) => { noche(g, t); planeta(g, t, 270, 480, 235, {polvoNivel: cl(0.3 + t * 0.35)}); const v = cl(1 - t * 0.5); g.luz(215, 430, 120, [255, 150, 50], 0.8 * v + 0.2); };
M[7] = (g, t) => { cielo(g, t, R('#0c0a0c', '#1c1718', '#332a28', '#4d3f38', '#6b574a', '#8a7260'), 520); nubes(g, t * 3, 90, [70, 58, 52], 9); monte(g, 520, 120, HUMO, 3, t * 3); suelo(g, 540, HUMO, 8); for (let i = 0; i < 7; i++) { const x = 30 + i * 82; g.linea(x, 640 - (i % 3) * 18, x + (hs(i, 3) - 0.5) * 24, 450 + hs(i, 4) * 80, [18, 14, 14], 9); g.linea(x, 540, x + 30, 500, [18, 14, 14], 4); } dino(g, 250 - t * 12, 668, 215, t * 0.6, 0, -1, 0, [30, 26, 26]); for (let i = 0; i < 260; i++) { const y = (hs(i, 2) * H + t * (30 + hs(i, 5) * 50)) % H; g.rect((hs(i, 1) * W + Math.sin(t + i) * 12 + W) % W, y, 2 + (i % 3 === 0), 2, [178, 168, 156], 0.8); } };
const estratos = (g, t, revela) => {
  g.degradado(0, 200, R('#3a2a44', '#8a4a58', '#d9805a'));
  const capas = ['#8a6a42', '#6e5034', '#a88454', '#2a2220', '#7a5c3c', '#5a4230', '#8e7048', '#4a3626'];
  for (let y = 200; y < H; y++) for (let x = 0; x < W; x++) { const i = Math.min(7, Math.max(0, Math.floor((y - 200 + Math.sin(x / 60) * 14 + ruido(x / 40, y / 40) * 22) / 80))); const base = R(capas[i])[0]; const q = (ruido(x / 7, y / 4) - 0.5) * 44 + (hs(x >> 1, y >> 1) - 0.5) * 22; g.set(x, y, base.map((c) => cl(c + q, 0, 255))); }
  const hueso = (x0, y0, x1, y1, gr) => { g.linea(x0, y0, x1, y1, [40, 28, 18], gr + 4); g.linea(x0, y0, x1, y1, [226, 212, 176], gr); g.linea(x0, y0 - gr / 3, x1, y1 - gr / 3, [255, 245, 214], 2); };
  const piezas = [[120, 520, 330, 495, 14], [330, 495, 400, 430, 12], [120, 520, 55, 560, 8], [55, 560, 28, 540, 5]];
  for (let i = 0; i < 9; i++) piezas.push([145 + i * 21, 516 - i * 2, 135 + i * 21, 590 - Math.abs(i - 4) * 5, 5]);
  piezas.push([150, 530, 130, 650, 11], [300, 505, 320, 650, 11], [130, 650, 175, 662, 7], [320, 650, 365, 662, 7]);
  const n = Math.floor(piezas.length * revela);
  piezas.slice(0, n).forEach((p) => hueso(...p));
  if (revela > 0.35) { g.bola(430, 405, 58, 34, R('#8a7a58', '#c4b08a', '#e8d8b0', '#fff4d4')); g.disco(416, 396, 12, 10, [40, 28, 18]); hueso(405, 428, 488, 438, 8); for (let k = 0; k < 7; k++) g.linea(418 + k * 11, 428, 421 + k * 11, 440, [255, 245, 214], 3); }
};
M[8] = (g, t) => { estratos(g, t, cl(t / 2.2)); const bx = 130 + Math.sin(t * 2.4) * 130 + 130; g.linea(bx + 60, 330, bx, 430 + Math.sin(t * 6) * 8, [140, 92, 44], 10); for (let k = -5; k <= 5; k++) g.linea(bx, 430 + Math.sin(t * 6) * 8, bx + k * 5 + Math.sin(t * 9) * 5, 465, [232, 204, 140], 3); polvo(g, t * 2, bx, 470, 14, 70); };
M[9] = (g, t) => { noche(g, t); planeta(g, t * 4, 270, 470, 215, {giro: 1.6}); const mx = 270 + Math.cos(t * 1.7) * 120, my = 450 + Math.sin(t * 2.3) * 95; anillo(g, mx, my, 62, 62, 7, [232, 190, 60]); g.disco(mx, my, 55, 55, [180, 220, 255], 0.16); g.linea(mx + 46, my + 46, mx + 108, my + 112, [170, 120, 40], 17); };
M[10] = (g, t) => { cieloAire(g, t, R('#1d1640', '#46285c', '#8a3f63', '#cc6350', '#ef9b52', '#ffd27a'), 12); agua(g, t, 520, H, MAR); const bx = 270, base = 560; for (const dx of [-110, -50, 50, 110]) g.linea(bx + dx, base, bx + dx * 0.9, base + 110, METAL[1], 13); g.rect(bx - 150, base - 26, 300, 28, METAL[2]); g.rect(bx - 150, base - 26, 300, 6, METAL[4]); for (let i = 0; i < 12; i++) { const y = base - 26 - i * 22, w = 56 - i * 3.6; g.linea(bx - w, y, bx - w + 3.6, y - 22, [210, 150, 40], 5); g.linea(bx + w, y, bx + w - 3.6, y - 22, [210, 150, 40], 5); g.linea(bx - w, y, bx + w - 3.6, y - 22, [168, 112, 30], 3); g.linea(bx + w, y, bx - w + 3.6, y - 22, [168, 112, 30], 3); } const baja = 330 + Math.sin(t * 5) * 62; g.linea(bx, base - 288, bx, baja, [60, 66, 74], 3); g.rect(bx - 16, baja, 32, 44, METAL[3]); g.linea(bx + 95, base - 26, bx + 95, base - 190, METAL[2], 9); llamas(g, t, bx + 95, base - 204, 22); g.rect(bx - 140, base - 70, 70, 44, METAL[3]); for (let i = 0; i < 3; i++) g.rect(bx - 132 + i * 21, base - 60, 13, 13, [255, 220, 130]); };
M[11] = (g, t) => { cieloAire(g, t, DIA, 40); agua(g, t, 560, H, MAR, [230, 250, 255]); for (let x = 0; x < W; x++) { const h = 26 + ruido((x + t * 50) / 60, 4) * 40; g.rect(x, 560 - h * 0.4, 1, h, VERDES[2 + (x % 7 < 3)]); g.rect(x, 560 - h * 0.4 + h, 1, 5, [226, 206, 150]); } const ax = 90 + t * 120, ay = 280 + Math.sin(t * 2.2) * 14; for (let i = 0; i < 5; i++) { const v = (t * 0.9 + i / 5) % 1; anillo(g, ax, ay + 40 + v * 250, 20 + v * 120, 5 + v * 20, 1.8, [130, 255, 200], 0.9 * (1 - v)); } avion(g, t, ax, ay, 92, {inclina: Math.sin(t * 2.2) * 0.04}); };
const pantalla = (g, t, dibujo) => { g.degradado(0, H, R('#06080c', '#101620', '#06080c')); g.rect(28, 190, 484, 470, [52, 58, 68]); g.rect(40, 202, 460, 446, [4, 22, 18]); for (let x = 40; x < 500; x += 32) g.rect(x, 202, 1, 446, [20, 90, 66], 0.6); for (let y = 202; y < 648; y += 32) g.rect(40, y, 460, 1, [20, 90, 66], 0.6); dibujo(); const by = 202 + ((t * 190) % 446); g.rect(40, by, 460, 3, [140, 255, 200], 0.8); g.rect(40, by - 26, 460, 26, [60, 220, 150], 0.12); for (let i = 0; i < 6; i++) { g.disco(80 + i * 76, 682, 11, 11, i % 3 === Math.floor(t * 4) % 3 ? [255, 190, 60] : [90, 96, 108]); } };
M[12] = (g, t) => pantalla(g, t, () => { const k = cl(t / 2.2); for (let r = 1; r <= 6; r++) for (let a = 0; a < Math.PI * 2 * cl(k * 1.4 - r * 0.07); a += 0.02) { const rr = r * 30 + (ruido(a * 3, r) - 0.5) * 22; g.disco(270 + Math.cos(a) * rr, 425 + Math.sin(a) * rr * 0.9, 2.4, 2.4, r === 6 ? [255, 220, 90] : [80, 255, 170], 0.9); } let ant = 0; for (let x = 44; x < 496; x += 4) { const y = 615 + Math.sin(x * 0.09 + t * 6) * 9 + (ruido(x / 14, t * 3) - 0.5) * 30; if (x > 44) g.linea(x - 4, ant, x, y, [120, 255, 190], 2); ant = y; } });
M[13] = (g, t) => { mapaYucatan(g, t); const k = cl(t / 1.1); for (let r = 165; r > 20; r -= 36) anillo(g, 262, 440, r * k, r * k, r === 165 ? 5 : 2, r === 165 ? [255, 226, 80] : [255, 150, 50], r === 165 ? 1 : 0.65); if (t > 1.1) { g.linea(97, 440, 97 + 330 * cl((t - 1.1) / 0.6), 440, [255, 255, 255], 5); g.luz(262, 440, 210, [255, 190, 70], 0.35 + Math.sin(t * 6) * 0.1); } };
M[14] = (g, t) => { mapaYucatan(g, t); for (let i = 0; i < 34; i++) { const a = Math.PI * 0.02 + (i / 34) * Math.PI * 1.06, v = cl((t - i * 0.055) / 0.25); if (v <= 0) continue; const x = 262 + Math.cos(a) * (165 + (hs(i, 3) - 0.5) * 22), y = 440 + Math.sin(a) * (165 + (hs(i, 4) - 0.5) * 22); g.disco(x, y, 11 * v, 9 * v, [236, 246, 220]); g.disco(x, y, 8 * v, 6.5 * v, [24, 190, 200]); g.disco(x - 2, y - 2, 3 * v, 2 * v, [190, 255, 250]); if ((t * 2 + i) % 5 < 1) g.luz(x, y, 30, [150, 255, 240], 0.7); } };
M[15] = (g, t) => { cenote(g, t, false); luciernagas(g, t, 14, 150, 470); };
M[16] = (g, t) => cenote(g, t, true);
M[17] = (g, t) => { paisajeJurasico(g, t, ATARDECER); dino(g, 200 + t * 14, 645, 240, t, 0, 1); dino(g, 450 + t * 8, 640, 120, t, 0, 1, 2.4); dino(g, 90 + t * 22, 690, 90, t, 0, 1, 4); luciernagas(g, t, 16); };
M[18] = (g, t) => M[0](g, Math.max(0, 2.4 - t));

// ================================================================ ESCUADRON 201
const E = [];
const antiaereo = (g, t, n) => { for (let i = 0; i < n; i++) { const v = (t * (0.55 + hs(i, 2) * 0.5) + hs(i, 3)) % 1, x = hs(i, Math.floor(t * 0.8 + hs(i, 3)) + 5) * W, y = 130 + hs(i, 6) * 540; if (v < 0.13) { g.luz(x, y, 80, [255, 180, 70], 0.9); chispas(g, v * 4, x, y, 14, 60, 1); } g.bola(x, y - v * 26, 8 + v * 34, 7 + v * 26, HUMO); } };
E[0] = (g, t) => { cieloAire(g, t, R('#0e0a1c', '#27123a', '#581c3c', '#9a2e2c', '#e0641e', '#ffa832'), 190); antiaereo(g, t, 11); avion(g, t, 250 + Math.sin(t * 2.3) * 26 + t * 14, 430 + Math.sin(t * 3.1) * 20, 165, {inclina: Math.sin(t * 2.3) * 0.12 - 0.08}); for (let i = 0; i < 12; i++) { const v = (t * 2.2 + hs(i, 9)) % 1; g.linea(W - v * 760, 150 + i * 46 + v * 130, W - v * 760 + 36, 150 + i * 46 + v * 130 - 7, [255, 220, 120], 3, 1 - v * 0.5); } };
E[1] = (g, t) => { cieloAire(g, t, R('#1a1030', '#4a2048', '#a03c38', '#ee8030', '#ffc050'), 330); const dy = Math.sin(t * 7) * 3; g.bola(270, 760 + dy, 330, 220, METAL, -0.5, -0.9); g.bola(270, 460 + dy, 205, 215, R('#18242e', '#2e4656', '#4e7080', '#86aab6'), -0.7, -0.7); g.bola(270, 500 + dy, 98, 118, R('#4a2818', '#7e4a2c', '#b8784a', '#e0a674')); g.bola(270, 440 + dy, 112, 88, R('#1c120c', '#38241a', '#5a3c28', '#80583a')); for (const l of [-1, 1]) { g.disco(270 + l * 42, 478 + dy, 34, 24, [22, 18, 16]); g.disco(270 + l * 42, 478 + dy, 27, 18, [90, 160, 200]); g.linea(270 + l * 55, 470 + dy, 270 + l * 30, 486 + dy, [230, 250, 255], 5, 0.8); g.linea(270 + l * 76, 474 + dy, 270 + l * 112, 466 + dy, [30, 20, 14], 10); } g.bola(270, 568 + dy, 50, 46, R('#14161a', '#2a2e36', '#4a505a', '#727a86')); g.linea(270, 600 + dy, 330, 700 + dy, [30, 32, 38], 22); g.linea(150, 640 + dy, 270, 700 + dy, [150, 120, 66], 26); g.linea(390, 640 + dy, 270, 700 + dy, [150, 120, 66], 26); for (let k = -6; k <= 6; k++) g.linea(270 + k * 42, 690 + dy, 270 + k * 27, 250 + Math.abs(k) * 32 + dy, METAL[1], 5, 0.5); const r = (t * 240) % 500; g.linea(90 + r, 260, 40 + r, 620, [255, 255, 255], 18, 0.13); };
E[2] = (g, t) => { cieloAire(g, t, ATARDECER, 100); g.luz(420, 560, 300, [255, 220, 130], 0.6); [[300, 330, 105, 0], [130, 440, 82, 1.3], [440, 480, 82, 2.6], [200, 580, 66, 3.8]].forEach(([x, y, s, f]) => avion(g, t + f, x + t * 22 + Math.sin(t * 1.4 + f) * 9, y + Math.sin(t * 2 + f) * 11, s)); };
E[3] = (g, t) => { cieloAire(g, t, R('#081230', '#14285a', '#2c4c86', '#5e80a8', '#a8bcc8'), 80); bandera(g, t, 96, 220, 340, 220); monte(g, 760, 110, SIERRA, 12, t * 6); suelo(g, 700, R('#14100a', '#2c2214', '#483820', '#64502e')); };
E[4] = (g, t) => { cielo(g, t, ATARDECER, 500); nubes(g, t, 100, [255, 210, 190]); monte(g, 490, 110, SIERRA, 14, 0); suelo(g, 486, R('#1c1710', '#3a2f1e', '#5a4a2e', '#7c6840', '#9c8654')); avion(g, t, 270, 450, 120); for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 9 - fila; i++) { const k = i + fila * 9; if (t * 14 < k) continue; gente(g, 40 + i * 62 + fila * 30, 585 + fila * 52, 66 + fila * 12, t, soldado({pose: 'quieto', fase: k})); } };
E[5] = (g, t) => { cieloAire(g, t, DIA, 90); monte(g, 640, 130, R('#5a3420', '#865030', '#b07444', '#d69c62'), 5, t * 40); suelo(g, 640, R('#4a2c16', '#74481f', '#a06a30', '#c48c46'), 3, -t * 90); for (let i = 0; i < 8; i++) { const x = ((i * 96 - t * 120) % 760 + 760) % 760 - 80; g.rect(x, 672 + (i % 2) * 40, 8, 44, [44, 92, 40]); g.rect(x - 14, 684 + (i % 2) * 40, 22, 7, [44, 92, 40]); } const loop = Math.sin(t * 1.8); avion(g, t, 150 + t * 85, 340 - loop * 70, 96, {inclina: -Math.cos(t * 1.8) * 0.24}); avion(g, t + 1, 60 + t * 70, 480 + loop * 40, 66, {inclina: Math.cos(t * 1.8) * 0.18}); };
E[6] = (g, t) => { cielo(g, t, R('#0c1230', '#1c2c5c', '#40568a', '#9a8a9a', '#f0a878'), 470, 30); nubes(g, t, 130, [255, 220, 200]); agua(g, t, 470, H, MAR, [255, 214, 160]); const bx = 180 + t * 40; for (let i = 0; i < 18; i++) g.disco(bx - 160 - i * 18, 622 + Math.sin(t * 8 + i) * 4, 22, 5, [225, 242, 250], 0.65 - i * 0.035); barcoGrande(g, t, bx, 570, 170); barcoGrande(g, t + 2, 470 - t * 6, 492, 54); };
E[7] = (g, t) => mapaPacifico(g, t, cl(t / 2.6));
E[8] = (g, t) => { cielo(g, t, DIA, 500); nubes(g, t, 90, [255, 255, 255]); selva(g, 505, t, SELVA_LEJOS, 11, 0.9, 6); g.degradado(500, 620, R('#2f5844', '#1f403c', '#12391b')); suelo(g, 580, R('#1c1710', '#3a2f1e', '#5a4a2e', '#7c6840')); avion(g, t * 0.15, 270, 520, 190); for (const [x, y] of [[170, 600], [300, 612]]) g.linea(x, y, x, y + 34, [20, 20, 24], 14); for (const [x, y] of [[170, 640], [300, 650]]) g.bola(x, y, 26, 26, R('#0c0c0e', '#1c1c20', '#34343a')); gente(g, 92, 684, 150, t, soldado({pose: 'golpea', dir: 1})); gente(g, 465, 684, 150, t, soldado({pose: 'golpea', dir: -1, fase: 2})); gente(g, ((t * 70) % 640) - 40, 724, 118, t, soldado()); chispas(g, t, 392, 520, 16, 55, 1.4); };
E[9] = (g, t) => { g.degradado(0, H, R('#120c08', '#2a1c12', '#4a321e', '#2a1c12', '#100a06')); g.luz(150, 300, 330, [255, 200, 110], 0.55); g.rect(40, 560, 460, 30, [110, 72, 38]); g.rect(40, 560, 460, 7, [168, 120, 68]); g.rect(230, 390, 250, 170, [70, 84, 62]); g.rect(230, 390, 250, 9, [130, 150, 110]); for (let i = 0; i < 3; i++) { const cx = 280 + i * 75; g.disco(cx, 450, 29, 29, [210, 204, 180]); const a = Math.sin(t * (3 + i) + i * 2) * 1.1 - 1.57; g.linea(cx, 450, cx + Math.cos(a) * 24, 450 + Math.sin(a) * 24, [170, 30, 30], 3); g.disco(cx, 515, 13, 13, Math.floor(t * 6 + i) % 3 ? [255, 190, 60] : [90, 60, 30]); } gente(g, 130, 640, 270, t * 0.6, soldado({pose: 'golpea', dir: 1})); anillo(g, 128, 350, 38, 40, 5, [30, 30, 34], 0.9); ondas(g, t, 430, 320, [140, 255, 200], 5); g.linea(440, 390, 440, 318, METAL[3], 5); };
E[10] = (g, t) => { cieloAire(g, t, DIA, 120); monte(g, 700, 170, R('#0a2314', '#12391b', '#205423', '#37742c'), 21, t * 70); suelo(g, 690, SELVA_CERCA, 4, -t * 150); for (let i = 0; i < 3; i++) { const v = cl((t - i * 0.35) / 1.3), x = 40 + v * 300 + i * 50, y = 170 + v * v * 260 + i * 40; avion(g, t + i, x, y, 66 + i * 8, {inclina: v * 0.75}); } for (let i = 0; i < 4; i++) { const v = (t - 1 - i * 0.35); if (v > 0) { const x = 110 + i * 110; if (v < 0.5) g.disco(x + v * 80, 520 + v * 330, 6, 11, [34, 36, 40]); else { llamas(g, t, x + 40, 690, 24 * cl((v - 0.5) * 3), i); humo(g, t * 2, x + 40, 680, 12, 170, 50, 0, i + 2); } } } };
E[11] = (g, t) => { cielo(g, t, ATARDECER, 450); selva(g, 470, t, SELVA_LEJOS, 11, 0.9, 12); g.degradado(465, 640, R('#2f5844', '#1f403c', '#12391b')); suelo(g, 560, TIERRA, 5, -t * 40); for (let i = 0; i < 3; i++) avion(g, t + i, ((t * 190 + i * 190) % 760) - 100, 200 + i * 58, 58); for (let i = 0; i < 7; i++) gente(g, ((i * 88 + t * 62) % 620) - 30, 630 + (i % 3) * 38, 96 + (i % 3) * 16, t, soldado({fase: i})); humo(g, t, 500, 560, 22, 300, 80, 0, 8); polvo(g, t * 2, 260, 700, 24, 430); };
E[12] = (g, t) => mapaPacifico(g, t, cl(t / 2.8), 1);
E[13] = (g, t) => { g.degradado(0, H, R('#07080c', '#141820', '#07080c')); g.bola(270, 420, 220, 220, METAL, -0.6, -0.7); g.disco(270, 420, 190, 190, [12, 16, 20]); for (let i = 0; i <= 20; i++) { const a = Math.PI * (0.8 + i * 0.07); g.linea(270 + Math.cos(a) * 150, 420 + Math.sin(a) * 150, 270 + Math.cos(a) * 178, 420 + Math.sin(a) * 178, i < 5 ? [240, 60, 50] : [230, 235, 220], i % 5 ? 3 : 7); } const k = cl(t / 2.6), a = Math.PI * (0.8 + mix(1.25, 0.12, k)) + Math.sin(t * 21) * 0.015; g.linea(270, 420, 270 + Math.cos(a) * 160, 420 + Math.sin(a) * 160, [255, 120, 40], 9); g.disco(270, 420, 17, 17, METAL[4]); const alarma = k > 0.55 && Math.floor(t * 5) % 2; g.disco(270, 520, 20, 20, alarma ? [255, 50, 40] : [80, 22, 20]); if (alarma) g.luz(270, 520, 150, [255, 50, 30], 0.75); agua(g, t * 2, 668, H, MAR); };
E[14] = (g, t) => { cieloAire(g, t, ATARDECER, 40); g.luz(270, 620, 330, [255, 224, 140], 0.65); [[270, 330, 0], [140, 405, 1], [400, 405, 2]].forEach(([x, y, f]) => avion(g, t + f, x + t * 8, y + Math.sin(t * 1.6 + f) * 6, 72)); avion(g, t + 3, 60 + t * 8 + 0, 482 - t * t * 24, 72, {inclina: -t * 0.17}); monte(g, 800, 100, SIERRA, 4, t * 12); suelo(g, 797, SELVA_CERCA, 4, -t * 30); };
E[15] = (g, t) => { cielo(g, t, DIA, 528); nubes(g, t, 90, [255, 255, 255]); for (let i = 0; i < 6; i++) edificio(g, i * 96 - 20, 520, 86, 150 + (i % 3) * 50, 0, i + 11, {luces: 0.2}); suelo(g, 522, R('#2a2420', '#4a4038', '#6a5e52', '#8a7c6c'), 6); bandera(g, t, 60, 200, 190, 128); for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 7; i++) gente(g, ((i * 94 + t * 52 + fila * 40) % 660) - 45, 612 + fila * 62, 100 + fila * 22, t, soldado({fase: i * 0.5})); for (let i = 0; i < 150; i++) { const y = (hs(i, 2) * 700 + t * (80 + hs(i, 3) * 90)) % 700; g.rect((hs(i, 1) * W + Math.sin(t * 3 + i) * 14 + W) % W, y, 5, 3 + Math.abs(Math.sin(t * 8 + i)) * 5, [[20, 150, 80], [240, 240, 230], [214, 40, 50]][i % 3]); } for (let i = 0; i < 12; i++) g.disco(22 + i * 46, 738 + Math.sin(t * 9 + i) * 7, 25, 30, [14, 10, 18]); };
E[16] = (g, t) => { cielo(g, t, ATARDECER, 646); g.luz(300, 470, 300, [255, 220, 140], 0.6); nubes(g, t, 120, [255, 200, 175], 6); bandera(g, t, 150, 190, 260, 170); suelo(g, 640, TIERRA); for (const [x, s] of [[318, 196], [420, 172], [505, 154]]) { gente(g, x, 706, s, t, {pose: 'quieto', sombra: true, dir: -1}); g.linea(x - 6, 706 - s * 0.74, x - s * 0.2, 706 - s * 0.93, [14, 10, 16], s * 0.07); } luciernagas(g, t, 12); };
E[17] = (g, t) => E[0](g, Math.max(0, 2.6 - t));

// ================================================================ SISMO 1985
const S = [];
const ruina = (g, t, luzX, luzY, fuerza = 0.7) => { noche(g, t); for (let i = 0; i < 5; i++) edificio(g, i * 118 - 22, 560, 84, 120 + (i % 3) * 70, i % 2 ? 0.1 : -0.06, i + 31, {luces: 0.04, roto: 0.35}); suelo(g, 520, R('#0e0d12', '#1c1b22', '#2e2c34', '#45414a'), 12); escombros(g, 505, 290, 7, 120); g.luz(luzX, luzY, 190, [255, 196, 110], fuerza + Math.sin(t * 3) * 0.08); niebla(g, t, 480, 110, [150, 140, 150], 0.42); };
S[0] = (g, t) => { ruina(g, t, 285, 590); g.disco(285, 590, 20 + Math.sin(t * 4) * 3, 10, [255, 226, 150]); ondas(g, t, 285, 588, [255, 220, 140], 4); const lx = 70 + t * 34; for (let k = 0; k < 90; k++) g.disco(lx + k * 2.4, 330 + k * 3.1 + Math.sin(t * 2) * k * 0.6, 2 + k * 0.4, 2 + k * 0.3, [255, 246, 200], 0.1); };
S[1] = (g, t) => { g.degradado(0, H, R('#060508', '#141118', '#060508')); escombros(g, 120, 700, 19, 150); const abre = 16 + cl(t / 2) * 42; for (let y = 230; y < 640; y++) { const q = Math.sin(((y - 230) / 410) * Math.PI), x = 270 + (ruido(y / 26, 5) - 0.5) * 110, w = abre * q; for (let k = -w; k <= w; k++) g.set(x + k, y, g.tono(FUEGO, 1.02 - Math.abs(k) / (w + 1) * 0.75, (x + k) | 0, y)); } g.luz(270, 435, 270, [255, 180, 80], 0.55); for (let i = 0; i < 60; i++) { const v = (t * 0.25 + hs(i, 2)) % 1; g.rect(200 + hs(i, 1) * 140 + Math.sin(t + i) * 12, 640 - v * 420, 2, 2, [255, 236, 180], 1 - v); } };
S[2] = (g, t) => { ruina(g, t, 330, 640, 0.55); rescatista(g, 190, 668, 215, t * 0.2, {pose: 'golpea', dir: 1, fase: 4.4}); g.disco(286, 618, 22, 11, [255, 224, 150]); ondas(g, t, 300, 622, [255, 224, 150], 3); rescatista(g, 462, 640, 132, t, {pose: 'quieto', antorcha: true, dir: -1}); };
S[3] = (g, t) => { ciudad(g, t, R('#2c5f9e', '#6a96c4', '#b8cad2', '#f0d8b0', '#ffc890'), cl((t - 1.2) / 0.5)); for (let i = 0; i < 6; i++) gente(g, ((i * 104 + t * 40 * (i % 2 ? 1 : -1)) % 620 + 620) % 620 - 40, 668 + (i % 2) * 34, 76, t, {dir: i % 2 ? 1 : -1, fase: i, tela: [[70, 100, 160], [160, 70, 70], [220, 200, 160]][i % 3]}); if (t > 1.2) { polvo(g, t * 2, 270, 620, 30, 500); for (let i = 0; i < 20; i++) { const v = (t * 1.4 + hs(i, 2)) % 1; g.rect(hs(i, 1) * W, 330 + v * 300, 7, 7, CONCRETO[2 + (i % 3)]); } } };
S[4] = (g, t) => { const d = Math.sin(t * 31) * 7; ciudad(g, t, R('#3a3440', '#6a5a58', '#a08870', '#c8a884'), 1, cl(t / 2.4) * 0.7); escombros(g, 640 - cl(t / 2) * 20 + d * 0.4, 150, 41, Math.floor(20 + cl(t / 2) * 80)); humo(g, t * 2, 130, 620, 30, 330, 120, 0, 5); humo(g, t * 2, 420, 620, 30, 370, 130, 0, 9); for (let i = 0; i < 34; i++) { const v = (t * 1.2 + hs(i, 2)) % 1; g.rect(hs(i, 1) * W + d, 260 + v * v * 400, 6 + (i % 3) * 3, 6 + (i % 2) * 4, CONCRETO[2 + (i % 3)]); } };
S[5] = (g, t) => { g.degradado(0, H, R('#17120c', '#2c2418', '#17120c')); g.rect(24, 220, 492, 420, [226, 214, 184]); for (let x = 24; x < 516; x += 26) g.rect(x, 220, 1, 420, [186, 164, 130]); for (let y = 220; y < 640; y += 26) g.rect(24, y, 492, 1, [186, 164, 130]); const fin = Math.min(470, 40 + t * 190); let ant = 430; for (let x = 28; x < fin; x += 3) { const fuerza = x < 130 ? 6 : x < 380 ? 175 * Math.sin(((x - 130) / 250) * Math.PI) + 14 : 22; const y = 430 + (hs(x, 3) - 0.5) * 2 * fuerza; g.linea(x - 3, ant, x, y, [130, 20, 24], 3); ant = y; } g.linea(fin, ant, fin + 62, 250, METAL[2], 9); g.disco(fin, ant, 8, 8, [200, 30, 30]); g.rect(24, 640, 492, 30, METAL[2]); g.disco(80 + Math.sin(t * 30) * 4, 655, 9, 9, [255, 70, 50]); };
S[6] = (g, t) => { ciudad(g, t, R('#2a2c3c', '#4c4a54', '#7a6c68', '#a89480'), 0, 0); edificio(g, 118, 628, 300, 235, 0.09, 77, {luces: 0.06, roto: 0.45}); g.rect(222, 366 + 40, 96, 96, [236, 236, 230]); g.rect(256, 418, 28, 72, [206, 36, 44]); g.rect(234, 440, 72, 28, [206, 36, 44]); escombros(g, 610, 150, 55, 90); humo(g, t, 380, 470, 26, 330, 100, 0, 6); polvo(g, t, 200, 640, 22, 320); };
S[7] = (g, t) => { ruina(g, t, 100, 560, 0.35); const piedra = (x, y) => g.bola(x, y, 19, 15, CONCRETO); const n = 6; for (let i = 0; i < n; i++) rescatista(g, 52 + i * 88, 662 + (i % 2) * 26, 150, t, {pose: 'quieto', dir: 1, fase: i}); for (let k = 0; k < 5; k++) { const v = (t * 0.55 + k / 5) % 1, x = 62 + v * 450, y = 560 + (Math.floor(v * n) % 2) * 26 - Math.abs(Math.sin(v * n * Math.PI)) * 40; piedra(x, y); } rescatista(g, 120, 760, 118, t, {pose: 'tira', dir: -1}); };
S[8] = (g, t) => { g.degradado(0, H, R('#0b0a0e', '#1c1920', '#0b0a0e')); escombros(g, 300, 480, 63, 110); g.luz(270, 460, 300, [255, 190, 100], 0.5); for (const l of [-1, 1]) { const tira = Math.max(0, Math.sin(t * 3 + (l > 0 ? 1.6 : 0))) * 62, x = 270 + l * (112 + tira * 0.55), y = 448 - tira; g.linea(x + l * 230, y + 190, x + l * 30, y + 30, [150, 92, 58], 58); g.linea(x + l * 230, y + 190, x + l * 120, y + 108, [214, 118, 40], 72); g.bola(x, y + 8, 48, 40, R('#5a321e', '#8e5434', '#bc7a50', '#dea477')); for (let k = 0; k < 4; k++) { g.linea(x - l * 14, y - 20 + k * 17, x - l * (74 - k * 3), y - 12 + k * 19, [96, 52, 30], 17); g.linea(x - l * 14, y - 23 + k * 17, x - l * (70 - k * 3), y - 16 + k * 19, [200, 134, 90], 10); } } const sube = Math.sin(t * 3) * 14; g.bola(270, 442 - sube, 96, 72, CONCRETO); polvo(g, t * 2, 270, 560, 22, 230); };
S[9] = (g, t) => { ruina(g, t, 270, 600, 0.35); for (let i = 0; i < 5; i++) { const x = 60 + i * 104, s = 140 + (i % 2) * 24, y = 676 + (i % 2) * 26, sube = cl((t - i * 0.12) / 0.5); rescatista(g, x, y, s, t, {pose: 'quieto', dir: i < 2 ? 1 : -1}); g.linea(x, y - s * 0.78, x + 12, y - s * (0.78 + 0.55 * sube), PIEL3, s * 0.08); g.disco(x + 13, y - s * (0.82 + 0.57 * sube), s * 0.075, s * 0.085, PIEL3); } if (t > 1.3) { g.luz(270, 590, 120, [255, 214, 130], 0.7); ondas(g, t, 270, 592, [255, 226, 150], 3); } };
const PIEL3 = [192, 124, 80];
S[10] = (g, t) => { g.degradado(0, H, R('#04040c', '#101028', '#04040c')); estrellas(g, t, 90, 760); g.bola(270, 430, 215, 215, METAL, -0.6, -0.7); g.disco(270, 430, 186, 186, [238, 230, 208]); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.linea(270 + Math.cos(a) * 148, 430 + Math.sin(a) * 148, 270 + Math.cos(a) * 172, 430 + Math.sin(a) * 172, [44, 34, 30], i % 3 ? 5 : 11); } for (const [v, l, w, c] of [[5.2, 156, 6, [190, 40, 36]], [0.9, 120, 11, [36, 28, 26]], [0.12, 82, 15, [36, 28, 26]]]) { const a = t * v - 1.57; g.linea(270, 430, 270 + Math.cos(a) * l, 430 + Math.sin(a) * l, c, w); } g.disco(270, 430, 14, 14, [44, 34, 30]); };
S[11] = (g, t) => { g.degradado(0, H, R('#050406', '#100d12', '#050406')); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = Math.hypot((x - 270) / 1.05, y - 440) + (ruido(x / 24, y / 24) - 0.5) * 90; if (q < 330 && q > 60) g.set(x, y, g.tono(CONCRETO, (1 - (q - 60) / 270) * 0.55 + (ruido(x / 9, y / 9) - 0.5) * 0.35 + (Math.sin(q * 0.11) > 0.75 ? -0.2 : 0), x, y)); } const lx = 270 + Math.sin(t * 1.7) * 52, ly = 440 + Math.cos(t * 2.1) * 36; g.disco(270, 440, 74, 66, [24, 14, 10]); g.luz(lx, ly, 150, [255, 240, 190], 0.8); if (t > 1.4) bebe(g, t, 286, 458, 27 + cl((t - 1.4) / 1) * 14); for (let i = 0; i < 40; i++) { const v = (t * 0.2 + hs(i, 2)) % 1; g.rect(120 + hs(i, 1) * 300, 700 - v * 500, 2, 2, [255, 236, 190], 0.7 * (1 - v)); } };
S[12] = (g, t) => { g.degradado(0, H, R('#1a1020', '#46242c', '#7c4430', '#46242c', '#140c16')); g.luz(270, 430, 360, [255, 200, 120], 0.55); bebe(g, t, 292, 430 + Math.sin(t * 1.8) * 9, 108); for (const l of [-1, 1]) { const x = 292 + l * 118, y = 536 + Math.sin(t * 1.8) * 9; g.linea(x + l * 200, y + 230, x + l * 30, y + 34, [150, 92, 58], 64); g.linea(x + l * 200, y + 230, x + l * 86, y + 98, [222, 112, 30], 80); g.bola(x, y, 66, 40, R('#5a321e', '#8e5434', '#bc7a50', '#dea477')); for (let k = 0; k < 4; k++) g.linea(x - l * (14 + k * 22), y - 6, x - l * (30 + k * 24), y - 38 + k * 4, [188, 122, 80], 18); } luciernagas(g, t, 24, 150, 700); };
S[13] = (g, t) => { ruina(g, t, 270, 520, 0.55); for (let i = 0; i < 6; i++) rescatista(g, 48 + i * 92, 668 + Math.abs(i - 2.5) * 20, 158 - Math.abs(i - 2.5) * 8, t, {pose: 'quieto', dir: i < 3 ? 1 : -1, fase: i}); const v = cl(t / 2.8), x = 70 + v * 400, y = 522 - Math.abs(Math.sin(v * Math.PI * 5)) * 22; bebe(g, t, x + 18, y, 25); };
S[14] = (g, t) => { cielo(g, t, R('#241a44', '#5a3060', '#b8585a', '#f0925a', '#ffd488', '#fff0c0'), 590); g.luz(270, 520, 340, [255, 224, 150], 0.65); nubes(g, t, 110, [255, 214, 190], 6); for (let i = 0; i < 5; i++) edificio(g, i * 118 - 20, 580, 82, 100 + (i % 3) * 46, 0, i + 51, {luces: 0.25}); suelo(g, 582, R('#1a1418', '#32262a', '#4c3a38', '#665048')); for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 8; i++) { const x = 28 + i * 70 + fila * 26, y = 628 + fila * 52, s = 84 + fila * 16, ap = Math.abs(Math.sin(t * 9 + i + fila)) * 12; gente(g, x, y, s, t, {pose: 'quieto', tela: [[70, 100, 160], [160, 70, 70], [220, 200, 160], [214, 118, 40]][(i + fila) % 4], fase: i}); for (const l of [-1, 1]) g.linea(x, y - s * 0.78, x + l * (4 + ap), y - s * 1.02, PIEL3, s * 0.06); } };
S[15] = (g, t) => { noche(g, t); suelo(g, 560, R('#0c0a10', '#18141c', '#262028', '#362e36'), 22); for (let i = 0; i < 46; i++) { const fila = i % 4, x = 36 + ((i * 47) % 470) + hs(i, 3) * 14, y = 580 + fila * 52 + hs(i, 4) * 14, h = 30 + hs(i, 5) * 26 + fila * 7; if (t * 34 < i) continue; g.rect(x - 6, y - h, 12, h, [228, 216, 190]); g.rect(x - 6, y - h, 4, h, [255, 248, 226]); const fl = Math.sin(t * 12 + i) * 2.4; g.luz(x, y - h - 12, 40 + fila * 6, [255, 170, 60], 0.6); g.disco(x + fl * 0.5, y - h - 10, 5, 10 + fl, FUEGO[3]); g.disco(x + fl * 0.3, y - h - 8, 2.6, 5.5, FUEGO[5]); } };
S[16] = (g, t) => { cielo(g, t, DIA, 606); nubes(g, t, 90, [255, 255, 255], 7); monte(g, 520, 110, SIERRA, 9, t * 2); for (let i = 0; i < 6; i++) { const h = 130 + (i % 3) * 78, crece = i === 2 || i === 4 ? 0.62 + cl(t / 3) * 0.38 : 1; edificio(g, i * 94 - 14, 600, 78, h * crece, 0, i + 91, {luces: 0.15}); } for (const [x, f] of [[210, 0], [436, 2]]) { g.linea(x, 600, x, 215, [226, 168, 40], 9); g.linea(x - 40, 215, x + 130, 215, [226, 168, 40], 8); const cx = x + 70 + Math.sin(t * 0.9 + f) * 44, cy = 300 + Math.sin(t * 1.5 + f) * 42; g.linea(cx, 218, cx, cy, [40, 40, 46], 2); g.rect(cx - 25, cy, 50, 20, [150, 150, 160]); } suelo(g, 602, R('#1c1814', '#38302a', '#564a40', '#746456'), 9); for (let i = 0; i < 7; i++) rescatista(g, ((i * 96 + t * 40) % 660) - 40, 660 + (i % 3) * 36, 92, t, {fase: i}); };
S[17] = (g, t) => S[0](g, Math.max(0, 2.6 - t));

export const TEMAS3 = {
  meteoro: {planos: M, textos: {0: [{s: '180 KM', y: 190, size: 46, desde: 1.2, color: '#ffd84a'}], 4: [{s: '66 MILLONES', y: 170, size: 30, desde: 0.1, color: '#ffffff'}, {s: 'DE AÑOS', y: 215, size: 30, desde: 0.3, color: '#ffffff'}], 5: [{s: '10 KM', y: 170, size: 44, desde: 0.2, color: '#ffd84a'}], 9: [{s: '?', y: 170, size: 100, desde: 0.3, color: '#ff3b3b'}], 11: [{s: '1978', y: 170, size: 54, desde: 0.2, color: '#ffd84a'}], 14: [{s: 'CENOTES', y: 160, size: 40, desde: 1.2, color: '#ffffff'}]}},
  escuadron: {planos: E, textos: {3: [{s: 'ESCUADRON 201', y: 140, size: 30, desde: 0.3, color: '#ffd84a'}], 4: [{s: 'UNOS 300', y: 190, size: 44, desde: 0.5, color: '#ffd84a'}], 7: [{s: 'FILIPINAS', y: 180, size: 36, desde: 1.4, color: '#ffffff'}], 12: [{s: 'FORMOSA', y: 160, size: 36, desde: 1.0, color: '#ffffff'}], 15: [{s: '1945', y: 140, size: 50, desde: 0.3, color: '#ffd84a'}]}},
  sismo: {planos: S, textos: {3: [{s: '19 SEPT 1985', y: 150, size: 30, desde: 0.2, color: '#ffd84a'}], 9: [{s: 'SILENCIO', y: 170, size: 46, desde: 0.5, color: '#ffffff'}]}},
};
export const dibujar3 = (datos, tema, plano, t) => {
  const g = lienzo(datos);
  (TEMAS3[tema].planos[plano] ?? TEMAS3[tema].planos[0])(g, t);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const q = Math.hypot((x / W - 0.5) * 1.15, (y / H - 0.5) * 0.9); if (q > 0.6 && B[(y >> 1) & 3][(x >> 1) & 3] / 16 < (q - 0.6) * 1.4) g.rect(x, y, 2, 2, [0, 0, 8], 0.3); }
};
export {estrellas, noche, humo, llamas, chispas, anillo, planeta, edificio, escombros, gente, ondas, bandera, cieloAire, pantalla, ROCA, FUEGO, HUMO, METAL, MAR, CONCRETO};
