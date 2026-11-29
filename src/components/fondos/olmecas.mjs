// Pixel art ANIMADO de las cabezas olmecas. Todo se dibuja por codigo en un lienzo de 540x960 (1 px = 2 px de video).
// Sin fotos. Cada plano es una funcion del tiempo t (segundos). Subtitulos abajo de y=680: los sujetos van arriba.
export const W = 540, H = 960;
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const hs = (a, b = 0, c = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, k) => a + (b - a) * k;
const R = (...s) => s.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const ruido = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return mix(mix(hs(xi, yi), hs(xi + 1, yi), sx), mix(hs(xi, yi + 1), hs(xi + 1, yi + 1), sx), sy);
};

// ---------------------------------------------------------------- lienzo
const lienzo = (d) => {
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } else { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; }
    d[i + 3] = 255;
  };
  const tono = (r, v, x, y) => {
    const p = cl(v, 0, 0.9999) * (r.length - 1), i = p | 0;
    return r[p - i > (B[y & 3][x & 3] + 0.5) / 16 ? i + 1 : i];
  };
  const rect = (x, y, w, h, c, a = 1) => { for (let j = Math.max(0, y | 0); j < Math.min(H, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(W, (x + w) | 0); i++) set(i, j, c, a); };
  const disco = (cx, cy, rx, ry, c, a = 1) => {
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c, a);
    }
  };
  const bola = (cx, cy, rx, ry, r, lx = -0.5, ly = -0.6) => {
    for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(H - 1, cy + ry + 1); y++) for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(W - 1, cx + rx + 1); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      if (q > 1) continue;
      const luz = cl(0.42 + (u * lx + v * ly) * 0.55 + Math.sqrt(1 - q) * 0.25);
      set(x, y, q > 0.86 ? r[0] : tono(r, luz, x, y));
    }
  };
  const linea = (x0, y0, x1, y1, c, g = 1, a = 1) => {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = mix(x0, x1, i / n), y = mix(y0, y1, i / n);
      if (g <= 1) set(x, y, c, a); else disco(x, y, g / 2, g / 2, c, a);
    }
  };
  const degradado = (y0, y1, r) => { for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) { const v = (y - y0) / (y1 - y0); for (let x = 0; x < W; x++) set(x, y, tono(r, v, x, y)); } };
  const luz = (cx, cy, r, c, f = 0.6) => {
    for (let y = Math.max(0, (cy - r) | 0); y < Math.min(H, cy + r); y++) for (let x = Math.max(0, (cx - r) | 0); x < Math.min(W, cx + r); x++) {
      const q = 1 - Math.hypot(x - cx, y - cy) / r;
      if (q > 0) set(x, y, c, Math.floor(q * q * f * 8 + B[y & 3][x & 3] / 16) / 8);
    }
  };
  return {d, set, tono, rect, disco, bola, linea, degradado, luz};
};

// ---------------------------------------------------------------- paisaje
const NOCHE = R('#05060f', '#0b1028', '#172048', '#2b3566', '#55507a', '#9a6a72', '#d99363');
const ATARDECER = R('#1d1640', '#46285c', '#8a3f63', '#cc6350', '#ef9b52', '#ffd27a', '#ffeab0');
const DIA = R('#2c5f9e', '#4a86bd', '#74aed2', '#a6d0de', '#d6ead8', '#f3efd0');
const cielo = (g, t, rampa, hz, estrellas = 0) => {
  g.degradado(0, hz, rampa);
  for (let i = 0; i < estrellas; i++) {
    const b = Math.sin(t * 2.2 + i * 1.9);
    if (b > -0.4) g.set(hs(i, 1) * W, hs(i, 2) * hz * 0.6, [235, 240, 255], b > 0.5 ? 1 : 0.5);
  }
};
const nubes = (g, t, y, c, n = 5) => {
  for (let i = 0; i < n; i++) {
    const x = ((hs(i, 11) * (W + 240) + t * (6 + i * 2)) % (W + 240)) - 120;
    const yy = y + hs(i, 12) * 90;
    for (let k = 0; k < 7; k++) g.disco(x + k * 16 - 48, yy + Math.sin(k * 1.7) * 5, 22 + hs(i, k) * 14, 7 + hs(k, i) * 6, c, 0.22);
  }
};
const monte = (g, base, alto, rampa, semilla, desliza = 0) => {
  for (let x = 0; x < W; x++) {
    const u = x + desliza;
    const h = alto * (0.45 + 0.55 * ruido(u / 95, semilla)) + ruido(u / 17, semilla + 3) * 14 + ruido(u / 5, semilla + 6) * 5;
    for (let y = Math.floor(base - h); y < base; y++) {
      const q = (y - (base - h)) / h;
      g.set(x, y, g.tono(rampa, 0.78 - q * 0.7 + (ruido(u / 7, y / 7) - 0.5) * 0.4, x, y));
    }
    g.set(x, base - h, rampa[rampa.length - 1]);
  }
};
const suelo = (g, y0, rampa, semilla = 5, desliza = 0) => {
  for (let y = y0; y < H; y++) {
    const q = (y - y0) / (H - y0);
    for (let x = 0; x < W; x++) {
      const u = x + desliza * (0.3 + q);
      g.set(x, y, g.tono(rampa, 0.68 - q * 0.55 + (ruido(u / 22, y / 7 + semilla) - 0.5) * 0.55 + (hs(Math.floor(u), y) - 0.5) * 0.18, x, y));
    }
  }
};
const agua = (g, t, y0, y1, rampa, brillo = [255, 214, 140]) => {
  for (let y = y0; y < y1; y++) {
    const q = (y - y0) / (y1 - y0);
    for (let x = 0; x < W; x++) {
      const o = Math.sin(x * 0.035 + t * 1.7 + y * 0.21) + Math.sin(x * 0.011 - t * 1.1 + y * 0.09);
      g.set(x, y, g.tono(rampa, 0.7 - q * 0.55 + o * 0.12, x, y));
      if (o > 1.55 && hs(x >> 3, y) > 0.4) g.set(x, y, brillo, 0.75 * (1 - q * 0.6));
    }
  }
};
const VERDES = R('#04140c', '#0a2a17', '#14461f', '#27682a', '#4f9136', '#9cc24a');
const hoja = (g, x0, y0, ang, largo, ancho, t, fase, rampa = VERDES) => {
  const a = ang + Math.sin(t * 1.3 + fase) * 0.06;
  let px = x0, py = y0;
  const n = Math.ceil(largo / 3);
  for (let i = 1; i <= n; i++) {
    const u = i / n, aa = a + u * u * 0.9 * (Math.cos(a) >= 0 ? 1 : -1);
    const nx = px + Math.cos(aa) * 3, ny = py + Math.sin(aa) * 3;
    const w = ancho * Math.sin(Math.PI * cl(u * 0.9 + 0.05)) * (i % 4 === 0 ? 0.72 : 1);
    const tx = -Math.sin(aa), ty = Math.cos(aa);
    for (let s = -w; s <= w; s += 1) {
      const lado = s / (w || 1);
      const v = (lado < 0 ? 0.66 : 0.34) - Math.abs(lado) * 0.14 + u * 0.12;
      const x = nx + tx * s - Math.cos(aa) * Math.abs(lado) * 7, y = ny + ty * s - Math.sin(aa) * Math.abs(lado) * 7;
      g.rect(x, y, 3, 3, Math.abs(lado) > 0.93 ? rampa[0] : g.tono(rampa, v, x | 0, y | 0));
    }
    g.linea(px, py, nx, ny, rampa[4], 2);
    px = nx; py = ny;
  }
};
const palmera = (g, x, y, alto, t, fase, rampa = VERDES) => {
  const cima = x + Math.sin(fase) * 22;
  for (let i = 0; i < alto; i += 3) {
    const u = i / alto, px = mix(x, cima, u * u), w = 9 - u * 4;
    for (let s = -w; s <= w; s++) g.rect(px + s, y - i, 1, 3, g.tono(R('#160d09', '#2e1b10', '#4d3019', '#6e4a25'), 0.55 - s / (w * 2.4) + (i % 15 < 3 ? -0.3 : 0), (px + s) | 0, (y - i) | 0));
  }
  for (let k = 0; k < 7; k++) hoja(g, cima, y - alto, -Math.PI * (0.02 + k * 0.16), 85 + hs(k, fase) * 40, 17, t, fase + k, rampa);
};
const selva = (g, base, t, rampa, n, escala, semilla) => {
  for (let i = 0; i < n; i++) {
    const x = (i / n) * (W + 80) - 40 + hs(i, semilla) * 40;
    for (let k = 0; k < 5; k++) g.bola(x + (hs(i, k, semilla) - 0.5) * 70 * escala, base - hs(k, i, semilla) * 55 * escala + Math.sin(t * 0.9 + i + k) * 1.5, (26 + hs(k, semilla) * 24) * escala, (20 + hs(i, k) * 16) * escala, rampa);
  }
};
const marcoHojas = (g, t, abrir = 0) => {
  const o = abrir * 170;
  hoja(g, -30 - o, 150, 0.35, 250, 44, t, 1);
  hoja(g, -40 - o, 330, 0.1, 280, 40, t, 2);
  hoja(g, -20 - o, 640, -0.75, 260, 46, t, 3);
  hoja(g, W + 30 + o, 130, Math.PI - 0.4, 240, 44, t, 4);
  hoja(g, W + 40 + o, 360, Math.PI - 0.05, 270, 38, t, 5);
  hoja(g, W + 25 + o, 660, Math.PI + 0.8, 260, 46, t, 6);
};
const luciernagas = (g, t, n, y0 = 150, y1 = 700) => {
  for (let i = 0; i < n; i++) {
    const x = (hs(i, 41) * W + Math.sin(t * 0.7 + i) * 26 + W) % W, y = y0 + hs(i, 42) * (y1 - y0) + Math.cos(t * 0.9 + i * 2) * 18;
    const b = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    if (b > 0.25) { g.rect(x, y, 2, 2, [255, 238, 150], b); g.luz(x, y, 9, [255, 220, 110], b * 0.6); }
  }
};
const niebla = (g, t, y, alto, c, f = 0.35) => {
  for (let j = Math.max(0, y - alto); j < Math.min(H, y + alto); j++) {
    const q = 1 - Math.abs(j - y) / alto;
    for (let x = 0; x < W; x++) {
      const n = ruido((x + t * 22) / 80, j / 26);
      const a = Math.floor(cl(q * (n * 1.5 - 0.35)) * f * 10 + B[j & 3][x & 3] / 16) / 10;
      if (a > 0) g.set(x, j, c, a);
    }
  }
};

