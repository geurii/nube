# MOTOR 3D: pone sobre los cuadros 3D el lenguaje grafico de las referencias del dueno y arma el MP4.
#  - subtitulos arriba, palabra por palabra: lo ya dicho en blanco tenue, la palabra actual blanca dentro de un recuadro
#  - pildora oscura con la cifra cuando la voz dice el numero
#  - rotulos (pildora + punto de color) con linea guia hasta el objeto 3D
#  - pie pequeno "Ilustracion simplificada"; brillo suave (bloom) y particulas de polvo
# Uso: python componer.py <cuadros_dir> <tiempos.json> <plan.json> <narracion.mp3> <salida.mp4>
import sys, json, glob, os, re, math, random, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
CU, TJ, PJ, MP3, MP4 = sys.argv[1:6]
T = json.load(open(TJ)); P = json.load(open(PJ)); FPS = P.get('fps', 24)
AQUI = os.path.dirname(os.path.abspath(__file__))
FB, FS = os.path.join(AQUI, 'fuentes', 'Inter-Bold.otf'), os.path.join(AQUI, 'fuentes', 'Inter-SemiBold.otf')
proy = {}
for f in glob.glob(os.path.join(CU, 'proy_*.json')): proy.update(json.load(open(f)))
files = sorted(glob.glob(os.path.join(CU, 'f_*.png')))
W, H = Image.open(files[0]).size
F = lambda ruta, k: ImageFont.truetype(ruta, max(8, int(H * k)))
fcap, fcif, frot, fpie = F(FS, 0.031), F(FB, 0.033), F(FB, 0.022), F(FS, 0.0135)
norm = lambda s: re.sub(r'[^\wáéíóúüñ%]', '', s.lower())
COL = {'azul': (64, 150, 255), 'cafe': (214, 150, 80), 'verde': (90, 210, 110), 'rojo': (255, 90, 80), 'amarillo': (255, 205, 60), 'naranja': (255, 140, 40)}
def momento(fr, palabra):
    for p in T['frases'][fr]['palabras']:
        if norm(p['texto']) == norm(palabra) or norm(palabra) in norm(p['texto']): return p['inicio']
    return None
rot = [(momento(r['frase'], r['palabra']), r) for r in P.get('rotulos', [])]; rot = [x for x in rot if x[0] is not None]
cif = [(momento(c['frase'], c['palabra']), c) for c in P.get('cifras', [])]; cif = [x for x in cif if x[0] is not None]

def subtitulo(d, t):
    fr = next((f for f in T['frases'] if f['inicio'] - 0.05 <= t <= f['fin'] + 0.2), None)
    if not fr: return
    vis = [p for p in fr['palabras'] if p['inicio'] <= t]
    if not vis: return
    # como en la referencia: bloques cortos (maximo 4 palabras); al llenarse, empieza un bloque nuevo
    i0 = ((len(vis) - 1) // 4) * 4; blk = vis[i0:]
    esp = d.textlength(' ', font=fcap); anchos = [d.textlength(p['texto'], font=fcap) for p in blk]
    total = sum(anchos) + esp * (len(blk) - 1); x = (W - total) / 2; y = H * 0.235
    for k, p in enumerate(blk):
        act = k == len(blk) - 1
        if act:
            pad = H * 0.006; bx = [x - pad * 1.6, y - H * 0.024, x + anchos[k] + pad * 1.6, y + H * 0.022]
            d.rounded_rectangle(bx, radius=H * 0.008, fill=(20, 30, 60, 90), outline=(90, 150, 255, 255), width=max(1, int(H * 0.0018)))
            for cx, cy in ((bx[0], bx[1]), (bx[2], bx[1]), (bx[0], bx[3]), (bx[2], bx[3])):
                r = H * 0.0028; d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255), outline=(90, 150, 255, 255))
        d.text((x, y), p['texto'], font=fcap, anchor='lm', fill=(255, 255, 255, 255 if act else 150), stroke_width=max(1, int(H * 0.0012)), stroke_fill=(0, 0, 0, 90))
        x += anchos[k] + esp

def pildora(d, cx, cy, texto, font, al, punto=None):
    tw = d.textlength(texto, font=font); ph = font.size * 1.75; extra = font.size * 1.3 if punto else 0
    bw = tw + font.size * 1.4 + extra; bx = [cx - bw / 2, cy - ph / 2, cx + bw / 2, cy + ph / 2]
    d.rounded_rectangle(bx, radius=ph * 0.32, fill=(12, 14, 22, int(al * 0.82)), outline=(255, 255, 255, int(al * 0.22)), width=max(1, int(H * 0.0012)))
    if punto:
        r = font.size * 0.36; px = bx[0] + font.size * 0.75 + r * 0.3
        d.ellipse([px - r, cy - r, px + r, cy + r], fill=punto + (al,))
    d.text((cx + extra / 2, cy), texto, font=font, anchor='mm', fill=(255, 255, 255, al))
    return bx

