"""Pezzi di base per gli arredi 3D del tabellone (Blender, solo geometria).
Unità: 1 = una casella. Z verso l'alto. Ogni faccia porta colore, tipo di materiale e coordinate locali
(asse lungo = z), usate dal materiale a inchiostro in cuoci.py."""
import bmesh, math, random
from mathutils import Vector, Matrix, Euler, noise

PIETRA, LEGNO, FERRO, OSSO, STOFFA, LUCE = 0, 1, 2, 3, 4, 5
SMUSSI = False   # gli spigoli consumati li disegna il materiale a inchiostro: geometria leggera
RICCO = None     # con `cuoci.py --ricco` è il modulo ricco.py: spigoli veri, assi, conci, superfici mosse
# tinte neutre (sRGB): ossidiana, ardesia, osso, sangue rappreso. Niente marrone, niente blu.
C = dict(pietra=(.47, .46, .45), pietra2=(.38, .375, .37), pietra3=(.28, .275, .275), chiara=(.60, .585, .56),
         legno=(.43, .415, .395), legno2=(.335, .325, .31), ferro=(.27, .265, .26), ferro2=(.38, .375, .37),
         osso=(.74, .71, .65), osso2=(.60, .57, .52), stoffa=(.55, .53, .51), stoffa2=(.37, .355, .355),
         sangue=(.42, .07, .09), sangue2=(.27, .05, .07), carta=(.66, .63, .57), muschio=(.31, .35, .29),
         corda=(.52, .49, .44), cera=(.78, .75, .69), carne=(.36, .285, .285), nero=(.07, .07, .075))


class Modello:
    def __init__(s, nome, uso, peso=1, base=1, seme=1, emette=(1, .55, .25), scala_uv=1.0):
        s.nome, s.uso, s.peso, s.base, s.scala_uv, s.emette = nome, uso, peso, base, scala_uv, emette
        s.v, s.f, s.col, s.tipo, s.loc = [], [], [], [], []
        s.r = random.Random(seme * 7919 + len(nome) * 31 + sum(map(ord, nome))); s.q = random.Random(seme * 104729 + len(nome))   # q: solo per i dettagli di ricco.py

    def agg(s, bm, mat, col, tipo, loc=None):
        """aggiunge un bmesh (in coordinate locali) trasformato da mat"""
        k = 1 + s.r.uniform(-.10, .10)
        c = tuple(min(1, x * k) for x in (C[col] if isinstance(col, str) else col))
        off = Vector((s.r.uniform(0, 50), s.r.uniform(0, 50), s.r.uniform(0, 50)))
        n0 = len(s.v)
        if RICCO:
            q = RICCO.arricchisci(bm, tipo, loc, s, col)
            loc = None
        bm.verts.index_update()
        for v in bm.verts:
            s.v.append(mat @ v.co)
            s.loc.append((v[q] if RICCO else loc(v.co) if loc else v.co) + off)
        for f in bm.faces:
            s.f.append([n0 + v.index for v in f.verts]); s.col.append(c); s.tipo.append(tipo)
        bm.free()

    def innesta(s, altro, pos=(0, 0, 0), rz=0, sc=1, rot=None):
        m = Matrix.Translation(pos) @ (Euler(rot).to_matrix().to_4x4() if rot else Matrix.Rotation(rz, 4, 'Z')) @ Matrix.Scale(sc, 4)
        n0 = len(s.v)
        s.v += [m @ v for v in altro.v]; s.loc += altro.loc
        s.f += [[n0 + i for i in f] for f in altro.f]; s.col += altro.col; s.tipo += altro.tipo


def _m(pos, rot=(0, 0, 0)):
    return Matrix.Translation(pos) @ Euler(rot).to_matrix().to_4x4()


def box(M, dim, pos, rot=(0, 0, 0), col='pietra', tipo=PIETRA, bev=.03, jit=.012, asse=None):
    """parallelepipedo smussato e irregolare; pos = centro"""
    if RICCO and RICCO.spezza(M, dim, pos, rot, col, tipo, bev, jit, asse): return
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * dim[0], v.co.y * dim[1], v.co.z * dim[2])) + Vector([M.r.uniform(-jit, jit) for _ in range(3)])
    if bev and SMUSSI: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bev, min(dim) * .3), segments=1, affect='EDGES')
    a = asse if asse is not None else max(range(3), key=lambda i: dim[i])
    M.agg(bm, _m(pos, rot), col, tipo, lambda c: Vector((c[(a + 1) % 3], c[(a + 2) % 3], c[a])))


