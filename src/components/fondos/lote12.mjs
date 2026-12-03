// Lote 12 (ingles): la tormenta solar de 1859 (evento Carrington). Pixel art animado, sin fotos ni nombres de personas.
import {W, H, hs, cl, mix, R, ruido, cielo, nubes, monte, suelo, palmera, niebla, persona, polvo, NOCHE, SIERRA, VERDES} from './olmecas.mjs';
import {estrellas, humo, llamas, chispas, anillo, gente, ROCA, FUEGO, METAL, MAR} from './lote3.mjs';
import {MADERA, poli} from './lote11a.mjs';

const SOL = R('#5a1404', '#a8300a', '#e3611a', '#ff9a2e', '#ffd25a', '#fff6c8');
const TIERRA_AZUL = R('#020a24', '#06205a', '#0d3f8c', '#2a6cc0', '#7fb2e6');
const VERDE_T = R('#0b2a12', '#1c5a24', '#3f8a38');
const CIELO_AURORA = R('#02030c', '#050a1c', '#0a1630', '#0f2a3a');
const PAPEL = R('#6a5a40', '#a8946c', '#d8c8a0', '#f2e8cc');

// cortinas de aurora: verde abajo, roja arriba; se ondulan y cambian de brillo con el tiempo
const aurora = (g, t, y0, alto, fuerza = 1, rojo = 0.5) => {
  for (let x = 0; x < W; x += 2) {
    const o = Math.sin(x * 0.012 + t * 0.9) * 40 + Math.sin(x * 0.031 - t * 1.4) * 18;
    const brillo = (0.55 + 0.45 * Math.sin(x * 0.05 + t * 2.1 + ruido(x / 40, t * 0.3) * 4)) * fuerza;
    const base = y0 + o, top = base - alto * (0.55 + 0.45 * ruido(x / 60, 3 + t * 0.2));
    for (let y = Math.max(0, top | 0); y < base; y++) {
      const q = (base - y) / (base - top); // 0 abajo, 1 arriba
      const c = q < 0.45 ? [80, 255, 150] : q < 0.7 ? [160, 230, 120] : [255, 70, 110];
      const a = brillo * (q < 0.45 ? 0.55 : q < 0.7 ? 0.35 : 0.42 * rojo * 2) * (1 - q * 0.6) * (y % 3 === 0 ? 1 : 0.8);
      if (a > 0.04) { g.set(x, y, c, cl(a)); g.set(x + 1, y, c, cl(a * 0.8)); }
    }
  }
};
const nocheAurora = (g, t, hz, fuerza = 1, rojo = 0.5) => { cielo(g, t, CIELO_AURORA, hz, 90); aurora(g, t, hz * 0.78, hz * 0.6, fuerza, rojo); };
const fogata = (g, t, x, y, s) => { g.luz(x, y, s * 4, [255, 140, 50], 0.5); g.linea(x - s, y + 6, x + s, y - 2, MADERA[2], 7); g.linea(x - s, y - 2, x + s, y + 6, MADERA[3], 7); llamas(g, t, x, y - 6, s * 0.7, x); chispas(g, t, x, y - 20, 10, 60, 0.6); };
const carpa = (g, x, y, w, h, c) => { poli(g, [[x, y], [x + w / 2, y - h], [x + w, y]], c); poli(g, [[x + w * 0.42, y], [x + w / 2, y - h * 0.55], [x + w * 0.58, y]], [20, 14, 10]); };
const minero = (g, t, x, y, s, o = {}) => gente(g, x, y, s, t, {tela: [130, 70, 50], pantalon: [56, 62, 84], gorra: [150, 120, 70], ...o});
const sol = (g, t, cx, cy, r, manchas = true, destello = 0) => {
  g.luz(cx, cy, r * 2.2, [255, 170, 60], 0.6);
  g.bola(cx, cy, r, r, SOL, -0.3, -0.3);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2 + t * 0.2, l = r * (1.02 + 0.08 * Math.sin(t * 3 + i * 1.7)); g.linea(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * l, cy + Math.sin(a) * l, [255, 200, 90], 2, 0.6); }
  if (manchas) for (const [u, v, k] of [[-0.3, -0.15, 0.13], [-0.18, -0.05, 0.08], [0.25, 0.2, 0.1], [0.32, 0.28, 0.06]]) { g.disco(cx + u * r, cy + v * r, r * k * 1.4, r * k, [140, 50, 10]); g.disco(cx + u * r, cy + v * r, r * k * 0.7, r * k * 0.5, [40, 10, 4]); }
  if (destello > 0) for (const [u, v] of [[-0.22, -0.1], [-0.1, -0.02]]) { g.luz(cx + u * r, cy + v * r, r * 0.6 * destello, [255, 255, 255], 0.9); g.disco(cx + u * r, cy + v * r, r * 0.07 * destello, r * 0.05 * destello, [255, 255, 255]); }
};
const tierra = (g, t, cx, cy, r) => {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const q = (x * x + y * y) / (r * r); if (q > 1) continue;
    const u = x / r, v = y / r, luz = cl(0.35 + (-u * 0.6 - v * 0.3) * 0.5 + Math.sqrt(1 - q) * 0.3);
    const tierraFirme = ruido((x + t * 6) / (r * 0.35) + 9, y / (r * 0.35)) > 0.56;
    g.set(cx + x, cy + y, tierraFirme ? g.tono(VERDE_T, luz, cx + x, cy + y) : g.tono(TIERRA_AZUL, luz, cx + x, cy + y));
  }
  anillo(g, cx, cy, r + 3, r + 3, 2, [120, 180, 255], 0.5);
};
const espacio = (g, t) => { g.degradado(0, H, R('#010108', '#03041a', '#010108')); estrellas(g, t, 220); };
const cme = (g, t, x0, x1, y, avance, ancho) => { // nube de plasma que viaja del sol hacia la derecha
  const x = mix(x0, x1, avance);
  g.luz(x, y, ancho * 1.6, [255, 160, 70], 0.55); for (let i = 0; i < 140; i++) { const a = (hs(i, 2) - 0.5) * 2.2, d = hs(i, 3) * ancho * 1.3; g.disco(x - d * 0.5 + Math.cos(a) * d * 0.35, y + Math.sin(a) * d, 9 + hs(i, 4) * 16, 7 + hs(i, 5) * 12, i % 3 ? [255, 150, 60] : [255, 230, 160], 0.3 + 0.2 * Math.sin(t * 4 + i)); }
  for (let k = 0; k < 6; k++) g.linea(x - ancho * (0.8 + k * 0.2), y + (k - 2.5) * 22, x - ancho * 0.2, y + (k - 2.5) * 14, [255, 180, 90], 2, 0.3);
};
const casita = (g, x, base, w, h, luz) => { g.rect(x, base - h, w, h, [46, 40, 52]); poli(g, [[x - 6, base - h], [x + w / 2, base - h - h * 0.5], [x + w + 6, base - h]], [30, 24, 34]); g.rect(x + w * 0.3, base - h * 0.65, w * 0.22, h * 0.3, luz ? [255, 210, 120] : [20, 26, 40]); g.rect(x + w * 0.62, base - h * 0.4, w * 0.2, h * 0.4, [24, 16, 12]); };
const pueblo = (g, t) => { for (let i = 0; i < 7; i++) casita(g, i * 80 - 10, 700 + (i % 2) * 6, 64, 70 + (i % 3) * 14, i % 3 !== 1); suelo(g, 706, R('#06080e', '#0e121c', '#161c28', '#202838')); };
const oficina = (g, t) => { g.degradado(0, H, R('#1a110a', '#2c1c10', '#40291a', '#2c1c10')); for (let y = 0; y < 640; y++) for (let x = 0; x < W; x++) if (x % 46 < 2) g.set(x, y, [24, 15, 9]); g.rect(0, 640, W, 26, MADERA[3]); g.rect(0, 666, W, H - 666, MADERA[1]); g.luz(420, 200, 220, [255, 190, 110], 0.35); };
const telegrafo = (g, t, cx, cy, s, pulso) => {
  g.rect(cx - s, cy, s * 2, s * 0.28, MADERA[3]); g.rect(cx - s, cy + s * 0.28, s * 2, 6, MADERA[1]);
  const baja = pulso ? Math.max(0, Math.sin(t * 14)) * s * 0.08 : 0;
  g.linea(cx - s * 0.5, cy - s * 0.12 + baja, cx + s * 0.55, cy - s * 0.2 + baja, METAL[3], s * 0.07);
  g.bola(cx + s * 0.6, cy - s * 0.22 + baja, s * 0.12, s * 0.08, R('#101010', '#3a3a3a', '#7a7a7a'));
  g.bola(cx - s * 0.6, cy - s * 0.05, s * 0.14, s * 0.12, R('#4a2a10', '#9a6a2a', '#e8c070'));
  g.linea(cx - s * 0.9, cy + s * 0.1, cx - s * 1.6, cy - s * 2.4, [60, 50, 40], 3);
};
const chispaElectrica = (g, t, x0, y0, x1, y1, fase = 0) => {
  if (Math.sin(t * 9 + fase) < 0.1) return;
  let px = x0, py = y0; const n = 8;
  for (let k = 1; k <= n; k++) { const x = mix(x0, x1, k / n) + (hs(k, Math.floor(t * 12) + fase) - 0.5) * 26, y = mix(y0, y1, k / n) + (hs(k + 9, Math.floor(t * 12) + fase) - 0.5) * 26; g.linea(px, py, x, y, [200, 230, 255], 3); g.linea(px, py, x, y, [255, 255, 255], 1); px = x; py = y; }
  g.luz(x1, y1, 70, [160, 200, 255], 0.5);
};
const postes = (g, t, chispa) => {
  for (let i = 0; i < 5; i++) { const x = 40 + i * 120, alto = 240 - i * 10; g.linea(x, 720, x, 720 - alto, MADERA[2], 9 - i); g.linea(x - 26, 720 - alto + 12, x + 26, 720 - alto + 12, MADERA[3], 5); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const xa = 40 + i * 120 + (k ? 20 : -20), xb = xa + 120, ya = 720 - (240 - i * 10) + 12, yb = 720 - (240 - (i + 1) * 10) + 12; for (let s = 0; s <= 30; s++) { const u = s / 30; g.set(mix(xa, xb, u), mix(ya, yb, u) + Math.sin(u * Math.PI) * 18, [30, 30, 34]); } if (chispa) chispaElectrica(g, t, xa, ya, mix(xa, xb, 0.5), mix(ya, yb, 0.5) + 18, i * 3 + k); }
};
const bateria = (g, x, y, conectada) => { g.rect(x, y, 56, 86, [120, 150, 140]); g.rect(x + 4, y + 20, 48, 62, [70, 110, 100]); g.rect(x + 12, y - 12, 8, 14, METAL[3]); g.rect(x + 36, y - 12, 8, 14, [160, 90, 50]); if (!conectada) g.linea(x + 16, y - 12, x + 4, y - 44, [180, 120, 60], 3); };
const torre = (g, x, base, h, viva) => { g.linea(x - 22, base, x, base - h, METAL[1], 3); g.linea(x + 22, base, x, base - h, METAL[1], 3); for (let k = 1; k < 6; k++) g.linea(x - 22 + k * 3.6, base - (h * k) / 6, x + 22 - k * 3.6, base - (h * k) / 6, METAL[1], 2); g.linea(x - 30, base - h * 0.85, x + 30, base - h * 0.85, METAL[2], 3); if (viva) g.luz(x, base - h, 20, [255, 80, 60], 0.6); };
const satelite = (g, t, cx, cy, s) => { g.rect(cx - s * 0.25, cy - s * 0.2, s * 0.5, s * 0.4, METAL[3]); for (const d of [-1, 1]) { const bx = d < 0 ? cx - s * 1.2 : cx + s * 0.3; g.rect(bx, cy - s * 0.18, s * 0.9, s * 0.36, [24, 60, 110]); for (let k = 1; k < 5; k++) g.linea(bx + (s * 0.9 * k) / 5, cy - s * 0.18, bx + (s * 0.9 * k) / 5, cy + s * 0.18, [150, 190, 230], 1); } };

