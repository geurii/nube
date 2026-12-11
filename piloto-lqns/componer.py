# Compone subtitulos palabra a palabra, rotulos con linea guia, titulo y pie sobre los cuadros 3D y arma el MP4. Uso: python componer.py <cuadros> <tiempos.json> <narracion.mp3> <salida_dir>
import sys, json, glob, os, re, subprocess
from PIL import Image, ImageDraw, ImageFont
CU, TJ, MP3, OUT = sys.argv[1:5]
T = json.load(open(TJ)); G = json.load(open(os.path.join(os.path.dirname(__file__), 'guion-presa.json')))
FPS = 24; W, H = 1080, 1920
proy = {}
for f in glob.glob(os.path.join(CU, 'proy_*.json')): proy.update(json.load(open(f)))
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = lambda n: ImageFont.truetype(FB, n)
fcap, fpill, ftit, fpie = F(66), F(46), F(104), F(27)
AMAR = (255, 214, 10); BLANCO = (255, 255, 255)
norm = lambda s: re.sub(r'[^\wáéíóúüñ]', '', s.lower())
# disparadores de rotulos
trig = []
for r in G['rotulos']:
    fr = T['frases'][r['frase']]
    for p in fr['palabras']:
        if norm(p['texto']) == norm(r['palabra']): trig.append((p['inicio'], r)); break
COL = {'azul': (40, 130, 235), 'gris': (170, 178, 190), 'amarillo': (255, 214, 10)}
def texto(d, xy, s, font, fill, stroke=0, anchor='mm', alpha=255):
    d.text(xy, s, font=font, fill=fill + (alpha,), stroke_width=stroke, stroke_fill=(0, 0, 0, alpha), anchor=anchor)
def subtitulo(d, t):
    fr = next((f for f in T['frases'] if f['inicio']-0.05 <= t <= f['fin']+0.25), None)
    if not fr: return
    vis = [p for p in fr['palabras'] if p['inicio'] <= t]
    if not vis: return
    vis = vis[-8:]; act = len(vis)-1
    lineas, cur, w = [], [], 0
    for i, p in enumerate(vis):
        ww = d.textlength(p['texto']+' ', font=fcap)
        if w+ww > 860 and cur: lineas.append(cur); cur, w = [], 0
        cur.append((i, p['texto'])); w += ww
    lineas.append(cur)
    y = int(H*0.115)
    for ln in lineas[-2:]:
        total = sum(d.textlength(x+' ', font=fcap) for _, x in ln); x = (W-total)/2
        for i, x_ in ln:
            col = AMAR if i == act else BLANCO; al = 255 if i >= act-1 else 170
            texto(d, (x, y), x_, fcap, col, 7, 'lm', al); x += d.textlength(x_+' ', font=fcap)
        y += 82
DUR = 1.9
def rotulo(d, t, f):
    activos = [x for x in trig if x[0] <= t <= x[0]+DUR]
    for t0, r in activos:
        if True:
            al = int(255*min(1, (t-t0)/0.18, (t0+DUR-t)/0.3)); al = max(0, al); nivel = activos.index((t0, r))
            P = proy.get(str(f), {}).get(r['ancla']); s = r['texto']
            tw = d.textlength(s, font=fpill); bw, bh = tw+110, 92
            ax = (P[0]*W) if P else W/2; ay = (P[1]*H) if P else H*.5
            cx = min(max(ax, bw/2+40), W-bw/2-40); cy = H*0.68 - nivel*112
            if P and P[2] and 0 < P[0] < 1 and 0 < P[1] < 1:
                d.line([(cx, cy-bh/2), (ax, ay)], fill=(255, 255, 255, al), width=5); d.ellipse([ax-11, ay-11, ax+11, ay+11], fill=(255, 255, 255, al), outline=(0, 0, 0, al), width=3)
            lum = r['color'] == 'amarillo'
            d.rounded_rectangle([cx-bw/2, cy-bh/2, cx+bw/2, cy+bh/2], 30, fill=(AMAR+(al,)) if lum else (18, 20, 26, int(al*.86)), outline=(255, 255, 255, int(al*.35)), width=3)
            if not lum: d.ellipse([cx-bw/2+24, cy-13, cx-bw/2+50, cy+13], fill=COL[r['color']]+(al,))
            texto(d, (cx+(0 if lum else 18), cy), s, fpill, (0, 0, 0) if lum else BLANCO, 0, 'mm', al)
def titulo(d, t):
    t1 = T['frases'][1]['inicio']-0.25
    if 0.3 <= t <= t1:
        al = int(255*min(1, (t-0.3)/0.3, (t1-t)/0.3)); y = H*0.31
        for ln in G['titulo']:
            texto(d, (W/2, y), ln, ftit if len(ln) < 14 else F(72), AMAR, 12, 'mm', al); y += 118
os.makedirs(OUT, exist_ok=True); fr_dir = os.path.join(OUT, 'comp'); os.makedirs(fr_dir, exist_ok=True)
files = sorted(glob.glob(os.path.join(CU, 'f_*.png'))); prev = None; difs = []
for fp in files:
    f = int(os.path.basename(fp)[2:7]); t = (f-1)/FPS
    im = Image.open(fp).convert('RGB').resize((W, H), Image.LANCZOS)
    small = im.resize((108, 192)).convert('L')
    if prev is not None: difs.append(sum(abs(a-b) for a, b in zip(small.getdata(), prev.getdata()))/ (108*192))
    prev = small
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    titulo(d, t); rotulo(d, t, f); subtitulo(d, t)
    d.text((W/2, H*0.965), G['pie'], font=fpie, fill=(235, 238, 242, 200), stroke_width=3, stroke_fill=(0, 0, 0, 200), anchor='mm')
    Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(os.path.join(fr_dir, f'c_{f:05d}.png'))
mp4 = os.path.join(OUT, 'piloto-presa.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(fr_dir, 'c_%05d.png'), '-i', MP3, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-c:a', 'aac', '-b:a', '160k', '-shortest', mp4], check=True)
rep = {'cuadros': len(files), 'movimiento_medio': round(sum(difs)/max(1, len(difs)), 3), 'movimiento_minimo': round(min(difs), 3) if difs else None, 'cuadros_sin_movimiento(<0.05)': sum(1 for x in difs if x < 0.05)}
json.dump(rep, open(os.path.join(OUT, 'medidas.json'), 'w'), indent=1); print(rep)
