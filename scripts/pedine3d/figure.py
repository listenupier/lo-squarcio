"""Corpi, teste e armi per le pedine 3D (Blender, solo geometria). Usa i pezzi di scripts/arredi3d.
Unità: 1 = una casella; piedi a z=0, la figura guarda verso -y. Proporzioni da miniatura: testa, mani e armi grandi,
perché in partita la pedina è alta 40-90 px e conta la sagoma."""
import math, os, sys
import bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arredi3d'))
import pezzi
from pezzi import Modello, _m, box, cil, tornio, roccia, tubo, corda, catena, lanterna, libro, teschio, osso, cristallo, dente, gabbia_toracica, ruota, curva, PIETRA, LEGNO, FERRO, OSSO, STOFFA, LUCE

# tinte delle pedine: più chiare degli arredi, così la figura stacca dal pavimento
pezzi.C.update(acciaio=(.62, .61, .59), acciaio2=(.44, .435, .425), cuoio=(.40, .34, .29), cuoio2=(.27, .235, .21), lino=(.72, .69, .62),
               lana=(.47, .455, .44), notte=(.25, .24, .25), rosso=(.46, .10, .11), rosso2=(.34, .075, .085), verde=(.33, .37, .28),
               pelliccia=(.42, .38, .335), ruggine=(.45, .29, .21), pelle=(.68, .59, .53), pallido=(.74, .70, .64), ottone=(.58, .50, .34),
               zolfo=(.60, .58, .30), marcio=(.42, .45, .30), viola=(.36, .30, .38), brace=(1, .48, .18))
V = Vector


def loft(M, sez, n=10, col='lana', tipo=STOFFA, pieghe=0, jit=0, pos=(0, 0, 0), rz=0, quadro=0):
    """corpo a sezioni ellittiche: sez = [(z, rx, ry, cx, cy)...]; pieghe = ampiezza delle pieghe della stoffa; quadro = 0..1"""
    bm = bmesh.new(); giri = []; m = _m(pos, (0, 0, rz))
    for i, s in enumerate(sez):
        z, rx, ry = s[:3]; cx, cy = (tuple(s[3:]) + (0, 0))[:2]; g = []
        k = pieghe * (1 - i / max(1, len(sez) - 1))
        for j in range(n):
            a = 2 * math.pi * (j + .5) / n; c, d = math.cos(a), math.sin(a); f = 1 + (k if j % 2 else -k)
            if quadro: e = 1 - quadro * .5; c, d = math.copysign(abs(c) ** e, c), math.copysign(abs(d) ** e, d)
            g.append(bm.verts.new((cx + rx * f * c + M.r.uniform(-jit, jit), cy + ry * f * d + M.r.uniform(-jit, jit), z + (M.r.uniform(-jit, jit) if 0 < i < len(sez) - 1 else 0))))
        giri.append(g)
    for g, g2 in zip(giri, giri[1:]):
        for j in range(n): bm.faces.new((g[j], g[(j + 1) % n], g2[(j + 1) % n], g2[j]))
    bm.faces.new(list(reversed(giri[0]))); bm.faces.new(giri[-1]); M.agg(bm, m, col, tipo)


def palla(M, pos, dim, col='pelle', tipo=STOFFA, det=2, rot=(0, 0, 0), rug=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=det, radius=.5)
    for v in bm.verts:
        k = 1 + M.r.uniform(-rug, rug); v.co = V((v.co.x * dim[0] * k, v.co.y * dim[1] * k, v.co.z * dim[2] * k))
    M.agg(bm, _m(pos, rot), col, tipo)


def arto(M, P, R, col='lana', tipo=STOFFA, n=7): tubo(M, P, R, n, col, tipo)


