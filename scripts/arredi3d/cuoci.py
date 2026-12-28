"""Cuoce gli arredi 3D di uno strato: geometria leggera + atlante a inchiostro, in un file js per strato.
Uso: python cuoci.py <strato 0..11> [--prova cartella] [--lato 2048] [--ricco]
--ricco: gli stessi pezzi con volumi veri per la luce viva (ricco.py), in art/arredi/strato_NNr.js, senza pavimento
Serve `pip install bpy pillow` (Python 3.13). Uscita: art/arredi/strato_NN.js"""
import bpy, sys, os, math, json, base64, io, struct, random, types
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI); sys.dont_write_bytecode = True
import pezzi, strati, strati_b

ARG = sys.argv[1:]; S = int(ARG[0]) if ARG and ARG[0].isdigit() else 0; PROVA = ARG[ARG.index('--prova') + 1] if '--prova' in ARG else None
RICCO = '--ricco' in ARG
if RICCO: import ricco; pezzi.RICCO = ricco
LATO = int(ARG[ARG.index('--lato') + 1]) if '--lato' in ARG else 2048
USCITA = os.path.join(QUI, '..', '..', 'art', 'arredi')


def scena():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = False
    sc.view_settings.view_transform = 'Standard'; sc.cycles.max_bounces = 0
    return sc


CHINA = tuple((x / 255 / 1.055 + .0521) ** 2.4 for x in (0x1E, 0x24, 0x28))   # la china: blu-verde scurissimo, mai nero puro


class Nodi:
    def __init__(s, mat): s.t = mat.node_tree; s.t.nodes.clear()
    def n(s, tipo, **k):
        x = s.t.nodes.new(tipo)
        for a, b in k.items(): setattr(x, a, b)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def m(s, op, a, b=None, clamp=False):
        x = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: s.l(v, x.inputs[i])
        return x.outputs[0]
    def rampa(s, v, a, b, c=0., d=1.):
        x = s.n('ShaderNodeMapRange', clamp=True, interpolation_type='SMOOTHSTEP'); s.l(v, x.inputs[0])
        for i, q in enumerate((a, b, c, d)): x.inputs[i + 1].default_value = q
        return x.outputs[0]


