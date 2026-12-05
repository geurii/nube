import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import type {EscenaResuelta, PalabraTiempo} from '../lib/tipos';
import {agruparPalabras} from '../lib/tiempos';

const {fontFamily} = loadFont('normal', {weights: ['900'], subsets: ['latin']});

const AMARILLO = '#FFD60A';
const BLANCO = '#FFFFFF';
const TAMANO = 62;
const BORDE = 9;

type Props = {escena: EscenaResuelta};

/**
 * Subtítulos estilo karaoke: bloques de 3-4 palabras, blancas, grandes,
 * con borde negro; la palabra que se está diciendo se pinta en amarillo
 * y hace un pequeño "pop".
 */
export const Subtitulos: React.FC<Props> = ({escena}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const horizontal = width > height;
  const t = escena.inicio + frame / fps; // segundo absoluto del video

  // Subtítulos traducidos (voz en español, texto en inglés): escena.en = [[fragmento en español, traducción], ...].
  // Cada traducción aparece mientras la voz dice su fragmento; *palabra* sale en amarillo.
  const en = (escena as {en?: [string, string][]}).en;
  if (Array.isArray(en) && en.length && escena.palabras.length) {
    const cuenta = en.map(([es]) => Math.max(1, String(es).split(/\s+/).filter(Boolean).length));
    const total = cuenta.reduce((a, b) => a + b, 0), n = escena.palabras.length;
    let acumulado = 0;
    const inicios = cuenta.map((c) => { const i = Math.min(n - 1, Math.round((acumulado / total) * n)); acumulado += c; return escena.palabras[i].inicio - 0.08; });
    let k = -1;
    for (let i = 0; i < en.length; i++) if (t >= inicios[i] && t < (i + 1 < en.length ? inicios[i + 1] : escena.fin)) k = i;
    if (k < 0) return null;
    // Urban Files: palabra gigante en el centro, de 1 a 3 palabras que cambian al ritmo de la voz
    if ((escena as {grande?: boolean}).grande) {
      const fichas: {w: string; m: boolean}[] = [];
      String(en[k][1]).split(/(\*[^*]+\*)/).filter(Boolean).forEach((x) => { const m = x.startsWith('*'); (m ? x.slice(1, -1) : x).split(/\s+/).filter(Boolean).forEach((w) => { if (/^[.,:;!?…]+$/.test(w) && fichas.length) fichas[fichas.length - 1].w += w; else fichas.push({w, m}); }); });
      const grupos: {w: string; m: boolean}[][] = [];
      for (const f of fichas) { const g = grupos[grupos.length - 1]; if (!g || g.length >= 3 || (g.length >= 2 && (f.m || g.some((x) => x.m))) || /[.,:?!]$/.test(g[g.length - 1].w)) grupos.push([f]); else g.push(f); }
      const ini = inicios[k], fin = k + 1 < en.length ? inicios[k + 1] : escena.fin;
      const j = Math.min(grupos.length - 1, Math.floor(((t - ini) / Math.max(0.1, fin - ini)) * grupos.length));
      const t0 = ini + ((fin - ini) * j) / grupos.length;
      const golpe = interpolate(t - t0, [0, 0.08, 0.16], [0.6, 1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const est: React.CSSProperties = {position: 'absolute', left: 40, right: 40, top: '72%', transform: `translateY(-50%) scale(${golpe}) rotate(${(j % 2 ? 1 : -1) * 2}deg)`, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 104, lineHeight: 1.02, letterSpacing: 1};
      const capaG = (borde: boolean) => (
        <div style={est}>
          {grupos[j].map((f, i) => (
            <span key={i} style={{color: borde ? '#000' : f.m ? AMARILLO : BLANCO, WebkitTextStroke: borde ? '14px #000' : undefined, textShadow: borde ? '0 12px 28px rgba(0,0,0,0.8)' : undefined}}>
              {f.w.toUpperCase()}{i < grupos[j].length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
      );
      return (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          {capaG(true)}
          {capaG(false)}
        </AbsoluteFill>
      );
    }
    const pop = interpolate(t - inicios[k], [0, 0.12], [0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const trozos = String(en[k][1]).split(/(\*[^*]+\*)/).filter(Boolean);
    const estilo: React.CSSProperties = {
      position: 'absolute', left: horizontal ? 200 : 60, right: horizontal ? 200 : 60, top: horizontal ? '84%' : '73%',
      transform: `translateY(-50%) scale(${pop})`, textAlign: 'center', fontFamily, fontWeight: 900,
      fontSize: horizontal ? 54 : TAMANO, lineHeight: 1.12, letterSpacing: 1,
    };
    const capa = (borde: boolean) => (
      <div style={estilo}>
        {trozos.map((x, i) => {
          const marcada = x.startsWith('*');
          return (
            <span key={i} style={{color: borde ? '#000' : marcada ? AMARILLO : BLANCO, WebkitTextStroke: borde ? `${BORDE}px #000` : undefined,
              textShadow: borde ? '0 10px 24px rgba(0,0,0,0.75), 0 0 6px rgba(0,0,0,0.9)' : undefined}}>
              {(marcada ? x.slice(1, -1) : x).toUpperCase()}
            </span>
          );
        })}
      </div>
    );
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {capa(true)}
        {capa(false)}
      </AbsoluteFill>
    );
  }

  // En horizontal caben más palabras por línea
  const grupos = horizontal ? agruparPalabras(escena.palabras, 6, 34) : agruparPalabras(escena.palabras);
  if (grupos.length === 0) return null;

  // Grupo visible: desde su primera palabra hasta que empieza el siguiente
  let visible: PalabraTiempo[] | null = null;
  for (let g = 0; g < grupos.length; g++) {
    const desde = grupos[g][0].inicio - 0.08;
    const hasta =
      g + 1 < grupos.length
        ? grupos[g + 1][0].inicio - 0.08
        : Math.min(escena.fin, grupos[g][grupos[g].length - 1].fin + 0.9);
    if (t >= desde && t < hasta) {
      visible = grupos[g];
      break;
    }
  }
  if (!visible) return null;

  const entrada = interpolate(t - (visible[0].inicio - 0.08), [0, 0.12], [0.9, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderPalabras = (capa: 'borde' | 'relleno') =>
    visible!.map((p, i) => {
      const siguiente = visible![i + 1];
      const finReal = siguiente ? siguiente.inicio : p.fin;
      const activa = t >= p.inicio && t < Math.max(finReal, p.inicio + 0.12);
      const dt = t - p.inicio;
      const escala = activa
        ? interpolate(dt, [0, 0.09, 0.2], [1, 1.12, 1.06], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;
      const color = capa === 'borde' ? '#000' : activa ? AMARILLO : BLANCO;
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            margin: '0 16px',
            transform: `scale(${escala})`,
            color,
            WebkitTextStroke: capa === 'borde' ? `${BORDE}px #000` : undefined,
            textShadow:
              capa === 'borde' ? '0 10px 24px rgba(0,0,0,0.75), 0 0 6px rgba(0,0,0,0.9)' : undefined,
          }}
        >
          {p.texto.toUpperCase()}
        </span>
      );
    });

  const estiloBase: React.CSSProperties = {
    position: 'absolute',
    left: horizontal ? 200 : 60,
    right: horizontal ? 200 : 60,
    top: horizontal ? '84%' : '73%',
    transform: `translateY(-50%) scale(${entrada})`,
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    rowGap: 10,
    fontFamily,
    fontWeight: 900,
    fontSize: horizontal ? 54 : TAMANO,
    lineHeight: 1.12,
    textAlign: 'center',
    letterSpacing: 1,
  };

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={estiloBase}>{renderPalabras('borde')}</div>
      <div style={estiloBase}>{renderPalabras('relleno')}</div>
    </AbsoluteFill>
  );
};