def cil(M, r1, r2, h, pos, rot=(0, 0, 0), n=10, col='pietra', tipo=PIETRA, jit=0, bev=0):
    """tronco di cono con base in pos"""
    if RICCO and n > 6 and max(r1, r2) > .04: n = max(n, 14)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=max(r2, .001), depth=h)
    if r2 <= .001: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.003)
    for v in bm.verts:
        v.co.z += h / 2
        if jit: v.co += Vector([M.r.uniform(-jit, jit) for _ in range(3)])
    if bev and SMUSSI: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < h * .3], offset=bev, segments=1, affect='EDGES')
    M.agg(bm, _m(pos, rot), col, tipo)


def tornio(M, prof, pos=(0, 0, 0), rot=(0, 0, 0), n=12, col='pietra', tipo=PIETRA, jit=0, da=0, a=2 * math.pi):
    """profilo [(raggio, z)...] fatto girare"""
    if RICCO and n > 6: n = max(n, 12) if max(r for r, _ in prof) < .15 else max(n, 18)
    bm = bmesh.new(); giri = []
    chiuso = abs(a - da - 2 * math.pi) < 1e-6
    k = n if chiuso else n + 1
    for r, z in prof:
        giri.append([bm.verts.new((r * math.cos(da + (a - da) * i / n) + M.r.uniform(-jit, jit), r * math.sin(da + (a - da) * i / n) + M.r.uniform(-jit, jit), z)) for i in range(k)])
    for g, g2 in zip(giri, giri[1:]):
        for i in range(k if chiuso else k - 1):
            j = (i + 1) % k; bm.faces.new((g[i], g[j], g2[j], g2[i]))
    if chiuso:
        if prof[0][0] > .004: bm.faces.new(list(reversed(giri[0])))
        if prof[-1][0] > .004: bm.faces.new(giri[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002)
    M.agg(bm, _m(pos, rot), col, tipo)


def roccia(M, dim, pos, det=2, rug=.35, rot=None, col='pietra', tipo=PIETRA, piatta=True):
    """masso sfaccettato: icosfera deformata con rumore, facce a scaglia"""
    if RICCO: det = max(1, min(4, det + 1)) if max(dim) > .12 else det
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=det, radius=.5)
    off = Vector((M.r.uniform(0, 99), M.r.uniform(0, 99), M.r.uniform(0, 99)))
    piani = [(Vector((M.r.uniform(-1, 1), M.r.uniform(-1, 1), M.r.uniform(-.3, 1))).normalized(), M.r.uniform(.30, .43)) for _ in range(6)]
    for v in bm.verts:
        d = v.co.normalized()
        v.co *= 1 + rug * noise.noise(d * 1.6 + off) + rug * .4 * noise.noise(d * 4 + off)
        for n, q in piani:       # tagli netti, come pietra spaccata
            e = v.co.dot(n) - q
            if e > 0: v.co -= n * e
        v.co = Vector((v.co.x * dim[0], v.co.y * dim[1], v.co.z * dim[2]))
    M.agg(bm, _m(pos, rot or (0, 0, M.r.uniform(0, 6.28))), col, tipo)


