# PILOTO LQNS #2 - "Como una presa enciende una ciudad". Escena 3D original (Blender/bpy, gratis), animada cuadro a cuadro.
# Uso: python escena_presa.py -- <carpeta_cuadros> <tiempos.json> [cuadro_ini] [cuadro_fin]
# Un solo mundo continuo; camara con 5 movimientos; accion fisica real: agua que cae por la tuberia, turbina que gira, generador que brilla, luces que se encienden.
import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
A = sys.argv[sys.argv.index('--')+1:]
OUT = A[0]; T = json.load(open(A[1]))
FPS = 24; W, H = 720, 1280
NF = int(math.ceil(T['duracion']*FPS))
f0 = int(A[2]) if len(A) > 2 else 1
f1 = int(A[3]) if len(A) > 3 else NF
S = [f['inicio'] for f in T['frases']]            # inicio de cada frase (s)
FIN = T['duracion']
B = [0.0, S[1]-0.05, S[2]-0.05, S[3]-0.05, S[4]-0.05, FIN+1]   # limites de las 5 tomas
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = int(A[4]) if len(A) > 4 else 20
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.fps = FPS; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'

def mat(n, c, r=.6, a=1.0, em=0.0, ec=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r
    if a < 1: b.inputs['Alpha'].default_value = a
    b.inputs['Emission Color'].default_value = (*(ec or c), 1); b.inputs['Emission Strength'].default_value = em
    return m
def poner(o, m): o.data.materials.clear(); o.data.materials.append(m); return o
def caja(sx, sy, sz, loc, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = (sx/2, sy/2, sz/2); return poner(o, m)
def cil(r, h, loc, m, v=40):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=v); o = bpy.context.object; bpy.ops.object.shade_smooth(); return poner(o, m)
def esf(r, loc, m, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.scale = esc; bpy.ops.object.shade_smooth(); return poner(o, m)
def tubo(p0, p1, r, m):
    p0 = Vector(p0); p1 = Vector(p1); d = p1-p0
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p0+p1)/2, vertices=28)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); bpy.ops.object.shade_smooth(); return poner(o, m)

M = dict(
 pasto=mat('pasto', (.26, .52, .16), .9), pasto2=mat('pasto2', (.33, .6, .2), .9), suelo=mat('suelo', (.48, .5, .52), .95),
 colina=mat('colina', (.3, .5, .22), .95), roca=mat('roca', (.45, .43, .4), .95), concreto=mat('concreto', (.78, .77, .74), .85),
 agua=mat('agua', (.05, .3, .7), .12, .95), arbol=mat('arbol', (.08, .22, .09), .9), tronco=mat('tronco', (.25, .16, .08), .9),
 tubo=mat('tubo', (.75, .85, .95), .08, .3), cristal=mat('cristal', (.7, .85, .95), .05, .16), gota=mat('gota', (.45, .75, 1.0), .05, 1.0, .8),
 rio=mat('rio', (.1, .5, .9), .1, 1.0, .25), espuma=mat('espuma', (.9, .97, 1), .3, 1.0, .6), puente=mat('puente', (.5, .35, .2), .85), palas=mat('palas', (.9, .55, .1), .35), eje=mat('eje', (.3, .3, .33), .3), gen=mat('gen', (.14, .5, .3), .35, 1.0, 0.0, (.3, 1, .6)),
 casa=mat('casa', (.88, .84, .76), .85), techo=mat('techo', (.55, .22, .16), .85), poste=mat('poste', (.3, .22, .15), .9), cable=mat('cable', (.05, .05, .06), .5),
)
# terreno, colinas y valle
caja(90, 90, .4, (0, 0, -.2), M['pasto'])
for i in range(10): caja(90, 3.0, .08, (0, -34+i*8, .02), M['pasto2'])
esf(1, (-17, 11, -1.6), M['colina'], (9, 19, 8)); esf(1, (17, 11, -1.6), M['colina'], (9, 19, 8)); esf(1, (0, 50, -4), M['colina'], (30, 9, 9))
caja(18, 1.7, 6.2, (0, 4.0, 2.9), M['concreto'])                       # muro de la presa
for bx in (-7, -3.5, 0, 3.5, 7): caja(.7, .7, 5.6, (bx, 3.0, 2.7), M['concreto'])
caja(18.4, 2.0, .35, (0, 4.0, 6.15), M['roca'])
caja(15.6, 16, 5.4, (0, 13, 2.5), M['agua'])                           # embalse
caja(15.6, 16, .02, (0, 13, 5.22), mat('brillo', (.1, .45, .9), .05, 1.0, .12))
# tuberia forzada: embalse -> turbina
TA = (0, 7.0, 4.3); TB = (0, 3.0, 4.3); TD = (0, -1.4, 1.2)
tubo(TA, TB, .42, M['tubo']); tubo(TB, TD, .42, M['tubo'])
for p in (TB, TD): esf(.42, p, M['tubo'])
# casa de maquinas con vidrio, turbina, eje y generador
caja(3.6, 3.6, 2.7, (0, -3, 1.35), M['cristal'])
caja(3.8, 3.8, .12, (0, -3, .06), M['concreto'])
turb = bpy.data.objects.new('turbina', None); bpy.context.collection.objects.link(turb); turb.location = (0, -3, 1.2)
cil(.35, .5, (0, -3, 1.2), M['eje'], 24).parent = turb
for k in range(8):
    a = k*math.pi/4; bpy.ops.mesh.primitive_cube_add(location=(0, -3, 1.2)); b = bpy.context.object
    b.scale = (.6, .07, .22); b.location = (.7*math.cos(a), -3+.7*math.sin(a), 1.2); b.rotation_euler = (0, 0, a+.5); poner(b, M['palas']); b.parent = turb
    b.matrix_parent_inverse = turb.matrix_world.inverted()