def mantello(M, sez, ap=1.7, col='rosso2', pieghe=.05, strappi=.05, n=9, sp=.012, tipo=STOFFA, pos=(0, 0, 0), rz=0):
    """drappo sulle spalle, aperto davanti: sez = [(z, rx, ry, cy)...] dall'alto in basso; ap = mezza apertura in radianti attorno alla schiena"""
    bm = bmesh.new(); f = M.r.uniform(0, 6); strati = []
    for lato in (0, 1):
        G = []
        for i, (z, rx, ry, cy) in enumerate(sez):
            k = i / (len(sez) - 1); riga = []
            for j in range(n + 1):
                u = j / n; a = math.pi / 2 + (u - .5) * 2 * ap; w = 1 + pieghe * (.25 + k) * math.sin(u * n * 2.2 + f) - lato * sp / rx
                riga.append(bm.verts.new((rx * w * math.cos(a), cy + ry * w * math.sin(a), z + (strappi * ((j * 7 + int(f * 9)) % 5) / 4 if i == len(sez) - 1 else 0))))
            G.append(riga)
        strati.append(G)
        for i in range(len(sez) - 1):
            for j in range(n):
                q = (G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]); bm.faces.new(q if not lato else tuple(reversed(q)))
    A, B = strati
    for i in range(len(sez) - 1):
        bm.faces.new((A[i][0], B[i][0], B[i + 1][0], A[i + 1][0])); bm.faces.new((A[i][n], A[i + 1][n], B[i + 1][n], B[i][n]))
    for j in range(n): bm.faces.new((A[-1][j], B[-1][j], B[-1][j + 1], A[-1][j + 1])); bm.faces.new((A[0][j], A[0][j + 1], B[0][j + 1], B[0][j]))
    M.agg(bm, _m(pos, (0, 0, rz)), col, tipo)


def lungo(p, d):
    """matrice con origine in p e asse z verso d"""
    return Matrix.Translation(p) @ V(d).to_track_quat('Z', 'Y').to_matrix().to_4x4()


def lamina(M, m, prof, sp, col='acciaio', tipo=FERRO):
    """lama a losanga: prof = [(z, mezza larghezza)...] lungo l'asse z di m, spessore sp"""
    bm = bmesh.new(); G = []
    for z, w in prof: G.append([bm.verts.new(p) for p in ((-w, 0, z), (0, -sp, z), (w, 0, z), (0, sp, z))])
    for g, h in zip(G, G[1:]):
        for j in range(4): bm.faces.new((g[j], g[(j + 1) % 4], h[(j + 1) % 4], h[j]))
    bm.faces.new(list(reversed(G[0]))); bm.faces.new(G[-1]); M.agg(bm, m, col, tipo)


def spada(M, p, d, l=.42, w=.028, col='acciaio', due=False):
    m = lungo(p, d); i = .10 if due else .045
    lamina(M, m, [(i, w), (i + (l - i) * .82, w * .85), (l, .003)], .011, col)
    box(M, (w * 5.4, .026, .024), m @ V((0, 0, i)), m.to_euler(), 'acciaio2', FERRO, 0, 0)
    cil(M, .012, .012, i + .07, m @ V((0, 0, -.07)), m.to_euler(), 6, 'cuoio2', STOFFA); palla(M, m @ V((0, 0, -.08)), (.036, .036, .036), 'acciaio2', FERRO, 1)


def pugnale(M, p, d, l=.2): spada(M, p, d, l, .02)


def asta(M, p, d, su, giu, r=.013, col='legno', tipo=LEGNO):
    m = lungo(p, d); cil(M, r, r * .9, su + giu, m @ V((0, 0, -giu)), m.to_euler(), 6, col, tipo); return m


def ascia(M, p, d, su=.34, giu=.2, s=1, doppia=True, rz=0):
    m = asta(M, p, d, su, giu, .015 * (s ** .5)) @ Matrix.Rotation(rz, 4, 'Z')
    for sx in ((-1, 1) if doppia else (1,)):
        bm = bmesh.new(); F = [(.012, -.035), (.07, -.05), (.13, -.105), (.155, 0), (.13, .105), (.07, .045), (.012, .035)]; A, B = [[bm.verts.new((sx * x * s, y * (.018 if x < .1 else .004) * s, z * s + su * .86)) for x, z in F] for y in (-1, 1)]
        bm.faces.new(A if sx > 0 else A[::-1]); bm.faces.new(B[::-1] if sx > 0 else B)
        for i in range(len(F)):
            j = (i + 1) % len(F); q = (A[i], B[i], B[j], A[j]); bm.faces.new(q if sx > 0 else q[::-1])
        M.agg(bm, m, 'acciaio', FERRO)
    cil(M, .024 * s, .024 * s, .085 * s, m @ V((0, 0, su * .86 - .042 * s)), m.to_euler(), 6, 'acciaio2', FERRO); return m


