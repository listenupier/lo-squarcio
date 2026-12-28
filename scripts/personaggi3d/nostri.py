"""pezzi fatti da noi in codice, sullo stesso corpo di riferimento: corazza a piastre, spallacci, mantelli, pelliccia, tabarro, faretra, libro.
   Tornano la stessa forma di pezzi.leggi(), piu' 'pesi' (ossa scelte a mano, dove servono) e 'quadro' (l'immagine, gia' dipinta)."""
import cv2
import numpy as np
from scipy.spatial import cKDTree
import umano as U
from immagini import ferro_nudo, rumore

RIF = U.corpo(False, .7, .5)
PELLE = RIF[:13380]
SCALA = {'x': (5399, 11998), 'y': (791, 881), 'z': (962, 5320)}
S = {a: (i, j, abs(RIF[i][k] - RIF[j][k])) for k, (a, (i, j)) in enumerate(SCALA.items())}
O16 = {n: i for i, n in enumerate(U.OSSA16)}
J = U.giunti16(RIF)


def normali(P, F):
    n = np.zeros_like(P)
    for q in F:
        q = [c[0] if isinstance(c, tuple) else c for c in q]; v = np.cross(P[q[2]] - P[q[0]], P[q[-1]] - P[q[1]]); n[q] += v
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)


N_PELLE = normali(PELLE, [q for q, g in zip(U.base()[2], U.base()[3]) if g == 'body' for q in [[c[0] for c in q]]])


def _stoffa_addosso():
    """la superficie degli abiti sotto (cotta, stivali, guanti): le piastre devono starci sopra, non dentro"""
    import pezzi as Z
    o = []
    for n in ('maglia', 'stivali', 'guanti'):
        p = Z.leggi(Z.PEZZI[n][0]); s = [abs(RIF[p['S'][a][0]][i] - RIF[p['S'][a][1]][i]) / p['S'][a][2] if a in p['S'] else 1 for i, a in enumerate('xyz')]; Q = (RIF[p['R']] * p['W'][:, :, None]).sum(1) + p['O'] * s; a, _, T = Z.triangoli(p); A = Q[a[T]]; r = np.random.default_rng(1).dirichlet([1, 1, 1], (len(T), 5)); o += [Q] + [(A * r[:, k][:, :, None]).sum(1) for k in range(5)]
    return cKDTree(np.concatenate(o))


try: ABITI = _stoffa_addosso()
except FileNotFoundError: ABITI = None # senza i pacchetti degli abiti si rifanno solo teste, code e zanne (pezzi_soli.py)


def sopra(P, n, aria=.07, vicino=.24):
    """porta fuori i punti finche' stanno sopra la stoffa, lungo n"""
    h = np.zeros(len(P))
    for k in range(len(P)):
        for d in (0, .3, .6):
            q = ABITI.data[ABITI.query_ball_point(P[k] + n[k] * d, vicino * 1.3)] - P[k]
            if len(q): a = q @ n[k]; m = np.linalg.norm(q - np.outer(a, n[k]), axis=1) < vicino; h[k] = max(h[k], (a[m] + aria).max() if m.any() else 0)
    return h


def griglia(P, UV, chiuso=False):
    """P[r][c] -> pezzo. chiuso: l'ultima colonna si attacca alla prima (il punto e' lo stesso, l'immagine no)"""
    R, C = P.shape[:2]; pt = P.reshape(-1, 3); uv = UV.reshape(-1, 2); F = []
    cc = C if not chiuso else C + 1
    if chiuso: uv = np.concatenate([UV, np.dstack([np.ones(R), UV[:, 0, 1]]).reshape(R, 1, 2)], 1).reshape(-1, 2)
    for r in range(R - 1):
        for c in range(cc - 1): F.append([((r + a) * C + (c + b) % C, (r + a) * cc + c + b) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))])
    return pt, uv, F


def unisci(pz):
    P, UV, F, a, b = [], [], [], 0, 0
    for p, uv, f in pz: P.append(p); UV.append(uv); F += [[(i + a, j + b) for i, j in q] for q in f]; a += len(p); b += len(uv)
    return np.concatenate(P), np.concatenate(UV), F


def lega(P, UV, F, dove=None, pesi=None, quadro=None, doppio=False):
    """ogni punto si lega ai tre punti di pelle piu' vicini, scelti fra quelli di 'dove'"""
    idx = np.arange(13380) if dove is None else np.where(dove)[0]; d, i = cKDTree(PELLE[idx]).query(P, k=3); w = 1 / (d + .05); w /= w.sum(1, keepdims=True); i = idx[i]
    return dict(R=i, W=w, O=P - (PELLE[i] * w[:, :, None]).sum(1), S=S, togli=set(), UV=UV, F=F, foto=None, pesi=pesi, quadro=quadro)


