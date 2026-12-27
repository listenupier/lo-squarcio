#!/usr/bin/env python3
"""Armi leggere per i personaggi 3D: art/armi3d/<id>.glb, ricavate dai modelli di cuoci_oggetti.py.
Uso: python armi_glb.py [id ...]    (serve `pip install bpy pillow numpy`, Python 3.13)
Formato: metri; origine nella presa della mano destra; asse +Y verso la testa dell'arma, filo verso +Z. Nodi: `arma` sempre acceso,
`grado1`, `grado2`, `grado3` da accendere tutti fino al grado dell'arma (+2 = grado1 e grado2); `presa2` vuoto, dove va la mano sinistra (solo due mani).
Un materiale, una texture PNG di solo colore a 512 px, nessuna estensione glTF, al massimo 1500 triangoli in tutto."""
import json, math, os, struct, sys
QUI = os.path.dirname(os.path.abspath(__file__)); FUORI = os.path.join(QUI, '..', '..', 'art', 'armi3d')
CHIESTE = sys.argv[1:]; sys.argv = sys.argv[:1]
import bpy, numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
fonte = open(os.path.join(QUI, 'cuoci_oggetti.py')).read().split('\nos.makedirs(USCITA')[0]
ALTO = {'__name__': 'alto'}; exec(compile(fonte, 'cuoci_oggetti.py', 'exec'), ALTO)
BASSO = {'__name__': 'basso'}; exec(compile(fonte, 'cuoci_oggetti.py', 'exec'), BASSO)

# ---------- le stesse forme con pochi triangoli: i dettagli li porta la texture ----------
def b_griglia(P, mat, giro=True):
    v, f = BASSO['griglia'](P, giro, False); return BASSO['maglia']('b', v, f, mat)
def b_tornio(prof, mat, asse='z', lati=40, sposta=(0, 0, 0), onda=0., smusso=0., liscio=True):
    return ALTO_TORNIO(prof, mat, asse, min(8, lati), sposta, 0., 0., liscio)
ALTO_TORNIO = BASSO['tornio']
def b_asta(z0, z1, r, mat=None, onda=.02): return b_tornio([(r, z0), (r, z1)], mat or BASSO['LEGNO']())
def b_fasciatura(z0, z1, r, mat, passo=.018, spesso=.0055, asse='z'):
    f = r if callable(r) else (lambda z: r); n = 4 if callable(r) else 2
    return b_tornio([(float(f(z)) + spesso * .8, z) for z in np.linspace(z0 - spesso, z1 + spesso, n)], mat, asse)
def b_scure(mat, verso=1, z=0., larga=.15, alta0=.045, alta1=.17, spesso=.018, barba=.0, x0=.0):
    U = np.array([0, .45, .78, 1.]); V = np.array([-1, -.6, 0, .6, 1]); S = []
    for lato in (1, -1):
        S.append(np.array([[(verso * (x0 + larga * u + larga * .30 * u * (1 - k * k) - larga * .05), lato * spesso * (1 - u ** 1.5) * (1 - .25 * k * k),
                             z + k * (alta0 + (alta1 - alta0) * u ** 2.4) - barba * max(0, -k) * u ** 1.6) for k in V] for u in U]))
    return b_griglia(np.concatenate([S[0], S[1][:, ::-1]], axis=1), mat)
def b_lama(prof, mat, solco=0., sposta=(0, 0, 0), tacche=0.):
    p = np.array(prof, float); P = np.array([[(w, 0, z), (w * .3, s, z), (-w * .3, s, z), (-w, 0, z), (-w * .3, -s, z), (w * .3, -s, z)] for z, w, s in p]) + np.array(sposta)
    return b_griglia(P, mat)
def b_tubo(punti, raggi, mat, lati=14, chiuso=False, piatto=1.):
    n = len(punti); k = np.unique(np.linspace(0, n - 1, min(n, 5)).round().astype(int)); r = np.broadcast_to(np.asarray(raggi, float), (n,))
    return ALTO_TUBO(np.array(punti, float)[k], r[k], mat, 6, chiuso, piatto)
ALTO_TUBO = BASSO['tubo']
BASSO.update(tornio=b_tornio, asta=b_asta, fasciatura=b_fasciatura, scure=b_scure, lama=b_lama, tubo=b_tubo)

