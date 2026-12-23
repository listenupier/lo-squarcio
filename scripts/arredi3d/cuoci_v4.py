"""Arredi di uno strato nello stile delle tavole v4: prende i modelli del file .blend consegnato con le tavole,
li alleggerisce, cuoce colore e ombra ambiente (senza luce: quella la mette il gioco) e compone i pezzi del tabellone.
Uso: python cuoci_v4.py <strato-NN-oggetti.blend> <strato, da 1 a 12> [--prova immagine.jpg] [--uscita file.js]      Uscita: art/arredi/strato_NNv4.js
Serve `pip install bpy pillow` (Python 3.13)."""
import bpy, sys, os, math, json, base64, io
import numpy as np
from mathutils import Matrix, Vector
QUI = os.path.dirname(os.path.abspath(__file__)); LATO = 2048
BLEND = sys.argv[1]; NS = int(sys.argv[2]); USCITA = sys.argv[sys.argv.index('--uscita') + 1] if '--uscita' in sys.argv else os.path.join(QUI, '..', '..', 'art', 'arredi', 'strato_%02dv4.js' % NS)
PROVA = sys.argv[sys.argv.index('--prova') + 1] if '--prova' in sys.argv else None
g90 = math.pi / 2

# triangoli massimi per oggetto: il telefono deve disegnarne una trentina insieme
NOMI = {1: 'Haldrim', 2: 'Vessarak'}
TETTO = {1: {'barile': 800, 'cassa': 1100, 'cassa-lunga': 1300, 'argano': 2000, 'corda': 700, 'gru': 2200, 'passerella': 1500, 'lampione': 900},
    2: {'balle-stoffa': 900, 'bancone-registri': 1300, 'bilancia': 1600, 'scaffale-merci': 1900, 'muro-balle': 1600, 'candele': 700, 'portico': 1800, 'bilancia-gigante': 2600, 'sacchi': 1000, 'carretto': 2000}}[NS]