def guscio(dentro, alza, lisci=6, uv=None, quadro=None, pesi=None):
    """una piastra che segue il corpo: le facce della zona, lisciate e alzate dalla pelle, con l'orlo ripiegato"""
    f = [[c[0] for c in q] for q, g in zip(U.base()[2], U.base()[3]) if g == 'body']; f = [q for q in f if all(dentro[v] for v in q)]
    v = np.unique(np.array(f)); m = {int(a): k for k, a in enumerate(v)}; P = PELLE[v].copy(); F = [[m[a] for a in q] for q in f]
    vic = [set() for _ in v]; lati = {}
    for q in F:
        for a, b in zip(q, q[1:] + q[:1]): vic[a].add(b); vic[b].add(a); lati[(a, b)] = 1
    bordo = {a for (a, b) in lati if (b, a) not in lati} | {b for (a, b) in lati if (b, a) not in lati}
    for _ in range(lisci): P = np.array([P[k] * .4 + .6 * np.mean([P[j] for j in (vic[k] if k not in bordo else [j for j in vic[k] if j in bordo] or [k])], 0) for k in range(len(v))])
    n = normali(P, F); P = P + n * (alza + np.maximum(0, ((PELLE[v] - P) * n).sum(1))[:, None]); h = sopra(P, n).clip(0, .42)
    for _ in range(3): h = np.array([max(h[k], np.mean([h[j] for j in vic[k]])) for k in range(len(v))]) # senza bozzi
    P = P + n * h[:, None]; UV = uv(P)
    # orlo: un giro in piu' che rientra verso la pelle, cosi' la piastra ha spessore
    orlo = [(a, b) for (a, b) in lati if (b, a) not in lati]; nb = {a: k + len(v) for k, a in enumerate(sorted(bordo))}; Q = np.array([P[a] - n[a] * alza * .9 for a in sorted(bordo)]); UQ = np.array([UV[a] for a in sorted(bordo)])
    F = [[(a, a) for a in q] for q in F] + [[(b, b), (a, a), (nb[a], nb[a]), (nb[b], nb[b])] for a, b in orlo]
    vv = np.r_[v, v[sorted(bordo)]]; PP = np.r_[P, Q]
    return dict(R=np.repeat(vv[:, None], 3, 1), W=np.tile([1., 0, 0], (len(vv), 1)), O=PP - PELLE[vv], S=S, togli=set(), UV=np.r_[UV, UQ], F=F, foto=None, quadro=quadro, pesi=pesi)


# ---------- immagini ----------
def rilievo(h, base, forza=2.2, lucido=.5):
    """dipinge la luce su un'altezza h (0..1): si vede il rilievo anche senza mappe in piu'"""
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3); l = np.clip(1 - (gy * 1. + gx * .55) * forza, .35, 1.9); fondo = np.clip((h - cv2.GaussianBlur(h, (0, 0), 9)) * 1.6, -.45, .25)
    return np.clip(base * (l + fondo)[..., None], 0, 255)


def piastra(lato, linee=(), borchie=(), centro=None, tinta=(1., .98, .94), chiaro=1.):
    h = np.zeros((lato, lato), 'f4') + .5
    if centro is not None: x = np.arange(lato) / lato; h += np.clip(.16 - np.abs(x - centro), 0, 1)[None, :] * 1.1
    for a, b, sp in linee: q = np.zeros_like(h); cv2.line(q, tuple(int(v * lato) for v in a), tuple(int(v * lato) for v in b), 1., int(sp * lato), cv2.LINE_AA); h += cv2.GaussianBlur(q, (0, 0), sp * lato * .28) * .35
    for x, y, r in borchie: q = np.zeros_like(h); cv2.circle(q, (int(x * lato), int(y * lato)), int(r * lato), 1., -1, cv2.LINE_AA); h += cv2.GaussianBlur(q, (0, 0), r * lato * .35) * .5
    return np.uint8(np.clip(rilievo(cv2.GaussianBlur(h, (0, 0), 1.2), ferro_nudo(lato).astype('f4') * 1.25 * np.array(tinta) * chiaro, 3.2), 0, 255))