# ---------- che cosa aggiunge ogni grado ----------
def pulito(F, nome='pulito', col=(.40, .39, .37)):
    m = F['materiale'](nome, col, 1., .3, (.25, .235, .21), .5, 4, .1, grana=25)
    for n in m.node_tree.nodes:
        if n.type == 'MIX' and n.blend_type == 'MULTIPLY': n.inputs['Factor'].default_value = .12  # metallo lisciato: quasi niente grana
    return m
def ascia_lucida(F, *a, **k):
    o = F['scure'](pulito(F, 'filo', (.72, .71, .68)), *a, **k); o.data.materials[0] = pulito(F)
def g1_bipenne(F):
    for s in (-1, 1): ascia_lucida(F, s, .27, .190, .051, .168, .0235)
    F['fasciatura'](-.60, -.30, .0255, F['ROSSO'](), .019, .0055); F['fasciatura'](-.1, .05, .0255, F['ROSSO'](), .019, .0055)
def g1_battaglia(F):
    ascia_lucida(F, 1, .20, .159, .037, .085, .0195, .087); F['fasciatura'](-.38, -.12, .0222, F['ROSSO'](), .017, .005)
def g1_spada(F, lama, za, zb, r):
    F['lama'](lama, pulito(F), .35); F['fasciatura'](za, zb, r, F['ROSSO'](), .013, .004)
def g1_lunga(F): g1_spada(F, [(.004, .0295, .0088), (.5, .0245, .0072), (.76, .0182, .006), (.852, .001, .002)], -.21, -.02, .0205)
def g1_spadone(F): g1_spada(F, [(.17, .0655, .0125), (.75, .0575, .0105), (.95, .0455, .0074), (1.083, .001, .002)], -.39, -.02, .0225)
# presa: altezza della mano destra nel modello; presa2: mano sinistra. segni: (x, z, alto); schegge: (x, z, lunga, raggio, piega in gradi dalla verticale)
ARMI = {
 'ascia_bipenne': dict(presa=-.025, presa2=-.45, g1=g1_bipenne, segni=[(s * x, z, .052) for s in (-1, 1) for x, z in ((.115, .27), (.165, .335), (.165, .205))],
    schegge=[(.03, .33, .15, .016, 24), (.045, .31, .10, .013, 46), (-.03, .33, .12, .014, -28), (-.045, .21, .10, .012, -140), (.035, .21, .13, .014, 146)]),
 'spada_lunga': dict(presa=-.075, g1=g1_lunga, segni=[(0, z, .040) for z in (.10, .21, .32, .43)], schegge=[(.02, .02, .11, .011, 28), (-.02, .02, .13, .012, -24), (.035, .01, .07, .009, 52), (-.035, .01, .07, .009, -50)]),
 'spadone': dict(presa=-.085, presa2=-.32, g1=g1_spadone, segni=[(0, z, .066) for z in (.26, .40, .54, .68)], schegge=[(.03, .05, .15, .014, 30), (-.03, .05, .17, .015, -26), (.05, .03, .10, .011, 58), (-.05, .03, .09, .011, -56)]),
 'ascia_battaglia': dict(presa=-.25, g1=g1_battaglia, segni=[(.075, .20, .040), (.120, .235, .040), (.120, .155, .040)],
    schegge=[(.0, .245, .13, .013, -6), (.018, .24, .09, .011, 24), (-.02, .235, .09, .011, -34), (-.05, .20, .08, .011, -80), (.02, .16, .08, .010, 150)]),
}
SEGNI = [[((.5, 0), (.5, 1.7)), ((.5, .3), (1, .8)), ((.5, 1.0), (0, .6))], [((.2, 0), (.2, 1.7)), ((.2, .2), (.9, .85)), ((.9, .85), (.2, 1.3))], [((0, 0), (1, 1.7)), ((1, .3), (.35, .95))]]

def nuovi(fa):
    prima = set(bpy.data.objects); fa(); return [o for o in bpy.data.objects if o not in prima]
