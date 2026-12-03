// Escenas animadas del lote final (11 temas de Mexico): fondo "mx<tema>:<plano>". Todo dibujado por codigo, sin fotos.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PressStart2P';
import {lienzo, B, W, H} from './olmecas.mjs';
import {TEMAS_A} from './lote11a.mjs';
import {TEMAS_B} from './lote11b.mjs';
import type {PropsEscena} from './Escenas';

const {fontFamily: FUENTE_PIXEL} = loadFont();
type Texto = {s: string; y: number; size: number; desde: number; color: string};
type Tema = {planos: ((g: unknown, t: number) => void)[]; textos: Record<number, Texto[]>};
const TEMAS = {...TEMAS_A, ...TEMAS_B} as unknown as Record<string, Tema>;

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
  const [espera] = useState(() => delayRender('fuente pixel lote11'));
  const [listo, setListo] = useState(false);
  const liberado = useRef(false);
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
    ctx.putImageData(guardado.imagen, 0, 0);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'miter';
    for (const x of TEMAS[nombre].textos[plano] ?? []) {
      if (t < x.desde) continue;
      const salto = 1 + Math.max(0, 0.18 - (t - x.desde)) * 1.6;
      ctx.font = `${Math.round(x.size * salto)}px ${FUENTE_PIXEL}`;
      ctx.lineWidth = Math.max(6, x.size / 4);
      ctx.strokeStyle = '#000';
      ctx.strokeText(x.s, W / 2, x.y);
      ctx.fillStyle = x.color;
      ctx.fillText(x.s, W / 2, x.y);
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

export const REGISTRO_LOTE11: Record<string, React.FC<PropsEscena>> = Object.fromEntries(
  Object.keys(TEMAS).map((nombre) => [`mx${nombre}`, (p: PropsEscena) => <Plano {...p} nombre={nombre} />]),
);
