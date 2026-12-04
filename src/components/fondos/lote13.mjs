// Lote 13 (serie Case File): el secuestro aereo de 1971 que nunca se resolvio. Pixel art animado, sin fotos ni caras reales.
import {W, H, hs, cl, mix, R, ruido, cielo, nubes, monte, suelo, agua, niebla, persona, NOCHE, SIERRA} from './olmecas.mjs';
import {estrellas, humo, chispas, gente, METAL, CONCRETO} from './lote3.mjs';
import {MADERA, poli} from './lote11a.mjs';

const LLUVIA_CIELO = R('#05070c', '#0b1018', '#121a26', '#1a2534', '#243042');
const PINOS = R('#02080a', '#06140f', '#0c2018', '#143022', '#1e402c');
const PAPEL = R('#5a4a30', '#9a8660', '#d2c294', '#f4ecd0');
const BILLETE = R('#1c3020', '#2e4a30', '#4a6a44', '#7a9a68', '#b4c8a0');
const FUSELAJE = R('#2a2e36', '#5a606c', '#9aa2ae', '#d2d8e0', '#f4f6f8');

const lluvia = (g, t, n = 260, fuerza = 1) => { for (let i = 0; i < n; i++) { const x = (hs(i, 1) * W + t * 60) % W, y = (hs(i, 2) * H + t * 900 * (0.7 + hs(i, 3) * 0.5)) % H; g.linea(x, y, x - 4, y + 18, [150, 170, 200], 1, 0.35 * fuerza); } };
const relampago = (g, t) => { if (Math.sin(t * 3.1) > 0.97 || Math.sin(t * 5.3 + 1) > 0.985) g.rect(0, 0, W, H, [200, 210, 255], 0.25); };
// avion comercial de tres motores traseros, visto de lado, mirando a la derecha
const jet = (g, t, cx, cy, s, {escalera = 0, luces = true} = {}) => {
  const u = (k) => cx + k * s, v = (k) => cy + k * s;
  poli(g, [[u(-0.72), v(-0.12)], [u(-0.9), v(-0.62)], [u(-0.78), v(-0.62)], [u(-0.5), v(-0.12)]], FUSELAJE[2]); // deriva
  poli(g, [[u(-0.98), v(-0.6)], [u(-0.62), v(-0.6)], [u(-0.66), v(-0.56)], [u(-0.98), v(-0.56)]], FUSELAJE[1]); // estabilizador en T
  for (let x = Math.floor(u(-1)); x <= u(1); x++) {
    const k = (x - cx) / s, r = k > 0.82 ? 0.12 * Math.sqrt(Math.max(0, 1 - ((k - 0.82) / 0.18) ** 2)) : k < -0.85 ? 0.12 * (1 - (-0.85 - k) / 0.15 * 0.7) : 0.12;
    const arriba = cy - r * s, abajo = cy + r * s + (k < -0.6 ? (-0.6 - k) * 0.25 * s : 0) * 0;
    for (let y = Math.floor(arriba); y <= abajo; y++) { const q = (y - arriba) / Math.max(1, abajo - arriba); g.set(x, y, q < 0.06 || q > 0.94 ? FUSELAJE[0] : g.tono(FUSELAJE, 0.92 - q * 0.7, x, y)); }
  }
  g.rect(u(-0.8), v(0.0), 1.55 * s, Math.max(2, s * 0.025), [170, 40, 40]); // franja
  for (let k = -0.7; k < 0.72; k += 0.06) g.rect(u(k), v(-0.055), Math.max(2, s * 0.018), Math.max(2, s * 0.03), luces ? [255, 220, 140] : [40, 50, 66]);
  g.rect(u(0.86), v(-0.07), s * 0.06, s * 0.035, [30, 50, 70]); // cabina
  for (const dy of [-0.2, -0.08]) { g.disco(u(-0.62), v(dy), s * 0.13, s * 0.05, FUSELAJE[1]); g.disco(u(-0.74), v(dy), s * 0.03, s * 0.04, [20, 20, 24]); } // motores traseros
  poli(g, [[u(0.18), v(0.06)], [u(-0.12), v(0.32)], [u(-0.2), v(0.32)], [u(0.02), v(0.06)]], FUSELAJE[3]); // ala
  if (escalera > 0) { const ang = escalera * 0.9; g.linea(u(-0.84), v(0.1), u(-0.84) - Math.cos(ang) * s * 0.3, v(0.1) + Math.sin(ang) * s * 0.3, [80, 84, 92], Math.max(3, s * 0.03)); for (let k = 1; k < 6; k++) { const q = k / 6; g.linea(u(-0.84) - Math.cos(ang) * s * 0.3 * q - 5, v(0.1) + Math.sin(ang) * s * 0.3 * q, u(-0.84) - Math.cos(ang) * s * 0.3 * q + 5, v(0.1) + Math.sin(ang) * s * 0.3 * q, [140, 146, 156], 2); } }
  if (luces && Math.sin(t * 6) > 0.6) { g.luz(u(-0.86), v(-0.62), 18, [255, 60, 60], 0.8); g.luz(u(0.1), v(0.32), 14, [80, 255, 120], 0.7); }
};
const pista = (g, t) => { g.degradado(0, 640, LLUVIA_CIELO); for (let i = 0; i < 30; i++) g.luz(hs(i, 4) * W, 600 + hs(i, 5) * 30, 10, [255, 200, 120], 0.5); g.degradado(640, H, R('#08090c', '#121418', '#1c1f24', '#121418')); for (let x = 0; x < W; x += 60) g.rect(x + ((t * 120) % 60), 790, 30, 6, [220, 220, 210], 0.6); for (let i = 0; i < 12; i++) g.luz(i * 48, 700, 8, i % 2 ? [80, 140, 255] : [255, 220, 120], 0.8); };
const cabina = (g, t) => { g.degradado(0, H, R('#141820', '#22283a', '#30384c', '#22283a')); for (let f = 0; f < 4; f++) { const y = 380 + f * 140, sz = 0.6 + f * 0.14; for (const x of [80, 420]) { g.rect(x - 60 * sz, y, 120 * sz, 130 * sz, [70, 40, 50]); g.rect(x - 60 * sz, y - 40 * sz, 120 * sz, 50 * sz, [90, 54, 66]); } } g.rect(0, 0, W, 150, [40, 46, 60]); for (let x = 30; x < W; x += 90) g.rect(x, 170, 40, 60, [10, 14, 24]); };
const sospechoso = (g, t, x, y, s, o = {}) => { const p = persona(g, x, y, s, t, {pose: 'quieto', moderno: true, tela: [34, 36, 44], pantalon: [28, 30, 36], ...o}); g.rect(x - s * 0.1, y - s * 0.86, s * 0.2, s * 0.045, [8, 8, 10]); g.linea(x, y - s * 0.66, x, y - s * 0.52, [20, 20, 24], s * 0.03); return p; };
const maletin = (g, x, y, w, abierto, t) => { g.rect(x, y, w, w * 0.62, [56, 36, 24]); g.rect(x + w * 0.4, y - w * 0.08, w * 0.2, w * 0.08, [30, 20, 14]); if (abierto) { g.rect(x + 6, y + 6, w - 12, w * 0.62 - 12, [20, 14, 10]); for (let k = 0; k < 4; k++) g.rect(x + 14 + k * (w - 28) / 4, y + 14, (w - 40) / 4, w * 0.4, [190, 40, 34]); for (let k = 0; k < 5; k++) g.linea(x + 20 + k * 18, y + 20, x + w - 30 - k * 10, y + w * 0.5, k % 2 ? [255, 210, 60] : [60, 160, 255], 2); if (Math.sin(t * 7) > 0) g.luz(x + w - 24, y + 22, 16, [255, 40, 40], 0.9); } };
const bolsa = (g, x, y, s) => { g.bola(x, y, s, s * 0.85, R('#3a3020', '#6a5a3a', '#9a8660', '#c8b48a')); g.linea(x - s * 0.3, y - s * 0.8, x + s * 0.3, y - s * 0.8, [60, 50, 34], 6); g.rect(x - s * 0.35, y - s * 0.1, s * 0.7, s * 0.3, [40, 90, 50]); };
const paracaidas = (g, x, y, s) => { g.rect(x - s * 0.5, y - s, s, s, [70, 80, 56]); g.rect(x - s * 0.5, y - s * 0.6, s, s * 0.12, [40, 46, 30]); g.linea(x - s * 0.3, y - s, x - s * 0.3, y, [30, 34, 22], 3); g.linea(x + s * 0.3, y - s, x + s * 0.3, y, [30, 34, 22], 3); };
const bosque = (g, base, alto, t, n, semilla) => { for (let i = 0; i < n; i++) { const x = (i / n) * (W + 60) - 30 + hs(i, semilla) * 20, h = alto * (0.6 + hs(i, semilla + 1) * 0.5), y = base + hs(i, semilla + 2) * 30; for (let k = 0; k < 4; k++) { const w = h * (0.34 - k * 0.07), top = y - h * (0.3 + k * 0.24); poli(g, [[x - w, top + h * 0.3], [x + Math.sin(t + i) * 2, top - h * 0.1], [x + w, top + h * 0.3]], PINOS[Math.min(4, 1 + k)]); } g.rect(x - 2, y - 6, 4, 10, [30, 20, 14]); } };
const billete = (g, x, y, w, ang = 0) => { const c = Math.cos(ang), s = Math.sin(ang), h = w * 0.43; poli(g, [[x, y], [x + c * w, y + s * w], [x + c * w - s * h, y + s * w + c * h], [x - s * h, y + c * h]], (px, py) => g.tono(BILLETE, 0.55 + (ruido(px / 6, py / 6) - 0.5) * 0.6, px, py)); g.disco(x + c * w * 0.5 - s * h * 0.5, y + s * w * 0.5 + c * h * 0.5, w * 0.12, h * 0.25, BILLETE[1]); };
const ficha = (g, t, sello) => { g.degradado(0, H, R('#0c0a08', '#1c1610', '#2a2018')); g.rect(50, 180, 440, 600, PAPEL[2]); g.rect(50, 150, 180, 40, PAPEL[1]); for (let k = 0; k < 9; k++) g.linea(300, 470 + k * 26, 460, 470 + k * 26, [90, 80, 60], 2); g.rect(80, 240, 190, 250, [190, 184, 170]); for (let k = 0; k < 6; k++) g.linea(80, 260 + k * 40, 270, 260 + k * 40, [120, 116, 108], 1); persona(g, 175, 500, 260, 0, {pose: 'quieto', sombra: true}); g.rect(132, 300, 86, 14, [6, 6, 8]); if (sello > 0) { const a = cl(sello); for (let y = 590; y < 690; y++) for (let x = 110; x < 440; x++) { const borde = y < 598 || y > 682 || x < 118 || x > 432; if (borde && hs(x, y) > 0.15) g.set(x, y, [200, 30, 30], a); } } };

