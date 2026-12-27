#!/usr/bin/env python3
"""Figure degli oggetti del negozio (armi, armature, pozioni): modellate qui e fotografate con Cycles, fondo trasparente.
Uso: python cuoci_oggetti.py [--bozza] [--in <cartella modelli>] [--out <cartella>] [id ...]    (serve `pip install bpy pillow numpy`, Python 3.13)
Scrive o_<id>.png a 640 px; comprimi.py li porta in art/o_<id>.webp a 512 px.
Quattro oggetti (pugnale, mazza, stocco, scudo) sono modelli CC0 di Poly Haven, scaricati qui: vedi CREDITS.md.
Sono PROVVISORI: un disegno con lo stesso nome consegnato da ChatGPT prende il posto della figura."""
import bpy, json, math, os, sys, urllib.request, hashlib
import numpy as np
from mathutils import Matrix, Vector

A = sys.argv[1:]
BOZZA = '--bozza' in A
def opz(k, d): return A[A.index(k) + 1] if k in A else d
USCITA, MODELLI = opz('--out', '/tmp/ogg/png'), opz('--in', '/tmp/ogg/modelli')
VOGLIO = [a for i, a in enumerate(A) if not a.startswith('--') and (i == 0 or A[i - 1] not in ('--in', '--out'))]
rng = np.random.default_rng(7)