def unisci(oggetti, nome):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); V = []; F = []; M = []; mat = []; n = 0
    for o in oggetti:
        me = o.evaluated_get(dg).data; W = np.array(o.matrix_world); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); V.append(v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3])
        for p in me.polygons:
            m = o.data.materials[p.material_index]
            if m not in mat: mat.append(m)
            F.append([i + n for i in p.vertices]); M.append(mat.index(m))
        n += len(me.vertices)
    for o in oggetti: bpy.data.objects.remove(o)
    me = bpy.data.meshes.new(nome); me.from_pydata(np.concatenate(V).tolist(), [], F); [me.materials.append(m) for m in mat]
    me.polygons.foreach_set('material_index', M); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.update()
    import bmesh
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()  # le lame specchiate nascono rovesciate
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); return o
def rifinisci(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(o.data); b.free()
    o.data.set_sharp_from_angle(angle=math.radians(42))
def spegni_luce(m):
    """la texture porta solo il colore: il materiale emette il suo colore di base, appena scurito nelle fessure"""
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; fuori = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); e = N.new('ShaderNodeEmission'); s = b.inputs['Base Color']
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = .8; ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .012; ao.samples = 8; ao.only_local = True
    if s.links: L.new(s.links[0].from_socket, mx.inputs['A'])
    else: mx.inputs['A'].default_value = s.default_value
    L.new(ao.outputs['AO'], mx.inputs['B']); L.new(mx.outputs['Result'], e.inputs['Color']); L.new(e.outputs[0], fuori.inputs['Surface'])

def segni(d, sopra):
    alb = BVHTree.FromPolygons([v.co[:] for v in sopra.data.vertices], [tuple(p.vertices) for p in sopra.data.polygons]); V = []; F = []; larga = .0032
    for i, (x, z, h) in enumerate(d['segni']):
        for lato in (1, -1):
            for a, b in SEGNI[i % len(SEGNI)]:
                P = [np.array([x + (u - .5) * h * .6 * lato, z + (.85 - v) * h / 1.7]) for u, v in (a, b)]; t = P[1] - P[0]; t /= np.hypot(*t); n = np.array([-t[1], t[0]]) * larga; q = len(V)
                for k in (0, .5, 1):
                    c = P[0] + (P[1] - P[0]) * k
                    for w in (1, -1):
                        g = c + n * w; r = alb.ray_cast(Vector((g[0], lato * .2, g[1])), Vector((0, -lato, 0))); V.append((g[0], (r[0].y if r[0] else 0) + lato * .0016, g[1]))
                for k in (0, 2): F.append((q + k, q + k + 1, q + k + 3, q + k + 2) if lato * (n[0] * t[1] - n[1] * t[0]) > 0 else (q + k + 2, q + k + 3, q + k + 1, q + k))
    return BASSO['maglia']('segni', V, F, BASSO['materiale']('lumite_viva', (.95, .80, .50), 0., .3, (.80, .58, .28), .4, 30, 0), False)
def schegge(d):
    m = BASSO['materiale']('lumite', (.86, .76, .54), 0., .2, (.52, .40, .22), .8, 16, 0)
    for i, (x, z, h, r, g) in enumerate(d['schegge']):
        o = ALTO_TORNIO([(r * .55, -.02), (r, h * .45), (.0005, h)], m, lati=5, liscio=False); o.matrix_world = Matrix.Translation((x, (.012, -.012, .006)[i % 3], z)) @ Matrix.Rotation(math.radians(g), 4, 'Y') @ Matrix.Rotation(math.radians((8, -10, 0)[i % 3]), 4, 'X') @ Matrix.Rotation(i * 1.3, 4, 'Z')

def fai(id_):
    d = ARMI[id_]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ALTO['rng'] = np.random.default_rng(7)
    alti = {'arma': unisci(nuovi(ALTO[id_]), 'arma_alto'), 'grado1': unisci(nuovi(lambda: d['g1'](ALTO)), 'grado1_alto')}
    bassi = {'arma': unisci(nuovi(BASSO[id_]), 'arma'), 'grado1': unisci(nuovi(lambda: d['g1'](BASSO)), 'grado1')}
    for o in bassi.values(): rifinisci(o)
    bassi['grado2'] = segni(d, bassi['grado1']); bassi['grado2'].name = 'grado2'; bassi['grado3'] = unisci(nuovi(lambda: schegge(d)), 'grado3')
    for k in ('grado2', 'grado3'): bassi[k].data.polygons.foreach_set('use_smooth', [False] * len(bassi[k].data.polygons)); 
    for m in bpy.data.materials: spegni_luce(m)
    # uv: tutti i pezzi in un foglio solo
    bpy.ops.object.select_all(action='DESELECT')
    for o in bassi.values(): o.data.uv_layers.new(name='UV'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.016, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    foglio = bpy.data.images.new('foglio', 512, 512); r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 8; r.bake.margin = 3; r.bake.use_clear = False
    for k, o in bassi.items():
        for i, m in enumerate(list(o.data.materials)):  # materiali di cottura separati: il bersaglio è il foglio
            c = m.copy(); o.data.materials[i] = c; n = c.node_tree.nodes.new('ShaderNodeTexImage'); n.image = foglio; c.node_tree.nodes.active = n
        for q in bpy.data.objects: q.hide_render = q not in (o, alti.get(k)); q.select_set(q in (o, alti.get(k)))
        bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='EMIT', use_selected_to_active=k in alti, cage_extrusion=.010, max_ray_distance=.03, use_clear=False, margin=3)
    a = np.empty(512 * 512 * 4, np.float32); foglio.pixels.foreach_get(a); a = a.reshape(512, 512, 4)[::-1, :, :3]
    png = f'/tmp/{id_}_foglio.png'; Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).quantize(200, dither=0).save(png, optimize=True)
    scrivi(id_, d, bassi, open(png, 'rb').read())

