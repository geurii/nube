// Dibuja el maizal de 1943 en pixel art (sin inteligencia artificial). Es una ILUSTRACION, no una foto.
import fs from 'node:fs';
import zlib from 'node:zlib';

const W = 270, H = 480, HOR = 205; // se amplia x2 en el video; HOR = linea del horizonte
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const hs = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

const lienzo = () => {
  const d = Buffer.alloc(W * H * 3);
  const px = (x, y, c, a = 1) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * (1 - a) + c[k] * a);
  };
  // degradado con tramado entre los tonos de una rampa
  const tono = (rampa, v, x, y) => {
    const p = Math.max(0, Math.min(0.999, v)) * (rampa.length - 1);
    const i = Math.floor(p);
    return rampa[(p - i) > (BAYER[y & 3][x & 3] + 0.5) / 16 ? i + 1 : i];
  };
  const disco = (cx, cy, r, c, a = 1) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(cx + x, cy + y, c, a);
  };
  const raya = (x0, y0, x1, y1, c, g = 1) => {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      for (let a = 0; a < g; a++) px(x + a - g / 2, y, c);
    }
  };
  return {d, px, tono, disco, raya};
};

const PALETAS = {
  tarde: {cielo: ['#1b1d3a', '#3d2f55', '#7a4560', '#c06a4a', '#eda35a', '#ffd98a'], monte: ['#2a2440', '#3c2f4c'], tierra: ['#1c100c', '#3a2116', '#5c3520', '#7d4b2a'], hoja: ['#12240f', '#24431a', '#3f6a24', '#77953a', '#c3b862']},
  humo: {cielo: ['#0e0c14', '#221a24', '#43282a', '#7a3c28', '#a85a2c', '#c9803a'], monte: ['#17121c', '#241a22'], tierra: ['#120a08', '#281610', '#412418', '#5c3320'], hoja: ['#0c1609', '#182a11', '#2b4519', '#4f6228', '#8a7c40']},
  ceniza: {cielo: ['#15171c', '#2a2d34', '#454950', '#666a70', '#8b8c8e', '#a9a49c'], monte: ['#25272d', '#34363c'], tierra: ['#1b1b1d', '#34332f', '#52504a', '#716e66'], hoja: ['#1a1d17', '#31362a', '#4b5040', '#6f705c', '#99957e']},
};

/**
 * etapa: {paleta, grieta 0..1, humo 0..1, monte 0..1, rocas, ceniza, zoom, dx}
 */
