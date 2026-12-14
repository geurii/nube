# MOTOR 3D: pone sobre los cuadros 3D el lenguaje grafico de las referencias del dueno y arma el MP4 final (1080x1920).
#  - subtitulos arriba, palabra por palabra: lo ya dicho en blanco tenue, la palabra actual blanca dentro de un recuadro
#  - titular del gancho al empezar (no repite la voz), pildora oscura con la cifra cuando la voz dice el numero
#  - rotulos (pildora + punto de color) con linea guia hasta el objeto 3D (solo si el objeto esta en pantalla)
#  - pie pequeno "Ilustracion simplificada"; brillo suave y particulas de polvo
#  - voz + musica del canal muy baja (opcional), tamano final < 9,5 MB
# Uso: python componer.py <cuadros_dir> <tiempos.json> <plan.json> <narracion.mp3> <salida.mp4> [musica.mp3]
# Video largo (cuadros horizontales): sale 1920x1080 con los subtitulos abajo. Con SEGMENTO=1 solo arma el trozo de video (sin audio) de
# los cuadros de esa parte; la union de los trozos y el audio se hacen al final (motor3d/unir.sh).
import sys, json, glob, os, re, math, random, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, ImageEnhance
CU, TJ, PJ, MP3, MP4 = sys.argv[1:6]; MUSICA = sys.argv[6] if len(sys.argv) > 6 else ''
T = json.load(open(TJ)); P = json.load(open(PJ)); FPS = P.get('fps', 24)
AQUI = os.path.dirname(os.path.abspath(__file__))
FB, FS = os.path.join(AQUI, 'fuentes', 'Inter-Bold.otf'), os.path.join(AQUI, 'fuentes', 'Inter-SemiBold.otf')
proy = {}
for f in glob.glob(os.path.join(CU, 'proy_*.json')): proy.update(json.load(open(f)))
files = sorted(glob.glob(os.path.join(CU, 'f_*.png')))
w0, h0 = Image.open(files[0]).size
HORIZ = w0 > h0  # video largo 16:9
if HORIZ: W, H = (1920, 1080) if w0 >= 600 else (w0, h0)
else: W, H = (1080, 1920) if h0 >= 600 else (w0, h0)  # el video final es 1080x1920; las pruebas chicas se quedan en su tamano
UH = H * 1.68 if HORIZ else H  # tamano de letra y adornos: en 16:9 la letra se ve del mismo tamano que en el Short
SEGMENTO = os.environ.get('SEGMENTO') == '1'
F = lambda ruta, k: ImageFont.truetype(ruta, max(8, int(UH * k)))
fcap, fcif, frot, fpie, ftit = F(FS, 0.031), F(FB, 0.033), F(FB, 0.022), F(FS, 0.0135), F(FB, 0.052)
norm = lambda s: re.sub(r'[^\wáéíóúüñ%]', '', s.lower())
COL = {'azul': (64, 150, 255), 'cafe': (214, 150, 80), 'verde': (90, 210, 110), 'rojo': (255, 90, 80), 'amarillo': (255, 205, 60), 'naranja': (255, 150, 50)}
def momento(fr, palabra):
    if fr >= len(T['frases']): return None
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
    i0 = ((len(vis) - 1) // 4) * 4; blk = vis[i0:]  # como en la referencia: bloques cortos de hasta 4 palabras
    esp = d.textlength(' ', font=fcap); anchos = [d.textlength(p['texto'], font=fcap) for p in blk]
    total = sum(anchos) + esp * (len(blk) - 1)
    while total > W * 0.9 and len(blk) > 1:
        blk = blk[1:]; anchos = anchos[1:]; total = sum(anchos) + esp * (len(blk) - 1)
    x = (W - total) / 2; y = H * (0.855 if HORIZ else 0.235)
    for k, p in enumerate(blk):
        act = k == len(blk) - 1
        if act:
            pad = UH * 0.006; bx = [x - pad * 1.6, y - UH * 0.024, x + anchos[k] + pad * 1.6, y + UH * 0.022]
            d.rounded_rectangle(bx, radius=UH * 0.008, fill=(20, 30, 60, 90), outline=(90, 150, 255, 255), width=max(1, int(UH * 0.0018)))
            for cx, cy in ((bx[0], bx[1]), (bx[2], bx[1]), (bx[0], bx[3]), (bx[2], bx[3])):
                r = UH * 0.0028; d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255), outline=(90, 150, 255, 255))
        d.text((x, y), p['texto'], font=fcap, anchor='lm', fill=(255, 255, 255, 255 if act else 150), stroke_width=max(1, int(UH * 0.0015)), stroke_fill=(0, 0, 0, 120))
        x += anchos[k] + esp