def stoffa(lato, orlo=.05, pieghe=7, seme=2, ricamo=False):
    y, x = np.mgrid[0:lato, 0:lato].astype('f4') / lato; t = 128 + 10 * rumore(lato, 170, seme, 2) + 9 * rumore(lato, 7, seme + 1) ; p = np.sin(x * np.pi * 2 * pieghe + 1.2 * np.sin(y * 3)) * (.25 + .75 * y); t = t * (1 + .15 * p + .05 * np.sin(x * np.pi * 2 * pieghe * 2.3 + 2)); a = np.repeat(t[..., None], 3, 2)
    bordo = np.minimum(np.minimum(x, 1 - x), 1 - y) < orlo; a[bordo] *= np.array([1.2, 1.08, .8]) if ricamo else .72
    s = np.clip((y - .80) / .2, 0, 1) * np.clip(.9 + .25 * rumore(lato, 10, seme + 3), 0, 1.4); a = a * (1 - .55 * s[..., None]) + np.array([52, 42, 32]) * .55 * s[..., None]
    return np.uint8(np.clip(a, 0, 255))


def strappi(im, seme=4, quanto=.07):
    """orlo consumato: l'ultima striscia si sfrangia (trasparenza)"""
    n = im.shape[0]; g = np.random.default_rng(seme); q = cv2.resize(g.random((1, 46)).astype('f4'), (n, 1), interpolation=cv2.INTER_LINEAR)[0] * .7 + cv2.resize(g.random((1, 150)).astype('f4'), (n, 1), interpolation=cv2.INTER_LINEAR)[0] * .3
    y = np.arange(n)[:, None] / n; al = (y < 1 - quanto * q[None] * 1.4).astype('u1') * 255; return np.dstack([im, al])


def pelo(lato, seme=5):
    g = np.random.default_rng(seme); a = np.full((lato, lato), 60, 'f4')
    for k in range(5200):
        x, y = g.integers(0, lato, 2); l = g.uniform(.05, .11) * lato; d = g.normal(0, .35); c = g.uniform(45, 190) * (.55 + .45 * k / 5200); q = np.array([[x, y], [x + l * .5 * np.sin(d), y + l * .5], [x + l * np.sin(d * 1.8), y + l]], 'i4')
        for s in (0, -lato): cv2.polylines(a, [q + [0, s]], False, float(c), 1 + int(k % 3 == 0), cv2.LINE_AA)
    return np.uint8(np.clip(np.repeat(a[..., None], 3, 2) * np.array([1.02, .96, .88]), 0, 255))


# ---------- pezzi ----------
def giro(P):
    """svolge il busto: davanti la meta' sinistra dell'immagine, dietro la destra"""
    y0, y1 = P[:, 1].min(), P[:, 1].max(); a = np.arctan2(P[:, 0], P[:, 2] - J['busto'][2]); return np.c_[a / (2 * np.pi) + .5, (P[:, 1] - y0) / (y1 - y0)]


def pettorale():
    M = U.pesi16()[:13380]; y = PELLE[:, 1]; sp = J['braccioS']; giu = J['busto'][1] + .15; su = J['testa'][1] - .55
    scavo = np.linalg.norm((PELLE - np.array([1, 0, 0]) * 0)[:, [1, 2]] - sp[[1, 2]], axis=1); lato = np.abs(PELLE[:, 0])
    limite = np.interp(y, [giu, sp[1] - 1.6, sp[1] - .9, sp[1] - .2, su], [2.2, sp[0] + .15, sp[0] - .30, sp[0] - .62, sp[0] - .72]); d = (y > giu) & (y < su + .12 * lato) & (M[:, O16['busto']] + M[:, O16['bacino']] > .45) & (lato < limite)
    im = piastra(1024, [((0, .86), (1, .86), .012), ((0, .93), (1, .93), .010), ((.30, .10), (.42, .40), .010), ((.70, .10), (.58, .40), .010), ((.0, .5), (.25, .62), .008), ((1, .5), (.75, .62), .008)], [(x, .965, .006) for x in np.linspace(.02, .98, 30)], .5)
    return guscio(d, .20, 14, giro, im)


def spallacci():
    pz = []; pesi = []
    for L, s in (('S', 1), ('D', -1)):
        c = J['braccio' + L]; v = J['avamb' + L] - c; v /= np.linalg.norm(v)
        su = np.array([0, 1., 0]); fuori = v; avanti = np.cross(fuori, su); avanti /= np.linalg.norm(avanti); alto = np.cross(avanti, fuori); alto *= np.sign(alto[1])
        for k, (a0, a1, r0, r1, larg) in enumerate([(-.75, .28, .70, 1.04, 1.18), (.16, .68, .96, .99, 1.10), (.55, 1.06, .88, .86, 1.05)]):
            T = np.linspace(-1, 1, 15); R = np.linspace(0, 1, 6); P = np.zeros((6, 15, 3)); W = np.zeros((6, 15, 2))
            for i, r in enumerate(R):
                x = a0 + (a1 - a0) * r; rag = r0 + (r1 - r0) * np.sin(r * np.pi / 2)
                for j, t in enumerate(T): an = t * 1.62 * larg; P[i, j] = c + fuori * x + alto * (np.cos(an) * rag + .02) + avanti * np.sin(an) * rag * .98 + su * .02; W[i, j] = [(j + .5) / 15, 1 - (k + r * .96 + .02) / 3]
            p, uv, F = griglia(P, W); F = [q if s > 0 else q[::-1] for q in F]; pz.append((p, uv, F)); q = np.zeros((len(p), 16)); b = [.45, .72, .9][k]; q[:, O16['braccio' + L]] = b; q[:, O16['busto']] = 1 - b; pesi.append(q)
    linee = [((0, (k + e) / 3), (1, (k + e) / 3), .022) for k in range(3) for e in (.06, .94)]; borch = [(x, (k + .84) / 3, .011) for k in range(3) for x in np.linspace(.05, .95, 9)]
    P, UV, F = unisci(pz); return lega(P, UV, F, None, np.concatenate(pesi), piastra(512, linee, borch, .5, chiaro=1.05))