def cifras(d, t):
    for t0, c in cif:
        if t0 <= t <= t0 + 2.6:
            al = int(255 * max(0, min(1, (t - t0) / 0.15, (t0 + 2.6 - t) / 0.3))); pildora(d, W / 2, H * 0.70, c['texto'], fcif, al)

def rotulos(d, t, f):
    act = [(t0, r) for t0, r in rot if t0 <= t <= t0 + 2.4]
    for n, (t0, r) in enumerate(act):
        al = int(255 * max(0, min(1, (t - t0) / 0.15, (t0 + 2.4 - t) / 0.3)))
        a = proy.get(str(f), {}).get(r['ancla']); col = COL.get(r.get('color', 'azul'), COL['azul'])
        if a and a[2] and 0.03 < a[0] < 0.97 and 0.05 < a[1] < 0.95:
            ax, ay = a[0] * W, a[1] * H
            # la pildora queda cerca de su objeto (abajo y hacia el centro), sin cruzar el cuadro ni chocar con otra
            cx = min(W * 0.8, max(W * 0.2, ax + W * (-0.14 if ax > W / 2 else 0.14))); cy = min(H * 0.86, max(H * 0.42, ay + H * (0.11 + 0.07 * n)))
            d.line([(cx, cy), (ax, ay)], fill=col + (al,), width=max(1, int(H * 0.0022)))
            r_ = H * 0.005; d.ellipse([ax - r_, ay - r_, ax + r_, ay + r_], fill=col + (al,), outline=(255, 255, 255, al))
        else:
            cx, cy = W / 2, H * (0.78 - 0.07 * n)
        pildora(d, cx, cy, r['texto'], frot, al, punto=col)

rnd = random.Random(3)
polvo = [[rnd.random(), rnd.random(), rnd.uniform(0.6, 1.8), rnd.uniform(-0.01, 0.01), rnd.uniform(0.006, 0.02), rnd.random() * 6] for _ in range(40)]
def particulas(d, t):
    for x, y, s, vx, vy, ph in polvo:
        px = ((x + vx * t + 0.01 * math.sin(t + ph)) % 1) * W; py = ((y - vy * t) % 1) * H
        r = s * H / 960; a = int(110 + 80 * math.sin(t * 2 + ph))
        d.ellipse([px - r, py - r, px + r, py + r], fill=(255, 246, 210, a))

def bloom(im):
    br = im.convert('L').point(lambda v: 255 if v > 238 else 0)  # solo lo que de verdad brilla (luces, ADN)
    glow = Image.composite(im, Image.new('RGB', im.size), br).filter(ImageFilter.GaussianBlur(H * 0.008))
    return ImageChops.add(im, glow.point(lambda v: v * 0.3))

tmp = MP4 + '.cuadros'; os.makedirs(tmp, exist_ok=True); prev = None; difs = []
for fp in files:
    f = int(os.path.basename(fp)[2:7]); t = (f - 1) / FPS
    im = bloom(Image.open(fp).convert('RGB'))
    sm = im.resize((54, 96)).convert('L')
    if prev is not None: difs.append(sum(abs(a - b) for a, b in zip(sm.tobytes(), prev.tobytes())) / (54 * 96))
    prev = sm
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    particulas(d, t); rotulos(d, t, f); cifras(d, t); subtitulo(d, t)
    if P.get('pie'): d.text((W / 2, H * 0.965), P['pie'], font=fpie, anchor='mm', fill=(235, 238, 242, 170))
    Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(os.path.join(tmp, f'c_{f:05d}.png'))
primero = int(os.path.basename(files[0])[2:7])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-start_number', str(primero), '-i', os.path.join(tmp, 'c_%05d.png'),
                '-ss', str((primero - 1) / FPS), '-i', MP3, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '128k', '-shortest', MP4], check=True)
rep = {'cuadros': len(files), 'ancho': W, 'alto': H, 'movimiento_medio': round(sum(difs) / max(1, len(difs)), 3), 'cuadros_quietos(<0.05)': sum(1 for x in difs if x < 0.05)}
json.dump(rep, open(MP4 + '.medidas.json', 'w'), indent=1); print(rep)
