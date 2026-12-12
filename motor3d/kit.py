# MOTOR 3D de Lo Que No Sabias: kit de piezas 3D (Blender, gratis) en el estilo de las referencias del dueno
# (piloto-lqns/FICHA-REFERENCIAS.md): diorama 3D estilizado, materiales lisos con brillo suave, luz calida,
# fondo con siluetas de arboles, personajes/animales con volumen que se MUEVEN (no imagen fija con zoom).
# Cada pieza devuelve un objeto con .animar(t) (t en segundos) y .anclas (puntos para las lineas de los rotulos).
import bpy, math, random
from mathutils import Vector


def mat(nombre, color, rough=0.5, emision=0.0, alpha=1.0, coat=0.0, metal=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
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
        b.inputs['Transmission Weight'].default_value = 0.6
    return m


def _poner(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o


def esfera(r, loc, m, esc=(1, 1, 1), padre=None, seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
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
    c = cilindro(r, d.length, (p0 + p1) / 2, m, padre=None)
    c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = d.to_track_quat('Z', 'Y')
    a = esfera(r, p0, m); b = esfera(r, p1, m)
    for o in (c, a, b):
        if padre: emparentar(o, padre)
    return c, a, b


class Pieza:
    def __init__(self):
        self.anclas = {}

    def animar(self, t):
        pass


# ---------------------------------------------------------------- MUNDOS
def cielo(arriba=(0.95, 0.78, 0.45), horizonte=(0.98, 0.55, 0.25), fuerza=0.9):
    w = bpy.data.worlds.new('cielo'); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; n = nt.nodes; n.clear()
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB')
    bg = n.new('ShaderNodeBackground'); out = n.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], cr.inputs[0])
    cr.color_ramp.elements[0].position = 0.45; cr.color_ramp.elements[0].color = (*horizonte, 1)
    cr.color_ramp.elements[1].position = 0.75; cr.color_ramp.elements[1].color = (*arriba, 1)
    nt.links.new(cr.outputs[0], bg.inputs['Color']); bg.inputs['Strength'].default_value = fuerza
    nt.links.new(bg.outputs[0], out.inputs[0])


def luces(sol_energia=3.2, sol_color=(1.0, 0.86, 0.66), rot=(52, 8, 38)):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object
    s.data.energy = sol_energia; s.data.color = sol_color; s.data.angle = math.radians(8)
    s.rotation_euler = tuple(math.radians(a) for a in rot)
    bpy.ops.object.light_add(type='AREA', location=(-4, -6, 6)); f = bpy.context.object
    f.data.energy = 350; f.data.size = 8; f.data.color = (0.75, 0.85, 1.0)
    f.rotation_euler = (math.radians(50), 0, math.radians(-35))
    return s


def arbol_silueta(x, y, alto, m_tronco, m_copa, rnd):
    cilindro(0.12 * alto / 4, alto, (x, y, alto / 2), m_tronco, v=12)
    n = rnd.randint(3, 5)
    for k in range(n):  # copa en capas como los pinos/helechos de la referencia
        z = alto * (0.45 + 0.55 * k / n); r = alto * (0.42 - 0.3 * k / n)
        cilindro(r, alto * 0.28, (x, y, z), m_copa, v=10, r2=r * 0.15)


def mundo_selva(rnd):
    cielo(arriba=(0.35, 0.62, 0.95), horizonte=(1.0, 0.72, 0.38), fuerza=1.0)
    luces(2.5, (1.0, 0.88, 0.68))
    suelo = mat('musgo', (0.09, 0.26, 0.04), 0.85)
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=40, fill_type='NGON'); o = bpy.context.object; _poner(o, suelo)
    tronco = mat('tronco', (0.2, 0.11, 0.05), 0.8)
    copas = [mat(f'copa{i}', c, 0.7) for i, c in enumerate([(0.02, 0.09, 0.03), (0.03, 0.13, 0.04), (0.015, 0.07, 0.035)])]
    for i in range(34):  # fondo: arboles en anillo, siluetas oscuras
        a = rnd.uniform(-1.25, 1.25) + math.pi / 2; d = rnd.uniform(9, 22)
        arbol_silueta(math.cos(a) * d, math.sin(a) * d, rnd.uniform(5, 10), tronco, rnd.choice(copas), rnd)
    hoja = mat('hoja', (0.08, 0.38, 0.05), 0.45, coat=0.4)
    for i in range(22):  # helechos en primer plano y a los lados (dan profundidad)
        x = rnd.uniform(-5, 5); y = rnd.uniform(-4.5, 3)
        if abs(x) < 1.6 and -2.5 < y < 1.2:
            continue
        for k in range(7):
            a = k / 7 * math.tau + rnd.uniform(0, .4)
            esfera(0.5, (x + math.cos(a) * 0.45, y + math.sin(a) * 0.45, 0.25), hoja, esc=(1.2, 0.22, 0.06)).rotation_euler = (0.5, 0, a)
    roca = mat('roca', (0.38, 0.36, 0.33), 0.9)
    for i in range(6):
        esfera(rnd.uniform(.3, .6), (rnd.uniform(-4, 4), rnd.uniform(-1, 4), 0.1), roca, esc=(1.3, 1, .6), seg=16)
    # tronco caido con musgo donde se sienta el personaje
    cilindro(0.42, 4.2, (0, 0.2, 0.36), tronco, rot=(0, math.pi / 2, 0.12))
    return {'asiento': (0, 0.2, 0.8)}


MUNDOS = {'selva': mundo_selva}