# ---------- materiali ----------
def materiale(nome, colore, metallo=0., ruvido=.5, sporco=(.03, .022, .016), quanto=.5, scala=9., rilievo=.12, allunga=(1, 1, 1), grana=60., vetro=0., luce=0.):
    m = bpy.data.materials.get(nome)
    if m: return m
    m = bpy.data.materials.new(nome); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = allunga; L.new(co.outputs['Object'], mp.inputs['Vector'])
    def rumore(s, d=8.):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = .62; L.new(mp.outputs['Vector'], n.inputs['Vector']); return n.outputs['Fac']
    def rampa(f, a, z):
        r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = z; L.new(f, r.inputs['Value']); return r.outputs['Result']
    macchie = rampa(rumore(scala), .42, .68)
    k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = quanto; L.new(macchie, k.inputs[0])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['A'].default_value = (*colore, 1); mix.inputs['B'].default_value = (*sporco, 1); L.new(k.outputs[0], mix.inputs['Factor'])
    fine = rampa(rumore(grana, 4.), .3, .7)
    mix2 = N.new('ShaderNodeMix'); mix2.data_type = 'RGBA'; mix2.blend_type = 'MULTIPLY'; mix2.inputs['Factor'].default_value = .55; L.new(mix.outputs['Result'], mix2.inputs['A'])
    cr = N.new('ShaderNodeCombineColor'); [L.new(fine, cr.inputs[i]) for i in range(3)]; L.new(cr.outputs[0], mix2.inputs['B'])
    L.new(mix2.outputs['Result'], b.inputs['Base Color'])
    mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY_ADD'; mm.inputs[1].default_value = -.75 * metallo; mm.inputs[2].default_value = metallo; L.new(k.outputs[0], mm.inputs[0]); L.new(mm.outputs[0], b.inputs['Metallic'])
    rr = N.new('ShaderNodeMath'); rr.operation = 'MULTIPLY_ADD'; rr.inputs[1].default_value = .3; rr.inputs[2].default_value = ruvido - .06; L.new(fine, rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = rilievo; bu.inputs['Distance'].default_value = .01
    so = N.new('ShaderNodeMath'); so.operation = 'ADD'; L.new(fine, so.inputs[0]); L.new(macchie, so.inputs[1]); L.new(so.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    if vetro: b.inputs['Transmission Weight'].default_value = vetro; b.inputs['IOR'].default_value = 1.45
    if luce: b.inputs['Emission Color'].default_value = (*colore, 1); b.inputs['Emission Strength'].default_value = luce
    return m
ACCIAIO = lambda: materiale('acciaio', (.30, .29, .275), 1., .33, (.035, .024, .018), .62, 7, .12)
FERRO = lambda: materiale('ferro', (.15, .14, .13), 1., .44, (.040, .024, .016), .7, 8, .25)
OTTONE = lambda: materiale('ottone', (.22, .155, .080), 1., .40, (.04, .028, .016), .6, 14, .2)
LEGNO = lambda: materiale('legno', (.105, .058, .031), 0., .55, (.03, .017, .010), .7, 5, .35, (6, 6, .7), 30)
LEGNO_X = lambda: materiale('legnox', (.115, .064, .034), 0., .52, (.03, .017, .010), .7, 5, .35, (.7, 6, 6), 30)
CUOIO = lambda: materiale('cuoio', (.058, .034, .022), 0., .46, (.012, .008, .006), .75, 9, .16, grana=230)
CUOIO_S = lambda: materiale('cuoio_s', (.026, .019, .015), 0., .44, (.007, .006, .005), .7, 9, .16, grana=230)
STOFFA = lambda: materiale('stoffa', (.060, .052, .043), 0., .95, (.02, .017, .014), .7, 7, .3, grana=260)
LINO = lambda: materiale('lino', (.30, .265, .21), 0., .95, (.10, .068, .046), .65, 8, .3, grana=260)
ROSSO = lambda: materiale('rosso', (.16, .014, .012), 0., .9, (.035, .006, .006), .6, 7, .5, grana=140)
CORDA = lambda: materiale('corda', (.17, .128, .082), 0., .95, (.05, .034, .021), .7, 12, .6, grana=170)
NERO = lambda: materiale('nero', (.010, .009, .008), 0., .95, rilievo=0)

# ---------- forme ----------
def maglia(nome, v, f, mat, liscio=True, smusso=0., suddividi=0):
    me = bpy.data.meshes.new(nome); v = np.asarray(v, dtype=np.float32)
    me.from_pydata(v.tolist(), [], [tuple(int(i) for i in q) for q in f]); me.update(); me.validate()
    if liscio: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
    if smusso:
        b = o.modifiers.new('b', 'BEVEL'); b.width = smusso; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = .6
    if suddividi:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = suddividi
    return o

def griglia(P, chiudi_v=True, tappi=False):
    """P: righe x colonne x 3 -> vertici e facce"""
    n, m = P.shape[:2]; v = P.reshape(-1, 3); f = []
    for i in range(n - 1):
        for j in range(m if chiudi_v else m - 1):
            k = (j + 1) % m; f.append((i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j))
    if tappi: f += [tuple(range(m))[::-1], tuple((n - 1) * m + j for j in range(m))]
    return v, f

def tornio(prof, mat, asse='z', lati=40, sposta=(0, 0, 0), onda=0., smusso=0., liscio=True):
    """prof: [(raggio, altezza)]"""
    p = np.array(prof, dtype=float); th = np.linspace(0, 2 * np.pi, lati, endpoint=False)
    P = np.zeros((len(p), lati, 3)); r = np.maximum(p[:, :1], 1e-4) * (1 + onda * np.sin(th * 3 + p[:, 1:] * 17) + onda * np.sin(p[:, 1:] * 31 + th))
    P[..., 0] = r * np.cos(th); P[..., 1] = r * np.sin(th); P[..., 2] = p[:, 1:]
    if asse == 'x': P = P[..., [2, 0, 1]]
    if asse == 'y': P = P[..., [1, 2, 0]]
    v, f = griglia(P + np.array(sposta), True, True); return maglia('tornio', v, f, mat, liscio, smusso)

def tubo(punti, raggi, mat, lati=14, chiuso=False, piatto=1.):
    p = np.array(punti, dtype=float); n = len(p); raggi = np.broadcast_to(np.asarray(raggi, dtype=float), (n,))
    t = np.gradient(p, axis=0) if not chiuso else np.roll(p, -1, 0) - np.roll(p, 1, 0)
    t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    a = np.array([0, 1., 0]) if abs(t[0][1]) < .9 else np.array([1., 0, 0]); R = []
    u = np.cross(t[0], a); u /= np.linalg.norm(u)
    for i in range(n):
        u = u - t[i] * (u @ t[i]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(t[i], u)
        th = np.linspace(0, 2 * np.pi, lati, endpoint=False)
        R.append(p[i] + raggi[i] * (np.cos(th)[:, None] * u * piatto + np.sin(th)[:, None] * w))
    P = np.array(R)
    if chiuso: P = np.concatenate([P, P[:1]])
    v, f = griglia(P, True, not chiuso); return maglia('tubo', v, f, mat)

def fasciatura(z0, z1, r, mat, passo=.018, spesso=.0055, asse='z'):
    n = int((z1 - z0) / passo * 20) + 2; k = np.linspace(0, 1, n); g = k * (z1 - z0) / passo * 2 * np.pi
    rr = r(z0 + k * (z1 - z0)) if callable(r) else r
    P = np.stack([rr * np.cos(g), rr * np.sin(g), z0 + k * (z1 - z0)], 1)
    if asse == 'x': P = P[:, [2, 0, 1]]
    return tubo(P, spesso, mat, 8)

def lama(prof, mat, solco=0., sposta=(0, 0, 0), tacche=.0):
    tacche *= .4
    """lama lungo z: prof [(z, mezza larghezza, mezzo spessore)]; sezione a rombo, con solco centrale"""
    p = np.array(prof, dtype=float); z = np.linspace(p[0, 0], p[-1, 0], 90)
    w, s = np.interp(z, p[:, 0], p[:, 1]), np.interp(z, p[:, 0], p[:, 2]); P = []
    lung = (z - z[0]) / (z[-1] - z[0])
    for i in range(len(z)):
        q = solco * (1 - np.clip((lung[i] - .62) / .1, 0, 1)); W, S = w[i], s[i]
        wa, wb = (W * (1 - tacche * max(0, rng.random() - .8) * 5) for _ in (0, 1))
        giro = [(wa, 0), (wa * .55, S * .72), (wa * .2, S), (0, S * (1 - q)), (-wb * .2, S), (-wb * .55, S * .72), (-wb, 0), (-wb * .55, -S * .72), (-wb * .2, -S), (0, -S * (1 - q)), (wa * .2, -S), (wa * .55, -S * .72)]
        P.append([(x, y, z[i]) for x, y in giro])
    v, f = griglia(np.array(P) + np.array(sposta), True, True)
    o = maglia('lama', v, f, mat, False); return o

def scure(mat, verso=1, z=0., larga=.15, alta0=.045, alta1=.17, spesso=.018, barba=.0, x0=.0):
    """testa d'ascia: dal manico (x0) al filo; barba allunga la punta bassa"""
    U = np.linspace(0, 1, 26); V = np.linspace(-1, 1, 30); S = []
    for lato in (1, -1):
        P = np.zeros((len(U), len(V), 3))
        for i, u in enumerate(U):
            h = alta0 + (alta1 - alta0) * u ** 2.4
            fuori = larga * u
            for j, k in enumerate(V):
                giu = -barba * max(0, -k) * u ** 1.6
                P[i, j] = (verso * (x0 + fuori + larga * .30 * u * (1 - k * k) - larga * .05), lato * spesso * (1 - u ** 1.5 * .97) * (1 - .25 * k * k), z + k * h + giu)
        S.append(P)
    P = np.concatenate([S[0], S[1][:, ::-1]], axis=1); v, f = griglia(P, True, True); o = maglia('scure', v, f, FERRO(), True); o.data.materials.append(mat)
    for q in o.data.polygons:
        if min(q.vertices) >= 21 * P.shape[1] and len(q.vertices) == 4: q.material_index = 1
    return o

def scatola(a, b, mat, smusso=.004):
    a, b = np.array(a, float), np.array(b, float)
    v = [[(a, b)[(i >> k) & 1][k] for k in range(3)] for i in range(8)]
    return maglia('scatola', v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], mat, False, smusso)

def semina(pos, basi, forma, mat, liscio=True):
    """copie di una forma (v, f) in ogni punto, con la base (3x3, colonne) data"""
    fv, ff = np.array(forma[0]), np.array(forma[1]); pos, basi = np.array(pos), np.array(basi)
    v = np.einsum('nij,kj->nki', basi, fv) + pos[:, None]; n = len(pos)
    f = (ff[None] + (np.arange(n) * len(fv))[:, None, None]).reshape(-1, ff.shape[1]); return maglia('semina', v.reshape(-1, 3), f, mat, liscio)

def anello(R, r, a=12, b=6):
    A_, B = np.linspace(0, 2 * np.pi, a, endpoint=False), np.linspace(0, 2 * np.pi, b, endpoint=False)
    P = np.array([[((R + r * np.cos(q)) * np.cos(p), (R + r * np.cos(q)) * np.sin(p), r * np.sin(q)) for q in B] for p in A_]); P = np.concatenate([P, P[:1]]); return griglia(P)
def bottone(r, h):
    k = np.linspace(0, np.pi / 2, 5); th = np.linspace(0, 2 * np.pi, 12, endpoint=False)
    return griglia(np.array([[(r * np.cos(q) * np.cos(t), r * np.cos(q) * np.sin(t), h * np.sin(q)) for t in th] for q in k]))

# ---------- armi ----------
def pomo(z, r, mat): tornio([(.0, z - r * 1.1), (r * .55, z - r), (r, z - r * .35), (r, z + r * .3), (r * .6, z + r * .9), (r * .4, z + r * 1.2)], mat)
def guardia(z, l, mat, giu=.0, r=.011): 
    x = np.linspace(-l, l, 25); tubo(np.stack([x, 0 * x, z + giu * (x / l) ** 2], 1), r * (1 - .25 * np.cos(x / l * np.pi / 2)) , mat, 10, piatto=1.)
    for s in (-1, 1): tornio([(.0, -.016), (.014, -.009), (.016, 0), (.014, .009), (0, .016)], mat, 'x', 16, (s * l, 0, z + giu))

def spada_corta():
    lama([(0, .036, .008), (.1, .034, .008), (.33, .038, .0065), (.45, .024, .005), (.52, .001, .002)], ACCIAIO(), .55, tacche=.05)
    guardia(-.005, .075, FERRO(), .012); tornio([(.013, -.135), (.018, -.09), (.014, -.02)], CUOIO_S()); fasciatura(-.13, -.02, lambda z: .015 + .003 * np.sin((z + .13) / .11 * np.pi), CUOIO()); pomo(-.16, .025, FERRO())
def spada_lunga():
    lama([(0, .028, .0075), (.5, .023, .006), (.76, .017, .005), (.85, .001, .002)], ACCIAIO(), .6, tacche=.05)
    guardia(-.005, .125, FERRO(), .022); tornio([(.012, -.215), (.017, -.13), (.0135, -.02)], CUOIO_S()); fasciatura(-.21, -.02, lambda z: .0135 + .0035 * np.sin((z + .21) / .19 * np.pi), CUOIO()); pomo(-.243, .028, FERRO())
def spadone():
    lama([(0, .034, .012), (.15, .034, .012), (.165, .064, .011), (.75, .056, .009), (.95, .044, .006), (1.08, .001, .002)], ACCIAIO(), .5, tacche=.07)
    for s in (-1, 1):  # denti sopra la guardia
        lama([(0, .022, .007), (.05, .018, .006), (.10, .001, .001)], ACCIAIO()).matrix_world = Matrix.Translation((s * .03, 0, .13)) @ Matrix.Rotation(s * 1.05, 4, 'Y')
    guardia(-.006, .235, FERRO(), .05, .018); tornio([(.014, -.40), (.021, -.25), (.016, -.02)], CUOIO_S()); fasciatura(-.39, -.02, lambda z: .015 + .005 * np.sin((z + .39) / .37 * np.pi), CUOIO(), .02); tornio([(.022, -.215), (.0235, -.205), (.022, -.195)], FERRO()); pomo(-.435, .034, FERRO())
def asta(z0, z1, r, mat=None, onda=.02): z = np.linspace(z0, z1, 60); tornio([(r * (1 + .10 * math.sin(k * 9) * onda * 10), k) for k in z], mat or LEGNO(), lati=20, onda=onda)
def bastone():
    asta(-.8, .8, .019, onda=.035)
    for s in (-1, 1):
        a, b = sorted((s * .80, s * .66)); tornio([(.015, a - .012 if s < 0 else a), (.024, a), (.0245, b), (.015, b + (.012 if s > 0 else 0))], FERRO())
        for k in (.655, .60): tornio([(.022, s * k - .008), (.027, s * k - .005), (.027, s * k + .005), (.022, s * k + .008)], FERRO())
    fasciatura(-.17, .17, .0215, CUOIO(), .017, .005)
def lancia():
    asta(-1., .62, .0195); tornio([(.0205, .52), (.026, .53), (.022, .66), (.013, .74)], FERRO())
    lama([(.70, .013, .010), (.77, .058, .011), (.83, .060, .010), (1.04, .001, .002)], ACCIAIO(), 0, tacche=.05)
    fasciatura(.40, .52, .023, ROSSO(), .012, .007); fasciatura(-.25, .05, .021, CUOIO(), .017, .0055); tornio([(.003, -1.07), (.017, -1.), (.023, -.96), (.0215, -.92)], FERRO())
    for i in range(7):  # nappa
        a = i * .9; tubo([(.016 * math.cos(a), .016 * math.sin(a), .42), (.045 * math.cos(a), .03 * math.sin(a), .36), (.05 * math.cos(a) + .01, .03 * math.sin(a), .28 - .02 * (i % 3))], [.007, .006, .003], ROSSO(), 8)
def giavellotto():
    # uno solo, pesante: asta corta e grossa, collo di ferro lungo, punta a piramide. Tre aste sottili sembravano dardi
    asta(-.62, .30, .0225, onda=.03); tornio([(.024, .16), (.031, .18), (.036, .24), (.031, .30), (.020, .34), (.0125, .37), (.0105, .62), (.013, .64)], FERRO(), lati=24)
    lama([(.62, .013, .013), (.655, .030, .017), (.70, .027, .015), (.84, .001, .001)], ACCIAIO(), 0)
    for z in (.185, .275): tornio([(.034, z - .008), (.039, z - .004), (.039, z + .004), (.034, z + .008)], OTTONE())
    fasciatura(-.22, .04, .026, CUOIO(), .018, .0062); fasciatura(-.27, -.235, .026, ROSSO(), .012, .007); fasciatura(.055, .09, .026, ROSSO(), .012, .007)
    tubo([(.028, -.01, -.20), (.085, -.02, -.15), (.10, -.02, -.07), (.075, -.02, .0), (.028, -.01, .03)], .0065, CUOIO_S(), 8)  # laccio da lancio
    tornio([(.004, -.70), (.017, -.66), (.026, -.62), (.0255, -.56)], FERRO())
def arco(H, fondo, ricurvo, r):
    k = np.linspace(-1, 1, 81); x = fondo * (1 - k * k) - ricurvo * np.clip(np.abs(k) - .72, 0, 1) ** 1.6 * 9; z = k * H
    rr = r * (1 - .62 * np.abs(k) ** 1.7); tubo(np.stack([x, 0 * x, z], 1), rr, LEGNO(), 12, piatto=.72)
    xm = fondo; tubo([(xm, 0, zz) for zz in np.linspace(-.055, .055, 8)], r * 1.12, CUOIO_S()); prima = fasciatura(-.055, .055, r * 1.2, CUOIO(), .013, .004); prima.matrix_world = Matrix.Translation((xm, 0, 0))
    for s in (.13, -.13, .55, -.55): i = int((s + 1) * 40); q = fasciatura(-.012, .012, rr[i] * 1.05, CORDA(), .005, .0025); q.matrix_world = Matrix.Translation((x[i], 0, z[i]))
    tubo([(x[0], 0, z[0]), (x[40] - fondo - .012, 0, 0), (x[-1], 0, z[-1])], .0022, LINO(), 6)
def freccia(z, x0, x1):
    tornio([(.0042, x0), (.0042, x1)], LEGNO_X(), 'x', 10, (0, .022, z)); q = lama([(0, .004, .004), (.012, .012, .004), (.055, .0005, .0005)], ACCIAIO()); q.matrix_world = Matrix.Translation((x1 - .005, .022, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    for a in (0, 2.1, 4.2):
        c, s = math.cos(a), math.sin(a); v = [(x0 + .012, .022 + .004 * s, z + .004 * c), (x0 + .09, .022 + .004 * s, z + .004 * c), (x0 + .07, .022 + .019 * s, z + .019 * c), (x0 + .0, .022 + .019 * s, z + .019 * c)]; maglia('penna', v, [(0, 1, 2, 3)], LINO(), False)
def arco_corto(): arco(.46, .17, .12, .021); freccia(-.03, -.34, .30)
def arco_lungo(): arco(1., .20, .0, .026); freccia(.0, -.46, .42)
def punte_balestra(L, w, gr):  # dardo e fasce del fusto
    tornio([(.0055, -L * .02), (.0055, L * .98)], LEGNO_X(), 'x', 10, (0, 0, .029 * gr)); q = lama([(0, .006, .006), (.014, .011, .006), (.05, .0005, .0005)], ACCIAIO()); q.matrix_world = Matrix.Translation((L * .97, 0, .029 * gr)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    for x in (-.55, -.25, .35, .62): scatola((x * L - .006, -w * 1.12, -.026 * gr), (x * L + .006, w * 1.12, .016 * gr), FERRO(), .002)
def balestra(gr, mano=False):
    L = (.23 if mano else .40) * gr; w = .019 * gr
    P = []
    for x in np.linspace(-L, L * .92, 40):
        k = (x + L) / (1.92 * L); h = (.032 + .030 * max(0, .32 - k) / .32) * gr; giu = -.045 * gr * max(0, .30 - k) / .30; P.append([(x, y, z + giu) for y, z in ((w, h * .5), (w * .6, h * .62), (-w * .6, h * .62), (-w, h * .5), (-w, -h * .5), (-w * .6, -h * .65), (w * .6, -h * .65), (w, -h * .5))])
    v, f = griglia(np.array(P), True, True); maglia('fusto', v, f, LEGNO_X(), False, .003)
    xa = L * .80; y = np.linspace(-1, 1, 41); W = (.235 if mano else .36) * gr; xx = xa - .15 * gr * np.abs(y) ** 1.8
    tubo(np.stack([xx, y * W, 0 * y + .012], 1), (.0165 if gr > 1 else .0145) * gr * (1 - .55 * np.abs(y) ** 1.5), ACCIAIO() if gr > 1 else LEGNO(), 10, piatto=.7)
    xn = -L * .02; tubo([(xx[0], -W, .014), (xn, -.012, .026 * gr), (xn, .012, .026 * gr), (xx[-1], W, .014)], .0032 * gr, LINO(), 8)
    for g in (-.6, .6): q = fasciatura(-.03, .03, .024 * gr, CORDA(), .009, .005); q.matrix_world = Matrix.Translation((xa, 0, .01)) @ Matrix.Rotation(g, 4, 'X') @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    tornio([(.013 * gr, -w * 1.25), (.016 * gr, -w), (.016 * gr, w), (.013 * gr, w * 1.25)], FERRO(), 'y', 20, (xn - .004, 0, .019 * gr))
    tubo([(xn - .02, 0, -.02), (xn - .05 * gr, 0, -.052 * gr), (xn - .16 * gr, 0, -.075 * gr), (xn - .21 * gr, 0, -.067 * gr)], .0062 * gr, FERRO(), 10)
    if mano:  # impugnatura corta, da tenere in un pugno solo
        tubo([(-L * .80, 0, -.01), (-L * .98, 0, -.05), (-L * 1.12, 0, -.105), (-L * 1.16, 0, -.15)], [.020, .019, .020, .023], LEGNO_X(), 16, piatto=.8); tornio([(.0, -.012), (.025, -.006), (.025, .006), (.0, .012)], OTTONE(), sposta=(-L * 1.165, 0, -.155)); return punte_balestra(L, w, gr)
    t = np.linspace(0, 2 * np.pi, 25)[:-1]; tubo(np.stack([L * .92 + .055 * gr + .062 * gr * np.cos(t), .047 * gr * np.sin(t), 0 * t], 1), .0062 * gr, FERRO(), 10, True)
    punte_balestra(L, w, gr)
    if gr > 1:  # argano per tendere
        tornio([(.017, -.06), (.017, .06)], FERRO(), 'y', 18, (-L * .72, 0, .035))
        for s in (-1, 1): tubo([(-L * .72, s * .062, .035), (-L * .72 + s * .06, s * .07, .035 + s * .05)], .006, FERRO()); tornio([(.009, 0), (.011, .025), (.009, .05)], LEGNO(), 'y', 14, (-L * .72 + s * .06, s * .07 if s > 0 else -.12, .035 + s * .05))
        for s in (-1, 1): tubo([(-L * .72, s * .012, .05), (xn, s * .012, .035)], .004, CORDA(), 8)
def balestra_leggera(): balestra(1.)
def balestra_pesante(): balestra(1.22)
def martello_guerra():
    asta(-.46, .30, .0185, onda=.03); tornio([(.030, .165), (.034, .17), (.034, .315), (.030, .325)], FERRO())
    scatola((.02, -.042, .195), (.135, .042, .285), FERRO(), .010); scatola((.128, -.052, .183), (.165, .052, .297), ACCIAIO(), .008)
    lama([(0, .034, .026), (.06, .026, .020), (.19, .001, .002)], ACCIAIO()).matrix_world = Matrix.Translation((-.02, 0, .245)) @ Matrix.Rotation(-1.72, 4, 'Y')
    lama([(.32, .017, .013), (.36, .016, .012), (.44, .001, .002)], ACCIAIO())
    for x in (-1, 1): scatola((-.008, x * .0165 - .004, .0), (.008, x * .0165 + .004, .17), FERRO(), .002)
    fasciatura(-.42, -.16, .021, CUOIO(), .018, .0055); tornio([(.0, -.49), (.022, -.485), (.027, -.46), (.021, -.44)], FERRO())
def ascia_battaglia():
    asta(-.42, .30, .0155, onda=.03); scure(ACCIAIO(), 1, .20, .155, .036, .082, .017, .085)
    tornio([(.024, .155), (.0255, .16), (.0255, .245), (.024, .25)], FERRO()); scure(FERRO(), -1, .20, .045, .034, .026, .016)
    fasciatura(-.38, -.12, .018, CUOIO(), .017, .005); tornio([(.0, -.445), (.018, -.44), (.022, -.42), (.018, -.40)], FERRO())
def ascia_bipenne():
    asta(-.66, .42, .0185, onda=.03)
    for s in (-1, 1): scure(ACCIAIO(), s, .27, .185, .05, .165, .021)
    tornio([(.029, .20), (.032, .21), (.032, .33), (.029, .34)], FERRO()); lama([(.40, .017, .010), (.45, .017, .009), (.56, .001, .002)], ACCIAIO())
    fasciatura(-.60, -.30, .021, CUOIO(), .019, .0055); fasciatura(-.1, .05, .021, CUOIO(), .019, .0055); tornio([(.0, -.71), (.02, -.70), (.028, -.67), (.022, -.64)], FERRO())

# --- le 16 armi del 27 dicembre 2026
OSSO = lambda: materiale('osso', (.36, .31, .22), 0., .5, (.12, .08, .05), .6, 9, .2, grana=120)
LUMITE = lambda: materiale('lumite', (.62, .54, .38), 0., .2, (.30, .24, .15), .5, 9, .15, luce=.22)
def falce(curva, larga, mat, spesso=.007, dentro=1):
    """lama ricurva nel piano x-z: curva = punti del dorso, larga = quanto sporge il filo (dentro=1 a sinistra della corsa)"""
    p = np.array(curva, float); t = np.linspace(0, 1, 70); q = np.linspace(0, 1, len(p)); c = np.stack([np.interp(t, q, p[:, k]) for k in (0, 1)], 1)
    for _ in range(14): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n = np.stack([-d[:, 1], d[:, 0]], 1) * dentro; w = np.interp(t, np.linspace(0, 1, len(larga)), larga); G = []
    for i in range(len(c)):
        k = min(1, (1 - t[i]) * 9 + .06); giro = [(0, 1), (.30, .85), (.62, .45), (1, 0), (.62, -.45), (.30, -.85), (0, -1)]
        G.append([(c[i, 0] + n[i, 0] * w[i] * u, y * spesso * k, c[i, 1] + n[i, 1] * w[i] * u) for u, y in giro])
    v, f = griglia(np.array(G), True, True); o = maglia('falce', v, f, FERRO(), False); o.data.materials.append(mat)
    for g in o.data.polygons:
        if len(g.vertices) == 4 and any(k % 7 == 3 for k in g.vertices): g.material_index = 1
    return o
def punta(da, verso, lungo, r, mat):
    """una punta di ferro da un punto in una direzione"""
    o = tornio([(r, 0), (r * .8, lungo * .25), (.0006, lungo)], mat, lati=8, liscio=False); o.matrix_world = Matrix.Translation(da) @ Vector(verso).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def manico(z0, z1, r=.014, col=None): tornio([(r * .9, z0), (r * 1.25, (z0 + z1) / 2), (r, z1)], CUOIO_S()); fasciatura(z0 + .005, z1, lambda z: r * (1 + .22 * np.sin((z - z0) / (z1 - z0) * np.pi)), col or CUOIO())
def falcetto():
    tornio([(.012, -.20), (.0175, -.17), (.0135, -.09), (.017, -.02), (.013, .0)], LEGNO()); tornio([(.016, -.02), (.0175, -.015), (.0175, .012), (.012, .02)], FERRO()); fasciatura(-.15, -.06, .0165, CUOIO(), .012, .004)
    falce([(-.008, .0), (-.004, .06), (.045, .125), (.13, .16), (.215, .135), (.265, .06), (.268, .0)], [.018, .036, .046, .046, .038, .022, .002], ACCIAIO(), .006, -1)
def randello():
    z = np.linspace(-.44, .42, 60); k = (z + .44) / .86; r = .017 + .040 * np.clip((k - .32) / .55, 0, 1) ** 1.3; r[-3:] *= (.93, .78, .45); tornio(list(zip(r, z)), LEGNO(), lati=30, onda=.05)
    for a in (.14, .33): i = np.argmin(abs(z - a)); q = r[i]; tornio([(q * 1.0, a - .024), (q * 1.12, a - .02), (q * 1.15, a + .02), (q * 1.04, a + .024)], FERRO(), lati=30)
    for h in (.19, .235, .28):
        for j in range(9): g = 2 * np.pi * (j + (h == .235) * .5) / 9; i = np.argmin(abs(z - h)); semina([(r[i] * math.cos(g), r[i] * math.sin(g), h)], [np.array([[-math.sin(g), 0, math.cos(g)], [math.cos(g), 0, math.sin(g)], [0, 1, 0]])], bottone(.0085, .008), FERRO())
    fasciatura(-.41, -.18, lambda q: .0185, CUOIO(), .019, .0055); tornio([(.0, -.475), (.021, -.468), (.024, -.45), (.018, -.435)], LEGNO())
def fionda():
    # appesa: il sasso in basso nella tasca di cuoio, le due corde che salgono al cappio per il dito
    k = np.linspace(0, 1, 70)
    for s in (-1, 1): tubo(np.stack([s * (.088 * (1 - k) ** .7 + .006 + .030 * np.sin(k * np.pi)) + .02 * np.sin(k * 6) * k, .012 * np.sin(k * 9 + s), -.20 + .62 * k], 1), .0068, CORDA(), 8)
    t = np.linspace(0, 2 * np.pi, 30)[:-1]; tubo(np.stack([.0 + .030 * np.cos(t), 0 * t, .475 + .042 * np.sin(t)], 1), .0066, CORDA(), 8, True); tornio([(.0, .40), (.017, .41), (.017, .43), (.0, .44)], CORDA()); tubo([(.0, 0, .42), (.03, -.01, .39), (.034, -.01, .33)], [.006, .006, .008], CORDA(), 8)
    u, w = np.linspace(-1, 1, 30), np.linspace(-1, 1, 14); P = np.array([[(.088 * np.sin(a * 1.45), b * .062 * (1 - .72 * abs(a) ** 3), -.225 - .085 * np.cos(a * 1.45) - .018 * b) for b in w] for a in u]); v, f = griglia(P, False); o = maglia('tasca', v, f, CUOIO()); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .008
    for a in (-1, 1): q = fasciatura(-.014, .014, .012, LINO(), .006, .003); q.matrix_world = Matrix.Translation((a * .088, 0, -.205))
    a = np.linspace(0, np.pi, 14); tornio([(.064 * math.sin(q) + 1e-4, -.225 - .062 * math.cos(q)) for q in a], materiale('sasso', (.17, .16, .15), 0., .85, (.05, .045, .04), .7, 14, .5), lati=26, sposta=(0, 0, 0), onda=.04)
def ascia_lancio():
    z = np.linspace(-.27, .22, 40); x = .030 * np.sin((z + .27) / .49 * np.pi) - .01; tubo(np.stack([x, 0 * z, z], 1), .0135 + .004 * np.exp(-((z + .25) / .03) ** 2), LEGNO(), 16, piatto=1.25)
    scure(ACCIAIO(), 1, .155, .125, .024, .062, .013, .05, .004); tornio([(.019, .125), (.021, .13), (.021, .185), (.019, .19)], FERRO()); punta((-.012, 0, .157), (-1, 0, -.12), .075, .011, FERRO())
    q = fasciatura(-.075, .075, .0175, ROSSO(), .012, .0045); q.matrix_world = Matrix.Translation((.006, 0, -.15)) @ Matrix.Rotation(.16, 4, 'Y')
def guanto(s, dx, dz, giro):
    prima = set(bpy.data.objects); piastra = FERRO()
    P = np.array([[((.040 + .030 * k ** 1.5) * math.cos(g), (.030 + .026 * k ** 1.5) * math.sin(g), -.02 - .17 * k) for g in np.linspace(0, 2 * np.pi, 40, endpoint=False)] for k in np.linspace(0, 1, 14)]); v, f = griglia(P); o = maglia('polsino', v, f, piastra); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .004
    for k in (.03, .5, .97): g = np.linspace(0, 2 * np.pi, 40)[:-1]; tubo(np.stack([(.043 + .030 * k ** 1.5) * np.cos(g), (.033 + .026 * k ** 1.5) * np.sin(g), 0 * g - .02 - .17 * k], 1), .0038, OTTONE() if k > .9 else piastra, 8, True)
    scatola((-.044, -.020, -.025), (.044, .020, .072), CUOIO_S(), .012)
    for i in range(3): scatola((-.047, -.029 - .002 * i, -.022 + i * .030), (.047, -.012, .012 + i * .030), piastra, .007)
    for j in range(4):
        x = -.0345 + j * .023; L = (.030, .034, .032, .026)[j if s > 0 else 3 - j]; z, y, a = .074, -.012, .12
        for h in range(3):
            b = Vector((0, math.sin(a) * L, math.cos(a) * L)); c = Vector((x, y, z)); tubo([c, c + b * .5, c + b], [.0112, .0118, .0104], CUOIO_S(), 12); n = scatola((-.0112, -.0145, .001), (.0112, -.003, L * .92), piastra, .004); n.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(-a, 4, 'X'); semina([c + Vector((0, -.015, .002))], [np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]])], bottone(.0062, .006), OTTONE() if h == 0 else piastra); y += b.y; z += b.z; a += .42
    a = Vector((s * .044, -.008, -.002)); b = Vector((s * .083, -.018, .040)); c = Vector((s * .092, -.012, .082)); tubo([a, b, c], [.015, .0135, .0105], CUOIO_S(), 12); tubo([a + Vector((0, -.004, .006)), b + Vector((0, -.004, 0))], [.0165, .0145], piastra, 10); tubo([b + Vector((0, -.003, .006)), c], [.0145, .0115], piastra, 10)
    M = Matrix.Translation((dx, 0, dz)) @ Matrix.Rotation(giro, 4, 'Y')
    for o in set(bpy.data.objects) - prima: o.matrix_world = M @ o.matrix_world
def guanti_ferrati(): guanto(1, -.085, -.02, -.20); guanto(-1, .10, .035, .26)
def cristallo(z, h, r, mat, x=0, y=0, piega=0., giro=0.):
    o = tornio([(r * .55, 0), (r, h * .30), (r * .82, h * .66), (.0005, h)], mat, lati=6, liscio=False); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Rotation(piega, 4, 'Y'); return o
def scettro():
    asta(-.40, .22, .0135, onda=.02); fasciatura(-.30, -.10, .0155, ROSSO(), .015, .0045); tornio([(.0, -.45), (.014, -.44), (.021, -.42), (.016, -.40), (.018, -.385), (.0145, -.37)], OTTONE())
    for z in (-.07, .06): tornio([(.0155, z - .012), (.020, z - .006), (.020, z + .006), (.0155, z + .012)], OTTONE())
    tornio([(.0145, .17), (.022, .185), (.018, .205), (.032, .235), (.034, .25), (.02, .258)], OTTONE())
    for i in range(5): g = 2 * np.pi * i / 5 + .3; k = np.linspace(0, 1, 14); r = .028 + .030 * np.sin(k * np.pi * .86); tubo(np.stack([r * math.cos(g), r * math.sin(g), .24 + .145 * k], 1), .0068 * (1 - .6 * k), OTTONE(), 8)
    cristallo(.245, .20, .034, LUMITE()); cristallo(.25, .11, .018, LUMITE(), .018, -.012, .32, .4); cristallo(.25, .10, .017, LUMITE(), -.018, -.012, -.36, -.3)
def scimitarra():
    falce([(-.018, .0), (-.022, .12), (-.012, .26), (.022, .40), (.085, .53), (.165, .615)], [.034, .034, .038, .048, .040, .003], ACCIAIO(), .0065, -1)
    guardia(-.004, .070, OTTONE(), .02, .0095); q = manico(-.125, -.018, .0125); tubo([(0, 0, -.12), (.006, 0, -.145), (.028, 0, -.165), (.045, 0, -.158)], [.014, .017, .015, .008], OTTONE(), 14)
    tubo([(.064, 0, .012), (.072, 0, -.05), (.060, 0, -.12), (.036, 0, -.155)], .0048, OTTONE(), 10)
def mazzafrusto():
    asta(-.46, .12, .0165, onda=.03); manico(-.42, -.20, .0165); tornio([(.0, -.49), (.02, -.485), (.024, -.465), (.018, -.45)], FERRO()); tornio([(.018, .05), (.022, .055), (.022, .115), (.016, .13), (.010, .14)], FERRO())
    c = [(.0, .152), (.022, .180), (.052, .196), (.086, .196), (.116, .180), (.138, .152), (.150, .118), (.155, .084)]; v, f = anello(.0145, .0042, 18, 8); v = v * [1.35, 1, 1]
    for i, (x, z) in enumerate(c):
        a = c[min(i + 1, 7)]; b = c[max(i - 1, 0)]; d = np.array([a[0] - b[0], 0, a[1] - b[1]]); d /= np.linalg.norm(d); y = np.array([0, 1., 0]); n = np.cross(d, y); semina([(x, 0, z)], [np.stack([d, y, n] if i % 2 else [d, n, -y], -1)], (v, f), FERRO())
    C = np.array([.158, 0, -.012]); a = np.linspace(0, np.pi, 18); tornio([(.066 * math.sin(q) + 1e-4, -.066 * math.cos(q)) for q in a], FERRO(), lati=34, sposta=tuple(C))
    F = [(0, 0, -1)] + [(math.cos(g) * math.cos(h), math.sin(g) * math.cos(h), math.sin(h)) for h, n, o in ((-.62, 6, 0), (0, 8, .4), (.62, 6, .2)) for g in np.arange(n) * 2 * np.pi / n + o]
    for d in F: punta(C + np.array(d) * .062, d, .045, .0125, ACCIAIO())
def frusta():
    prima = set(bpy.data.objects); tornio([(.0, -.13), (.017, -.125), (.021, -.105), (.015, -.09)], FERRO()); tornio([(.0135, -.09), (.0165, .0), (.0135, .10)], CUOIO_S()); fasciatura(-.085, .095, .0155, CUOIO(), .011, .0042); tornio([(.015, .095), (.019, .10), (.018, .115), (.011, .125)], OTTONE())
    for o in set(bpy.data.objects) - prima: o.matrix_world = Matrix.Translation((-.15, -.02, -.20)) @ Matrix.Rotation(.55, 4, 'Y') @ o.matrix_world
    g = np.linspace(0, 1, 420); a = -2.45 - g * 2 * np.pi * 3.35; r = .185 - .050 * g + .008 * np.sin(g * 40); C = np.stack([.065 + r * np.cos(a) * 1.04, -.012 + .030 * np.sin(g * 21) - .03 * g, .055 + r * np.sin(a)], 1)
    i = np.linspace(0, 1, 16)[:, None]; A0 = np.array([-.085, -.02, -.095]); C = np.concatenate([A0 + (C[0] - A0) * i[:-1], C]); coda = np.array([C[-1] + np.array([.10 * k, -.01, .06 * math.sin(k * 5) + .02 * k]) for k in np.linspace(.03, 1.5, 40)]); C = np.concatenate([C, coda]); n = len(C); R = np.interp(np.arange(n), [0, n * .5, n - 1], [.0105, .0085, .0022])
    tubo(C, R * .8, CUOIO_S(), 8); t = np.gradient(C, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); u = np.cross(t, [0, 1., 0]); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(t, u); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); L = np.linspace(0, l[-1], 2600); q = lambda M: np.stack([np.interp(L, l, M[:, k]) for k in range(3)], 1); RR = np.interp(L, l, R)[:, None]
    for f, m in ((0, CUOIO()), (2.1, CUOIO_S()), (4.2, CUOIO())): h = L[:, None] * 150 + f; tubo(q(C) + RR * .62 * (np.cos(h) * q(u) + np.sin(h) * q(w)), RR[:, 0] * .55, m, 6)
def tridente():
    asta(-.50, .46, .0175); fasciatura(-.22, .06, .0195, CUOIO(), .018, .0055); fasciatura(.33, .40, .021, ROSSO(), .012, .006); tornio([(.0195, .40), (.025, .41), (.021, .50), (.015, .55)], FERRO()); tornio([(.003, -.57), (.016, -.51), (.021, -.48), (.0195, -.44)], FERRO())
    k = np.linspace(-1, 1, 31); tubo(np.stack([.098 * k, 0 * k, .555 + .055 * np.abs(k) ** 2.6], 1), .0115, FERRO(), 12)
    for x, z0, z1 in ((-.098, .60, .82), (0, .54, .90), (.098, .60, .82)):
        tornio([(.0115, z0), (.0085, z1 - .10)], FERRO(), sposta=(x, 0, 0)); o = lama([(0, .008, .007), (.014, .024, .008), (.10, .0008, .001)], ACCIAIO()); o.matrix_world = Matrix.Translation((x, 0, z1 - .105))
def alabarda():
    asta(-.42, .50, .0185); scure(ACCIAIO(), 1, .43, .175, .048, .135, .015, .035, .012); tornio([(.022, .34), (.027, .35), (.027, .53), (.021, .55)], FERRO()); lama([(.53, .016, .012), (.57, .024, .010), (.60, .020, .009), (.88, .001, .001)], ACCIAIO(), 0)
    falce([(-.015, .47), (-.07, .468), (-.125, .43), (-.145, .365)], [.045, .040, .026, .002], ACCIAIO(), .009, 1)
    for x in (-1, 1): scatola((-.007, x * .017 - .003, .12), (.007, x * .017 + .003, .36), FERRO(), .002)
    fasciatura(-.28, -.04, .0205, CUOIO(), .019, .0055); tornio([(.003, -.48), (.016, -.43), (.022, -.40), (.020, -.36)], FERRO())
def falce_guerra():
    asta(-.48, .42, .0185); tornio([(.0205, .28), (.027, .29), (.027, .43), (.018, .46)], FERRO()); fasciatura(.19, .27, .021, ROSSO(), .013, .0062); fasciatura(-.30, -.02, .0205, CUOIO(), .019, .0055); tornio([(.003, -.54), (.016, -.49), (.022, -.46), (.020, -.42)], FERRO())
    falce([(-.024, .40), (-.034, .52), (-.022, .66), (.026, .80), (.115, .915), (.225, .965)], [.050, .066, .076, .074, .054, .003], ACCIAIO(), .008, -1); punta((-.03, 0, .50), (-1, 0, .25), .085, .011, FERRO())
def picca():
    asta(-.66, .80, .0165); tornio([(.018, .70), (.023, .71), (.020, .82), (.013, .90)], FERRO()); lama([(.86, .013, .012), (.90, .038, .016), (.95, .033, .015), (1.20, .001, .001)], ACCIAIO(), 0)
    for s in (-1, 1): punta((s * .014, 0, .80), (s, 0, .35), .12, .016, FERRO()); scatola((-.006, s * .0165 - .003, .42), (.006, s * .0165 + .003, .72), FERRO(), .002)
    fasciatura(.34, .41, .0195, ROSSO(), .012, .006); fasciatura(-.40, -.06, .0185, CUOIO(), .02, .0055); tornio([(.003, -.73), (.015, -.67), (.020, -.63), (.018, -.58)], FERRO())
def maglio():
    asta(-.62, .36, .0205, onda=.03); scatola((-.155, -.070, .19), (.155, .070, .335), FERRO(), .014)
    for s in (-1, 1): a, b = sorted((s * .150, s * .185)); scatola((a, -.080, .180), (b, .080, .345), ACCIAIO(), .010); a, b = sorted((s * .070, s * .092)); scatola((a, -.076, .184), (b, .076, .341), OTTONE(), .004)
    tornio([(.030, .33), (.034, .34), (.030, .365), (.018, .38)], FERRO())
    for x in (-1, 1): scatola((-.009, x * .0185 - .004, -.04), (.009, x * .0185 + .004, .20), FERRO(), .002)
    fasciatura(-.57, -.24, .023, CUOIO(), .02, .006); tornio([(.0, -.67), (.024, -.66), (.030, -.63), (.023, -.60)], FERRO())
def balestra_mano(): balestra(1., True)
def arco_composito():
    k = np.linspace(-1, 1, 121); a = np.abs(k); x = .235 * (1 - a ** 2.1) - .55 * np.clip(a - .70, 0, 1) ** 1.5 * 1.9 - .055 * np.exp(-(k / .16) ** 2); x[a > .93] += (a[a > .93] - .93) * 1.7; z = k * .60 * (1 - .06 * a); r = .024 * (1 - .50 * a ** 1.6)
    tubo(np.stack([x, 0 * x, z], 1), r, LEGNO(), 14, piatto=.62); d = np.stack([x - r * .42, 0 * x, z], 1); tubo(d[(a > .10) & (k > 0)], (r * .78)[(a > .10) & (k > 0)], OSSO(), 12, piatto=.6); tubo(d[(a > .10) & (k < 0)], (r * .78)[(a > .10) & (k < 0)], OSSO(), 12, piatto=.6)
    for h in (.14, .34, .56, .74, -.14, -.34, -.56, -.74): i = int((h + 1) * 60); q = fasciatura(-.016, .016, r[i] * 1.12, ROSSO() if abs(h) in (.34, .74) else CORDA(), .006, .0032); q.matrix_world = Matrix.Translation((x[i], 0, z[i])) @ Matrix.Rotation(math.atan2(x[i + 1] - x[i - 1], z[i + 1] - z[i - 1]), 4, 'Y')
    q = fasciatura(-.055, .055, .029, CUOIO(), .012, .005); q.matrix_world = Matrix.Translation((x[60], 0, 0)); tubo([(x[60], 0, h) for h in np.linspace(-.055, .055, 8)], .0275, CUOIO_S())
    for s, i in ((1, -4), (-1, 3)): tornio([(.0, -.012), (.011, -.006), (.011, .006), (.0, .012)], OTTONE(), sposta=(x[i], 0, z[i]))
    tubo([(x[3], 0, z[3]), (x[22] - .034, 0, z[22]), (x[98] - .034, 0, z[98]), (x[-4], 0, z[-4])], .0026, LINO(), 6)

# ---------- armature: un busto su un sostegno ----------
H = np.array([(0, .175, .118), (.08, .160, .108), (.18, .158, .106), (.30, .182, .122), (.40, .200, .132), (.47, .205, .126), (.52, .190, .112), (.555, .140, .092), (.58, .088, .074), (.63, .070, .066)])
def busto(z, th, fuori=0., allarga=0.):
    z = np.asarray(z, float); th = np.asarray(th, float); a, b = np.interp(z, H[:, 0], H[:, 1]), np.interp(z, H[:, 0], H[:, 2]); sotto = np.clip(-z, 0, 1); a = a + sotto * (.30 + allarga); b = b + sotto * (.28 + allarga)
    c, s = np.cos(th), np.sin(th); e = .86; x = np.sign(c) * np.abs(c) ** e * (a + fuori); y = np.sign(s) * np.abs(s) ** e * (b + fuori)
    y = y - .018 * np.exp(-((z - .36) / .12) ** 2) * np.clip(-s, 0, 1) ** 2 # il petto sporge davanti (y negativa)
    return np.stack([x, y, z], -1)
def telo(z0, z1, mat, fuori=0., th0=0., th1=2 * np.pi, allarga=0., righe=60, colonne=120, spesso=.0, onda=0., vita=None):
    z, t = np.linspace(z0, z1, righe), np.linspace(th0, th1, colonne); Z, T = np.meshgrid(z, t, indexing='ij'); F = fuori + onda * np.sin(T * 13) * np.clip((.05 - Z) / .25, 0, 1)
    if vita: F = F + vita(Z, T)
    v, f = griglia(busto(Z, T, F, allarga), False); o = maglia('telo', v, f, mat)
    if spesso: s = o.modifiers.new('sp', 'SOLIDIFY'); s.thickness = spesso; s.offset = 1; q = o.modifiers.new('b', 'BEVEL'); q.width = min(.003, spesso * .4); q.segments = 2; q.limit_method = 'ANGLE'
    return o
def braccio(s, k, r=1., lung=.24):
    """asse della manica: dalla spalla in giù e in fuori; k 0..1"""
    return np.array([s * (.185 + .10 * np.sin(k * 1.25)), .0, .487 - lung * (k * .35 + k * k * .65)]), (.076 - .014 * k) * r
def manica(s, mat, k1=1., r=1., lung=.24):
    k = np.linspace(-.25, k1, 24); C = [braccio(s, max(q, -.25), r, lung) for q in k]; return tubo([c[0] for c in C], [c[1] for c in C], mat, 28)
def sostegno():
    tornio([(.022, -.62), (.022, .72), (.0, .74)], LEGNO()); tornio([(.17, -.655), (.175, -.65), (.17, -.63), (.03, -.62)], LEGNO())
def sotto(mat, z0=-.02, maniche=True, lung=.24, k1=1., z1=.63):
    telo(z0, z1, mat, 0, spesso=.004)
    if maniche: [manica(s, mat, k1, 1., lung) for s in (-1, 1)]
def base_locale(P, dz, dt):
    a = dt / (np.linalg.norm(dt, axis=-1, keepdims=True) + 1e-9); n = np.cross(a, dz); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; b = np.cross(n, a); return np.stack([a, b, n], -1)
def semina_busto(z0, z1, passo_z, passo_t, forma, mat, fuori=0., allarga=0., piega=0., alterna=True, scarta=None, th0=0, th1=2 * np.pi, liscio=True):
    pos, basi = [], []
    for i, z in enumerate(np.arange(z0, z1, passo_z)):
        giro = np.linalg.norm(np.diff(busto(np.full(200, z), np.linspace(th0, th1, 200), 0, allarga), axis=0), axis=1).sum(); n = max(6, int(giro / passo_t)); t = np.linspace(th0, th1, 400); q = busto(np.full(400, z), t, fuori, allarga); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
        T = np.interp((np.arange(n) + (.5 if alterna and i % 2 else 0)) / n * l[-1], l, t); Z = np.full(n, z)
        if scarta is not None: k = ~scarta(Z, T); T, Z = T[k], Z[k]
        if not len(T): continue
        P = busto(Z, T, fuori, allarga); dt = busto(Z, T + .01, fuori, allarga) - P; dz = busto(Z + .004, T, fuori, allarga) - P; B = base_locale(P, dz, dt); a = piega * (1 if i % 2 else -1) if alterna == 'gira' else piega
        R = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); pos.append(P); basi.append(B @ R)
    return semina(np.concatenate(pos), np.concatenate(basi), forma, mat, liscio)
