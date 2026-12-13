# MOTOR 3D de Lo Que No Sabias: kit de escenarios y piezas 3D (Blender, gratis) en el estilo de las referencias del dueno
# (piloto-lqns/FICHA-REFERENCIAS.md): diorama 3D estilizado, materiales lisos con brillo suave, luz calida, fondos con
# siluetas, personajes/animales/objetos con volumen que se MUEVEN (nunca una imagen fija con zoom).
# Todo se arma en el origen y luego se coloca: cada escenario vive en su propio "set" (coleccion) lejos de los demas,
# asi un video cambia de escenario en cada frase. Cada pieza tiene .animar(t), .anclas (para las lineas de los rotulos),
# .alto (para encuadrar) y .centro().
import bpy, math, random
from mathutils import Vector

_MATS = {}


def mat(nombre, color, rough=0.5, emision=0.0, alpha=1.0, coat=0.0, metal=0.0, mezcla=False):
    clave = (nombre, tuple(round(c, 3) for c in color), rough, emision, alpha, coat, metal, mezcla)
    if clave in _MATS:
        return _MATS[clave]
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    if emision:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emision
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        if mezcla:  # transparencia suave (haces de luz): sin el granulado del modo por puntos
            try:
                m.surface_render_method = 'BLENDED'
            except Exception:
                m.blend_method = 'BLEND'
        else:
            b.inputs['Transmission Weight'].default_value = 0.6
    _MATS[clave] = m
    return m


