"""la testa del dragonide: un pezzo solo che prende il posto della testa umana (cranio, muso, mandibola, collo, corna, cresta, denti, occhi).
   Misure in decimetri sul corpo di riferimento di nostri.py. Tutto e' legato agli stessi tre punti: resta rigido su ogni corpo."""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from scipy.spatial import cKDTree
import nostri as N
from immagini import rumore

L = 1024 # immagine: scaglie sopra (v 0,38-1), corno, denti, occhi, buio sotto


def zona(u, v, nome): # rettangoli dell'immagine, v dal basso
    x0, y0, x1, y1 = dict(pelle=(0, .40, 1, 1), corno=(0, .20, .5, .38), denti=(.52, .20, .62, .38), occhio=(.65, .20, .83, .38), buio=(.85, .22, .98, .36), piastre=(0, 0, 1, .18))[nome]
    return np.c_[x0 + (x1 - x0) * np.clip(u, .004, .996), y0 + (y1 - y0) * np.clip(v, .006, .994)]


def anelli(C, nome, giro=None):
    """C[r][c] punti di anelli chiusi -> pezzo"""
    R, n = C.shape[:2]; W = np.zeros((R, n, 2)); U_ = np.arange(n) / n
    p, uv, F = N.griglia(C, np.dstack([np.tile(U_, (R, 1)), np.tile(np.linspace(0, 1, R)[:, None], (1, n))]), True); return p, zona(uv[:, 0], uv[:, 1], nome), F


def loft(z, largo, su, giu, n=30, quadro=2.3, rilievo=None):
    """sezioni lungo z: mezza larghezza, quota alta e bassa; quadro = quanto e' squadrata la sezione"""
    T = np.linspace(0, 2 * np.pi, n, endpoint=False) + np.pi # la cucitura sta sotto
    P = np.zeros((len(z), n, 3)); c, s = np.cos(T), np.sin(T); r = (np.abs(c) ** quadro + np.abs(s) ** quadro) ** (-1 / quadro)
    for i, zz in enumerate(z):
        m, h = (su[i] + giu[i]) / 2, (su[i] - giu[i]) / 2; P[i, :, 0] = s * r * largo[i]; P[i, :, 1] = m + c * r * h; P[i, :, 2] = zz
    if rilievo is not None: P = rilievo(P, T)
    chiudi = lambda a, dz: np.repeat(a.mean(0, keepdims=True), n, 0) + [0, 0, dz] # punte chiuse
    return np.concatenate([chiudi(P[0], -.03)[None], P, chiudi(P[-1], .04)[None]])


def corno(punti, raggi, n=9, passi=13, nome='corno', piatto=1.):
    q = np.linspace(0, 1, len(punti)); f = Pc(q, np.array(punti, float)); g = Pc(q, raggi); t = np.linspace(0, 1, passi); C = f(t); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; T = np.linspace(0, 2 * np.pi, n, endpoint=False); a = np.cross(D[0], [0, 1., 0]); a = a if np.linalg.norm(a) > 1e-3 else np.array([1., 0, 0]); a /= np.linalg.norm(a); O = []
    for k in range(passi): a = a - D[k] * (a @ D[k]); a /= np.linalg.norm(a); b = np.cross(D[k], a); O.append(C[k] + (np.cos(T)[:, None] * a + np.sin(T)[:, None] * b * piatto) * max(g(t[k]), .004))
    return anelli(np.array(O), nome)