def pildora(d, cx, cy, texto, font, al, punto=None):
    tw = d.textlength(texto, font=font); ph = font.size * 1.75; extra = font.size * 1.3 if punto else 0
    bw = tw + font.size * 1.4 + extra; cx = min(W - bw / 2 - W * 0.03, max(bw / 2 + W * 0.03, cx))
    bx = [cx - bw / 2, cy - ph / 2, cx + bw / 2, cy + ph / 2]
    d.rounded_rectangle(bx, radius=ph * 0.32, fill=(12, 14, 22, int(al * 0.82)), outline=(255, 255, 255, int(al * 0.22)), width=max(1, int(UH * 0.0012)))
    if punto:
        r = font.size * 0.36; px = bx[0] + font.size * 0.75 + r * 0.3
        d.ellipse([px - r, cy - r, px + r, cy + r], fill=punto + (al,))
    d.text((cx + extra / 2, cy), texto, font=font, anchor='mm', fill=(255, 255, 255, al))

_LT = None
def lineas_titulo(d):  # parte el titulo por ancho; si no cabe en 2 lineas, la letra se achica (el titulo NUNCA se corta)
    global ftit, _LT
    if _LT is not None: return _LT
    texto = P['titulo'].upper().split('\n')
    if len(texto) > 2: texto = [' '.join(texto)]
    for _ in range(12):
        out = []
        for ln in texto:
            cur = ''
            for w in ln.split():
                nxt = (cur + ' ' + w).strip()
                if cur and d.textlength(nxt, font=ftit) > W * 0.9: out.append(cur); cur = w
                else: cur = nxt
            if cur: out.append(cur)
        if len(out) <= 2 or ftit.size <= max(8, int(UH * 0.026)): break
        ftit = F(FB, ftit.size * 0.9 / UH)
    _LT = out[:2] if len(out) <= 2 else [' '.join(out[:len(out) // 2 + len(out) % 2]), ' '.join(out[len(out) // 2 + len(out) % 2:])]
    return _LT

def titulo(d, t):
    if not P.get('titulo') or len(T['frases']) < 2: return
    fin = T['frases'][0]['fin'] + 0.1
    if HORIZ: fin = min(fin, 3.6)  # en el largo el titulo entra y sale rapido: no tapa la escena
    if 0.15 <= t <= fin:
        # arriba del todo (en 9:16, encima de los subtitulos): asi nunca tapa una cara
        al = int(255 * max(0, min(1, (t - 0.15) / 0.2, (fin - t) / 0.25))); lt = lineas_titulo(d); y = H * (0.12 if HORIZ else 0.105)
        for ln in lt:
            d.text((W / 2, y), ln, font=ftit, anchor='mm', fill=(255, 214, 10, al), stroke_width=int(UH * 0.005), stroke_fill=(0, 0, 0, al)); y += ftit.size * 1.19

def cifras(d, t):
    for t0, c in cif:
        if t0 <= t <= t0 + 2.6:
            al = int(255 * max(0, min(1, (t - t0) / 0.15, (t0 + 2.6 - t) / 0.3))); pildora(d, W / 2, H * (0.68 if HORIZ else 0.70), c['texto'], fcif, al)

def toma_en(t): return next((k for k in P.get('tomas', []) if k['desde'] <= t < k['hasta']), None)

def rotulos(d, t, f):
    act = [(t0, r) for t0, r in rot if t0 <= t <= t0 + 2.4 and r['ancla'] in proy.get(str(f), {})]
    tm = toma_en(t)  # primer plano de una persona: su rotulo con el nombre caeria sobre la cara (nada tapa las caras): no se pone
    if tm and tm.get('camara') == 'cerca': act = [(t0, r) for t0, r in act if not (r['ancla'].split('.')[1].startswith('persona') and r['ancla'].split('.')[1] == tm.get('foco') and r['ancla'].split('.')[0] == tm.get('set'))]
    for n, (t0, r) in enumerate(act):
        al = int(255 * max(0, min(1, (t - t0) / 0.15, (t0 + 2.4 - t) / 0.3)))
        a = proy[str(f)][r['ancla']]; col = COL.get(r.get('color', 'azul'), COL['azul'])
        if not (a[2] and 0.03 < a[0] < 0.97 and ((0.08 < a[1] < 0.8) if HORIZ else (0.3 < a[1] < 0.95))): continue  # el objeto no esta a la vista: sin rotulo
        ax, ay = a[0] * W, a[1] * H
        if HORIZ: cx = min(W * 0.85, max(W * 0.15, ax + W * (-0.1 if ax > W / 2 else 0.1))); cy = min(H * 0.7, max(H * 0.15, ay + H * (0.13 + 0.1 * n)))
        else: cx = min(W * 0.8, max(W * 0.2, ax + W * (-0.14 if ax > W / 2 else 0.14))); cy = min(H * 0.86, max(H * 0.42, ay + H * (0.11 + 0.07 * n)))
        d.line([(cx, cy), (ax, ay)], fill=col + (al,), width=max(1, int(UH * 0.0022)))
        r_ = UH * 0.005; d.ellipse([ax - r_, ay - r_, ax + r_, ay + r_], fill=col + (al,), outline=(255, 255, 255, al))
        pildora(d, cx, cy, r['texto'], frot, al, punto=col)

rnd = random.Random(3)
polvo = [[rnd.random(), rnd.random(), rnd.uniform(0.6, 1.8), rnd.uniform(-0.01, 0.01), rnd.uniform(0.006, 0.02), rnd.random() * 6] for _ in range(40)]
def particulas(d, t):
    for x, y, s, vx, vy, ph in polvo:
        px = ((x + vx * t + 0.01 * math.sin(t + ph)) % 1) * W; py = ((y - vy * t) % 1) * H
        r = s * H / 960; a = int(90 + 70 * math.sin(t * 2 + ph))
        d.ellipse([px - r, py - r, px + r, py + r], fill=(255, 246, 210, a))

def acabado(im):
    im = ImageEnhance.Contrast(im).enhance(1.12); im = ImageEnhance.Color(im).enhance(1.15)
    br = im.convert('L').point(lambda v: 255 if v > 238 else 0)  # brillo suave solo en lo que de verdad brilla
    glow = Image.composite(im, Image.new('RGB', im.size), br).filter(ImageFilter.GaussianBlur(H * 0.008))
    return ImageChops.add(im, glow.point(lambda v: v * 0.3))

tmp = MP4 + '.cuadros'; os.makedirs(tmp, exist_ok=True); prev = None; difs = []
for fp in files:
    f = int(os.path.basename(fp)[2:7]); t = (f - 1) / FPS
    im = Image.open(fp).convert('RGB')
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
    im = acabado(im)
    sm = im.resize((54, 96)).convert('L')
    if prev is not None: difs.append(sum(abs(a - b) for a, b in zip(sm.tobytes(), prev.tobytes())) / (54 * 96))
    prev = sm
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    particulas(d, t); rotulos(d, t, f); cifras(d, t); titulo(d, t); subtitulo(d, t)
    if P.get('pie'): d.text((W / 2, H * 0.965), P['pie'], font=fpie, anchor='mm', fill=(235, 238, 242, 170))
    Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(os.path.join(tmp, f'c_{f:05d}.png'), compress_level=1)
primero = int(os.path.basename(files[0])[2:7]); dur = len(files) / FPS
if SEGMENTO:  # mismo codificador y ajustes en todas las partes: los trozos se unen sin recodificar
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-start_number', str(primero), '-i', os.path.join(tmp, 'c_%05d.png'),
                    '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-b:v', '2600k', '-maxrate', '3400k', '-bufsize', '5200k',
                    '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an', MP4], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print({'segmento': MP4, 'cuadros': len(files), 'desde': primero, 'mb': round(os.path.getsize(MP4) / 1048576, 2)}); sys.exit(0)
kbps = max(800, int(9.2 * 8 * 1024 / max(dur, 1)) - 140)  # cabe en 9,5 MB
audio = ['-ss', str((primero - 1) / FPS), '-i', MP3]
filtro = []
if MUSICA and os.path.exists(MUSICA):  # musica del canal muy baja bajo la voz
    audio += ['-stream_loop', '-1', '-i', MUSICA]
    filtro = ['-filter_complex', '[2:a]volume=0.10[m];[1:a][m]amix=inputs=2:duration=first:normalize=0[a]', '-map', '0:v', '-map', '[a]']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-start_number', str(primero), '-i', os.path.join(tmp, 'c_%05d.png'), *audio, *filtro,
                '-c:v', 'libx264', '-preset', 'medium', '-b:v', f'{kbps}k', '-maxrate', f'{int(kbps * 1.3)}k', '-bufsize', f'{kbps * 2}k', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '128k', '-shortest', MP4], check=True)
shutil.rmtree(tmp, ignore_errors=True)
rep = {'cuadros': len(files), 'ancho': W, 'alto': H, 'mb': round(os.path.getsize(MP4) / 1048576, 2), 'movimiento_medio': round(sum(difs) / max(1, len(difs)), 3), 'cuadros_quietos(<0.05)': sum(1 for x in difs if x < 0.05)}
json.dump(rep, open(MP4 + '.medidas.json', 'w'), indent=1); print(rep)
