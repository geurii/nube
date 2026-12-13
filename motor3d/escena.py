# MOTOR 3D: arma TODOS los escenarios del plan (uno por frase, cada uno en su set, lejos de los demas), y renderiza
# los cuadros pedidos con EEVEE (CPU). En cada cuadro solo se ve el set de la toma activa; la camara siempre se mueve.
# Guarda tambien donde cae cada ancla en pantalla (para las lineas de los rotulos).
# Uso: python escena.py -- <plan.json> <salida_dir> <cuadro_ini> <cuadro_fin> <ancho> <alto>
import bpy, sys, os, json, math, random
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
plan = json.load(open(A[0])); OUT = A[1]; F0, F1 = int(A[2]), int(A[3]); W, H = int(A[4]), int(A[5])
FPS = plan.get('fps', 24); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = int(plan.get('muestras', 8))
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
SEP = 300.0  # distancia entre sets
LUGARES = {'centro': (0, 0), 'derecha': (1.35, 0.9), 'izquierda': (-1.35, 1.0), 'fondo': (0.4, 2.6), 'delante': (0.7, -1.0)}  # el video es vertical: mejor en profundidad que a los lados
if W > H:  # video largo horizontal (16:9): hay espacio a los lados
    LUGARES.update({'derecha': (2.2, 0.5), 'izquierda': (-2.2, 0.6)})
SW = 24 * W / H  # ancho del sensor (la camara fija el alto del sensor en 24): 13,5 en vertical, 42,7 en horizontal

# cada parte arma SOLO los sets que va a dibujar (el video largo tiene ~100); cada set usa su propia semilla: se ve igual en todas las partes
def toma_de(t): return next((k for k in plan['tomas'] if k['desde'] <= t < k['hasta']), plan['tomas'][-1])
NECESARIOS = {toma_de((f - 1) / FPS)['set'] for f in range(F0, F1 + 1)}

sets = {}
for k, s in enumerate(plan['sets']):
    if s['id'] not in NECESARIOS: continue
    col = bpy.data.collections.new(s['id']); sc.collection.children.link(col)
    bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children[s['id']]
    rnd = random.Random(plan.get('semilla', 7) + k)
    random.seed(plan.get('semilla', 7) * 1000 + k * 10)  # lo que use el azar global (color del auto...) sale igual en todas las partes
    info = kit.MUNDOS[s['mundo']](rnd)
    O = Vector((k * SEP, 0, 0))
    for o in list(col.objects):
        if o.parent is None: o.location += O
    piezas = {}
    for j, p in enumerate(s['piezas']):
        random.seed(plan.get('semilla', 7) * 1000 + k * 10 + j + 1)
        cls = kit.PIEZAS[p['tipo']]
        args = {x: p[x] for x in ('accion', 'variante') if x in p}
        if p.get('ficha') and p['tipo'] == 'persona':  # Urban Files: el artista se arma con su ficha (personajes/uf-*.json)
            fp = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'personajes', os.path.basename(p['ficha']) + '.json')
            if os.path.exists(fp):
                args['ficha'] = json.load(open(fp))
        obj = cls(**args)
        dx, dy = LUGARES.get(p.get('lugar', 'centro'), (0, 0))
        esc = float(p.get('escala', 1.0))
        flota = cls.flota * esc if not info.get('sin_suelo') else max(cls.flota, 0.6) * esc
        obj.colocar(O + Vector((dx, dy, flota)), esc); piezas[p.get('id', p['tipo'])] = obj
    sets[s['id']] = {'col': col, 'info': info, 'piezas': piezas, 'O': O}
bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection
for sid, x in sets.items():  # cada set empieza su animacion cuando aparece por primera vez (el cohete despega al verse)
    x['t0'] = min((k['desde'] for k in plan['tomas'] if k['set'] == sid), default=0)
bpy.context.view_layer.update()

bpy.ops.object.light_add(type='SUN'); sol = bpy.context.object; sol.data.angle = math.radians(8)
relleno = kit.luz_relleno()
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.dof.use_dof = True; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 24
foco = kit.vacio((0, 0, 1), nombre='foco'); cam.data.dof.focus_object = foco

# tomas de camara (en unidades del tamano de lo que se enfoca): siempre en movimiento, cada una distinta
CAM = {
    'abierto': ((0.35, -3.3, 0.85), (0.2, -2.5, 0.6), 32, 4.0),
    'cerca': ((-0.55, -1.5, 0.22), (-0.35, -1.25, 0.18), 45, 2.2),
    'lado': ((1.7, -1.9, 0.4), (0.95, -2.3, 0.3), 38, 2.8),
    'picado': ((0.45, -2.0, 2.0), (0.25, -1.65, 1.3), 34, 3.2),
    'contra': ((-0.7, -1.9, -0.3), (-0.35, -1.7, -0.2), 30, 2.8),
    'orbita': None,
}