# pezzi del tabellone: (nome, uso, peso, base, [(oggetto, x, y, z, giro, scala)...]); 1 = una casella
PEZZI = {1: [
    ('barile', 'blocco', 1, 1, [('barile', 0, 0, 0, 0, .9)]),
    ('barili', 'blocco', 1.2, 1, [('barile', -.2, .18, 0, .4, .56), ('barile', .24, .05, 0, 1.7, .5), ('barile', -.06, -.27, 0, 2.6, .46)]),
    ('cassa', 'blocco', 1, 1, [('cassa', 0, 0, 0, .06, .92)]),
    ('casse', 'blocco', 1.2, 1, [('cassa', -.16, .1, 0, .1, .62), ('cassa', -.12, .1, .54, .5, .42), ('barile', .3, -.18, 0, 0, .4)]),
    ('cassa lunga', 'blocco2', 1, 2, [('cassa-lunga', 0, 0, 0, .02, .95)]),
    ('muro rotto', 'blocco2', 1.2, 2, [('muro-rotto', 0, 0, 0, 0, .66)]),
    ('argano', 'blocco2', 1, 2, [('argano', 0, 0, 0, 0, .76), ('corda', .62, -.32, 0, .5, .3)]),
    ('carico', 'blocco2', 1, 2, [('cassa-lunga', -.2, .06, 0, 0, .74), ('barile', .74, -.12, 0, 0, .46), ('cassa', -.3, .06, .64, .3, .42)]),
    ('corda', 'minuto', 1, 1, [('corda', 0, 0, 0, 0, .4)]),
    ('lampione', 'luce', 1, 1, [('lampione', 0, 0, 0, 0, .46)]),
    ('arcata', 'fondo', 1.6, 3.6, [('arcata', 0, 0, 0, 0, 1)]),
    ('arcata e casse', 'fondo', 1, 3.8, [('arcata', 0, 0, 0, 0, 1), ('cassa', .2, -.1, 0, .3, .8), ('barile', -.65, -.2, 0, 0, .8)]),
    ('pilastro', 'fondo', 1, 1.3, [('pilastro', 0, 0, 0, 0, 1)]),
    ('gru', 'fondo', 1, 2.2, [('gru', 0, .4, 0, 0, 1)]),
    ('muro alto', 'fondo', 1, 3, [('muro-rotto', 0, 0, 0, 0, 1)]),
    ('passerella', 'bordo', 1, 3.8, [('passerella', 0, 0, 0, g90, .9)]),
    ('barili bordo', 'bordo', 1, 1.6, [('barile', -.4, .1, 0, 0, .8), ('barile', .4, 0, 0, 1, .74), ('barile', 0, -.6, 0, 2, .7)]),
    ('casse bordo', 'bordo', 1, 1.8, [('cassa', -.3, 0, 0, .3, .9), ('cassa', .5, -.35, 0, -.2, .6), ('cassa', -.25, 0, .78, .8, .55)]),
    ('argano bordo', 'bordo', .8, 2, [('argano', 0, 0, 0, 0, 1)]),
    ('corda bordo', 'bordo', .5, 1.2, [('corda', 0, 0, 0, 0, .8)]),
    ('rovina bordo', 'bordo', .8, 2, [('muro-rotto', -.1, 0, 0, 0, .8)]),
], 2: [
    ('balle', 'blocco', 1.3, 1, [('balle-stoffa', 0, 0, 0, .08, .6)]),
    ('sacchi', 'blocco', 1, 1, [('sacchi', 0, 0, 0, .3, .6)]),
    ('balle e sacchi', 'blocco', 1, 1, [('balle-stoffa', -.05, .16, 0, .05, .54), ('sacchi', .1, -.27, 0, 0, .34)]),
    ('bancone', 'blocco2', 1.2, 2, [('bancone-registri', 0, 0, 0, 0, .88)]),
    ('bilancia', 'blocco2', 1, 2, [('bilancia', 0, 0, 0, 0, .66)]),
    ('scaffale', 'blocco2', 1, 2, [('scaffale-merci', 0, .08, 0, 0, .74)]),
    ('muro di balle', 'blocco2', 1.2, 2, [('muro-balle', 0, 0, 0, 0, .6)]),
    ('sacchetti', 'minuto', 1, 1, [('sacchi', 0, 0, 0, .7, .24)]),
    ('candele', 'luce', 1, 1, [('candele', 0, 0, 0, 0, .44)]),
    ('portico', 'fondo', 1.6, 3.6, [('portico', 0, 0, 0, 0, 1.1)]),
    ('grande bilancia', 'fondo', .8, 4, [('bilancia-gigante', 0, 0, 0, 0, .52)]),
    ('scaffalone', 'fondo', 1.2, 2.4, [('scaffale-merci', 0, 0, 0, 0, 1.15)]),
    ('scaffale e balle', 'fondo', 1, 3.6, [('scaffale-merci', -.8, 0, 0, 0, 1), ('balle-stoffa', .95, -.1, 0, .15, .95), ('balle-stoffa', .9, -.05, .8, -.1, .7)]),
    ('sacchi bordo', 'bordo', 1, 1.6, [('sacchi', 0, 0, 0, 0, .95)]),
    ('carretto', 'bordo', 1, 2.4, [('carretto', 0, 0, 0, .5, .85)]),
    ('balle bordo', 'bordo', 1, 1.9, [('balle-stoffa', -.3, .1, 0, .2, .95), ('sacchi', .6, -.35, 0, 1.2, .6)]),
    ('muro di balle bordo', 'bordo', .8, 3, [('muro-balle', 0, 0, 0, .06, .9)]),
]}[NS]