def mazza(M, p, d, l=.32, s=1):
    m = asta(M, p, d, l, .06, .013); palla(M, m @ V((0, 0, l)), (.085 * s, .085 * s, .1 * s), 'acciaio2', FERRO, 1)
    for i in range(6): a = i * math.pi / 3; box(M, (.03 * s, .012, .09 * s), m @ V((.045 * s * math.cos(a), .045 * s * math.sin(a), l)), (m.to_3x3() @ Matrix.Rotation(a, 3, 'Z')).to_euler(), 'acciaio', FERRO, 0, 0)


def scudo(M, p, n, w=.17, h=.24, col='acciaio2', bordo='acciaio', segno=None):
    """scudo a goccia col davanti verso n; segno = colore della fascia dipinta"""
    m = Matrix.Translation(p) @ V(n).to_track_quat('Y', 'Z').to_matrix().to_4x4(); F = [(-.5, .42), (0, .5), (.5, .42), (.48, 0), (.3, -.32), (0, -.55), (-.3, -.32), (-.48, 0)]
    for k, dy, c in ((1.0, 0, bordo), (.86, .013, col)):
        bm = bmesh.new(); A = [bm.verts.new((x * w * k, dy + .02 - .10 * (x * x) * w * 2, z * h * k)) for x, z in F]; c0 = bm.verts.new((0, dy + .045, 0)); B = [bm.verts.new((v.co.x, v.co.y - .02, v.co.z)) for v in A]
        for i in range(8): j = (i + 1) % 8; bm.faces.new((A[i], A[j], c0)); bm.faces.new((A[j], A[i], B[i], B[j]))
        bm.faces.new(B[::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); M.agg(bm, m, c, FERRO)
    if segno: box(M, (w * .16, .012, h * .8), m @ V((0, .056, -.01)), m.to_euler(), segno, STOFFA, 0, 0); box(M, (w * .62, .012, h * .12), m @ V((0, .05, .03)), m.to_euler(), segno, STOFFA, 0, 0)


def arco(M, p, h=.6, rz=0, incl=.12, teso=.0):
    m = _m(p, (0, incl, rz)); P = [m @ V((0, -.02 + .16 * (1 - abs(t)) ** .7 * -1 + .06 * (abs(t) > .95), t * h / 2)) for t in (-1, -.85, -.5, 0, .5, .85, 1)]
    tubo(M, P, [.007, .012, .016, .018, .016, .012, .007], 6, 'legno', LEGNO); tubo(M, [P[0], m @ V((0, .02 + teso, 0)), P[-1]], .0045, 4, 'lino', STOFFA)


def bastone(M, p, d, su=.45, giu=.38, punta=None):
    m = lungo(p, d); P = [m @ V((.012 * math.sin(t * 9), .01 * math.cos(t * 7), -giu + (su + giu) * t)) for t in (0, .25, .5, .75, 1)]
    tubo(M, P, [.012, .015, .016, .018, .024], 6, 'legno', LEGNO, .1); c = P[-1]
    if punta == 'uncino': tubo(M, [c, c + V((.05, 0, .06)), c + V((.03, 0, .13)), c + V((-.05, 0, .13)), c + V((-.07, 0, .07))], [.024, .022, .018, .014, .006], 6, 'legno', LEGNO, .1)
    if punta == 'brace':
        for a in (0, 2.1, 4.2): tubo(M, [c, c + V((.05 * math.cos(a), .05 * math.sin(a), .05)), c + V((.03 * math.cos(a), .03 * math.sin(a), .13))], [.016, .012, .004], 5, 'legno', LEGNO)
        cristallo(M, c + V((0, 0, .02)), .1, .028, col='brace')
    return c


def stivale(M, p, rz=0, s=1, col='cuoio2', tipo=STOFFA):
    m = _m((p[0], p[1], 0), (0, 0, rz)); bm = bmesh.new()
    S = [(.0, .034, .062, -.02), (.03, .036, .058, -.016), (.055, .032, .04, .0), (.10, .034, .036, .008)]; G = []
    for z, rx, ry, cy in S: G.append([bm.verts.new((rx * s * math.cos(a), cy * s + ry * s * math.sin(a) * (1.25 if math.sin(a) < 0 and z < .04 else 1), z * s)) for a in [math.pi * 2 * k / 8 for k in range(8)]])
    for g, h in zip(G, G[1:]):
        for j in range(8): bm.faces.new((g[j], g[(j + 1) % 8], h[(j + 1) % 8], h[j]))
    bm.faces.new(G[-1]); M.agg(bm, m, col, tipo)


def uomo(M, piedi=((-.10, .03), (.11, -.04)), anca=(0, 0, .345), spalle=(0, 0, .60), largo=.125, mani=((-.2, -.1, .42), (.2, -.1, .42)), gomiti=(None, None), torso='lana', gambe='cuoio2', braccia=None,
         guanti='cuoio', tipo_torso=STOFFA, grosso=1.0, pancia=0, stivali='cuoio2', tipo_st=STOFFA, tipo_br=STOFFA, senza_gambe=False, cintura='cuoio2', punta=0):
    """manichino in posa; ritorna i punti utili. grosso = spessore; pancia = sporgenza davanti"""
    a, s = V(anca), V(spalle); g = grosso; d = s - a
    if not senza_gambe:
        for sx, p in zip((-1, 1), piedi):
            h = a + V((sx * .055 * g, 0, -.01)); f = V((p[0], p[1], .09)); k = h.lerp(f, .5) + V((sx * .012, -.035, .015))
            arto(M, [h + V((0, 0, .03)), k, f + V((0, .008, 0))], [.062 * g, .047 * g, .036 * g], gambe); stivale(M, p, sx * .28 if p[0] * sx > 0 else 0, g ** .5, stivali, tipo_st)
    q = lambda t: a + d * t
    loft(M, [(a.z - .045, .078 * g, .062 * g, a.x, a.y), (a.z + .02, .082 * g, .066 * g + pancia * .5, a.x, a.y - pancia * .4), (q(.38).z, .078 * g, .062 * g + pancia, q(.38).x, q(.38).y - pancia * .8), (q(.72).z, largo * .93, .078 * g + pancia * .2, q(.72).x, q(.72).y), (q(.96).z, largo * .92, .066 * g, s.x, s.y), (s.z + .035, .05 * g, .045 * g, s.x, s.y - .005), (s.z + .075, .034 * g, .034 * g, s.x, s.y - .012)], 12, torso, tipo_torso)
    if cintura: loft(M, [(a.z + .0, .088 * g, .071 * g + pancia * .45, a.x, a.y - pancia * .35), (a.z + .035, .087 * g, .070 * g + pancia * .55, a.x, a.y - pancia * .4)], 12, cintura, STOFFA)
    for sx, m, e in zip((-1, 1), mani, gomiti):
        o = s + V((sx * largo, 0, -.005)); m = V(m)
        if e is None: e = o.lerp(m, .5) + V((sx * .035, .035, -.035))
        e = V(e); c = braccia or torso
        palla(M, o + V((-sx * .008, 0, -.004)), (.088 * g, .085 * g, .088 * g), c, tipo_br, 2); arto(M, [o, e, e.lerp(m, .9)], [.042 * g, .036 * g, .028 * g], c, tipo_br)
        if guanti: palla(M, m, (.058 * g ** .5, .058 * g ** .5, .062 * g ** .5), guanti, STOFFA, 1)
    return dict(collo=(s.x, s.y - .012, s.z + .06), anca=a, spalle=s)


def spallacci(M, u, largo=.125, s=1, col='acciaio', punte=False):
    for sx in (-1, 1):
        c = u['spalle'] + V((sx * (largo + .012), 0, .012))
        for k in range(3): tornio(M, [(.066 * s - k * .004, -.005), (.055 * s - k * .004, .028 * s), (.03 * s, .044 * s), (.0, .05 * s)], c + V((sx * .016 * k, 0, .012 - .026 * k)), (0, sx * (.45 + .22 * k), 0), 9, col, FERRO)
        if punte: cil(M, .014, .001, .07, c + V((sx * .02, 0, .045)), (0, sx * .5, 0), 5, 'acciaio2', FERRO)


def veste(M, u, orlo=.03, largo=.15, col='lana', pieghe=.09, prof=.13):
    """gonna di tunica o abito lungo, dall'anca all'orlo"""
    a = u['anca']; loft(M, [(orlo, largo, prof, a.x, a.y), (orlo + (a.z - orlo) * .45, largo * .82, prof * .82, a.x, a.y), (a.z + .01, .088, .072, a.x, a.y)], 18, col, STOFFA, pieghe)


def pannello(M, p, w, h, col='rosso', rx=.06, sp=.014):
    """striscia di stoffa che pende davanti o dietro (tabarro, grembiule)"""
    bm = bmesh.new(); G = []
    for i, k in enumerate((0, .5, 1)): G.append([bm.verts.new((x * w * (1 + .15 * k), y - rx * math.sin(k * 2.2) * .6, -h * k + (0 if i < 2 else -.02 * (1 - abs(x) * 2)))) for x, y in ((-.5, .006), (0, -.004), (.5, .006), (.5, .006 + sp), (0, sp), (-.5, .006 + sp))])
    for g, q in zip(G, G[1:]):
        for j in range(6): bm.faces.new((g[(j + 1) % 6], g[j], q[j], q[(j + 1) % 6]))
    bm.faces.new(G[0]); bm.faces.new(G[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); M.agg(bm, _m(p), col, STOFFA)


# ---------- teste: collo in (0,0,0), alte circa .2 ----------
def viso(M, pelle='pelle', w=1, h=1, mento=1, naso=1, occhi='nero', pos=(0, 0, 0), luce=None):
    """cranio modellato con orbite, naso, arcate; ritorna la matrice del viso"""
    x, y, z = pos; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.5)
    for v in bm.verts:
        c = v.co; k = max(0, -c.z - .05) * 2
        c.x *= .148 * w * (1 - .42 * k / mento); c.y *= .165 * w; c.y -= .018 * k * mento; c.z *= .195 * h
        if c.y < -.045 and abs(c.z - .006) < .024: c.y += .016
        if c.y < -.05 and c.z < -.05: c.y -= .006 * mento
    M.agg(bm, _m((x, y - .008, z + .098 * h)), pelle, STOFFA); cil(M, .034 * w, .032 * w, .06, (x, y, z - .03), n=8, col=pelle, tipo=STOFFA)
    f = y - .008 - .074 * w; zo = z + .106 * h
    for sx in (-1, 1):
        palla(M, (x + sx * .031 * w, f + .004, zo), (.029 * w, .02, .021), 'nero', STOFFA, 1)
        if luce: palla(M, (x + sx * .032 * w, f - .004, zo), (.017 * w, .014, .015), luce, LUCE, 1)
    scura = tuple(q * .8 for q in (pezzi.C[pelle] if isinstance(pelle, str) else pelle)); box(M, (.088 * w, .016, .011), (x, f + .003, zo + .018), (.3, 0, 0), scura, STOFFA, 0, 0); loft(M, [(0, .014 * naso, .016 * naso), (.03 * naso, .008 * naso, .01 * naso), (.045 * naso, .005, .005, 0, .006)], 6, pelle, STOFFA, pos=(x, f - .002, zo - .034 * naso)); box(M, (.034 * w * mento, .008, .005), (x, f + .012 - .012 * mento, z + .048 * h), col='cuoio2', tipo=STOFFA, bev=0, jit=0)


def capelli(M, col, dietro=0, volume=1, w=1, h=1, frangia=0, jit=.006):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.5)
    for v in bm.verts:
        c = v.co; davanti = c.y < -.12 and c.z < .2 - frangia
        c.x *= .168 * w * volume; c.y *= .178 * w * volume; c.z *= .205 * h * volume
        if davanti: c.x *= .8; c.y *= .55; c.z = max(c.z, .01)
        elif c.z < 0: c.z *= .75 + dietro; c.y += .01
        c += V([M.r.uniform(-jit, jit) for _ in range(3)])
    M.agg(bm, _m((0, .006, .112 * h)), col, STOFFA)