def fascia(osso, a, b, alza, quadro, avanti=None):
    """piastra attorno a un arto, fra a e b della sua lunghezza"""
    M = U.pesi16()[:13380]; d = np.zeros(13380, bool); fine = dict(gamba='piede', avamb='mano', coscia='gamba')[osso]
    for L in 'DS':
        u = J[fine + L] - J[osso + L]; l = np.linalg.norm(u); u /= l; t = (PELLE - J[osso + L]) @ u / l; e = (M[:, O16[osso + L]] + M[:, O16[fine + L]] + M[:, O16[dict(gamba='coscia', avamb='braccio', coscia='bacino')[osso] + (L if osso != 'coscia' else '')]] > .9) & (np.sign(PELLE[:, 0]) == (1 if L == 'S' else -1)) & (t > a) & (t < b); r = PELLE - J[osso + L]; r = r - np.outer(r @ u, u)
        d |= e & (np.linalg.norm(r, axis=1) < 1.2) & ((r[:, 2] > avanti) if avanti is not None else True)

    def uv(P):
        o = np.zeros((len(P), 2))
        for k, L in enumerate('DS'):
            m = np.sign(P[:, 0]) == (1 if L == 'S' else -1); u = J[fine + L] - J[osso + L]; l = np.linalg.norm(u); u /= l; r = P[m] - J[osso + L]; t = r @ u / l; f = np.array([0, 0, 1.]) if osso != 'avamb' else np.array([0, 1., 0]); f = f - u * (f @ u); f /= np.linalg.norm(f); g = np.cross(u, f); o[m] = np.c_[np.arctan2(r @ g, r @ f) / (2 * np.pi) + .5, 1 - (t - a) / (b - a)]
        return o.clip(0, 1)
    return guscio(d, alza, 8, uv, quadro)


def mantello(fondo, nome):
    """un telo dalle spalle in giu': in alto segue il busto, poi l'osso del manto; si lega alla schiena e alle gambe perche' sia lungo il giusto su ogni corpo"""
    C, R = 19, 22; su = J['testa'][1] - .42; P = np.zeros((R, C, 3)); W = np.zeros((R, C, 2)); pesi = np.zeros((R, C, 16)); sp = J['braccioS'][0]; schiena = PELLE[(np.abs(PELLE[:, 0]) < sp * 1.05) & (PELLE[:, 1] > PELLE[:, 1].min() + .3)]; alb = cKDTree(schiena[:, :2])
    for i in range(R):
        r = i / (R - 1); y = su - (su - fondo) * r
        for j in range(C):
            t = j / (C - 1) * 2 - 1; largo = np.interp(r, [0, .08, .2, 1], [.80 * sp, 1.32 * sp, 1.42 * sp, 1.75 * sp]); x = t * largo; piega = .13 * r * np.cos(t * np.pi * 4.5) + .05 * r * np.sin(t * 17)
            vic = schiena[alb.query_ball_point([np.clip(x, -sp * .95, sp * .95), max(y, fondo)], .55)]; z = vic[:, 2].min() if len(vic) else -1.; z = min(z, np.interp(y, [J['bacino'][1] - 1, J['busto'][1] + 1.2], [-1.15, -.8]) if r > .25 else 9)
            if r < .12: z = z + (.55 * abs(t) ** 2.5 + .10) * (1 - r / .12)
            P[i, j] = [x, y + (.30 * (1 - abs(t) ** 2) + .10 if r < .1 else 0) * (1 - r / .1 if r < .1 else 0), z - .20 - .55 * r ** 1.3 + piega + .28 * abs(t) ** 3 * min(1, r * 4)]; W[i, j] = [.5 + t / 2, 1 - r]; m = np.clip((r - .06) / .30, 0, 1); pesi[i, j, O16['manto']] = m; pesi[i, j, O16['busto']] = 1 - m
    for _ in range(2): Q = P.copy(); Q[1:-1, :, 2] = (P[:-2, :, 2] + P[1:-1, :, 2] * 2 + P[2:, :, 2]) / 4; Q[:, 1:-1, 2] = (Q[:, :-2, 2] + Q[:, 1:-1, 2] * 2 + Q[:, 2:, 2]) / 4; P = Q
    p, uv, F = griglia(P, W); F = [q[::-1] for q in F]; M = U.pesi16()[:13380]; dietro = N_PELLE[:, 2] < -.2; dove = dietro & (M[:, [O16['busto'], O16['bacino'], O16['cosciaD'], O16['cosciaS'], O16['gambaD'], O16['gambaS']]].sum(1) > .95)
    z = lega(p, uv, F, dove, pesi.reshape(-1, 16), strappi(stoffa(512, .035, 3.5, 8), 4))
    # legami simmetrici: meta' dal lato destro, meta' dal sinistro, alla stessa altezza
    dx, sx = np.where(dove & (PELLE[:, 0] < -.05))[0], np.where(dove & (PELLE[:, 0] > .05))[0]; q = np.c_[np.abs(p[:, 0]).clip(0, .9), p[:, 1]]; a = dx[cKDTree(np.c_[-PELLE[dx, 0], PELLE[dx, 1]]).query(q)[1]]; b = sx[cKDTree(PELLE[sx][:, :2]).query(q)[1]]; k = (.5 + p[:, 0] / 2.6).clip(0, 1)
    z['R'] = np.c_[a, b, b]; z['W'] = np.c_[1 - k, k, 0 * k]; z['O'] = p - (PELLE[z['R']] * z['W'][:, :, None]).sum(1); return z