// ---------------------------------------------------------------- cabeza colosal (volumen por luz)
const BASALTO = R('#0e0b0c', '#231d1c', '#3b322d', '#574a3f', '#766555', '#99856d', '#bda789', '#dbc7a4');
export const CARAS = [
  {ancho: 1, ceja: 1, boca: 1, casco: 0, nariz: 1},
  {ancho: 0.9, ceja: 0.7, boca: 0.85, casco: 1, nariz: 0.9},
  {ancho: 1.1, ceja: 1.3, boca: 1.15, casco: 2, nariz: 1.1},
];
const gauss = (u, v, cu, cv, ru, rv) => Math.exp(-(((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2));
const silueta = (u, v, c) => {
  // radio horizontal segun la altura: coronilla redonda, casco, mejillas anchas y menton plano
  if (v < -1.18 || v > 1.12) return 0;
  if (v < -0.55) return Math.sqrt(cl(1 - ((v + 0.55) / 0.63) ** 2)) * 0.9 * c.ancho;
  if (v < 0.55) return (0.9 + 0.08 * Math.sin((v + 0.55) * 2.6)) * c.ancho;
  return (0.96 - ((v - 0.55) / 0.57) ** 2 * 0.34) * c.ancho;
};
const altura = (u, v, r, c) => {
  const q = cl(1 - (u / r) ** 2);
  let h = Math.sqrt(q) * 0.62;
  const au = Math.abs(u);
  if (v < -0.43) { // casco
    h += 0.09;
    if (c.casco === 0) h += gauss(au, v, 0.3, -0.76, 0.09, 0.2) * 0.09;
    if (c.casco === 1) h += (Math.sin(v * 34) > 0.35 ? 0.035 : 0) + gauss(u, v, 0, -0.8, 0.17, 0.17) * 0.13;
    if (c.casco === 2) h += (Math.sin(u * 17) > 0.45 ? 0.05 : 0);
  }
  h += gauss(0, v, 0, -0.44, 1, 0.06) * 0.14; // cinta del casco
  h += gauss(au, v, 0.32, -0.27, 0.27, 0.075) * 0.14 * c.ceja; // cejas
  h -= gauss(au, v, 0.33, -0.12, 0.21, 0.1) * 0.17; // cuencas
  h += gauss(au, v, 0.33, -0.12, 0.15, 0.055) * 0.14; // ojos
  h += gauss(u, v, 0, -0.06, 0.1 * c.nariz, 0.24) * 0.17; // tabique
  h += gauss(u, v, 0, 0.17, 0.2 * c.nariz, 0.11) * 0.2 + gauss(au, v, 0.18 * c.nariz, 0.2, 0.1, 0.085) * 0.13; // nariz ancha
  h += gauss(au, v, 0.46, 0.18, 0.27, 0.22) * 0.1; // pomulos
  h += gauss(u, v, 0, 0.445, 0.34 * c.boca, 0.062) * 0.17 + gauss(u, v, 0, 0.6, 0.3 * c.boca, 0.075) * 0.18; // labios
  h -= gauss(u, v, 0, 0.52, 0.36 * c.boca, 0.028) * 0.16;
  h += gauss(u, v, 0, 0.88, 0.42, 0.13) * 0.09; // menton
  h += gauss(au, v, r - 0.1, 0.04, 0.085, 0.27) * 0.16 - gauss(au, v, r - 0.1, 0.03, 0.035, 0.12) * 0.12; // orejeras
  h += gauss(au, v, r - 0.1, 0.32, 0.085, 0.085) * 0.18;
  return h;
};
const marcas = (u, v, c) => {
  const au = Math.abs(u);
  let k = 0;
  const parpado = -0.145 - 0.03 * (1 - ((au - 0.33) / 0.17) ** 2);
  if (au > 0.17 && au < 0.5) {
    if (Math.abs(v - parpado) < 0.02) k = 0.55;
    if (Math.abs(v - (-0.075)) < 0.012) k = 0.3;
  }
  if (((au - 0.325) / 0.055) ** 2 + ((v + 0.112) / 0.038) ** 2 < 1) k = 0.62; // pupila
  if (au < 0.37 * c.boca && Math.abs(v - (0.515 + 0.07 * (au / 0.37) ** 2)) < 0.022) k = 0.65; // abertura de la boca
  if (((au - 0.14 * c.nariz) / 0.05) ** 2 + ((v - 0.25) / 0.025) ** 2 < 1) k = 0.6; // fosas
  if (Math.abs(v + 0.425) < 0.016 || Math.abs(v + 0.505) < 0.012) k = 0.45;
  if (c.casco === 2 && v < -0.52 && Math.abs(Math.sin(u * 17) - 0.45) < 0.12) k = 0.35;
  return k;
};
// El relieve de cada rostro se calcula UNA sola vez; en cada cuadro solo se ilumina (asi el render es rapido).
const MS = 300, MW = 760, MH = 720, OX = 380, OY = 372;
const MAPAS = new Map();
const mapa = (cara) => {
  let m = MAPAS.get(cara);
  if (m) return m;
  const h = new Float32Array(MW * MH), tex = new Float32Array(MW * MH), dentro = new Uint8Array(MW * MH);
  for (let j = 0; j < MH; j++) {
    const v = (j - OY) / MS, r = silueta(0, v, cara);
    for (let i = 0; i < MW; i++) {
      const u = (i - OX) / MS, k = j * MW + i;
      if (r === 0 || Math.abs(u) > r) continue;
      dentro[k] = Math.abs(u) > r - 0.014 || v > 1.105 || v < -1.165 ? 2 : 1;
      h[k] = altura(u, v, r, cara);
      let q = (ruido(i / 3.4, j / 3.4) - 0.5) * 0.13 + (ruido(i / 21, j / 21) - 0.5) * 0.16 - marcas(u, v, cara);
      if (hs(i >> 1, j >> 1, 9) > 0.988) q -= 0.22;
      if (Math.abs(ruido(u * 2.6 + 4, v * 2.6) - 0.5) < 0.012 && ruido(u * 1.3, v * 1.3 + 8) > 0.58) q -= 0.2;
      tex[k] = q;
    }
  }
  m = {h, tex, dentro};
  MAPAS.set(cara, m);
  return m;
};
/** cx, cy = centro; s = medio ancho en pixeles. lz = direccion de la luz [-1..1]. */
export const cabeza = (g, cx, cy, s, {cara = CARAS[0], lz = -0.7, brillo = 1, calido = [255, 190, 110], fuerzaCalida = 0.18} = {}) => {
  const {h, tex, dentro} = mapa(cara);
  const x0 = Math.max(0, Math.floor(cx - s * 1.2)), x1 = Math.min(W - 1, Math.ceil(cx + s * 1.2));
  const y0 = Math.max(0, Math.floor(cy - s * 1.2)), y1 = Math.min(H - 1, Math.ceil(cy + s * 1.14));
  const n0 = Math.hypot(lz, 0.62, 0.7), lx = lz / n0, ly = -0.62 / n0, lw = 0.7 / n0;
  const D = Math.max(2, Math.round((MS / s) * 1.2)), paso = (2 * D) / MS;
  const despX = Math.round(lx * 0.09 * MS), despY = Math.round(ly * 0.09 * MS);
  for (let y = y0; y <= y1; y++) {
    const j = Math.round(((y - cy) / s) * MS + OY);
    if (j < D || j >= MH - D) continue;
    for (let x = x0; x <= x1; x++) {
      const i = Math.round(((x - cx) / s) * MS + OX);
      if (i < D || i >= MW - D) continue;
      const k = j * MW + i;
      if (!dentro[k]) continue;
      if (dentro[k] === 2) { g.set(x, y, BASALTO[0]); continue; }
      const c = h[k];
      const hx = ((dentro[k + D] ? h[k + D] : c) - (dentro[k - D] ? h[k - D] : c)) / paso;
      const hy = ((dentro[k + D * MW] ? h[k + D * MW] : c) - (dentro[k - D * MW] ? h[k - D * MW] : c)) / paso;
      const dif = (-hx * lx - hy * ly + lw) / Math.sqrt(hx * hx + hy * hy + 1);
      const ks = k + despY * MW + despX;
      const tapa = ks >= 0 && ks < h.length && dentro[ks] ? h[ks] - c : 0;
      const luz = (0.12 + cl(dif) * 0.8 - cl(tapa * 2.6, 0, 0.3)) * brillo + tex[k];
      g.set(x, y, g.tono(BASALTO, luz, x, y));
      if (dif > 0.55) g.set(x, y, calido, fuerzaCalida * (dif - 0.55) * 2);
      if (j > OY + 0.7 * MS && ((i * 7 + j * 3) % 23) < 9 && ruido(i / 24, j / 24) > 0.66) g.set(x, y, [58, 96, 40], 0.35); // musgo
    }
  }
};
const sombraSuelo = (g, cx, y, rx) => { for (let k = 3; k >= 1; k--) g.disco(cx, y, rx * (0.7 + k * 0.14), 9 + k * 5, [0, 0, 0], 0.18); };

// ---------------------------------------------------------------- personas
const PIEL = R('#3a1d12', '#6b3a22', '#9a5a34', '#c07f4c');
const persona = (g, x, y, s, t, {pose = 'camina', fase = 0, dir = 1, tela = [226, 214, 186], sombra = false, antorcha = false, penacho = false, moderno = false, pantalon = [46, 60, 92], gorra = null} = {}) => {
  const viste = moderno && !sombra;
  const osc = (v, k = 0.68) => v.map((n) => Math.round(n * k));
  const c = (k) => (sombra ? [14, 10, 16] : PIEL[k]);
  const ropa = sombra ? [14, 10, 16] : tela;
  const paso = pose === 'quieto' ? 0 : Math.sin(t * (pose === 'tira' ? 4 : 6) + fase);
  const inc = pose === 'tira' ? 0.55 + paso * 0.07 : pose === 'golpea' ? 0.2 : 0;
  const cadX = x, cadY = y - s * 0.48;
  const homX = cadX + dir * s * 0.34 * inc * (pose === 'tira' ? -1 : -1), homY = cadY - s * 0.33 + s * 0.05 * inc;
  for (const lado of [-1, 1]) {
    const p = paso * lado;
    const pieX = x + dir * (pose === 'tira' ? s * (0.2 + p * 0.1) + lado * s * 0.07 : p * s * 0.2), pieY = y - Math.max(0, pose === 'camina' ? p : 0) * s * 0.07;
    const rodX = (cadX + pieX) / 2 + dir * s * 0.07, rodY = (cadY + pieY) / 2;
    const pierna = viste ? (lado < 0 ? osc(pantalon) : pantalon) : c(lado < 0 ? 1 : 2);
    g.linea(cadX, cadY, rodX, rodY, pierna, s * (viste ? 0.13 : 0.11));
    g.linea(rodX, rodY, pieX, pieY, pierna, s * (viste ? 0.105 : 0.085));
    g.linea(pieX, pieY, pieX + dir * s * 0.09, pieY, viste ? [18, 14, 14] : c(0), s * (viste ? 0.075 : 0.06));
  }
  if (viste) { // camisa de hombro a cintura, con sombra, cinturon y cuello
    g.linea(cadX, cadY - s * 0.03, homX, homY + s * 0.02, osc(tela), s * 0.25);
    g.linea(cadX + dir * s * 0.025, cadY - s * 0.04, homX + dir * s * 0.025, homY + s * 0.02, tela, s * 0.18);
    g.linea(cadX - s * 0.075, cadY, cadX + s * 0.075, cadY, [26, 20, 18], s * 0.04);
    g.disco(cadX, cadY + s * 0.035, s * 0.1, s * 0.055, pantalon);
    g.linea(homX - s * 0.035, homY - s * 0.03, homX + s * 0.035, homY - s * 0.03, osc(tela, 0.45), s * 0.025);
  } else {
    g.linea(cadX, cadY, homX, homY, c(2), s * 0.2);
    g.linea(cadX - s * 0.02, cadY - s * 0.03, cadX + s * 0.02, cadY + s * 0.09, ropa, s * 0.19);
  }
  const cabX = homX - dir * s * 0.03 * inc, cabY = homY - s * 0.15;
  g.bola(cabX, cabY, s * 0.105, s * 0.115, sombra ? R('#0e0a10', '#0e0a10') : PIEL);
  g.disco(cabX - dir * s * 0.02, cabY - s * 0.06, s * 0.11, s * 0.065, sombra ? [14, 10, 16] : [20, 12, 10]);
  if (penacho) for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.3 + Math.sin(t * 2 + k) * 0.04;
    g.linea(cabX, cabY - s * 0.08, cabX + Math.cos(a) * s * 0.34, cabY - s * 0.08 + Math.sin(a) * s * 0.34, k % 2 ? [38, 168, 112] : [214, 62, 44], s * 0.05);
  }
  let mx, my;
  if (pose === 'tira') { mx = homX + dir * s * 0.34; my = homY + s * 0.2; }
  else if (pose === 'golpea') { const a = -1.9 + Math.max(0, Math.sin(t * 5 + fase)) * 1.9; mx = homX + dir * Math.cos(a) * s * 0.34; my = homY + Math.sin(a) * s * 0.34; }
  else if (antorcha) { mx = homX + dir * s * 0.2; my = homY - s * 0.08; }
  else { mx = homX - dir * paso * s * 0.17; my = homY + s * 0.3; }
  g.linea(homX, homY + s * 0.02, mx, my, c(3), s * 0.075);
  if (viste) g.linea(homX, homY + s * 0.02, homX + (mx - homX) * 0.62, homY + s * 0.02 + (my - homY - s * 0.02) * 0.62, tela, s * 0.1);
  if (gorra && !sombra) { g.disco(cabX, cabY - s * 0.075, s * 0.12, s * 0.065, gorra); g.linea(cabX, cabY - s * 0.055, cabX + dir * s * 0.17, cabY - s * 0.05, osc(gorra, 0.6), s * 0.035); }
  if (pose === 'golpea') g.bola(mx + dir * s * 0.05, my - s * 0.02, s * 0.075, s * 0.065, R('#1c1c22', '#4a4a55', '#8a8a96'));
  if (antorcha) {
    g.linea(mx, my + s * 0.1, mx + dir * s * 0.03, my - s * 0.24, [92, 58, 30], s * 0.05);
    const fx = mx + dir * s * 0.03, fy = my - s * 0.28;
    g.luz(fx, fy, s * 0.8, [255, 150, 50], 0.55 + Math.sin(t * 13 + fase) * 0.08);
    for (let k = 0; k < 4; k++) g.disco(fx + Math.sin(t * 11 + k * 2 + fase) * s * 0.03, fy - k * s * 0.045, s * (0.075 - k * 0.015), s * (0.09 - k * 0.016), [[200, 60, 12], [245, 120, 20], [255, 190, 50], [255, 240, 170]][k]);
  }
  return {mx, my};
};
const cuerda = (g, x0, y0, x1, y1, comba) => {
  let px = x0, py = y0;
  for (let i = 1; i <= 24; i++) {
    const u = i / 24, x = mix(x0, x1, u), y = mix(y0, y1, u) + Math.sin(u * Math.PI) * comba;
    g.linea(px, py, x, y, [66, 42, 20], 5); g.linea(px, py - 1, x, y - 1, i % 2 ? [196, 156, 92] : [150, 112, 62], 2);
    px = x; py = y;
  }
};
const tronco = (g, x, y, r, giro) => {
  g.disco(x, y, r + 2, r + 2, [26, 14, 8]);
  g.bola(x, y, r, r, R('#4a2a14', '#7a4a22', '#a8702f', '#d29a52', '#ecc37c'));
  for (let k = 0.35; k < 0.9; k += 0.25) for (let a = 0; a < 6.28; a += 0.09) g.set(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, [96, 58, 26]);
  g.linea(x, y, x + Math.cos(giro) * r * 0.85, y + Math.sin(giro) * r * 0.85, [60, 34, 14], 2);
};
const polvo = (g, t, x, y, n, ancho = 120) => {
  for (let i = 0; i < n; i++) {
    const v = (t * (0.5 + hs(i, 61) * 0.6) + hs(i, 62)) % 1;
    g.disco(x + (hs(i, 63) - 0.5) * ancho - v * 40, y - v * 34, 3 + v * 11, 2 + v * 7, [196, 160, 120], 0.3 * (1 - v));
  }
};
const TIERRA = R('#130b08', '#27180e', '#452a17', '#684222', '#8c5e31');
const SELVA_LEJOS = R('#0c1c28', '#142c34', '#1f403c', '#2f5844');
const SELVA_CERCA = R('#04100a', '#0a2314', '#12391b', '#205423', '#37742c');
const SIERRA = R('#16182c', '#232a46', '#33405c', '#4a5c70', '#74869a');

const fondoSelva = (g, t, rampaCielo, hz, estrellas = 0) => {
  cielo(g, t, rampaCielo, hz, estrellas);
  nubes(g, t, 90, [255, 214, 190]);
  monte(g, hz, 150, SIERRA, 2, t * 3);
  g.degradado(hz - 8, hz + 190, R('#2f5844', '#1f403c', '#12391b', '#0a2314', '#06160c'));
  selva(g, hz + 6, t, SELVA_LEJOS, 11, 0.8, 4);
  selva(g, hz + 44, t, SELVA_CERCA, 8, 1, 8);
  niebla(g, t, hz + 40, 55, [190, 190, 214], 0.3);
};

// ---------------------------------------------------------------- planos
const P = [];
// 0 · GANCHO: las hojas se abren y aparece el rostro en la oscuridad
P[0] = (g, t) => {
  fondoSelva(g, t, NOCHE, 520, 70);
  suelo(g, 600, TIERRA);
  sombraSuelo(g, 270, 668, 170);
  const s = 150 + t * 9;
  g.luz(270, 400, 330, [255, 170, 90], 0.4);
  cabeza(g, 270, 668 - s * 1.12, s, {lz: -1 + cl(t / 2.4) * 0.9, brillo: 0.55 + cl(t / 1.4) * 0.5});
  niebla(g, t, 650, 70, [150, 160, 200], 0.55);
  marcoHojas(g, t, cl(t / 1.8) * 0.75);
  luciernagas(g, t, 26);
};
// 1 · primer plano de la mirada con luz que la recorre
P[1] = (g, t) => {
  g.degradado(0, H, R('#03040a', '#0a0e1e', '#151a30', '#0a0e1e', '#030306'));
  cabeza(g, 270 + Math.sin(t * 0.6) * 5, 470 + t * 3, 330 + t * 12, {lz: -1.3 + t * 0.75, brillo: 0.98, calido: [255, 160, 70], fuerzaCalida: 0.3});
  marcoHojas(g, t, 0.85);
  luciernagas(g, t, 20);
};
// 2 · la cabeza entera junto a una persona: se ve lo enorme que es
P[2] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 500);
  suelo(g, 580, TIERRA);
  sombraSuelo(g, 300, 650, 175);
  cabeza(g, 300, 650 - 172 * 1.12, 172, {lz: -0.8 + t * 0.14});
  const x = 36 + Math.min(t * 24, 62);
  persona(g, x, 668, 130, t, {pose: t * 24 < 62 ? 'camina' : 'quieto'});
  hoja(g, -20, 150, 0.45, 220, 40, t, 3); hoja(g, W + 20, 180, Math.PI - 0.5, 220, 40, t, 5);
  luciernagas(g, t, 10);
};
// 3 · "nadie sabe como llegaron": huellas de arrastre que se pierden en la selva
P[3] = (g, t) => {
  fondoSelva(g, t, NOCHE, 430, 90);
  suelo(g, 500, TIERRA);
  for (const lado of [-1, 1]) for (let i = 0; i < 90; i++) {
    const u = i / 90, y = 505 + u * u * 300, x = 270 + lado * (8 + u * u * 150) + Math.sin(u * 5) * 26;
    if (u < t * 0.55) { g.linea(x - 5 * u, y, x + 5 * u, y + 3, [34, 18, 9], 2 + u * 15, 0.75); g.disco(x + lado * (3 + u * 13) + (hs(i, lado) - 0.5) * 6, y, 1 + u * 5, 1 + u * 3, TIERRA[3 + (i % 2)]); }
  }
  cabeza(g, 270, 440, 62 + t * 4, {lz: 0.2 + Math.sin(t) * 0.5, brillo: 0.8});
  niebla(g, t, 500, 80, [150, 165, 205], 0.6);
  palmera(g, 40, 640, 270, t, 1.4); palmera(g, 506, 620, 240, t, 4.1);
  luciernagas(g, t, 22);
};
// 4 · desfile de rostros distintos (se conocen unas diecisiete)
P[4] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 480);
  suelo(g, 560, TIERRA, 5, t * 90);
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 300 - t * 150;
    if (x < -150 || x > W + 150) continue;
    sombraSuelo(g, x, 622, 108);
    cabeza(g, x, 500, 108, {cara: CARAS[i % 3], lz: -0.75});
  }
  luciernagas(g, t, 8);
};
// 5 · el tocado parecido a un casco
P[5] = (g, t) => {
  g.degradado(0, H, R('#1a0f24', '#3a1c30', '#6e3032', '#3a1c30', '#120a14'));
  g.luz(270, 260, 380, [255, 160, 80], 0.45);
  cabeza(g, 270, 640 - t * 8, 265 + t * 5, {cara: CARAS[1], lz: -1.2 + t * 0.8});
  const p = (t * 0.45) % 1;
  for (let a = Math.PI * 1.04; a < Math.PI * 1.96; a += 0.045) if ((a / 3.2 + p) % 0.14 < 0.09) g.disco(270 + Math.cos(a) * 285, 490 - t * 8 + Math.sin(a) * 250, 3, 3, [255, 224, 110]);
};
// 6 · tres rostros, tres personas distintas
P[6] = (g, t) => {
  g.degradado(0, H, R('#05060f', '#101634', '#1c2448', '#101634', '#05060f'));
  const activo = Math.floor(t / 0.9) % 3;
  const pos = [[148, 300], [394, 330], [270, 556]];
  pos.forEach(([x, y], i) => {
    if (i === activo) g.luz(x, y, 210, [255, 180, 90], 0.55);
    cabeza(g, x, y + Math.sin(t * 1.4 + i * 2) * 4, i === activo ? 118 : 104, {cara: CARAS[i], lz: -0.7, brillo: i === activo ? 1.05 : 0.55});
  });
  luciernagas(g, t, 18);
};
// 7 · quiza gobernantes: un jefe con penacho delante de su retrato de piedra
P[7] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 480);
  suelo(g, 570, TIERRA);
  for (let k = 0; k < 4; k++) g.rect(70 - k * 20, 600 + k * 20, 400 + k * 40, 20, [[120, 92, 70], [98, 74, 58], [78, 58, 48], [60, 44, 40]][k]);
  cabeza(g, 330, 420, 150, {lz: -0.9});
  persona(g, 150, 604, 235, t, {pose: 'quieto', penacho: true, tela: [196, 58, 44]});
  for (const x of [38, 502]) persona(g, x, 690, 150, t, {pose: 'quieto', antorcha: true, fase: x, dir: x < 270 ? 1 : -1});
  luciernagas(g, t, 12);
};
// 8 · el basalto de la sierra volcanica de Los Tuxtlas
P[8] = (g, t) => {
  cielo(g, t, DIA, 520);
  nubes(g, t, 80, [255, 255, 255], 7);
  for (let x = 0; x < W; x++) {
    const d = Math.abs(x - 270), top = 195 + Math.max(0, d - 34) * 1.22 + (d < 34 ? 18 - d * 0.5 : 0) + ruido(x / 14, 3) * 12;
    for (let y = Math.floor(top); y < 520; y++) g.set(x, y, g.tono(R('#141a24', '#23323a', '#36504a', '#527056', '#7f9672'), 0.5 - (x - 270) / 640 + (ruido(x / 8 + y / 30, y / 11) - 0.5) * 0.45, x, y));
  }
  for (let i = 0; i < 26; i++) { const v = (t * 0.12 + i / 26) % 1; g.disco(270 + Math.sin(i + v * 4) * 14 + v * 90, 205 - v * 150, 9 + v * 26, 7 + v * 17, [214, 220, 226], 0.4 * (1 - v)); }
  g.degradado(520, 600, R('#2f5844', '#1f403c', '#12391b', '#0a2314'));
  selva(g, 530, t, SELVA_LEJOS, 11, 0.9, 14);
  suelo(g, 560, TIERRA);
  [[96, 640, 74, 52], [235, 668, 104, 72], [420, 636, 86, 62], [508, 690, 60, 44], [30, 702, 58, 40]].forEach(([x, y, rx, ry], i) => {
    sombraSuelo(g, x, y + ry * 0.85, rx);
    for (let py = Math.floor(y - ry * 1.15); py <= y + ry; py++) for (let px = Math.floor(x - rx * 1.15); px <= x + rx * 1.15; px++) {
      const u = (px - x) / rx, v = (py - y) / ry, a = Math.atan2(v, u);
      const sector = Math.floor(((a + Math.PI) / (Math.PI * 2)) * (7 + (i % 3)));
      const radio = 0.84 + hs(sector, i, 5) * 0.28 + (ruido(a * 6, i * 9) - 0.5) * 0.12;
      const q = Math.hypot(u, v);
      if (q > radio) continue;
      const faceta = Math.floor(ruido(u * 2.3 + i * 5, v * 2.3) * 5) / 5;
      const luz = 0.55 - u * 0.18 - v * 0.34 + (faceta - 0.4) * 0.5 + (ruido(px / 3, py / 3) - 0.5) * 0.22;
      g.set(px, py, q > radio - 0.04 ? BASALTO[0] : g.tono(BASALTO, luz, px, py));
    }
  });
};
// 9 · tallar la piedra durisima: golpes y chispas
P[9] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 470);
  suelo(g, 560, TIERRA);
  sombraSuelo(g, 270, 640, 190);
  cabeza(g, 270, 640 - 160 * 1.12, 160, {lz: -0.65, brillo: 0.95});
  for (const [x, dir, f] of [[74, 1, 0], [470, -1, 1.6]]) {
    const {my} = persona(g, x, 668, 170, t, {pose: 'golpea', dir, fase: f});
    const golpe = (t * 5 + f) % (Math.PI * 2);
    if (golpe > 1.4 && golpe < 2.6) for (let i = 0; i < 26; i++) {
      const a = hs(i, Math.floor(t * 3), f) * Math.PI * 2, v = (golpe - 1.4) * (28 + hs(i, 71) * 40);
      g.linea(x + dir * 70 + Math.cos(a) * v, my + 30 + Math.sin(a) * v, x + dir * 70 + Math.cos(a) * (v + 7), my + 30 + Math.sin(a) * (v + 7), i % 2 ? [255, 235, 150] : [255, 150, 40], 2);
    }
    polvo(g, t, x + dir * 80, 650, 10, 60);
  }
};
// 10 · el viaje de mas de cien kilometros: ruta que avanza vista desde arriba
P[10] = (g, t) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = ruido(x / 70, y / 70) * 0.6 + ruido(x / 20, y / 20) * 0.28 + ruido(x / 6, y / 6) * 0.14;
    g.set(x, y, g.tono(VERDES, n * 1.35 - 0.3, x, y));
  }
  for (let y = 0; y < H; y++) {
    const cx = 300 + Math.sin(y / 85) * 120 + Math.sin(y / 31) * 22;
    for (let x = Math.floor(cx - 26); x < cx + 26; x++) {
      const o = Math.sin((y - t * 60) * 0.12 + x * 0.2);
      g.set(x, y, Math.abs(x - cx) > 21 ? [150, 128, 82] : o > 0.8 ? [150, 214, 232] : g.tono(R('#0e3a62', '#17598a', '#2a82ac'), 0.5 + o * 0.25, x, y));
    }
  }
  const ruta = (u) => [96 + u * 350 + Math.sin(u * 9) * 46, 250 + u * 380 + Math.sin(u * 5) * 30];
  const fin = cl(t / 2.4);
  for (let u = 0; u < fin; u += 0.028) { const [x, y] = ruta(u); g.disco(x, y, 8, 8, [30, 12, 6]); g.disco(x, y, 5, 5, [255, 220, 90]); }
  const [ix, iy] = ruta(0);
  for (let k = 0; k < 40; k++) g.rect(ix - 40 + k, iy + 8 - (40 - Math.abs(k - 20) * 2), 1, 40 - Math.abs(k - 20) * 2, BASALTO[2 + (k < 20 ? 3 : 1)]);
  const [px, py] = ruta(fin);
  g.luz(px, py, 90, [255, 200, 90], 0.6);
  cabeza(g, px, py - 22, 34, {lz: -0.7});
  nubes(g, t * 2.5, 200, [255, 255, 255], 4);
};
// 11 · pantano: garzas, reflejos y niebla
P[11] = (g, t) => {
  fondoSelva(g, t, NOCHE, 440, 40);
  agua(g, t, 490, H, R('#04141a', '#0a2a30', '#14443f', '#2a604e', '#4c7c5c'), [200, 230, 190]);
  for (const [x, y, a, f] of [[70, 590, 250, 0.9], [472, 565, 230, 4.4], [150, 520, 140, 2.2], [380, 515, 130, 5.3]]) {
    g.disco(x, y + 3, 40, 9, [8, 22, 14]);
    palmera(g, x, y, a, t, f);
  }
  for (let i = 0; i < 40; i++) { const x = (hs(i, 81) * W + t * 5) % W, y = 530 + hs(i, 82) * 380; g.disco(x, y, 9 + hs(i, 83) * 8, 3, VERDES[3 + (i % 2)], 0.9); }
  for (let i = 0; i < 3; i++) { // aves que cruzan
    const x = ((t * (70 + i * 14) + i * 180) % (W + 80)) - 40, y = 190 + i * 55 + Math.sin(t * 3 + i) * 8, al = Math.sin(t * 9 + i * 2) * 11;
    g.linea(x - 17, y - al, x, y, [226, 232, 240], 3); g.linea(x, y, x + 17, y - al, [226, 232, 240], 3); g.disco(x, y + 1, 5, 3, [226, 232, 240]);
  }
  const bx = 150 + t * 14;
  g.disco(bx, 640, 46, 9, [20, 30, 16]); g.disco(bx + 24, 633, 9, 6, [30, 44, 20]); g.rect(bx + 21, 630, 3, 3, [255, 196, 60]); g.rect(bx + 29, 630, 3, 3, [255, 196, 60]);
  niebla(g, t, 500, 90, [180, 200, 214], 0.55);
  luciernagas(g, t, 24, 300, 650);
};
// 12 · no tenian bueyes ni caballos
const animal = (g, x, y, tipo, t) => {
  const c = tipo === 'buey' ? R('#1c0f0a', '#3c2316', '#5e3a22', '#83572f') : R('#14100e', '#302622', '#4e4038', '#746356');
  const paso = Math.sin(t * 3);
  for (const [dx, f] of [[-52, 1], [-30, -1], [34, 1], [56, -1]]) g.linea(x + dx, y + 18, x + dx + paso * f * 7, y + 84, c[f > 0 ? 1 : 2], 13);
  g.bola(x, y, 82, 42, c);
  if (tipo === 'buey') {
    g.bola(x + 90, y - 8, 33, 29, c); g.bola(x + 108, y + 6, 18, 15, R('#2a1810', '#6a4a36', '#9a7a60'));
    for (const l of [-1, 1]) { g.linea(x + 88 + l * 12, y - 30, x + 88 + l * 36, y - 40, [226, 212, 180], 8); g.linea(x + 88 + l * 36, y - 40, x + 88 + l * 40, y - 60, [226, 212, 180], 5); }
  } else {
    g.linea(x + 56, y - 18, x + 96, y - 76, c[2], 34); g.bola(x + 108, y - 80, 32, 17, c);
    for (let k = 0; k < 9; k++) g.linea(x + 58 + k * 4.6, y - 34 - k * 6.4, x + 40 + k * 4.6 + paso * 3, y - 30 - k * 5.4, [18, 10, 8], 6);
    g.linea(x + 94, y - 92, x + 100, y - 112, c[2], 7);
  }
  g.rect(x + (tipo === 'buey' ? 98 : 112), y - (tipo === 'buey' ? 18 : 86), 4, 4, [250, 240, 220]);
  g.linea(x - 78, y - 8, x - 102 - paso * 9, y + 36, [22, 12, 8], 7);
};
P[12] = (g, t) => {
  g.degradado(0, H, R('#120c1e', '#28182e', '#48262e', '#28182e', '#0c0810'));
  [['buey', 300], ['caballo', 540]].forEach(([tipo, y], i) => {
    g.luz(270, y, 220, [255, 170, 90], 0.3);
    animal(g, 245, y, tipo, t);
    const k = cl((t - 1.05 - i * 0.5) / 0.22);
    if (k > 0) for (const l of [-1, 1]) {
      const ax = 130, ay = y - 85 * l, bx = ax + 280 * k, by = ay + 170 * l * k;
      g.linea(ax, ay, bx, by, [60, 4, 8], 17, 0.85); g.linea(ax, ay, bx, by, [232, 36, 44], 9, 0.85);
    }
  });
};
// 13 · una idea: balsas por el rio
P[13] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 420);
  agua(g, t, 470, H, R('#0a1e3c', '#14395e', '#2a5c7e', '#58809a', '#a8a8a4'));
  const bx = 150 + t * 34, by = 610 + Math.sin(t * 2.1) * 5;
  for (let i = 0; i < 14; i++) g.disco(bx - 130 - i * 16, by + 24 + Math.sin(i + t * 6) * 3, 16, 3, [220, 236, 244], 0.5 - i * 0.032);
  for (let y = by + 36; y < by + 150; y += 3) { const w = 108 * (1 - (y - by - 36) / 150); g.rect(bx - w + Math.sin(y * 0.2 + t * 3) * 6, y, w * 2, 2, [24, 20, 26], 0.4); }
  cabeza(g, bx, by - 118, 100, {lz: -0.85});
  for (let k = 0; k < 3; k++) { g.rect(bx - 160 + k * 7, by + k * 13, 320 - k * 14, 14, [[170, 114, 54], [126, 80, 36], [88, 54, 24]][k]); g.rect(bx - 160 + k * 7, by + k * 13, 320 - k * 14, 3, [212, 160, 90]); }
  for (let i = 0; i < 9; i++) g.rect(bx - 140 + i * 35, by, 5, 38, [58, 36, 18]);
  for (const [dx, f] of [[-138, 0], [134, 2.4]]) {
    const {mx, my} = persona(g, bx + dx, by, 112, t, {pose: 'quieto', fase: f});
    const rema = Math.sin(t * 2.6 + f) * 22;
    g.linea(mx - 8, my - 40, mx + rema + 12, by + 74, [110, 72, 34], 6);
  }
  palmera(g, 20, 520, 200, t, 1.2); palmera(g, 525, 505, 185, t, 4.6);
};
// 14 · en tierra: muchisima gente tirando, con troncos que ruedan
const arrastre = (g, t, noche) => {
  fondoSelva(g, t, noche ? NOCHE : ATARDECER, 430, noche ? 80 : 0);
  suelo(g, 520, TIERRA, 5, -t * 22);
  const avance = t * 22;
  const hx = 118 + avance * 0.5;
  for (let i = -1; i < 5; i++) tronco(g, hx - 88 + i * 52 + ((avance * 0.5) % 52), 648, 22, t * 2.2);
  g.rect(hx - 108, 616, 218, 14, [74, 46, 22]); g.rect(hx - 108, 616, 218, 4, [150, 104, 56]);
  sombraSuelo(g, hx, 672, 120);
  cabeza(g, hx, 618 - 100 * 1.12, 100, {lz: noche ? 0.9 : 0.75, brillo: noche ? 0.85 : 1});
  for (let fila = 0; fila < 3; fila++) {
    const yb = 600 + fila * 46, s = 76 + fila * 14;
    cuerda(g, hx + 78, 560 + fila * 12, 560, yb - s * 0.5, 9 + Math.sin(t * 4 + fila) * 3);
    for (let i = 0; i < 4; i++) {
      const x = hx + 156 + i * (54 + fila * 8) + fila * 12 + Math.sin(t * 4 + i + fila) * 3;
      if (x < W + 30) persona(g, x, yb, s, t, {pose: 'tira', fase: i * 0.9 + fila * 2, dir: -1, antorcha: false, tela: [[226, 214, 186], [188, 82, 52], [196, 168, 120]][(i + fila) % 3]});
    }
    polvo(g, t + fila, hx + 250, yb, 8, 200);
  }
  if (noche) for (const x of [40, 506]) persona(g, x, 724, 120, t, {pose: 'quieto', antorcha: true, fase: x, dir: x < 270 ? 1 : -1});
};
P[14] = (g, t) => arrastre(g, t, false);
// 15 · primer plano: manos, cuerda tensa y troncos girando
P[15] = (g, t) => {
  fondoSelva(g, t, ATARDECER, 360);
  suelo(g, 470, TIERRA, 5, -t * 80);
  for (let i = -1; i < 5; i++) tronco(g, i * 170 + ((t * 70) % 170), 622, 74, t * 2.4 + i);
  g.rect(0, 524, 360, 28, [74, 46, 22]); g.rect(0, 524, 360, 7, [160, 112, 60]);
  cabeza(g, 120 + t * 12, 330, 175, {lz: 0.9});
  cuerda(g, 250 + t * 12, 450, 590, 400 + Math.sin(t * 5) * 6, 5);
  for (let i = 0; i < 3; i++) persona(g, 372 + i * 92 + Math.sin(t * 4 + i) * 6, 690, 250, t, {pose: 'tira', fase: i * 1.3, dir: -1});
  polvo(g, t, 330, 690, 30, 460);
};
P[16] = (g, t) => arrastre(g, t + 2.2, true);
// 17 · el misterio sigue
P[17] = (g, t) => {
  g.degradado(0, H, R('#02030a', '#080c22', '#141c40', '#080c22', '#020308'));
  for (let i = 0; i < 120; i++) if (Math.sin(t * 2 + i) > -0.3) g.set(hs(i, 91) * W, hs(i, 92) * 640, [220, 228, 255], 0.8);
  g.luz(270, 440, 300, [90, 130, 230], 0.45 + Math.sin(t * 2) * 0.1);
  cabeza(g, 270, 470, 190 + t * 7, {lz: Math.sin(t * 1.1) * 1.1, brillo: 0.9, calido: [120, 170, 255]});
  niebla(g, t, 660, 90, [130, 150, 220], 0.6);
};
// 18 · una organizacion impresionante: todo un pueblo trabajando
P[18] = (g, t) => {
  fondoSelva(g, t, DIA, 440);
  suelo(g, 520, TIERRA);
  for (const [x, y, w] of [[70, 520, 105], [452, 505, 92], [352, 486, 66]]) {
    g.rect(x - w * 0.36, y - w * 0.4, w * 0.72, w * 0.5, [120, 86, 54]);
    g.rect(x - 9, y - w * 0.2, 18, w * 0.3, [38, 22, 14]);
    for (let k = 0; k < w * 0.55; k++) g.rect(x - k * 1.05, y - w * 0.4 - w * 0.55 + k, k * 2.1, 1, k % 5 < 2 ? [150, 108, 46] : [196, 152, 72]);
  }
  cabeza(g, 270, 556, 74, {lz: -0.8});
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? -1 : 1, x = (((dir * t * 30 + i * 105) % (W + 80)) + W + 80) % (W + 80) - 40, y = 600 + (i % 3) * 42;
    persona(g, x, y, 70 + (i % 3) * 14, t, {fase: i, dir});
    g.bola(x - dir * 4, y - (70 + (i % 3) * 14) * 1.04, 15, 10, i % 3 === 0 ? BASALTO : R('#4a2a14', '#8a5a28', '#c8964e'));
  }
  persona(g, 178, 628, 96, t, {pose: 'golpea', dir: 1}); persona(g, 366, 626, 96, t, {pose: 'golpea', dir: -1, fase: 2});
};
// 19 · como la habrias movido tu?
P[19] = (g, t) => {
  cielo(g, t, ATARDECER, 520);
  g.luz(430, 430, 260, [255, 220, 140], 0.6); g.bola(430, 450 + t * 5, 52, 52, R('#ef9b52', '#ffd27a', '#ffeab0', '#fff8dc'), 0, 0);
  nubes(g, t, 110, [255, 200, 170], 6);
  monte(g, 520, 120, SIERRA, 7, t * 2);
  g.degradado(520, 620, R('#2f5844', '#1f403c', '#12391b', '#0a2314'));
  selva(g, 540, t, SELVA_CERCA, 9, 0.9, 21);
  suelo(g, 580, TIERRA);
  sombraSuelo(g, 200, 656, 160);
  cabeza(g, 200, 656 - 155 * 1.12, 155, {lz: 1.1, brillo: 0.85, fuerzaCalida: 0.4});
  persona(g, 444, 680, 175, t, {pose: 'quieto', dir: -1, sombra: true});
  for (let k = 0; k < 3; k++) { const x = ((t * 40 + k * 70) % (W + 60)) - 30, y = 170 + k * 34; g.linea(x - 9, y - 4, x, y, [40, 20, 40], 2); g.linea(x, y, x + 9, y - 4, [40, 20, 40], 2); }
  luciernagas(g, t, 12);
};
// 20 · cierre: vuelve al principio
P[20] = (g, t) => P[0](g, Math.max(0, 2.4 - t));

