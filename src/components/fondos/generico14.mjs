// Fondos y objetos GENERICOS (sin epoca ni pais) para el pintor automatico: museo, laboratorio, excavacion, biblioteca, tribunal,
// oficina, ciudad de dia y puerto. Se usan cuando el guion no es de Paris 1925. Mismo lienzo 540x960 que lote14.
import {W, H, hs, cl, R, ruido} from './olmecas.mjs';
import {poli} from './lote11a.mjs';

const MADERA = R('#1a0e06', '#3a2010', '#5a3418', '#7a4a24', '#a06a38');
const ORO = R('#3a2408', '#7a5214', '#c08a24', '#f0c048', '#fff0a0');
const lamp = (g, x, y, r, c = [255, 214, 140], a = 0.3) => g.luz(x, y, r, c, a);

export const museo = (g, t) => {
  g.degradado(0, H, R('#1a1410', '#2e241a', '#4a3a28', '#2e241a'));
  for (let y = 0; y < 560; y++) for (let x = 0; x < W; x++) if (ruido(x / 24, y / 10) > 0.8) g.set(x, y, [120, 96, 66], 0.18);
  for (let k = 0; k < 4; k++) { const x = 20 + k * 140; g.rect(x, 0, 36, 600, [92, 78, 60]); g.rect(x + 4, 0, 8, 600, [128, 112, 88]); g.rect(x + 28, 0, 8, 600, [58, 48, 36]); g.rect(x - 6, 560, 48, 14, [150, 132, 104]); g.rect(x - 6, 0, 48, 14, [150, 132, 104]); }
  g.rect(0, 600, W, H - 600, [60, 44, 30]); g.rect(0, 600, W, 8, ORO[2]);
  for (let k = 0; k < 9; k++) g.linea(k * 70 - 140, H, 270 + (k - 4) * 12, 608, [84, 62, 42], 2, 0.6);
  for (let i = 0; i < 3; i++) { const x = 70 + i * 160, yy = 380; g.rect(x, yy, 110, 190, [16, 24, 34]); g.rect(x + 6, yy + 6, 98, 178, [70, 110, 130], 0.35); g.rect(x + 6, yy + 6, 98, 8, [200, 240, 255], 0.5); g.rect(x + 30, yy + 120, 50, 40, [196, 176, 140]); g.disco(x + 55, yy + 100, 18, 22, [226, 214, 186]); }
  for (let i = 0; i < 3; i++) lamp(g, 125 + i * 160, 60, 150 + Math.sin(t * 2 + i) * 10, [255, 224, 160], 0.22);
};
export const laboratorio = (g, t) => {
  g.degradado(0, H, R('#1c2c34', '#2c4450', '#40606c', '#2c4450'));
  g.rect(0, 560, W, H - 560, [176, 190, 196]); g.rect(0, 560, W, 8, [236, 244, 248]);
  for (let k = 0; k < 8; k++) g.linea(k * 80 - 100, H, 270 + (k - 4) * 14, 568, [140, 156, 164], 2, 0.5);
  g.rect(0, 440, W, 130, [92, 102, 110]); g.rect(0, 432, W, 12, [208, 218, 224]);
  for (let i = 0; i < 6; i++) { const x = 30 + i * 85, c = [[90, 220, 150], [240, 120, 120], [120, 170, 250], [250, 220, 100]][i % 4]; g.rect(x, 380, 34, 52, [230, 240, 246], 0.5); g.rect(x + 2, 400 + (i % 3) * 6, 30, 30 - (i % 3) * 6, c, 0.85); g.rect(x + 10, 360, 14, 22, [230, 240, 246], 0.6); }
  g.rect(60, 90, 190, 200, [12, 20, 28]); g.rect(66, 96, 178, 188, [30, 70, 90]);
  for (let k = 0; k < 14; k++) g.rect(76 + k * 12, 270 - (hs(k, 3) * 120 + Math.sin(t * 2 + k) * 6), 8, 120, [90, 230, 180], 0.7);
  g.rect(310, 100, 180, 14, [208, 218, 224]); g.rect(310, 190, 180, 14, [208, 218, 224]);
  for (let i = 0; i < 5; i++) { g.rect(318 + i * 34, 140, 22, 50, [200, 214, 222], 0.6); g.rect(322 + i * 34, 158, 14, 32, [140 + i * 20, 200, 160], 0.8); }
  lamp(g, 270, 40, 260, [220, 244, 255], 0.22);
};
export const excavacion = (g, t) => {
  g.degradado(0, 520, R('#4a78b0', '#78a8d4', '#b8d4e8', '#f0e4c0'));
  for (let k = 0; k < 4; k++) { const x = ((k * 190 + t * 6) % (W + 200)) - 100; g.disco(x, 110 + (k % 2) * 60, 70, 20, [255, 255, 255], 0.55); }
  poli(g, [[0, 470], [140, 400], [300, 450], [430, 390], [W, 450], [W, 560], [0, 560]], [96, 120, 72]);
  g.rect(0, 540, W, 90, [120, 92, 60]);
  g.rect(40, 620, W - 80, H - 620, [66, 44, 26]);
  for (let i = 0; i < 7; i++) { const y = 640 + i * 44; g.rect(40, y, W - 80, 16 + (i % 3) * 4, i % 2 ? [92, 64, 38] : [118, 84, 50]); for (let j = 0; j < 12; j++) g.rect(60 + hs(i, j) * (W - 140), y + 4, 10, 8, [160, 140, 110], 0.6); }
  poli(g, [[0, 600], [60, 620], [60, H], [0, H]], [40, 28, 16]); poli(g, [[W, 600], [W - 60, 620], [W - 60, H], [W, H]], [40, 28, 16]);
  g.rect(380, 500, 90, 60, [150, 108, 62]); g.rect(380, 500, 90, 6, [190, 146, 88]); g.linea(380, 530, 470, 530, [100, 70, 40], 3);
  poli(g, [[70, 540], [130, 470], [190, 540]], [220, 208, 176]); g.rect(120, 510, 20, 30, [60, 48, 36]);
  lamp(g, 420, 90, 220, [255, 240, 190], 0.25);
};
export const biblioteca = (g, t) => {
  g.degradado(0, H, R('#1a0e08', '#2e1a0e', '#40281a', '#2e1a0e'));
  for (let f = 0; f < 5; f++) { const y = 40 + f * 110; g.rect(0, y + 96, W, 12, MADERA[3]); let x = 6; for (let i = 0; x < W - 14; i++) { const w = 12 + Math.floor(hs(f, i) * 16), h = 66 + Math.floor(hs(i, f + 9) * 26), c = [[150, 40, 40], [40, 80, 130], [40, 110, 70], [170, 130, 40], [100, 60, 120], [90, 60, 40]][Math.floor(hs(f * 7, i) * 6)]; g.rect(x, y + 96 - h, w, h, c); g.rect(x + 2, y + 96 - h + 8, w - 4, 4, [240, 220, 160], 0.6); x += w + 2; } }
  g.rect(0, 600, W, H - 600, [52, 30, 16]); g.rect(0, 600, W, 8, MADERA[4]);
  lamp(g, 100, 330, 200 + Math.sin(t * 3) * 8, [255, 190, 100], 0.3); lamp(g, 440, 330, 200, [255, 190, 100], 0.25);
};
export const tribunal = (g, t) => {
  g.degradado(0, H, R('#20140c', '#3a2414', '#5a3a22', '#3a2414'));
  for (let k = 0; k < 9; k++) g.rect(k * 62, 60, 52, 520, k % 2 ? [90, 58, 32] : [104, 68, 38]);
  g.rect(0, 560, W, 14, ORO[2]); g.rect(60, 480, W - 120, 120, MADERA[2]); g.rect(60, 474, W - 120, 10, MADERA[4]);
  g.linea(270, 250, 270, 330, ORO[3], 4); g.linea(190, 250, 350, 250, ORO[3], 4); g.disco(200, 300, 30, 10, ORO[3]); g.disco(340, 300, 30, 10, ORO[3]);
  g.rect(0, 620, W, H - 620, [44, 28, 16]);
  lamp(g, 270, 100, 280, [255, 224, 160], 0.2);
};
export const oficinaModerna = (g, t) => {
  g.degradado(0, H, R('#1c2430', '#2c3846', '#44546a', '#2c3846'));
  g.rect(40, 80, W - 80, 380, [8, 14, 24]);
  for (let i = 0; i < 12; i++) { const x = 50 + i * 40, h = 120 + hs(i, 2) * 200; g.rect(x, 460 - h, 34, h, [30 + (i % 3) * 8, 44, 70]); for (let w = 0; w < 14; w++) if (hs(i, w) > 0.5) g.rect(x + 4 + (w % 3) * 10, 466 - h + Math.floor(w / 3) * 22, 6, 8, [255, 214, 120], 0.8); }
  g.rect(40, 80, W - 80, 6, [180, 190, 200]); g.rect(268, 80, 4, 380, [180, 190, 200]);
  g.rect(0, 560, W, H - 560, [70, 74, 82]); g.rect(0, 560, W, 8, [150, 156, 166]);
  g.rect(40, 520, 460, 18, [200, 190, 176]); g.rect(60, 538, 12, 40, [90, 90, 100]); g.rect(468, 538, 12, 40, [90, 90, 100]);
  g.rect(110, 440, 120, 80, [10, 14, 20]); g.rect(116, 446, 108, 68, [60, 120, 170], 0.8);
  lamp(g, 420, 120, 200, [190, 220, 255], 0.18);
};
export const ciudadDia = (g, t) => {
  g.degradado(0, 560, R('#5a8cc8', '#88b4dc', '#c4dcec', '#f4ecd0'));
  for (let k = 0; k < 3; k++) g.disco(((k * 210 + t * 8) % (W + 160)) - 60, 90 + k * 50, 66, 18, [255, 255, 255], 0.6);
  for (let i = 0; i < 9; i++) { const x = i * 62 - 10, h = 200 + hs(i, 5) * 260, c = [[120, 128, 140], [150, 140, 128], [104, 116, 132]][i % 3]; g.rect(x, 600 - h, 58, h, c); for (let r = 0; r < Math.floor(h / 36); r++) for (let w = 0; w < 3; w++) g.rect(x + 8 + w * 16, 610 - h + r * 36, 9, 14, [60, 84, 112], 0.9); }
  g.rect(0, 600, W, H - 600, [74, 76, 84]); g.rect(0, 600, W, 10, [170, 168, 160]);
  for (let k = 0; k < 6; k++) g.rect(20 + k * 100, 760, 50, 8, [230, 220, 150]);
  lamp(g, 440, 60, 240, [255, 244, 200], 0.22);
};
export const puerto = (g, t) => {
  g.degradado(0, 520, R('#2a4a78', '#5a84aa', '#a0c0d0', '#f0d8a8'));
  g.rect(0, 500, W, H - 500, [26, 62, 96]);
  for (let y = 520; y < H; y += 14) for (let x = 0; x < W; x += 18) if (hs(x, y) > 0.55) g.rect(x + Math.sin(t * 2 + y) * 4, y, 14, 3, [150, 200, 226], 0.4);
  poli(g, [[60, 500], [100, 440], [380, 440], [440, 500]], [60, 52, 48]); g.rect(160, 380, 110, 60, [180, 170, 160]); g.rect(200, 330, 14, 52, [120, 112, 104]); g.rect(300, 400, 6, 40, [96, 90, 84]);
  g.rect(0, 640, W, 60, MADERA[2]); for (let k = 0; k < 14; k++) g.rect(k * 40, 640, 4, 60, MADERA[1]);
  lamp(g, 440, 80, 240, [255, 230, 170], 0.25);
};
// objetos
export const vitrina = (g, t, x, y, w, h) => { g.rect(x, y, w, h, [16, 24, 34]); g.rect(x + 6, y + 6, w - 12, h - 12, [90, 130, 150], 0.4); g.rect(x + 6, y + 6, w - 12, 10, [220, 245, 255], 0.5); g.disco(x + w / 2, y + h * 0.5, w * 0.2, h * 0.16, [226, 214, 186]); g.rect(x + w * 0.3, y + h * 0.66, w * 0.4, h * 0.12, [160, 140, 110]); };
export const mapa = (g, t, x, y, w, h) => { g.rect(x + 6, y + 8, w, h, [0, 0, 0], 0.4); g.rect(x, y, w, h, [214, 192, 140]); g.rect(x + 8, y + 8, w - 16, h - 16, [236, 220, 170]); g.linea(x + 30, y + h * 0.7, x + w * 0.45, y + h * 0.4, [150, 90, 60], 3); g.linea(x + w * 0.45, y + h * 0.4, x + w - 40, y + h * 0.6, [150, 90, 60], 3); const px = x + w - 40, py = y + h * 0.6, r = 8 + Math.sin(t * 5) * 2; g.linea(px - 12, py - 12, px + 12, py + 12, [200, 30, 30], 5); g.linea(px - 12, py + 12, px + 12, py - 12, [200, 30, 30], 5); g.disco(px, py, r + 6, r + 6, [200, 30, 30], 0.2); };
export const lupaGrande = (g, t, x, y, w, h) => { const cx = x + w * 0.5, cy = y + h * 0.4, r = Math.min(w, h) * 0.34; g.linea(cx + r * 0.7, cy + r * 0.7, cx + r * 1.5, cy + r * 1.5, MADERA[3], 14); g.disco(cx, cy, r + 8, r + 8, ORO[2]); g.disco(cx, cy, r, r, [200, 230, 245], 0.45); g.disco(cx - r * 0.3, cy - r * 0.3, r * 0.25, r * 0.15, [255, 255, 255], 0.7); };

