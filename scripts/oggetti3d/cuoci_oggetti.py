#!/usr/bin/env python3
"""Figure degli oggetti del negozio (armi, armature, pozioni) e della Sfida tra amici: modellate qui e fotografate con Cycles, fondo trasparente.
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
OSSO_A = lambda: materiale('osso', (.36, .31, .22), 0., .5, (.12, .08, .05), .6, 9, .2, grana=120)
LUMITE_A = lambda: materiale('lumite', (.62, .54, .38), 0., .2, (.30, .24, .15), .5, 9, .15, luce=.22)
def lama_curva(curva, larga, mat, spesso=.007, dentro=1):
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
    lama_curva([(-.008, .0), (-.004, .06), (.045, .125), (.13, .16), (.215, .135), (.265, .06), (.268, .0)], [.018, .036, .046, .046, .038, .022, .002], ACCIAIO(), .006, -1)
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
def scheggia(z, h, r, mat, x=0, y=0, piega=0., giro=0.):
    o = tornio([(r * .55, 0), (r, h * .30), (r * .82, h * .66), (.0005, h)], mat, lati=6, liscio=False); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Rotation(piega, 4, 'Y'); return o
def scettro():
    asta(-.40, .22, .0135, onda=.02); fasciatura(-.30, -.10, .0155, ROSSO(), .015, .0045); tornio([(.0, -.45), (.014, -.44), (.021, -.42), (.016, -.40), (.018, -.385), (.0145, -.37)], OTTONE())
    for z in (-.07, .06): tornio([(.0155, z - .012), (.020, z - .006), (.020, z + .006), (.0155, z + .012)], OTTONE())
    tornio([(.0145, .17), (.022, .185), (.018, .205), (.032, .235), (.034, .25), (.02, .258)], OTTONE())
    for i in range(5): g = 2 * np.pi * i / 5 + .3; k = np.linspace(0, 1, 14); r = .028 + .030 * np.sin(k * np.pi * .86); tubo(np.stack([r * math.cos(g), r * math.sin(g), .24 + .145 * k], 1), .0068 * (1 - .6 * k), OTTONE(), 8)
    scheggia(.245, .20, .034, LUMITE_A()); scheggia(.25, .11, .018, LUMITE_A(), .018, -.012, .32, .4); scheggia(.25, .10, .017, LUMITE_A(), -.018, -.012, -.36, -.3)
def scimitarra():
    lama_curva([(-.018, .0), (-.022, .12), (-.012, .26), (.022, .40), (.085, .53), (.165, .615)], [.034, .034, .038, .048, .040, .003], ACCIAIO(), .0065, -1)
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
    lama_curva([(-.015, .47), (-.07, .468), (-.125, .43), (-.145, .365)], [.045, .040, .026, .002], ACCIAIO(), .009, 1)
    for x in (-1, 1): scatola((-.007, x * .017 - .003, .12), (.007, x * .017 + .003, .36), FERRO(), .002)
    fasciatura(-.28, -.04, .0205, CUOIO(), .019, .0055); tornio([(.003, -.48), (.016, -.43), (.022, -.40), (.020, -.36)], FERRO())
def falce_guerra():
    asta(-.48, .42, .0185); tornio([(.0205, .28), (.027, .29), (.027, .43), (.018, .46)], FERRO()); fasciatura(.19, .27, .021, ROSSO(), .013, .0062); fasciatura(-.30, -.02, .0205, CUOIO(), .019, .0055); tornio([(.003, -.54), (.016, -.49), (.022, -.46), (.020, -.42)], FERRO())
    lama_curva([(-.024, .40), (-.034, .52), (-.022, .66), (.026, .80), (.115, .915), (.225, .965)], [.050, .066, .076, .074, .054, .003], ACCIAIO(), .008, -1); punta((-.03, 0, .50), (-1, 0, .25), .085, .011, FERRO())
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
    tubo(np.stack([x, 0 * x, z], 1), r, LEGNO(), 14, piatto=.62); d = np.stack([x - r * .42, 0 * x, z], 1); tubo(d[(a > .10) & (k > 0)], (r * .78)[(a > .10) & (k > 0)], OSSO_A(), 12, piatto=.6); tubo(d[(a > .10) & (k < 0)], (r * .78)[(a > .10) & (k < 0)], OSSO_A(), 12, piatto=.6)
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

# ---------- oggetti della Sfida tra amici (la Corsa al Fondo) ----------
OSSO = lambda: materiale('osso', (.42, .37, .28), 0., .55, (.10, .065, .038), .7, 9, .25, grana=90)
PIETRA = lambda: materiale('pietra', (.105, .10, .095), 0., .85, (.03, .028, .026), .7, 6, .7, grana=45)
LUMITE = lambda: materiale('lumite', (.62, .52, .36), 0., .22, (.30, .22, .13), .7, 9, .15, luce=.32)
VETRO = lambda: materiale('vetro', (.55, .58, .52), 0., .06, (.3, .3, .26), .15, rilievo=.02, vetro=.95)
CERCHIO = lambda n=48: np.linspace(0, 2 * np.pi, n, endpoint=False)
def morbido(u, xs, ys, w=.05): return np.mean([np.interp(u + d, xs, ys) for d in np.linspace(-w, w, 9)], 0)
def curva(punti, n=60):
    p = np.array(punti, float); t = np.linspace(0, 1, len(p)); u = np.linspace(0, 1, n); q = np.stack([morbido(u, t, p[:, i], .5 / len(p)) for i in range(3)], 1); q[0], q[-1] = p[0], p[-1]; return q
def ad_anello(R, r, mat, M=None, k=1., n=48):
    """anello sul piano orizzontale; k schiaccia l'asse y"""
    t = CERCHIO(n); o = tubo(np.stack([R * np.cos(t), R * k * np.sin(t), 0 * t], 1), r, mat, 10, True)
    if M is not None: o.matrix_world = M
    return o
