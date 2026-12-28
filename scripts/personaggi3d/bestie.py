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


PEZZI = dict(testa_lucertola=(lucertola, 1024), coda_rettile=(coda, 512), zanne=(zanne, 64), dischi_ferrato=(dischi, 256))