def carica():
    """ogni oggetto del .blend diventa una mesh sola, centrata, coi piedi a zero; 'gen' conserva le coordinate del suo materiale"""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    with bpy.data.libraries.load(BLEND) as (a, b): b.collections = [c for c in a.collections if not c.endswith('gancio') and not c.startswith('STUDIO')]   # il gancio sta appeso, lo studio ha solo luci: non servono
    for c in b.collections:
        sc.collection.children.link(c); c.hide_viewport = False
        for o in [o for o in c.all_objects if o]:   # Blender non calcola la posizione di chi è nascosto
            o.hide_viewport = False
            if not o.parent: o.matrix_world = o.matrix_basis.copy()
    for o in [o for c in b.collections for o in c.all_objects]:
        for m in o.modifiers:
            if m.type == 'BEVEL': m.segments = 1
        if o.type == 'CURVE': o.data.bevel_resolution = 1; o.data.resolution_u = 2 if 'corda' in o.users_collection[0].name else 4
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); fatti = {}
    for c in b.collections:
        parti = []
        for o in c.all_objects:
            if o.type not in ('MESH', 'CURVE', 'SURFACE', 'FONT'): continue
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            mn = co.min(0); gen = (co - mn) / np.maximum(np.ptp(co, 0), 1e-4)
            me.attributes.new('gen', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', gen.astype('f4').ravel())
            me.attributes.new('lume', 'FLOAT', 'FACE').data.foreach_set('value', np.full(len(me.polygons), 1. if o.material_slots and o.material_slots[0].material.name.startswith(('Haldrim.004', 'Luce', 'Cera')) else 0., 'f4'))
            me.transform(o.matrix_world); q = bpy.data.objects.new('p', me); sc.collection.objects.link(q); parti.append(q)
        bpy.ops.object.select_all(action='DESELECT')
        for q in parti: q.select_set(True)
        bpy.context.view_layer.objects.active = parti[0]; bpy.ops.object.join(); u = bpy.context.view_layer.objects.active; nome = c.name.replace('strato-%02d-' % NS, '').replace('M%02d_' % NS, '')
        co = np.empty(len(u.data.vertices) * 3, 'f4'); u.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); m = (co.min(0) + co.max(0)) / 2
        u.data.transform(Matrix.Translation((-m[0], -m[1], -co[:, 2].min()))); fatti[nome] = u
        n = sum(len(p.vertices) - 2 for p in u.data.polygons); t = TETTO.get(nome, n)
        if n > t: m = u.modifiers.new('meno', 'DECIMATE'); m.ratio = t / n; bpy.ops.object.modifier_apply(modifier='meno')
    for c in b.collections: sc.collection.children.unlink(c)
    return sc, fatti