def semina_manica(s, passo, passo_t, forma, mat, k1=1., r=1.03, lung=.24, piega=.0, gira=True):
    pos, basi = [], []; n_k = int(lung * 1.15 * (k1 + .1) / passo)
    for i, k in enumerate(np.linspace(-.1, k1, n_k)):
        c, rr = braccio(s, k, r, lung); d = braccio(s, k + .02, r, lung)[0] - c; d /= np.linalg.norm(d); u = np.array([0, 1., 0]); w = np.cross(d, u); n = int(2 * np.pi * rr / passo_t)
        for j in range(n):
            g = 2 * np.pi * (j + (.5 if i % 2 else 0)) / n; N = math.cos(g) * u + math.sin(g) * w; T = -math.sin(g) * u + math.cos(g) * w; a = piega * ((1 if i % 2 else -1) if gira else 1); B = np.stack([T, np.cross(N, T), N], -1); R = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); pos.append(c + N * rr); basi.append(B @ R)
    return semina(pos, basi, forma, mat)
PA = .0130
MAGLIE = lambda: anello(.0088, .0017, 12, 5)
def maglia_busto(z0, z1, allarga=0., fuori=.004): semina_busto(z0, z1, PA * .62, PA, MAGLIE(), ACCIAIO(), fuori, allarga, .5, 'gira')
def maglia_manica(s, k1=1., lung=.24): semina_manica(s, PA * .62, PA, MAGLIE(), ACCIAIO(), k1, 1.05, lung, .5)
def cintura(z=.06, mat=None, fuori=.012, alta=.034):
    telo(z - alta / 2, z + alta / 2, mat or CUOIO_S(), fuori, righe=6, spesso=.005); c = busto(np.array([z]), np.array([-np.pi / 2]), fuori + .008)[0]
    for a, b in (((-.026, -.022), (.026, -.016)), ((-.026, .016), (.026, .022)), ((-.026, -.022), (-.020, .022)), ((.020, -.022), (.026, .022))): scatola((c[0] + a[0], c[1] - .005, c[2] + a[1]), (c[0] + b[0], c[1] + .002, c[2] + b[1]), OTTONE(), .001)
    tubo([(c[0] + .0, c[1] - .004, z), (c[0] + .024, c[1] - .005, z)], .0025, OTTONE()); tubo([(c[0] + .02, c[1], z), (c[0] + .05, c[1] - .006, z - .05), (c[0] + .055, c[1] - .004, z - .13)], .009, mat or CUOIO_S(), 8, piatto=.4)
