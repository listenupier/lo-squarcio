"""Arredi ricchi: gli stessi pezzi di strati.py, con volumi veri. Si accende con `cuoci.py <strato> --ricco` (file art/arredi/strato_NNr.js).
Le tavole larghe diventano assi, i blocchi alti conci, gli spigoli si consumano, rocce e legni prendono superfici mosse.
Alla fine ogni pezzo torna sotto un tetto di triangoli, perché il telefono ne disegna una trentina insieme."""
import bmesh, math
from mathutils import Vector, Euler, noise

PIETRA, LEGNO, FERRO, OSSO, STOFFA, LUCE = 0, 1, 2, 3, 4, 5
TETTO = dict(blocco=2300, blocco2=2900, fondo=3300, bordo=1900, minuto=450, luce=700, pozza=400)
MATERIA = {PIETRA: 2, LEGNO: 0, FERRO: 3, OSSO: 4, LUCE: 4}           # numeri di js/luce4.js
FITTO = {PIETRA: .13, LEGNO: .16, FERRO: .3, OSSO: .09, STOFFA: .1}   # lato massimo di una faccia, in caselle
MOSSA = {PIETRA: (.011, 5), LEGNO: (.005, 4), FERRO: (.003, 6), OSSO: (.004, 9), STOFFA: (.006, 6)}


COPERTINE = [(.40, .22, .12), (.33, .16, .09), (.17, .25, .15), (.14, .19, .30), (.46, .33, .13), (.42, .07, .09), (.27, .05, .07), (.30, .19, .13)]   # cuoi tinti dei libri


def materia(col, tipo):
    """di che cosa è fatta una faccia: 1 corda e tela, 5 carne, 6 verde quando il colore lo dice"""
    if tipo != STOFFA: return MATERIA[tipo]
    r, g, b = col
    return 6 if g > r * 1.04 and g > .3 else 5 if r > g * 1.2 and r > .3 else 1


def ammorbidisci(P, R):
    """spezzata -> curva (Catmull-Rom), un punto in più per tratto"""
    if len(P) < 3: return P, list(R)
    Q, S = [], []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        Q += [b, (b + c) * .5625 - (a + d) * .0625]; S += [R[i], (R[i] + R[i + 1]) / 2]
    return Q + [P[-1]], S + [R[-1]]


def spezza(M, dim, pos, rot, col, tipo, bev, jit, asse):
    """un parallelepipedo troppo liscio diventa assi accostate (legno) o conci (pietra). Torna True se ci ha pensato lui"""
    import pezzi
    if col == 'nero' or getattr(M, 'intero', False): return False
    ordine = sorted(range(3), key=lambda i: -dim[i]); L, W, S = (dim[i] for i in ordine)
    if tipo == LEGNO and W > .24: lungo, passo, k = ordine[1], .135, .007
    elif tipo == PIETRA and S > .13 and L > .62 and W > .3: lungo, passo, k = ordine[0], .42, .012
    else: return False
    n = max(2, round(dim[lungo] / passo)); q = M.q; tagli = [0] + [(i + q.uniform(-.16, .16)) / n for i in range(1, n)] + [1]
    m = Euler(rot).to_matrix(); M.intero = True
    for a, b in zip(tagli, tagli[1:]):
        d = list(dim); d[lungo] = dim[lungo] * (b - a) - k; c = Vector((0, 0, 0)); c[lungo] = dim[lungo] * ((a + b) / 2 - .5)
        if tipo == LEGNO: d[ordine[0]] *= 1 - q.uniform(0, .025); c[ordine[2]] += q.uniform(-.006, .006)
        else:
            for i in range(3):
                if i != lungo: d[i] *= 1 - q.uniform(0, .03)
        pezzi.box(M, d, Vector(pos) + m @ c, rot, col, tipo, bev, jit, ordine[0] if tipo == LEGNO and asse is None else asse)
    M.intero = False
    return True


def arricchisci(bm, tipo, loc, M, col):
    """smussa, infittisce e muove un pezzo appena fatto; torna lo strato con le coordinate del materiale (l'asse lungo resta z)"""
    q = bm.verts.layers.float_vector.new('loc')
    for v in bm.verts: v[q] = loc(v.co) if loc else v.co
    if tipo == LUCE or len(bm.faces) < 5 or any(len(e.link_faces) < 2 for e in bm.edges): return q
    xs = [[v.co[i] for v in bm.verts] for i in range(3)]; lati = sorted(max(x) - min(x) for x in xs); S, L = lati[0], lati[2]
    if S < .018 or L < .07: return q
    sp = {PIETRA: (.16, .028), LEGNO: (.14, .012), FERRO: (.12, .009), OSSO: (.12, .012), STOFFA: (.10, .010)}[tipo]
    bm.normal_update(); vivi = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > math.radians(48)]
    if vivi and len(vivi) < 90:
        bmesh.ops.bevel(bm, geom=vivi, offset=max(.003, min(S * sp[0], sp[1])), segments=1, affect='EDGES', profile=.5, clamp_overlap=True)
    grande = 1.7 if M.uso == 'fondo' else 1; fit = FITTO[tipo] * grande
    for _ in range(4):
        lunghi = [e for e in bm.edges if e.calc_length() > fit * 1.5]
        if not lunghi or len(bm.faces) > 1500: break
        bmesh.ops.subdivide_edges(bm, edges=lunghi, cuts=1, use_grid_fill=True)
    a, f = MOSSA[tipo]; a *= min(1, S / .16) * (1.4 if M.uso == 'fondo' else 1); o = Vector([M.q.uniform(0, 90) for _ in range(3)]); bm.normal_update(); sposta = []
    for v in bm.verts:
        p = v.co * f + o
        if tipo == LEGNO: p = Vector((v[q].x * 9, v[q].y * 9, v[q].z * 1.6)) + o
        k = noise.noise(p) + .5 * noise.noise(p * 2.7)
        if tipo in (PIETRA, OSSO): k -= max(0, noise.noise(p * .8 + o) - .28) * 5     # schegge saltate
        sposta.append(v.normal * k * a)
    for v, d in zip(bm.verts, sposta): v.co += d
    return q