def immagine():
    im = np.zeros((L, L, 3), 'f4'); a, b = 0, int(.60 * L); H = b - a # le righe vanno dall'alto: v=1 e' la riga 0
    g = np.random.default_rng(4); y, x = np.mgrid[0:H, 0:L].astype('f4'); lungo = 1 - y / H # 0 collo/nuca, 1 punta del muso
    semi = np.c_[g.uniform(0, L, 5200), g.uniform(0, H, 5200)]; giro = np.r_[semi, semi + [L, 0], semi - [L, 0]]; tr = cKDTree(giro * [1, 1.35]); d, i = tr.query(np.c_[x.ravel(), y.ravel() * 1.35], k=2); i = i[:, 0] % len(semi)
    solco = np.clip((d[:, 1] - d[:, 0]) / 5.5, 0, 1).reshape(H, L); tono = (.86 + .28 * g.random(len(semi)))[i].reshape(H, L)
    s = np.abs(x / L - .5) * 2 # 0 in cima alla testa, 1 sotto la gola (la cucitura)
    base = np.array([112, 98, 70], 'f4') * (1 - s[..., None] * .0) + np.clip((s - .62) / .3, 0, 1)[..., None] * np.array([62, 52, 34], 'f4') - np.clip((.30 - s) / .3, 0, 1)[..., None] * np.array([40, 38, 28], 'f4')
    macchie = 1 + .10 * cv2.resize(rumore(512, 7, 3), (L, H)); h = cv2.GaussianBlur((solco * (.6 + .4 * tono)).astype('f4'), (0, 0), .8)
    im[a:b] = N.rilievo(h, base * (tono * macchie * (.66 + .34 * solco))[..., None] * 1.12, .38)
    r = slice(int(.62 * L), int(.80 * L)); hh = .18 * L; yy = np.arange(int(.62 * L), int(.80 * L)); t = 1 - (yy - .62 * L) / hh # 0 base, 1 punta
    cor = (74 + 62 * t[:, None] + 20 * np.sin(t[:, None] * 95 + np.sin(np.arange(512) / 512 * 6.28 * 3)[None] * .8)) * (1 + .07 * rumore(512, 40, 8)[:len(yy)]); im[r, :512] = cor[..., None] * np.array([1.0, .90, .74])
    im[r, 512:int(.63 * L)] = (150 + 62 * t[:, None])[..., None] * np.array([1., .95, .80])
    cx, cy, ra = .74 * L, .71 * L, .09 * L; Y, X = np.mgrid[0:L, 0:L].astype('f4'); q = np.hypot(X - cx, Y - cy) / ra; o = (X > .64 * L) & (X < .84 * L) & (Y > .61 * L) & (Y < .81 * L)
    ir = np.array([214, 150, 44], 'f4')[None, None] * (1.05 - .55 * np.clip(q / .62, 0, 1))[..., None] * (1 + .16 * np.sin(np.arctan2(Y - cy, X - cx) * 34))[..., None]; ir[q > .62] = [44, 34, 22]; ir[(np.abs(X - cx) / (ra * .10)) ** 1 + (np.abs(Y - cy) / (ra * .52)) ** 2 < 1] = [10, 8, 6]; lu = np.hypot(X - cx + ra * .2, Y - cy + ra * .25) < ra * .09; ir[lu] = [240, 236, 220]; im[o] = ir[o]
    im[(X > .84 * L) & (Y > .61 * L) & (Y < .81 * L)] = [22, 13, 11]
    # piastre del ventre e della cresta
    k = slice(int(.82 * L), L); im[k] = (np.array([128, 108, 76], 'f4')) * (.8 + .3 * np.abs(np.sin(np.arange(int(.82 * L), L) / 11.))[:, None, None])
    return np.uint8(np.clip(im, 0, 255))