DRITTO = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
def ellissoide(c, s, mat, n=24):
    v, f = griglia(np.array([[(c[0] + s[0] * math.sin(a) * math.cos(b), c[1] + s[1] * math.sin(a) * math.sin(b), c[2] + s[2] * math.cos(a)) for b in CERCHIO(n * 2)] for a in np.linspace(.001, math.pi - .001, n)])); return maglia('elli', v, f, mat)
def cristallo(p, l, r, gira, mat):
    o = tornio([(.001, -l * .5), (r * .8, -l * .3), (r, l * .15), (.001, l * .5)], mat, lati=6, liscio=False); o.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(gira[0], 4, 'X') @ Matrix.Rotation(gira[1], 4, 'Y'); return o
def catena(punti, R, r, mat):
    p = np.array(punti, float)
    for i in range(len(p) - 1):
        d = Vector(p[i + 1] - p[i]); c = Vector((p[i] + p[i + 1]) / 2); t = CERCHIO(20)
        o = tubo(np.stack([R * .62 * np.cos(t), 0 * t, (d.length * .62) * np.sin(t)], 1), r, mat, 8, True); o.matrix_world = Matrix.Translation(c) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation((i % 2) * math.pi / 2, 4, 'Z')
def lanterna():
    tornio([(.001, 0), (.125, 0), (.13, .012), (.115, .03), (.10, .04), (.10, .055), (.001, .055)], FERRO()); tornio([(.082, .055), (.09, .10), (.09, .27), (.078, .31)], VETRO())
    for a in CERCHIO(4) + .5: tubo([(.104 * math.cos(a), .104 * math.sin(a), .04), (.108 * math.cos(a), .108 * math.sin(a), .18), (.098 * math.cos(a), .098 * math.sin(a), .33)], .0065, FERRO(), 8)
    for z in (.12, .25): ad_anello(.108, .005, FERRO(), Matrix.Translation((0, 0, z)))
    tornio([(.118, .315), (.124, .325), (.10, .35), (.055, .40), (.045, .42), (.052, .435), (.03, .455), (.001, .46)], FERRO())
    for q in ((0, 0, .15, .15, .030, .05, .1), (.035, -.01, .115, .10, .020, .2, .5), (-.034, .01, .11, .09, .019, -.1, -.5)): cristallo(q[:3], q[3], q[4], q[5:], LUMITE())
    tubo([(.075 * math.cos(a), 0, .47 + .085 * math.sin(a)) for a in np.linspace(-.35, math.pi + .35, 30)], .006, FERRO(), 8)
def gancio():
    asta(-.42, -.06, .021, onda=.04); fasciatura(-.36, -.16, .0235, CUOIO(), .017, .006); tornio([(.022, -.10), (.030, -.09), (.029, .0), (.018, .03)], FERRO()); tornio([(.001, -.46), (.027, -.445), (.030, -.42), (.023, -.40)], FERRO())
    a = np.linspace(math.pi, -.75, 60); P = [(0, 0, z) for z in np.linspace(.0, .27, 14)] + [(.13 + .13 * math.cos(q), 0, .28 + .15 * math.sin(q)) for q in a]; r = np.interp(np.linspace(0, 1, len(P)), [0, .7, .9, 1], [.0165, .0155, .010, .0008]); tubo(P, r, ACCIAIO(), 14)
def falce():
    asta(-.46, .0, .019, onda=.05); fasciatura(-.40, -.20, .0215, CUOIO(), .017, .0055); tornio([(.021, -.06), (.028, -.05), (.027, .02), (.018, .035)], FERRO()); tornio([(.001, -.50), (.025, -.485), (.027, -.46), (.021, -.44)], FERRO())
    n = 70; P = []
    for i in range(n):  # mezzaluna: filo dentro, dorso spesso fuori
        k = i / (n - 1); q = math.pi * .96 - k * 3.45; c = np.array([.215 + .235 * math.cos(q), .06 + .235 * math.sin(q)]); d = np.array([math.cos(q), math.sin(q)]); L = .048 * min(1, k * 6 + .35) * (1 - k ** 3) + .0006; s = .0075 * (1 - k ** 4) + .0004
        P.append([(c[0] + d[0] * L * u, s * w, c[1] + d[1] * L * u) for u, w in ((-1, 0), (-.2, .7), (.7, 1), (1, .8), (1, -.8), (.7, -1), (-.2, -.7))])
    v, f = griglia(np.array(P), True, True); maglia('falce', v, f, ACCIAIO(), False); tubo([(0, 0, .0), (-.004, 0, .05), (-.016, 0, .10), (-.012, 0, .15)], [.014, .013, .010, .003], ACCIAIO(), 12)
def telo(f, nu, nv, mat, spesso=.006):
    P = np.array([[f(u, v) for v in np.linspace(0, 1, nv)] for u in np.linspace(0, 1, nu)]); v, q = griglia(P, False); o = maglia('telo', v, q, mat); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = spesso; return o