def falde(z0, z1, n, mat, allarga=0., fuori=.006, spazio=.03, spesso=.005):
    for i in range(n): a, b = 2 * np.pi * i / n + spazio, 2 * np.pi * (i + 1) / n - spazio; telo(z0 + .015 * (i % 2), z1, mat, fuori, a - np.pi / 2 - np.pi / n, b - np.pi / 2 - np.pi / n, allarga, 20, 14, spesso)
def spallaccio(s, mat, n=4, r=1.28, lung=.20, bordo=None):
    """lamelle sovrapposte sulla spalla"""
    for i in range(n):
        k = np.linspace(-.42 + i * .30, -.42 + i * .30 + .42, 8); righe = []
        for q in k:
            c, rr = braccio(s, q, 1., lung); d = braccio(s, q + .02, 1., lung)[0] - c; d /= np.linalg.norm(d); u = np.array([0, -1., 0]); w = np.cross(u, d) * s; g = np.linspace(-1.75, 1.75, 30); apre = r * (1 + .03 * (n - i)) + .10 * ((q - k[0]) / .42) ** 2
            righe.append(c + rr * apre * (np.sin(g)[:, None] * u + np.cos(g)[:, None] * w * (1 if w[2] > 0 or s * w[0] > 0 else -1)))
        v, f = griglia(np.array(righe), False); o = maglia('lamella', v, f, mat); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .0045; m.offset = 1; b = o.modifiers.new('b', 'BEVEL'); b.width = .0015; b.segments = 2; b.limit_method = 'ANGLE'
        for g in (3, 26): c = righe[2][g]; semina([c], [np.eye(3)], bottone(.005, .005), OTTONE())