def pelliccia():
    """collo di pelo sulle spalle: un anello gonfio, irregolare, a ciocche"""
    C, R = 44, 9; M = U.pesi16()[:13380]; sp = J['braccioS'][0]; P = np.zeros((R, C, 3)); W = np.zeros((R, C, 2)); g = np.random.default_rng(3); n1 = cv2.resize(g.random((4, 15)).astype('f4'), (C, R), interpolation=cv2.INTER_CUBIC); busto = np.where((M[:, O16['busto']] + M[:, O16['braccioD']] + M[:, O16['braccioS']] > .8) & (PELLE[:, 1] > J['busto'][1] + 1.2))[0]; alb = cKDTree(PELLE[busto]); c = J['testa'] + [0, -.75, -.05]
    for i in range(R):
        r = i / (R - 1)
        for j in range(C):
            a = j / C * 2 * np.pi; d = np.array([np.sin(a), 0, np.cos(a)]); lx, lz = np.interp(r, [0, .35, 1], [.62, 1.45, 2.35]), np.interp(r, [0, .35, 1], [.60, 1.08, 1.45]); y = np.interp(r, [0, .3, .7, 1], [.55, .42, -.10, -.72 - .35 * max(0, np.cos(a)) ** 2 - .3 * max(0, -np.cos(a)) ** 2]); q = c + np.array([d[0] * lx, y, d[2] * lz]); e, k = alb.query(q); s = busto[k]; h = .24 + .46 * np.sin(np.pi * min(1, r * 1.05 + .08)) * (.55 + .75 * n1[i, j]); P[i, j] = PELLE[s] * .55 + q * .45 + N_PELLE[s] * h * .85 + np.array([0, .04, 0]); W[i, j] = [(a / 2 / np.pi * 1.) % 1, 1 - r]
    for _ in range(1): P = (np.roll(P, 1, 1) + P * 2 + np.roll(P, -1, 1)) / 4
    p, uv, F = griglia(P, W, True); im = pelo(512); al = np.full((512, 512), 255, 'u1'); g = np.random.default_rng(9)
    for x in range(0, 512, 5): h = int(g.uniform(8, 60)); cv2.fillConvexPoly(al, np.array([[x - 3, 512], [x + 9, 512], [x + 3, 512 - h]]), 0)
    return lega(p, uv, F, M[:, O16['busto']] > .5, None, np.dstack([im, al]))