def orecchie(M, l, col, w=1, z=.1, su=.5):
    for sx in (-1, 1): tubo(M, [(sx * .062 * w, -.004, z), (sx * (.075 * w + l * .45), .008, z + l * su * .5), (sx * (.07 * w + l), .02, z + l * su)], [.02, .014, .002], 5, col, STOFFA)


def testa_umano(M, f):
    viso(M, 'pelle', .97 if f else 1, 1, .85 if f else 1.05, .8 if f else 1)
    capelli(M, 'cuoio2', 1.0 if f else .15, 1.03)
    if f: tubo(M, [(.03, .07, .12), (.06, .085, .02), (.075, .05, -.08)], [.035, .03, .008], 6, 'cuoio2', STOFFA)
    else: palla(M, (0, -.062, .04), (.075, .05, .055), 'cuoio2', STOFFA, 2, rug=.05)


def testa_nano(M, f):
    viso(M, 'pelle', 1.12, .95, 1.1, 1.35); capelli(M, 'ruggine', .35, 1.06, 1.12)
    if f:
        for sx in (-1, 1): tubo(M, [(sx * .08, 0, .08), (sx * .105, -.03, .0), (sx * .09, -.06, -.1)], [.03, .034, .012], 6, 'ruggine', STOFFA, .1); cil(M, .02, .02, .016, (sx * .092, -.057, -.09), n=6, col='ottone', tipo=FERRO)
    else:
        loft(M, [(-.15, .012, .012, 0, -.085), (-.09, .05, .035, 0, -.085), (0, .085, .05, 0, -.07), (.055, .088, .045, 0, -.045), (.075, .06, .03, 0, -.05)], 10, 'ruggine', STOFFA, .06, .004)
        for sx in (-1, 1): tubo(M, [(sx * .01, -.098, .062), (sx * .05, -.105, .045), (sx * .07, -.09, .015)], [.014, .013, .004], 5, 'ruggine', STOFFA)
        cil(M, .022, .022, .018, (0, -.085, -.125), n=6, col='ottone', tipo=FERRO)