CRESTA = lambda Z, T: .020 * np.exp(-((np.mod(T + np.pi / 2 + np.pi, 2 * np.pi) - np.pi) / .16) ** 2) * np.clip((Z - .08) / .15, 0, 1) * np.clip((.52 - Z) / .1, 0, 1)
def petto(mat, z0=.05, z1=.515, fuori=.012, cresta=True, intero=False):
    """petto e schiena di piastra; scollo e giro manica rifiniti da un cordone"""
    d = (0, np.pi) if intero else (.38, np.pi - .38)
    for t0, t1 in ((-np.pi + d[0], -d[0]), (d[0], np.pi - d[0])): telo(z0, z1, mat, fuori, t0, t1, righe=70, colonne=90, spesso=.005, vita=CRESTA if cresta and t0 < 0 else None)
    for z in (z0 + .004, z1 - .004): t = np.linspace(-np.pi + d[0], -d[0], 60); tubo(busto(np.full(60, z), t, fuori + .006 + (CRESTA(np.full(60, z), t) if cresta else 0)), .0045, mat, 8)
def gola(mat, r=1.): 
    for i, (a, b) in enumerate(((.535, .585), (.57, .625), (.61, .668))): telo(a, b, mat, .012 + .003 * i, righe=8, spesso=.004)