def tabarro(parti=((0, 1), (1, -1))):
    """stoffa davanti e dietro, stretta in vita, aperta sui fianchi: la porta chi ha un giuramento"""
    pz, pesi = [], []; vita = J['busto'][1] - .05; su = J['testa'][1] - .62; giu = J['gambaS'][1] + .15; M = U.pesi16()[:13380]; tronco = np.where(M[:, [O16['busto'], O16['bacino']]].sum(1) > .85)[0]
    for v, s in parti:
        R, C = 20, 11; P = np.zeros((R, C, 3)); W = np.zeros((R, C, 2)); q = np.zeros((R, C, 16)); lato = tronco[(N_PELLE[tronco, 2] * s > .15)]; alb = cKDTree(PELLE[lato][:, :2])
        for i in range(R):
            r = i / (R - 1); y = su + (giu - su) * r; largo = np.interp(y, [giu, vita - .4, vita, su - .6, su], [1.30, 1.12, 1.0, 1.05, .82])
            for j in range(C):
                t = j / (C - 1) * 2 - 1; x = t * largo; yy = max(y, vita - .9); k = alb.query([x * .95, yy], 5)[1]; z = (PELLE[lato[k]][:, 2] * s).max() + (.30 if y > vita + .3 or y < vita - .3 else .26); z = max(z, .98 if s > 0 else 1.0) if y < vita - .3 else z; z += (.05 * np.cos(t * 9) + .10) * np.clip((vita - y) / 2, 0, 1); P[i, j] = [x, y, z * s]; P[i, j, 2] += s * sopra(P[i, j][None], np.array([[0, 0, float(s)]]), .16, .42)[0]; W[i, j] = [(v + .5 + t * .5 * .96) / 2, 1 - r]; g = np.clip((vita - .5 - y) / 1.6, 0, 1) * .8; k = .5 + t * .5; q[i, j, O16['cosciaS']] = g * k; q[i, j, O16['cosciaD']] = g * (1 - k); b = np.clip((y - vita) / .9 + .5, 0, 1); q[i, j, O16['busto']] = (1 - g) * b; q[i, j, O16['bacino']] = (1 - g) * (1 - b)
        Z = P[..., 2] * s
        for _ in range(3): Q = np.pad(Z, 1, mode='edge'); Z = np.maximum(Z, (Q[:-2, 1:-1] + Q[2:, 1:-1] + Q[1:-1, :-2] + Q[1:-1, 2:]) / 4)
        P[..., 2] = Z * s; p, uv, F = griglia(P, W); F = F if s > 0 else [f[::-1] for f in F]; pz.append((p, uv, F)); pesi.append(q.reshape(-1, 16))
    im = np.concatenate([cv2.resize(stoffa(1024, .05, 2.5, 21 + k, True), (256, 512), interpolation=cv2.INTER_AREA) for k in (0, 1)], 1)
    # la cintura in vita
    f = (su - vita) / (su - giu); y0 = int(f * 512) - 10; im[y0:y0 + 22] = np.uint8(np.array([70, 48, 32]) * (.8 + .4 * np.sin(np.linspace(0, np.pi, 22)))[:, None, None]); im[y0 - 2:y0 + 24, 112:144] = [168, 150, 112]; im[y0 + 4:y0 + 18, 119:137] = [60, 44, 30]
    P, UV, F = unisci(pz); return lega(P, UV, F, None, np.concatenate(pesi), im)


def tubo(a, b, r0, r1, n=10, uv=(0, 0, 1, 1), passi=2):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.linalg.norm(b - a); f = np.cross(u, [0, 0, 1.]) if abs(u[2]) < .9 else np.cross(u, [1., 0, 0]); f /= np.linalg.norm(f); g = np.cross(u, f); T = np.linspace(0, 2 * np.pi, n, endpoint=False); R = np.linspace(0, 1, passi)
    P = np.array([[a + (b - a) * r + (f * np.cos(t) + g * np.sin(t)) * (r0 + (r1 - r0) * r) for t in T] for r in R]); W = np.array([[[t / (2 * np.pi), r] for t in T] for r in R]); p, q, F = griglia(P, W, True); q = np.array([uv[0], uv[1]]) + q * [uv[2] - uv[0], uv[3] - uv[1]]; return p, q, F


def rigido(pz, pesi, quadro):
    P, UV, F = unisci(pz); q = np.zeros((len(P), 16))
    for n, w in pesi.items(): q[:, O16[n]] = w
    return lega(P, UV, F, U.pesi16()[:13380][:, [O16[n] for n in pesi]].sum(1) > .5, q, quadro)


def cuoio(lato=256, seme=11): return np.uint8(np.clip((88 + 12 * rumore(lato, 14, seme) + 7 * rumore(lato, 90, seme + 1, 2))[..., None] * np.array([1.05, .76, .52]), 0, 255))