def scrivi(id_, d, pezzi, png):
    """GLB 2.0 scritto a mano: posizioni, normali, uv, indici a 16 bit, nodi, un PNG"""
    G = {'asset': {'version': '2.0', 'generator': 'armi_glb.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': id_, 'children': []}], 'meshes': [], 'accessors': [], 'bufferViews': [], 'images': [{'mimeType': 'image/png'}],
         'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'materials': [{'name': 'arma', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .55}}]}
    bin_ = bytearray(); tri = {}
    def vista(b, scopo=None):
        while len(bin_) % 4: bin_.append(0)
        v = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(b)}; v.update({'target': scopo} if scopo else {}); bin_.extend(b); G['bufferViews'].append(v); return len(G['bufferViews']) - 1
    def acc(a, tipo, comp, scopo, limiti=False):
        x = {'bufferView': vista(a.tobytes(), scopo), 'componentType': comp, 'count': len(a), 'type': tipo}
        if limiti: x.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        G['accessors'].append(x); return len(G['accessors']) - 1
    def gira(v): return np.stack([v[:, 1], v[:, 2], v[:, 0]], 1)  # modello: lungo z, filo +x  ->  glTF: lungo +Y, filo +Z
    for nome, o in pezzi.items():
        me = o.data; me.calc_loop_triangles(); n = len(me.loops); idx = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', idx)
        vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); no = np.empty(n * 3, np.float32); me.corner_normals.foreach_get('vector', no); uv = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv)
        p = gira(co.reshape(-1, 3)[vi] - np.float32([0, 0, d['presa']])); no = gira(no.reshape(-1, 3)); no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-12; uv = uv.reshape(-1, 2) * [1, -1] + [0, 1]
        t, inv = np.unique(np.concatenate([p, no, uv], 1).round(5).astype(np.float32), axis=0, return_inverse=True); I = inv.ravel()[idx].astype(np.uint16); tri[nome] = len(I) // 3
        G['meshes'].append({'name': nome, 'primitives': [{'attributes': {'POSITION': acc(t[:, :3], 'VEC3', 5126, 34962, True), 'NORMAL': acc(t[:, 3:6], 'VEC3', 5126, 34962), 'TEXCOORD_0': acc(t[:, 6:], 'VEC2', 5126, 34962)}, 'indices': acc(I, 'SCALAR', 5123, 34963), 'material': 0}]})
        G['nodes'][0]['children'].append(len(G['nodes'])); G['nodes'].append({'name': nome, 'mesh': len(G['meshes']) - 1})
    if 'presa2' in d: G['nodes'][0]['children'].append(len(G['nodes'])); G['nodes'].append({'name': 'presa2', 'translation': [0, round(d['presa2'] - d['presa'], 4), 0]})
    G['images'][0]['bufferView'] = vista(png)
    while len(bin_) % 4: bin_.append(0)
    G['buffers'] = [{'byteLength': len(bin_)}]; j = json.dumps(G, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    dati = struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(bin_)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_)
    assert sum(tri.values()) <= 1500, (id_, tri); os.makedirs(FUORI, exist_ok=True); open(os.path.join(FUORI, id_ + '.glb'), 'wb').write(dati); print('FATTO', id_, sum(tri.values()), tri, len(dati) // 1024, 'KB')

for i in CHIESTE or ARMI: fai(i)
