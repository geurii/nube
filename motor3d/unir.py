# MOTOR 3D, video largo: une los trozos de video (uno por parte, todos con los mismos ajustes) sin recodificar y les pone la voz
# y la musica del canal muy baja. Falla si falta algun trozo (un video incompleto nunca se publica).
# Uso: python unir.py <dir_trozos> <narracion.mp3> <salida.mp4> [musica.mp3] [partes_esperadas]
import sys, os, glob, subprocess
D, MP3, MP4 = sys.argv[1:4]
MUSICA = sys.argv[4] if len(sys.argv) > 4 else ''
N = int(sys.argv[5]) if len(sys.argv) > 5 else 0
trozos = sorted(glob.glob(os.path.join(D, '**', 'seg_*.mp4'), recursive=True), key=lambda f: int(os.path.basename(f)[4:-4]))
if not trozos or (N and len(trozos) != N):
    sys.exit(f'faltan trozos del video: hay {len(trozos)} de {N or "?"}')
lista = os.path.join(D, 'lista.txt')
with open(lista, 'w') as h:
    h.write(''.join(f"file '{os.path.abspath(f)}'\n" for f in trozos))
audio, mapa = ['-i', MP3], ['-map', '0:v', '-map', '1:a']
if MUSICA and os.path.exists(MUSICA):  # musica del canal muy baja bajo la voz (igual que en los Shorts)
    audio += ['-stream_loop', '-1', '-i', MUSICA]
    mapa = ['-filter_complex', '[2:a]volume=0.10[m];[1:a][m]amix=inputs=2:duration=first:normalize=0[a]', '-map', '0:v', '-map', '[a]']
os.makedirs(os.path.dirname(os.path.abspath(MP4)), exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, *audio, *mapa,
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', MP4], check=True)
print({'trozos': len(trozos), 'mb': round(os.path.getsize(MP4) / 1048576, 1)})
