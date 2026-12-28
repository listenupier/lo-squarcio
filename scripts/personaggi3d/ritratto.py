"""una testa intera presa da un volto dipinto: la forma si adatta al dipinto, la pelle e' il dipinto stesso, i capelli sono massa piena (niente lamine trasparenti).
   Prende il posto della testa del corpo come fa la testa del dragonide; collo e ossa restano quelli: i punti del bordo del collo non si muovono.
   Una vista sola (di tre quarti) si specchia; con piu' viste allineate (fronte, sinistra, destra) ognuna colora la parte che vede meglio.
   Misure in decimetri, come umano.py."""
import functools, os
import cv2
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
import umano as U
from razze import RAZZE, DONNA

QUI = os.path.dirname(os.path.abspath(__file__))
L = 1024
# isola della testa nell'immagine di MakeHuman: girata di un quarto e ingrandita (le righe 0-560 della nostra), sotto restano occhi e ciocche
UX, UY, UK = .632, .172, 1 / .690
CORPO_N = 13380


def corpo(razza, donna):
    r = RAZZE[razza]; m = lambda k: r[k] + (DONNA[k] if donna else 0)
    return U.proporzioni(U.corpo(donna, m('muscoli'), m('massa'), .5, r.get('vecchio', 0), r.get('popoli'), r['det']), r.get('lungo'), r.get('grosso'))


def tri(F): F = np.array(F); return np.r_[F[:, [0, 1, 2]], F[:, [0, 2, 3]]]


def normali(P, T):
    n = np.zeros_like(P); m = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], m)
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)


def raster(xy, T, w, h, z=None, oltre=0.):
    """triangolo e coordinate interne di ogni punto dell'immagine; con z vince il piu' vicino all'occhio"""
    I = np.full((h, w), -1); B = np.zeros((h, w, 3), 'f4'); Zb = np.full((h, w), -1e9)
    for t, (a, b, c) in enumerate(T):
        p, q, r = xy[a], xy[b], xy[c]; d = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])
        if abs(d) < 1e-9: continue
        x0, x1 = max(int(min(p[0], q[0], r[0])) - 1, 0), min(int(max(p[0], q[0], r[0])) + 3, w); y0, y1 = max(int(min(p[1], q[1], r[1])) - 1, 0), min(int(max(p[1], q[1], r[1])) + 3, h)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); v = ((X - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (Y - p[1])) / d; u = ((q[0] - p[0]) * (Y - p[1]) - (X - p[0]) * (q[1] - p[1])) / d; s = 1 - u - v
        ok = (v >= -oltre) & (u >= -oltre) & (s >= -oltre)
        if z is not None: zz = s * z[a] + v * z[b] + u * z[c]; ok &= zz > Zb[y0:y1, x0:x1]; Zb[y0:y1, x0:x1][ok] = zz[ok]
        elif oltre: dentro = (v >= 0) & (u >= 0) & (s >= 0); ok &= dentro | (I[y0:y1, x0:x1] < 0)
        I[y0:y1, x0:x1][ok] = t; B[y0:y1, x0:x1][ok] = np.dstack([s, v, u])[ok]
    return I, B, Zb


def camera(az, el, giro=0.):
    a, e, g = np.radians([az, el, giro]); d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); x = np.cross([0, 1, 0], d); x /= np.linalg.norm(x); y = np.cross(d, x); c, s = np.cos(g), np.sin(g)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]) @ np.array([x, y, d])


def tira(S, V, X, raggio=1.1, liscio=.02):
    k = lambda a, b: np.exp(-(np.linalg.norm(a[:, None] - b[None], axis=2) / raggio) ** 2 * 1.2)
    return k(X, S) @ np.linalg.solve(k(S, S) + liscio * np.eye(len(S)), V)


