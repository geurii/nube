// Escenas animadas de las cabezas olmecas: fondo "olmeca:<plano>". Todo dibujado por codigo, sin fotos.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PressStart2P';
import {dibujar, TEXTOS, W, H} from './olmecas.mjs';
import type {PropsEscena} from './Escenas';

const {fontFamily: FUENTE_PIXEL} = loadFont();

const PixelOlmeca: React.FC<PropsEscena> = ({parametro}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [espera] = useState(() => delayRender('fuente pixel olmeca'));
  const [listo, setListo] = useState(false);
  const liberado = useRef(false);
  useEffect(() => {
    document.fonts.load(`16px ${FUENTE_PIXEL}`).catch(() => undefined).then(() => setListo(true));
  }, []);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const plano = Number(parametro ?? 0);
    const t = frame / fps;
    const imagen = ctx.createImageData(W, H);
    dibujar(imagen.data, plano, t);
    ctx.putImageData(imagen, 0, 0);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'miter';
    for (const x of (TEXTOS as Record<number, {s: string; x: number; y: number; size: number; desde: number; color: string}[]>)[plano] ?? []) {
      if (t < x.desde) continue;
      const salto = 1 + Math.max(0, 0.18 - (t - x.desde)) * 1.6;
      ctx.font = `${Math.round(x.size * salto)}px ${FUENTE_PIXEL}`;
      ctx.lineWidth = Math.max(6, x.size / 4);
      ctx.strokeStyle = '#000';
      ctx.strokeText(x.s, x.x, x.y);
      ctx.fillStyle = x.color;
      ctx.fillText(x.s, x.x, x.y);
    }
    if (listo && !liberado.current) {
      liberado.current = true;
      continueRender(espera);
    }
  }, [frame, fps, parametro, listo, espera]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%', imageRendering: 'pixelated'}} />
    </AbsoluteFill>
  );
};

export const REGISTRO_OLMECAS: Record<string, React.FC<PropsEscena>> = {olmeca: PixelOlmeca};