def mantello():
    M = materiale('mantello', (.050, .055, .058), 0., .95, (.018, .018, .019), .7, 6, .3, grana=240)
    def corpo(u, v):
        a = -math.pi / 2 + .20 + .42 * u + v * (2 * math.pi - .40 - .84 * u); z = .62 * (1 - u); r = .105 + .13 * u ** .55 + .03 * u
        r *= 1 + (.02 + .11 * u) * math.sin(a * 9 + 1.2 * math.sin(a * 2)) + .03 * u * math.sin(a * 23); return (r * 1.12 * math.cos(a), r * .8 * math.sin(a), z + .012 * math.sin(a * 5) * u - .02 * u * math.sin(a * 13))
    telo(corpo, 70, 420, M)
    def cappa(u, v):  # cappuccio: arco attorno a un volto che non c'è
        a = (v - .5) * 2 * 2.5; p = u ** .8; R = .118 * math.sqrt(max(0, 1 - (p * .98) ** 2.4)) + .004; k = 1 + .05 * math.sin(a * 5 + u * 6)
        return (R * 1.0 * k * math.sin(a), -.10 + .24 * p, .735 + R * 1.28 * k * math.cos(a) - .03 * p)
    telo(cappa, 40, 120, M); ellissoide((0, .02, .70), (.098, .085, .115), NERO())
    tubo([(.125 * math.cos(a), .098 * math.sin(a), .625 + .008 * math.sin(a * 3)) for a in CERCHIO(60)], .017, M, 10, True)
    for s in (-1, 1): tornio([(.001, -.008), (.021, -.006), (.023, 0), (.013, .007), (.001, .009)], OTTONE(), 'y', 24, (s * .042, -.108, .612))
    catena([(-.03 + .06 * k, -.118, .605 - .03 * math.sin(k * math.pi)) for k in np.linspace(0, 1, 7)], .007, .0022, OTTONE())
def elmo_palombaro():
    ellissoide((0, 0, .30), (.17, .17, .185), OTTONE(), 40); tornio([(.13, .10), (.155, .115), (.16, .13), (.15, .15), (.135, .165)], OTTONE(), lati=72)
    def piastra(u, v): a = v * 2 * math.pi; r = .15 + .10 * u; return (r * 1.12 * math.cos(a), r * .86 * math.sin(a), .115 - .13 * u ** 1.7 - .035 * u * abs(math.sin(a)))
    telo(piastra, 24, 90, OTTONE(), .009); tubo([piastra(1, v) for v in np.linspace(0, 1, 90)[:-1]], .010, OTTONE(), 10, True)
    pos = [piastra(.80, v) for v in np.linspace(0, 1, 13)[:-1]]; semina([(x, y, z + .006) for x, y, z in pos], [np.eye(3)] * 12, bottone(.014, .012), FERRO())
    def oblo(M, r, grata):
        for q, w in ((r, .017), (r * 1.22, .011)): ad_anello(q, w, OTTONE(), M @ Matrix.Translation((0, 0, .0 if q == r else -.012)))
        o = tornio([(.001, .012), (r * .7, .008), (r, -.004)], materiale('vetro_scuro', (.012, .016, .016), 0., .08, quanto=.2, rilievo=.02)); o.matrix_world = M
        for a in CERCHIO(8): b = maglia('vite', *bottone(.0085, .008), FERRO()); b.matrix_world = M @ Matrix.Translation((r * 1.2 * math.cos(a), r * 1.2 * math.sin(a), -.002))
        if grata:
            for k in (-.4, .0, .4): l = r * math.sqrt(1 - k * k); tubo([(k * r, -l, .016), (k * r, 0, .024), (k * r, l, .016)], .0045, FERRO(), 8).matrix_world = M; tubo([(-l, k * r, .016), (0, k * r, .024), (l, k * r, .016)], .0045, FERRO(), 8).matrix_world = M
    guarda = lambda a, r: Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -r, .305)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    oblo(guarda(0, .165), .078, False); oblo(guarda(1.35, .158), .056, True); oblo(guarda(-1.35, .158), .056, True)
    tornio([(.03, .47), (.036, .478), (.03, .49), (.022, .50), (.001, .505)], OTTONE()); tubo([(.03, .13, .42), (.05, .20, .43), (.09, .24, .38), (.10, .25, .30)], .019, CUOIO_S(), 14)