const C = [];
// 0 gancho: campamento minero en la montana, cielo encendido a medianoche
C[0] = (g, t) => { nocheAurora(g, t, 640, 1.2, 0.7); monte(g, 600, 200, SIERRA, 4, t * 3); suelo(g, 640, R('#0a0c10', '#141a1e', '#1e262a', '#283236')); carpa(g, 330, 700, 150, 110, [150, 140, 110]); fogata(g, t, 200, 760, 26); minero(g, t * 0.4, 120, 800, 180, {pose: 'quieto'}); };
// 1 los mineros se levantan creyendo que amanece y preparan el desayuno
C[1] = (g, t) => { nocheAurora(g, t, 620, 1.4, 0.9); g.rect(0, 0, W, 620, [120, 255, 170], 0.06 + 0.04 * Math.sin(t * 2)); monte(g, 590, 180, SIERRA, 7, 0); suelo(g, 620, R('#0c1012', '#161e20', '#22302e', '#2c3c38')); carpa(g, 40, 690, 130, 96, [140, 128, 100]); fogata(g, t, 300, 760, 30); g.disco(330, 742, 40, 9, [40, 40, 44]); g.linea(370, 742, 430, 730, [40, 40, 44], 6); humo(g, t, 300, 700, 8, 160, 60); minero(g, t, 150 + t * 20, 820, 170, {fase: 1}); minero(g, t * 0.3, 430, 830, 175, {pose: 'quieto', dir: -1, tela: [90, 80, 120]}); };
// 2 observatorio: un astronomo proyecta la imagen del Sol sobre un papel
C[2] = (g, t) => { g.degradado(0, H, R('#0c0a12', '#1a1622', '#2a2434', '#1a1622')); g.rect(0, 690, W, H - 690, MADERA[1]); g.linea(40, 260, 300, 520, METAL[2], 30); g.linea(40, 260, 300, 520, METAL[4], 6); g.luz(300, 520, 160, [255, 220, 150], 0.35); g.linea(300, 520, 360, 560, [255, 230, 170], 2, 0.5); g.rect(330, 470, 170, 200, PAPEL[3]); sol(g, t, 415, 560, 62, true, 0); g.rect(0, 0, W, H, [0, 0, 0], 0); persona(g, 150, 860, 230, t * 0.2, {pose: 'quieto', moderno: true, tela: [40, 44, 60], pantalon: [30, 30, 40]}); };
// 3 el destello blanco sobre el disco del Sol
C[3] = (g, t) => { g.degradado(0, H, PAPEL.slice().reverse()); g.rect(0, 0, W, H, [0, 0, 0], 0.25); sol(g, t, 270, 470, 210, true, cl((t - 0.6) / 0.8)); };
// 4 la nube de plasma viaja del Sol a la Tierra
C[4] = (g, t) => { espacio(g, t); sol(g, t, -40, 470, 220, true, 0); cme(g, t, 190, 470, 470, cl(t / 3), 120); tierra(g, t, 470, 470, 42); };
// 5 auroras sobre un pueblo: la gente sale a mirar
C[5] = (g, t) => { nocheAurora(g, t, 700, 1.3, 0.8); pueblo(g, t); for (const [x, f] of [[120, 0], [260, 2], [380, 4]]) persona(g, x, 860, 150, t * 0.2, {pose: 'quieto', moderno: true, sombra: true, fase: f}); };
// 6 auroras hasta el Caribe: palmeras bajo el cielo rojo y verde
C[6] = (g, t) => { cielo(g, t, CIELO_AURORA, 620, 60); aurora(g, t, 520, 420, 1, 1); g.degradado(620, 760, R('#06121e', '#0a1e30', '#0e2a40')); for (let x = 0; x < W; x += 3) if (Math.sin(x * 0.05 + t * 2) > 0.7) g.set(x, 640 + (x % 50), [120, 255, 170], 0.4); suelo(g, 760, R('#1a1610', '#2a2418', '#3a3222', '#4a4030')); palmera(g, 80, 790, 300, t, 0); palmera(g, 460, 800, 260, t, 2); };
// 7 alguien lee el periodico en la calle a medianoche
C[7] = (g, t) => { nocheAurora(g, t, 520, 1.3, 0.6); pueblo(g, t); g.rect(0, 0, W, H, [90, 255, 160], 0.05); const p = persona(g, 270, 900, 330, t * 0.15, {pose: 'quieto', moderno: true, tela: [70, 64, 90], pantalon: [40, 40, 52]}); g.rect(p.mx - 90, p.my - 120, 180, 130, PAPEL[3]); for (let k = 0; k < 8; k++) g.linea(p.mx - 76, p.my - 100 + k * 14, p.mx + 76, p.my - 100 + k * 14, [60, 56, 50], 2); g.rect(p.mx - 76, p.my - 112, 70, 8, [40, 36, 32]); };
// 8 oficina de telegrafo: la maquina se vuelve loca
C[8] = (g, t) => { oficina(g, t); telegrafo(g, t, 300, 600, 150, true); chispaElectrica(g, t, 150, 330, 280, 590, 1); for (let k = 0; k < 6; k++) { const y = 470 + k * 26; g.rect(60, y, 120, 4, [220, 210, 180], cl(t - k * 0.2)); } persona(g, 90, 860, 230, t * 0.3, {pose: 'quieto', moderno: true, tela: [180, 170, 150], pantalon: [50, 46, 40]}); };
// 9 lineas de telegrafo chispeando bajo la aurora
C[9] = (g, t) => { nocheAurora(g, t, 560, 1.2, 0.7); monte(g, 640, 120, SIERRA, 2, 0); suelo(g, 700, R('#080a0e', '#12161c', '#1c222a')); postes(g, t, true); };
// 10 el operador recibe una descarga
C[10] = (g, t) => { oficina(g, t); telegrafo(g, t, 330, 640, 140, true); const salto = Math.max(0, Math.sin(t * 9)) * 18; persona(g, 170, 880 - salto, 260, t, {pose: 'golpea', moderno: true, tela: [180, 170, 150], pantalon: [50, 46, 40]}); chispaElectrica(g, t, 250, 640, 200, 560, 5); chispas(g, t, 250, 630, 18, 120, 1.4); };
// 11 desconectan las baterias y la linea sigue funcionando con la tormenta
C[11] = (g, t) => { oficina(g, t); g.rect(330, 110, 170, 230, [10, 14, 26]); for (let y = 110; y < 340; y++) for (let x = 330; x < 500; x += 2) { const q = Math.sin(x * 0.06 + t * 2) * 30; if (y > 200 + q && y < 280 + q) g.set(x, y, y < 240 + q ? [255, 80, 110] : [80, 255, 150], 0.5); } g.rect(326, 106, 178, 6, MADERA[2]); g.rect(410, 106, 6, 238, MADERA[2]); bateria(g, 60, 540, false); bateria(g, 130, 540, false); telegrafo(g, t, 360, 600, 120, true); g.linea(470, 340, 450, 590, [60, 50, 40], 3); chispaElectrica(g, t, 470, 340, 440, 560, 2); };
// 12 en 2012 una tormenta igual cruzo la orbita de la Tierra y fallo por pocos dias
C[12] = (g, t) => { espacio(g, t); sol(g, t, -60, 360, 230, true, 0); for (let a = -0.5; a <= 1.1; a += 0.004) { const x = -60 + Math.cos(a) * 520, y = 360 + Math.sin(a) * 520; g.set(x, y, [90, 120, 200], 0.6); } cme(g, t, 200, 470, 260, cl(t / 3), 110); tierra(g, t, -60 + Math.cos(0.75) * 520, 360 + Math.sin(0.75) * 520, 36); };
// 13 la proxima vez: satelites y redes electricas
C[13] = (g, t) => { espacio(g, t); g.degradado(560, H, R('#02030a', '#060a18', '#0a1022')); satelite(g, t, 330 + Math.sin(t * 0.5) * 20, 230, 80); chispaElectrica(g, t, 280, 230, 380, 210, 7); const apagon = cl((t - 0.8) / 1.2); for (let i = 0; i < 9; i++) { const x = 20 + i * 62, h = 90 + (i % 3) * 40; g.rect(x, 860 - h, 50, h, [20, 22, 30]); for (let wy = 870 - h; wy < 850; wy += 16) for (let wx = x + 6; wx < x + 44; wx += 12) if (hs(wx, wy) > 0.4 + apagon * 0.6) g.rect(wx, wy, 6, 8, [255, 214, 120]); } for (const x of [60, 270, 480]) torre(g, x, 760, 150, apagon < 0.5); };

export const TEMAS12 = {
  carrington: {planos: C, textos: {
    0: [{s: '1859', y: 150, size: 54, desde: 0.3, color: '#ffd84a'}],
    3: [{s: 'SEPT 1 1859', y: 150, size: 40, desde: 0.2, color: '#ffffff'}],
    4: [{s: '< 1 DAY', y: 210, size: 44, desde: 0.6, color: '#ffd84a'}],
    6: [{s: 'CARIBBEAN', y: 150, size: 40, desde: 0.3, color: '#7dffb0'}],
    10: [{s: 'SPARKS', y: 170, size: 48, desde: 0.2, color: '#ff5a4a'}],
    11: [{s: 'NO BATTERIES', y: 430, size: 30, desde: 0.5, color: '#ffd84a'}],
    12: [{s: '2012', y: 150, size: 54, desde: 0.2, color: '#ffd84a'}],
    13: [{s: 'NEXT TIME?', y: 120, size: 40, desde: 0.5, color: '#ff5a4a'}],
  }},
};