def testa_elfo(M, f):
    viso(M, 'pallido', .9, 1.05, .8, .85); capelli(M, 'lino', 1.1, 1.0, .93, 1.04); orecchie(M, .085, 'pallido', .9, .1, .75)
    for sx in (-1, 1): tubo(M, [(sx * .06, .02, .1), (sx * .072, .0, .0), (sx * .068, -.03, -.09 if f else -.05)], [.022, .02, .005], 5, 'lino', STOFFA)


def testa_halfling(M, f):
    viso(M, 'pelle', 1.08, .94, .9, .95); capelli(M, 'cuoio', .55 if f else .1, 1.08, 1.05, 1, jit=.014); orecchie(M, .03, 'pelle', 1.05, .1, .6)
    for i in range(9): a = i * .7; palla(M, (.07 * math.cos(a), .02 + .065 * math.sin(a), .165 + .012 * (i % 3)), (.05, .05, .045), 'cuoio', STOFFA, 1)


def testa_tiefling(M, f):
    viso(M, (.47, .24, .22), .95, 1.03, .85, .9, luce='brace'); capelli(M, 'notte', 1.0 if f else .3, 1.0)
    for sx in (-1, 1): tubo(M, [(sx * .04, -.045, .175), (sx * .075, -.05, .225), (sx * .115, .0, .245), (sx * .12, .06, .22), (sx * .1, .09, .17)], [.026, .024, .019, .013, .003], 7, 'osso2', OSSO, .06)
    orecchie(M, .05, (.47, .24, .22), .95, .1, .5)