def cappuccio():
    S = materiale('sacco', (.155, .125, .088), 0., .97, (.045, .032, .022), .75, 6, .5, grana=200)
    P = []
    for u in np.linspace(0, 1, 60):
        z = .40 * (1 - u); r = morbido(u, [0, .06, .2, .45, .62, .74, .80, 1], [.02, .075, .125, .142, .128, .098, .102, .19], .04) * (1 if u > .05 else math.sqrt((u + .004) / .054)); q = []
        for a in CERCHIO(160): g = max(0, u - .62) / .38; k = 1 + (.010 + .10 * g) * math.sin(a * 11 + u * 5) + .018 * math.sin(a * 5 + u * 17); q.append((r * k * .92 * math.cos(a), r * k * 1.0 * math.sin(a) - .012 * math.sin(u * 3), z + .012 * g * math.sin(a * 7)))
        P.append(q)
    v, f = griglia(np.array(P), True, True); maglia('sacco', v, f, S); P = np.array(P)
    def su(a, z, fuori=.003):  # punto sulla faccia
        u = 1 - z / .40; i = int(round(u * 59)); j = int(round((a % (2 * math.pi)) / (2 * math.pi) * 160)) % 160; p = P[i, j]; n = np.array([p[0], p[1], 0]); n /= np.linalg.norm(n); return p + n * fuori
    A = -math.pi / 2; F_ = materiale('filo', (.035, .012, .010), 0., .9, quanto=.3, rilievo=.2)
    def cucita(pa, l=.017):
        for i, (a, z) in enumerate(pa): s = .4 if i % 2 else -.4; tubo([su(a - l * 5 * math.cos(s) * .8, z - l * .8 + s * .008, .002), su(a, z, .008), su(a + l * 5 * math.cos(s) * .8, z + l * .8 + s * .008, .002)], .0032, F_, 8)
    for s in (-1, 1):
        ps = [su(A + s * .40 + k * .30, .255 + .012 * k * s, .0015) for k in np.linspace(-1, 1, 24)]; tubo(ps, [.011 * math.sqrt(max(.02, 1 - k * k)) for k in np.linspace(-1, 1, 24)], NERO(), 10)
        for k in np.linspace(-.75, .75, 5): a = A + s * .40 + k * .30; tubo([su(a - .03, .236, .002), su(a, .255, .013), su(a + .03, .274, .002)], .0034, F_, 8)
    bocca = [(A + k * .42, .175 + .010 * math.cos(k * 3)) for k in np.linspace(-1, 1, 30)]; tubo([su(a, z, .001) for a, z in bocca], .006, NERO(), 8); cucita(bocca[2::4]); 
    dorso = [(A + .10 * math.sin(z * 30) * .4, z) for z in np.linspace(.295, .385, 7)]; tubo([su(a, z, .001) for a, z in dorso], .004, NERO(), 8); cucita(dorso, .013)
    t = CERCHIO(80); tubo(np.stack([.098 * np.cos(t), .104 * np.sin(t) , .098 + .004 * np.sin(3 * t)], 1), .0085, CORDA(), 10, True); tubo([(.0, -.112, .098), (.02, -.135, .06), (.012, -.15, .015)], .0075, CORDA(), 10); tubo([(.0, -.112, .098), (-.025, -.13, .07), (-.035, -.15, .035)], .0075, CORDA(), 10)
def maschera():
    S = materiale('sale_b', (.50, .47, .42), 0., .8, (.20, .16, .12), .65, 6, .6, grana=70); n, m = 190, 260; V = []; f = []
    def y(x, z):
        q = (x / .135) ** 2 + (z / .20) ** 2; b = -.115 * math.sqrt(max(0, 1 - q)) - .042 * math.exp(-(x / .020) ** 2) * math.exp(-((z + .005) / .055) ** 2) * (1 + .4 * (-z > 0)) - .014 * math.exp(-((z - .065) / .018) ** 2) * math.exp(-((abs(x) - .055) / .04) ** 2)
        b += .022 * math.exp(-(((abs(x) - .056) / .034) ** 2 + ((z - .030) / .022) ** 2)) - .012 * math.exp(-((x / .045) ** 2 + ((z + .098) / .012) ** 2)) - .010 * math.exp(-((x / .036) ** 2 + ((z + .122) / .011) ** 2)) - .012 * math.exp(-(((abs(x) - .075) / .03) ** 2 + ((z + .025) / .03) ** 2)); return b
    for i in range(n):
        for j in range(m):
            r = i / (n - 1); a = j / m * 2 * math.pi; x, z = .134 * r * math.cos(a) * (1 - .12 * (math.sin(a) < 0) * r * abs(math.sin(a))), .199 * r * math.sin(a); V.append((x, y(x, z), z))
    for i in range(n - 1):
        for j in range(m):
            k = (j + 1) % m; q = (i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j); c = np.mean([V[w] for w in q], 0)
            if ((abs(c[0]) - .056) / .030) ** 2 + ((c[2] - .030 - .10 * (abs(c[0]) - .056)) / .0125) ** 2 < 1 or (abs(c[0]) < .034 and abs(c[2] + .110) < .0035): continue
            f.append(q)
    o = maglia('maschera', V, f, S); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .007; s.offset = 1
    ellissoide((0, .01, 0), (.115, .05, .175), NERO())
    for cr in ([(.03, .19), (.045, .15), (.032, .12), (.05, .09), (.058, .055)], [(-.118, -.02), (-.09, -.045), (-.095, -.075), (-.06, -.10)], [(.045, .15), (.07, .14), (.085, .115)]): tubo([(x, y(x, z) + .0005, z) for x, z in cr], [.0032] * (len(cr) - 1) + [.001], NERO(), 6)
    cubo = (np.array([[(i >> k & 1) * 2 - 1 for k in range(3)] for i in range(8)], float), [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]); pos, basi = [], []
    for _ in range(260):  # croste di sale sul bordo
        a = rng.random() * 6.283; r = 1 - rng.random() ** 2 * .22; x, z = .130 * r * math.cos(a), .195 * r * math.sin(a); pos.append((x, y(x, z), z)); basi.append(np.array(Matrix.Rotation(rng.random() * 6, 3, 'Z') @ Matrix.Rotation(rng.random() * 6, 3, 'X')) * (.0015 + .004 * rng.random() ** 3))
    semina(pos, basi, cubo, S, False)
    for s in (-1, 1): tubo(curva([(s * .126, -.005, .03), (s * .150, .03, .015), (s * .158, .04, -.07), (s * .140, .03, -.15), (s * .152, .02, -.21)]), .0048, CUOIO_S(), 8)