def cinghie(mat):
    for s in (-1, 1): z = np.linspace(.46, .60, 14); t = np.full(14, -np.pi / 2 + s * .62); tubo(np.concatenate([busto(z, t, .016), busto(z, -t, .016)[::-1]]), .013, mat, 8, piatto=.35)

def armatura_cuoio():
    sotto(STOFFA(), -.02); telo(.02, .52, CUOIO(), .010, righe=60, spesso=.006); falde(-.20, .04, 9, CUOIO(), .1, .008); cintura(.05)
    for s in (-1, 1): spallaccio(s, CUOIO(), 2, 1.22)
    for z in np.linspace(.14, .46, 9):  # lacci sul davanti
        a, b = busto(np.array([z, z + .025]), np.array([-np.pi / 2 - .13, -np.pi / 2 + .13]), .019); tubo([a, b], .0032, LINO(), 8); a, b = busto(np.array([z, z + .025]), np.array([-np.pi / 2 + .13, -np.pi / 2 - .13]), .019); tubo([a, b], .0032, LINO(), 8)
    telo(.12, .50, NERO(), .0163, -np.pi / 2 - .035, -np.pi / 2 + .035, righe=30, colonne=6)
def cuoio_borchiato():
    sotto(CUOIO_S(), -.02); telo(.02, .53, CUOIO_S(), .010, righe=60, spesso=.006); falde(-.22, .04, 7, CUOIO_S(), .1, .008); semina_busto(.10, .52, .045, .042, bottone(.0085, .0075), FERRO(), .0165); semina_busto(-.19, .0, .045, .042, bottone(.0085, .0075), FERRO(), .0150, .1, scarta=lambda Z, T: np.abs((T + np.pi / 2 + np.pi / 7) * 7 / (2 * np.pi) - np.round((T + np.pi / 2 + np.pi / 7) * 7 / (2 * np.pi))) < .09); cintura(.05, CUOIO())
    for s in (-1, 1): spallaccio(s, CUOIO_S(), 3, 1.24)
def giaco_maglia():
    sotto(CUOIO_S(), -.10, True, k1=.55); maglia_busto(-.10, .56); [maglia_manica(s, .55) for s in (-1, 1)]; cintura(.05, CUOIO())
def cotta_maglia():
    sotto(CUOIO_S(), -.42, True, .30); maglia_busto(-.42, .585, 0.); [maglia_manica(s, 1.0, .30) for s in (-1, 1)]
    telo(.47, .60, CUOIO_S(), .012, righe=12); maglia_busto(.47, .635, 0, .018); cintura(.05, CUOIO())
def forma_scaglia(l=.034, h=.046):
    P = []; 
    for i, q in enumerate(np.linspace(0, 1, 9)):
        w = l / 2 * (1 if q < .45 else math.sqrt(max(0, 1 - ((q - .45) / .55) ** 2)) + .02); P.append([(x * w, -h * q, .0045 * (1 - x * x) + .002 + .006 * q) for x in np.linspace(-1, 1, 7)])
    su = np.array(P); giu = su - np.array([0, 0, .002]); a, f = griglia(su, False); b, g = griglia(giu, False); n = len(a); bordo = [i * 7 for i in range(9)] + [8 * 7 + j for j in range(1, 7)] + [i * 7 + 6 for i in range(7, -1, -1)]
    F = f + [tuple(n + i for i in q[::-1]) for q in g] + [(bordo[i], bordo[i + 1], n + bordo[i + 1], n + bordo[i]) for i in range(len(bordo) - 1)]; return np.concatenate([a, b]), F