def materiale(toro=0):
    """china e tinte piatte: tre gradini d'ombra a bordo netto, trattini e crepe radi, contorno di china. toro=lato del mattone ripetibile"""
    mat = bpy.data.materials.new('inchiostro'); mat.use_nodes = True; N = Nodi(mat)
    col = N.n('ShaderNodeAttribute', attribute_name='tinta'); tip = N.n('ShaderNodeAttribute', attribute_name='tipo'); loc = N.n('ShaderNodeAttribute', attribute_name='loc')
    geo = N.n('ShaderNodeNewGeometry'); lc = loc.outputs['Vector']
    def rum(scala, det=3, vec=None, asse=None):
        x = N.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = scala; x.inputs['Detail'].default_value = det; v = vec or lc
        if asse:
            mp = N.n('ShaderNodeVectorMath', operation='MULTIPLY'); mp.inputs[1].default_value = asse; N.l(v, mp.inputs[0]); v = mp.outputs[0]
        N.l(v, x.inputs['Vector']); return x.outputs[0]
    # maschere per tipo
    def eq(k): return N.m('COMPARE', tip.outputs['Fac'], k), None
    def ism(k):
        x = N.n('ShaderNodeMath', operation='COMPARE'); N.l(tip.outputs['Fac'], x.inputs[0]); x.inputs[1].default_value = k; x.inputs[2].default_value = .3; return x.outputs[0]
    if RICCO and not toro: return ricco.materiale(N, col, tip, lc, geo, ism, rum, mat)
    legno, luce, pietra = ism(1), ism(5), ism(0)
    if toro:   # rumore che si ripete ogni `toro` caselle (toro in 4D)
        sx = N.n('ShaderNodeSeparateXYZ'); N.l(geo.outputs['Position'], sx.inputs[0]); w = 2 * math.pi / toro
        def tr(scala, det):
            R = toro / (2 * math.pi) * scala; cb = N.n('ShaderNodeCombineXYZ')
            for i, (o, f) in enumerate(((0, 'COSINE'), (0, 'SINE'), (1, 'COSINE'))): N.l(N.m('MULTIPLY', N.m(f, N.m('MULTIPLY', sx.outputs[o], w)), R), cb.inputs[i])
            x = N.n('ShaderNodeTexNoise', noise_dimensions='4D'); x.inputs['Scale'].default_value = 1; x.inputs['Detail'].default_value = det
            N.l(cb.outputs[0], x.inputs['Vector']); N.l(N.m('MULTIPLY', N.m('SINE', N.m('MULTIPLY', sx.outputs[1], w)), R), x.inputs['W']); return x.outputs[0]
        macchia, fine = tr(1.6, 3), tr(9, 4)
    else: macchia, fine = rum(3.2, 3), rum(17, 4)
    vena = rum(4.5, 4, asse=(9, 9, .8))
    # stile china e tinte piatte: due toni di base a bordo netto, venature e crepe rade, niente grana fotografica
    val = N.rampa(macchia, .515, .525, .88, 1.04)
    val = N.m('MULTIPLY', val, N.m('SUBTRACT', 1, N.m('MULTIPLY', legno, N.rampa(vena, .56, .575, .0, .42))))
    crepa = N.m('ABSOLUTE', N.m('SUBTRACT', macchia, .5))
    crepe = N.m('MULTIPLY', pietra, N.m('MULTIPLY', N.rampa(crepa, .0025 if toro else .005, .0035 if toro else .007, 1, 0), N.rampa(fine, .50, .53, 0, 1)))
    # luce dall'alto e ombra ambiente, ridotte a tre gradini
    sn = N.n('ShaderNodeSeparateXYZ'); N.l(geo.outputs['Normal'], sn.inputs[0]); alto = N.rampa(sn.outputs[2], -.5, .9, .55, 1.12)
    ao = N.n('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = .42
    occ = N.rampa(ao.outputs['AO'], .18, .85, .10, 1)
    luceV = N.m('ADD', N.m('MULTIPLY', alto, occ), N.m('MULTIPLY', N.m('SUBTRACT', macchia, .5), .18))   # il bordo dell'ombra trema come a mano
    gradini = N.m('ADD', N.m('ADD', .24, N.rampa(luceV, .36, .39, 0, .32)), N.rampa(luceV, .74, .77, 0, .48))
    # trattini corti e staccati: righe lungo la diagonale, interrotte, solo nella mezza ombra e qualcuno sparso in luce
    if not toro:
        sp = N.n('ShaderNodeSeparateXYZ'); N.l(geo.outputs['Position'], sp.inputs[0])
        diag = N.m('ADD', N.m('ADD', sp.outputs[0], sp.outputs[1]), N.m('MULTIPLY', sp.outputs[2], 1.25)); lungo = N.m('SUBTRACT', N.m('ADD', sp.outputs[0], sp.outputs[1]), N.m('MULTIPLY', sp.outputs[2], .8))
        onda = N.m('ADD', N.m('MULTIPLY', diag, 13), N.m('MULTIPLY', macchia, 2.2)); riga = N.m('ABSOLUTE', N.m('SUBTRACT', N.m('FRACT', onda), .5))
        fila = N.m('MULTIPLY', N.m('FLOOR', onda), .37); taglio = N.m('FRACT', N.m('ADD', N.m('MULTIPLY', lungo, 4.2), fila))
        tratti = N.m('MULTIPLY', N.m('MULTIPLY', N.rampa(riga, .10, .15, 1, 0), N.rampa(taglio, .50, .54, 1, 0)), N.m('MAXIMUM', N.m('MULTIPLY', N.rampa(luceV, .30, .34, 0, 1), N.rampa(luceV, .62, .66, 1, 0)), N.rampa(fine, .60, .62, 0, 1)))
        segni = N.m('MAXIMUM', crepe, N.m('MULTIPLY', tratti, .85))
    else: segni = N.m('MAXIMUM', crepe, N.rampa(fine, .665, .675, 0, .8))
    # contorno interno: filo di china sugli spigoli, spezzato qua e là
    def spig(r):
        b = N.n('ShaderNodeBevel', samples=8); b.inputs['Radius'].default_value = r; d = N.n('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        N.l(b.outputs[0], d.inputs[0]); N.l(geo.outputs['Normal'], d.inputs[1]); return N.m('SUBTRACT', 1, d.outputs['Value'])
    filo = N.m('MULTIPLY', N.rampa(spig(.017), .045, .085, 0, 1), N.rampa(macchia, .40, .43, .35, 1))
    val = N.m('MULTIPLY', val, gradini)
    val = N.m('ADD', N.m('MULTIPLY', val, N.m('SUBTRACT', 1, luce)), N.m('MULTIPLY', luce, N.rampa(sn.outputs[2], .0, .1, .72, 1.05)))   # luci: due tinte piatte
    china = N.m('MAXIMUM', filo, N.m('MULTIPLY', segni, N.m('SUBTRACT', 1, luce)))
    cm = N.n('ShaderNodeVectorMath', operation='SCALE'); N.l(col.outputs['Vector'], cm.inputs[0]); N.l(val, cm.inputs['Scale'])
    mx = N.n('ShaderNodeMix', data_type='VECTOR'); N.l(china, mx.inputs['Factor']); N.l(cm.outputs[0], mx.inputs[4]); mx.inputs[5].default_value = CHINA; mx = types.SimpleNamespace(outputs=[mx.outputs[1]])
    em = N.n('ShaderNodeEmission'); N.l(mx.outputs[0], em.inputs[0]); out = N.n('ShaderNodeOutputMaterial'); N.l(em.outputs[0], out.inputs[0])
    return mat


def lin(c): return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def pulisci(M):
    """toglie le facce che nessuno vedrà mai: sotto terra o murate dentro altri pezzi"""
    V = M.v; T = BVHTree.FromPolygons(V, M.f, epsilon=0); rnd = random.Random(3); tieni = []
    for i, f in enumerate(M.f):
        P = [V[k] for k in f]; c = sum(P, Vector()) / len(P); n = Vector()
        for a, b in zip(P, P[1:] + P[:1]): n += (a - c).cross(b - c)
        if n.length < 1e-9: continue
        n.normalize()
        if max(p.z for p in P) < .004 or (n.z < -.75 and c.z < .06): continue
        if len(P) == 4 and M.tipo[i] != pezzi.STOFFA:
            lib = 0; prove = [c] + [c.lerp(p, .72) for p in P]
            for o in prove:
                for _ in range(5):
                    d = (n + Vector([rnd.uniform(-1, 1) for _ in range(3)]) * .75).normalized()
                    if T.ray_cast(o + n * .002, d, .10)[0] is None: lib += 1; break
            if not lib: continue
        tieni.append(i)
    M.f, M.col, M.tipo = [M.f[i] for i in tieni], [M.col[i] for i in tieni], [M.tipo[i] for i in tieni]


def oggetto(nome, modelli, mat, passo=0):
    V, F, col, tipo, loc, chi = [], [], [], [], [], []
    for k, M in enumerate(modelli):
        n0 = len(V); dx = Vector((k * passo, 0, 0))
        V += [v + dx for v in M.v]; F += [[n0 + i for i in f] for f in M.f]; col += [lin(ricco.tinta(c, t) if RICCO else c) for c, t in zip(M.col, M.tipo)]; tipo += M.tipo; loc += M.loc; chi += [k] * len(M.f)
    me = bpy.data.meshes.new(nome); me.from_pydata(V, [], F); me.update()
    for n, t, d, dati, k in (('tinta', 'FLOAT_VECTOR', 'FACE', col, 'vector'), ('tipo', 'FLOAT', 'FACE', tipo, 'value'), ('loc', 'FLOAT_VECTOR', 'POINT', loc, 'vector'), ('chi', 'INT', 'FACE', chi, 'value'), ('mt', 'INT', 'FACE', [ricco.materia(c, t) if RICCO else 0 for M in modelli for c, t in zip(M.col, M.tipo)], 'value')):
        me.attributes.new(n, t, d).data.foreach_set(k, np.array(dati, dtype='i4' if t == 'INT' else 'f4').ravel())
    me.materials.append(mat); o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); return o


def webp(img_px, w, h, q):
    from PIL import Image
    a = (np.clip(img_px, 0, 1) * 255 + .5).astype('u1').reshape(h, w, -1)[::-1, :, :3]; im = Image.fromarray(a)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue(), im


def cuoci_modelli(sc, modelli, LATO=LATO, q=74, liscio=38, prova=None):
    """cuoce i modelli in un atlante e li esporta: (intestazioni, geometria, webp dell'atlante, oggetto, piano d'appoggio)"""
    for M in modelli: pulisci(M)
    mat = materiale()
    if RICCO:   # un oggetto per volta, per alleggerirlo da solo; poi tutti insieme come sempre
        parti = []
        for k, M in enumerate(modelli):
            pz = oggetto(M.nome, [M], mat); ricco.alleggerisci(pz, ricco.TETTO[M.uso]); pz.data.attributes['chi'].data.foreach_set('value', np.full(len(pz.data.polygons), k, 'i4')); pz.location.x = 12 * k; parti.append(pz)
        bpy.ops.object.select_all(action='DESELECT')
        for pz in parti: pz.select_set(True)
        bpy.context.view_layer.objects.active = parti[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    else: o = oggetto('arredi', modelli, mat, 12.0)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data; uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].uv.foreach_get('vector', uv)
    # densità: i pezzi grandi e lontani occupano meno atlante
    sc_f = np.array([M.scala_uv for M in modelli])[[a.value for a in me.attributes['chi'].data]]
    per_loop = np.repeat(sc_f, [p.loop_total for p in me.polygons]); uv = uv.reshape(-1, 2) * per_loop[:, None]; me.uv_layers[0].uv.foreach_set('vector', uv.ravel().astype('f4'))
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=2.2 / LATO, margin_method='FRACTION', rotate=True, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, 0, -.001)); terra = bpy.context.object; terra.select_set(False)
    img = bpy.data.images.new('atlante', LATO, LATO, float_buffer=False); nd = mat.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = img; mat.node_tree.nodes.active = nd
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    sc.render.bake.margin = 3; bpy.ops.object.bake(type='EMIT', margin=3)
    px = np.empty(LATO * LATO * 4, 'f4'); img.pixels.foreach_get(px); atl, im = webp(px, LATO, LATO, q)
    if prova: im.save(prova)
    # esportazione: posizioni int16 (1/2000 di casella), normali int8, uv uint16, luce uint8, indici uint16
    me.set_sharp_from_angle(angle=math.radians(50 if RICCO else liscio))
    if RICCO: bpy.context.view_layer.objects.active = o; w = o.modifiers.new('peso', 'WEIGHTED_NORMAL'); w.keep_sharp = True; bpy.ops.object.modifier_apply(modifier='peso'); me = o.data
    me.calc_loop_triangles()
    nl = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', nl); nl = nl.reshape(-1, 3)
    uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].uv.foreach_get('vector', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    chi = np.empty(len(me.polygons), 'i4'); me.attributes['chi'].data.foreach_get('value', chi); tp = np.empty(len(me.polygons), 'f4'); me.attributes['tipo'].data.foreach_get('value', tp)
    mt = np.empty(len(me.polygons), 'i4'); me.attributes['mt'].data.foreach_get('value', mt)
    tri = [[] for _ in modelli]
    for t in me.loop_triangles: tri[chi[t.polygon_index]].append((tuple(t.loops), 255 if tp[t.polygon_index] == 5 else int(mt[t.polygon_index]) * 16))
    testa, corpo = [], b''
    for k, M in enumerate(modelli):
        tab, righe, ind = {}, [], []
        for ls, tt in tri[k]:
            for l in ls:
                p = co[vi[l]]; q = (round((p[0] - 12 * k) * 2000), round(p[2] * 2000), round(-p[1] * 2000)); n = nl[l]
                r = tuple(max(-32767, min(32767, x)) for x in q) + (round(n[0] * 127), round(n[2] * 127), round(-n[1] * 127), tt) + (round(uv[l][0] * 65535), round(uv[l][1] * 65535))
                if r not in tab: tab[r] = len(righe); righe.append(r)
                ind.append(tab[r])
        assert len(righe) < 65536, M.nome
        a = np.array(righe, 'i8'); alt = max(v.z for v in M.v)
        testa.append(dict(n=M.nome, uso=M.uso, peso=M.peso, base=M.base, alt=round(alt, 2), v=len(righe), i=len(ind), luce=list(M.emette) if any(M.tipo[j] == 5 for j in range(len(M.tipo))) else None))
        corpo += a[:, :3].astype('<i2').tobytes() + a[:, 7:9].astype('<u2').tobytes() + a[:, 3:6].astype('i1').tobytes() + a[:, 6].astype('u1').tobytes()
        corpo += b'\0' * (-len(corpo) % 4); corpo += np.array(ind, '<u2').tobytes(); corpo += b'\0' * (-len(corpo) % 4)
    return testa, corpo, atl, o, terra


def scrivi(nome, testa, corpo, atl, pav=None):
    d64 = lambda x: base64.b64encode(x).decode(); os.makedirs(USCITA, exist_ok=True); f = f'{USCITA}/strato_{S + 1:02d}{"r" if RICCO else ""}.js'
    dati = dict(nome=nome, modelli=testa, geo=d64(corpo), atlante='data:image/webp;base64,' + d64(atl))
    if pav: dati['pavimento'] = 'data:image/webp;base64,' + d64(pav)
    if RICCO: dati['materia'] = 1      # il lume di ogni vertice dice anche la materia: 16 per il suo numero; 255 = vetro acceso
    with open(f, 'w') as h:
        h.write('/* Arredi 3D originali de Il Baratro, generati da scripts/arredi3d (non modificare a mano) */\n(function(r){(r.SQ_ARREDI_DATI=r.SQ_ARREDI_DATI||{})[' + (f'"{S}r"' if RICCO else str(S)) + ']=' + json.dumps(dati, separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
    import subprocess; subprocess.run(['node', os.path.join(QUI, 'comprimi.mjs'), f], check=True)  # stringe la geometria, senza perdite
    print('STRATO', S, 'modelli', len(testa), 'tri', sum(t['i'] for t in testa) // 3, 'geo KB', len(corpo) // 1024, 'atlante KB', len(atl) // 1024, 'file KB', os.path.getsize(f) // 1024)
    for t in testa: print('  ', t['uso'], t['n'], t['i'] // 3, t['alt'])


def main():
    sc = scena(); K = strati.STRATI[S](); random.seed(S); modelli = K['modelli']
    testa, corpo, atl, o, terra = cuoci_modelli(sc, modelli, prova=f'{PROVA}/atlante_{S}.jpg' if PROVA else None)
    if RICCO: scrivi(K['nome'], testa, corpo, atl); return
    # pavimento ripetibile, visto dall'alto
    o.hide_render = True; terra.hide_render = True; LP = 4
    P = K['pavimento'](); mp = materiale(LP); base = oggetto('pav', [P], mp)
    for ix in (-1, 0, 1):
        for iy in (-1, 0, 1):
            if ix or iy: c = base.copy(); c.location = (ix * LP, iy * LP, 0); sc.collection.objects.link(c)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.data.ortho_scale = LP; cam.location = (LP / 2, LP / 2, 20); sc.camera = cam
    sc.render.resolution_x = sc.render.resolution_y = 1024; sc.cycles.samples = 16; sc.render.image_settings.file_format = 'PNG'; tmp = f'/tmp/pav_{S}.png'; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True)
    from PIL import Image
    ip = Image.open(tmp).convert('RGB'); b = io.BytesIO(); ip.save(b, 'WEBP', quality=72, method=6); pav = b.getvalue()
    if PROVA: ip.save(f'{PROVA}/pav_{S}.jpg')
    scrivi(K['nome'], testa, corpo, atl, pav)
    if PROVA: anteprima(sc, o, modelli)


def anteprima(sc, o, modelli):
    """foglio di contatto dei pezzi, per controllarli a vista"""
    for x in list(bpy.data.objects):
        if x.name.startswith('pav'): bpy.data.objects.remove(x)
    n = len(modelli); col = 6; me = o.data; off = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', off); off = off.reshape(-1, 3); k0 = 0; X = Y = 0; riga = 0
    for k, M in enumerate(modelli):
        w = max(max(abs(v.x), abs(v.y)) for v in M.v) * 2 + .5
        if X + w > 17: X = 0; Y -= riga + .6; riga = 0
        off[k0:k0 + len(M.v)] += np.array([X + w / 2 - 12 * k, Y - w / 2, 0]); X += w; riga = max(riga, w); k0 += len(M.v)
    me.vertices.foreach_set('co', off.ravel()); me.update(); o.hide_render = False
    cam = sc.camera; cam.rotation_euler = (math.radians(50), 0, 0); alt = -Y + riga + 3; cam.data.ortho_scale = max(18, alt); d = Vector((0, -math.sin(math.radians(50)), math.cos(math.radians(50))))
    cam.location = Vector((8.5, (Y - riga) / 2 + .8, .5)) + d * 40; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .05, .05, 1)
    sc.render.resolution_x = 1500; sc.render.resolution_y = int(1500 * min(1.2, alt * .85 / 18)); sc.cycles.samples = 10; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = f'{PROVA}/pezzi_{S}.jpg'; bpy.ops.render.render(write_still=True)



if __name__ == '__main__': main()