def suave(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)

def camara(toma, u):
    st = sets[toma['set']]; piezas = st['piezas']
    obj = piezas.get(toma.get('foco')) or next(iter(piezas.values()))
    C = obj.centro(); s = max(1.2, obj.alto * obj.escala)
    tipo = toma.get('camara', 'abierto')
    cara = tipo == 'cerca' and isinstance(obj, kit.Persona)
    if cara:  # primer plano de una persona: se encuadra la CARA entera (antes apuntaba al pecho y la cara salia cortada bajo los subtitulos)
        C = obj.cabeza.matrix_world @ Vector((0, 0, 0.26)); s = max(0.9, 0.95 * obj.alto * obj.escala)
    if tipo == 'abierto' and len(piezas) > 1:  # plano general: que quepan todas las piezas (el cuadro es angosto: 9:16)
        cs = [p.centro() for p in piezas.values()]; C = sum(cs, Vector()) / len(cs)
        ancho = max(abs(c.x - C.x) + p.alto * p.escala * 0.45 for c, p in zip(cs, piezas.values()))
        alto = max(abs(c.z - C.z) + p.alto * p.escala * 0.6 for c, p in zip(cs, piezas.values()))
        # distancia para que el ancho quepa en el angulo horizontal (lente 32, sensor vertical 24 -> 13,5 de ancho)
        s = max(s, ancho * 2.15 * (32 / SW) / 3.3, alto * 2.2 * (32 / 24) / 3.3)
    if tipo == 'orbita':
        a = math.radians(-40 + 55 * u); pos = C + Vector((math.sin(a) * 2.3 * s, -math.cos(a) * 2.3 * s, 0.5 * s)); lente, fst = 36, 2.8
    else:
        de, a_, lente, fst = CAM.get(tipo, CAM['abierto'])
        pos = C + Vector(de).lerp(Vector(a_), u) * s
    if not st['info'].get('sin_suelo'):
        pos.z = max(pos.z, st['O'].z + 0.3)
    mira = C + Vector((0, 0, 0.05 * s)) if tipo != 'contra' else C + Vector((0, 0, 0.15 * s))
    if cara: mira = C - Vector((0, 0, 0.04 * s))  # la cara queda un poco sobre el centro: lejos de los subtitulos y de la cifra
    return pos, mira, lente, fst

def png_completo(fp):
    try:
        with open(fp, 'rb') as h:
            h.seek(-12, 2); return h.read()[4:8] == b'IEND'
    except OSError:
        return False

proy = {}; ultimo = None
for f in range(F0, F1 + 1):
    t = (f - 1) / FPS
    toma = toma_de(t)
    st = sets[toma['set']]
    if ultimo != toma['set']:
        for sid, x in sets.items(): x['col'].hide_render = sid != toma['set']
        sc.world = st['info']['cielo']
        en, colr, rot = st['info']['sol']; sol.data.energy = en; sol.data.color = colr; sol.rotation_euler = tuple(math.radians(a) for a in rot)
        relleno.location = st['O'] + Vector((-4, -6, 6)); ultimo = toma['set']
    for o in st['piezas'].values(): o.animar(max(0.0, t - st['t0']) + plan.get('adelanto', 0.0))
    bpy.context.view_layer.update()
    u = suave((t - toma['desde']) / max(0.01, toma['hasta'] - toma['desde']))
    pos, mira, lente, fst = camara(toma, u)
    cam.location = pos; cam.rotation_euler = (mira - pos).to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = lente; cam.data.dof.aperture_fstop = fst; foco.location = mira
    bpy.context.view_layer.update()
    pr = {}
    for pid, o in st['piezas'].items():
        for nom, v in o.anclas.items():
            q = world_to_camera_view(sc, cam, v); pr[f"{toma['set']}.{pid}.{nom}"] = [round(q.x, 4), round(1 - q.y, 4), q.z > 0]
    proy[f] = pr
    fp = os.path.join(OUT, f'f_{f:05d}.png')
    if not png_completo(fp):  # en un reintento, los cuadros ya dibujados y completos no se repiten
        sc.render.filepath = fp; bpy.ops.render.render(write_still=True)
json.dump(proy, open(os.path.join(OUT, f'proy_{F0}_{F1}.json'), 'w'))
print('escena ok', F0, F1)