def testa_orco(M, f):
    p = (.45, .47, .39); viso(M, p, 1.14, 1.0, 1.35, 1.1); orecchie(M, .05, p, 1.1, .1, .4)
    for sx in (-1, 1): tubo(M, [(sx * .032, -.088, .04), (sx * .038, -.105, .06), (sx * .036, -.1, .09)], [.012, .010, .002], 5, 'osso', OSSO)
    if f: capelli(M, 'notte', .9, 1.0, 1.1)
    else: palla(M, (0, .03, .185), (.1, .12, .05), 'notte', STOFFA, 2)
    tubo(M, [(0, .05, .2), (0, .1, .235), (0, .14, .17), (0, .13, .06)], [.024, .03, .026, .005], 6, 'notte', STOFFA)


def testa_gnomo(M, f):
    viso(M, 'pelle', 1.1, .92, .85, 1.75)
    if f: capelli(M, 'lino', .4, 1.05, 1.08); palla(M, (0, .03, .235), (.09, .09, .085), 'lino', STOFFA, 2, rug=.05)
    else:
        capelli(M, 'lino', .2, 1.02, 1.08)
        for sx in (-1, 1): palla(M, (sx * .085, .01, .1), (.06, .08, .09), 'lino', STOFFA, 2, rug=.12)
        loft(M, [(-.03, .01, .01, 0, -.085), (.02, .05, .03, 0, -.07), (.055, .06, .03, 0, -.055)], 8, 'lino', STOFFA, .08)
    for sx in (-1, 1): cil(M, .03, .026, .022, (sx * .034, -.052, .168), (1.2, 0, 0), 9, 'ottone', FERRO); palla(M, (sx * .034, -.072, .176), (.036, .02, .036), 'notte', FERRO, 1)
    orecchie(M, .04, 'pelle', 1.05, .1, .3)


