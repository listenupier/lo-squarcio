"""Borin in 3D per lo scontro v4: corpo, scheletro e animazioni in Blender, pelle presa dai suoi due disegni.
Uso: python fai_borin.py <borin-fronte.png> <borin-retro.png> [--prova cartella] [--uscita art/scontro/borin3d.js]
La pelle: ogni faccia del modello guarda quale dei due disegni la vede meglio (anche allo specchio: il corpo è simmetrico)
e prende da lì il suo pezzo di pittura; le facce che nessun disegno vede prendono una toppa della stessa materia.
Unità: altezza circa 1, piedi a z=0, guarda verso -y, la sua destra è -x. Serve `pip install bpy pillow` (Python 3.13)."""
import bpy, bmesh, sys, os, math, json, base64, io
import numpy as np
from mathutils import Matrix, Vector, Euler
from PIL import Image, ImageFilter
QUI = os.path.dirname(os.path.abspath(__file__)); A = sys.argv
opz = lambda n, d=None: A[A.index(n) + 1] if n in A else d
FRONTE, RETRO, PROVA = A[1], A[2], opz('--prova')
USCITA = opz('--uscita', os.path.join(QUI, '..', '..', 'art', 'scontro', 'borin3d.js'))
rnd = np.random.default_rng(4); pi = math.pi

# ---------- telecamere dei due disegni ----------
ALZO = math.radians(20)
def vista(giro):
    g = math.radians(giro); d = np.array([-math.sin(g), -math.cos(g), 0]); v = -d
    dx = np.array([v[1], -v[0], 0]); su = np.array([v[0] * math.sin(ALZO), v[1] * math.sin(ALZO), math.cos(ALZO)])
    return dx, su, d * math.cos(ALZO) + np.array([0, 0, math.sin(ALZO)])
VISTE = {'fronte': vista(40), 'retro': vista(140)}

