// Escenas animadas en ingles (serie Urban Files, lote 14): fondo "uf<tema>:<plano>". Todo dibujado por codigo, sin fotos.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PressStart2P';
import {lienzo, B, W, H} from './olmecas.mjs';
import {TEMAS14} from './lote14.mjs';
import type {PropsEscena} from './Escenas';

const {fontFamily: FUENTE_PIXEL} = loadFont();
type Texto = {s: string; y: number; size: number; desde: number; color: string};
type Tema = {planos: ((g: unknown, t: number) => void)[]; textos: Record<number, Texto[]>};
const TEMAS = {...TEMAS14} as unknown as Record<string, Tema>;

const dibujar = (datos: Uint8ClampedArray, tema: Tema, plano: number, t: number) => {
  const g = (lienzo as (d: Uint8ClampedArray) => {rect: (x: number, y: number, w: number, h: number, c: number[], a: number) => void})(datos);
  const fn = tema.planos[plano];
  if (!fn) throw new Error('plano inexistente ' + plano);
  fn(g, t);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const q = Math.hypot((x / W - 0.5) * 1.15, (y / H - 0.5) * 0.9);
    if (q > 0.6 && (B as number[][])[(y >> 1) & 3][(x >> 1) & 3] / 16 < (q - 0.6) * 1.4) g.rect(x, y, 2, 2, [0, 0, 8], 0.3);
  }
};

const PASOS = 20;
let guardado: {clave: string; imagen: ImageData} | null = null;

const Plano: React.FC<PropsEscena & {nombre: string}> = ({parametro, nombre}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [espera] = useState(() => delayRender('fuente pixel lote14'));
  const [listo, setListo] = useState(false);
  const liberado = useRef(false);
  const fuera = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    document.fonts.load(`16px ${FUENTE_PIXEL}`).catch(() => undefined).then(() => setListo(true));
  }, []);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const plano = Number(parametro ?? 0);
    const t = Math.floor((frame * PASOS) / fps) / PASOS;
    const clave = `${nombre}:${plano}:${t}`;
    if (guardado?.clave !== clave) {
      const imagen = ctx.createImageData(W, H);
      dibujar(imagen.data, TEMAS[nombre], plano, t);
      guardado = {clave, imagen};
    }
    // transicion de entrada: golpe de zoom, separacion roja/cian y destello que se apagan en 0,35 s
    const k = Math.max(0, 1 - frame / (fps * 0.35));
    const lienzoFuera = fuera.current ?? (fuera.current = document.createElement('canvas'));
    lienzoFuera.width = W;
    lienzoFuera.height = H;
    const c2 = lienzoFuera.getContext('2d') as CanvasRenderingContext2D;
    c2.putImageData(guardado.imagen, 0, 0);
    c2.textBaseline = 'middle';
    c2.textAlign = 'center';
    c2.lineJoin = 'miter';
    for (const x of TEMAS[nombre].textos[plano] ?? []) {
      if (t < x.desde) continue;
      const salto = 1 + Math.max(0, 0.18 - (t - x.desde)) * 1.6;
      c2.font = `${Math.round(x.size * salto)}px ${FUENTE_PIXEL}`;
      c2.lineWidth = Math.max(6, x.size / 4);
      c2.strokeStyle = '#000';
      c2.strokeText(x.s, W / 2, x.y);
      c2.fillStyle = x.color;
      c2.fillText(x.s, W / 2, x.y);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (k <= 0) ctx.drawImage(lienzoFuera, 0, 0);
    else {
      const e = 1 + 0.14 * k * k, w = W * e, h = H * e, dy = -40 * k * k;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(lienzoFuera, (W - w) / 2, (H - h) / 2 + dy, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 * k;
      ctx.drawImage(lienzoFuera, (W - w) / 2 - 14 * k, (H - h) / 2 + dy, w, h);
      ctx.drawImage(lienzoFuera, (W - w) / 2 + 14 * k, (H - h) / 2 + dy, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.55 * k * k * k;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    if (listo && !liberado.current) {
      liberado.current = true;
      continueRender(espera);
    }
  }, [frame, fps, parametro, nombre, listo, espera]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%', imageRendering: 'pixelated'}} />
    </AbsoluteFill>
  );
};

export const REGISTRO_LOTE14: Record<string, React.FC<PropsEscena>> = Object.fromEntries(
  Object.keys(TEMAS).map((nombre) => [`uf${nombre}`, (p: PropsEscena) => <Plano {...p} nombre={nombre} />]),
);