def faretra():
    c = np.array([0, J['busto'][1] + 1.0, -2.62]); u = np.array([-.42, .90, -.04]); u /= np.linalg.norm(u); a, b = c - u * 1.5, c + u * 1.35; g = np.random.default_rng(2); pz = [tubo(a, b, .30, .40, 12, (0, 0, .5, 1)), tubo(b - u * .02, b - u * .25, .40, .02, 12, (.76, .02, .98, .2)), tubo(b - u * .16, b + u * .03, .425, .435, 12, (.52, .0, .74, .25)), tubo(a + u * .5, a + u * .7, .335, .345, 12, (.52, .0, .74, .25)), tubo(a, a - u * .06, .30, .05, 12, (.52, 0, .74, .2))]
    for k in range(7): o = np.r_[g.uniform(-.2, .2, 2), 0]; f = b + np.array([o[0], 0, o[1]]) - u * .2; e = f + u * g.uniform(.75, .95) + np.r_[g.uniform(-.06, .06, 2), 0]; pz.append(tubo(f, e, .022, .022, 4, (.52, .3, .6, .5))); pz.append(tubo(e - u * .36, e - u * .04, .10, .07, 3, (.65, .55, .98, .95)))
    # tracolla sul petto
    M = U.pesi16()[:13380]; busto = np.where(M[:, O16['busto']] > .6)[0]; im = cuoio(); im[:64, 133:190] = np.uint8(cuoio(256, 5)[:64, 133:190] * .55); im[60:180, 133:155] = [150, 122, 84]; q = np.uint8(np.clip(150 + 26 * rumore(256, 60, 8, 2), 0, 255)); im[10:115, 166:254] = (q[10:115, 166:254, None] * np.array([.9, .86, .8])).astype('u1'); im[200:, 194:] = 20
    return rigido(pz, dict(busto=1.), im)


def tracolla():
    """cinghia di cuoio dalla spalla al fianco, con le fibbie"""
    M = U.pesi16()[:13380]; tr = np.where(M[:, [O16['busto'], O16['bacino']]].sum(1) > .7)[0]; T = np.linspace(0, 2 * np.pi, 40, endpoint=False); P = np.zeros((3, 40, 3)); c = np.array([0, J['busto'][1] + 1.0, .1]); alb = cKDTree(PELLE[tr])
    n = np.array([.62, .78, 0.]); f = np.array([.78, -.62, 0.])
    for j, t in enumerate(T):
        d = f * np.cos(t) + np.array([0, 0, 1.]) * np.sin(t); v = PELLE[tr] - c; av = v @ d; lat = np.linalg.norm(v - np.outer(av, d), axis=1); m = lat < .28; r = av[m].max() if m.any() else 1.2
        for i in range(3): P[i, j] = c + d * (r + .23) + n * (i - 1) * .13
    for _ in range(2): P = (np.roll(P, 1, 1) + P * 2 + np.roll(P, -1, 1)) / 4
    W = np.array([[[j / 40, i / 2] for j in range(40)] for i in range(3)]); im = np.uint8(cuoio(128, 7) * .9); im[:10] = im[:10] // 2; im[-10:] = im[-10:] // 2
    for x in range(8, 128, 16): cv2.circle(im, (x, 64), 5, (150, 138, 110), -1, cv2.LINE_AA)
    p, uv, F = griglia(P, W, True); return lega(p, uv, F, M[:, [O16['busto'], O16['bacino']]].sum(1) > .7, None, im)


def scatola(c, m, uv, ru=0.):
    c, m = np.array(c, float), np.array(m, float) / 2; R = U.rot(np.array([0, 1., 0]), ru); P, W, F = [], [], []; x0, y0, x1, y1 = uv
    for a in range(3):
        for s in (-1, 1):
            b, d = (a + 1) % 3, (a + 2) % 3; k = len(P)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): v = np.zeros(3); v[a] = s; v[b] = i; v[d] = j; P.append(c + R @ (v * m)); W.append([x0 + (x1 - x0) * (i + 1) / 2, y0 + (y1 - y0) * (j + 1) / 2])
            q = [(k + t, k + t) for t in range(4)]; F.append(q if s > 0 else q[::-1])
    return np.array(P), np.array(W), F


def cintura():
    """borse e un libro appesi in vita: chi viaggia con i suoi strumenti"""
    y = J['bacino'][1] + .25; M = U.pesi16()[:13380]; pz = []; tr = M[:, [O16['busto'], O16['bacino'], O16['cosciaS'], O16['cosciaD']]].sum(1) > .9
    for x, ru, m, uv in ((1.42, 1.15, (.62, .80, .26), (.02, .02, .48, .98)), (-1.40, -1.1, (.46, .46, .30), (.52, .02, .98, .48)), (-1.05, -.5, (.34, .40, .26), (.52, .02, .98, .48))): v = PELLE[tr & (np.abs(PELLE[:, 1] - y) < .3) & (np.sign(PELLE[:, 0]) == np.sign(x))]; d = np.array([np.sin(ru), 0, np.cos(ru)]); r = (v @ d).max() + .34; pz.append(scatola(np.array([0, y - .15, 0]) + d * r, m, uv, ru))
    im = cuoio(256, 13); im[6:250, 5:122] = np.uint8(im[6:250, 5:122] * np.array([.62, .55, .75])); cv2.rectangle(im, (14, 16), (112, 238), (140, 118, 78), 3); cv2.circle(im, (63, 126), 22, (140, 118, 78), 3); im[100:125, 134:250] = im[100:125, 134:250] // 2; cv2.circle(im, (192, 190), 8, (160, 146, 110), -1)
    return rigido(pz, dict(bacino=1.), im)


