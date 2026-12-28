"""pezzi per i popoli che non hanno un viso d'uomo: testa e coda della lucertola, zanne del bugbear, dischi alle tempie del ferrato.
   Le forme (loft, corno) e l'atlante sono quelli della testa del dragonide (drago.py). Misure in decimetri sul corpo di riferimento di nostri.py."""
import cv2
import numpy as np
from scipy.spatial import cKDTree
import nostri as N
import drago as D
from immagini import ferro_nudo

O, L16 = N.O16, len(N.U.OSSA16)


def _retta(z, k): return D.Pc(*zip(*k))(z)


def _testa(pz, quadro, sotto_y=7.12, largo=1.2):
    """la testa intera prende il posto di quella umana: rigida, e il collo sfuma nel busto. Stessi legami di drago.testa"""
    P, UV, F = N.unisci(pz); v = N.PELLE; M = N.U.pesi16()[:13380]; te = np.where(M[:, O['testa']] > .95)[0]
    tre = te[cKDTree(v[te]).query([[-.75, 8.5, .3], [.75, 8.5, .3], [0, 9.3, .4]])[1]]; W = np.tile([1 / 3] * 3, (len(P), 1)); q = np.zeros((len(P), L16))
    b = np.clip((7.75 - P[:, 1]) / .8, 0, 1); b[P[:, 2] > .95] = 0; q[:, O['testa']] = 1 - b; q[:, O['busto']] = b
    via = set(np.where(((v[:, 1] > sotto_y) | ((v[:, 1] > 6.75) & (v[:, 2] > .55))) & (np.abs(v[:, 0]) < largo) & (M[:, O['testa']] > .02))[0].tolist())
    return dict(R=np.tile(tre, (len(P), 1)), W=W, O=P - v[tre].mean(0), S=N.S, togli=via, UV=UV, F=F, foto=None, pesi=q, quadro=quadro)