export const PLANOS = P.length;
/** textos grandes de apoyo (los dibuja el componente con la fuente del canal) */
export const TEXTOS = {
  2: [{s: '+6 TONELADAS', x: 270, y: 196, size: 30, desde: 0.5, color: '#ffd84a'}],
  4: [{s: 'UNAS 17', x: 270, y: 210, size: 44, desde: 0.2, color: '#ffd84a'}],
  8: [{s: 'LOS TUXTLAS', x: 270, y: 132, size: 28, desde: 0.3, color: '#ffffff'}],
  10: [{s: '+100 KM', x: 270, y: 168, size: 46, desde: 0.9, color: '#ffd84a'}],
  17: [{s: '?', x: 270, y: 176, size: 110, desde: 0.2, color: '#ff3b3b'}],
};
export const dibujar = (datos, plano, t) => {
  const g = lienzo(datos);
  (P[plano] ?? P[0])(g, t);
  // viñeta suave para dar profundidad
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const q = Math.hypot((x / W - 0.5) * 1.15, (y / H - 0.5) * 0.9);
    if (q > 0.55 && B[(y >> 1) & 3][(x >> 1) & 3] / 16 < (q - 0.55) * 1.6) g.rect(x, y, 2, 2, [0, 0, 8], 0.4);
  }
};
export {hs, cl, mix, R, ruido, lienzo, cielo, nubes, monte, suelo, agua, selva, palmera, hoja, luciernagas, niebla, persona, polvo, B, NOCHE, ATARDECER, DIA, TIERRA, SELVA_LEJOS, SELVA_CERCA, SIERRA, VERDES};