def amuleto():
    catena([(.17 * math.sin(a) * (1 - .18 * math.cos(a)), .0, .22 - .27 * math.cos(a) * 1.0) for a in np.linspace(.16, 2 * math.pi - .16, 46)], .011, .0036, FERRO())
    M = DRITTO(0, 0, -.17); o = tornio([(.001, -.012), (.085, -.012), (.092, -.004), (.092, .006), (.084, .012), (.078, .006), (.001, .006)], OTTONE(), lati=72); o.matrix_world = M; ad_anello(.062, .0025, OTTONE(), M @ Matrix.Translation((0, 0, .007)))
    ad_anello(.018, .006, OTTONE(), DRITTO(0, 0, -.063))
    for q in ([(-.030, -.035), (-.030, .035), (.0, .0), (.030, .035), (.030, -.035)], [(-.042, .0), (.042, .0)], [(.0, -.044), (.0, .012)]): tubo([(x, -.0085, z - .17) for x, z in q for _ in (0, 1)][1:-1] if len(q) > 2 else [(x, -.0085, z - .17) for x, z in q], .0036, NERO(), 8)
    for a in CERCHIO(5) + .3: cristallo((.075 * math.cos(a), -.011, -.17 + .075 * math.sin(a)), .010, .005, (1.57, 0), materiale('granato', (.30, .02, .015), 0., .12, quanto=.2, vetro=.2))
def dente():
    k = np.linspace(0, 1, 60); P = np.stack([.16 * np.sin(k * 1.5) - .02, 0 * k, .22 - .50 * k + .05 * np.sin(k * 3)], 1); tubo(P, .058 * (1 - k ** 1.6) ** .8 + .0006, OSSO(), 28, piatto=.85)
    ellissoide((-.022, 0, .23), (.060, .052, .035), OSSO()); tubo([(-.02, 0, .26), (-.022, 0, .258)], .02, NERO(), 12)
    for z, m in ((.10, CUOIO()), (.13, CUOIO()), (.16, ROSSO())): fasciatura(-.013, .013, lambda q: .062, m, .009, .0055).matrix_world = Matrix.Translation((.16 * math.sin((.24 - z) * 3) * 1.0 - .012, 0, z)) @ Matrix.Rotation(-.40, 4, 'Y')
    tubo(curva([(-.05, -.02, .15), (-.13, -.03, .27), (-.12, 0, .42), (.0, .02, .50), (.12, 0, .42), (.13, -.03, .27), (.05, -.03, .15)]), .0065, CUOIO_S(), 8)
def rosario():
    n = 24; t = np.linspace(.17, 2 * math.pi - .17, n); T = lambda a: Vector((.21 * math.sin(a), .0, .06 - .235 * math.cos(a)))
    tubo([T(a) for a in np.linspace(.1, 2 * math.pi - .1, 80)], .005, CUOIO_S(), 8)
    def vertebra(M, k):
        for o in (tornio([(.007, -.017), (.021, -.017), (.023, -.011), (.017, 0), (.023, .011), (.021, .017), (.007, .017)], OSSO(), lati=20), *[tubo([(0, 0, 0), (.028 * math.cos(a), .028 * math.sin(a), -.002), (.043 * math.cos(a), .043 * math.sin(a), -.010)], [.009, .007, .0025], OSSO(), 8) for a in (0, 2.2, 4.1)]): o.matrix_world = M @ Matrix.Scale(k, 4)
    for i, a in enumerate(t): d = (T(a + .01) - T(a - .01)); vertebra(Matrix.Translation(T(a)) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(.4 + i * .25, 4, 'Z'), .78 + .16 * math.sin(i / n * math.pi))
    for i in range(3): vertebra(Matrix.Translation((0, -.005, -.205 - .043 * i)) @ Matrix.Rotation(math.pi / 2 * i + .5, 4, 'Z'), 1.05 - .10 * i)
    tubo([(0, 0, -.18), (0, 0, -.33)], .005, CUOIO_S(), 8); lama([(-.47, .001, .001), (-.43, .017, .009), (-.36, .022, .012), (-.33, .010, .009)], OSSO(), 0)
def stivali():
    for s in (-1, 1):
        M = Matrix.Translation((s * .105, .03 * s, 0)) @ Matrix.Rotation(-.35 + .12 * s, 4, 'Z')
        P = [(0, .035, .44), (0, .036, .36), (0, .030, .25), (0, .026, .15), (0, .012, .085), (0, -.035, .060), (0, -.09, .050), (0, -.145, .042), (0, -.185, .034), (0, -.205, .026)]; r = [.082, .077, .068, .058, .066, .066, .058, .054, .040, .006]
        q = np.linspace(0, 9, 60); P2 = np.stack([np.interp(q, range(10), [p[i] for p in P]) for i in range(3)], 1); r2 = np.interp(q, range(10), r); 
        for _ in range(3): P2[1:-1] = (P2[:-2] + 2 * P2[1:-1] + P2[2:]) / 4; r2[1:-1] = (r2[:-2] + 2 * r2[1:-1] + r2[2:]) / 4
        r2 = r2 * (1 + .018 * np.sin(q * 6.5) * (q > 2) * (q < 5)); O = [tubo(P2, r2, CUOIO(), 28)]
        O.append(ellissoide((0, .035, .441), (.072, .072, .006), NERO())); O.append(tubo([(.082 * math.cos(a), .035 + .082 * math.sin(a), .435) for a in CERCHIO(40)], .012, CUOIO_S(), 10, True))
        S = [(.062 * math.cos(a) * (1 + .10 * (math.sin(a) < 0)), -.065 + .15 * math.sin(a)) for a in CERCHIO(48)]; v, f = griglia(np.array([[(x, y, z) for x, y in S] for z in (-.012, .010)]), True, True); O.append(maglia('suola', v, f, CUOIO_S(), False, .003)); O.append(scatola((-.05, .015, -.034), (.05, .085, -.010), LEGNO_X()))
        for z, y in ((.20, .028), (.33, .034), (.105, .02)): R = np.interp(z, [.085, .15, .25, .36], [.070, .060, .070, .079]); O.append(tubo([(R * math.cos(a), y + R * math.sin(a), z + .012 * math.sin(a)) for a in CERCHIO(40)], .0095, CUOIO_S(), 8, True)); b = ad_anello(.017, .004, OTTONE()); O.append(b); b.matrix_world = DRITTO(0, y - R - .008, z - .012)
        for o in O: o.matrix_world = M @ o.matrix_world