def tubo(M, punti, raggi, n=6, col='legno', tipo=LEGNO, nodi=0, chiudi=True):
    """tubo lungo una spezzata: rami, corde, tentacoli, ossa"""
    P = [Vector(p) for p in punti]
    if not isinstance(raggi, (list, tuple)): raggi = [raggi] * len(P)
    if RICCO and max(raggi) > .012: P, raggi = RICCO.ammorbidisci(P, raggi); n = max(n, 6 if max(raggi) < .03 else 9); nodi *= .6
    bm = bmesh.new(); giri = []; lung = 0; Ls = {}
    su = Vector((0, 0, 1))
    t0 = (P[1] - P[0]).normalized()
    u = t0.cross(su if abs(t0.z) < .9 else Vector((1, 0, 0))).normalized()
    for i, p in enumerate(P):
        t = ((P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)])).normalized()
        u = (u - t * u.dot(t)).normalized(); w = t.cross(u)
        if i: lung += (P[i] - P[i - 1]).length
        g = []
        for k in range(n):
            a = 2 * math.pi * k / n; r = raggi[i] * (1 + (M.r.uniform(-nodi, nodi) if nodi else 0))
            v = bm.verts.new(p + (u * math.cos(a) + w * math.sin(a)) * r); g.append(v); Ls[v] = Vector((math.cos(a) * raggi[i], math.sin(a) * raggi[i], lung))
        giri.append(g)
    for g, g2 in zip(giri, giri[1:]):
        for k in range(n): bm.faces.new((g[k], g[(k + 1) % n], g2[(k + 1) % n], g2[k]))
    if chiudi: bm.faces.new(list(reversed(giri[0]))); bm.faces.new(giri[-1])
    bm.verts.index_update()
    tab = {tuple(v.co): l for v, l in Ls.items()}
    M.agg(bm, Matrix.Identity(4), col, tipo, lambda c: tab.get(tuple(c), c))