def corazza_scaglie():
    sotto(CUOIO_S(), -.20); semina_busto(-.17, .54, .026, .0325, forma_scaglia(), ACCIAIO(), .006, 0, .0); cintura(.05, CUOIO(), .022)
    for s in (-1, 1): spallaccio(s, CUOIO(), 3, 1.26)
    telo(.53, .60, CUOIO(), .012, righe=8, spesso=.005)
def corazza_piastre():
    sotto(STOFFA(), -.20); petto(ACCIAIO()); cinghie(CUOIO()); cintura(.035, CUOIO_S(), .012, .03)
def mezza_piastra():
    sotto(CUOIO_S(), -.24, True); maglia_busto(-.24, .10); [maglia_manica(s) for s in (-1, 1)]; petto(ACCIAIO()); gola(ACCIAIO())
    for s in (-1, 1): spallaccio(s, ACCIAIO(), 3, 1.32)
    cintura(.03, CUOIO(), .014)
def corazza_strisce():
    sotto(CUOIO_S(), -.30); n = 17
    for i in range(n):
        a = 2 * np.pi * i / n - np.pi / 2 - np.pi / n; b = a + 2 * np.pi / n; telo(.10, .52, FERRO(), .011, a + .035, b - .035, righe=30, colonne=8, spesso=.005); telo(-.27, .02, FERRO(), .010, a + .04, b - .04, .05, 20, 8, .005)
    for z in (.14, .32, .49): semina_busto(z, z + .001, 1, .034, bottone(.0055, .005), OTTONE(), .017, alterna=False)
    for z in (-.24, -.10): semina_busto(z, z + .001, 1, .036, bottone(.0055, .005), OTTONE(), .016, .05, alterna=False)
    cintura(.06, CUOIO(), .018, .045); telo(.52, .60, CUOIO_S(), .012, righe=8, spesso=.005)
    for s in (-1, 1): spallaccio(s, FERRO(), 5, 1.27, .26)
def armatura_piastre():
    sotto(CUOIO_S(), -.10, True, .30); maglia_busto(-.30, .0); petto(ACCIAIO(), intero=True, fuori=.014); gola(ACCIAIO())
    for i in range(5): z = .055 - i * .042; telo(z - .055, z, ACCIAIO(), .013 + .008 * i, allarga=0., righe=8, spesso=.005)
    for s in (-1, 1):  # scarselle
        t = -np.pi / 2 + s * .62; telo(-.36, -.14, ACCIAIO(), .052, t - .48, t + .48, .05, 26, 22, .005); spallaccio(s, ACCIAIO(), 6, 1.42, .30)
    for s in (-1, 1): c, r = braccio(s, 1.08, 1., .30); tornio([(r * .95, -.07), (r * 1.12, -.05), (r * 1.10, .03), (r * .95, .06)], ACCIAIO(), sposta=tuple(c))

# ---------- pozioni ----------
def boccetta(prof, dentro, livello, tappo=.03, spago=True):
    vetro = materiale('vetro', (.72, .74, .66), 0., .12, (.35, .33, .26), .25, 6, .03, vetro=1.); p = np.array(prof)
    tornio(prof, vetro, lati=56); liq = [(max(r - .0055, .002), z + .004) for r, z in prof if z <= livello]; r = np.interp(livello, p[:, 1], p[:, 0]) - .0055; tornio([(.001, prof[0][1] + .004)] + liq + [(r, livello), (.001, livello + .001)], dentro, lati=48)
    z, rc = p[-1, 1], p[-1, 0]; tornio([(rc * .72, z - .03), (rc * .78, z), (rc * .95, z + .004), (rc * .92, z + tappo), (rc * .5, z + tappo + .006)], materiale('sughero', (.19, .115, .06), 0., .9, quanto=.7, rilievo=.6, grana=90), lati=30, onda=.03)
    if spago: fasciatura(z - .045, z - .015, rc * 1.02, CORDA(), .008, .0042)
def tonico(): boccetta([(.085, 0), (.098, .01), (.100, .05), (.098, .15), (.080, .19), (.036, .225), (.031, .26), (.031, .30), (.039, .305), (.039, .32)], materiale('liq_t', (.075, .11, .035), 0., .2, vetro=.35, quanto=.3), .15)
def elisir():
    boccetta([(.045, 0), (.05, .008), (.088, .05), (.098, .10), (.083, .15), (.036, .19), (.024, .22), (.023, .32), (.032, .325), (.032, .34)], materiale('liq_e', (.62, .52, .34), 0., .2, (.30, .19, .09), .6, vetro=.3, luce=.35), .145)
    for a in np.linspace(0, 2 * np.pi, 5)[:-1]: k = np.linspace(.01, .19, 16); r = np.interp(k, [.008, .05, .10, .15, .19], [.052, .092, .102, .087, .040]); tubo(np.stack([r * np.cos(a + .6), r * np.sin(a + .6), k], 1), .0042, OTTONE(), 8)
    tornio([(.054, -.012), (.062, -.006), (.058, .008), (.052, .012)], OTTONE()); tornio([(.040, .185), (.043, .19), (.038, .20)], OTTONE())
def fiala_aria():
    boccetta([(.030, 0), (.038, .008), (.040, .03), (.040, .24), (.030, .265), (.022, .28), (.022, .31), (.029, .315), (.029, .325)], materiale('liq_a', (.30, .40, .42), 0., .3, vetro=.85, quanto=.5, luce=.10), .22)
    for z in (.05, .20): tornio([(.0415, z - .008), (.044, z - .006), (.044, z + .006), (.0415, z + .008)], FERRO())
def fiala_esplosiva():
    boccetta([(.05, 0), (.085, .02), (.105, .07), (.105, .11), (.085, .16), (.040, .19), (.034, .21), (.040, .215), (.040, .23)], materiale('liq_x', (.16, .018, .010), 0., .3, (.03, .005, .004), .6, vetro=.2, luce=.15), .13); k = np.linspace(0, 1, 16); tubo(np.stack([.075 * k ** 1.6, 0 * k, .245 + .085 * np.sin(k * 2.2)], 1), .006, CORDA())
    for g in (0, 1, 2): t = np.linspace(0, 2 * np.pi, 60)[:-1]; R = Matrix.Rotation(g * 1.05, 4, 'Z') ; q = tubo(np.stack([.108 * np.cos(t), 0 * t, .09 + .098 * np.sin(t)], 1), .0055, CORDA(), 8, True); q.matrix_world = R
def veleno_ragno():
    boccetta([(.055, 0), (.062, .006), (.064, .03), (.050, .12), (.024, .15), (.020, .19), (.026, .195), (.026, .205)], materiale('liq_v', (.035, .012, .045), 0., .2, vetro=.1), .10)
    for i in range(8): a = i * np.pi / 4 + .3; tubo([(.03 * math.cos(a), .03 * math.sin(a), .13), (.075 * math.cos(a), .075 * math.sin(a), .12), (.082 * math.cos(a), .082 * math.sin(a), .05), (.066 * math.cos(a), .066 * math.sin(a), -.002)], [.004, .004, .003, .0015], FERRO(), 8)
def rotolo(R, h, M):
    g = np.linspace(0, 9 * 2 * np.pi, 420); r = R * (.18 + .82 * g / g[-1]); P = np.zeros((420, 2, 3)); P[:, 0] = np.stack([r * np.cos(g), r * np.sin(g), 0 * g - h / 2 + .0018 * np.sin(g * 5)], 1); P[:, 1] = P[:, 0] + (0, 0, h); v, f = griglia(P, False); o = maglia('rotolo', v, f, LINO()); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = R * .075; o.matrix_world = M
    x = np.linspace(0, .12, 14); c = np.zeros((14, 2, 3)); c[:, 0] = np.stack([R + .002 + .015 * np.sin(x * 30), -x * .9 - .0, 0 * x - h / 2], 1); c[:, 1] = c[:, 0] + (0, 0, h); v, f = griglia(c, False); o = maglia('coda', v, f, LINO()); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; o.matrix_world = M
def bende():
    rotolo(.075, .10, Matrix.Translation((-.06, 0, .06)) @ Matrix.Rotation(.25, 4, 'Y')); rotolo(.058, .085, Matrix.Translation((.09, -.05, .045)) @ Matrix.Rotation(1.45, 4, 'X') @ Matrix.Rotation(.5, 4, 'Z')); rotolo(.045, .08, Matrix.Translation((.02, -.12, .03)) @ Matrix.Rotation(-.15, 4, 'X'))
    tornio([(.040, -.02), (.046, -.015), (.048, .03), (.042, .045)], LEGNO(), sposta=(.17, .06, .01)); tornio([(.045, .045), (.049, .05), (.047, .065), (.01, .07)], OTTONE(), sposta=(.17, .06, .01))
def incenso():
    tornio([(.055, -.13), (.062, -.125), (.050, -.11), (.016, -.09), (.014, -.06), (.045, -.05), (.082, -.02), (.092, .02), (.088, .04), (.075, .045), (.070, .03), (.06, .01), (.01, .005)], OTTONE(), lati=56); tornio([(.070, .03), (.05, .04), (.002, .05)], materiale('cenere', (.16, .15, .14), 0., 1., quanto=.6, rilievo=.8), onda=.05)
    for a, i, l in ((-.18, 0, .30), (.10, 1, .34), (.30, 2, .27)): d = Vector((math.sin(a), .03 * i, math.cos(a))); p = Vector((.015 * (i - 1), .01 * i, .04)); tubo([p, p + d * l], .0038, materiale('stecco', (.12, .07, .045), 0., .95, quanto=.6), 8); q = p + d * l; tubo([q, q + d * .012], .0042, materiale('brace', (.9, .22, .05), 0., .6, luce=6., rilievo=0), 8)
    for i in range(3): a = i * 2.09; tubo([(.055 * math.cos(a), .055 * math.sin(a), -.12), (.075 * math.cos(a), .075 * math.sin(a), -.155)], [.010, .006], OTTONE())