def mat_ruido(nombre, c1, c2, escala=3.0, corte=0.5, rough=0.5, borde=0.02, coat=0.0):
    """Material con manchas (Tierra, huevo moteado, arena...): ruido -> dos colores."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes.get('Principled BSDF'); b.inputs['Roughness'].default_value = rough
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = escala; tx.inputs['Detail'].default_value = 6
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = corte; cr.color_ramp.elements[0].color = (*c1, 1)
    cr.color_ramp.elements[1].position = corte + borde; cr.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tx.outputs['Fac'], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    return m


def _poner(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o


def esfera(r, loc, m, esc=(1, 1, 1), padre=None, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=max(8, seg // 2))
    o = bpy.context.object; o.scale = esc; bpy.ops.object.shade_smooth(); _poner(o, m)
    if padre: emparentar(o, padre)
    return o


def cilindro(r, h, loc, m, rot=(0, 0, 0), padre=None, v=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=v)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); _poner(o, m)
    if padre: emparentar(o, padre)
    return o


def caja(dim, loc, m, padre=None, rot=(0, 0, 0), bisel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object
    o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2); _poner(o, m)
    if bisel:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        mod = o.modifiers.new('bisel', 'BEVEL'); mod.width = bisel; mod.segments = 3
        bpy.ops.object.shade_smooth()
    if padre: emparentar(o, padre)
    return o


def toro(r1, r2, loc, m, rot=(0, 0, 0), padre=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=r1, minor_radius=r2, location=loc, rotation=rot, major_segments=40, minor_segments=14)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); _poner(o, m)
    if padre: emparentar(o, padre)
    return o


def vacio(loc, padre=None, nombre='pivote'):
    o = bpy.data.objects.new(nombre, None); bpy.context.collection.objects.link(o); o.location = loc
    if padre: emparentar(o, padre)
    return o


def emparentar(o, padre):
    # conserva la posicion en el mundo al emparentar (antes se actualizan las matrices: un vacio recien creado aun no las tiene)
    bpy.context.view_layer.update()
    mw = o.matrix_world.copy(); o.parent = padre; o.matrix_parent_inverse = padre.matrix_world.inverted(); o.matrix_world = mw


def capsula(p0, p1, r, m, padre=None):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    c = cilindro(r, d.length, (p0 + p1) / 2, m)
    c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = d.to_track_quat('Z', 'Y')
    a = esfera(r, p0, m, seg=20); b = esfera(r, p1, m, seg=20)
    for o in (c, a, b):
        if padre: emparentar(o, padre)
    return c, a, b


def suave(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)


class Pieza:
    alto = 1.5      # altura aproximada (para encuadrar)
    flota = 0.0     # altura a la que flota sobre el suelo (objetos que no se apoyan)

    def __init__(self):
        self.anclas = {}

    def colocar(self, loc, escala):
        self.raiz.location = loc; self.raiz.scale = (escala,) * 3; self.escala = escala; self.base = Vector(loc)

    def centro(self):
        return self.raiz.matrix_world @ Vector((0, 0, self.alto * 0.55))

    def ancla(self, nombre, local):
        self.anclas[nombre] = self.raiz.matrix_world @ Vector(local)

    def animar(self, t):
        pass


# ---------------------------------------------------------------- CIELOS (uno por escenario)
def cielo(arriba, horizonte, fuerza=0.55, estrellas=False):
    w = bpy.data.worlds.new('cielo'); w.use_nodes = True
    nt = w.node_tree; n = nt.nodes; n.clear()
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB')
    bg = n.new('ShaderNodeBackground'); out = n.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], cr.inputs[0])
    cr.color_ramp.elements[0].position = 0.45; cr.color_ramp.elements[0].color = (*horizonte, 1)
    cr.color_ramp.elements[1].position = 0.75; cr.color_ramp.elements[1].color = (*arriba, 1)
    col = cr.outputs[0]
    if estrellas:  # puntos brillantes sobre el fondo oscuro
        tx = n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = 420; tx.inputs['Detail'].default_value = 2
        st = n.new('ShaderNodeValToRGB'); st.color_ramp.elements[0].position = 0.72; st.color_ramp.elements[0].color = (0, 0, 0, 1)
        st.color_ramp.elements[1].position = 0.76; st.color_ramp.elements[1].color = (1, 1, 1, 1)
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'ADD'; mx.inputs[0].default_value = 1.0
        nt.links.new(tc.outputs['Generated'], tx.inputs['Vector']); nt.links.new(tx.outputs['Fac'], st.inputs[0])
        nt.links.new(cr.outputs[0], mx.inputs[6]); nt.links.new(st.outputs[0], mx.inputs[7]); col = mx.outputs[2]
    nt.links.new(col, bg.inputs['Color']); bg.inputs['Strength'].default_value = fuerza
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w


def suelo(radio, m, z=0.0):
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=radio, fill_type='NGON', location=(0, 0, z)); return _poner(bpy.context.object, m)


def luz_relleno(loc=(-4, -6, 6), energia=350, color=(0.75, 0.85, 1.0)):
    bpy.ops.object.light_add(type='AREA', location=loc); f = bpy.context.object
    f.data.energy = energia; f.data.size = 8; f.data.color = color
    f.rotation_euler = (math.radians(50), 0, math.radians(-35)); return f


def pino(x, y, alto, m_tronco, m_copa, rnd):
    cilindro(0.12 * alto / 4, alto, (x, y, alto / 2), m_tronco, v=10)
    n = rnd.randint(3, 4)
    for k in range(n):  # copa en capas, como los arboles de la referencia
        z = alto * (0.45 + 0.55 * k / n); r = alto * (0.42 - 0.3 * k / n)
        cilindro(r, alto * 0.28, (x, y, z), m_copa, v=10, r2=r * 0.15)


def palmera(x, y, alto, m_tronco, m_hoja, rnd):
    for k in range(6):
        cilindro(0.16 - k * 0.012, alto / 6, (x + 0.05 * k, y, alto / 12 + k * alto / 6), m_tronco, v=10)
    for k in range(7):
        a = k / 7 * math.tau + rnd.uniform(0, 0.4)
        o = esfera(0.9, (x + 0.3 + math.cos(a) * 0.75, y + math.sin(a) * 0.75, alto - 0.1), m_hoja, esc=(1.1, 0.28, 0.06), seg=16)
        o.rotation_euler = (0.35, -0.45, a)


def nube(x, y, z, m, rnd, tam=1.0):
    for k in range(5):
        esfera(tam * rnd.uniform(0.5, 0.9), (x + (k - 2) * 0.6 * tam, y + rnd.uniform(-0.3, 0.3), z + rnd.uniform(-0.1, 0.35) * tam), m, esc=(1.2, 1, 0.8), seg=20)


def anillo(rnd, n, dmin, dmax, f, abanico=1.25):
    for i in range(n):
        a = rnd.uniform(-abanico, abanico) + math.pi / 2; d = rnd.uniform(dmin, dmax)
        f(math.cos(a) * d, math.sin(a) * d)


# ---------------------------------------------------------------- ESCENARIOS
# cada funcion arma el escenario en el origen y devuelve: cielo, luz del sol (energia, color, giro) y la altura del suelo
def mundo_selva(rnd):
    w = cielo((0.35, 0.62, 0.95), (1.0, 0.72, 0.38))
    suelo(40, mat('musgo', (0.09, 0.26, 0.04), 0.85))
    tronco = mat('tronco', (0.2, 0.11, 0.05), 0.8)
    copas = [mat(f'copa{i}', c, 0.7) for i, c in enumerate([(0.02, 0.09, 0.03), (0.03, 0.13, 0.04), (0.015, 0.07, 0.035)])]
    hp = mat('hojapalma', (0.05, 0.3, 0.06), 0.5)
    anillo(rnd, 22, 9, 22, lambda x, y: pino(x, y, rnd.uniform(5, 10), tronco, rnd.choice(copas), rnd))
    anillo(rnd, 8, 6, 12, lambda x, y: palmera(x, y, rnd.uniform(3.5, 5.5), tronco, hp, rnd))
    helechos(rnd, mat('hoja', (0.08, 0.38, 0.05), 0.45, coat=0.4))
    rocas(rnd, 5)
    return {'cielo': w, 'sol': (2.6, (1.0, 0.88, 0.68), (52, 8, 38))}


def helechos(rnd, hoja, n=18):
    for i in range(n):
        x = rnd.uniform(-5, 5); y = rnd.uniform(-4.5, 3)
        if abs(x) < 2.2 and -2.8 < y < 1.5:
            continue
        for k in range(6):
            a = k / 6 * math.tau + rnd.uniform(0, .4)
            esfera(0.5, (x + math.cos(a) * 0.45, y + math.sin(a) * 0.45, 0.25), hoja, esc=(1.2, 0.22, 0.06), seg=14).rotation_euler = (0.5, 0, a)


def rocas(rnd, n, color=(0.38, 0.36, 0.33)):
    roca = mat('roca', color, 0.9)
    for i in range(n):
        x, y = rnd.uniform(-4.5, 4.5), rnd.uniform(-1, 4)
        if abs(x) < 2.0 and y < 1.5:
            continue
        esfera(rnd.uniform(.3, .6), (x, y, 0.1), roca, esc=(1.3, 1, .6), seg=14)


def mundo_campo(rnd):
    w = cielo((0.32, 0.6, 0.95), (0.85, 0.92, 1.0))
    suelo(40, mat('pasto', (0.18, 0.5, 0.08), 0.85))
    madera = mat('valla', (0.5, 0.3, 0.14), 0.7)
    for k in range(-7, 8):  # valla de madera al fondo (como la granja de la referencia)
        caja((0.12, 0.12, 1.0), (k * 0.9, 3.2, 0.5), madera)
    for z in (0.45, 0.8):
        caja((13.5, 0.08, 0.12), (0, 3.15, z), madera)
    colinas = mat('colina', (0.22, 0.55, 0.12), 0.9)
    for k in range(6):
        esfera(rnd.uniform(5, 9), (rnd.uniform(-18, 18), rnd.uniform(16, 26), -2.5), colinas, esc=(1.6, 1, 0.55), seg=24)
    blanco = mat('nube', (1, 1, 1), 0.9)
    for k in range(5):
        nube(rnd.uniform(-12, 12), rnd.uniform(18, 28), rnd.uniform(6, 10), blanco, rnd, rnd.uniform(1.2, 2.0))
    copas = [mat('copacampo', (0.1, 0.35, 0.08), 0.7)]
    anillo(rnd, 6, 12, 18, lambda x, y: pino(x, y, rnd.uniform(4, 6), mat('tronco', (0.2, 0.11, 0.05), 0.8), copas[0], rnd))
    return {'cielo': w, 'sol': (2.2, (1.0, 0.95, 0.85), (50, 6, 30))}


def mundo_ciudad(rnd):
    w = cielo((0.35, 0.6, 0.92), (0.95, 0.82, 0.7))
    suelo(40, mat('acera', (0.55, 0.55, 0.56), 0.8))
    caja((60, 3.2, 0.02), (0, 1.6, 0.01), mat('asfalto', (0.12, 0.12, 0.13), 0.7))
    linea = mat('linea', (1, 0.9, 0.3), 0.5)
    for k in range(-10, 11):
        caja((1.0, 0.12, 0.025), (k * 2.4, 1.6, 0.02), linea)
    colores = [(0.85, 0.55, 0.4), (0.55, 0.7, 0.85), (0.9, 0.82, 0.6), (0.6, 0.55, 0.75), (0.75, 0.8, 0.82), (0.85, 0.45, 0.4)]
    vidrio = mat('ventana', (0.75, 0.88, 1.0), 0.1, emision=0.25, coat=1)
    for k in range(-6, 7):  # fila de edificios con ventanas
        alto = rnd.uniform(4, 14); x = k * 3.3 + rnd.uniform(-0.3, 0.3); y = rnd.uniform(5.5, 8)
        caja((2.8, 2.8, alto), (x, y, alto / 2), mat('edificio', rnd.choice(colores), 0.7), bisel=0.08)
        for fz in range(1, int(alto / 1.3)):
            for fx in (-0.7, 0, 0.7):
                caja((0.42, 0.05, 0.6), (x + fx, y - 1.42, fz * 1.3), vidrio)
    poste = mat('poste', (0.2, 0.22, 0.25), 0.4, metal=0.6); foco = mat('farol', (1, 0.9, 0.6), 0.3, emision=3)
    for k in range(-3, 4):
        cilindro(0.06, 3, (k * 4.5, 3.6, 1.5), poste, v=10); esfera(0.18, (k * 4.5, 3.6, 3.05), foco, seg=14)
    arboles = mat('arbolciudad', (0.15, 0.45, 0.12), 0.7)
    for k in range(-4, 5):
        cilindro(0.08, 1.2, (k * 3.6 + 1.8, 4.2, 0.6), mat('tronco', (0.2, 0.11, 0.05), 0.8), v=10); esfera(0.65, (k * 3.6 + 1.8, 4.2, 1.6), arboles, seg=16)
    return {'cielo': w, 'sol': (2.2, (1.0, 0.9, 0.78), (48, 10, 25))}


def mundo_laboratorio(rnd):
    w = cielo((0.85, 0.9, 0.95), (0.85, 0.9, 0.95), 0.9)
    suelo(30, mat('baldosa', (0.62, 0.66, 0.7), 0.35, coat=0.5))
    pared = mat('pared', (0.38, 0.58, 0.7), 0.8)
    caja((24, 0.3, 9), (0, 4.0, 4.5), pared); caja((0.3, 14, 9), (-7.5, -1, 4.5), pared)
    mesa = mat('mesa', (0.92, 0.93, 0.95), 0.3, coat=0.6); pata = mat('pata', (0.3, 0.32, 0.36), 0.3, metal=0.7)
    for x0 in (-4.2, 4.2):
        caja((2.8, 1.2, 0.1), (x0, 2.6, 1.0), mesa, bisel=0.03)
        for dx in (-1.3, 1.3):
            caja((0.08, 0.08, 1.0), (x0 + dx, 2.6, 0.5), pata)
        for k, c in enumerate([(0.2, 0.9, 0.5), (0.95, 0.35, 0.6), (0.3, 0.6, 1.0)]):
            liq = mat('liquido', c, 0.1, emision=1.5)
            cilindro(0.16, 0.42, (x0 - 0.8 + k * 0.8, 2.6, 1.26), mat('vidrio', (0.9, 0.95, 1.0), 0.05, alpha=0.35), v=20)
            cilindro(0.14, 0.24, (x0 - 0.8 + k * 0.8, 2.6, 1.17), liq, v=20)
    estante = mat('estante', (0.85, 0.86, 0.9), 0.5)
    for z in (3.2, 4.2):
        caja((5, 0.5, 0.08), (0, 3.7, z), estante)
        for k in range(6):
            cilindro(0.15, 0.5, (-2 + k * 0.8, 3.7, z + 0.29), mat('frasco', rnd.choice([(0.3, 0.6, 1.0), (0.95, 0.6, 0.2), (0.4, 0.85, 0.5)]), 0.2, emision=0.6), v=16)
    luz = mat('lampara', (1, 1, 1), 0.2, emision=4)
    for x in (-3, 0, 3):
        caja((1.8, 0.5, 0.06), (x, 1, 6.2), luz)
    return {'cielo': w, 'sol': (1.4, (1.0, 0.98, 0.95), (40, 5, 20))}


def mundo_espacio(rnd):
    w = cielo((0.01, 0.01, 0.04), (0.04, 0.02, 0.1), 1.0, estrellas=True)
    tierra = mat_ruido('planetaLejano', (0.15, 0.35, 0.85), (0.25, 0.6, 0.25), escala=2.5, corte=0.52)
    esfera(9, (-16, 30, -6), tierra, seg=48)
    esfera(2.2, (14, 26, 8), mat_ruido('luna', (0.6, 0.6, 0.62), (0.45, 0.45, 0.48), escala=6, corte=0.5), seg=32)
    esfera(1.2, (-9, 22, 12), mat('planetaRojo', (0.85, 0.35, 0.2), 0.6), seg=24)
    toro(2.1, 0.06, (-9, 22, 12), mat('anillo', (0.9, 0.8, 0.6), 0.6), rot=(1.2, 0.2, 0))
    return {'cielo': w, 'sol': (3.5, (1.0, 0.97, 0.92), (35, 20, 60)), 'sin_suelo': True}


def mundo_oceano(rnd):
    w = cielo((0.1, 0.45, 0.75), (0.02, 0.12, 0.3), 0.8)
    suelo(40, mat_ruido('arenaMar', (0.55, 0.5, 0.38), (0.48, 0.44, 0.32), escala=4, corte=0.5, rough=0.9))
    alga = mat('alga', (0.1, 0.55, 0.3), 0.6); coral = [mat('coral', c, 0.6) for c in [(1, 0.45, 0.4), (1, 0.7, 0.3), (0.85, 0.4, 0.8)]]
    for k in range(26):
        x, y = rnd.uniform(-8, 8), rnd.uniform(-2, 7)
        if abs(x) < 2.2 and y < 2:
            continue
        for s in range(rnd.randint(3, 6)):
            esfera(0.18, (x + 0.05 * math.sin(s), y, 0.25 + s * 0.32), alga, esc=(0.6, 0.35, 1.2), seg=12)
    for k in range(10):
        x, y = rnd.uniform(-7, 7), rnd.uniform(0, 6)
        if abs(x) < 2.2 and y < 2:
            continue
        esfera(rnd.uniform(0.3, 0.6), (x, y, 0.25), rnd.choice(coral), esc=(1, 1, 1.3), seg=14)
    rocas(rnd, 6, (0.3, 0.33, 0.36))
    return {'cielo': w, 'sol': (1.6, (0.7, 0.9, 1.0), (60, 5, 20))}


def mundo_cielo(rnd):
    w = cielo((0.12, 0.38, 0.85), (0.55, 0.75, 0.98))
    blanco = mat('nube', (0.92, 0.94, 0.97), 0.9)
    for k in range(16):
        nube(rnd.uniform(-14, 14), rnd.uniform(-2, 20), rnd.uniform(-3.5, -1.2), blanco, rnd, rnd.uniform(1.2, 2.6))
    for k in range(6):
        nube(rnd.uniform(-14, 14), rnd.uniform(10, 24), rnd.uniform(2, 6), blanco, rnd, rnd.uniform(1, 1.8))
    return {'cielo': w, 'sol': (2.0, (1.0, 0.96, 0.88), (45, 10, 30)), 'sin_suelo': True}


def mundo_desierto(rnd):
    w = cielo((0.95, 0.55, 0.3), (1.0, 0.72, 0.42))
    arena = mat_ruido('arena', (0.85, 0.58, 0.3), (0.78, 0.5, 0.25), escala=3, corte=0.5, rough=0.9)
    suelo(40, arena)
    for k in range(10):
        esfera(rnd.uniform(4, 8), (rnd.uniform(-20, 20), rnd.uniform(10, 26), -2.8), arena, esc=(1.8, 1, 0.5), seg=24)
    cactus = mat('cactus', (0.25, 0.55, 0.22), 0.6)
    for k in range(7):
        x, y = rnd.uniform(-7, 7), rnd.uniform(1.5, 8)
        if abs(x) < 2.2 and y < 2.5:
            continue
        cilindro(0.22, 1.8, (x, y, 0.9), cactus, v=14); esfera(0.22, (x, y, 1.8), cactus, seg=14)
        capsula((x + 0.2, y, 1.0), (x + 0.55, y, 1.4), 0.12, cactus)
    rocas(rnd, 5, (0.65, 0.45, 0.32))
    return {'cielo': w, 'sol': (2.0, (1.0, 0.85, 0.6), (35, 10, 40))}


def mundo_montana(rnd):
    w = cielo((0.3, 0.55, 0.95), (0.85, 0.92, 1.0))
    nieve = mat('nieve', (0.95, 0.97, 1.0), 0.5)
    suelo(40, mat('nieveSuelo', (0.78, 0.82, 0.88), 0.6))
    roca = mat('montana', (0.42, 0.42, 0.48), 0.8)
    for k in range(7):
        x = rnd.uniform(-22, 22); y = rnd.uniform(14, 28); h = rnd.uniform(8, 16)
        cilindro(h * 0.7, h, (x, y, h / 2 - 0.5), roca, v=8, r2=0.2)
        cilindro(h * 0.27, h * 0.38, (x, y, h * 0.81 - 0.5), nieve, v=8, r2=0.1)
    copa = mat('pinonieve', (0.05, 0.25, 0.12), 0.7)
    anillo(rnd, 16, 7, 14, lambda x, y: pino(x, y, rnd.uniform(3, 6), mat('tronco', (0.2, 0.11, 0.05), 0.8), copa, rnd))
    return {'cielo': w, 'sol': (1.6, (1.0, 0.97, 0.92), (40, 10, 30))}


def mundo_casa(rnd):
    w = cielo((0.95, 0.9, 0.82), (0.95, 0.9, 0.82), 0.8)
    suelo(30, mat_ruido('madera', (0.55, 0.34, 0.18), (0.5, 0.3, 0.16), escala=8, corte=0.5, rough=0.5))
    pared = mat('paredCasa', (0.8, 0.62, 0.45), 0.85)
    caja((24, 0.3, 8), (0, 4.0, 4), pared); caja((0.3, 14, 8), (-7.5, -1, 4), pared)
    caja((2.6, 0.1, 2.2), (3.2, 3.84, 3.0), mat('ventanaLuz', (1, 0.95, 0.8), 0.3, emision=2.5))
    marco = mat('marco', (1, 1, 1), 0.5)
    caja((2.8, 0.14, 0.12), (3.2, 3.8, 4.15), marco); caja((2.8, 0.14, 0.12), (3.2, 3.8, 1.85), marco)
    sofa = mat('sofa', (0.3, 0.45, 0.7), 0.8)
    caja((3.4, 1.1, 0.6), (-3.5, 3.0, 0.45), sofa, bisel=0.15); caja((3.4, 0.35, 0.9), (-3.5, 3.45, 1.1), sofa, bisel=0.15)
    caja((1.6, 0.9, 0.08), (-3.5, 1.6, 0.55), mat('mesita', (0.4, 0.25, 0.14), 0.5), bisel=0.03)
    caja((5, 3, 0.02), (0, 0.5, 0.012), mat('alfombra', (0.75, 0.35, 0.3), 0.9))
    cilindro(0.05, 1.8, (5.5, 3.0, 0.9), mat('pie', (0.2, 0.2, 0.2), 0.4, metal=0.5), v=10)
    cilindro(0.35, 0.4, (5.5, 3.0, 1.9), mat('pantalla', (1, 0.9, 0.7), 0.4, emision=2), v=20, r2=0.2)
    planta = mat('planta', (0.15, 0.5, 0.15), 0.6)
    cilindro(0.3, 0.5, (-6.4, 2.8, 0.25), mat('maceta', (0.8, 0.45, 0.3), 0.6), v=16)
    for k in range(6):
        esfera(0.45, (-6.4 + 0.25 * math.cos(k), 2.8 + 0.25 * math.sin(k), 0.9 + 0.12 * k), planta, esc=(0.5, 0.25, 1), seg=12).rotation_euler = (0.4, 0, k)
    return {'cielo': w, 'sol': (1.5, (1.0, 0.9, 0.75), (45, 8, 25))}


def _foco_escena(loc, objetivo, color, energia=1800, angulo=28, sombra=False):
    # los focos de color no proyectan sombra (cada sombra de foco hace el dibujo varias veces mas lento); la luz frontal si
    bpy.ops.object.light_add(type='SPOT', location=loc); f = bpy.context.object
    f.data.energy = energia; f.data.color = color; f.data.spot_size = math.radians(angulo); f.data.spot_blend = 0.35
    f.data.use_shadow = sombra
    d = Vector(objetivo) - Vector(loc); f.rotation_mode = 'QUATERNION'; f.rotation_quaternion = d.to_track_quat('-Z', 'Y')
    return f


def _publico(rnd, n, xr, yr, z0, colores, brazos=0.35):
    """Siluetas de publico (sin caras ni rasgos): cuerpos y cabezas oscuros, algunos con el brazo arriba y la luz del celular."""
    luz = mat('celular', (0.85, 0.92, 1.0), 0.3, emision=4.0)
    for _ in range(n):
        x = rnd.uniform(*xr); y = rnd.uniform(*yr); h = rnd.uniform(0.85, 1.05)
        m = mat('publico', rnd.choice(colores), 0.9)
        capsula((x, y, z0 + 0.35 * h), (x, y, z0 + 1.15 * h), 0.2, m)
        esfera(0.15, (x, y, z0 + 1.48 * h), m, seg=12)
        if rnd.random() < brazos:
            sx = rnd.choice((-1, 1)); capsula((x + 0.17 * sx, y, z0 + 1.25 * h), (x + 0.3 * sx, y - 0.05, z0 + 1.9 * h), 0.05, m)
            if rnd.random() < 0.6:
                caja((0.06, 0.02, 0.11), (x + 0.31 * sx, y - 0.08, z0 + 1.98 * h), luz)


def mundo_escenario(rnd):
    """Tarima de concierto de noche: pantalla LED, estructura con focos de colores, bocinas y publico abajo (Urban Files)."""
    w = cielo((0.01, 0.006, 0.03), (0.05, 0.02, 0.09), 0.35)
    suelo(60, mat('foso', (0.03, 0.03, 0.04), 0.8), z=-0.75)
    caja((16, 8, 0.75), (0, 2.4, -0.375), mat('tarima', (0.05, 0.05, 0.06), 0.25, coat=0.8))
    borde = mat('bordeLed', (0.2, 0.5, 1.0), 0.3, emision=3.5)
    caja((16, 0.05, 0.06), (0, -1.6, 0.0), borde)
    pantalla = mat_ruido('pantallaLed', (0.35, 0.05, 0.55), (0.05, 0.3, 0.9), escala=2.2, corte=0.45, borde=0.25, rough=0.4)
    nt = pantalla.node_tree; bsdf = nt.nodes.get('Principled BSDF')
    rampa = [x for x in nt.nodes if x.type == 'VALTORGB'][0]
    nt.links.new(rampa.outputs[0], bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 2.2
    caja((12, 0.2, 5.5), (0, 5.8, 3.2), pantalla)
    metal = mat('truss', (0.25, 0.26, 0.28), 0.35, metal=0.8)
    for x in (-6.5, 6.5):
        caja((0.25, 0.25, 7.5), (x, 1.5, 3.75), metal)
    caja((13.25, 0.25, 0.25), (0, 1.5, 7.5), metal)
    bocina = mat('bocina', (0.04, 0.04, 0.05), 0.6); cono = mat('cono', (0.12, 0.12, 0.13), 0.4)
    for x in (-5.0, 5.0):
        caja((1.4, 1.1, 2.6), (x, 2.2, 1.3), bocina, bisel=0.04)
        for z in (0.7, 1.9):
            cilindro(0.42, 0.05, (x, 1.63, z), cono, rot=(math.pi / 2, 0, 0), v=24)
    colores_luz = [(1.0, 0.2, 0.7), (0.2, 0.5, 1.0), (0.6, 0.2, 1.0), (1.0, 0.6, 0.15)]
    haz = [mat('haz', c, 0.5, emision=0.6, alpha=0.1, mezcla=True) for c in colores_luz]
    for i, x in enumerate((-5.0, -2.5, 0.0, 2.5, 5.0)):
        c = colores_luz[i % 4]
        cilindro(0.18, 0.35, (x, 1.5, 7.2), metal, v=12)
        _foco_escena((x, 1.0, 7.1), (x * 0.25, 0.2, 0.0), c, energia=2200, angulo=26, sombra=x == 0.0)  # el del centro da la sombra bajo el artista
        cono_luz = cilindro(0.15, 7.0, (x * 0.62, 0.6, 3.6), haz[i % 4], v=20, r2=1.1)
        d = Vector((x * 0.25, 0.2, 0.0)) - Vector((x, 1.0, 7.1)); cono_luz.rotation_mode = 'QUATERNION'; cono_luz.rotation_quaternion = d.to_track_quat('-Z', 'Y')
    _foco_escena((0, -7, 5), (0, 0, 1.4), (1.0, 0.93, 0.85), energia=2600, angulo=30, sombra=True)  # luz frontal: las caras siempre se ven
    _publico(rnd, 80, (-7, 7), (-9.5, -2.2), -0.75, [(0.03, 0.03, 0.05), (0.05, 0.04, 0.07), (0.02, 0.02, 0.03)])
    return {'cielo': w, 'sol': (0.5, (0.6, 0.6, 1.0), (55, 0, 20))}


def mundo_estudio(rnd):
    """Estudio de grabacion: paneles acusticos, luz morada/azul, consola con botones y microfono a un lado (Urban Files)."""
    w = cielo((0.05, 0.035, 0.05), (0.05, 0.035, 0.05), 0.5)
    suelo(30, mat_ruido('maderaEstudio', (0.22, 0.13, 0.07), (0.18, 0.1, 0.05), escala=8, corte=0.5, rough=0.45))
    pared = mat('paredEstudio', (0.06, 0.06, 0.08), 0.9)
    caja((24, 0.3, 8), (0, 4.0, 4), pared); caja((0.3, 14, 8), (-7.5, -1, 4), pared)
    p1 = mat('panelA', (0.1, 0.1, 0.13), 0.95); p2 = mat('panelB', (0.22, 0.08, 0.3), 0.95)
    for i, x in enumerate(range(-6, 7)):
        for j, z in enumerate((1.2, 2.4, 3.6)):
            caja((0.95, 0.12, 1.0), (x * 1.05, 3.8, z), p1 if (i + j) % 2 else p2, bisel=0.05)
    led = mat('ledEstudio', (0.55, 0.2, 1.0), 0.3, emision=5.0)
    caja((24, 0.05, 0.06), (0, 3.7, 4.5), led); caja((24, 0.05, 0.06), (0, 3.7, 0.25), mat('ledAzul', (0.15, 0.45, 1.0), 0.3, emision=5.0))
    consola = mat('consola', (0.08, 0.08, 0.09), 0.4, coat=0.5)
    caja((3.6, 1.3, 0.9), (2.6, 1.9, 0.45), consola, bisel=0.04)
    caja((3.6, 1.3, 0.12), (2.6, 1.85, 0.95), consola, rot=(-0.25, 0, 0))
    botones = [mat('boton', c, 0.3, emision=3.0) for c in ((1, 0.3, 0.3), (0.3, 1, 0.5), (0.3, 0.6, 1), (1, 0.8, 0.2))]
    for i in range(14):
        for j in range(4):
            caja((0.08, 0.08, 0.03), (1.05 + i * 0.22, 1.45 + j * 0.25, 1.0 + 0.06 * j), botones[(i + j) % 4])
    caja((0.6, 0.5, 0.8), (1.2, 2.3, 1.4), mat('monitor', (0.05, 0.05, 0.06), 0.5), bisel=0.03)
    caja((0.6, 0.5, 0.8), (4.0, 2.3, 1.4), mat('monitor', (0.05, 0.05, 0.06), 0.5), bisel=0.03)
    for x in (1.2, 4.0):
        cilindro(0.18, 0.04, (x, 2.04, 1.3), mat('cono', (0.12, 0.12, 0.13), 0.4), rot=(math.pi / 2, 0, 0), v=20)
    pie = mat('pieMic', (0.15, 0.15, 0.16), 0.3, metal=0.8)
    cilindro(0.02, 1.6, (-1.6, 0.6, 0.8), pie, v=10); cilindro(0.25, 0.03, (-1.6, 0.6, 0.02), pie, v=20)
    esfera(0.09, (-1.6, 0.6, 1.7), mat('micro', (0.7, 0.7, 0.72), 0.25, metal=0.9), (1, 1, 1.5), seg=16)
    toro(0.16, 0.012, (-1.6, 0.4, 1.72), pie, rot=(math.pi / 2, 0, 0))
    cilindro(0.155, 0.005, (-1.6, 0.4, 1.72), mat('filtroPop', (0.1, 0.1, 0.1), 0.6, alpha=0.4), rot=(math.pi / 2, 0, 0), v=24)
    _foco_escena((-3, -5, 4), (0, 0, 1.4), (1.0, 0.85, 0.8), energia=1500, angulo=35, sombra=True)
    _foco_escena((4, 1, 5), (0, 0.5, 1), (0.55, 0.3, 1.0), energia=1200, angulo=45)
    return {'cielo': w, 'sol': (0.6, (0.8, 0.7, 1.0), (50, 10, 30))}


MUNDOS = {'selva': mundo_selva, 'campo': mundo_campo, 'ciudad': mundo_ciudad, 'laboratorio': mundo_laboratorio, 'espacio': mundo_espacio,
          'oceano': mundo_oceano, 'cielo': mundo_cielo, 'desierto': mundo_desierto, 'montana': mundo_montana, 'casa': mundo_casa,
          'escenario': mundo_escenario, 'estudio': mundo_estudio}


# ---------------------------------------------------------------- PERSONAJES
def _hexc(h):
    """Color de ficha '#rrggbb' (sRGB) -> lineal (lo que espera Blender): asi la piel sale del tono real de la ficha."""
    h = str(h).lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


PIELES = [(0.93, 0.72, 0.58), (0.78, 0.55, 0.38), (0.55, 0.36, 0.22), (0.98, 0.8, 0.68)]
ROPAS = [(0.2, 0.45, 0.85), (0.85, 0.3, 0.3), (0.25, 0.65, 0.4), (0.95, 0.7, 0.2), (0.55, 0.35, 0.75), (0.15, 0.55, 0.7)]  # con color: la ropa blanca se veia como un maniqui
PELOS = [(0.08, 0.05, 0.03), (0.25, 0.14, 0.06), (0.05, 0.05, 0.05), (0.45, 0.3, 0.15)]


class Persona(Pieza):
    """Persona estilizada (sin parecido con nadie real). Acciones: hablar, caminar, senalar, sorpresa, saltar, correr.
    Cejas oscuras SIEMPRE; nada le tapa la cara."""
    alto = 1.95

    def __init__(self, accion='hablar', variante=0, traje=None, rnd=None, ficha=None):
        super().__init__(); self.accion = accion
        rr = random.Random(variante)
        b = (ficha or {}).get('busto', {}) if isinstance(ficha, dict) else {}
        self.ficha = b
        c_piel = _hexc(b['piel'][4]) if len(b.get('piel', [])) >= 5 else PIELES[variante % len(PIELES)]
        piel = mat('piel', c_piel, 0.55, coat=0.15)
        c_ropa = tuple(max(x, 0.045) for x in _hexc(b['uniforme'][2])) if len(b.get('uniforme', [])) >= 3 else (traje or ROPAS[rr.randrange(len(ROPAS))])
        ropa = mat('ropa', c_ropa, 0.7); pant = mat('pantalon', rr.choice([(0.15, 0.2, 0.35), (0.25, 0.25, 0.28), (0.35, 0.28, 0.2)]) if not b else (0.1, 0.13, 0.22), 0.75)
        lp = b.get('peloMujer' if b.get('mujer') else 'peloColor') or []
        c_pelo = tuple(max(x, 0.03) for x in _hexc(lp[min(2, len(lp) - 1)])) if lp else PELOS[rr.randrange(len(PELOS))]
        pelo = mat('pelo', c_pelo, 0.6); negro = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        c_ceja = (0.06, 0.04, 0.03)
        if b.get('cejaColor'):
            cc = tuple(x / 255 for x in b['cejaColor'][:3])
            if 0.3 * cc[0] + 0.59 * cc[1] + 0.11 * cc[2] < 0.2:
                c_ceja = tuple(max(x, 0.02) for x in cc)   # cejas oscuras SIEMPRE: una ceja clara de la ficha se ignora
        brillo = mat('brillo', (1, 1, 1), 0.2, emision=2.0); ceja = mat('cejaOscura', c_ceja, 0.7); zap = mat('zapato', (0.12, 0.1, 0.1), 0.5)
        self.raiz = vacio((0, 0, 0), nombre='persona'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0.9), r, 'cuerpo'); c = self.cuerpo
        capsula((0, 0, 0.98), (0, 0, 1.32), 0.25, ropa, c)
        self.piernas = []
        for sx in (-1, 1):
            h = vacio((sx * 0.13, 0, 0.88), r, 'cadera')
            capsula((sx * 0.13, 0, 0.86), (sx * 0.13, 0, 0.16), 0.095, pant, h)
            esfera(0.11, (sx * 0.13, -0.07, 0.07), zap, (1, 1.6, 0.7), h, seg=16)
            self.piernas.append(h)
        self.cabeza = vacio((0, 0, 1.5), c, 'cabeza'); k = self.cabeza
        cilindro(0.08, 0.14, (0, 0, 1.52), piel, padre=k, v=14)
        cara = b.get('cara') or {}
        ca = max(0.9, min(1.1, float(cara.get('ancho', 1)))); cz = max(0.9, min(1.1, float(cara.get('alto', 1))))
        esfera(0.28, (0, 0, 1.76), piel, (ca, 1, cz), padre=k)
        estilo = (b.get('peinado') if b.get('mujer') else b.get('pelo')) or 'corto'
        if estilo == 'rapado':
            esfera(0.287, (0, 0.03, 1.8), mat('peloRapado', c_pelo, 0.95), (1.0 * ca, 1.0, 0.8), k)
        elif estilo != 'calvo':
            esfera(0.295, (0, 0.05, 1.82), pelo, (1.02 * ca, 1.0, 0.82), k)  # pelo: cubre arriba y atras, la cara queda libre
        if b:
            self._rasgos_ficha(b, k, piel, pelo, c_piel, c_pelo, estilo)
        self.ojos = []
        blanco_ojo = mat('blancoOjo', (0.97, 0.97, 0.97), 0.2, coat=0.6)
        for sx in (-1, 1):
            esfera(0.065, (sx * 0.1, -0.235, 1.77), blanco_ojo, (1, 0.5, 1.15), k, seg=16)
            o = esfera(0.04, (sx * 0.1, -0.268, 1.765), negro, padre=k, seg=16); self.ojos.append(o)
            esfera(0.012, (sx * 0.1 + 0.014, -0.305, 1.785), brillo, padre=k, seg=10)
            esfera(0.055, (sx * 0.1, -0.25, 1.86), ceja, (1.3, 0.35, 0.3), k, seg=12)
        esfera(0.04, (0, -0.28, 1.71), piel, padre=k, seg=14)
        con_barba = b.get('barba') in ('llena', 'perfilada', 'fina', 'sombra')
        c_boca = (0.55, 0.2, 0.22) if b.get('labios') else (0.35, 0.08, 0.08)
        self.boca = esfera(0.045, (0, -0.272 if con_barba else -0.255, 1.635), mat('boca', (0.13, 0.03, 0.03) if con_barba else c_boca, 0.4), (1.15 if con_barba else 1.3, 0.4, 0.3 if con_barba else 0.35), k, seg=14)
        self.brazos = []
        for sx in (-1, 1):
            h = vacio((sx * 0.31, 0, 1.3), c, 'hombro')
            if b:
                capsula((sx * 0.31, 0, 1.3), (sx * 0.335, 0, 1.1), 0.08, ropa, h)
                capsula((sx * 0.335, 0, 1.1), (sx * 0.37, 0, 0.86), 0.066, self._m_tatu if b.get('tatuajes') else piel, h)
            else:
                capsula((sx * 0.31, 0, 1.3), (sx * 0.37, 0, 0.86), 0.075, ropa, h)
            esfera(0.08, (sx * 0.38, 0, 0.8), piel, padre=h, seg=16)
            self.brazos.append((h, sx))

    def _rasgos_ficha(self, b, k, piel, pelo, c_piel, c_pelo, estilo):
        """Rasgos de la ficha del artista (Urban Files). Nada le tapa la cara salvo las gafas que el artista usa de verdad."""
        rnd = random.Random(7)
        metal = mat('plata' if b.get('plata') else 'oro', (0.86, 0.87, 0.9) if b.get('plata') else (1.0, 0.76, 0.33), 0.22, metal=1.0)
        tinta = (c_piel[0] * 0.28, c_piel[1] * 0.28, c_piel[2] * 0.33)
        self._m_tatu = mat_ruido('tatuaje', tinta, c_piel, escala=7.0, corte=0.42, borde=0.04, rough=0.55)
        if estilo in ('rizado', 'rizoCorto', 'ondulado'):
            for _ in range(16 if estilo == 'rizado' else 10):
                a = rnd.uniform(0, 2 * math.pi); e = rnd.uniform(0.45, 1.35)
                pos = (0.27 * math.cos(a) * math.cos(e), 0.05 + 0.27 * math.sin(a) * math.cos(e), 1.84 + 0.2 * math.sin(e))
                if pos[1] < -0.12 and pos[2] < 1.98:
                    continue  # nunca sobre la frente ni la cara
                esfera(0.075, pos, pelo, padre=k, seg=12)
        if estilo == 'locsAtras':
            for i in range(7):
                x = -0.18 + i * 0.06
                capsula((x, 0.2, 1.86), (x * 1.3, 0.3, 1.38 + 0.04 * (i % 2)), 0.032, pelo, k)
        if b.get('mujer'):
            if estilo in ('liso', 'ondulado'):
                esfera(0.3, (0, 0.13, 1.6), pelo, (1.06, 0.55, 1.35), k)
            if estilo == 'cola':
                capsula((0, 0.3, 1.86), (0, 0.38, 1.5), 0.07, pelo, k)
        barba = b.get('barba')
        if barba in ('llena', 'perfilada', 'fina', 'sombra'):
            c_b = tuple(c_piel[i] * 0.55 + c_pelo[i] * 0.45 for i in range(3)) if barba == 'sombra' else c_pelo
            esc = {'llena': (1.06, 0.9, 0.52), 'perfilada': (1.05, 0.88, 0.45), 'fina': (1.04, 0.87, 0.4), 'sombra': (1.04, 0.87, 0.48)}[barba]
            esfera(0.24, (0, -0.05, 1.6), mat('barba', tuple(max(x, 0.035) for x in c_b), 0.9), esc, k, seg=24)
        for sx in (-1, 1):  # orejas
            esfera(0.06, (sx * 0.27, 0.0, 1.75), piel, (0.5, 1.0, 1.3), k, seg=12)
            if b.get('aretes'):
                esfera(0.024, (sx * 0.29, -0.01, 1.67), mat('arete', (0.86, 0.87, 0.9) if b.get('aretesPlata') else (1.0, 0.76, 0.33), 0.2, metal=1.0), padre=k, seg=10)
        if b.get('gafas') == 'oscuras':
            vid = mat('gafas', (0.02, 0.02, 0.03), 0.08, coat=1.0)
            for sx in (-1, 1):
                cilindro(0.075, 0.02, (sx * 0.1, -0.285, 1.775), vid, rot=(math.pi / 2, 0, 0), padre=k, v=24)
            caja((0.07, 0.015, 0.015), (0, -0.29, 1.79), vid, padre=k)
        if b.get('gorro'):
            cc = b.get('capColor') or ['#111111'] * 3
            gm = mat('gorra', tuple(max(x, 0.04) for x in _hexc(cc[min(2, len(cc) - 1)])), 0.6)
            esfera(0.3, (0, 0.03, 1.85), gm, (1.04, 1.04, 0.72), k)
            caja((0.34, 0.24, 0.025), (0, -0.33, 1.925), gm, padre=k, rot=(-0.12, 0, 0), bisel=0.01)
        if b.get('capucha'):
            esfera(0.37, (0, 0.16, 1.76), mat('capucha', tuple(max(x, 0.045) for x in _hexc((b.get('uniforme') or ['#222222'] * 3)[2])), 0.8), (1.0, 0.9, 1.02), k)
        if b.get('cadena'):
            toro(0.215, 0.02 if b.get('cadena') == 'cubana' else 0.013, (0, -0.125, 1.45), metal, rot=(0.9, 0, 0), padre=self.cuerpo)
            if b.get('colgante'):
                esfera(0.04, (0, -0.27, 1.2), metal, (1, 0.5, 1.25), self.cuerpo, seg=14)
        if b.get('tatuCuello'):
            cilindro(0.083, 0.1, (0, 0, 1.53), self._m_tatu, padre=k, v=14)

    def brazo(self, i, arriba, adelante=0.0):
        h, sx = self.brazos[i]
        h.rotation_euler = (-adelante, -sx * arriba, 0)  # sube por fuera (hacia el lado): nunca cruza la cara

    def animar(self, t):
        a = self.accion; habla = a in ('hablar', 'senalar')
        self.cabeza.rotation_euler = (0.05 * math.sin(t * 1.7), 0, 0.12 * math.sin(t * 0.8))
        self.boca.scale = (1.3, 0.4, 0.35 + (0.5 * abs(math.sin(t * 9)) if habla else 0.0) + (0.9 if a == 'sorpresa' else 0))
        parp = (t % 3.1) < 0.12
        for o in self.ojos:
            o.scale = (1, 1, 0.15 if parp else 1)
        z = 0.0; y = 0.0
        if a in ('caminar', 'correr'):
            v = 7 if a == 'correr' else 4.5; amp = 0.6 if a == 'correr' else 0.4
            for i, (h, sx) in enumerate(self.brazos):
                h.rotation_euler = (amp * math.sin(t * v + i * math.pi), -sx * 0.08, 0)
            for i, h in enumerate(self.piernas):
                h.rotation_euler = (-amp * math.sin(t * v + i * math.pi), 0, 0)
            z = 0.04 * abs(math.sin(t * v)); y = -0.25 * t * (1.8 if a == 'correr' else 1)
        elif a == 'sorpresa':
            for i in range(2):
                self.brazo(i, 2.5 * suave(t / 0.5))
            z = 0.12 * abs(math.sin(t * 3))
        elif a == 'saltar':
            for i in range(2):
                self.brazo(i, 2.6)
            z = 0.55 * abs(math.sin(t * 2.6))
        elif a == 'senalar':
            self.brazo(1, 1.5 * suave((t - 0.3) / 0.5), 0.5); self.brazo(0, 0.15 + 0.05 * math.sin(t * 2))
        else:  # hablar: gesto con una mano
            self.brazo(0, 0.12); self.brazo(1, 0.6 + 0.35 * math.sin(t * 2.3), 0.4)
        self.cuerpo.rotation_euler = (0, 0.03 * math.sin(t * 1.4), 0)
        self.raiz.location = self.base + Vector((0, y * self.escala, z * self.escala))
        self.ancla('cabeza', (0.3, 0, 1.85)); self.ancla('cuerpo', (0.2, -0.2, 1.1))


class Mono(Pieza):
    """Macaco sentado: se rasca la cabeza, parpadea, mueve la cola y respira."""
    alto = 2.1

    def __init__(self, accion='rascar', **_):
        super().__init__(); self.accion = accion
        piel = mat('pelomono', (0.42, 0.27, 0.15), 0.75); pecho = mat('pecho', (0.72, 0.55, 0.4), 0.8)
        cara = mat('caramono', (0.86, 0.52, 0.47), 0.45, coat=0.2); ojo = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        brillo = mat('brillo', (1, 1, 1), 0.2, emision=2.0); ceja = mat('ceja', (0.12, 0.07, 0.04), 0.7)
        self.raiz = vacio((0, 0, 0), nombre='mono'); r = self.raiz
        esfera(0.55, (0, 0, 0.75), piel, (1, 0.85, 1.15), r)
        esfera(0.4, (0, -0.25, 0.7), pecho, (0.95, 0.6, 1.1), r)
        for sx in (-1, 1):
            esfera(0.3, (sx * 0.32, -0.25, 0.32), piel, (1, 1.4, 0.8), r)
            esfera(0.14, (sx * 0.3, -0.62, 0.15), cara, (1, 1.5, 0.6), r)
        self.cabeza = vacio((0, -0.05, 1.38), r, 'cabeza'); c = self.cabeza
        esfera(0.42, (0, -0.05, 1.72), piel, (1, 0.95, 0.95), c)
        esfera(0.3, (0, -0.32, 1.66), cara, (1, 0.45, 0.95), c)
        esfera(0.17, (0, -0.44, 1.52), cara, (1.05, 0.8, 0.7), c)
        esfera(0.025, (0.04, -0.57, 1.55), ojo, padre=c); esfera(0.025, (-0.04, -0.57, 1.55), ojo, padre=c)
        self.ojos = []
        for sx in (-1, 1):
            o = esfera(0.07, (sx * 0.12, -0.5, 1.74), ojo, padre=c); self.ojos.append(o)
            esfera(0.022, (sx * 0.12 + 0.03, -0.565, 1.77), brillo, padre=c)
            esfera(0.09, (sx * 0.13, -0.47, 1.85), ceja, (1.1, 0.35, 0.3), c)
            esfera(0.13, (sx * 0.43, -0.02, 1.76), cara, (0.45, 1, 1), c)
        self.brazos = []; self.antebrazos = []
        for sx in (-1, 1):  # brazo con codo: asi se rasca de verdad junto a la oreja (antes parecia saludar)
            h = vacio((sx * 0.46, -0.08, 1.15), r, 'hombro')
            capsula((sx * 0.46, -0.08, 1.15), (sx * 0.47, -0.14, 0.76), 0.12, piel, h)
            e = vacio((sx * 0.47, -0.14, 0.76), h, 'codo')
            capsula((sx * 0.47, -0.14, 0.76), (sx * 0.5, -0.2, 0.42), 0.11, piel, e)
            esfera(0.12, (sx * 0.5, -0.24, 0.36), cara, (1, 1.2, 0.8), e)
            self.brazos.append(h); self.antebrazos.append(e)
        self.cola = []
        for k in range(6):
            p = vacio((0, 0.45 + k * 0.12, 0.35 + k * 0.05), r, 'cola'); esfera(0.08 - k * 0.006, (0, 0.45 + k * 0.12, 0.35 + k * 0.05), piel, padre=p)
            self.cola.append((p, p.location.x))

    def animar(self, t):
        self.cabeza.rotation_euler = (0.08 * math.sin(t * 0.9), 0, 0.18 * math.sin(t * 1.3))
        sube = suave((t - 0.6) / 0.8) if self.accion == 'rascar' else 0
        # hombro hacia arriba y afuera, codo doblado: la mano queda junto a la oreja y rasca (vaiven corto y rapido)
        self.brazos[0].rotation_euler = (0, 2.48 * sube, 0)
        self.antebrazos[0].rotation_euler = (0, 1.3 * sube + 0.16 * sube * math.sin(t * 9), 0)
        self.brazos[1].rotation_euler = (0.1 * math.sin(t * 1.1), 0, 0)
        parp = (t % 2.7) < 0.12
        for o in self.ojos:
            o.scale = (1, 1, 0.12 if parp else 1)
        for k, (p, x0) in enumerate(self.cola):
            p.location.x = x0 + 0.03 * k * math.sin(t * 2.2 - k * 0.5)
        self.raiz.location = self.base + Vector((0, 0, 0.015 * math.sin(t * 2.2)))
        self.ancla('cabeza', (0.43, -0.07, 1.76)); self.ancla('cuerpo', (0, -0.2, 0.8))


class Gallina(Pieza):
    """Gallina que picotea el suelo y mueve la cola."""
    alto = 1.3

    def __init__(self, **_):
        super().__init__()
        blanco = mat('plumas', (0.97, 0.95, 0.92), 0.7); rojo = mat('cresta', (0.9, 0.12, 0.1), 0.5); ama = mat('pico', (1, 0.7, 0.1), 0.4)
        ojo = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        self.raiz = vacio((0, 0, 0), nombre='gallina'); r = self.raiz
        for sx in (-1, 1):
            cilindro(0.03, 0.4, (sx * 0.12, 0, 0.2), ama, padre=r, v=8)
        self.cuerpo = vacio((0, 0, 0.6), r, 'cuerpo'); c = self.cuerpo
        esfera(0.42, (0, 0.05, 0.65), blanco, (0.85, 1.15, 0.85), c)
        self.cola = esfera(0.25, (0, 0.5, 0.85), blanco, (0.5, 0.6, 1.1), c)
        self.cabeza = vacio((0, -0.3, 0.85), c, 'cabeza'); k = self.cabeza
        esfera(0.2, (0, -0.38, 1.05), blanco, padre=k)
        for z, s in ((1.27, 0.08), (1.25, 0.07)):
            esfera(s, (0, -0.38 + (z - 1.26) * 3, z), rojo, padre=k, seg=14)
        esfera(0.06, (0, -0.42, 1.28), rojo, padre=k, seg=14)
        cilindro(0.06, 0.15, (0, -0.6, 1.02), ama, rot=(math.pi / 2, 0, 0), padre=k, v=12, r2=0.0)
        esfera(0.05, (0, -0.52, 0.93), rojo, (0.7, 0.7, 1.2), k, seg=12)
        for sx in (-1, 1):
            esfera(0.03, (sx * 0.14, -0.5, 1.1), ojo, padre=k, seg=12)

    def animar(self, t):
        pico = max(0, math.sin(t * 2.4)) ** 3
        self.cuerpo.rotation_euler = (0.45 * pico, 0, 0)
        self.cabeza.rotation_euler = (0.5 * pico, 0, 0.2 * math.sin(t * 1.3))
        self.cola.rotation_euler = (0, 0, 0.2 * math.sin(t * 5))
        self.raiz.location = self.base
        self.ancla('cabeza', (0.15, -0.4, 1.25)); self.ancla('cuerpo', (0.3, 0, 0.7))


class Dinosaurio(Pieza):
    """Dinosaurio de cuello largo que baja la cabeza (como en la referencia)."""
    alto = 4.2

    def __init__(self, **_):
        super().__init__()
        verde = mat_ruido('piel_dino', (0.28, 0.42, 0.18), (0.22, 0.34, 0.14), escala=6, corte=0.5, rough=0.7); claro = mat('vientre', (0.55, 0.62, 0.35), 0.7)
        ojo = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        self.raiz = vacio((0, 0, 0), nombre='dino'); r = self.raiz
        esfera(1.0, (0, 0.6, 1.9), verde, (0.8, 1.5, 0.75), r)
        esfera(0.8, (0, 0.45, 1.6), claro, (0.7, 1.2, 0.55), r)
        for sx in (-1, 1):
            for sy in (-0.3, 1.4):
                cilindro(0.22, 1.5, (sx * 0.45, sy, 0.75), verde, padre=r, v=14)
        cilindro(0.45, 2.6, (0, 2.6, 1.6), verde, rot=(-1.25, 0, 0), padre=r, v=16, r2=0.05)
        self.cuello = []
        padre = r; p = Vector((0, -0.4, 2.3))
        for k in range(6):
            piv = vacio(tuple(p), padre, 'cuello'); self.cuello.append(piv)
            esfera(0.3 - k * 0.025, tuple(p + Vector((0, -0.1, 0.32))), verde, padre=piv, seg=18)
            padre = piv; p = p + Vector((0, -0.12, 0.38))
        self.cabeza = vacio(tuple(p), padre, 'cabeza')
        esfera(0.3, tuple(p + Vector((0, -0.15, 0.15))), verde, (0.8, 1.4, 0.7), self.cabeza)
        for sx in (-1, 1):
            esfera(0.05, tuple(p + Vector((sx * 0.2, -0.2, 0.25))), ojo, padre=self.cabeza, seg=12)

    def animar(self, t):
        baja = 0.5 + 0.5 * math.sin(t * 0.9 - 1.2)
        for k, piv in enumerate(self.cuello):
            piv.rotation_euler = (0.12 * baja + 0.03 * math.sin(t * 1.5), 0, 0.03 * math.sin(t * 0.7))
        self.raiz.location = self.base
        self.anclas['cabeza'] = self.cabeza.matrix_world @ Vector((0, -0.1, 0.35)); self.ancla('cuerpo', (0.8, 0.6, 2.0))


class Ballena(Pieza):
    """Ballena que nada: la cola sube y baja, avanza despacio."""
    alto = 3.6; flota = 1.6

    def __init__(self, **_):
        super().__init__()
        lomo = mat('ballena', (0.22, 0.32, 0.45), 0.4, coat=0.5); panza = mat('panza', (0.82, 0.85, 0.88), 0.5)
        ojo = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        self.raiz = vacio((0, 0, 0), nombre='ballena'); r = self.raiz
        esfera(1.0, (0, 0, 0), lomo, (2.4, 0.95, 0.85), r, seg=40)
        esfera(0.9, (0.2, 0, -0.22), panza, (2.1, 0.8, 0.55), r, seg=32)
        for sy in (-1, 1):
            esfera(0.08, (-1.6, sy * 0.72, 0.15), ojo, padre=r, seg=12)
            esfera(0.5, (-0.6, sy * 0.95, -0.35), lomo, (0.9, 0.25, 0.12), r, seg=16).rotation_euler = (sy * 0.5, 0.4, 0)
        self.cola = vacio((2.1, 0, 0), r, 'cola')
        esfera(0.45, (2.6, 0, 0.05), lomo, (1.2, 0.5, 0.4), self.cola, seg=20)
        for sy in (-1, 1):
            esfera(0.55, (3.3, sy * 0.45, 0.1), lomo, (0.6, 0.9, 0.1), self.cola, seg=20)

    def animar(self, t):
        self.cola.rotation_euler = (0, 0.35 * math.sin(t * 2.2), 0)
        self.raiz.rotation_euler = (0, 0.06 * math.sin(t * 2.2 + 1), 0)
        self.raiz.location = self.base + Vector((-0.25 * t * self.escala, 0, 0.15 * math.sin(t * 1.1)))
        self.ancla('cabeza', (-1.8, -0.5, 0.6)); self.ancla('cuerpo', (0, -0.8, 0.5))

    def centro(self):
        return self.raiz.matrix_world @ Vector((0.4, 0, 0))


class Peces(Pieza):
    """Cardumen de peces de colores que gira."""
    alto = 1.4; flota = 1.4

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='peces'); self.peces = []
        cols = [(1, 0.55, 0.15), (0.2, 0.7, 1), (1, 0.85, 0.2), (0.95, 0.4, 0.6)]
        for k in range(9):
            p = vacio((0, 0, 0), self.raiz, 'pez'); m = mat('pez', cols[k % 4], 0.35, coat=0.8)
            esfera(0.18, (0, 0, 0), m, (1.5, 0.55, 0.8), p, seg=18)
            cilindro(0.14, 0.2, (0.3, 0, 0), m, rot=(0, math.pi / 2, 0), padre=p, v=3, r2=0.0)
            self.peces.append((p, k))

    def animar(self, t):
        for p, k in self.peces:
            a = t * 0.8 + k * 0.7; rad = 0.9 + 0.25 * (k % 3)
            p.location = (math.cos(a) * rad, math.sin(a) * rad * 0.6, 0.25 * math.sin(a * 2 + k))
            p.rotation_euler = (0, 0, a + math.pi / 2 + math.pi)
        self.raiz.location = self.base
        self.ancla('cuerpo', (0, 0, 0.3))

    def centro(self):
        return self.raiz.matrix_world @ Vector((0, 0, 0))


# ---------------------------------------------------------------- OBJETOS
class ADN(Pieza):
    """Doble helice que gira y brilla."""
    alto = 2.6; flota = 0.9

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='adn')
        a = mat('adnA', (0.15, 0.55, 1.0), 0.25, emision=1.2, coat=1); b = mat('adnB', (1.0, 0.3, 0.65), 0.25, emision=1.2, coat=1)
        p1 = mat('parA', (1.0, 0.85, 0.2), 0.3, emision=0.8); p2 = mat('parB', (0.3, 1.0, 0.6), 0.3, emision=0.8)
        n = 24; R = 0.42
        for k in range(n):
            z = k / (n - 1) * self.alto; ang = k * 0.52
            pa = (math.cos(ang) * R, math.sin(ang) * R, z); pb = (math.cos(ang + math.pi) * R, math.sin(ang + math.pi) * R, z)
            esfera(0.09, pa, a, padre=self.raiz, seg=16); esfera(0.09, pb, b, padre=self.raiz, seg=16)
            if k % 2 == 0:
                mid = tuple((pa[i] + pb[i]) / 2 for i in range(3))
                capsula(pa, mid, 0.035, p1 if k % 4 == 0 else p2, self.raiz); capsula(mid, pb, 0.035, p2 if k % 4 == 0 else p1, self.raiz)

    def animar(self, t):
        self.raiz.rotation_euler = (0, 0, t * 0.9)
        self.raiz.location = self.base + Vector((0, 0, 0.08 * math.sin(t * 1.5)))
        self.anclas['centro'] = self.raiz.location + Vector((0, 0, self.alto * 0.55 * self.escala))


class Globo(Pieza):
    """La Tierra girando, con nubes."""
    alto = 2.2; flota = 0.6

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='tierra')
        self.esfera = esfera(1.0, (0, 0, 1.1), mat_ruido('tierra', (0.1, 0.35, 0.85), (0.25, 0.62, 0.22), escala=2.2, corte=0.55, rough=0.4, coat=0.6), padre=self.raiz, seg=64)
        esfera(1.04, (0, 0, 1.1), mat('atmosfera', (0.6, 0.85, 1.0), 0.2, alpha=0.18), padre=self.raiz, seg=48)
        self.esfera.rotation_euler = (0.4, 0, 0)

    def animar(self, t):
        self.esfera.rotation_euler = (0.4, 0, t * 0.5)
        self.raiz.location = self.base + Vector((0, 0, 0.05 * math.sin(t * 1.3)))
        self.ancla('centro', (0.7, -0.4, 1.7))


class Reloj(Pieza):
    """Reloj de pared con las agujas corriendo (el tiempo pasa)."""
    alto = 2.0; flota = 0.6

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='reloj'); r = self.raiz
        cilindro(1.0, 0.16, (0, 0, 1.0), mat('aro', (0.85, 0.25, 0.2), 0.3, coat=0.8), rot=(math.pi / 2, 0, 0), padre=r, v=48)
        cilindro(0.9, 0.18, (0, -0.01, 1.0), mat('esfera', (0.98, 0.97, 0.94), 0.4), rot=(math.pi / 2, 0, 0), padre=r, v=48)
        negro = mat('marca', (0.1, 0.1, 0.12), 0.4)
        for k in range(12):
            a = k / 12 * math.tau
            caja((0.06, 0.04, 0.16 if k % 3 == 0 else 0.1), (math.sin(a) * 0.75, -0.11, 1.0 + math.cos(a) * 0.75), negro, padre=r, rot=(0, a, 0))
        self.hora = vacio((0, -0.12, 1.0), r, 'hora'); caja((0.07, 0.03, 0.45), (0, -0.12, 1.2), negro, padre=self.hora)
        self.minuto = vacio((0, -0.13, 1.0), r, 'minuto'); caja((0.05, 0.03, 0.68), (0, -0.13, 1.32), mat('minutero', (0.9, 0.2, 0.15), 0.4), padre=self.minuto)
        esfera(0.06, (0, -0.15, 1.0), negro, padre=r, seg=12)

    def animar(self, t):
        self.minuto.rotation_euler = (0, t * 4.0, 0); self.hora.rotation_euler = (0, t * 0.35, 0)
        self.raiz.location = self.base
        self.ancla('centro', (0.75, -0.1, 1.6))


class Cohete(Pieza):
    """Cohete que despega con fuego y humo."""
    alto = 3.0

    def __init__(self, **_):
        super().__init__()
        blanco = mat('fuselaje', (0.95, 0.95, 0.97), 0.3, coat=0.8); rojo = mat('punta', (0.9, 0.2, 0.15), 0.3, coat=0.8)
        self.raiz = vacio((0, 0, 0), nombre='cohete'); r = self.raiz
        cilindro(0.42, 1.9, (0, 0, 1.25), blanco, padre=r, v=32)
        cilindro(0.42, 0.9, (0, 0, 2.65), rojo, padre=r, v=32, r2=0.0)
        cilindro(0.2, 0.06, (0, -0.4, 1.7), mat('ventanilla', (0.4, 0.75, 1), 0.1, emision=0.6), rot=(math.pi / 2, 0, 0), padre=r, v=24)
        for k in range(3):
            a = k / 3 * math.tau
            caja((0.08, 0.5, 0.7), (math.cos(a) * 0.5, math.sin(a) * 0.5, 0.55), rojo, padre=r, rot=(0, 0, a + math.pi / 2))
        self.fuego = cilindro(0.3, 0.9, (0, 0, -0.1), mat('fuego', (1, 0.55, 0.1), 0.3, emision=6), rot=(math.pi, 0, 0), padre=r, v=20, r2=0.0)
        self.humo = [esfera(0.35, (0, 0, 0), mat('humo', (0.85, 0.85, 0.85), 0.9), seg=14) for _ in range(8)]

    def animar(self, t):
        sube = max(0, t - 0.8) ** 2 * 0.35
        self.raiz.location = self.base + Vector((0, 0, sube * self.escala))
        self.fuego.scale = (1, 1, 0.8 + 0.3 * math.sin(t * 30))
        for k, h in enumerate(self.humo):
            ph = (t * 0.7 + k / 8) % 1
            h.location = self.base + Vector((math.cos(k * 2.3) * ph * 1.5, math.sin(k * 2.3) * ph * 0.8, 0.2 + sube * 0.2 * self.escala))
            h.scale = (0.25 + ph * 0.6,) * 3
        self.ancla('centro', (0.4, -0.2, 2.6))


class Avion(Pieza):
    """Avion que vuela de lado a lado."""
    alto = 4.0; flota = 1.8

    def __init__(self, **_):
        super().__init__()
        blanco = mat('avion', (0.95, 0.96, 0.98), 0.3, coat=0.8); azul = mat('franja', (0.15, 0.4, 0.85), 0.3)
        self.raiz = vacio((0, 0, 0), nombre='avion'); r = self.raiz
        capsula((-1.6, 0, 0), (1.6, 0, 0), 0.38, blanco, r)
        caja((0.9, 4.2, 0.08), (0.1, 0, -0.05), blanco, padre=r, bisel=0.03)
        caja((0.5, 1.6, 0.06), (1.7, 0, 0.15), blanco, padre=r)
        caja((0.6, 0.06, 0.8), (1.7, 0, 0.5), azul, padre=r)
        for k in range(8):
            esfera(0.08, (-1.2 + k * 0.32, -0.36, 0.12), mat('ventanilla', (0.4, 0.75, 1), 0.1, emision=0.6), padre=r, seg=10)
        for sy in (-1, 1):
            cilindro(0.16, 0.6, (0.1, sy * 1.1, -0.25), azul, rot=(0, math.pi / 2, 0), padre=r, v=16)

    def animar(self, t):
        self.raiz.location = self.base + Vector((-0.8 * t * self.escala + 1.5, 0, 0.15 * math.sin(t * 1.5)))
        self.raiz.rotation_euler = (0.12 * math.sin(t * 1.2), 0, 0)
        self.ancla('centro', (-1.2, -0.3, 0.3))

    def centro(self):
        return self.raiz.matrix_world @ Vector((0, 0, 0))


class Cerebro(Pieza):
    """Cerebro con pliegues y chispas de neuronas que recorren su superficie."""
    alto = 1.8; flota = 0.8

    def __init__(self, **_):
        super().__init__()
        rosa = mat('cerebro', (0.95, 0.58, 0.62), 0.45, coat=0.5)
        tex = bpy.data.textures.new('pliegues', 'CLOUDS'); tex.noise_scale = 0.12
        self.raiz = vacio((0, 0, 0), nombre='cerebro')
        for sx in (-1, 1):
            o = esfera(0.55, (sx * 0.29, 0, 0.9), rosa, (0.9, 1.25, 0.85), self.raiz, seg=64)
            d = o.modifiers.new('pliegues', 'DISPLACE'); d.texture = tex; d.strength = 0.09
        self.chispas = [esfera(0.035, (0, 0, 0), mat('chispa', (0.6, 0.9, 1), 0.2, emision=8), seg=10) for _ in range(10)]

    def animar(self, t):
        self.raiz.rotation_euler = (0, 0, 0.4 * math.sin(t * 0.6))
        self.raiz.location = self.base + Vector((0, 0, 0.05 * math.sin(t * 1.4)))
        for k, c in enumerate(self.chispas):
            a = t * 1.8 + k * 0.9; b = k * 1.3
            c.location = self.raiz.matrix_world @ Vector((0.58 * math.cos(a) * math.cos(b), 0.72 * math.sin(a), 0.9 + 0.48 * math.cos(a) * math.sin(b)))
        self.ancla('centro', (0.5, -0.3, 1.3))


class Corazon(Pieza):
    """Corazon que late."""
    alto = 1.6; flota = 0.7

    def __init__(self, **_):
        super().__init__()
        rojo = mat('corazon', (0.85, 0.1, 0.15), 0.3, coat=0.8)
        self.raiz = vacio((0, 0, 0), nombre='corazon'); self.cuerpo = vacio((0, 0, 0.8), self.raiz, 'latido')
        for sx in (-1, 1):
            esfera(0.42, (sx * 0.3, 0, 1.05), rojo, padre=self.cuerpo, seg=32)
        cilindro(0.66, 0.85, (0, 0, 0.62), rojo, rot=(math.pi, 0, 0), padre=self.cuerpo, v=32, r2=0.03)

    def animar(self, t):
        lat = 1 + 0.08 * max(0, math.sin(t * 7.5)) ** 8 + 0.05 * max(0, math.sin(t * 7.5 - 0.6)) ** 8
        self.cuerpo.scale = (lat,) * 3; self.raiz.rotation_euler = (0, 0, 0.3 * math.sin(t * 0.7))
        self.raiz.location = self.base
        self.ancla('centro', (0.5, -0.3, 1.2))


class Monedas(Pieza):
    """Pilas de monedas de oro y una moneda que gira (dinero, precio, fortuna)."""
    alto = 1.4

    def __init__(self, **_):
        super().__init__()
        oro = mat('oro', (1.0, 0.75, 0.25), 0.25, metal=1.0)
        self.raiz = vacio((0, 0, 0), nombre='monedas')
        for x, n in ((-0.6, 7), (0.0, 11), (0.55, 5)):
            for k in range(n):
                cilindro(0.3, 0.07, (x + 0.01 * math.sin(k), 0.01 * math.cos(k * 2), 0.04 + k * 0.075), oro, padre=self.raiz, v=28)
        self.giro = vacio((0.1, -0.7, 1.2), self.raiz, 'giro')
        cilindro(0.35, 0.08, (0.1, -0.7, 1.2), oro, rot=(math.pi / 2, 0, 0), padre=self.giro, v=36)

    def animar(self, t):
        self.giro.rotation_euler = (0, 0, t * 4); self.giro.location.z = 1.2 + 0.1 * math.sin(t * 2)
        self.raiz.location = self.base
        self.ancla('centro', (0.4, -0.2, 0.9))


class Cofre(Pieza):
    """Cofre que se abre y deja salir un brillo dorado (tesoro, hallazgo)."""
    alto = 1.4

    def __init__(self, **_):
        super().__init__()
        madera = mat('cofre', (0.45, 0.26, 0.12), 0.6); oro = mat('herraje', (1.0, 0.75, 0.25), 0.3, metal=1.0)
        self.raiz = vacio((0, 0, 0), nombre='cofre'); r = self.raiz
        caja((1.4, 0.9, 0.7), (0, 0, 0.35), madera, padre=r, bisel=0.04)
        for x in (-0.55, 0.55):
            caja((0.1, 0.94, 0.74), (x, 0, 0.35), oro, padre=r)
        esfera(0.42, (0, 0, 0.62), mat('brilloTesoro', (1, 0.85, 0.3), 0.2, emision=5), (1.4, 0.9, 0.3), r)
        self.tapa = vacio((0, 0.45, 0.7), r, 'tapa')
        cilindro(0.45, 1.4, (0, 0, 0.7), madera, rot=(0, math.pi / 2, 0), padre=self.tapa, v=24)
        caja((0.14, 0.05, 0.2), (0, -0.47, 0.72), oro, padre=self.tapa)

    def animar(self, t):
        self.tapa.rotation_euler = (-1.6 * suave((t - 0.4) / 1.0), 0, 0)
        self.raiz.location = self.base
        self.ancla('centro', (0.6, -0.3, 0.9))


class Auto(Pieza):
    """Auto que avanza con las ruedas girando."""
    alto = 1.4

    def __init__(self, **_):
        super().__init__()
        pint = mat('auto', random.choice([(0.85, 0.15, 0.15), (0.15, 0.4, 0.85), (0.95, 0.75, 0.15)]), 0.25, coat=1.0)
        self.raiz = vacio((0, 0, 0), nombre='auto'); r = self.raiz
        caja((3.2, 1.5, 0.7), (0, 0, 0.65), pint, padre=r, bisel=0.18)
        caja((1.8, 1.35, 0.6), (0.15, 0, 1.2), pint, padre=r, bisel=0.18)
        caja((1.6, 1.4, 0.45), (0.15, 0, 1.2), mat('vidrioAuto', (0.4, 0.6, 0.8), 0.05, coat=1), padre=r, bisel=0.12)
        self.ruedas = []
        for x in (-1.0, 1.0):
            for y in (-0.75, 0.75):
                w = cilindro(0.38, 0.28, (x, y, 0.38), mat('llanta', (0.08, 0.08, 0.08), 0.6), rot=(math.pi / 2, 0, 0), padre=r, v=24)
                cilindro(0.18, 0.3, (x, y, 0.38), mat('rin', (0.8, 0.8, 0.82), 0.2, metal=1), rot=(math.pi / 2, 0, 0), padre=w, v=6)
                self.ruedas.append(w)
        for y in (-0.5, 0.5):
            esfera(0.12, (-1.6, y, 0.75), mat('faro', (1, 0.95, 0.7), 0.2, emision=4), padre=r, seg=12)

    def animar(self, t):
        self.raiz.location = self.base + Vector((-0.9 * t * self.escala + 1.2, 0, 0))
        for w in self.ruedas:
            w.rotation_euler = (math.pi / 2, t * 2.4, 0)
        self.ancla('centro', (-0.5, -0.6, 1.4))


class Volcan(Pieza):
    """Volcan con lava brillante y humo que sube."""
    alto = 3.2

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='volcan')
        cilindro(2.4, 2.8, (0, 0, 1.4), mat('roca_volcan', (0.3, 0.22, 0.18), 0.85), padre=self.raiz, v=24, r2=0.7)
        esfera(0.65, (0, 0, 2.8), mat('lava', (1, 0.35, 0.05), 0.3, emision=6), (1, 1, 0.3), self.raiz, seg=24)
        for k in range(5):
            a = k * 1.25
            esfera(0.18, (math.cos(a) * 1.4, math.sin(a) * 1.4 - 0.3, 1.4 - k * 0.15), mat('lava', (1, 0.35, 0.05), 0.3, emision=6), (1, 1, 3), self.raiz, seg=12)
        self.humo = [esfera(0.5, (0, 0, 3), mat('humoOscuro', (0.35, 0.33, 0.33), 0.9), seg=14) for _ in range(7)]

    def animar(self, t):
        self.raiz.location = self.base
        for k, h in enumerate(self.humo):
            ph = (t * 0.25 + k / 7) % 1
            h.location = self.raiz.matrix_world @ Vector((0.6 * math.sin(k * 2 + ph * 3), 0.3 * ph, 3 + ph * 3.5))
            h.scale = (0.5 + ph * 1.6,) * 3
        self.ancla('centro', (0.5, -0.6, 2.8))


class Bombilla(Pieza):
    """Bombilla que se enciende (idea, invento, descubrimiento)."""
    alto = 1.8; flota = 0.5

    def __init__(self, **_):
        super().__init__()
        self.raiz = vacio((0, 0, 0), nombre='bombilla')
        self.vidrio_m = mat('vidrioBombilla', (1, 0.92, 0.6), 0.1, emision=0.01)
        esfera(0.55, (0, 0, 1.2), self.vidrio_m, padre=self.raiz, seg=40)
        cilindro(0.28, 0.45, (0, 0, 0.55), mat('rosca', (0.7, 0.72, 0.75), 0.25, metal=1.0), padre=self.raiz, v=24)

    def animar(self, t):
        b = self.vidrio_m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Emission Strength'].default_value = 0.05 + 6 * suave((t - 0.5) / 0.4) * (0.92 + 0.08 * math.sin(t * 20))
        self.raiz.location = self.base + Vector((0, 0, 0.05 * math.sin(t * 1.5)))
        self.ancla('centro', (0.5, -0.2, 1.5))


class Huevo(Pieza):
    """Huevos moteados en un nido de paja (como en la referencia); uno se mueve."""
    alto = 1.2

    def __init__(self, **_):
        super().__init__()
        mot = mat_ruido('huevo', (0.95, 0.93, 0.88), (0.45, 0.35, 0.28), escala=14, corte=0.68, borde=0.01, rough=0.45)
        paja = mat('paja', (0.85, 0.65, 0.3), 0.8)
        self.raiz = vacio((0, 0, 0), nombre='nido')
        toro(0.85, 0.22, (0, 0, 0.2), paja, padre=self.raiz)
        for k in range(14):
            a = k / 14 * math.tau
            cilindro(0.02, 1.2, (math.cos(a) * 0.8, math.sin(a) * 0.8, 0.25), paja, rot=(0.3, 1.3, a), padre=self.raiz, v=6)
        self.huevos = []
        for k, (x, y) in enumerate([(-0.3, 0.1), (0.3, 0.1), (0, -0.25), (0, 0.4)]):
            p = vacio((x, y, 0.2), self.raiz, 'huevo'); esfera(0.3, (x, y, 0.5), mot, (0.8, 0.8, 1.05), p, seg=32); self.huevos.append(p)

    def animar(self, t):
        self.huevos[2].rotation_euler = (0.15 * math.sin(t * 9) * (math.sin(t * 1.3) > 0.4), 0, 0)
        self.raiz.location = self.base
        self.ancla('centro', (0.4, -0.3, 0.75))


def _ojos(k, pos, r=0.04):
    """Par de ojos negros con brillo (animales). pos = [(x, y, z), ...] en el sistema de la pieza."""
    negro = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0); br = mat('brillo', (1, 1, 1), 0.2, emision=2.0); out = []
    for (x, y, z) in pos:
        out.append(esfera(r, (x, y, z), negro, padre=k, seg=12)); esfera(r * 0.3, (x + r * 0.3, y - r * 0.85, z + r * 0.35), br, padre=k, seg=8)
    return out


class Cuadrupedo(Pieza):
    """Base de animal de cuatro patas que camina en su sitio (oso, perro). Se ve de tres cuartos, nunca de culo."""
    def _patas(self, r, piel, xs, ys, z_cadera, grosor):
        self.patas = []
        for sx in (-1, 1):
            for sy in ys:
                h = vacio((sx * xs, sy, z_cadera), r, 'pata')
                capsula((sx * xs, sy, z_cadera), (sx * xs, sy, grosor), grosor, piel, h)
                self.patas.append(h)

    def _andar(self, t, v, amp):
        for i, h in enumerate(self.patas):
            h.rotation_euler = (amp * math.sin(t * v + (0 if i in (0, 3) else math.pi)), 0, 0)


class Oso(Cuadrupedo):
    """Oso pardo que camina despacio y mueve la cabeza."""
    alto = 1.8

    def __init__(self, **_):
        super().__init__()
        piel = mat_ruido('pelajeOso', (0.3, 0.17, 0.08), (0.24, 0.13, 0.06), escala=9, corte=0.5, rough=0.85)
        hocico = mat('hocicoOso', (0.55, 0.38, 0.25), 0.7); nariz = mat('nariz', (0.05, 0.04, 0.04), 0.3, coat=0.6)
        self.raiz = vacio((0, 0, 0), nombre='oso'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0.95), r, 'cuerpo'); c = self.cuerpo
        esfera(0.72, (0, 0.35, 1.0), piel, (0.88, 1.35, 0.8), c)
        esfera(0.48, (0, -0.3, 1.2), piel, (1.0, 0.95, 0.95), c)
        self._patas(r, piel, 0.36, (-0.45, 0.85), 0.8, 0.17)
        self.cabeza = vacio((0, -0.72, 1.3), c, 'cabeza'); k = self.cabeza
        esfera(0.36, (0, -0.85, 1.42), piel, padre=k)
        esfera(0.19, (0, -1.14, 1.33), hocico, (1, 1.1, 0.8), k)
        esfera(0.07, (0, -1.32, 1.4), nariz, padre=k, seg=14)
        for sx in (-1, 1):
            esfera(0.12, (sx * 0.25, -0.78, 1.74), piel, (1, 0.6, 1), k, seg=16)
        self.ojos = _ojos(k, [(-0.14, -1.12, 1.53), (0.14, -1.12, 1.53)])
        self.raiz.rotation_euler = (0, 0, -0.75)

    def animar(self, t):
        self._andar(t, 3.0, 0.3)
        self.cuerpo.rotation_euler = (0, 0.03 * math.sin(t * 3), 0)
        self.cabeza.rotation_euler = (0.08 * math.sin(t * 1.1), 0, 0.25 * math.sin(t * 0.6))
        for o in self.ojos:
            o.scale = (1, 1, 0.15 if (t % 2.8) < 0.12 else 1)
        self.raiz.location = self.base + Vector((0, 0, 0.02 * abs(math.sin(t * 3)) * self.escala))
        self.ancla('cabeza', (0.2, -1.0, 1.75)); self.ancla('cuerpo', (0.5, 0.3, 1.3))


class Perro(Cuadrupedo):
    """Perro que mueve la cola, jadea con la lengua afuera y gira la cabeza."""
    alto = 1.15

    def __init__(self, **_):
        super().__init__()
        piel = mat('pelajePerro', (0.78, 0.52, 0.26), 0.8); claro = mat('pechoPerro', (0.95, 0.88, 0.75), 0.8)
        oreja = mat('orejaPerro', (0.45, 0.27, 0.12), 0.8); nariz = mat('nariz', (0.05, 0.04, 0.04), 0.3, coat=0.6)
        self.raiz = vacio((0, 0, 0), nombre='perro'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0.62), r, 'cuerpo'); c = self.cuerpo
        esfera(0.36, (0, 0.15, 0.62), piel, (0.85, 1.55, 0.85), c)
        esfera(0.22, (0, -0.3, 0.6), claro, (0.9, 0.7, 1.0), c)
        self._patas(r, piel, 0.18, (-0.25, 0.52), 0.5, 0.075)
        self.cola = vacio((0, 0.68, 0.75), c, 'cola'); capsula((0, 0.68, 0.75), (0, 0.85, 1.05), 0.05, piel, self.cola)
        self.cabeza = vacio((0, -0.4, 0.85), c, 'cabeza'); k = self.cabeza
        esfera(0.25, (0, -0.5, 1.0), piel, padre=k)
        esfera(0.13, (0, -0.72, 0.93), claro, (0.95, 1.2, 0.75), k)
        esfera(0.05, (0, -0.86, 0.97), nariz, padre=k, seg=14)
        self.lengua = esfera(0.06, (0, -0.79, 0.84), mat('lengua', (0.95, 0.4, 0.45), 0.4), (0.8, 1.0, 0.35), k, seg=12)
        for sx in (-1, 1):
            o = esfera(0.11, (sx * 0.22, -0.45, 1.02), oreja, (0.45, 0.7, 1.4), k, seg=14); o.rotation_euler = (0, sx * 0.35, 0)
        self.ojos = _ojos(k, [(-0.1, -0.7, 1.08), (0.1, -0.7, 1.08)], 0.035)
        self.raiz.rotation_euler = (0, 0, -0.7)

    def animar(self, t):
        self._andar(t, 5.0, 0.25)
        self.cola.rotation_euler = (0, 0.7 * math.sin(t * 13), 0)
        self.cabeza.rotation_euler = (0.06 * math.sin(t * 2.2), 0, 0.3 * math.sin(t * 0.7))
        self.lengua.scale = (0.8, 1.0, 0.35 + 0.12 * abs(math.sin(t * 7)))
        for o in self.ojos:
            o.scale = (1, 1, 0.15 if (t % 3.3) < 0.12 else 1)
        self.raiz.location = self.base + Vector((0, 0, 0.015 * abs(math.sin(t * 5)) * self.escala))
        self.ancla('cabeza', (0.15, -0.65, 1.2)); self.ancla('cuerpo', (0.3, 0.2, 0.8))


class Gato(Pieza):
    """Gato sentado: mueve la cola, parpadea despacio y gira las orejas."""
    alto = 1.15

    def __init__(self, **_):
        super().__init__()
        piel = mat_ruido('pelajeGato', (0.42, 0.42, 0.44), (0.26, 0.26, 0.28), escala=5, corte=0.52, borde=0.03, rough=0.8)
        claro = mat('pechoGato', (0.93, 0.93, 0.9), 0.8); rosa = mat('narizGato', (0.95, 0.55, 0.6), 0.4)
        ojo = mat('ojoGato', (0.55, 0.75, 0.2), 0.15, coat=1.0)
        self.raiz = vacio((0, 0, 0), nombre='gato'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0.3), r, 'cuerpo'); c = self.cuerpo
        esfera(0.32, (0, 0.05, 0.38), piel, (0.95, 1.0, 1.25), c)
        esfera(0.2, (0, -0.2, 0.42), claro, (0.85, 0.6, 1.2), c)
        for sx in (-1, 1):
            capsula((sx * 0.12, -0.22, 0.35), (sx * 0.12, -0.28, 0.05), 0.06, piel, c)
            esfera(0.15, (sx * 0.2, 0.2, 0.12), piel, (0.8, 1.3, 0.6), c, seg=16)
        self.cola = vacio((0, 0.3, 0.12), r, 'cola')
        prev = Vector((0, 0.3, 0.12))
        for k in range(5):
            p = prev + Vector((0.12 * math.sin(k * 0.6), 0.08, 0.12)); capsula(tuple(prev), tuple(p), 0.045, piel, self.cola); prev = p
        self.cabeza = vacio((0, -0.05, 0.75), c, 'cabeza'); k = self.cabeza
        esfera(0.24, (0, -0.08, 0.88), piel, (1.05, 0.95, 0.92), k)
        esfera(0.1, (0, -0.27, 0.82), claro, (1.3, 0.8, 0.8), k, seg=14)
        esfera(0.03, (0, -0.33, 0.86), rosa, padre=k, seg=10)
        self.orejas = []
        for sx in (-1, 1):
            o = cilindro(0.1, 0.2, (sx * 0.14, -0.05, 1.1), piel, rot=(0, sx * 0.3, 0), padre=k, v=4, r2=0.0); self.orejas.append(o)
        self.ojos = []
        for sx in (-1, 1):
            self.ojos.append(esfera(0.055, (sx * 0.1, -0.27, 0.93), ojo, (1, 0.6, 1.1), k, seg=14))
            esfera(0.025, (sx * 0.1, -0.305, 0.93), mat('pupila', (0.02, 0.02, 0.02), 0.1, coat=1), (0.5, 0.5, 1.6), k, seg=10)
        self.raiz.rotation_euler = (0, 0, -0.35)

    def animar(self, t):
        self.cola.rotation_euler = (0, 0, 0.5 * math.sin(t * 1.6))
        self.cabeza.rotation_euler = (0.05 * math.sin(t * 0.9), 0, 0.2 * math.sin(t * 0.5))
        for o in self.ojos:
            o.scale = (1, 0.6, 0.15 if (t % 3.6) < 0.25 else 1.1)
        for i, o in enumerate(self.orejas):
            o.rotation_euler = (0, (1 - 2 * i) * -0.3, 0.2 * math.sin(t * 3 + i))
        self.cuerpo.scale = (1, 1, 1 + 0.02 * math.sin(t * 2.5))
        self.raiz.location = self.base
        self.ancla('cabeza', (0.12, -0.2, 1.05)); self.ancla('cuerpo', (0.25, 0, 0.5))


class Tiburon(Pieza):
    """Tiburon que nada en circulo moviendo la cola, con la aleta arriba."""
    alto = 1.8; flota = 1.3

    def __init__(self, **_):
        super().__init__()
        gris = mat('tiburon', (0.35, 0.42, 0.5), 0.45, coat=0.4); blanco = mat('vientreTiburon', (0.9, 0.92, 0.94), 0.5)
        self.raiz = vacio((0, 0, 0), nombre='tiburon'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0), r, 'cuerpo'); c = self.cuerpo
        esfera(0.45, (0, 0, 0), gris, (0.75, 2.3, 0.7), c)
        esfera(0.4, (0, -0.1, -0.12), blanco, (0.65, 2.0, 0.45), c)
        cilindro(0.35, 0.7, (0, 0.1, 0.45), gris, rot=(0.45, 0, 0), padre=c, v=3, r2=0.0)
        for sx in (-1, 1):
            o = cilindro(0.25, 0.5, (sx * 0.38, -0.35, -0.18), gris, rot=(0, sx * 1.9, 0.4 * sx), padre=c, v=3, r2=0.0)
        self.cola = vacio((0, 0.95, 0), c, 'cola')
        cilindro(0.3, 0.6, (0, 1.2, 0.18), gris, rot=(-0.7, 0, 0), padre=self.cola, v=3, r2=0.0)
        cilindro(0.22, 0.45, (0, 1.15, -0.15), gris, rot=(-2.4, 0, 0), padre=self.cola, v=3, r2=0.0)
        self.ojos = _ojos(c, [(-0.22, -0.78, 0.1), (0.22, -0.78, 0.1)], 0.04)
        esfera(0.09, (0, -0.95, -0.12), mat('boca', (0.2, 0.05, 0.06), 0.4), (1.6, 0.5, 0.35), c, seg=12)

    def animar(self, t):
        a = -0.7 + 0.35 * math.sin(t * 0.5)
        self.cola.rotation_euler = (0, 0, 0.45 * math.sin(t * 4.5))
        self.cuerpo.rotation_euler = (0.05 * math.sin(t * 1.3), 0, a + 0.08 * math.sin(t * 4.5))
        self.raiz.location = self.base + Vector((0.4 * math.sin(t * 0.5) * self.escala, 0, 0.12 * math.sin(t * 1.1) * self.escala))
        self.ancla('cabeza', (0.2, -0.9, 0.3)); self.ancla('cuerpo', (0.3, 0, 0.4))


class Pajaro(Pieza):
    """Pajaro que vuela en circulos aleteando."""
    alto = 0.9; flota = 1.6

    def __init__(self, **_):
        super().__init__()
        azul = mat('plumasPajaro', (0.15, 0.45, 0.9), 0.6); pecho = mat('pechoPajaro', (1.0, 0.65, 0.3), 0.6); pico = mat('pico', (1, 0.7, 0.1), 0.4)
        self.raiz = vacio((0, 0, 0), nombre='pajaro'); r = self.raiz
        self.cuerpo = vacio((0, 0, 0), r, 'cuerpo'); c = self.cuerpo
        esfera(0.22, (0, 0, 0), azul, (0.85, 1.3, 0.85), c)
        esfera(0.17, (0, -0.1, -0.06), pecho, (0.8, 1.0, 0.8), c)
        esfera(0.15, (0, -0.3, 0.12), azul, padre=c)
        cilindro(0.05, 0.14, (0, -0.48, 0.1), pico, rot=(math.pi / 2, 0, 0), padre=c, v=10, r2=0.0)
        self.ojos = _ojos(c, [(-0.08, -0.4, 0.17), (0.08, -0.4, 0.17)], 0.025)
        cilindro(0.12, 0.25, (0, 0.38, 0.04), azul, rot=(-1.4, 0, 0), padre=c, v=3, r2=0.0)
        self.alas = []
        for sx in (-1, 1):
            h = vacio((sx * 0.12, 0, 0.08), c, 'ala'); esfera(0.25, (sx * 0.35, 0.02, 0.08), azul, (1.4, 0.55, 0.12), h, seg=16); self.alas.append((h, sx))

    def animar(self, t):
        for h, sx in self.alas:
            h.rotation_euler = (0, sx * 0.75 * math.sin(t * 11), 0)
        ang = t * 0.9
        self.cuerpo.rotation_euler = (0.1 * math.sin(t * 11), -0.25, -ang)
        self.raiz.location = self.base + Vector((0.55 * math.cos(ang) * self.escala, 0.35 * math.sin(ang) * self.escala, 0.12 * math.sin(t * 2.2) * self.escala))
        self.ancla('cabeza', (0.1, -0.35, 0.3)); self.ancla('cuerpo', (0.2, 0, 0.2))


class Manzana(Pieza):
    """Manzanas rojas brillantes: una grande gira en el aire (fruta, comida, cera)."""
    alto = 1.2

    def __init__(self, **_):
        super().__init__()
        roja = mat('manzana', (0.75, 0.05, 0.05), 0.18, coat=1.0); tallo = mat('tallo', (0.3, 0.18, 0.08), 0.7); hoja = mat('hojaManzana', (0.2, 0.6, 0.15), 0.5)
        self.raiz = vacio((0, 0, 0), nombre='manzanas'); r = self.raiz
        for x, y in ((-0.55, 0.3), (0.5, 0.35), (0.05, 0.7)):
            esfera(0.25, (x, y, 0.23), roja, (1.05, 1.05, 0.92), r, seg=24)
            cilindro(0.02, 0.12, (x, y, 0.5), tallo, padre=r, v=8)
        self.giro = vacio((0, -0.2, 0.85), r, 'giro')
        esfera(0.36, (0, -0.2, 0.85), roja, (1.05, 1.05, 0.9), self.giro, seg=32)
        esfera(0.08, (0, -0.2, 1.17), tallo, (0.5, 0.5, 0.25), self.giro, seg=10)
        cilindro(0.025, 0.18, (0, -0.2, 1.25), tallo, rot=(0, 0.25, 0), padre=self.giro, v=8)
        h = esfera(0.1, (0.12, -0.2, 1.3), hoja, (1.4, 0.5, 0.15), self.giro, seg=12); h.rotation_euler = (0, -0.5, 0.3)

    def animar(self, t):
        self.giro.rotation_euler = (0.15 * math.sin(t * 1.3), 0, t * 1.2)
        self.giro.location.z = 0.85 + 0.08 * math.sin(t * 2)
        self.raiz.location = self.base
        self.ancla('centro', (0.3, -0.2, 1.1))


class Celular(Pieza):
    """Celular de pie con la pantalla encendida: aparecen burbujas de mensajes (redes, app, llamada)."""
    alto = 1.6

    def __init__(self, **_):
        super().__init__()
        cuerpo = mat('carcasa', (0.08, 0.08, 0.1), 0.3, coat=0.8)
        pantalla = mat('pantallaCel', (0.15, 0.45, 0.95), 0.2, emision=1.6)
        self.raiz = vacio((0, 0, 0), nombre='celular'); r = self.raiz
        self.cel = vacio((0, 0, 0.8), r, 'cel')
        caja((0.72, 0.08, 1.45), (0, 0, 0.85), cuerpo, padre=self.cel, bisel=0.08)
        caja((0.64, 0.02, 1.3), (0, -0.045, 0.86), pantalla, padre=self.cel)
        colores = [(1, 0.35, 0.4), (0.35, 0.9, 0.5), (1, 0.8, 0.25), (0.75, 0.45, 1.0), (0.3, 0.8, 1.0), (1, 1, 1)]
        for i in range(6):
            caja((0.15, 0.02, 0.15), (-0.18 + 0.18 * (i % 3), -0.06, 1.3 - 0.2 * (i // 3)), mat('app', colores[i], 0.3, emision=2.0), padre=self.cel, bisel=0.02)
        self.burbujas = []
        for i, (x, z) in enumerate(((0.55, 1.35), (-0.6, 1.0), (0.6, 0.65))):
            b = vacio((x, -0.2, z), r, 'burbuja'); esfera(0.16, (x, -0.2, z), mat('burbuja', (1, 1, 1), 0.3, emision=0.6), (1.4, 0.3, 1), b, seg=16)
            esfera(0.03, (x - 0.08, -0.26, z), mat('punto', (0.2, 0.5, 1.0), 0.3), padre=b, seg=8); esfera(0.03, (x, -0.26, z), mat('punto', (0.2, 0.5, 1.0), 0.3), padre=b, seg=8)
            self.burbujas.append((b, i))

    def animar(self, t):
        self.cel.rotation_euler = (0.08 * math.sin(t * 0.9), 0, 0.3 * math.sin(t * 0.6))
        for b, i in self.burbujas:
            u = suave((t - 0.4 - i * 0.6) / 0.35); b.scale = (u, u, u)
        self.raiz.location = self.base
        self.ancla('centro', (0.2, -0.05, 1.5))


class Libro(Pieza):
    """Libro abierto: las paginas pasan solas."""
    alto = 1.7

    def __init__(self, **_):
        super().__init__()
        tapa = mat('tapaLibro', (0.55, 0.12, 0.12), 0.6); papel = mat('papel', (0.84, 0.82, 0.74), 0.8); linea = mat('lineas', (0.3, 0.3, 0.35), 0.8)
        self.raiz = vacio((0, 0, 0), nombre='libro'); r = self.raiz
        self.base_libro = vacio((0, 0, 0.4), r, 'atril'); a = self.base_libro
        caja((1.7, 1.15, 0.06), (0, 0, 0.42), tapa, padre=a, bisel=0.02)
        for sx in (-1, 1):
            caja((0.8, 1.05, 0.12), (sx * 0.41, 0, 0.5), papel, padre=a, bisel=0.02)
            for j in range(6):
                caja((0.55, 0.02, 0.012), (sx * 0.41, -0.35 + j * 0.13, 0.565), linea, padre=a)
        self.hojas = []
        for i in range(3):
            h = vacio((0, 0, 0.56), a, 'hoja'); caja((0.78, 1.0, 0.008), (0.39, 0, 0.56), papel, padre=h); self.hojas.append(h)
        self.base_libro.rotation_euler = (0.75, 0, 0)  # las paginas miran a la camara

    def centro(self):
        return self.raiz.matrix_world @ Vector((0, 0, 0.55))  # se encuadra ancho (alto=1.7) pero se apunta al libro

    def animar(self, t):
        for i, h in enumerate(self.hojas):
            u = ((t * 0.6 + i / 3) % 1.0); h.rotation_euler = (0, -math.pi * suave(u * 1.3), 0)
        self.raiz.location = self.base
        self.ancla('centro', (0.3, -0.2, 1.0))


PIEZAS = {'persona': Persona, 'mono': Mono, 'gallina': Gallina, 'dinosaurio': Dinosaurio, 'ballena': Ballena, 'peces': Peces,
          'adn': ADN, 'globo': Globo, 'reloj': Reloj, 'cohete': Cohete, 'avion': Avion, 'cerebro': Cerebro, 'corazon': Corazon,
          'monedas': Monedas, 'cofre': Cofre, 'auto': Auto, 'volcan': Volcan, 'bombilla': Bombilla, 'huevo': Huevo,
          'oso': Oso, 'perro': Perro, 'gato': Gato, 'tiburon': Tiburon, 'pajaro': Pajaro, 'manzana': Manzana, 'celular': Celular, 'libro': Libro}