def fusciacca():
    """fascia di stoffa stretta in vita, col nodo e due capi che pendono"""
    M = U.pesi16()[:13380]; tr = np.where(M[:, [O16['busto'], O16['bacino'], O16['cosciaS'], O16['cosciaD']]].sum(1) > .9)[0]; n = 36; T = np.linspace(0, 2 * np.pi, n, endpoint=False); y0 = J['bacino'][1] + .55; P = np.zeros((6, n, 3)); q = PELLE[tr]
    for i in range(6):
        y = y0 + .62 - i * .21; f = q[np.abs(q[:, 1] - y) < .2]; c = np.array([0, y, (f[:, 2].max() + f[:, 2].min()) / 2]); a = np.arctan2(f[:, 0], f[:, 2] - c[2])
        for j, t in enumerate(T): d = np.array([np.sin(t), 0, np.cos(t)]); m = np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .2; P[i, j] = c + d * (((f[m] - c) @ d).max() + .19 + .05 * np.sin(i * 2.6 + 1.5 * np.sin(t * 2)))
    for _ in range(2): P = (np.roll(P, 1, 1) + 2 * P + np.roll(P, -1, 1)) / 4
    W = np.array([[[j / n, .55 + .45 * (1 - i / 5)] for j in range(n)] for i in range(6)]); pz = [griglia(P, W, True)]; davanti = P[3, int(n * .06)]
    for dx, l in ((-.10, 1.9), (.16, 1.5)): R = 7; G = np.array([[davanti + [dx + (k - .5) * .34 * (1 + .3 * r / 6), -l * r / 6, .10 + .10 * r / 6 + .03 * np.sin(r + k * 2)] for k in (0, .5, 1)] for r in range(R)]); pz.append(griglia(G, np.array([[[.1 + .3 * k, .5 - .48 * r / 6] for k in (0, .5, 1)] for r in range(R)])))
    pz.append(scatola(davanti + [.02, 0, .12], (.42, .34, .26), (.3, .6, .5, .9), .2)); im = stoffa(256, .0, 5, 31); y, x = np.mgrid[0:256, 0:256] / 256.; im[:118] = np.uint8(np.clip(im[:118] * (1 + .28 * np.sin(y[:118, :, None] * 62 + 3 * np.sin(x[:118, :, None] * 9))), 0, 255))
    P, UV, F = unisci(pz); w = np.zeros((len(P), 16)); g = np.clip((y0 - .7 - P[:, 1]) / 1.5, 0, 1) * .6; w[:, O16['bacino']] = 1 - g; w[:, O16['cosciaS']] = w[:, O16['cosciaD']] = g / 2; return lega(P, UV, F, M[:, [O16['busto'], O16['bacino']]].sum(1) > .9, w, im)


NOSTRI = {
    'fusciacca': (fusciacca, 256),
    'pettorale': (pettorale, 512), 'spallacci': (spallacci, 512), 'schinieri': (lambda: fascia('gamba', .02, .74, .30, piastra(256, [((0, .08), (1, .08), .03), ((0, .92), (1, .92), .03), ((0, .2), (1, .2), .02)], [(x, .86, .015) for x in (.3, .4, .6, .7)], .5), -.05), 256), 'bracciali': (lambda: fascia('avamb', .28, .86, .26, piastra(256, [((0, .07), (1, .07), .03), ((0, .93), (1, .93), .03), ((0, .5), (1, .5), .02)], [(x, .8, .015) for x in np.linspace(.1, .9, 7)], .5)), 256),
    'mantello_lungo': (lambda: mantello(J['piedeS'][1] + .75, 'l'), 512), 'mantello_corto': (lambda: mantello(J['cosciaS'][1] - 1.2, 'c'), 512), 'pelliccia': (pelliccia, 512), 'tabarro': (tabarro, 512), 'tabarro_davanti': (lambda: tabarro(((0, 1),)), 512),  'faretra': (faretra, 256), 'tracolla': (tracolla, 128), 'cintura': (cintura, 256),
}