cil(.11, 2.0, (0, -3, 2.1), M['eje'], 16)
gen = cil(.85, 1.1, (0, -3, 3.4), M['gen'])
cil(.9, .12, (0, -3, 2.82), M['eje']); cil(.9, .12, (0, -3, 3.98), M['eje'])
# rios: uno entra al embalse, otro sale de la turbina y cruza el valle
import bmesh
def chaikin(pts, n=3):
    for _ in range(n):
        q = [pts[0]]
        for i in range(len(pts)-1):
            a, b = Vector(pts[i]), Vector(pts[i+1]); q += [a.lerp(b, .25), a.lerp(b, .75)]
        q.append(pts[-1]); pts = q
    return [Vector(p) for p in pts]
def cinta(pts, ancho, m, z=.08):
    P = chaikin([Vector((x, y, 0)) for x, y, _ in pts]); me = bpy.data.meshes.new('rio'); bm = bmesh.new(); izq = []; der = []
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); n = Vector((-d.y, d.x, 0))
        wv = ancho*(0.5 + 0.0*i); izq.append(bm.verts.new(p+n*wv/2*1.0+Vector((0, 0, z)))); der.append(bm.verts.new(p-n*wv/2+Vector((0, 0, z))))
    for i in range(len(P)-1): bm.faces.new((izq[i], izq[i+1], der[i+1], der[i]))
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('rio', me); bpy.context.collection.objects.link(o); poner(o, m); return P
RIO_ARR = [(0, 20.5, 0), (3, 26, 0), (-2, 31, 0), (2, 38, 0), (-1, 46, 0)]
RIO_ABA = [(1.2, -3.4, 0), (5, -4.8, 0), (6.8, -9, 0), (6.2, -14, 0), (8.2, -20, 0), (7.5, -28, 0), (9, -40, 0), (9, -60, 0)]
cinta(RIO_ARR, 4.2, M['rio'])
RIO_PTS = cinta(RIO_ABA, 3.0, M['rio'])
caja(5.2, 1.4, .25, (6.6, -17.2, .6), M['puente']); caja(5.2, .15, .6, (6.6, -16.6, .95), M['puente']); caja(5.2, .15, .6, (6.6, -17.8, .95), M['puente'])
# poste y cables hacia la ciudad
postes = [(0, -6.5), (0, -10.2), (0, -14.4)]
for (x, y) in postes:
    cil(.1, 3.6, (x, y, 1.8), M['poste'], 10); caja(1.8, .12, .12, (x, y, 3.5), M['poste'])
tubo((0, -3, 3.98), (0, postes[0][1], 3.5), .035, M['cable'])
for i in range(len(postes)-1):
    for dx in (-.7, .7): tubo((dx, postes[i][1], 3.5), (dx, postes[i+1][1], 3.5), .03, M['cable'])
# ciudad: casas con ventanas que se encienden
casas = []
for fila, y in enumerate((-9.2, -12.4, -15.6)):
    for col, x in enumerate((-10.5, -7, -3.5)):
        caja(2.4, 2.2, 1.7, (x, y, .85), M['casa']); caja(2.7, 2.5, .35, (x, y, 1.85), M['techo'])
        vm = mat(f'vent{fila}{col}', (1, .85, .45), .4, 1.0, 0.0, (1, .8, .35))
        caja(1.3, .06, .6, (x, y-1.12, 1.0), vm); caja(.5, .06, .9, (x+.8, y-1.12, .55), vm)
        casas.append((abs(x+3.5)*.1+fila*.5, vm))
casas.sort(key=lambda c: c[0])
# arboles (sin cubrir ciudad)
import random; random.seed(11)
n = 0
while n < 70:
    x = random.uniform(-26, 26); y = random.uniform(-30, 2)
    if abs(x) < 11 and -20 < y < -5: continue
    if abs(x) < 2.5: continue
    esf(random.uniform(.5, .85), (x, y, .9), M['arbol']); cil(.12, .6, (x, y, .3), M['tronco'], 8); n += 1