def _occhio(c, n, raggio, fuori):
    """mezza sfera con l'iride dell'atlante; c = centro, n = dove guarda"""
    q = np.linspace(0, np.pi / 2, 5); T = np.linspace(0, 2 * np.pi, 14, endpoint=False); n = np.array(n, float); n /= np.linalg.norm(n)
    av = np.array([0, 1., 0]) - n * n[1]; av /= np.linalg.norm(av); la = np.cross(av, n)
    P = np.array([[c + n * fuori * np.cos(e) + (la * np.cos(t) + av * np.sin(t)) * raggio * np.sin(e) for t in T] for e in q[::-1]])
    uv = np.array([[[.74 + .088 * np.sin(e) * np.cos(t), .29 + .088 * np.sin(e) * np.sin(t)] for t in T] for e in q[::-1]]); p, w, F = N.griglia(P, uv, True)
    return p, np.array([uv.reshape(-1, 2)[(k // 15) * 14 + (k % 15) % 14] for k in range(len(w))]), F


def lucertola():
    """muso lungo e basso da coccodrillo, occhi in alto, niente corna: file di scudi appuntiti dalla nuca alle spalle"""
    pz = []; ly = _retta
    z = np.r_[np.linspace(-.62, .3, 9), np.linspace(.42, 3.22, 22)]
    largo = ly(z, [(-.62, .20), (-.40, .66), (.05, .92), (.45, .96), (.85, .84), (1.25, .62), (1.8, .47), (2.4, .39), (2.85, .42), (3.08, .36), (3.22, .15)])
    su = ly(z, [(-.62, 8.62), (-.35, 8.88), (.1, 9.02), (.6, 9.00), (1.0, 8.88), (1.4, 8.60), (2.0, 8.40), (2.6, 8.34), (2.9, 8.42), (3.08, 8.36), (3.22, 8.18)])
    giu = ly(z, [(-.62, 8.36), (-.3, 8.05), (.3, 7.96), (.9, 8.06), (1.4, 8.00), (2.0, 8.05), (2.7, 7.99), (3.0, 8.03), (3.22, 8.08)])

    def rilievo(P, T):
        a = np.abs(((T + np.pi) % (2 * np.pi)) - np.pi); Z = P[:, :, 2]; g = lambda c, s, q, w: np.exp(-((Z - c) / s) ** 2 - ((a[None] - q) / w) ** 2); C = P.mean(1, keepdims=True); d = P - C; d[..., 2] = 0; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9
        h = .24 * g(.92, .30, .62, .24) - .15 * g(1.10, .18, 1.10, .22) + .15 * g(.35, .38, 1.65, .40) + .11 * g(2.95, .13, .60, .30) - .05 * g(1.9, .5, 1.05, .3) + .04 * np.sin(Z * 7.5) * np.exp(-((a[None] - 1.75) / .22) ** 2) * (Z > 1.1) # il labbro ondeggia
        return P + d * h[..., None]
    pz.append(D.anelli(D.loft(z, largo, su, giu, 30, 2.4, rilievo), 'pelle'))
    z = np.linspace(-.15, 3.05, 14); pz.append(D.anelli(D.loft(z, ly(z, [(-.15, .52), (.2, .86), (.7, .78), (1.3, .53), (2.0, .39), (2.7, .33), (3.05, .12)]), ly(z, [(-.15, 8.2), (.6, 8.08), (1.4, 7.96), (2.2, 7.99), (3.05, 7.98)]), ly(z, [(-.15, 7.72), (.2, 7.50), (.8, 7.54), (1.5, 7.66), (2.5, 7.74), (3.05, 7.88)]), 20, 2.4), 'pelle'))
    z = np.linspace(.35, 2.95, 8); pz.append(D.anelli(D.loft(z, ly(z, [(.35, .80), (1.3, .50), (2.2, .38), (2.95, .14)]), z * 0 + 8.07, z * 0 + 7.93, 12), 'buio'))
    y = np.linspace(6.75, 8.55, 11); T = np.linspace(0, 2 * np.pi, 30, endpoint=False) + np.pi; r = ly(y, [(6.75, 1.02), (7.2, .88), (7.8, .84), (8.55, .66)]); cz = ly(y, [(6.75, -.02), (7.2, .04), (7.8, .14), (8.55, .10)])
    P = np.array([[[np.sin(t) * r[i], y[i], cz[i] + np.cos(t + np.pi) * r[i]] for t in T] for i in range(11)]); p, uv, F = D.anelli(P, 'pelle'); uv[:, 1] = .40 + (uv[:, 1] - .40) * .45; pz.append((p, uv, F))
    for s in (1, -1):
        pz.append(_occhio(np.array([s * .75, 8.80, 1.10]), [s * .82, .34, .46], .15, .15))
        pz.append(D.corno([(.16 * s, 8.40, 2.98), (.22 * s, 8.47, 3.06)], [.065, .045], 8, 3, 'buio'))
        for k, zz in enumerate(np.linspace(1.2, 3.0, 10)): # i denti sporgono anche a bocca chiusa: due piu' lunghi
            x = float(ly(np.array([zz]), [(1.2, .60), (1.8, .47), (2.4, .39), (2.85, .41), (3.05, .33)])[0]); lun = .20 if k in (3, 8) else .11; pz.append(D.corno([(x * s, 8.09, zz), (x * 1.04 * s, 8.09 - lun * .6, zz + .01), (x * .99 * s, 8.07 - lun, zz - .02)], [.038, .028, .004], 4, 3, 'denti'))
    # scudi della nuca: cinque file, le piu' alte al centro
    for yy, zz, h in ((9.02, .30, .13), (8.98, -.02, .18), (8.80, -.34, .22), (8.48, -.58, .25), (8.10, -.70, .25), (7.70, -.78, .24), (7.30, -.88, .22), (6.96, -.98, .18)):
        for x, k in ((0, 1.), (.26, .85), (-.26, .85), (.50, .6), (-.50, .6)):
            u = np.array([x * 1.1, max(0, yy - 8.3) * 1.2, -.75]); u = u / np.linalg.norm(u); o = np.array([x, yy - abs(x) * .12, zz + abs(x) ** 2 * .75]); pz.append(D.corno([o - u * .10, o + u * h * k * .45, o + u * h * k + [0, -.07, 0]], [.125, .085, .006], 5, 3, 'pelle', .55))
    return _testa(pz, _immagine_lucertola())


def _immagine_lucertola():
    """le squame del drago, piu' chiare sul muso e sulla gola"""
    im = D.immagine().astype('f4'); H = int(.60 * D.L); lungo = np.linspace(1, 0, H)[:, None, None]; g = im[:H].mean(2, keepdims=True); im[:H] = (g * .55 + im[:H] * .45) * (1.02 + .38 * np.clip((lungo - .45) / .3, 0, 1)); return np.uint8(np.clip(im, 0, 255))


def coda():
    """segue il bacino, tutta d'un pezzo; esce sotto il mantello e tocca quasi terra"""
    C = [(0, 1.95, -.70), (0, 1.25, -1.45), (0, -.2, -2.15), (.06, -2.2, -2.65), (.18, -4.2, -3.10), (.42, -5.6, -3.85), (.75, -6.0, -4.75)]; R = [.62, .60, .50, .38, .25, .14, .02]
    p, uv, F = D.corno(C, R, 14, 26, 'pelle'); pz = [(p, uv, F)]; q = np.linspace(0, 1, len(C)); f, g = D.Pc(q, np.array(C, float)), D.Pc(q, R)
    for t in np.linspace(.10, .90, 15):
        o, d = f(t), f(t + .01) - f(t - .01); d /= np.linalg.norm(d); su = np.cross(d, [1., 0, 0]); su = su if su[2] < 0 else -su; la = np.cross(d, su); r = float(g(t))
        for x in (.42, -.42): u = su * np.cos(x) + la * np.sin(x); pz.append(D.corno([o + u * r * .85, o + u * (r + .12), o + u * (r + .20 * (1 - t * .5)) + d * .10], [.13 * (1.1 - t * .7), .08 * (1.1 - t * .7), .005], 6, 4, 'pelle', .55))
    P, UV, F = N.unisci(pz); UV[:, 1] = (UV[:, 1] - .40) / .60; v = N.PELLE; M = N.U.pesi16()[:13380]; ba = np.where(M[:, O['bacino']] > .9)[0]; tre = ba[cKDTree(v[ba]).query([[-.6, 1.4, -.8], [.6, 1.4, -.8], [0, .6, -.8]])[1]]
    pesi = np.zeros((len(P), L16)); pesi[:, O['bacino']] = 1; im = D.immagine()[:int(.60 * D.L)]
    return dict(R=np.tile(tre, (len(P), 1)), W=np.tile([1 / 3] * 3, (len(P), 1)), O=P - v[tre].mean(0), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=pesi, quadro=cv2.resize(im, (512, 512), interpolation=cv2.INTER_AREA))


def _al_viso(pz, quadro, vicino):
    """segue i punti del viso piu' vicini, cosi' va bene su ogni forma di testa; tutto rigido con la testa"""
    P, UV, F = N.unisci(pz); v = N.PELLE; M = N.U.pesi16()[:13380]; te = np.where(M[:, O['testa']] > .9)[0]; R = np.zeros((len(P), 3), int)
    for s in (1, -1): R[P[:, 0] * s > 0] = te[cKDTree(v[te]).query(np.array(vicino) * [s, 1, 1])[1]]
    pesi = np.zeros((len(P), L16)); pesi[:, O['testa']] = 1; W = np.full((len(P), 3), 1 / 3)
    return dict(R=R, W=W, O=P - v[R].mean(1), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=pesi, quadro=quadro)


def zanne():
    pz = []
    for s in (1, -1): p, uv, F = D.corno([(.27 * s, 7.44, 1.40), (.31 * s, 7.58, 1.56), (.35 * s, 7.76, 1.60), (.36 * s, 7.92, 1.53)], [.070, .066, .042, .005], 8, 8, 'denti'); uv[:, 0] = (uv[:, 0] - .52) / .10; uv[:, 1] = (uv[:, 1] - .20) / .18; pz.append((p, uv, F))
    t = np.linspace(1, 0, 64)[:, None, None]; return _al_viso(pz, np.uint8(np.clip((92 + 104 * t ** .7) * np.array([1., .93, .78]) * np.ones((1, 64, 1)), 0, 255)), [[.20, 7.50, 1.50], [.32, 7.52, 1.40], [.26, 7.42, 1.42]])


def dischi():
    """al posto delle orecchie: tre anelli uno sull'altro e un perno"""
    pz = []; T = np.linspace(0, 2 * np.pi, 22, endpoint=False); prof = ((.42, .00), (.42, .14), (.36, .18), (.30, .18), (.28, .12), (.18, .12), (.16, .22), (.10, .24), (.004, .24))
    for s in (1, -1):
        c = np.array([.70 * s, 8.02, .42]); n = np.array([s, .05, .06]); n = n / np.linalg.norm(n); av = np.array([0, 1., 0]) - n * n[1]; av /= np.linalg.norm(av); la = np.cross(av, n)
        P = np.array([[c + n * h + (la * np.cos(t) + av * np.sin(t)) * r for t in T] for r, h in prof]); P = P if s > 0 else P[:, ::-1]; uv = np.array([[[.5 + 1.15 * r * np.cos(t), .5 + 1.15 * r * np.sin(t)] for t in T] for r, h in prof]); p, w, F = N.griglia(P, uv, True)
        w = np.array([uv.reshape(-1, 2)[(k // 23) * 22 + (k % 23) % 22] for k in range(len(w))]); pz.append((p, w, F))
    a = ferro_nudo(256).astype('f4'); y, x = np.mgrid[0:256, 0:256] / 256 - .5; r = np.hypot(x, y) / 1.15; a *= (1.12 - .5 * np.exp(-((r - .29) / .02) ** 2) - .45 * np.exp(-((r - .17) / .015) ** 2) + .3 * np.exp(-((r - .38) / .02) ** 2))[..., None]
    return _al_viso(pz, np.uint8(np.clip(a, 0, 255)), [[.70, 8.4, .4], [.70, 7.7, .4], [.66, 8.0, .8]])


def _atlante(pelle, corno, denti, iride, buio, taglio=.10):
    """stesse zone di drago.immagine, altri colori: pelle(x 0..1 intorno, l 0 nuca..1 punta del muso) -> colore"""
    L = D.L; im = np.zeros((L, L, 3), 'f4'); H = int(.60 * L); y, x = np.mgrid[0:H, 0:L].astype('f4'); im[:H] = pelle(x / L, 1 - y / H)
    Y, X = np.mgrid[0:L, 0:L].astype('f4'); f = cv2.resize(D.rumore(512, 60, 8), (L, L)); k = slice(int(.62 * L), int(.80 * L)); im[k, :512] = np.array(corno, 'f4') * (1 + .10 * f[k, :512, None]); im[k, 512:int(.63 * L)] = denti
    cx, cy, ra = .74 * L, .71 * L, .09 * L; q = np.hypot(X - cx, Y - cy) / ra; o = (X > .64 * L) & (X < .84 * L) & (Y > .61 * L) & (Y < .81 * L)
    ir = np.array(iride, 'f4')[None, None] * (1.1 - .5 * np.clip(q / .78, 0, 1))[..., None] * (1 + .14 * np.sin(np.arctan2(Y - cy, X - cx) * 34))[..., None]; ir[q > .78] = [22, 17, 14]
    pup = (np.abs(X - cx) / (ra * taglio)) + (np.abs(Y - cy) / (ra * .60)) ** 2 < 1 if taglio < .3 else q < taglio; ir[pup] = [8, 7, 6]; ir[np.hypot(X - cx + ra * .22, Y - cy + ra * .28) < ra * .10] = [250, 244, 230]; im[o] = ir[o]
    im[(X > .84 * L) & (Y > .61 * L) & (Y < .81 * L)] = buio; im[int(.82 * L):] = np.array(corno, 'f4') * .8
    return np.uint8(np.clip(im, 0, 255))


def _collo(raggi, n=26):
    y = np.linspace(6.75, 8.55, 11); T = np.linspace(0, 2 * np.pi, n, endpoint=False) + np.pi; r = _retta(y, raggi); cz = _retta(y, [(6.75, 0), (7.2, .06), (7.8, .14), (8.55, .10)])
    P = np.array([[[np.sin(t) * r[i], y[i], cz[i] + np.cos(t + np.pi) * r[i]] for t in T] for i in range(11)]); p, uv, F = D.anelli(P, 'pelle'); uv[:, 1] = .40 + (uv[:, 1] - .40) * .45; return p, uv, F


def _foglia(o, u, n, lungo, largo, zona='pelle', v0=.1, v1=.5, u0=.5, passi=5, conca=.0):
    """piatta e a punta (penna, orecchio): o = base, u = dove va, n = da che parte guarda"""
    u = np.array(u, float); u /= np.linalg.norm(u); n = np.array(n, float); n -= u * (n @ u); n /= np.linalg.norm(n); la = np.cross(u, n); q = np.linspace(0, 1, passi)
    w = largo * np.array([np.interp(t, [0, .35, 1], [.72, 1, .03]) for t in q]); C = [(-1, -.35), (0, .30), (1, -.35), (0, -.55)]
    P = np.array([[o + u * lungo * t + la * a * w[i] + n * (b * .16 * largo * 2 * (1 - t * .7) - conca * largo * (1 - abs(a)) * (1 if b > 0 else 0)) for a, b in C] for i, t in enumerate(q)]); uv = np.array([[[u0 + a * .035, v0 + (v1 - v0) * t] for a, b in C] for t in q])
    p, k, F = N.griglia(P, uv, True); k = np.array([uv.reshape(-1, 2)[(j // 5) * 4 + (j % 5) % 4] for j in range(len(k))]); return p, D.zona(k[:, 0], k[:, 1], zona), F


def tabaxi():
    """testa di gatto: cranio tondo, muso corto, guance larghe, orecchie dritte"""
    pz = []; ly = _retta; z = np.r_[np.linspace(-.74, .3, 9), np.linspace(.40, 1.80, 18)]
    largo = ly(z, [(-.74, .20), (-.5, .66), (-.05, .94), (.45, 1.02), (.85, .93), (1.12, .74), (1.35, .57), (1.55, .48), (1.70, .33), (1.80, .11)])
    su = ly(z, [(-.74, 8.60), (-.45, 8.98), (0, 9.24), (.5, 9.22), (.85, 9.00), (1.12, 8.72), (1.35, 8.52), (1.58, 8.42), (1.73, 8.36), (1.80, 8.24)]); giu = ly(z, [(-.74, 8.3), (-.3, 7.9), (.3, 7.70), (.9, 7.72), (1.3, 7.88), (1.58, 7.97), (1.80, 8.06)])

    def rilievo(P, T):
        a = np.abs(((T + np.pi) % (2 * np.pi)) - np.pi); Z = P[:, :, 2]; g = lambda c, s, q, w: np.exp(-((Z - c) / s) ** 2 - ((a[None] - q) / w) ** 2); C = P.mean(1, keepdims=True); d = P - C; d[..., 2] = 0; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9
        h = .16 * g(.45, .32, 2.0, .42) + .09 * g(1.62, .15, 1.35, .42) - .12 * g(1.10, .17, .98, .26) + .09 * g(.84, .16, .70, .26) + .05 * g(1.35, .25, 0, .22)
        return P + d * h[..., None]
    pz.append(D.anelli(D.loft(z, largo, su, giu, 32, 2.15, rilievo), 'pelle'))
    z = np.linspace(.35, 1.66, 9); pz.append(D.anelli(D.loft(z, ly(z, [(.35, .62), (.9, .52), (1.3, .36), (1.55, .24), (1.66, .10)]), z * 0 + 8.0, ly(z, [(.35, 7.55), (.9, 7.52), (1.3, 7.60), (1.55, 7.70), (1.66, 7.84)]), 18, 2.2), 'pelle')); pz.append(_collo([(6.75, .80), (7.2, .74), (7.8, .78), (8.55, .62)]))
    z = np.linspace(1.62, 1.88, 5); pz.append(D.anelli(D.loft(z, ly(z, [(1.62, .10), (1.76, .15), (1.88, .05)]), ly(z, [(1.62, 8.42), (1.78, 8.42), (1.88, 8.33)]), ly(z, [(1.62, 8.30), (1.78, 8.24), (1.88, 8.27)]), 10), 'buio')) # naso
    pz.append(D.corno([(0, 8.26, 1.84), (0, 8.08, 1.83), (0, 7.97, 1.74)], [.022, .020, .010], 4, 4, 'buio'))
    for s in (1, -1):
        pz.append(D.corno([(0, 8.08, 1.83), (.14 * s, 7.99, 1.77), (.30 * s, 7.98, 1.58), (.42 * s, 8.03, 1.34)], [.020, .024, .022, .004], 4, 7, 'buio'))
        pz.append(_occhio(np.array([s * .50, 8.62, 1.05]), [s * .52, .08, .85], .215, .19)); o = np.array([.55 * s, 8.98, .24]); u = [.34 * s, .93, -.06]; n = [.20 * s, .05, .97]
        pz.append(_foglia(o, u, n, .98, .46, 'pelle', .10, .30, .5, 7, .30)); pz.append(_foglia(o + np.array([.02 * s, .10, .035]), u, n, .74, .31, 'corno', .2, .8, .5, 6, .34))
        for k in range(4): pz.append(D.corno([(.34 * s, 8.14 - k * .045, 1.62), (.72 * s, 8.17 - k * .08, 1.66), (1.10 * s, 8.10 - k * .14, 1.52)], [.011, .009, .002], 3, 4, 'denti'))
        for k in range(5): y = 8.25 - k * .20; pz.append(_foglia(np.array([(.80 - .03 * k) * s, y, .42 - .05 * k]), [.75 * s, -.70, -.25], [.6 * s, .3, .7], .42, .13, 'pelle', .30, .12, .5 + .2 * s)) # basette
    for p, _, _ in pz: k = p[:, 2] > .8; p[k, 2] = .8 + (p[k, 2] - .8) * .74; k = k & (p[:, 1] < 8.6); p[k, 0] *= 1.12 # muso schiacciato e largo
    f = cv2.resize(cv2.blur(D.rumore(512, 200, 11), (2, 6)), (D.L, int(.60 * D.L))); f = f / f.std(); o = cv2.resize(D.rumore(512, 12, 5), (D.L, int(.60 * D.L)))

    def manto(x, l):
        s = np.abs(x - .5) * 2; base = np.array([136, 121, 103], 'f4') + np.clip((s - .50) / .28, 0, 1)[..., None] * np.array([58, 56, 50], 'f4') + (np.clip((l - .84) / .08, 0, 1) * np.clip((s - .22) / .2, 0, 1))[..., None] * np.array([44, 44, 40], 'f4')
        alto = np.clip((np.sin(s * 62 + o * .6) - .2) / .5, 0, 1) * (s < .34) * np.clip((l - .30) / .1, 0, 1) * np.clip((.80 - l) / .06, 0, 1); lati = np.clip((np.sin(l * 74 + s * 12 + o * .9) - .3) / .5, 0, 1) * np.clip((s - .30) / .06, 0, 1) * np.clip((.70 - s) / .1, 0, 1) * np.clip((.82 - l) / .06, 0, 1)
        return base * (.94 + .085 * f)[..., None] * (1 - .46 * np.maximum(alto, lati))[..., None] * (.55 + .45 * np.clip(l / .12, 0, 1))[..., None]
    return _grande(_testa(pz, _atlante(manto, (138, 104, 92), (214, 208, 196), (255, 224, 118), (52, 34, 31), .16)), 1.10)


def _grande(q, quanto):
    """testa piu' grande senza toccare la base del collo"""
    c = np.array([0, 7.2, 0]); m = N.PELLE[q['R'][0]].mean(0); P = q['O'] + m; k = 1 + (quanto - 1) * np.clip((P[:, 1:2] - 7.0) / .8, 0, 1); q['O'] = c + (P - c) * k - m; return q


def coboldo():
    """testa grossa per il corpo, muso corto da lucertola, due corna basse all'indietro"""
    pz = []; ly = _retta; z = np.r_[np.linspace(-.66, .3, 9), np.linspace(.42, 2.22, 20)]
    largo = ly(z, [(-.66, .20), (-.42, .66), (.05, .96), (.45, 1.02), (.85, .92), (1.2, .70), (1.6, .56), (1.95, .50), (2.12, .38), (2.22, .15)]); su = ly(z, [(-.66, 8.66), (-.38, 8.98), (.1, 9.18), (.6, 9.16), (.95, 8.98), (1.3, 8.68), (1.7, 8.48), (1.98, 8.46), (2.12, 8.38), (2.22, 8.22)]); giu = ly(z, [(-.66, 8.36), (-.3, 7.98), (.3, 7.84), (.9, 7.96), (1.4, 7.98), (1.9, 8.00), (2.22, 8.10)])

    def rilievo(P, T):
        a = np.abs(((T + np.pi) % (2 * np.pi)) - np.pi); Z = P[:, :, 2]; g = lambda c, s, q, w: np.exp(-((Z - c) / s) ** 2 - ((a[None] - q) / w) ** 2); C = P.mean(1, keepdims=True); d = P - C; d[..., 2] = 0; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9
        return P + d * (.22 * g(.90, .30, .66, .25) - .15 * g(1.10, .18, 1.08, .24) + .13 * g(.35, .36, 1.7, .40) + .08 * g(2.0, .12, .62, .28))[..., None]
    pz.append(D.anelli(D.loft(z, largo, su, giu, 32, 2.35, rilievo), 'pelle'))
    z = np.linspace(-.15, 2.08, 13); pz.append(D.anelli(D.loft(z, ly(z, [(-.15, .52), (.2, .86), (.7, .80), (1.2, .58), (1.7, .45), (2.08, .13)]), ly(z, [(-.15, 8.2), (.6, 8.04), (1.4, 7.99), (2.08, 8.02)]), ly(z, [(-.15, 7.72), (.2, 7.48), (.8, 7.50), (1.5, 7.62), (2.08, 7.86)]), 20, 2.4), 'pelle'))
    pz.append(_collo([(6.75, .80), (7.2, .74), (7.8, .78), (8.55, .64)], 28))
    for s in (1, -1):
        V = lambda *q: [(x * s, a, b) for x, a, b in q]; pz.append(_occhio(np.array([s * .66, 8.70, 1.10]), [s * .74, .16, .60], .185, .17)); pz.append(D.corno([(.20 * s, 8.40, 2.05), (.25 * s, 8.44, 2.14)], [.06, .04], 7, 3, 'buio'))
        pz.append(D.corno(V((.56, 8.98, .20), (.76, 9.18, -.24), (.92, 9.26, -.76), (.98, 9.42, -1.22)), [.21, .19, .13, .008], 9, 13)); pz.append(D.corno(V((.90, 8.22, .12), (1.10, 8.16, -.20), (1.20, 8.20, -.48)), [.12, .08, .006], 7, 7)); pz.append(D.corno(V((.70, 8.90, .96), (.80, 8.98, .74), (.86, 9.04, .52)), [.07, .07, .006], 6, 5))
        for zz in (1.45, 1.85): x = float(ly(np.array([zz]), [(1.2, .66), (1.6, .54), (1.95, .48)])[0]); pz.append(D.corno([(x * s, 8.02, zz), (x * 1.03 * s, 7.94, zz), (x * s, 7.88, zz)], [.036, .026, .004], 4, 3, 'denti'))
    for yy, zz, h in ((9.18, .30, .16), (9.12, -.06, .20), (8.90, -.42, .20), (8.52, -.62, .16)): u = np.array([0, max(.1, yy - 8.4), -.6]); u /= np.linalg.norm(u); o = np.array([0, yy, zz]); pz.append(D.corno([o - u * .1, o + u * h * .5, o + u * h + [0, -.03, -.03]], [.10, .07, .006], 6, 3))
    return _grande(_testa(pz, _immagine_lucertola()), 1.16)


def kenku():
    """testa di corvo: becco lungo e curvo, penne a strati sulla nuca e sul collo"""
    pz = []; ly = _retta; z = np.r_[np.linspace(-.76, .3, 9), np.linspace(.42, 1.42, 12)]
    pz.append(D.anelli(D.loft(z, ly(z, [(-.76, .20), (-.5, .62), (0, .86), (.45, .86), (.85, .68), (1.15, .46), (1.42, .30)]), ly(z, [(-.76, 8.62), (-.45, 9.00), (.05, 9.22), (.55, 9.14), (.95, 8.92), (1.2, 8.74), (1.42, 8.62)]), ly(z, [(-.76, 8.3), (-.2, 7.88), (.4, 7.74), (.9, 7.86), (1.42, 8.12)]), 28, 2.1), 'pelle'))
    z = np.linspace(.98, 2.86, 16); pz.append(D.anelli(D.loft(z, ly(z, [(.98, .42), (1.3, .37), (1.8, .27), (2.3, .17), (2.65, .09), (2.86, .02)]), ly(z, [(.98, 8.74), (1.3, 8.76), (1.8, 8.70), (2.3, 8.52), (2.65, 8.26), (2.86, 7.96)]), ly(z, [(.98, 8.22), (1.6, 8.20), (2.2, 8.16), (2.6, 8.02), (2.86, 7.88)]), 14, 1.8), 'corno'))
    z = np.linspace(.98, 2.42, 9); pz.append(D.anelli(D.loft(z, ly(z, [(.98, .36), (1.4, .29), (2.0, .16), (2.42, .03)]), ly(z, [(.98, 8.20), (1.7, 8.17), (2.42, 8.10)]), ly(z, [(.98, 7.86), (1.5, 7.92), (2.0, 7.99), (2.42, 8.06)]), 12), 'corno')); pz.append(_collo([(6.75, 1.0), (7.2, .84), (7.8, .76), (8.55, .62)]))
    g = np.random.default_rng(3)
    for s in (1, -1):
        pz.append(_occhio(np.array([s * .57, 8.66, .86]), [s * .88, .10, .42], .155, .15)); pz.append(D.corno([(.20 * s, 8.50, 1.50), (.19 * s, 8.49, 1.68)], [.035, .02], 6, 3, 'buio'))
        for k in range(4): pz.append(_foglia(np.array([(.30 - .05 * k) * s, 8.60 + .05 * k, 1.02]), [.05 * s, -.10 + .05 * k, 1], [.8 * s, .6, 0], .52, .055, 'pelle', .5, .8, .5 + .1 * s, 4)) # setole alla base del becco
    for y, r, lun, m in ((8.98, .58, .52, 9), (8.70, .80, .56, 13), (8.36, .90, .58, 15), (8.02, .90, .60, 17), (7.68, .84, .62, 18), (7.34, .86, .60, 18), (7.02, .92, .52, 18)):
        for k in range(m):
            t = (k + (.5 if m % 2 else 0) + g.uniform(-.2, .2)) / m * 2 * np.pi; davanti = np.cos(t)
            if y > 7.8 and davanti > (-.1 if y > 8.5 else .25): continue
            o = np.array([np.sin(t) * r, y + g.uniform(-.04, .04), .10 + np.cos(t) * r * .92]); f = np.array([np.sin(t), .0, np.cos(t)]); a = g.uniform(.20, .42); pz.append(_foglia(o - f * .06, f * a + np.array([0, -1, 0]), f + np.array([0, .25, 0]), lun * g.uniform(.9, 1.15), .15, 'pelle', .62, .25, g.uniform(.08, .92), 4))
    r = cv2.resize(cv2.blur(D.rumore(512, 220, 6), (2, 9)), (D.L, int(.60 * D.L))); r = r / r.std()

    def penne(x, l):
        n = np.floor(l * 26); q = l * 26 - n; c = np.abs(((x * 30 + (n % 2) * .5) % 1) - .5) * 2; orlo = np.clip(1 - np.abs(q - .72 + .5 * c ** 2) / .20, 0, 1); s = np.abs(x - .5) * 2
        return np.array([62, 60, 62], 'f4') * (1 + .13 * r - .42 * orlo + .22 * q)[..., None] * (1 + .25 * np.clip((s - .5) / .4, 0, 1))[..., None]
    return _grande(_testa(pz, _atlante(penne, (50, 47, 46), (150, 146, 140), (190, 130, 52), (14, 12, 12), .42)), 1.08)


def coda_gatto():
    """lunga e sottile, ad anelli scuri, con la punta che risale"""
    C = [(0, 1.95, -.70), (.05, 1.2, -1.40), (.15, -.4, -1.95), (.25, -2.4, -2.25), (.40, -4.2, -2.75), (.70, -5.1, -3.70), (1.0, -4.7, -4.60)]; R = [.24, .27, .28, .27, .26, .24, .05]
    P, UV, F = D.corno(C, R, 10, 24, 'pelle'); UV[:, 1] = (UV[:, 1] - .40) / .60; v = N.PELLE; M = N.U.pesi16()[:13380]; ba = np.where(M[:, O['bacino']] > .9)[0]; tre = ba[cKDTree(v[ba]).query([[-.6, 1.4, -.8], [.6, 1.4, -.8], [0, .6, -.8]])[1]]
    pesi = np.zeros((len(P), L16)); pesi[:, O['bacino']] = 1; f = cv2.blur(D.rumore(256, 100, 11), (2, 6)); f = f / f.std(); l = np.linspace(1, 0, 256)[:, None]; an = np.clip((np.sin(l * 62) - .1) / .4, 0, 1); an = np.maximum(an, l > .90)
    q = np.array([136, 121, 103], 'f4') * (1 + .09 * f)[..., None] * (1 - .50 * an)[..., None]
    return dict(R=np.tile(tre, (len(P), 1)), W=np.tile([1 / 3] * 3, (len(P), 1)), O=P - v[tre].mean(0), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=pesi, quadro=np.uint8(np.clip(q, 0, 255)))


PEZZI = dict(coda_gatto=(coda_gatto, 256), testa_coboldo=(coboldo, 1024), testa_tabaxi=(tabaxi, 1024), testa_kenku=(kenku, 1024), testa_lucertola=(lucertola, 1024), coda_rettile=(coda, 512), zanne=(zanne, 64), dischi_ferrato=(dischi, 256))