export const PIEZAS_GENERICAS = {
  museo: {tipo: 'fondo', ayuda: 'sala de museo con columnas y vitrinas iluminadas (historia, objetos antiguos, arte, descubrimientos)', f: (g, t) => museo(g, t)},
  laboratorio: {tipo: 'fondo', ayuda: 'laboratorio con frascos, pantalla y mesa (ciencia, analisis, pruebas, medicina)', f: (g, t) => laboratorio(g, t)},
  excavacion: {tipo: 'fondo', ayuda: 'sitio de excavacion al aire libre con capas de tierra y una tienda (arqueologia, hallazgos, campo, antiguedad)', f: (g, t) => excavacion(g, t)},
  biblioteca: {tipo: 'fondo', ayuda: 'biblioteca con estantes llenos de libros (estudio, investigacion, archivo, registros)', f: (g, t) => biblioteca(g, t)},
  tribunal: {tipo: 'fondo', ayuda: 'sala de tribunal con madera y balanza (juicio, ley, condena, acusacion)', f: (g, t) => tribunal(g, t)},
  oficinaModerna: {tipo: 'fondo', ayuda: 'oficina moderna con ventana a la ciudad de noche (empresa, negocios, inversores, fraude financiero)', f: (g, t) => oficinaModerna(g, t)},
  ciudadDia: {tipo: 'fondo', ayuda: 'calle de ciudad de dia con edificios (noticia, calle, publico, multitud, epoca moderna)', f: (g, t) => ciudadDia(g, t)},
  puerto: {tipo: 'fondo', ayuda: 'puerto con mar, muelle y barcos (viaje, contrabando, navegacion, isla, escape por mar)', f: (g, t) => puerto(g, t)},
  vitrina: {tipo: 'prop', ayuda: 'vitrina de museo con un objeto dentro (x,y,w,h)', f: (g, t, p) => vitrina(g, t, p.x ?? 140, p.y ?? 300, p.w ?? 260, p.h ?? 330)},
  mapa: {tipo: 'prop', ayuda: 'mapa antiguo con una X roja (ubicacion, ruta, tesoro) (x,y,w,h)', f: (g, t, p) => mapa(g, t, p.x ?? 110, p.y ?? 230, p.w ?? 320, p.h ?? 300)},
  lupaGrande: {tipo: 'prop', ayuda: 'lupa grande dorada (investigacion, pista, evidencia) (x,y,w,h)', f: (g, t, p) => lupaGrande(g, t, p.x ?? 150, p.y ?? 260, p.w ?? 240, p.h ?? 300)},
};
// fondos validos por contexto (el escenografo y el validador usan esto para no mezclar epocas)
export const FONDOS_GENERICOS = ['museo', 'laboratorio', 'excavacion', 'biblioteca', 'tribunal', 'oficinaModerna', 'ciudadDia', 'puerto', 'residencial', 'celda', 'escenario', 'ciudadNoche', 'corcho', 'paredFicha'];
export const FONDOS_PARIS = ['parisNoche', 'hotelLujo', 'estacionTren', 'cafeParis', 'oficinaMinisterio'];
export const PROPS_PARIS = ['torreEiffel', 'trenNoche', 'sobreCarta', 'mesaReunion', 'maletin', 'periodico', 'reloj'];
