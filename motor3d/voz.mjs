// Motor 3D: voz (es-MX-JorgeNeural, tono -6 Hz: la unica voz del canal) + tiempos por palabra.
// Uso: node motor3d/voz.mjs <guion-auto.json> <salida_dir> [frases: "0" | "0-2"]
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {MsEdgeTTS, OUTPUT_FORMAT} from 'msedge-tts';
const [rutaGuion, dirSalida, rango] = process.argv.slice(2);
const salida = path.resolve(dirSalida || 'motor3d-trabajo');
fs.mkdirSync(salida, {recursive: true});
const g = JSON.parse(fs.readFileSync(rutaGuion, 'utf8'));
let frasesTexto = g.escenas.map((e) => (typeof e === 'string' ? e : e.texto));
if (rango) { const [a, b] = rango.split('-').map(Number); frasesTexto = frasesTexto.slice(a, (b ?? a) + 1); }
const UF = g.serie === 'urban-files';  // Urban Files: su voz de siempre, rapida (+50 %, igual que mexico/dibujado.mjs); la revision de UF acepta 20-75 s
const VOZ = 'es-MX-JorgeNeural', TONO = -6, PAUSA = 0.25; let VEL = UF ? 50 : 0;  // LQNS: VEL sube un poco solo si el video se pasaria de 50 s (la revision acepta 25-52 s)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chunk = (c) => (typeof c === 'string' ? c : Buffer.from(c).toString('utf8'));
async function sint(texto, destino, intento = 1) {
  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(VOZ, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {wordBoundaryEnabled: true});
    const {audioStream, metadataStream} = tts.toStream(esc(texto), {rate: `${VEL >= 0 ? "+" : ""}${VEL}%`, pitch: `${TONO}Hz`});
    const audio = [], palabras = [];
    metadataStream?.on('data', (c) => {
      try { for (const m of JSON.parse(chunk(c)).Metadata ?? []) if (m.Type === 'WordBoundary') palabras.push({texto: m.Data.text.Text, inicio: m.Data.Offset / 1e7, fin: (m.Data.Offset + m.Data.Duration) / 1e7}); } catch {}
    });
    await new Promise((ok, no) => { audioStream.on('data', (c) => audio.push(Buffer.from(c))); audioStream.on('error', no); audioStream.on('close', ok); });
    const buf = Buffer.concat(audio); if (buf.length < 2000) throw new Error('audio vacio');
    if (!palabras.length) throw new Error('sin tiempos de palabras');
    fs.writeFileSync(destino, buf); return palabras;
  } catch (e) { if (intento >= 4) throw e; await new Promise((r) => setTimeout(r, 2000 * intento)); return sint(texto, destino, intento + 1); }
}
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f]).toString());
const generar = async () => {
  let cursor = 0.3; const frases = [], lista = [];
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(PAUSA), path.join(salida, 'pausa.wav')]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.3', path.join(salida, 'ini.wav')]);
  lista.push('ini.wav');
  for (let i = 0; i < frasesTexto.length; i++) {
    const mp3 = path.join(salida, `f${i}.mp3`), wav = path.join(salida, `f${i}.wav`);
    const pal = await sint(frasesTexto[i], mp3);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3, '-ar', '24000', '-ac', '1', wav]);
    const d = dur(wav);
    frases.push({texto: frasesTexto[i], inicio: cursor, fin: cursor + d, palabras: pal.map((p) => ({texto: p.texto, inicio: cursor + p.inicio, fin: cursor + p.fin}))});
    cursor += d + PAUSA; lista.push(`f${i}.wav`, 'pausa.wav');
  }
  fs.writeFileSync(path.join(salida, 'lista.txt'), lista.map((f) => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(salida, 'lista.txt'), '-c:a', 'libmp3lame', '-b:a', '128k', path.join(salida, 'narracion.mp3')]);
  return {frases, total: dur(path.join(salida, 'narracion.mp3'))};
};
let {frases, total} = await generar();
if (process.env.VOZ_LARGO === '1') {  // video largo: 500-585 s (la revision del largo acepta 390-600), como agentes/largo-auto.mjs voz
  const OBJ = 540, MIN = 500, MAX = 585;
  for (let i = 0; i < 3 && (total < MIN || total > MAX); i++) {
    const nueva = Math.max(-20, Math.min(25, Math.round(((1 + VEL / 100) * (total / OBJ) - 1) * 100)));
    if (nueva === VEL) break;
    console.log(`voz del largo de ${total.toFixed(1)} s: se repite a ${nueva}% de velocidad`); VEL = nueva; ({frases, total} = await generar());
  }
} else if (!UF) for (const v of [10, 18]) {  // un guion largo se lee un poco mas rapido en vez de fallar la revision por duracion
  if (rango || total <= 49.5) break;
  console.log(`voz de ${total.toFixed(1)} s: se repite a +${v}% de velocidad`); VEL = v; ({frases, total} = await generar());
}
fs.writeFileSync(path.join(salida, 'tiempos.json'), JSON.stringify({duracion: total + 0.3, velocidad: VEL, frases}, null, 1));
console.log('voz ok', total.toFixed(2), 's,', frases.length, 'frases');