# gotas de agua que bajan por la tuberia
path = [Vector(TA), Vector(TB), Vector(TD)]
seg = [(path[i+1]-path[i]).length for i in range(2)]; LT = sum(seg)
NG = 16; gotas = []
for i in range(NG): gotas.append(esf(.27, (0, 0, -50), M['gota']))
def punto(u):
    u = max(0, min(LT, u))
    for i in range(2):
        if u <= seg[i]: return path[i].lerp(path[i+1], u/seg[i])
        u -= seg[i]
    return path[2]
NE = 22; espuma = [esf(.2, (0, 0, -50), M['espuma'], (1, 1.6, .35)) for i in range(NE)]
pr = [Vector((p.x, p.y, 0)) for p in RIO_PTS]; sr = [(pr[i+1]-pr[i]).length for i in range(len(pr)-1)]; LR = sum(sr)
def punto_rio(u):
    u = u % LR
    for i in range(len(sr)):
        if u <= sr[i]: return pr[i].lerp(pr[i+1], u/sr[i])
        u -= sr[i]
    return pr[-1]
# luz y cielo
bpy.ops.object.light_add(type='SUN'); sol = bpy.context.object; sol.data.energy = 1.5; sol.data.angle = math.radians(6)
sol.data.color = (1, .78, .55); sol.rotation_euler = (math.radians(52), 0, math.radians(35))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.32, .42, .7, 1); bg.inputs['Strength'].default_value = .45
# camara
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 38
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 5.6
PLAN = [  # (pos_ini, pos_fin, objetivo_ini, objetivo_fin)
 ((26, -15, 27), (18, -22, 19), (0, 9, 2.0), (0, 4, 2.0)),
 ((7, 13, 10), (6, -6, 5.5), (0, 4, 3.5), (0, -1.6, 1.6)),
 ((5.5, -9, 3.6), (2.8, -7, 2.9), (0, -3, 1.4), (0, -3, 1.5)),
 ((5, -9, 5.5), (4, -21, 5.0), (0, -3.2, 3.4), (-5.5, -12, 2.0)),
 ((0, -18, 5.5), (16, -44, 24), (0, -9, 2.2), (0, -3, 3)),
]
def ease(t): return t*t*(3-2*t)
def lerp(a, b, t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))
ANCLAS = dict(rio=(6.8, -9, .2), embalse=(0, 10, 5.3), tuberia=(0, 1.0, 2.9), turbina=(0, -3, 1.4), generador=(0, -3, 3.6), ciudad=(-7, -12.4, 1.8))
proy = {}
import os; os.makedirs(OUT, exist_ok=True)
for f in range(f0, f1+1):
    t = (f-1)/FPS
    k = max(i for i in range(5) if t >= B[i]); u = ease(min(1, max(0, (t-B[k])/(B[k+1]-B[k]))))
    p0, p1, g0, g1 = PLAN[k]; cam.location = lerp(p0, p1, u); tg = Vector(lerp(g0, g1, u))
    cam.rotation_euler = (tg-Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.dof.focus_distance = (tg-Vector(cam.location)).length
    # agua: empieza con la frase 1
    for i, g in enumerate(gotas):
        u_ = (t-S[1])*5.2 - i*(LT/NG)
        if t < S[1] or u_ < 0 or t > S[3]+1.5: g.location = (0, 0, -50)
        else:
            q = punto(u_ % (LT+2.0)); g.location = q if (u_ % (LT+2.0)) <= LT else (0, 0, -50)
    for i, e in enumerate(espuma):
        e.location = punto_rio(t*3.2 + i*(LR/NE)) + Vector((0, 0, .12)) if t >= S[2]+0.8 else (0, 0, -50)
    # turbina: gira desde la frase 2 y se acelera
    tt = max(0, t-S[2]); ang = 0.0 if tt <= 0 else (0.5*5.5*min(tt, 3)**2/3*1.0 + (6.5*max(0, tt-3)))
    turb.rotation_euler = (0, 0, ang)
    # generador brilla desde la frase 3
    gm = M['gen'].node_tree.nodes['Principled BSDF']; gm.inputs['Emission Strength'].default_value = 0 if t < S[3] else min(2.2, (t-S[3])*1.1)
    # luces: se encienden en orden desde el final de la frase 3
    t_luz = S[3] + (S[4]-S[3])*0.55
    for j, (orden, vm) in enumerate(casas):
        vm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0 if t < t_luz+j*0.17 else 9.0
    bpy.context.view_layer.update()
    # proyeccion de anclas a pantalla (para los rotulos con linea guia)
    proy[f] = {n: (lambda c: [round(c.x, 4), round(1-c.y, 4), c.z > 0])(world_to_camera_view(sc, cam, Vector(p))) for n, p in ANCLAS.items()}
    sc.render.filepath = os.path.join(OUT, f'f_{f:05d}.png'); bpy.ops.render.render(write_still=True)
    if f % 24 == 0: print('cuadro', f, '/', NF, flush=True)
json.dump(proy, open(os.path.join(OUT, f'proy_{f0}_{f1}.json'), 'w'))