export const dibujarMaizal = ({paleta = 'tarde', grieta = 0, humo = 0, monte = 0, rocas = 0, ceniza = 0, semilla = 1} = {}) => {
  const L = lienzo();
  const P = Object.fromEntries(Object.entries(PALETAS[paleta]).map(([k, v]) => [k, v.map(hex)]));
  const fuego = ['#3a0703', '#8c1504', '#d93a08', '#ff7a12', '#ffd24a', '#fff3c0'].map(hex);
  const grisHumo = ['#17141a', '#2b262c', '#443c3e', '#63575a', '#877a78'].map(hex);
  // cielo con foco de luz bajo
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
    const foco = Math.max(0, 1 - Math.hypot((x - 200) / 150, (y - HOR + 22) / 95));
    L.px(x, y, L.tono(P.cielo, (y / HOR) * 0.72 + foco * 0.42, x, y));
  }
  if (paleta === 'tarde') { L.disco(200, HOR - 24, 19, hex('#ffd98a'), 0.55); L.disco(200, HOR - 24, 14, hex('#fff1bd')); }
  for (let i = 0; i < 60; i++) if (paleta !== 'ceniza') L.px(hs(i, 3) * W, hs(i, 4) * 80, hex('#f2e9d8'), 0.35 + hs(i, 5) * 0.5);
  // dos cordilleras
  for (let c = 0; c < 2; c++) for (let x = 0; x < W; x++) {
    const alto = 14 + c * -4 + 15 * Math.abs(Math.sin(x * (0.017 + c * 0.012) + c * 2)) + 4 * Math.sin(x * 0.09 + c);
    for (let y = HOR - alto; y < HOR; y++) L.px(x, y, P.monte[c]);
    L.px(x, HOR - alto, P.cielo[4], 0.35);
  }
  // tierra con surcos en perspectiva
  const CX = 135;
  for (let y = HOR; y < H; y++) {
    const prof = (y - HOR) / (H - HOR);
    for (let x = 0; x < W; x++) {
      const surco = Math.sin(((x - CX) / (prof + 0.07)) * 0.105);
      L.px(x, y, L.tono(P.tierra, 0.42 + surco * 0.34 + (hs(x, y) - 0.5) * 0.22 - prof * 0.12, x, y));
    }
  }
  // monticulo que va naciendo
  const baseY = 300;
  if (monte > 0) {
    const mw = 38 + monte * 95, mh = 12 + monte * 108;
    for (let x = -mw; x <= mw; x++) {
      const k = 1 - Math.abs(x) / mw;
      const alto = mh * Math.pow(k, 1.15) * (1 + (hs(x, semilla) - 0.5) * 0.06);
      const boca = Math.abs(x) < mw * 0.13 ? (1 - Math.abs(x) / (mw * 0.13)) * mh * 0.09 : 0;
      for (let y = baseY - alto + boca; y <= baseY; y++) {
        const luz = x > 0 ? 0.55 - k * 0.15 : 0.22;
        L.px(CX + x, y, L.tono(['#0d0908', '#1e1310', '#35201a', '#523026'].map(hex), luz + (hs(x * 3, y) - 0.5) * 0.45, Math.round(CX + x), Math.round(y)));
      }
    }
    for (let r = 0; r < 14; r++) { // venas de lava ladera abajo
      let x = CX + (hs(r, 21) - 0.5) * mw * 0.18, y = baseY - mh * 0.88;
      const dir = (hs(r, 22) - 0.5) * 2.2;
      for (let s = 0; s < mh * (0.3 + hs(r, 23) * 0.5); s++) {
        x += dir * 0.55 + (hs(r, s) - 0.5) * 1.4; y += 1;
        L.px(x, y, fuego[s < 10 ? 4 : s < 28 ? 3 : 2], 0.95);
      }
    }
  }
  const boca = monte > 0 ? {x: CX, y: baseY - (12 + monte * 108) * 0.9} : {x: CX, y: 318};
  // grieta roja que parte el surco
  if (grieta > 0 && monte === 0) {
    const y0 = 318 - grieta * 62, y1 = 318 + grieta * 128;
    for (let y = -34; y <= 34; y++) for (let x = -96; x <= 96; x++) {
      const dist = Math.hypot(x / (46 + grieta * 50), y / (14 + grieta * 20));
      if (dist < 1) L.px(CX + x, 330 + y, fuego[2], (1 - dist) * 0.55 * grieta);
    }
    let x = CX - 6;
    for (let y = y0; y <= y1; y++) {
      x += (hs(Math.floor(y / 5), semilla) - 0.5) * 5.2;
      const k = Math.sin(Math.PI * ((y - y0) / (y1 - y0)));
      const g = 1 + k * grieta * 15;
      for (let a = -g / 2 - 2; a <= g / 2 + 2; a++) {
        const q = Math.abs(a) / (g / 2 + 2);
        L.px(x + a, y, q > 0.82 ? fuego[0] : fuego[Math.min(5, Math.max(1, Math.round((1 - q) * 5 * (0.55 + grieta * 0.5))))]);
      }
    }
  }
  // columna de humo y ceniza
  if (humo > 0) {
    const n = Math.round(30 + humo * 110);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const subida = t * (50 + humo * 230);
      const ancho = 6 + t * (22 + humo * 56);
      const cx = boca.x + (hs(i, semilla + 1) - 0.5) * ancho * 1.5 + Math.sin(t * 5 + semilla) * 9 * t;
      const cy = boca.y - subida + (hs(i, semilla + 2) - 0.5) * 18;
      const r = Math.round(4 + t * (8 + humo * 17) * (0.6 + hs(i, 7) * 0.6));
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (Math.hypot(x, y) > r * (0.78 + 0.2 * Math.sin(Math.atan2(y, x) * 5 + i) + hs(x + i, y) * 0.16)) continue;
        const luzArriba = 0.38 + (x - y) / (r * 4.2);
        const col = L.tono(grisHumo, luzArriba + (1 - t) * 0.05, Math.round(cx + x) & 3, Math.round(cy + y) & 3);
        L.px(cx + x, cy + y, col, 0.9);
        if (t < 0.22 && y > 0) L.px(cx + x, cy + y, fuego[3], (0.22 - t) * 2.2 * (y / r));
      }
    }
    for (let y = -16; y <= 16; y++) for (let x = -30; x <= 30; x++) {
      const dist = Math.hypot(x / 30, y / 16);
      if (dist < 1) L.px(boca.x + x, boca.y + y, fuego[dist < 0.35 ? 4 : 3], (1 - dist) * 0.9);
    }
  }
  // piedras ardientes que salen disparadas
  for (let i = 0; i < rocas; i++) {
    const ang = -Math.PI * (0.12 + hs(i, 31) * 0.76), v = 30 + hs(i, 32) * 100;
    const x = boca.x + Math.cos(ang) * v, y = boca.y + Math.sin(ang) * v;
    L.raya(x - Math.cos(ang) * 13, y - Math.sin(ang) * 13, x, y, fuego[2], 1);
    L.disco(Math.round(x), Math.round(y), hs(i, 33) > 0.65 ? 2 : 1, fuego[4]);
  }
  // matas de maiz, de lejos a cerca
  const mata = (x, yBase, alto, i) => {
    const claro = paleta === 'ceniza' ? 3 : 4;
    const tallo = P.hoja[2], sombra = P.hoja[0];
    const g = Math.max(1, Math.round(alto / 26));
    L.raya(x + 1, yBase, x + 1, yBase - alto, sombra, g + 1);
    L.raya(x, yBase, x, yBase - alto, tallo, g);
    for (let h = 0; h < 6; h++) {
      const y = yBase - alto * (0.18 + h * 0.13);
      const lado = (h + i) % 2 ? 1 : -1;
      const largo = alto * (0.34 - h * 0.025) * (0.85 + hs(i, h) * 0.3);
      let ax = x, ay = y;
      for (let s = 1; s <= 8; s++) {
        const u = s / 8;
        const nx = x + lado * largo * u, ny = y - largo * 0.75 * u + largo * 1.05 * u * u;
        const grosor = Math.max(1, Math.round(g * 1.7 * Math.sin(Math.PI * Math.min(0.95, u * 0.85 + 0.1))));
        for (let q = 0; q <= grosor; q++) L.raya(ax, ay + q, nx, ny + q, q === 0 ? P.hoja[lado > 0 ? claro : 3] : q === grosor ? sombra : P.hoja[lado > 0 ? 2 : 1], 1);
        ax = nx; ay = ny;
      }
    }
    for (let s = 0; s < 5; s++) L.raya(x, yBase - alto, x + (s - 2) * alto * 0.05, yBase - alto - alto * (0.1 + hs(i, s + 9) * 0.07), P.hoja[claro], 1);
    if (alto > 38) { // mazorca
      const my = Math.round(yBase - alto * 0.5);
      for (let k = 0; k < alto * 0.12; k++) { L.raya(x + 2, my - k, x + 2 + Math.max(2, g * 2), my - k, hex(paleta === 'ceniza' ? '#8d866c' : k % 2 ? '#e8b640' : '#b8862a'), 1); }
    }
  };
  const matas = [];
  for (let fila = 0; fila < 9; fila++) {
    const prof = Math.pow((fila + 0.6) / 9, 1.55);
    const y = HOR + 6 + prof * (H - HOR + 16);
    for (let k = -7; k <= 7; k++) {
      const x = CX + (k + 0.5) * (14 + prof * 66) + (hs(fila, k) - 0.5) * 8;
      const libre = 24 + prof * 62 + (monte > 0 ? 40 + monte * 70 : grieta * 18); // claro central para ver la grieta
      if (x < -20 || x > W + 20 || (Math.abs(x - CX) < libre && fila > 1 && fila < 8)) continue;
      if (monte > 0 && Math.abs(x - CX) < 30 + monte * 95 && y < baseY + 12) continue;
      matas.push({x, y, alto: (13 + prof * 132) * (0.85 + hs(k, fila) * 0.3), i: fila * 31 + k});
    }
  }
  matas.sort((a, b) => a.y - b.y).forEach((m) => mata(Math.round(m.x), Math.round(m.y), m.alto, m.i));
  // ceniza que cae
  for (let i = 0; i < ceniza; i++) {
    const x = hs(i, semilla + 41) * W, y = hs(i, semilla + 42) * H;
    const c = hex(hs(i, 43) > 0.5 ? '#c9c4bc' : '#77736e');
    L.px(x, y, c, 0.85); if (hs(i, 44) > 0.8) { L.px(x + 1, y, c, 0.8); L.px(x, y + 1, c, 0.7); }
  }
  return L.d;
};

const CRC = Array.from({length: 256}, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const trozo = (tipo, datos) => {
  const cab = Buffer.alloc(4); cab.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo), datos]);
  const fin = Buffer.alloc(4); fin.writeUInt32BE(crc(cuerpo));
  return Buffer.concat([cab, cuerpo, fin]);
};
export const guardarPng = (ruta, rgb, w = W, h = H) => {
  const filas = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) rgb.copy(filas, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(ruta, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ihdr), trozo('IDAT', zlib.deflateSync(filas)), trozo('IEND', Buffer.alloc(0))]));
};