const D = [];
// 0 gancho: avion en la pista de noche, bajo la lluvia
D[0] = (g, t) => { pista(g, t); jet(g, t, 270, 560, 240, {}); lluvia(g, t); relampago(g, t); };
// 1 el pasajero misterioso: traje oscuro, lentes oscuros, maletin
D[1] = (g, t) => { cabina(g, t); sospechoso(g, t, 270, 880, 380); maletin(g, 330, 760, 120, false, t); };
// 2 la nota para la azafata
D[2] = (g, t) => { g.degradado(0, H, R('#1a1e28', '#2a3040', '#1a1e28')); const y = 520 + Math.sin(t * 1.4) * 10; g.rect(120, y - 20, 300, 200, PAPEL[3]); for (let k = 0; k < 2; k++) g.linea(140, y + 120 + k * 26, 400, y + 120 + k * 26, [110, 100, 80], 2); g.disco(110, y + 120, 50, 36, [196, 150, 112]); g.disco(450, y + 40, 46, 34, [150, 112, 84]); };
// 3 el maletin abierto: cables y luz roja
D[3] = (g, t) => { g.degradado(0, H, R('#0a0a0e', '#16161e', '#0a0a0e')); g.luz(270, 520, 260, [255, 60, 40], 0.25 + Math.max(0, Math.sin(t * 7)) * 0.15); maletin(g, 90, 400, 360, true, t); };
// 4 el rescate: dinero y cuatro paracaidas en la pista
D[4] = (g, t) => { pista(g, t); bolsa(g, 150, 760, 80); for (let k = 0; k < 4; k++) paracaidas(g, 270 + k * 62, 820, 54); lluvia(g, t, 200); };
// 5 los pasajeros bajan del avion
D[5] = (g, t) => { pista(g, t); jet(g, t, 300, 520, 260, {}); g.linea(380, 560, 450, 720, [140, 146, 156], 8); for (let k = 0; k < 5; k++) { const v = (t * 0.25 + k * 0.2) % 1; persona(g, mix(390, 470, v) - k * 40 + v * 140, mix(600, 760, Math.min(1, v * 1.4)), 90, t + k, {sombra: true, fase: k}); } lluvia(g, t, 200); };
// 6 despega otra vez, de noche y bajo la lluvia
D[6] = (g, t) => { g.degradado(0, H, LLUVIA_CIELO); nubes(g, t, 200, [60, 70, 90], 6); const v = cl(t / 3); jet(g, t, mix(120, 420, v), mix(700, 380, v), 220, {}); lluvia(g, t); relampago(g, t); };
// 7 en pleno vuelo se abre la escalera trasera
D[7] = (g, t) => { g.degradado(0, H, R('#020308', '#060a14', '#0c1220', '#121a2a')); nubes(g, t * 4, 600, [50, 56, 70], 7); jet(g, t, 250, 420, 250, {escalera: cl(t / 1.5)}); lluvia(g, t, 300, 1.2); };
// 8 el salto: una silueta con paracaidas cae en la tormenta
D[8] = (g, t) => { g.degradado(0, H, LLUVIA_CIELO); nubes(g, t * 3, 300, [70, 76, 96], 8); const y = 200 + t * 120; g.disco(270, y - 150, 190, 90, [70, 80, 56]); g.disco(270, y - 124, 190, 60, LLUVIA_CIELO[1]); for (const dx of [-170, -60, 60, 170]) g.linea(270 + dx, y - 120, 270, y, [40, 40, 40], 1); persona(g, 270, y + 80, 100, t, {sombra: true}); maletin(g, 286, y + 10, 34, false, t); lluvia(g, t, 320, 1.3); relampago(g, t); };
// 9 la busqueda: linternas en un bosque oscuro
D[9] = (g, t) => { cielo(g, t, NOCHE, 520, 40); bosque(g, 560, 260, t, 9, 3); g.degradado(560, H, R('#04080a', '#081210', '#0c1a14')); bosque(g, 860, 360, t, 6, 9); for (const [x, f] of [[140, 0], [300, 2], [430, 4]]) { const p = persona(g, x, 900, 170, t * 0.4, {moderno: true, tela: [90, 90, 60], fase: f}); const a = Math.sin(t * 0.8 + f) * 0.5 - 1.2; for (let k = 0; k < 40; k++) g.linea(p.mx, p.my, p.mx + Math.cos(a + (k - 20) * 0.012) * 300, p.my + Math.sin(a + (k - 20) * 0.012) * 300, [255, 240, 180], 1, 0.05); } niebla(g, t, 700, 120, [120, 140, 160], 0.3); };
// 10 anos despues: un nino encuentra billetes podridos junto al rio
D[10] = (g, t) => { cielo(g, t, R('#3a5a80', '#6a8aa8', '#a8c0cc', '#d8e0d4'), 420, 0); bosque(g, 430, 160, t, 10, 5); agua(g, t, 430, 620, R('#0e2a3a', '#1c4a5a', '#3a7080', '#6a9aa4')); suelo(g, 620, R('#4a3a28', '#6a5638', '#8a7450', '#b09a70')); const v = cl(t / 2); for (let k = 0; k < 6; k++) billete(g, 220 + k * 30 + hs(k, 2) * 20, 760 - v * 40 + hs(k, 3) * 30, 70, (hs(k, 4) - 0.5) * 0.8); persona(g, 130, 860, 200, t * 0.5, {pose: 'golpea', moderno: true, tela: [200, 80, 60], pantalon: [60, 80, 120]}); };
// 11 la ficha del caso: sin resolver
D[11] = (g, t) => { ficha(g, t, cl((t - 0.5) / 0.4)); };

export const TEMAS13 = {
  caso1971: {planos: D, textos: {
    0: [{s: 'CASE FILE', y: 150, size: 46, desde: 0, color: '#ffffff'}, {s: '1971', y: 220, size: 54, desde: 0.3, color: '#ffd84a'}],
    2: [{s: 'I HAVE A BOMB', y: 560, size: 26, desde: 0.3, color: '#2a1a10'}],
    4: [{s: '$200,000', y: 220, size: 50, desde: 0.3, color: '#7dffb0'}],
    8: [{s: '10,000 FT', y: 140, size: 40, desde: 0.6, color: '#ffffff'}],
    10: [{s: '1980', y: 150, size: 54, desde: 0.2, color: '#ffd84a'}],
    11: [{s: 'UNSOLVED', y: 640, size: 42, desde: 0.7, color: '#d82020'}],
  }},
};
