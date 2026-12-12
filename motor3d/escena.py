# MOTOR 3D: arma el diorama del plan y renderiza los cuadros (EEVEE, CPU). Tambien guarda donde cae cada ancla en pantalla.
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
sc.eevee.taa_render_samples = int(plan.get('muestras', 24))
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
rnd = random.Random(plan.get('semilla', 7))
info = kit.MUNDOS[plan['mundo']](rnd)
piezas = {}
for p in plan['piezas']:
    loc = tuple(p.get('pos', (0, 0, 0)))
    if p.get('en') == 'asiento': loc = info['asiento']
    cls = kit.PIEZAS[p['tipo']]
    kw = {k: v for k, v in p.items() if k in ('escala', 'accion', 'alto')}
    o = cls(loc=loc, **kw); o.base_z = o.raiz.location.z; piezas[p.get('id', p['tipo'])] = o
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam
cam.data.dof.use_dof = True
foco = kit.vacio((0, 0, 1), nombre='foco'); cam.data.dof.focus_object = foco
def suave(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def mezcla(a, b, u): return Vector(a).lerp(Vector(b), u)
proy = {}
for f in range(F0, F1 + 1):
    t = (f - 1) / FPS
    toma = next((k for k in plan['tomas'] if k['desde'] <= t < k['hasta']), plan['tomas'][-1])
    u = suave((t - toma['desde']) / max(0.01, toma['hasta'] - toma['desde']))
    c = toma['camara']
    cam.location = mezcla(c['de'], c['a'], u)
    mira = mezcla(c['mira'], c.get('mira2', c['mira']), u)
    d = mira - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = c.get('lente', 40); cam.data.dof.aperture_fstop = c.get('fstop', 2.8)
    foco.location = mira
    for o in piezas.values(): o.animar(t)
    bpy.context.view_layer.update()
    pr = {}
    for pid, o in piezas.items():
        for nom, v in o.anclas.items():
            q = world_to_camera_view(sc, cam, v); pr[f'{pid}.{nom}'] = [round(q.x, 4), round(1 - q.y, 4), q.z > 0]
    proy[f] = pr
    sc.render.filepath = os.path.join(OUT, f'f_{f:05d}.png'); bpy.ops.render.render(write_still=True)
json.dump(proy, open(os.path.join(OUT, f'proy_{F0}_{F1}.json'), 'w'))
print('escena ok', F0, F1)