def ferri_ghiaccio():
    for s in (-1, 1):
        M = Matrix.Translation((s * .115, .05 * s, 0)) @ Matrix.Rotation(-.30 + .15 * s, 4, 'Z') @ Matrix.Rotation(-.16, 4, 'X'); g = lambda a: (.058 * math.cos(a) * (1 + .22 * (math.sin(a) < 0)), .175 * math.sin(a)); O = [tubo([(*g(a), 0) for a in CERCHIO(60)], .013, FERRO(), 10, True)]
        for y in (-.09, .0, .10): w = .058 * math.sqrt(1 - (y / .175) ** 2) * (1.22 if y < 0 else 1); O.append(tubo([(-w, y, 0), (w, y, 0)], .011, FERRO(), 8))
        for a in CERCHIO(10) + .15: x, y = g(a); O.append(tubo([(x, y, .004), (x * 1.05, y * 1.02, -.04), (x * 1.08, y * 1.04, -.085)], [.016, .011, .0008], ACCIAIO(), 8))
        for x in (-.03, .03): O.append(tubo([(x, -.19, .004), (x, -.225, -.012), (x * 1.1, -.262, -.05)], [.012, .009, .0008], ACCIAIO(), 8))
        for y, h in ((-.075, .075), (.075, .10)):
            w = .07; O.append(tubo([(w * math.cos(a), y, .0 + h * math.sin(a)) for a in np.linspace(0, math.pi, 24)], [.012] * 24, CUOIO(), 10, piatto=.3)); b = ad_anello(.018, .004, OTTONE()); b.matrix_world = Matrix.Translation((.03, y, h * .93)) @ Matrix.Rotation(.4, 4, 'Y'); O.append(b)
        O.append(tubo([(.07, .075, .02), (.10, .10, .03), (.115, .09, -.03), (.10, .05, -.075)], .008, CUOIO(), 8, piatto=.4))
        for o in O: o.matrix_world = M @ o.matrix_world
def ancora():
    tornio([(.018, -.34), (.026, -.30), (.021, .0), (.017, .30), (.022, .32), (.022, .37), (.012, .39)], FERRO()); a = np.linspace(-1.12, 1.12, 60)
    tubo(np.stack([.27 * np.sin(a), 0 * a, -.05 - .30 * np.cos(a)], 1), .030 * (1 - .55 * np.abs(a / 1.12) ** 1.5), FERRO(), 16)
    for s in (-1, 1): o = lama([(-.075, .001, .003), (-.03, .062, .009), (.035, .045, .009), (.115, .001, .002)], FERRO(), 0); o.matrix_world = Matrix.Translation((s * .238, 0, -.175)) @ Matrix.Rotation(-s * .50, 4, 'Y')
    x = np.linspace(-.20, .20, 30); tubo(np.stack([x, 0 * x, .27 + 0 * x], 1), .021 - .035 * np.abs(x) ** 1.6, LEGNO_X(), 14)
    for s in (-.05, .05): tornio([(.021, -.007), (.026, -.004), (.026, .004), (.021, .007)], FERRO(), 'x', 20, (s, 0, .27))
    ad_anello(.050, .0085, FERRO(), DRITTO(0, 0, .415)); catena([(.045 + .035 * i, -.02 - .004 * i, .43 - .075 * i + .010 * i * i * .4) for i in range(6)], .020, .0065, FERRO())
def tamburo():
    tornio([(.17, 0), (.178, .008), (.182, .12), (.178, .232), (.17, .24)], LEGNO(), lati=80); tornio([(.001, .249), (.14, .247), (.176, .240), (.184, .228), (.185, .205), (.181, .200)], materiale('pelle', (.30, .23, .155), 0., .62, (.11, .06, .035), .7, 5, .25, grana=120), lati=80)
    for z, m in ((.208, CORDA()), (.018, CORDA()), (.118, ROSSO())): ad_anello(.187, .0085, m, Matrix.Translation((0, 0, z)))
    n = 14
    for i in range(n): a, b = i / n * 6.283, (i + .5) / n * 6.283; c = (i + 1) / n * 6.283; tubo([(.191 * math.cos(q), .191 * math.sin(q), z) for q, z in ((a, .205), ((a + b) / 2, .11), (b, .02), ((b + c) / 2, .11), (c, .205))], .0045, LINO(), 8)
    for i in range(5): a = -1.9 + i * .28; tubo([(.05 * math.cos(a * 2) - .02, .05 * math.sin(a * 2), .2515), (.06 * math.cos(a * 2 + .5), .055 * math.sin(a * 2 + .5), .2515)], .0028, NERO(), 6)
    ad_anello(.075, .003, NERO(), Matrix.Translation((0, 0, .2495)))
    for x, g, l in ((-.02, .5, .36), (.03, -.35, .34)):
        d = Vector((math.cos(g), math.sin(g), .10)); p = Vector((x, -.03, .285)); tubo([p - d * l * .5, p + d * l * .5], .0085, OSSO(), 10); e = p - d * l * .5; ellissoide(e, (.021, .021, .021), OSSO() if x > 0 else CUOIO())