def sale_nero():
    tornio([(.07, 0), (.10, .008), (.128, .05), (.132, .075), (.120, .078), (.11, .05), (.01, .03)], LEGNO(), lati=56, onda=.015); S = materiale('sale', (.028, .026, .030), .35, .22, quanto=.2, rilievo=.1); r = np.random.default_rng(3)
    pos, basi = [], []
    for i in range(420): q = r.random() ** .5 * .108; a = r.random() * 6.283; pos.append((q * math.cos(a), q * math.sin(a), .062 + .055 * (1 - (q / .108) ** 1.5) + r.random() * .006)); M = np.array(Matrix.Rotation(r.random() * 6, 3, 'Z') @ Matrix.Rotation(r.random() * 6, 3, 'X')); basi.append(M * (.006 + .010 * r.random() ** 2))
    cubo = np.array([[(i >> k & 1) * 2 - 1 for k in range(3)] for i in range(8)], float); semina(pos, basi, (cubo, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]), S, False)
    for i, (x, y, k) in enumerate(((.15, -.06, .014), (.17, .0, .010), (.13, -.11, .009))): semina([(x, y, k)], [np.array(Matrix.Rotation(i + .4, 3, 'Z')) * k], (cubo, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]), S, False)
def corda_benedetta():
    for i in range(7): g = np.linspace(0, 2 * np.pi, 90)[:-1]; R = .13 + .012 * math.sin(i * 2.3); tubo(np.stack([R * np.cos(g) + .006 * math.sin(i), R * np.sin(g) * 1.0, .013 + .021 * i + .004 * np.sin(g * 2 + i)], 1), .0125, CORDA(), 10, True)
    for g0 in (.6, 2.8, 5.0): c = np.array([.13 * math.cos(g0), .13 * math.sin(g0)]); t = np.linspace(0, 2 * np.pi, 30)[:-1]; n = c / np.linalg.norm(c); P = [(c[0] + n[0] * .024 * math.cos(q), c[1] + n[1] * .024 * math.cos(q), .078 + .092 * math.sin(q)) for q in t]; tubo(P, .007, ROSSO(), 8, True)
    tubo([(.13, -.02, .02), (.19, -.08, .012), (.16, -.16, .012), (.07, -.20, .012)], .0125, CORDA(), 10); t = np.linspace(0, 2 * np.pi, 30)[:-1]; tubo(np.stack([.045 + .024 * np.cos(t), -.205 + .024 * np.sin(t), 0 * t + .014], 1), .005, ACCIAIO(), 8, True)

# ---------- modelli CC0 di Poly Haven ----------
POLY = {'pugnale': 'ornate_medieval_dagger', 'mazza': 'ornate_medieval_mace', 'stocco': 'antique_estoc', 'scudo': 'kite_shield'}
def prendi(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'model-fetch/1.0'}), timeout=90).read()
def poly(nome):
    base = os.path.join(MODELLI, nome); f = json.loads(prendi('https://api.polyhaven.com/files/' + nome))['gltf']['2k']['gltf']; capo = os.path.join(base, nome + '.gltf')
    for dove, x in [(nome + '.gltf', f)] + list(f['include'].items()):
        p = os.path.normpath(os.path.join(base, dove)); assert p.startswith(os.path.normpath(base) + os.sep), dove
        if os.path.exists(p): continue
        d = prendi(x['url']); assert hashlib.md5(d).hexdigest() == x['md5'], x['url']; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(d)
    bpy.ops.import_scene.gltf(filepath=capo)
    for o in list(bpy.data.objects):
        if o.type != 'MESH': continue
        for s in o.material_slots:  # più spento e scuro, come gli altri
            N, L = s.material.node_tree.nodes, s.material.node_tree.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
            if b and b.inputs['Base Color'].links: h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .62; h.inputs['Value'].default_value = .72; L.new(b.inputs['Base Color'].links[0].from_socket, h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color'])
    # asse lungo in verticale, faccia larga verso chi guarda
    bpy.context.view_layer.update(); V = np.concatenate([[tuple(o.matrix_world @ v.co) for v in o.data.vertices] for o in bpy.data.objects if o.type == 'MESH']); e = np.ptp(V, axis=0); ordine = np.argsort(e); c = (V.max(0) + V.min(0)) / 2; R = Matrix.Identity(4)
    for r, k in enumerate((ordine[1], ordine[0], ordine[2])): R[r][0], R[r][1], R[r][2] = [1. if j == k else 0. for j in range(3)]
    if R.to_3x3().determinant() < 0: R[1] = -R[1]
    k = .9 / e.max(); M = Matrix.Scale(k, 4) @ R @ Matrix.Translation(-Vector(c)); 
    for o in [o for o in bpy.data.objects if o.parent is None]: o.matrix_world = M @ o.matrix_world

# ---------- scena ----------
# id: (costruttore, tipo di ripresa, rotazione sul piano in gradi[, giro attorno all'asse lungo])
ARMI = {'spada_corta': 38, 'spada_lunga': 38, 'spadone': 38, 'bastone': 38, 'lancia': 38, 'giavellotto': 38, 'arco_corto': 22, 'arco_lungo': 22, 'ascia_battaglia': 30, 'ascia_bipenne': 30, 'pugnale': 38, 'mazza': 38, 'stocco': 38, 'martello_guerra': 34,
        'falcetto': 24, 'randello': 38, 'fionda': 16, 'ascia_lancio': 30, 'guanti_ferrati': 8, 'scettro': 36, 'scimitarra': 30, 'mazzafrusto': 26, 'frusta': 0, 'tridente': 38, 'alabarda': 34, 'falce_guerra': 30, 'picca': 40, 'maglio': 34, 'arco_composito': 22}
SCUDO_GIRO = 14
CAPOVOLTI = set(opz('--capovolti', '').split(','))
ARMATURE = ['armatura_cuoio', 'cuoio_borchiato', 'giaco_maglia', 'corazza_scaglie', 'corazza_piastre', 'mezza_piastra', 'cotta_maglia', 'corazza_strisce', 'armatura_piastre']
POZIONI = ['bende', 'tonico', 'elisir', 'incenso', 'sale_nero', 'fiala_aria', 'fiala_esplosiva', 'veleno_ragno', 'corda_benedetta']
TUTTI = list(ARMI) + ['balestra_leggera', 'balestra_pesante', 'balestra_mano', 'scudo'] + ARMATURE + POZIONI

def cuoci(id_):
    global rng; rng = np.random.default_rng(7)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    if id_ in ARMATURE: sostegno()
    poly(POLY[id_]) if id_ in POLY else globals()[id_]()
    if id_ == 'pugnale':  # il modello ha anche il fodero: in mano si tiene solo la lama
        for o in [o for o in bpy.data.objects if 'scabbard' in o.name]: bpy.data.objects.remove(o)
    if id_ in ARMI: M = Matrix.Rotation(math.radians(ARMI[id_]), 4, 'Y') @ Matrix.Rotation(math.radians(-24), 4, 'Z') @ (Matrix.Rotation(math.pi, 4, 'Y') if id_ in CAPOVOLTI else Matrix.Identity(4)); alza = 0
    elif 'balestra' in id_: M = Matrix.Rotation(math.radians(-28), 4, 'Y') @ Matrix.Rotation(math.radians(62), 4, 'X') @ Matrix.Rotation(math.radians(10), 4, 'Z'); alza = 0
    elif id_ == 'scudo': M = Matrix.Rotation(math.radians(6), 4, 'Y') @ Matrix.Rotation(math.radians(SCUDO_GIRO), 4, 'Z') @ (Matrix.Rotation(math.pi, 4, 'Y') if id_ in CAPOVOLTI else Matrix.Identity(4)); alza = 0
    elif id_ in ARMATURE: M = Matrix.Rotation(math.radians(-24), 4, 'Z'); alza = 6
    else: M = Matrix.Rotation(math.radians(-18), 4, 'Z'); alza = 24
    bpy.context.view_layer.update()
    for o in [o for o in sc.objects if o.parent is None]: o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    g = math.radians(alza); vr = np.array([1, 0, 0]); vu = np.array([0, math.sin(g), math.cos(g)]); vd = np.array([0, math.cos(g), -math.sin(g)])
    for o in sc.objects:
        if o.type != 'MESH': continue
        ev = o.evaluated_get(dg); m = ev.data; a = np.empty(len(m.vertices) * 3, dtype=np.float32); m.vertices.foreach_get('co', a); W = np.array(o.matrix_world); P.append(a.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3])
    P = np.concatenate(P)
    if id_ in ARMATURE: Q = P[P[:, 2] > -.47]  # il piede del sostegno resta fuori
    else: Q = P
    x, y, d = Q @ vr, Q @ vu, Q @ vd; cx, cy, lato = (x.max() + x.min()) / 2, (y.max() + y.min()) / 2, max(np.ptp(x), np.ptp(y)) * 1.06
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = lato; cam.data.clip_end = 100
    c = vr * cx + vu * cy + vd * (d.min() - 6 * lato); cam.matrix_world = Matrix((( *(vr[0], vu[0], -vd[0]), c[0]), (*(vr[1], vu[1], -vd[1]), c[1]), (*(vr[2], vu[2], -vd[2]), c[2]), (0, 0, 0, 1)))
    centro = vr * cx + vu * cy + vd * (d.max() + d.min()) / 2
    def luce(da, forza, col, gr):  # posizioni in unità di «lato», viste dalla camera (destra, su, verso chi guarda)
        l = bpy.data.lights.new('l', 'AREA'); l.energy = forza * lato * lato; l.color = col; l.size = gr * lato; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); p = centro + lato * (vr * da[0] + vu * da[1] - vd * da[2]); o.matrix_world = Matrix.Translation(p) @ (Vector(centro) - Vector(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    luce((-1.1, 1.2, 1.3), 62, (1, .90, .76), .9); luce((1.5, .5, -.7), 70, (.72, .80, 1), .7); luce((.6, -1.0, 1.2), 9, (1, .80, .66), 1.2); luce((-1.3, -.1, -.8), 24, (1, .86, .70), .5); luce((.2, .3, 2.2), 14, (1, .95, .88), 2.2)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .047, .043, 1)
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24 if BOZZA else 72; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 8; r.film_transparent = True; r.resolution_x = r.resolution_y = 320 if BOZZA else 640; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.join(USCITA, f'o_{id_}.png'); bpy.ops.render.render(write_still=True)

os.makedirs(USCITA, exist_ok=True)
for i in VOGLIO or TUTTI:
    try: cuoci(i); print('FATTO', i, flush=True)
    except Exception as x: import traceback; traceback.print_exc(); print('ERRORE', i, x, flush=True)