def testa_dragonide(M, f):
    p = (.44, .42, .38); viso(M, p, 1.02, .98, 1, .3, luce='brace')
    loft(M, [(0, .05, .035), (.045, .047, .034, 0, -.004), (.085, .034, .026, 0, -.004), (.1, .02, .014, 0, -.002)], 9, p, STOFFA, pos=(0, 0, 0)) if False else tubo(M, [(0, -.05, .072), (0, -.095, .066), (0, -.14, .056), (0, -.155, .052)], [.052, .046, .034, .014], 8, p, STOFFA)
    for sx in (-1, 1):
        palla(M, (sx * .016, -.155, .07), (.014, .012, .01), 'nero', STOFFA, 1)
        for k, (l, z) in enumerate(((.11, .17), (.08, .13), (.055, .085))): tubo(M, [(sx * .052, .02, z), (sx * (.07 + l * .3), .02 + l * .6, z + l * .25), (sx * (.075 + l * .35), .02 + l * 1.15, z + l * .3)], [.019 - k * .003, .013, .002], 5, 'osso2', OSSO)
    for k in range(4): dente(M, (0, -.03 + k * .035, .185 - k * .006), .05 - .008 * k, .014, (-.6, 0), 'osso2', 0)
    if f: palla(M, (0, .05, .05), (.1, .08, .14), p, STOFFA, 2)


def testa_mezzelfo(M, f):
    viso(M, 'pelle', .94, 1.02, .9, .9); capelli(M, 'cuoio2', .9 if f else .4, 1.0, .96, 1.02); orecchie(M, .05, 'pelle', .93, .1, .7)
    tubo(M, [(0, .08, .14), (0, .115, .1), (.01, .1, .0)], [.026, .028, .006], 6, 'cuoio2', STOFFA)
    if not f: palla(M, (0, -.07, .035), (.045, .03, .035), 'cuoio2', STOFFA, 1)


TESTE = dict(umano=testa_umano, nano=testa_nano, elfo=testa_elfo, halfling=testa_halfling, tiefling=testa_tiefling, orco=testa_orco, gnomo=testa_gnomo, dragonide=testa_dragonide, mezzelfo=testa_mezzelfo)


def cappuccio(M, u, col='notte', viso_=None, luce=None, s=1):
    """testa coperta: buio dentro, forse due occhi"""
    x, y, z = u['collo']
    tornio(M, [(.09 * s, -.03), (.088 * s, .05), (.082 * s, .12), (.06 * s, .18), (.012, .215 * s)], (x, y + .006, z), (.12, 0, 0), 12, col, STOFFA, .003, -math.pi * .30, math.pi * 1.30); palla(M, (x, y + .002, z + .09), (.13 * s, .12 * s, .17 * s), viso_ or 'nero', STOFFA, 2)
    if luce:
        for sx in (-1, 1): palla(M, (x + sx * .026 * s, y - .056 * s, z + .1), (.018, .014, .014), luce, LUCE, 1)