def alleggerisci(o, tetto):
    """un oggetto solo: triangoli sotto il tetto, spigoli vivi segnati, normali pesate sulle facce grandi"""
    import bpy
    me = o.data; n = sum(len(p.vertices) - 2 for p in me.polygons); bpy.context.view_layer.objects.active = o
    if n > tetto: m = o.modifiers.new('meno', 'DECIMATE'); m.ratio = tetto / n; bpy.ops.object.modifier_apply(modifier='meno')
    return n


def materiale(N, col, tip, lc, geo, ism, rum, mat):
    """atlante della luce viva: solo quanto è chiuso, consumato o venato ogni punto. Il colore vero lo mettono le foto in js/luce4.js"""
    sn = N.n('ShaderNodeSeparateXYZ'); N.l(geo.outputs['Normal'], sn.inputs[0])
    def occ(r, a, b, c):
        x = N.n('ShaderNodeAmbientOcclusion', samples=16); x.inputs['Distance'].default_value = r; return N.rampa(x.outputs['AO'], a, b, c, 1)
    largo, stretto = occ(.5, .08, .92, .16), occ(.07, .25, .95, .5)
    b = N.n('ShaderNodeBevel', samples=8); b.inputs['Radius'].default_value = .022; d = N.n('ShaderNodeVectorMath', operation='DOT_PRODUCT'); N.l(b.outputs[0], d.inputs[0]); N.l(geo.outputs['Normal'], d.inputs[1])
    macchia, grana = rum(4, 4), rum(26, 4); consumo = N.m('MULTIPLY', N.rampa(N.m('SUBTRACT', 1, d.outputs['Value']), .01, .09, 0, .30), N.rampa(macchia, .38, .60, .25, 1))
    vena, nodo = rum(5, 5, asse=(8, 8, .7)), rum(16, 3, asse=(8, 8, .5))
    legno, pietra, ferro, osso, luce = ism(1), ism(0), ism(2), ism(3), ism(5)
    v = N.rampa(macchia, .3, .7, .86, 1.08)
    v = N.m('MULTIPLY', v, N.m('SUBTRACT', 1, N.m('MULTIPLY', legno, N.m('ADD', N.rampa(vena, .52, .60, 0, .30), N.rampa(nodo, .56, .66, 0, .22)))))
    crepa = N.m('ABSOLUTE', N.m('SUBTRACT', rum(2.6, 5), .5))
    v = N.m('MULTIPLY', v, N.m('SUBTRACT', 1, N.m('MULTIPLY', N.m('MAXIMUM', pietra, osso), N.m('MULTIPLY', N.rampa(crepa, .002, .011, .6, 0), N.rampa(macchia, .46, .56, 0, 1)))))
    v = N.m('MULTIPLY', v, N.m('ADD', .86, N.m('MULTIPLY', grana, .28)))
    v = N.m('MULTIPLY', N.m('ADD', v, consumo), N.m('MULTIPLY', largo, stretto))
    v = N.m('ADD', N.m('MULTIPLY', v, N.m('SUBTRACT', 1, luce)), luce)
    cm = N.n('ShaderNodeVectorMath', operation='SCALE'); N.l(col.outputs['Vector'], cm.inputs[0]); N.l(v, cm.inputs['Scale'])
    em = N.n('ShaderNodeEmission'); N.l(cm.outputs[0], em.inputs[0]); out = N.n('ShaderNodeOutputMaterial'); N.l(em.outputs[0], out.inputs[0]); return mat


GRIGIO = {0: .30, 1: .42, 2: .37, 3: .24, 4: .42, 5: .32, 6: .30}   # quanto è chiara in js/luce4.js ogni materia in piena luce


def tinta(col, tipo):
    """il colore di partenza portato alla luminosità che js/luce4.js si aspetta; resta solo la differenza tra un pezzo e l'altro"""
    if tipo == LUCE or max(col) - min(col) > max(col) * .4: return col      # il vetro acceso, il rosso e i cuoi tinti restano come sono
    media = {PIETRA: .42, LEGNO: .37, FERRO: .31, OSSO: .66, STOFFA: .46}[tipo]; l = .3 * col[0] + .59 * col[1] + .11 * col[2]
    k = GRIGIO[materia(col, tipo)] * max(.25 if l < .1 else .72, min(1.2, l / media)) / max(l, .02)
    return tuple(min(1, x * k) for x in col)