def testa():
    pz = []; ly = lambda z, k: Pc(*zip(*k))(z)
    # cranio e mascella alta
    z = np.r_[np.linspace(-.62, .3, 9), np.linspace(.42, 2.78, 25)]
    largo = ly(z, [(-.62, .18), (-.40, .62), (.05, .90), (.45, .98), (.85, .86), (1.25, .62), (1.8, .50), (2.35, .50), (2.62, .40), (2.78, .16)]); su = ly(z, [(-.62, 8.72), (-.35, 9.02), (.1, 9.20), (.6, 9.18), (1.0, 9.02), (1.35, 8.72), (1.9, 8.56), (2.35, 8.58), (2.62, 8.48), (2.78, 8.28)]); giu = ly(z, [(-.62, 8.40), (-.3, 8.05), (.3, 7.98), (.9, 8.04), (1.4, 8.00), (2.0, 8.04), (2.5, 8.00), (2.78, 8.10)])

    def rilievo(P, T):
        a = np.abs(((T + np.pi) % (2 * np.pi)) - np.pi); Z = P[:, :, 2] # a = 0 in cima
        g = lambda c, s, q, w: np.exp(-((Z - c) / s) ** 2 - ((a[None] - q) / w) ** 2); C = P.mean(1, keepdims=True); d = P - C; d[..., 2] = 0; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9
        h = .20 * g(.92, .34, .80, .26) - .17 * g(1.12, .20, 1.22, .24) + .13 * g(.45, .35, 1.55, .35) + .10 * g(2.42, .13, .75, .28) - .06 * g(1.75, .4, 1.15, .3) + .05 * np.exp(-(a[None] / .10) ** 2) * (Z > .4) + .05 * g(2.0, .7, 1.85, .16)
        return P + d * h[..., None]
    P = loft(z, largo, su, giu, 36, 2.5, rilievo); pz.append(anelli(P, 'pelle'))
    # mandibola: appena dentro la mascella, cosi' la bocca e' una fessura
    z = np.linspace(-.15, 2.60, 20); mand = loft(z, ly(z, [(-.15, .50), (.2, .84), (.7, .78), (1.3, .52), (2.0, .41), (2.42, .36), (2.60, .12)]), ly(z, [(-.15, 8.2), (.6, 8.06), (1.4, 7.96), (2.2, 7.97), (2.60, 7.98)]), ly(z, [(-.15, 7.75), (.2, 7.52), (.8, 7.52), (1.5, 7.62), (2.3, 7.66), (2.60, 7.86)]), 28, 2.5); p, uv, F = anelli(mand, 'pelle'); pz.append((p, uv, F))
    # fauci: buio fra le due
    z = np.linspace(.35, 2.55, 8); pz.append(anelli(loft(z, ly(z, [(.35, .80), (1.3, .50), (2.2, .42), (2.55, .14)]), z * 0 + 8.06, z * 0 + 7.92, 12), 'buio'))
    # collo, piu' grosso davanti, con la gola
    y = np.linspace(6.75, 8.55, 11); T = np.linspace(0, 2 * np.pi, 30, endpoint=False) + np.pi; r = ly(y, [(6.75, .92), (7.2, .74), (7.8, .74), (8.55, .62)]); cz = ly(y, [(6.75, .02), (7.2, .08), (7.8, .16), (8.55, .10)])
    P = np.array([[[np.sin(t) * r[i], y[i], cz[i] + np.cos(t + np.pi) * r[i] * 1.0] for t in T] for i in range(11)]); p, uv, F = anelli(P, 'pelle'); uv[:, 1] = .40 + (uv[:, 1] - .40) * .45; pz.append((p, uv, [f for f in F]))
    for s in (1, -1):
        V = lambda *q: [(x * s, a, b) for x, a, b in q]
        pz.append(corno(V((.52, 8.98, .55), (.74, 9.30, .05), (.92, 9.52, -.62), (.98, 9.50, -1.30), (.90, 9.66, -1.85)), [.215, .20, .155, .10, .008], 10, 18))
        pz.append(corno(V((.84, 8.62, .30), (1.08, 8.68, -.15), (1.22, 8.58, -.62), (1.26, 8.66, -.98)), [.135, .115, .07, .006], 8, 11))
        pz.append(corno(V((.84, 8.02, .25), (1.02, 7.90, -.08), (1.10, 7.82, -.45)), [.11, .08, .006], 7, 7))
        pz.append(corno(V((.60, 8.80, 1.36), (.70, 8.90, 1.10), (.80, 9.02, .72), (.86, 9.12, .44)), [.05, .085, .075, .006], 7, 7)) # sopracciglio
        # occhio
        q = np.linspace(0, np.pi / 2, 5); T2 = np.linspace(0, 2 * np.pi, 14, endpoint=False); n = np.array([s * .86, .16, .48]); n /= np.linalg.norm(n); av = np.array([0, 1., 0]) - n * n[1]; av /= np.linalg.norm(av); la = np.cross(av, n); c = np.array([s * .555, 8.63, 1.13])
        P = np.array([[c + n * .14 * np.cos(e) + (la * np.cos(t) + av * np.sin(t)) * .15 * np.sin(e) for t in T2] for e in q[::-1]]); uv = np.array([[[.74 + .088 * np.sin(e) * np.cos(t), .29 + .088 * np.sin(e) * np.sin(t)] for t in T2] for e in q[::-1]]); p, w, F = N.griglia(P, uv, True)
        w = np.array([uv.reshape(-1, 2)[(k // 15) * 14 + (k % 15) % 14] for k in range(len(w))]); pz.append((p, w, F))
        # narice
        pz.append(corno(V((.20, 8.44, 2.56), (.27, 8.50, 2.66)), [.075, .055], 8, 3, 'buio'))
        for k, zz in enumerate(np.r_[np.linspace(1.15, 2.35, 8), 2.52]): # denti
            x = float(ly(np.array([zz]), [(1.15, .585), (1.8, .475), (2.35, .465), (2.55, .37)])[0]); lun = .20 if k in (6, 7) else .12; pz.append(corno(V((x, 8.09, zz), (x * 1.02, 8.09 - lun * .6, zz + .01), (x * .98, 8.07 - lun, zz - .02)), [.042, .03, .004], 5, 4, 'denti'))
    # cresta dalla fronte alla nuca e giu' per il collo
    for k, (yy, zz, h) in enumerate(((9.20, .55, .20), (9.24, .20, .28), (9.18, -.16, .34), (8.98, -.46, .34), (8.62, -.62, .32), (8.18, -.66, .28), (7.74, -.62, .24), (7.32, -.62, .20))):
        a = np.interp(zz, [-.66, .55], [2.75, 1.75]) if yy > 8.5 else 2.85; u = np.array([0, np.sin(a), np.cos(a)]); o = np.array([0, yy, zz]); pz.append(corno([o - u * .12, o + u * h * .5, o + u * h + [0, .05, -.10]], [.16, .11, .006], 6, 5, piatto=.42))
    P, UV, F = N.unisci(pz); v = N.PELLE; M = N.U.pesi16()[:13380]; te = np.where(M[:, N.O16['testa']] > .95)[0]; giu_ = P[:, 1] < 7.6
    tre = te[cKDTree(v[te]).query([[-.75, 8.5, .3], [.75, 8.5, .3], [0, 9.3, .4]])[1]]; W = np.tile([1 / 3] * 3, (len(P), 1)); q = np.zeros((len(P), 16)); b = np.clip((7.75 - P[:, 1]) / .8, 0, 1); b[P[:, 2] > .95] = 0; q[:, N.O16['testa']] = 1 - b; q[:, N.O16['busto']] = b
    via = set(np.where(((v[:, 1] > 7.12) | ((v[:, 1] > 6.75) & (v[:, 2] > .55))) & (np.abs(v[:, 0]) < 1.2) & (M[:, N.O16['testa']] > .02))[0].tolist())
    return dict(R=np.tile(tre, (len(P), 1)), W=W, O=P - v[tre].mean(0), S=N.S, togli=via, UV=UV, F=F, foto=None, pesi=q, quadro=immagine())