def curva(p0, p1, cala=.2, n=6):
    a, b = Vector(p0), Vector(p1)
    return [a.lerp(b, i / n) - Vector((0, 0, cala * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]


def corda(M, p0, p1, cala=.2, r=.018, n=6): tubo(M, curva(p0, p1, cala, n), r, 4, 'corda', STOFFA)


def catena(M, p0, p1, cala=.15, passo=.085, sp=.02):
    P = curva(p0, p1, cala, 14); L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    n = max(2, int(L[-1] / passo))
    for i in range(n):
        q = (i + .5) / n * L[-1]; k = next((j for j in range(1, len(L)) if L[j] >= q), len(L) - 1)
        d = (P[k] - P[k - 1]).normalized(); c = P[k - 1] + d * (q - L[k - 1])
        e = d.to_track_quat('Z', 'Y').to_euler(); m = e.to_matrix() @ Euler((0, 0, math.pi / 2 * (i % 2))).to_matrix()
        box(M, (sp * 2.4, sp, passo * 1.25), c, m.to_euler(), 'ferro2', FERRO, .006, 0)


# ---------- murature ----------
def conci(M, w, h, d, pos=(0, 0, 0), rz=0, corso=.2, col='pietra', rovina=.35, buchi=()):
    """muro di pietre squadrate a corsi sfalsati, cresta rovinata; pos = centro della base. buchi = [(x0,x1,z0,z1)]"""
    R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z'); z = 0; riga = 0
    prof = M.r.uniform(0, 99)
    while z < h - .04:
        hc = corso * M.r.uniform(.88, 1.12); x = -w / 2 - (corso * .8 if riga % 2 else 0)
        while x < w / 2 - .02:
            lc = corso * M.r.uniform(1.5, 2.3); a, b = max(x, -w / 2), min(x + lc, w / 2)
            if w / 2 - b < .08: b = w / 2
            cx = (a + b) / 2; lim = h * (1 - rovina * (.5 + noise.noise(Vector((cx * 1.3, prof, 0)))) - (rovina * .25 * M.r.random()))
            if b - a > .05 and z + hc * .5 < lim and not any(x0 < cx < x1 and z0 < z + hc / 2 < z1 for x0, x1, z0, z1 in buchi):
                dd = d * M.r.uniform(.92, 1.06)
                c = R @ Vector((cx, 0, z + hc / 2))
                box(M, (b - a - .012, dd, hc - .012), c, (M.r.uniform(-.012, .012), M.r.uniform(-.012, .012), rz + M.r.uniform(-.015, .015)), col, PIETRA, .022, .008, 0)
            x = b if b >= w / 2 else x + lc
        z += hc; riga += 1


def arco(M, luce, h, d, pos=(0, 0, 0), rz=0, n=9, sp=.2, col='pietra', acuto=.25, rotto=0, pilastri=True):
    """arco gotico a conci: due pilastri e i cunei; rotto = quota di cunei mancanti in cima"""
    R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z'); r = luce / 2
    if pilastri:
        for sx in (-1, 1): conci(M, sp * 1.25, h, d * 1.12, R @ Vector((sx * (r + sp / 2), 0, 0)), rz, .2, col, 0)
        for sx in (-1, 1): box(M, (sp * 1.6, d * 1.3, .08), R @ Vector((sx * (r + sp / 2), 0, h + .03)), (0, 0, rz), col, PIETRA, .02, .005, 0)
    off = r * acuto; rr = r + off + sp / 2; amax = math.acos(off / rr)
    for lato in (-1, 1):
        for i in range(n):
            if lato == 1 and i >= n * (1 - rotto): continue
            a = amax * (i + .5) / n
            x, z = lato * (-off + rr * math.cos(a)), h + .07 + rr * math.sin(a)
            box(M, (sp, d, rr * amax / n - .012), R @ Vector((x, 0, z)), (Matrix.Rotation(rz, 3, 'Z') @ Euler((0, -lato * a, 0)).to_matrix()).to_euler(), col, PIETRA, .02, .008)


def pilastro(M, r, h, pos=(0, 0, 0), col='pietra', rotto=False, n=8):
    x, y, z = pos
    box(M, (r * 3, r * 3, .14), (x, y, z + .07), col=col, bev=.03)
    cil(M, r * 1.35, r * 1.1, .1, (x, y, z + .14), n=n, col=col)
    k = max(2, int(h / .42)); hh = (h - .24) / k
    for i in range(k):
        cil(M, r, r * .985, hh - .012, (x + M.r.uniform(-.008, .008), y + M.r.uniform(-.008, .008), z + .24 + i * hh), (0, 0, M.r.uniform(0, 1)), n, col, PIETRA, .012 if rotto and i == k - 1 else .005, .012)
    if rotto: roccia(M, (r * 1.7, r * 1.7, r * 1.5), (x, y, z + h), 2, .5, col=col)
    else:
        cil(M, r * 1.05, r * 1.55, .13, (x, y, z + h), n=n, col=col); box(M, (r * 3.2, r * 3.2, .1), (x, y, z + h + .17), col=col)


def macerie(M, r, n, pos=(0, 0, 0), dim=(.08, .22), col='pietra', det=1):
    for _ in range(n):
        a, q = M.r.uniform(0, 6.28), r * math.sqrt(M.r.random()); s = M.r.uniform(*dim)
        p = (pos[0] + q * math.cos(a), pos[1] + q * math.sin(a), pos[2] + s * .28)
        if M.r.random() < .45: box(M, (s * 1.3, s, s * .7), p, (M.r.uniform(-.3, .3), M.r.uniform(-.3, .3), M.r.uniform(0, 3)), col, PIETRA, .015, .01)
        else: roccia(M, (s * 1.3, s * 1.1, s), p, det, .4, col=col)


# ---------- legno, ferro, merci ----------
def asse(M, l, w=.14, sp=.035, pos=(0, 0, 0), rot=(0, 0, 0), col='legno'):
    box(M, (l, w, sp), pos, rot, col, LEGNO, .008, .006, 0)


def trave(M, p0, p1, s=.1, col='legno'):
    a, b = Vector(p0), Vector(p1); d = b - a
    box(M, (s, s, d.length), (a + b) / 2, d.to_track_quat('Z', 'Y').to_euler(), col, LEGNO, .014, .008, 2)


def cassa(M, dim, pos, rz=0, col='legno', aperta=False):
    """pos = centro della base"""
    w, d, h = dim; R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z'); t = .03
    box(M, (w - t, d - t, h - (.12 if aperta else .02)), R @ Vector((0, 0, h / 2 - (.05 if aperta else 0))), (0, 0, rz), 'nero' if aperta else 'legno2', LEGNO, 0, 0, 0)
    n = max(2, round(h / .13))
    for i in range(n):
        z = (i + .5) * h / n
        for sy in (-1, 1): box(M, (w, t, h / n - .012), R @ Vector((0, sy * d / 2, z)), (0, 0, rz), col, LEGNO, .006, .004, 0)
        for sx in (-1, 1): box(M, (d, t, h / n - .012), R @ Vector((sx * w / 2, 0, z)), (0, 0, rz + math.pi / 2), col, LEGNO, .006, .004, 0)
    for sx in (-1, 1):
        for sy in (-1, 1): box(M, (.055, .055, h + .015), R @ Vector((sx * w / 2, sy * d / 2, h / 2)), (0, 0, rz), 'ferro2', FERRO, .008, 0, 2)
    if not aperta:
        for i in range(3): box(M, (w + .02, d / 3 - .01, t), R @ Vector((0, (i - 1) * d / 3, h + .008)), (0, 0, rz), col, LEGNO, .006, .003, 0)


def barile(M, r, h, pos, rot=(0, 0, 0), n=12, col='legno'):
    pr = [(r * .80, 0), (r * .95, h * .22), (r, h * .5), (r * .95, h * .78), (r * .80, h), (r * .72, h), (r * .72, h - .03), (0, h - .03)]
    tornio(M, pr, pos, rot, n, col, LEGNO)
    m = _m(pos, rot)
    for q, k in ((.14, .915), (.36, 1.0), (.64, 1.0), (.86, .915)):
        tornio(M, [(r * k + .012, h * q - .022), (r * k + .012, h * q + .022)], m.translation + m.to_3x3() @ Vector((0, 0, 0)), rot, n, 'ferro', FERRO)


def balla(M, dim, pos, rz=0, col='stoffa'):
    """balla di stoffa legata; pos = centro della base"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=2, use_grid_fill=True)
    for v in bm.verts:
        q = 1 - .16 * (abs(v.co.x * 2) ** 3 * abs(v.co.y * 2) ** 3 + abs(v.co.x * 2) ** 3 * abs(v.co.z * 2) ** 3) - (.07 if abs(abs(v.co.x) - .1667) < .01 else 0)
        v.co = Vector((v.co.x * dim[0], v.co.y * dim[1] * q, v.co.z * dim[2] * q)) + Vector([M.r.uniform(-.012, .012) for _ in range(3)])
    p = (pos[0], pos[1], pos[2] + dim[2] / 2); M.agg(bm, _m(p, (0, 0, rz)), col, STOFFA)
    for sx in (-1, 1): box(M, (.03, dim[1] * .97, dim[2] * .97), Vector(p) + Matrix.Rotation(rz, 3, 'Z') @ Vector((sx * dim[0] / 6, 0, 0)), (0, 0, rz), 'corda', STOFFA, .006, 0)


def sacco(M, r, h, pos, col='stoffa'):
    tornio(M, [(r * .7, 0), (r, h * .18), (r * .98, h * .45), (r * .7, h * .75), (r * .28, h * .88), (r * .38, h)], pos, (M.r.uniform(-.12, .12), M.r.uniform(-.12, .12), 0), 8, col, STOFFA, r * .07)


def ruota(M, r, pos, rot, sp=.06, raggi=8, col='legno', n=14):
    """ruota/ingranaggio con asse locale z"""
    m = _m(pos, rot); pr = [(r * .84, -sp / 2), (r, -sp / 2), (r, sp / 2), (r * .84, sp / 2), (r * .84, -sp / 2)]
    tornio(M, pr, pos, rot, n, col, LEGNO)
    for i in range(raggi // 2):
        a = math.pi * i / (raggi // 2); box(M, (r * 1.75, r * .1, sp * .7), pos, (m.to_3x3() @ Euler((0, 0, a)).to_matrix()).to_euler(), col, LEGNO, .006, 0, 0)
    cil(M, r * .18, r * .18, sp * 1.6, m @ Vector((0, 0, -sp * .8)), rot, 8, 'ferro2', FERRO)


def lanterna(M, pos, s=1):
    x, y, z = pos
    cil(M, .075 * s, .075 * s, .025 * s, pos, n=6, col='ferro', tipo=FERRO)
    cil(M, .05 * s, .05 * s, .13 * s, (x, y, z + .025 * s), n=6, col='cera', tipo=LUCE)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2; box(M, (.012 * s, .012 * s, .14 * s), (x + .062 * s * math.cos(a), y + .062 * s * math.sin(a), z + .09 * s), col='ferro', tipo=FERRO, bev=0, jit=0)
    cil(M, .085 * s, .02 * s, .07 * s, (x, y, z + .155 * s), n=6, col='ferro', tipo=FERRO)


def candele(M, pos, n=3, r=.09, h=(.05, .16)):
    for i in range(n):
        a = 6.28 * i / n + M.r.uniform(0, .6); q = r * M.r.uniform(.4, 1); hh = M.r.uniform(*h); p = (pos[0] + q * math.cos(a), pos[1] + q * math.sin(a), pos[2])
        cil(M, .032, .024, hh, p, n=6, col='cera', tipo=OSSO); cil(M, .013, .001, .05, (p[0], p[1], p[2] + hh), n=4, col=(1, .8, .5), tipo=LUCE)


def telo(M, w, h, pos, rz=0, col='stoffa2', onde=3, strappi=.25, amp=.05, nx=9, nz=5):
    """telo appeso, orlo inferiore stracciato; pos = centro del bordo superiore"""
    bm = bmesh.new(); G = []; f = M.r.uniform(0, 6)
    for j in range(nz + 1):
        riga = []
        for i in range(nx + 1):
            u = i / nx - .5; k = j / nz; giu = h * k * (1 - (strappi * M.r.random() if j == nz else 0))
            riga.append((u * w * (1 - .06 * k), amp * (0.35 + k) * math.sin(u * onde * 6.28 + f), -giu))
        G.append(riga)
    for lato in (0, 1):
        V = [[bm.verts.new((x, y + lato * .014, z)) for x, y, z in r] for r in G]
        for j in range(nz):
            for i in range(nx):
                q = (V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]); bm.faces.new(q if lato else tuple(reversed(q)))
    M.agg(bm, _m(pos, (0, 0, rz)), col, STOFFA)


def libro(M, pos, rz=0, dim=(.16, .12, .035), col=None, rot=None):
    c = col or M.r.choice(['sangue2', 'legno2', 'pietra3', 'stoffa2', 'nero'])
    if RICCO and not col: c = M.q.choice(RICCO.COPERTINE)
    R = _m(pos, rot or (0, 0, rz)); e = R.to_euler()
    box(M, (dim[0] * .94, dim[1] * .92, dim[2] * .7), R @ Vector((.004, 0, 0)), e, 'carta', STOFFA, 0, 0)
    for s in (-1, 1): box(M, (dim[0], dim[1], dim[2] * .16), R @ Vector((0, 0, s * dim[2] * .42)), e, c, STOFFA, 0, 0)
    box(M, (dim[2] * .16, dim[1], dim[2]), R @ Vector((-dim[0] / 2, 0, 0)), e, c, STOFFA, 0, 0)


# ---------- ossa, carne, piante ----------
def teschio(M, pos, s=.12, rz=0, rx=0, corna=False):
    m = _m(pos, (rx, 0, rz)); e = m.to_euler()
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=s)
    for v in bm.verts:
        v.co = Vector((v.co.x * .82, v.co.y * 1.05, v.co.z * .9))
        if v.co.y < -.3 * s and v.co.z < .1 * s: v.co.x *= .72
    M.agg(bm, m @ Matrix.Translation((0, 0, s * .95)), 'osso', OSSO)
    box(M, (s * .85, s * .6, s * .55), m @ Vector((0, -s * .72, s * .38)), e, 'osso2', OSSO, s * .1, s * .03)
    for sx in (-1, 1): roccia(M, (s * .55, s * .4, s * .5), m @ Vector((sx * s * .36, -s * .88, s * .98)), 1, .1, (0, 0, 0), 'nero', OSSO)
    box(M, (s * .14, s * .1, s * .22), m @ Vector((0, -s * 1.05, s * .66)), e, 'nero', OSSO, 0, 0)
    if corna:
        for sx in (-1, 1): tubo(M, [m @ Vector(p) for p in ((sx * s * .6, 0, s * 1.5), (sx * s * 1.5, -.1 * s, s * 1.9), (sx * s * 1.9, -.5 * s, s * 2.8))], [s * .28, s * .19, .004], 6, 'osso2', OSSO)


def osso(M, a, b, r=.025):
    a, b = Vector(a), Vector(b); d = (b - a).normalized()
    tubo(M, [a, a + d * r * 2, a.lerp(b, .5), b - d * r * 2, b], [r * 1.5, r * .85, r * .7, r * .85, r * 1.5], 6, 'osso', OSSO)


def gabbia_toracica(M, pos, s=.5, rz=0, n=5):
    m = _m(pos, (0, 0, rz))
    tubo(M, [m @ Vector((0, -s * .6 + i * s * .3, s * (.10 + .05 * math.sin(i)))) for i in range(5)], s * .07, 5, 'osso2', OSSO)
    for i in range(n):
        y = -s * .5 + i * s / (n - 1); k = 1 - .35 * abs(i / (n - 1) - .45)
        for sx in (-1, 1): tubo(M, [m @ Vector(p) for p in ((0, y, s * .12), (sx * s * .34 * k, y + .02, s * .22), (sx * s * .42 * k, y + .04, s * .55 * k), (sx * s * .16 * k, y + .08, s * .82 * k))], [s * .045, s * .045, s * .04, s * .02], 5, 'osso', OSSO)


def albero(M, h, pos=(0, 0, 0), r=.13, prof=3, col='legno', torto=.5, rami=3, radici=5, punte=None, n=7):
    def ramo(p, d, l, rr, k):
        P, R = [p], [rr]; seg = 4 if k == prof else 3
        for i in range(seg):
            d = (d + Vector([M.r.uniform(-torto, torto) for _ in range(3)]) * .55 + Vector((0, 0, .10))).normalized()
            p = p + d * l / seg; P.append(p); R.append(rr * (1 - .5 * (i + 1) / seg) if k else max(.004, rr * (1 - (i + 1) / seg)))
        tubo(M, P, R, max(4, n - (prof - k)), col, LEGNO, .12)
        if k == 0:
            if punte is not None: punte.append(P[-1])
            return
        for j in range(rami):
            a = 6.28 * (j + M.r.random() * .6) / rami; lat = Vector((math.cos(a), math.sin(a), M.r.uniform(.05, .6)))
            ramo(P[-1 - (j % 2)], (d * .5 + lat).normalized(), l * M.r.uniform(.6, .8), R[-1] * .85, k - 1)
    p = Vector(pos)
    for i in range(radici):     # radici che serpeggiano a terra, non raggi dritti
        a = 6.28 * (i + M.r.random() * .6) / radici; L = r * M.r.uniform(1.9, 3.3); g = M.r.uniform(-.9, .9); q = lambda k, z: p + Vector((L * k * math.cos(a + g * k * k), L * k * math.sin(a + g * k * k), z))
        tubo(M, [p + Vector((math.cos(a) * r * .3, math.sin(a) * r * .3, r * 1.7)), q(.32, r * .75), q(.55, r * .3), q(.8, r * .22), q(1.05, -.02)], [r * .62, r * .42, r * .27, r * .17, .008], 6, col, LEGNO, .14)
    ramo(p, Vector((M.r.uniform(-.25, .25), M.r.uniform(-.25, .25), 1)).normalized(), h * .5, r, prof - 1)


def tentacolo(M, pos, h, r=.08, col='carne', giro=1.6, n=7, seg=9, fase=0):
    P, R = [], []
    for i in range(seg + 1):
        k = i / seg; a = fase + giro * k * k * 3; q = h * .32 * k * k
        P.append(Vector(pos) + Vector((q * math.cos(a), q * math.sin(a), h * math.sin(k * 1.9) * .95))); R.append(max(.006, r * (1 - k) ** .8))
    tubo(M, P, R, n, col, STOFFA, .05)


def mano(M, pos, s=.2, rz=0, incl=.2, col='osso2'):
    m = _m(pos, (incl, 0, rz))
    tubo(M, [m @ Vector((0, 0, -.02)), m @ Vector((0, 0, s * .8)), m @ Vector((0, .0, s * 1.25))], [s * .16, s * .13, s * .22], 6, col, OSSO)
    for i in range(5):
        a = (i - 2) * .32; b = m @ Vector((s * .19 * (i - 2) * .55, 0, s * 1.2)); L = s * (.62 if i else .42)
        tubo(M, [b, b + m.to_3x3() @ Vector((math.sin(a) * L * .6, -L * .12, math.cos(a) * L * .6)), b + m.to_3x3() @ Vector((math.sin(a) * L * .8, -L * .55, math.cos(a) * L * .9))], [s * .07, s * .06, .006], 5, col, OSSO)


def ciuffo(M, pos, n=7, h=.16, col='muschio', r=.07):
    for _ in range(n):
        a = M.r.uniform(0, 6.28); q = r * M.r.random(); hh = h * M.r.uniform(.5, 1); x, y = pos[0] + q * math.cos(a), pos[1] + q * math.sin(a); k = M.r.uniform(.2, .6) * hh
        bm = bmesh.new(); w = .014
        b = [bm.verts.new((-w, 0, 0)), bm.verts.new((w, 0, 0)), bm.verts.new((w * .6, k * .4, hh * .6)), bm.verts.new((-w * .6, k * .4, hh * .6)), bm.verts.new((0, k, hh))]
        for f in ((0, 1, 2, 3), (3, 2, 4)):
            bm.faces.new([b[i] for i in f])
        M.agg(bm, _m((x, y, pos[2]), (0, 0, a)), col, STOFFA)


def cristallo(M, pos, h, r, incl=(0, 0), col=(.95, .45, .2), tipo=LUCE):
    cil(M, r * .8, r, h * .7, pos, (incl[0], incl[1], M.r.uniform(0, 1)), 5, col, tipo)
    m = _m(pos, (incl[0], incl[1], 0)); cil(M, r, .001, h * .3, m @ Vector((0, 0, h * .7)), (incl[0], incl[1], 0), 5, col, tipo)


def figura(M, h, pos=(0, 0, 0), rz=0, col='chiara', testa=True, tipo=PIETRA):
    """statua ammantata, generica: corpo a pieghe, spalle, capo chino"""
    m = _m(pos, (0, 0, rz)); s = h
    bm = bmesh.new(); pr = [(.17, 0), (.165, .08), (.13, .3), (.115, .5), (.135, .66), (.15, .76), (.10, .83), (.05, .87)]; giri = []
    N = 16
    for r, z in pr:
        g = []
        for i in range(N):
            a = 6.283 * i / N; pieg = 1 + (.10 if i % 2 else -.05) * max(0, 1 - z * 1.3)
            g.append(bm.verts.new((r * pieg * 1.15 * s * math.cos(a), r * pieg * .85 * s * math.sin(a), z * s)))
        giri.append(g)
    for g, g2 in zip(giri, giri[1:]):
        for i in range(N): bm.faces.new((g[i], g[(i + 1) % N], g2[(i + 1) % N], g2[i]))
    bm.faces.new(giri[-1]); M.agg(bm, m, col, tipo)
    if testa:
        roccia(M, (.17 * s, .19 * s, .2 * s), m @ Vector((0, -.03 * s, .92 * s)), 2, .1, (.25, 0, rz), col, tipo)
        tornio(M, [(.13 * s, .80 * s), (.125 * s, .9 * s), (.10 * s, 1.0 * s), (.02 * s, 1.05 * s)], m @ Vector((0, .02 * s, 0)), (0, 0, rz), 10, col, tipo, .006 * s, math.pi * -.15, math.pi * 1.15)
    for sx in (-1, 1): tubo(M, [m @ Vector(p) for p in ((sx * .15 * s, 0, .74 * s), (sx * .17 * s, -.08 * s, .58 * s), (sx * .03 * s, -.15 * s, .56 * s))], [.05 * s, .045 * s, .03 * s], 6, col, tipo)


def dente(M, pos, h, r, incl=(0, 0), col='osso', curvo=.2):
    m = _m(pos, (incl[0], incl[1], M.r.uniform(-.2, .2)))
    tubo(M, [m @ Vector((0, 0, -.05)), m @ Vector((0, 0, h * .3)), m @ Vector((0, -h * curvo * .3, h * .65)), m @ Vector((0, -h * curvo, h))], [r, r * .85, r * .5, .008], 7, col, OSSO, .05)


def sbarre(M, w, h, pos, rz=0, passo=.11, r=.014, punte=False, storte=.0):
    R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z'); n = int(w / passo)
    for z in (h * .1, h * .9): box(M, (w, .035, .035), R @ Vector((0, 0, z)), (0, 0, rz), 'ferro2', FERRO, .006, 0, 0)
    for i in range(n + 1):
        x = -w / 2 + i * w / n; b = M.r.uniform(-storte, storte)
        tubo(M, [R @ Vector((x, 0, 0)), R @ Vector((x + b, b, h * .5)), R @ Vector((x, 0, h))], r, 5, 'ferro2', FERRO)
        if punte: cil(M, r * 2, .001, .09, R @ Vector((x, 0, h)), n=4, col='ferro2', tipo=FERRO)