def main():
    sc, O = carica(); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
    w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
    for m in bpy.data.materials:
        t = m.node_tree
        for n in list(t.nodes):
            if n.type == 'TEX_NOISE' and not n.inputs['Vector'].is_linked:
                a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'gen'; t.links.new(a.outputs['Vector'], n.inputs['Vector'])
    nomi = list(O); tutti = [O[n] for n in nomi]
    for i, o in enumerate(tutti):
        o.location.x = 40 * i; o.data.attributes.new('chi', 'INT', 'FACE').data.foreach_set('value', np.full(len(o.data.polygons), i, 'i4'))
    bpy.ops.object.select_all(action='DESELECT')
    for o in tutti: o.select_set(True)
    bpy.context.view_layer.objects.active = tutti[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me = o.data
    for u in list(me.uv_layers): me.uv_layers.remove(u)
    me.uv_layers.new(name='uv')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(55), island_margin=0, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=2.2 / LATO, margin_method='FRACTION', rotate=True, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, 0, -.001)); bpy.context.object.select_set(False)
    img = bpy.data.images.new('atlante', LATO, LATO)
    for m in {s.material for s in o.material_slots}: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    bpy.context.view_layer.objects.active = o; o.select_set(True); sc.render.bake.margin = 3
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR', 'DIRECT', 'INDIRECT'}, margin=3)
    px = np.empty(LATO * LATO * 4, 'f4'); img.pixels.foreach_get(px)
    from PIL import Image
    im = Image.fromarray((np.clip(px, 0, 1) * 255 + .5).astype('u1').reshape(LATO, LATO, 4)[::-1, :, :3]); b = io.BytesIO(); im.save(b, 'WEBP', quality=76, method=6); atl = b.getvalue()
    if PROVA: im.save(PROVA)
    me.set_sharp_from_angle(angle=math.radians(35)); me.calc_loop_triangles()
    def leggi(d, k, n, t='f4'): a = np.empty(len(d) * n, t); d.foreach_get(k, a); return a.reshape(-1, n) if n > 1 else a
    N, UV, VI, CO = leggi(me.corner_normals, 'vector', 3), leggi(me.uv_layers[0].uv, 'vector', 2), leggi(me.loops, 'vertex_index', 1, 'i4'), leggi(me.vertices, 'co', 3)
    chi, lum = leggi(me.attributes['chi'].data, 'value', 1, 'i4'), leggi(me.attributes['lume'].data, 'value', 1)
    T, TP = leggi(me.loop_triangles, 'loops', 3, 'i4'), leggi(me.loop_triangles, 'polygon_index', 1, 'i4')
    base = {}
    for i, n in enumerate(nomi):
        tt = T[chi[TP] == i]; cc = CO[VI[tt]]; tt = tt[~(cc[:, :, 2].max(1) < .012)]; ls = tt.ravel()   # via le facce appoggiate a terra
        base[n] = (CO[VI[ls]] - [40 * i, 0, 0], N[ls], UV[ls], np.repeat(lum[chi == i].max(initial=0) * 0 + lum[TP[(chi[TP] == i)]][~(cc[:, :, 2].max(1) < .012)], 3))
    testa, corpo = [], b''
    for nome, uso, peso, largo, parti in PEZZI:
        R = []
        for (ogg, x, y, z, giro, s) in parti:
            p, n, uv, l = base[ogg]; c, q = math.cos(giro), math.sin(giro); M = np.array([[c, -q, 0], [q, c, 0], [0, 0, 1]])
            p = p @ M.T * s + [x, y, z]; n = n @ M.T
            R.append(np.concatenate([np.round(np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1) * 2000), np.round(np.stack([n[:, 0], n[:, 2], -n[:, 1]], 1) * 127), np.round(l * 255)[:, None], np.round(np.clip(uv, 0, 1) * 65535)], 1))
        a = np.concatenate(R).astype('i8'); r, ind = np.unique(a, axis=0, return_inverse=True); assert len(r) < 65536 and abs(r[:, :3]).max() < 32767, nome
        ind = ind.ravel(); luce = [1, .95, .85] if r[:, 6].any() else None
        testa.append(dict(n=nome, uso=uso, peso=peso, base=largo, alt=round(r[:, 1].max() / 2000, 2), v=len(r), i=len(ind), luce=luce))
        corpo += r[:, :3].astype('<i2').tobytes() + b'\0' * 0 + r[:, 7:9].astype('<u2').tobytes() + r[:, 3:6].astype('i1').tobytes() + r[:, 6].astype('u1').tobytes(); corpo += b'\0' * (-len(corpo) % 4)
        corpo += ind.astype('<u2').tobytes(); corpo += b'\0' * (-len(corpo) % 4)
    d64 = lambda x: base64.b64encode(x).decode(); f = USCITA
    with open(f, 'w') as h:
        h.write('/* Arredi di ' + NOMI[NS] + ' nello stile v4, generati da scripts/arredi3d/cuoci_v4.py (non modificare a mano) */\n(function(r){(r.SQ_ARREDI_DATI=r.SQ_ARREDI_DATI||{})["' + str(NS - 1) + 'v4"]=' + json.dumps(dict(nome=NOMI[NS], modelli=testa, geo=d64(corpo), atlante='data:image/webp;base64,' + d64(atl)), separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
    print('geo KB', len(corpo) // 1024, 'atlante KB', len(atl) // 1024, 'file KB', os.path.getsize(f) // 1024)
    for t in testa: print(' ', t['uso'], t['n'], t['i'] // 3, 'alto', t['alt'], 'luce' if t['luce'] else '')


main()