def campiona(a, xy): # a righe da mille: OpenCV non accetta liste piu' lunghe di 32 mila
    n = len(xy); m = np.pad(xy.astype('f4'), ((0, -n % 1000), (0, 0))).reshape(-1, 1000, 2); o = cv2.remap(a, m[..., 0], m[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return o.reshape(-1, *a.shape[2:])[:n]


class Vista:
    """un dipinto: file, ritaglio (x, y, lato), punto di vista di partenza e coppie di punti (dove sta sulla maglia vista da li', dove sta nel ritaglio, sta sulla mezzeria?)"""

    def __init__(s, P, T, file, ritaglio, verso, coppie, sola=True):
        a = cv2.imread(file, cv2.IMREAD_UNCHANGED); x, y, l = ritaglio; a = a[y:y + l, x:x + l]
        if a.shape[2] == 3: a = np.dstack([a, np.full(a.shape[:2], 255, 'u1')])
        a = cv2.resize(a, (1000, 1000), interpolation=cv2.INTER_CUBIC); s.alfa = a[..., 3].astype('f4') / 255
        s.foto = cv2.bilateralFilter(a[..., :3], 0, 16, 7)[..., ::-1].astype('f4'); s.foto = s.foto + .7 * (s.foto - cv2.GaussianBlur(s.foto, (0, 0), 9)); s.foto = np.clip(s.foto, 14, 255) # via i quadretti dell'ingrandimento, poi un filo di nitidezza
        top = P[:CORPO_N, 1].max(); s.C = np.array([0, top - 1.3, .6]); R0 = camera(*verso); Q = (P - s.C) @ R0.T; xy = np.c_[500 + Q[:, 0] * 300, 500 - Q[:, 1] * 300]; I, _, _ = raster(xy, T, 1000, 1000, Q[:, 2])
        vis = np.unique(T[np.unique(I[I >= 0])]); mez = vis[np.abs(P[vis, 0]) < .012]; ta, tm = cKDTree(xy[vis]), cKDTree(xy[mez]); ids = np.array([mez[tm.query(a)[1]] if m else vis[ta.query(a)[1]] for a, _, m in coppie]); D = np.array([b for _, b, _ in coppie], float); X = P[ids] - s.C

        def scarto(p): q = X @ camera(*p[:3]).T; return np.r_[(np.c_[p[4] + q[:, 0] * p[3], p[5] - q[:, 1] * p[3]] - D).ravel() / 10, p[2] / 20]
        s.p = min((least_squares(scarto, [az, el, 0, 300, 500, 500], loss='soft_l1') for az in (verso[0] - 15, verso[0] + 5) for el in (verso[1] + 8, verso[1] - 17)), key=lambda r: r.cost).x; s.R = camera(*s.p[:3])
        res = -scarto(s.p)[:-1].reshape(-1, 2) * 10 / s.p[3] * [1, -1]; s.S, s.V = [], []
        for i, (_, _, m) in enumerate(coppie):
            A = s.R[:2].copy()
            if m: A[:, 0] = 0
            d = np.linalg.pinv(A, rcond=.05) @ res[i]; q = P[ids[i]]
            if m: q = q * [0, 1, 1]
            s.S.append(q); s.V.append(d)
            if not m and sola: s.S.append(q * [-1, 1, 1]); s.V.append(d * [-1, 1, 1])
        s.S, s.V = np.array(s.S), np.array(s.V)

    def pixel(s, X): q = (X - s.C) @ s.R.T; return np.c_[s.p[4] + q[:, 0] * s.p[3], s.p[5] - q[:, 1] * s.p[3]], q[:, 2]

    def colore(s, X, N, Zb):
        """colore, e quanto fidarsi: visto di fronte, non coperto, dentro la figura"""
        xy, z = s.pixel(X); pr = lambda a: campiona(a, xy)
        f = N @ s.R[2]; return pr(s.foto), np.clip((f - .12) / .35, 0, 1) * (pr(Zb.astype('f4')) - z < .10) * np.clip((pr(cv2.erode(s.alfa, np.ones((13, 13)))) - .6) / .4, 0, 1)


def rumore3(X, passo, seme, giri=3):
    """rumore liscio nello spazio, uguale da ogni lato delle cuciture"""
    from scipy.ndimage import map_coordinates
    g = np.random.default_rng(seme).random((32, 32, 32)).astype('f4'); o = 0; k = 1.
    for i in range(giri): o = o + k * map_coordinates(g, ((X / passo * 2 ** i + 7.3 * i) % 32).T, order=1, mode='grid-wrap'); k *= .55
    return (o - o.mean()) / (o.std() + 1e-6)
