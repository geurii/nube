// Voz del piloto (es-MX-JorgeNeural, la unica voz del canal) + tiempos por frase y por palabra. Uso: node voz-presa.mjs <salida_dir>
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {MsEdgeTTS, OUTPUT_FORMAT} from 'msedge-tts';
const salida = path.resolve(process.argv[2] || 'salida-trabajo');
fs.mkdirSync(salida, {recursive: true});
const guion = JSON.parse(fs.readFileSync(new URL('./guion-presa.json', import.meta.url), 'utf8'));
const VOZ = 'es-MX-JorgeNeural', TONO = -6, VEL = -2, PAUSA = 0.3;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chunk = (c) => (typeof c === 'string' ? c : Buffer.from(c).toString('utf8'));
async function sint(texto, destino, intento = 1) {
  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(VOZ, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {wordBoundaryEnabled: true});
    const {audioStream, metadataStream} = tts.toStream(esc(texto), {rate: `${VEL}%`, pitch: `${TONO}Hz`});
    const audio = [], palabras = [];
    metadataStream?.on('data', (c) => {
      try { for (const m of JSON.parse(chunk(c)).Metadata ?? []) if (m.Type === 'WordBoundary') palabras.push({texto: m.Data.text.Text, inicio: m.Data.Offset / 1e7, fin: (m.Data.Offset + m.Data.Duration) / 1e7}); } catch {}
    });
    await new Promise((ok, no) => { audioStream.on('data', (c) => audio.push(Buffer.from(c))); audioStream.on('error', no); audioStream.on('close', ok); });
    const buf = Buffer.concat(audio); if (buf.length < 2000) throw new Error('audio vacio');
    fs.writeFileSync(destino, buf); return palabras;
  } catch (e) { if (intento >= 3) throw e; await new Promise((r) => setTimeout(r, 1500 * intento)); return sint(texto, destino, intento + 1); }
}
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f]).toString());
let cursor = 0.35; const frases = [], lista = [];
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(PAUSA), path.join(salida, 'pausa.wav')]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.35', path.join(salida, 'ini.wav')]);
lista.push('ini.wav');
for (let i = 0; i < guion.frases.length; i++) {
  const mp3 = path.join(salida, `f${i}.mp3`), wav = path.join(salida, `f${i}.wav`);
  const pal = await sint(guion.frases[i], mp3);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3, '-ar', '24000', '-ac', '1', wav]);
  const d = dur(wav);
  // reparte las palabras sin marca (por si el servicio devuelve menos) sobre el audio real
  frases.push({texto: guion.frases[i], inicio: cursor, fin: cursor + d, palabras: pal.map((p) => ({texto: p.texto, inicio: cursor + p.inicio, fin: cursor + p.fin}))});
  cursor += d + PAUSA; lista.push(`f${i}.wav`); lista.push('pausa.wav');
}
fs.writeFileSync(path.join(salida, 'lista.txt'), lista.map((f) => `file '${f}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(salida, 'lista.txt'), '-c:a', 'libmp3lame', '-b:a', '128k', path.join(salida, 'narracion.mp3')]);
const total = dur(path.join(salida, 'narracion.mp3'));
fs.writeFileSync(path.join(salida, 'tiempos.json'), JSON.stringify({duracion: total + 0.4, frases}, null, 1));
console.log('voz ok', total.toFixed(2), 's,', frases.length, 'frases,', frases.reduce((a, f) => a + f.palabras.length, 0), 'palabras con marca');