def pergamena():
    C = materiale('carta', (.36, .29, .19), 0., .9, (.14, .085, .045), .75, 5, .3, grana=130); I = materiale('inchiostro', (.018, .012, .010), 0., .7, quanto=.2, rilievo=.05); R_ = np.random.default_rng(5); strappo = np.cumsum(R_.normal(0, .006, 200)); strappo -= np.linspace(strappo[0], strappo[-1], 200)
    alt = lambda y: .010 + .020 * math.cos(y * 7) ** 2
    def pezzo(lato, M):
        fine = lambda v: lato * .012 + strappo[int(v * 199)] * 1.6
        o1 = telo(lambda u, v: (lato * .155 * (1 - u) + fine(v) * u if False else fine(v) + (lato * .165 - fine(v)) * u, -.21 + .42 * v, alt(-.21 + .42 * v) + .010 * u), 30, 160, C, .0025); O = [o1]
        for e in (-1, 1):  # estremi arrotolati
            y0 = e * .215; g = np.linspace(0, 11, 90); r = .030 - .0018 * g; P = np.array([[(x, y0 + e * (.0 + rr * math.sin(q)), alt(y0) + .030 - rr * math.cos(q)) for q, rr in zip(g, r)] for x in np.linspace(lato * .02, lato * .165, 12)]); v, f = griglia(P, False); O.append(maglia('rotolo', v, f, C))
        for i in range(9):
            y = .15 - i * .036; x0, x1 = sorted((lato * .030, lato * (.145 - .03 * R_.random()))); x = np.linspace(x0, x1, 150); O.append(tubo(np.stack([x, y + .0032 * np.sin(x * 330 + i) * np.sin(x * 97 + i * 3), alt(y) + .0045 + .010 * (np.abs(x) / .165)], 1), .0021 * (.4 + np.abs(np.sin(x * 190 + i * 2))), I, 5))
        for o in O: o.matrix_world = M
    pezzo(-1, Matrix.Translation((-.022, .012, 0)) @ Matrix.Rotation(.10, 4, 'Z')); pezzo(1, Matrix.Translation((.026, -.02, 0)) @ Matrix.Rotation(-.13, 4, 'Z'))
    tornio([(.001, 0), (.030, 0), (.033, .005), (.027, .011), (.020, .009), (.001, .009)], ROSSO(), sposta=(.115, -.165, .045), onda=.05)
def sigillo():
    M = Matrix.Rotation(-.12, 4, 'X') @ DRITTO(); O = [tornio([(.001, -.022), (.185, -.022), (.20, -.010), (.20, .010), (.187, .022), (.172, .022), (.165, .012), (.001, .012)], PIETRA(), lati=60, onda=.012)]
    for r in (.128, .060): O.append(ad_anello(r, .0065, PIETRA(), Matrix.Translation((0, 0, .014))))
    for i in range(7):
        a = i / 7 * 6.283 + .2; k = np.linspace(0, 1, 14); O.append(tubo(np.stack([(.06 + .068 * k) * np.cos(a + .55 * k), (.06 + .068 * k) * np.sin(a + .55 * k), .014 + 0 * k], 1), .0055, PIETRA(), 8)); b = a + .75; O.append(tubo([(.142 * math.cos(b), .142 * math.sin(b), .013), (.158 * math.cos(b + .06), .158 * math.sin(b + .06), .013)], .0045, PIETRA(), 8))
    R_ = materiale('brace_s', (.55, .035, .018), 0., .5, (.18, .01, .006), .6, 20, .1, luce=.9); O.append(tubo([(.040 * math.cos(q) * .95, .024 * math.sin(q) * abs(math.sin(q)) ** .6, .013) for q in CERCHIO(60)], .0042, R_, 8, True)); O.append(tubo([(0, -.018, .013), (0, 0, .013), (0, .018, .013)], [.001, .0065, .001], R_, 8))
    for q in ([(.19, .05), (.14, .07), (.11, .045), (.07, .06)], [(-.12, -.155), (-.095, -.11), (-.105, -.08), (-.065, -.045)]): O.append(tubo([(x, y, .0125) for x, y in q], [.0045, .004, .003, .001], NERO(), 6))
    for o in O: o.matrix_world = M @ o.matrix_world
def borsa():
    P = []
    for u in np.linspace(0, 1, 70):
        z = .33 * u; r = morbido(u, [0, .03, .15, .38, .60, .70, .76, .88, 1], [.05, .10, .150, .165, .115, .055, .052, .085, .098]); g = math.exp(-((u - .72) / .22) ** 2); P.append([(r * (1 + .11 * g * math.sin(a * 13) + .025 * math.sin(a * 3 + u * 6)) * math.cos(a), r * (1 + .11 * g * math.sin(a * 13) + .02 * math.sin(a * 4)) * .9 * math.sin(a), z + (.012 * math.sin(a * 6.5) if u > .9 else 0)) for a in CERCHIO(180)])
    v, f = griglia(np.array(P)); maglia('borsa', v, f, CUOIO()); tornio([(.001, .30), (.085, .305)], NERO())
    for z in (.232, .243): ad_anello(.060, .0065, CORDA(), Matrix.Translation((0, 0, z)), .9)
    tubo([(.0, -.058, .238), (.04, -.10, .20), (.06, -.15, .12), (.055, -.168, .06)], .006, CORDA(), 8); tubo([(.0, -.058, .238), (-.03, -.10, .19), (-.045, -.15, .13)], .006, CORDA(), 8)
    for i, (x, y, z, l, r, a, b) in enumerate(((.0, .0, .335, .10, .026, .1, .2), (.045, -.02, .32, .08, .021, .2, .7), (-.045, -.01, .325, .085, .022, -.1, -.6), (.01, -.045, .315, .07, .019, .6, .1), (.15, -.12, .018, .09, .023, 1.5, .5), (-.12, -.16, .015, .075, .019, 1.5, 1.2), (.09, -.19, .012, .055, .015, 1.5, -.3))): cristallo((x, y, z), l, r, (a, b), LUMITE())