# ---------- forme ----------
PEZZI = []   # (nome, vertici, facce, materia, pesi(p)->{osso:peso})
def loft(nome, sez, n, materia, pesi, tappi=(True, True), onda=0, orlo=0):
    """sez = [(cx, cy, z, rx, ry)], giri di n punti; onda = pieghe; orlo = quanto è strappato l'ultimo giro"""
    P, F = [], []
    for i, (cx, cy, z, rx, ry) in enumerate(sez):
        k = i / (len(sez) - 1)
        for j in range(n):
            a = 2 * pi * j / n; w = 1 + onda * k * math.sin(j * pi) + (onda * k * (1 if j % 2 else -1))
            P.append((cx + rx * w * math.sin(a), cy - ry * w * math.cos(a), z - (orlo * rnd.random() if i == len(sez) - 1 else 0)))
    for i in range(len(sez) - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; F.append((a, a + n, b + n, b))
    giu = sez[0][2] < sez[-1][2]
    if giu: F = [f[::-1] for f in F]
    for quale, i in ((0, 0), (1, len(sez) - 1)):
        if tappi[quale]:
            c = len(P); s = sez[i]; P.append((s[0], s[1], s[2]))
            for j in range(n):
                f = (c, i * n + j, i * n + (j + 1) % n); F.append(f if (quale == 0) != giu else f[::-1])
    PEZZI.append((nome, P, F, materia, pesi))

def tubo(nome, punti, raggi, n, materia, pesi, schiaccia=1):
    P, F = [], []; V = [Vector(p) for p in punti]
    for i, p in enumerate(V):
        t = (V[min(i + 1, len(V) - 1)] - V[max(i - 1, 0)]).normalized(); q = t.to_track_quat('Z', 'Y').to_matrix()
        for j in range(n):
            a = 2 * pi * j / n; P.append(tuple(p + q @ Vector((raggi[i] * math.cos(a), raggi[i] * schiaccia * math.sin(a), 0))))
    for i in range(len(V) - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; F.append((a, b, b + n, a + n))
    for i, giro in ((0, -1), (len(V) - 1, 1)):
        c = len(P); P.append(tuple(V[i]))
        for j in range(n): F.append((c, i * n + j, i * n + (j + 1) % n)[::giro])
    PEZZI.append((nome, P, F, materia, pesi))

def palla(nome, c, r, materia, pesi, giri=8, n=12, forma=None):
    P, F = [], []
    for i in range(giri + 1):
        b = pi * i / giri
        for j in range(n):
            a = 2 * pi * j / n; u = np.array([math.sin(b) * math.sin(a), -math.sin(b) * math.cos(a), math.cos(b)])
            k = forma(u) if forma else 1; P.append(tuple(np.array(c) + u * np.array(r) * k))
    for i in range(giri):
        for j in range(n): a, b2 = i * n + j, i * n + (j + 1) % n; F.append((a, a + n, b2 + n, b2))
    PEZZI.append((nome, P, F, materia, pesi))

fisso = lambda o: (lambda p: {o: 1})
def sfuma(sotto, sopra, z0, z1):
    def f(p): k = min(1, max(0, (p[2] - z0) / (z1 - z0))); k = k * k * (3 - 2 * k); return {sotto: 1 - k, sopra: k}
    return f

# stivali e gambe
for s, L in ((-1, 'D'), (1, 'S')):
    x = s * .072
    tubo('stivale' + L, [(x * 1.2, -.146, .032), (x * 1.16, -.112, .043), (x * 1.08, -.055, .053), (x * 1.02, -.005, .058), (x, .042, .050)], [.026, .052, .060, .060, .048], 10, 'cuoio', fisso('gamba' + L), .82)
    loft('gambale' + L, [(x, 0, .045, .058, .062), (x, .004, .10, .062, .064), (x, .006, .135, .072, .073)], 10, 'cuoio', fisso('gamba' + L), (True, False))
    loft('braca' + L, [(x, .006, .118, .070, .070), (x, .004, .17, .085, .084), (x * .98, 0, .24, .092, .092), (x * .9, 0, .33, .090, .095)], 10, 'panno', sfuma('gamba' + L, 'coscia' + L, .13, .22), (False, True))
# gonna: segue un poco le cosce
def pesi_gonna(p):
    k = min(1, max(0, (.42 - p[2]) / .2)) * .55; d = min(1, max(0, .5 - p[0] / .16)); return {'bacino': 1 - k, 'cosciaD': k * d, 'cosciaS': k * (1 - d)}
loft('gonna', [(0, 0, .46, .165, .145), (0, -.004, .38, .180, .160), (0, -.004, .29, .196, .172), (0, -.004, .205, .205, .182)], 24, 'panno', pesi_gonna, (True, True), .022, .02)
# busto e maglia di ferro
loft('maglia', [(0, 0, .335, .208, .182), (0, 0, .40, .196, .172), (0, 0, .47, .178, .158), (0, 0, .56, .190, .168), (0, .004, .65, .198, .165), (0, .006, .73, .165, .135), (0, .006, .79, .085, .085)], 20, 'ferro', sfuma('bacino', 'busto', .42, .54))
loft('cintura', [(0, 0, .452, .186, .166), (0, 0, .470, .190, .170), (0, 0, .492, .187, .167)], 20, 'cuoio', fisso('bacino'), (False, False))
tubo('laccio', [(-.118, -.132, .478), (-.130, -.146, .40), (-.142, -.158, .325)], [.017, .017, .019], 6, 'cuoio', fisso('bacino'), .4)
tubo('laccio2', [(-.050, -.166, .478), (-.044, -.184, .40), (-.036, -.198, .325)], [.017, .017, .019], 6, 'cuoio', fisso('bacino'), .4)
# braccia: manica di maglia, bracciale, mano
for s, L in ((-1, 'D'), (1, 'S')):
    pa = sfuma('avamb' + L, 'braccio' + L, .495, .565)
    tubo('spalla' + L, [(s * .165, .0, .70), (s * .215, -.004, .655), (s * .240, -.006, .585), (s * .250, -.010, .520)], [.070, .078, .076, .078], 10, 'ferro', fisso('braccio' + L))
    tubo('manica' + L, [(s * .246, -.010, .560), (s * .256, -.016, .50), (s * .256, -.034, .435), (s * .250, -.050, .388)], [.060, .062, .056, .052], 10, 'panno', pa)
    palla('mano' + L, (s * .246, -.062, .350), (.042, .050, .056), 'pelle', fisso('mano' + L), 6, 8)
# ascia nella destra
tubo('manico', [(-.246, .075, .408), (-.246, -.06, .345), (-.246, -.20, .280), (-.246, -.300, .233)], [.017, .017, .0165, .018], 7, 'legno', fisso('manoD'))
def lama():
    o = Vector((-.246, -.270, .247)); lungo = Vector((0, -.906, -.42)).normalized(); giu = Vector((0, .42, -.906)).normalized(); lat = Vector((1, 0, 0))
    prof = [(-.030, -.024), (-.034, .030), (-.075, .085), (-.098, .150), (-.02, .170), (.050, .152), (.034, .080), (.030, .030), (.030, -.024)]
    P = [tuple(o + lungo * a + giu * b + lat * s * (.020 if b < .04 else .012 if b < .1 else .002)) for s in (-1, 1) for a, b in prof]; n = len(prof)
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    tri = []
    for f in F[:2]:
        for k in range(1, len(f) - 1): tri.append((f[0], f[k], f[k + 1]))
    PEZZI.append(('lama', P, tri + F[2:], 'acciaio', fisso('manoD')))
lama()
# mantello di pelliccia: tre balze, le spalle seguono un poco le braccia
def pesi_manto(p):
    b = min(.42, max(0, (abs(p[0]) - .13) / .16)); m = min(.75, max(0, (.72 - p[2]) / .26)) * (1 if p[1] > .02 else .2) * (1 - b)
    return {'busto': 1 - b - m, 'braccio' + ('D' if p[0] < 0 else 'S'): b, 'manto': m}
def balza(nome, sez, ap, n=26, orlo=.035):
    """telo aperto davanti: sez = [(cy, z, rx, ry)]; ap = mezza apertura davanti in radianti (una per giro)"""
    P, F = [], []; r = len(sez)
    for lato in (0, 1):
        for i, (cy, z, rx, ry) in enumerate(sez):
            for j in range(n + 1):
                a = -(pi - ap[i]) + 2 * (pi - ap[i]) * j / n; w = 1 + .02 * math.sin(j * 2.3 + i) - lato * .03; e = i == r - 1
                # pi = davanti: a = 0 è la schiena
                P.append((rx * w * math.sin(a), cy + ry * w * math.cos(a), z + (-orlo * (j % 2) - orlo * .5 * rnd.random() if e else 0) + .035 * (abs(a) / pi) * (i / r)))
    m = r * (n + 1)
    for i in range(r - 1):
        for j in range(n):
            a = i * (n + 1) + j; f = (a, a + 1, a + n + 2, a + n + 1); F.append(f[::-1]); F.append(tuple(m + k for k in f))
    for j in range(n): a = (r - 1) * (n + 1) + j; F.append((a, a + 1, m + a + 1, m + a)[::-1])
    for i in range(r - 1):
        for j, g in ((0, 1), (n, -1)): a = i * (n + 1) + j; F.append((a, a + n + 1, m + a + n + 1, m + a)[::g])
    PEZZI.append((nome, P, F, 'pelo', pesi_manto))
balza('manto3', [(.012, .71, .240, .185), (.016, .64, .292, .212), (.022, .575, .308, .226), (.03, .525, .308, .232)], [1.15, 1.2, 1.35, 1.55])
balza('manto2', [(.010, .775, .190, .150), (.012, .71, .266, .200), (.016, .65, .302, .222), (.02, .605, .312, .230)], [.75, .85, .98, 1.12])
balza('manto1', [(.012, .850, .112, .105), (.010, .812, .200, .162), (.010, .755, .262, .198), (.012, .690, .288, .214)], [.35, .5, .66, .82])
# testa, nodo di capelli, barba, trecce
def viso(u):
    k = 1.
    if u[1] < 0:
        k += .16 * math.exp(-((u[0] / .16) ** 2 + ((u[2] + .10) / .20) ** 2))      # naso
        k += .05 * math.exp(-((u[0] / .5) ** 2 + ((u[2] - .18) / .10) ** 2))        # sopracciglia
        k -= .05 * math.exp(-(((abs(u[0]) - .3) / .16) ** 2 + ((u[2] - .02) / .10) ** 2))
    return k
palla('testa', (0, -.045, .905), (.093, .108, .118), 'pelle', fisso('testa'), 14, 20, viso)
for s in (-1, 1): palla('orecchio', (s * .094, -.025, .895), (.014, .024, .032), 'pelle', fisso('testa'), 5, 6)
palla('nodo', (0, .118, .905), (.058, .056, .066), 'capelli', fisso('testa'), 7, 10, lambda u: 1 + .12 * math.sin(9 * u[0] + 5 * u[2]))
pb = lambda p: (lambda k: {'testa': 1 - k, 'barba': k})(min(1, max(0, (.84 - p[2]) / .16)))
loft('barba', [(0, -.105, .885, .074, .050), (0, -.135, .845, .092, .062), (0, -.150, .78, .094, .066), (0, -.168, .70, .078, .056), (0, -.185, .62, .050, .036), (0, -.192, .565, .022, .018)], 14, 'barba', pb)
loft('baffi', [(0, -.150, .872, .030, .020), (0, -.158, .855, .066, .026), (0, -.156, .828, .080, .024), (0, -.152, .800, .070, .014)], 10, 'barba', fisso('testa'))
for s in (-1, 1):
    x = s * .061 - .021; P = [(x, -.168, .775)]; R = [.020]
    for i in range(9): P.append((x + s * .004 * math.sin(i), -.176 - .0040 * i, .755 - i * .021)); R.append(.0245 if i % 2 else .0185)
    P += [(x, -.215, .560), (x, -.217, .535), (x, -.219, .500), (x, -.221, .458)]; R += [.021, .019, .025, .008]
    tubo('treccia', P, R, 8, 'barba', pb)

# ---------- mesh unica in Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
V, F, pezzo, W = [], [], [], []
OSSA = {'bacino': (None, (0, 0, .40), (0, 0, .47)), 'busto': ('bacino', (0, 0, .47), (0, 0, .76)), 'testa': ('busto', (0, 0, .80), (0, -.02, .98)), 'barba': ('testa', (0, -.13, .84), (0, -.2, .52)),
        'manto': ('busto', (0, .08, .76), (0, .22, .46))}
for s, L in ((-1, 'D'), (1, 'S')):
    OSSA['braccio' + L] = ('busto', (s * .185, 0, .69), (s * .25, -.008, .53)); OSSA['avamb' + L] = ('braccio' + L, (s * .25, -.008, .53), (s * .248, -.055, .385)); OSSA['mano' + L] = ('avamb' + L, (s * .248, -.055, .385), (s * .246, -.066, .31))
    OSSA['coscia' + L] = ('bacino', (s * .088, 0, .36), (s * .098, -.012, .19)); OSSA['gamba' + L] = ('coscia' + L, (s * .098, -.012, .19), (s * .098, .01, .03))
NOMI = list(OSSA)
for k, (nome, P, Fa, mat, pesi) in enumerate(PEZZI):
    o = len(V); V += P; F += [tuple(o + i for i in f) for f in Fa]; pezzo += [k] * len(Fa); W += [pesi(p) for p in P]
me = bpy.data.meshes.new('borin'); me.from_pydata(V, [], F); me.update(); ob = bpy.data.objects.new('borin', me); sc.collection.objects.link(ob)
bm = bmesh.new(); bm.from_mesh(me); lp = bm.faces.layers.int.new('pezzo'); bm.faces.ensure_lookup_table()
for f in bm.faces: f[lp] = pezzo[f.index]
bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
for n in NOMI: ob.vertex_groups.new(name=n)
for i, w in enumerate(W):
    for n, x in w.items():
        if x > .001: ob.vertex_groups[n].add([i], x, 'REPLACE')
P = np.array(V); T = np.array([list(p.vertices) for p in me.polygons]); K = np.array([d.value for d in me.attributes['pezzo'].data])
N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
print('vertici', len(P), 'triangoli', len(T))

# ---------- disegni ritagliati e z-buffer ----------
H = 980
def carica(f):
    im = Image.open(f).convert('RGBA'); a = np.array(im)[:, :, 3] > 60; y, x = np.where(a); im = im.crop((x.min(), y.min(), x.max() + 1, y.max() + 1))
    return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
DIS = {'fronte': carica(FRONTE), 'retro': carica(RETRO)}
def proietta(p, v): dx, su, d = VISTE[v]; return p @ dx, p @ su, p @ d
# allinea: i limiti del modello combaciano con quelli del disegno
ALL = {}
CORPO = np.unique(T[~np.isin(K, [i for i, p in enumerate(PEZZI) if p[0] in ('lama', 'manico')])]); LARGO = {'fronte': (4, 545), 'retro': (4, 503)}  # il corpo senza l'ascia, in pixel
for v in VISTE:
    x, y, _ = proietta(P[CORPO], v); ky = H / (y.max() - y.min()); a, b = LARGO[v]; kx = (b - a) / (x.max() - x.min()); print(v, 'scala x/y', round(kx / ky, 3))
    ALL[v] = (kx, ky, x.min() - a / kx, y.max())
def pixel(p, v): x, y, d = proietta(p, v); kx, ky, x0, y1 = ALL[v]; return (x - x0) * kx, (y1 - y) * ky, d
ZB = {}
for v in VISTE:
    w, h = DIS[v].width + 2, H + 2; Z = np.full((h, w), -9., 'f4'); I = np.full((h, w), -1, 'i4'); X, Y, D = pixel(P, v)
    for t, (a, b, c) in enumerate(T):
        x, y, d = X[[a, b, c]], Y[[a, b, c]], D[[a, b, c]]; x0, x1, y0, y1 = int(max(0, x.min())), int(min(w - 1, x.max() + 1)), int(max(0, y.min())), int(min(h - 1, y.max() + 1))
        ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(ar) < 1e-6 or x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        u = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / ar; q = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / ar
        ok = (u >= -.001) & (q >= -.001) & (u + q <= 1.001); z = d[0] + u * (d[1] - d[0]) + q * (d[2] - d[0]); s = Z[y0:y1 + 1, x0:x1 + 1]; m = ok & (z > s); s[m] = z[m]; I[y0:y1 + 1, x0:x1 + 1][m] = t
    ZB[v] = (Z, I)
if PROVA:
    from colorsys import hsv_to_rgb
    pal = np.array([[int(255 * c) for c in hsv_to_rgb(k * .37 % 1, .7, 1)] for k in range(len(PEZZI))] + [[0, 0, 0]], 'u1'); out = Image.new('RGB', (1500, H + 10), (90, 90, 90))
    for i, v in enumerate(VISTE):
        I = ZB[v][1]; idx = np.where(I >= 0, K[I], len(PEZZI)); col = pal[idx][:H, :DIS[v].width]; base = Image.new('RGB', DIS[v].size, (120, 120, 120)); base.paste(DIS[v], (0, 0), DIS[v])
        out.paste(Image.blend(base, Image.fromarray(col), .38), (i * 750, 5))
    out.save(f'{PROVA}/borin_combacia.jpg')
if '--solo-forma' in A: sys.exit()
exec(open(os.path.join(QUI, 'pelle_e_moto.py')).read())
