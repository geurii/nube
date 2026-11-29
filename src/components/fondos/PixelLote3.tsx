// Escenas animadas de meteorito, Escuadron 201 y sismo: fondo "<tema>:<plano>". Todo dibujado por codigo, sin fotos.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PressStart2P';
import {dibujar3, TEMAS3, W, H} from './lote3.mjs';
import type {PropsEscena} from './Escenas';

const {fontFamily: FUENTE_PIXEL} = loadFont();

const Plano: React.FC<PropsEscena & {tema: string}> = ({parametro, tema}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [espera] = useState(() => delayRender('fuente pixel lote'));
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
    dibujar3(imagen.data, tema, plano, t);
    ctx.putImageData(imagen, 0, 0);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'miter';
    for (const x of ((TEMAS3 as unknown as Record<string, {textos: Record<number, {s: string; y: number; size: number; desde: number; color: string}[]>}>)[tema].textos[plano] ?? [])) {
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
  }, [frame, fps, parametro, tema, listo, espera]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%', imageRendering: 'pixelated'}} />
    </AbsoluteFill>
  );
};

export const REGISTRO_LOTE3: Record<string, React.FC<PropsEscena>> = {
  meteoro: (p) => <Plano {...p} tema="meteoro" />,
  escuadron: (p) => <Plano {...p} tema="escuadron" />,
  sismo: (p) => <Plano {...p} tema="sismo" />,
};