def scrigno():
    L, W, H = .21, .13, .145
    for i in range(4): z = i * H / 4; scatola((-L, -W, z + .001), (L, W, z + H / 4 - .001), LEGNO_X(), .003)
    n = 8  # coperchio a doghe
    for i in range(n): a, b = i / n * math.pi + .006, (i + 1) / n * math.pi - .006; v = [(x, -r * W * math.cos(q), H + .006 + r * .085 * math.sin(q)) for x in (-L, L) for q, r in ((a, 1), (b, 1), (b, .82), (a, .82))]; maglia('doga', v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], LEGNO_X(), False, .003)
    for x in (-L, L): v = [(x * k, -W * .84 * math.cos(q), H + .005 + .072 * math.sin(q)) for k in (.985, .95) for q in np.linspace(0, math.pi, 20)]; maglia('testa', v, [tuple(range(20)), tuple(range(39, 19, -1))], LEGNO(), False)
    for x in (-.175, 0, .175):
        w = .017; giro = [(-W - .005, -.001), (-W - .005, H + .004)] + [(-(W + .005) * math.cos(q), H + .006 + .091 * math.sin(q)) for q in np.linspace(.05, math.pi - .05, 26)] + [(W + .005, H), (W + .005, 0)]; v, f = griglia(np.array([[(x + s * w, y, z) for y, z in giro] for s in (-1, 1)]), False); o = maglia('banda', v, f, FERRO(), False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .007; s.offset = 0
        pos = [(x, -W - .009, z) for z in (.02, .075, .125)] + [(x, -(W + .009) * math.cos(q), H + .006 + .095 * math.sin(q)) for q in (.35, .85, 1.35)]; semina(pos, [np.array(Matrix.Rotation(math.pi / 2 - (0 if i < 3 else (.35, .85, 1.35)[i - 3]), 3, 'X')) for i in range(6)], bottone(.0065, .005), FERRO())
    for x in (-1, 1):
        for y in (-1, 1): scatola((x * L - .016, y * W - .012, -.012), (x * L + .016, y * W + .012, .022), FERRO(), .003)
    scatola((-.032, -W - .020, H - .055), (.032, -W - .004, H + .022), OTTONE(), .004); tornio([(.001, -.001), (.009, -.001), (.009, .002), (.001, .002)], NERO(), 'y', 16, (0, -W - .021, H - .012)); scatola((-.003, -W - .0225, H - .036), (.003, -W - .019, H - .014), NERO(), 0)
    for i in range(34):  # balani e alghe: è stato in fondo al mare
        x, z = L * (1.7 * rng.random() - .3), H * rng.random() ** 1.6; r = .006 + .009 * rng.random(); 
        if abs(x) < .045 or x > L * .98: continue
        o = tornio([(r, 0), (r * .85, r * .7), (r * .5, r * 1.1), (r * .38, r * .9), (.001, r * .5)], OSSO(), lati=12, onda=.08); o.matrix_world = Matrix.Translation((x, -W - .001, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    ALGA = materiale('alga', (.022, .034, .016), 0., .5, (.01, .014, .008), .6, 9, .3)
    for i in range(7): x = -.19 + i * .022; l = .06 + .09 * rng.random(); tubo([(x, -W * .75, H + .066), (x + .004, -W - .008, H + .02), (x - .006, -W - .014, H - l * .5), (x + .007, -W - .012, H - l)], [.008, .007, .006, .001], ALGA, 8, piatto=.35)
# id: (giro sul piano, altezza della ripresa), in gradi
CORSA = {'lanterna': (-18, 14), 'mantello': (-20, 8), 'elmo_palombaro': (-24, 12), 'cappuccio': (-18, 8), 'maschera': (-22, 4), 'amuleto': (-14, 4), 'dente': (-20, 4), 'rosario': (-14, 4), 'stivali': (-14, 20), 'ferri_ghiaccio': (-16, 44), 'tamburo': (-18, 26), 'pergamena': (-10, 58), 'sigillo': (-20, 8), 'borsa': (-12, 20), 'scrigno': (-30, 22)}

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
        'falcetto': 24, 'randello': 38, 'fionda': 16, 'ascia_lancio': 30, 'guanti_ferrati': 8, 'scettro': 36, 'scimitarra': 30, 'mazzafrusto': 26, 'frusta': 0, 'tridente': 38, 'alabarda': 34, 'falce_guerra': 30, 'picca': 40, 'maglio': 34, 'arco_composito': 22, 'gancio': 30, 'falce': 30, 'ancora': 14}
SCUDO_GIRO = 14
CAPOVOLTI = set(opz('--capovolti', '').split(','))
ARMATURE = ['armatura_cuoio', 'cuoio_borchiato', 'giaco_maglia', 'corazza_scaglie', 'corazza_piastre', 'mezza_piastra', 'cotta_maglia', 'corazza_strisce', 'armatura_piastre']
POZIONI = ['bende', 'tonico', 'elisir', 'incenso', 'sale_nero', 'fiala_aria', 'fiala_esplosiva', 'veleno_ragno', 'corda_benedetta']
TUTTI = list(ARMI) + ['balestra_leggera', 'balestra_pesante', 'balestra_mano', 'scudo'] + ARMATURE + POZIONI + list(CORSA)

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
    elif id_ in CORSA: M = Matrix.Rotation(math.radians(CORSA[id_][0]), 4, 'Z'); alza = CORSA[id_][1]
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
