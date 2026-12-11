# PILOTO LQNS (aislado, no toca la fabrica). Escena 3D original: corte de una central electrica generica.
# Referencia observada SOLO en la portada del Reel (una imagen): diorama miniatura, formas simples y mate,
# sombras suaves, camara alta 3/4, cortes transversales, rotulo grande arriba.
import bpy, math, sys, random
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out = args[0] if args else '/tmp/piloto_'
frames = int(args[1]) if len(args) > 1 else 1
res_x, res_y = 540, 960
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 24
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = res_x, res_y
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.frame_start, sc.frame_end = 1, max(frames, 1)
sc.view_settings.view_transform = 'Standard'
sc.render.film_transparent = False

def mat(nombre, color, rough=0.55, alpha=1.0, emit=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def poner(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o

def cilindro(r, h, loc, m, v=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=v)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return poner(o, m)

def esfera(r, loc, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return poner(o, m)

def caja(sx, sy, sz, loc, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object
    o.scale = (sx/2, sy/2, sz/2); return poner(o, m)

M = {
 'suelo': mat('suelo', (0.34, 0.36, 0.40), .95), 'pasto': mat('pasto', (0.30, 0.55, 0.16), .9),
 'pasto2': mat('pasto2', (0.36, 0.62, 0.2), .9), 'arbol': mat('arbol', (0.10, 0.22, 0.10), .9),
 'rio': mat('rio', (0.1, 0.45, 0.85), .15), 'domo': mat('domo', (0.38, 0.45, 0.36), .8),
 'interior': mat('interior', (0.78, 0.8, 0.82), .9), 'vasija': mat('vasija', (0.35, 0.65, 0.8), .2, .55),
 'combustible': mat('comb', (1.0, 0.72, 0.1), .4, emit=1.2), 'barra': mat('barra', (0.06, 0.06, 0.07), .5),
 'amarillo': mat('amarillo', (0.95, 0.75, 0.1), .5), 'blanco': mat('blanco', (0.93, 0.94, 0.95), .5),
 'torre': mat('torre', (0.68, 0.66, 0.62), .95), 'tanque': mat('tanque', (0.1, 0.25, 0.7), .5),
 'verde': mat('verde', (0.2, 0.45, 0.25), .6), 'gris': mat('gris', (0.55, 0.57, 0.6), .6),
}
# suelo, pasto en franjas, rio
caja(40, 40, .2, (0, 0, -.1), M['suelo'])
for i in range(8):
    caja(40, 2.2, .06, (0, 6 + i*2.6, .02), M['pasto' if i % 2 == 0 else 'pasto2'])
caja(40, 1.6, .05, (0, 3.2, .03), M['rio'])
# arboles
random.seed(7)
for i in range(70):
    x = random.uniform(-16, 16); y = random.uniform(7, 24)
    esfera(random.uniform(.35, .55), (x, y, .45), M['arbol'])
# contencion: boveda con corte frontal (cilindro horizontal cortado por la mitad + frente abierto)
bpy.ops.mesh.primitive_cylinder_add(radius=3.0, depth=5.2, location=(-1.5, 0, 0), vertices=64)
dom = bpy.context.object; dom.rotation_euler = (math.pi/2, 0, 0); dom.name = 'domo'
bpy.ops.object.shade_smooth(); poner(dom, M['domo'])
# cortar con cajas (mitad inferior y frente) usando booleanos
def cortar(obj, loc, esc):
    bpy.ops.mesh.primitive_cube_add(location=loc); c = bpy.context.object; c.scale = esc
    mod = obj.modifiers.new('b', 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = c; mod.solver = 'EXACT'
    bpy.context.view_layer.objects.active = obj; bpy.ops.object.modifier_apply(modifier='b')
    bpy.data.objects.remove(c)
cortar(dom, (-1.5, 0, -4), (6, 6, 4))        # solo la mitad de arriba
cortar(dom, (-1.5, -5.0, 2), (6, 5.0, 6))    # corte longitudinal: se ve el interior desde -Y
dom.location.z = 0
# interior: mosaico de la cara cortada
caja(6.2, 5.2, .06, (-1.5, 0, 0.04), M['interior'])
# vasija del reactor + barras de combustible + barras de control
cilindro(.75, 2.6, (-1.5, -.2, 1.3), M['vasija'])
for dx in (-.35, 0, .35):
    cilindro(.09, 1.2, (-1.5 + dx, -.2, .95), M['combustible'], 16)
for dx in (-.3, .3):
    cilindro(.07, .9, (-1.5 + dx, -.2, 2.9), M['barra'], 16)
caja(1.1, .12, .1, (-1.5, -.2, 3.4), M['amarillo'])
# tanque a presion, generador y turbina (formas simples)
cilindro(.45, 2.4, (1.8, -.6, 1.2), M['blanco']); esfera(.45, (1.8, -.6, 2.4), M['blanco'])
caja(1.4, 1.0, .8, (3.6, -.4, .4), M['gris']); cilindro(.45, 1.2, (3.6, -.4, 1.1), M['verde'])
# torre de enfriamiento (lathe)
import bmesh
me = bpy.data.meshes.new('torre'); bm = bmesh.new()
perfil = [(2.7, 0), (2.2, 3), (1.6, 6), (1.5, 7.5), (1.75, 9.2), (1.85, 10)]
vs = []
for (r, z) in perfil:
    vs.append([bm.verts.new((r*math.cos(a*math.pi/24), r*math.sin(a*math.pi/24), z)) for a in range(48)])
for k in range(len(vs)-1):
    for a in range(48):
        bm.faces.new((vs[k][a], vs[k][(a+1) % 48], vs[k+1][(a+1) % 48], vs[k+1][a]))
bm.to_mesh(me); bm.free()
t = bpy.data.objects.new('torre', me); bpy.context.collection.objects.link(t); t.location = (8.5, 2.5, 0)
poner(t, M['torre']); t.data.polygons.foreach_set('use_smooth', [True]*len(t.data.polygons))
# vapor (esferas blancas suaves)
for i, (dz, r) in enumerate([(10.4, .9), (11.4, 1.1), (12.5, 1.3)]):
    esfera(r, (8.5 + i*.3, 2.5, dz), M['blanco'])
# tanque de agua azul (como el de la referencia, pero propio)
cilindro(.8, .9, (-9.5, 3, 4.2), M['tanque']); cilindro(.08, 3.8, (-9.5, 3, 1.9), M['gris'], 12)
# luz y cielo
bpy.ops.object.light_add(type='SUN', location=(5, -8, 12)); s = bpy.context.object
s.data.energy = 2.0; s.data.angle = math.radians(8); s.rotation_euler = (math.radians(50), 0, math.radians(30))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.5, .68, .9, 1); bg.inputs['Strength'].default_value = 0.55
# camara con recorrido (acercamiento + giro suave)
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 40
bpy.ops.object.empty_add(location=(-1.0, 0.4, 1.6)); foco = bpy.context.object
c = cam.constraints.new('TRACK_TO'); c.target = foco; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
for f in range(1, max(frames, 1)+1):
    t_ = (f-1)/max(frames-1, 1)
    ang = math.radians(-38 + 28*t_); d = 16 - 5*t_; h = 8 - 3*t_
    cam.location = (foco.location.x + d*math.sin(ang), foco.location.y - d*math.cos(ang), h)
    cam.keyframe_insert('location', frame=f)
sc.frame_end = max(frames, 1)
sc.render.filepath = out
if frames == 1:
    bpy.ops.render.render(write_still=True)
else:
    sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(animation=True)