# ---------------------------------------------------------------- PERSONAJES Y OBJETOS
class Mono(Pieza):
    """Macaco sentado: se rasca la cabeza, parpadea, mueve la cola y gira la cabeza."""

    def __init__(self, loc=(0, 0, 0), escala=1.0, accion='rascar'):
        super().__init__(); self.accion = accion
        piel = mat('pelo', (0.42, 0.27, 0.15), 0.75); pecho = mat('pecho', (0.72, 0.55, 0.4), 0.8)
        cara = mat('cara', (0.86, 0.52, 0.47), 0.45, coat=0.2); ojo = mat('ojo', (0.02, 0.02, 0.02), 0.08, coat=1.0)
        brillo = mat('brillo', (1, 1, 1), 0.2, emision=2.0); ceja = mat('ceja', (0.12, 0.07, 0.04), 0.7)
        self.raiz = vacio((0, 0, 0), nombre='mono'); r = self.raiz  # se arma en el origen y luego se coloca
        esfera(0.55, (0, 0, 0.75), piel, (1, 0.85, 1.15), r)
        esfera(0.4, (0, -0.25, 0.7), pecho, (0.95, 0.6, 1.1), r)
        for sx in (-1, 1):  # patas dobladas (sentado)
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
            esfera(0.09, (sx * 0.13, -0.47, 1.85), ceja, (1.1, 0.35, 0.3), c)  # cejas oscuras SIEMPRE
            esfera(0.13, (sx * 0.43, -0.02, 1.76), cara, (0.45, 1, 1), c)  # orejas
        self.brazos = []
        for sx in (-1, 1):
            h = vacio((sx * 0.46, -0.08, 1.15), r, 'hombro')
            capsula((sx * 0.46, -0.08, 1.15), (sx * 0.5, -0.2, 0.5), 0.12, piel, h)
            esfera(0.12, (sx * 0.5, -0.24, 0.42), cara, (1, 1.2, 0.8), h)
            self.brazos.append(h)
        self.cola = []
        for k in range(6):
            p = vacio((0, 0.45 + k * 0.12, 0.35 + k * 0.05), r, 'cola'); esfera(0.08 - k * 0.006, (0, 0.45 + k * 0.12, 0.35 + k * 0.05), piel, padre=p)
            self.cola.append((p, p.location.x))
        r.location = loc; r.scale = (escala,) * 3

    def animar(self, t):
        sx_cab = 0.18 * math.sin(t * 1.3)
        self.cabeza.rotation_euler = (0.08 * math.sin(t * 0.9), 0, sx_cab)
        der = self.brazos[0]
        if self.accion == 'rascar':
            sube = min(1, max(0, (t - 0.6) / 0.8))  # el brazo sube a la cabeza y rasca
            sube = sube * sube * (3 - 2 * sube)
            der.rotation_euler = (0, 2.9 * sube + 0.12 * sube * math.sin(t * 14), 0)  # sube por fuera: nunca tapa la cara
        self.brazos[1].rotation_euler = (0.1 * math.sin(t * 1.1), 0, 0)
        parp = (t % 2.7) < 0.12
        for o in self.ojos:
            o.scale = (1, 1, 0.12 if parp else 1)
        for k, (p, x0) in enumerate(self.cola):
            p.location.x = x0 + 0.03 * k * math.sin(t * 2.2 - k * 0.5)
        self.raiz.location.z = self.base_z + 0.015 * math.sin(t * 2.2)  # respira
        self.anclas['cabeza'] = self.raiz.matrix_world @ (self.cabeza.matrix_local @ Vector((0.43, -0.02, 0.38)))  # la oreja: la linea nunca cruza la cara
        self.anclas['cuerpo'] = self.raiz.matrix_world @ Vector((0, -0.2, 0.8))


class ADN(Pieza):
    """Doble helice que gira y brilla."""

    def __init__(self, loc=(1.6, 0.3, 1.0), alto=2.6, escala=1.0):
        super().__init__()
        self.raiz = vacio(loc, nombre='adn'); self.raiz.scale = (escala,) * 3
        a = mat('adnA', (0.15, 0.55, 1.0), 0.25, emision=1.2, coat=1); b = mat('adnB', (1.0, 0.3, 0.65), 0.25, emision=1.2, coat=1)
        p1 = mat('parA', (1.0, 0.85, 0.2), 0.3, emision=0.8); p2 = mat('parB', (0.3, 1.0, 0.6), 0.3, emision=0.8)
        n = 26; R = 0.42
        for k in range(n):
            z = k / (n - 1) * alto; ang = k * 0.52
            pa = (math.cos(ang) * R + loc[0], math.sin(ang) * R + loc[1], z + loc[2])
            pb = (math.cos(ang + math.pi) * R + loc[0], math.sin(ang + math.pi) * R + loc[1], z + loc[2])
            esfera(0.09, pa, a, padre=self.raiz, seg=20); esfera(0.09, pb, b, padre=self.raiz, seg=20)
            if k % 2 == 0:
                mid = tuple((pa[i] + pb[i]) / 2 for i in range(3))
                capsula(pa, mid, 0.035, p1 if k % 4 == 0 else p2, self.raiz); capsula(mid, pb, 0.035, p2 if k % 4 == 0 else p1, self.raiz)
        self.alto = alto; self.loc = loc

    def animar(self, t):
        self.raiz.rotation_euler = (0, 0, t * 0.9)
        self.raiz.location.z = self.base_z + 0.08 * math.sin(t * 1.5)
        self.anclas['centro'] = self.raiz.matrix_world @ Vector((0, 0, self.alto * 0.55))


PIEZAS = {'mono': Mono, 'adn': ADN}
