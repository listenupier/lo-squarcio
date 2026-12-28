"""Gruvar, il capo del primo strato: spalle smisurate e gambe corte, catene che escono dalla carne della schiena e finiscono in artigli,
   una lanterna di ferro crepata saldata al collo con dentro un occhio torbido. Pezzi per mostri.py, misure in decimetri sul corpo di riferimento"""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from scipy.spatial import cKDTree
import umano as U, immagini as I, nostri as N, drago as D
from immagini import rumore

V, O16, L = N.PELLE, N.O16, 512
uno = lambda v: np.array(v, float) / np.linalg.norm(v)
RADICI = [np.array(q, float) for q in ((.95, 5.7, -1.05), (-.95, 5.7, -1.05), (.85, 3.9, -1.2), (-.85, 3.9, -1.2))] # dove le catene bucano la schiena


def carne(lato=1024):
    """carne livida e spessa, cicatrici, ruggine colata attorno alle catene; il braccio grande e' piu' scuro"""
    a = np.array(I.Image.open(I.SISTEMA + I.MEZZO).convert('RGB').resize((lato, lato), I.Image.LANCZOS)).astype('f4'); g = I.luce(a)[..., None]; d = g - cv2.GaussianBlur(g[..., 0], (0, 0), 18)[..., None]; p = np.nan_to_num(I.posizioni(lato))
    n1, n2, n3 = rumore(lato, 9, 81), rumore(lato, 34, 82), rumore(lato, 120, 83, 3); col = np.array([92, 82, 78], 'f4') * (1 + .20 * n1 + .16 * n2 + .08 * n3)[..., None] + d * 4.2; sp = np.clip(n1 * .6 + n2 * .7 - .35, 0, 1)[..., None] * .7; col = col * (1 - sp) + sp * np.array([50, 43, 42]) # fuliggine a chiazze
    b = np.clip((-p[..., 0] - 2.6) / 2.2, 0, 1)[..., None] * .55; col = col * (1 - b) + b * np.array([56, 42, 44]) # destra = x negativa
    ven = np.exp(-(rumore(lato, 10, 84, 3) / .055) ** 2)[..., None] * (.25 + .8 * b); col = col * (1 - np.clip(ven, 0, 1)) + np.clip(ven, 0, 1) * np.array([58, 44, 56])
    cic = np.exp(-(rumore(lato, 17, 85, 2) / .022) ** 2)[..., None] * np.clip(n1 - .2, 0, 1)[..., None]; col = col + cic * np.array([62, 34, 30])
    for r in RADICI: # buco scuro, bordo infiammato, ruggine che cola in basso
        q = p - r; dist = np.linalg.norm(q, axis=2); cola = np.exp(-(q[..., 0] / (.34 + .10 * n2)) ** 2) * np.clip(-q[..., 1] / .3, 0, 1) * np.clip((2.6 + n1 + q[..., 1]) / 2.6, 0, 1) * (q[..., 2] < 1.); al = np.exp(-(dist / 1.05) ** 2); ru = np.clip(cola * .75 + al * .30, 0, 1)[..., None]; col = col * (1 - ru) + ru * np.array([98, 54, 34]) * (1 + .2 * n3[..., None]); inf = np.exp(-((dist - .52) / .16) ** 2)[..., None] * .8; col = col * (1 - inf) + inf * np.array([104, 40, 36]); bu = (np.clip((.48 - dist) / .10, 0, 1))[..., None]; col = col * (1 - bu) + bu * np.array([26, 12, 12])
    pie = np.clip((-6. - p[..., 1]) / 2., 0, 1)[..., None] * .5; col = col * (1 - pie) + pie * np.array([52, 42, 38])
    return np.uint8(np.clip(col, 0, 255))


def quadro():
    """meta' alta: ferro arrugginito (0,5-1); sotto: occhio (0-0,5), carne del collo (0,5-1)"""
    f = np.concatenate([I.ferro_nudo(L).astype('f4')] * 1, 1); n1, n2, n3 = rumore(L, 8, 91), rumore(L, 26, 92), rumore(L, 80, 93, 3); r = np.clip(n1 * .7 + n2 * .4 + .40, 0, 1)[..., None]; im = f * .62 * (1 - r) + r * np.array([86, 54, 38]) * (.80 + .22 * n3)[..., None]; im = N.rilievo((.5 + .12 * n2 + .10 * n3).astype('f4'), im, .9); H = L // 2
    y, x = np.mgrid[0:H, 0:H].astype('f4'); u, v = (x - H / 2) / (H / 2), (y - H / 2) / (H / 2); q = np.hypot(u, v); an = np.arctan2(v, u); e = np.zeros((H, H, 3), 'f4'); torb = rumore(L, 10, 94)[:H, :H]
    e[:] = np.array([226, 176, 88]); e *= (1.05 - .55 * np.clip(q, 0, 1.2) ** 2 + .10 * torb)[..., None]; ven = np.exp(-(np.sin(an * 9 + 3 * q + 2 * torb) / .16) ** 2) * np.clip((q - .42) * 2.4, 0, 1); e = e * (1 - .65 * ven[..., None]) + .65 * ven[..., None] * np.array([150, 42, 24])
    ir = q < .46; e[ir] = (np.array([255, 150, 40]) * (1.08 - .9 * (q / .46) ** 3 * .7)[..., None] * (1 + .18 * np.sin(an * 38 + 2 * torb))[..., None])[ir]; e[(q > .42) & (q < .48)] *= .45; e[(np.abs(u) / .085) ** 1.5 + (np.abs(v) / .34) ** 2 < 1] = [14, 8, 6]; lat = np.clip(.16 * torb + .06, 0, .3)[..., None]; e = e * (1 - lat) + lat * np.array([236, 214, 170]); e[np.hypot(u + .16, v + .20) < .055] = [255, 246, 220]
    im[H:, :H] = e; c = np.array([110, 74, 66], 'f4') * (1 + .16 * n1 + .14 * n2 + .08 * n3)[..., None]; im[H:, H:] = c[H:, H:]; k = np.linspace(0, 1, H)[:, None, None]; im[H:, H:] = im[H:, H:] * (.30 + .70 * k) # in alto, contro il ferro, e' bruciata
    return np.uint8(np.clip(im, 0, 255))


def in_quadro(p, x0, y0, x1, y1): P, uv, F = p; uv = np.array(uv, float); a, b = uv.min(0), uv.max(0); uv = (uv - a) / np.maximum(b - a, 1e-6); return P, np.c_[x0 + (x1 - x0) * uv[:, 0], y0 + (y1 - y0) * uv[:, 1]], F
def ferro(p, k=0): x = (k * .137) % .6; return in_quadro(p, x + .01, .52 + (k * .071) % .2, x + .38, .76 + (k * .071) % .2)


def maglia(c, u, n, lunga, larga, r, k=0):
    """un anello di catena ovale, nel piano (u, n)"""; n = np.array(n, float)
    t = np.linspace(0, 2 * np.pi, 9); return ferro(D.corno([c + u * np.sign(np.cos(a)) * abs(np.cos(a)) ** .75 * lunga + n * np.sign(np.sin(a)) * abs(np.sin(a)) ** .75 * larga for a in t], [r] * 9, 4, 9), k)


def catena(punti, grande=.30):
    """anelli alternati lungo una curva: [(pezzo, quanto e' lontano dalla radice 0..1)]"""
    f = Pc(np.linspace(0, 1, len(punti)), np.array(punti, float)); T = np.linspace(0, 1, 300); C = f(T); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; passo = grande * 1.42; q = []
    for k in range(int(s[-1] / passo)):
        t = np.interp((k + .5) * passo, s, T); c = f(t); u = uno(f(min(1, t + .01)) - f(max(0, t - .01))); a = uno(np.cross(u, [.2, .3, 1.])); b = np.cross(u, a); q.append((maglia(c, u, a if k % 2 else b, grande, grande * .56, grande * .20, k), t))
    return q, f(1.), uno(f(1.) - f(.97))


def artiglio(c, u, g=1.):
    a = uno(np.cross(u, [.2, .3, 1.])); b = np.cross(u, a); pz = [ferro(D.corno([c - u * .28 * g, c + u * .05 * g, c + u * .34 * g], [.16 * g, .30 * g, .20 * g], 8, 6), 3)]
    for k in range(4): d = a * np.cos(k * 1.571 + .4) + b * np.sin(k * 1.571 + .4); pz.append(ferro(D.corno([c + u * .10 * g + d * .15 * g, c + u * .45 * g + d * .62 * g, c + u * 1.05 * g + d * .60 * g, c + u * 1.52 * g + d * .10 * g], [.13 * g, .15 * g, .10 * g, .006], 6, 8), k + 5))
    return pz


class Lega:
    """raccoglie pezzi rigidi, ognuno legato ai tre punti di pelle piu' vicini a una base"""
    def __init__(s): s.pz, s.R, s.W, s.O, s.Q = [], [], [], [], []
    def metti(s, p, base, pesi, dove):
        t = dove[cKDTree(V[dove]).query(base, k=24)[1]][[0, 9, 20]]; P = p[0]; q = np.zeros(16)
        for n, w in pesi.items(): q[O16[n]] = w
        s.pz.append(p); s.R.append(np.tile(t, (len(P), 1))); s.W.append(np.tile([1 / 3] * 3, (len(P), 1))); s.O.append(P - V[t].mean(0)); s.Q.append(np.tile(q, (len(P), 1)))
    def fine(s, im): P, UV, F = N.unisci(s.pz); return dict(R=np.concatenate(s.R), W=np.concatenate(s.W), O=np.concatenate(s.O), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=np.concatenate(s.Q), quadro=im)


def catene():
    M = U.pesi16()[:13380]; schiena = np.where((M[:, O16['busto']] + M[:, O16['manto']] > .8) & (N.N_PELLE[:, 2] < -.2))[0]; G = Lega()
    for r, strada, gr in ((RADICI[0], ((1.7, 7.5, -2.5), (3.1, 8.5, -2.3), (4.3, 7.9, -1.1), (4.7, 6.7, .1)), .44), (RADICI[1], ((-1.9, 7.7, -2.6), (-3.4, 8.9, -2.2), (-4.7, 8.3, -.9), (-5.2, 7.1, .3)), .44),
                          (RADICI[2], ((1.7, 4.3, -2.7), (3.0, 3.9, -3.2), (3.9, 2.5, -2.9), (4.2, 1.0, -2.3)), .38), (RADICI[3], ((-1.6, 4.4, -2.8), (-2.9, 4.1, -3.4), (-3.7, 2.7, -3.2), (-3.9, 1.0, -2.6)), .38)):
        q, c, u = catena([r + [0, 0, .25], *map(np.array, strada)], gr)
        for p, t in q: w = .85 * min(1, t * 1.5); G.metti(p, r, dict(busto=1 - w, manto=w), schiena)
        for p in artiglio(c, u, 1.5 if gr > .4 else 1.25): G.metti(p, r, dict(busto=.15, manto=.85), schiena)
    # una catena stretta attorno all'avambraccio grande
    av = np.where(M[:, O16['avambD']] > .7)[0]; a, b = N.J['avambD'], N.J['manoD']; u = uno(b - a); e = uno(np.cross(u, [0, 0, 1.])); f = np.cross(u, e); lun = np.linalg.norm(b - a)
    for k in range(20): t = k / 20; an = t * 4 * np.pi; o = a + u * lun * (.22 + .58 * t); ra = V[av][np.argmin(np.abs((V[av] - o) @ u) * 3 - (V[av] - o) @ (e * np.cos(an) + f * np.sin(an)))]; d = e * np.cos(an) + f * np.sin(an); c = o + d * ((ra - o) @ d + .06); tg = uno(-e * np.sin(an) + f * np.cos(an) + u * .18); G.metti(maglia(c, tg, d if k % 2 else np.cross(tg, d), .24, .14, .05, k), c, dict(avambD=1), av)
    # due catene a tracolla, incrociate sul petto e tese sulla carne
    tr = np.where((M[:, O16['busto']] + M[:, O16['bacino']] + M[:, O16['manto']] > .75) & (V[:, 1] < 6.7))[0]
    for s, n in ((1, 40), (-1, 40)):
        for k in range(n):
            def punto(a): y = 4.15 + 1.95 * np.cos(a - s * np.pi / 2 * .9); d = np.array([np.sin(a), 0, np.cos(a)]); q = V[tr][np.abs(V[tr][:, 1] - y) < .30]; q = q - [0, 0, -.1]; w = np.hypot(np.cross(q, d)[:, 1], 0) < .45; return np.array([0, y, -.1]) + d * ((q[w] @ d).max() + .07)
            a = k / n * 2 * np.pi; c = punto(a); u = uno(punto(a + .04) - punto(a - .04)); d = uno(c * [1, 0, 1]); G.metti(maglia(c, u, uno(np.cross(u, d)) if k % 2 else d, .27, .15, .06, k), c, {n_: float(v) for n_, v in zip(U.OSSA16, M[tr[np.argmin(np.linalg.norm(V[tr] - c, axis=1))]]) if v > .02}, tr)
    return G.fine(quadro())


def testa(rigido):
    pz = []; c = np.array([0, 8.55, .22]); R = 1.02; T = np.arange(6) * np.pi / 3 + np.pi / 6; giu, su = 7.62, 9.46
    esa = lambda y, r, k=6: [c * [1, 0, 1] + [np.sin(t) * r, y, np.cos(t) * r] for t in np.arange(k) * 2 * np.pi / k + np.pi / k]
    def anelli(q): return D.anelli(np.array([esa(y, r) for y, r in q]), 'pelle')
    for k, q in enumerate(([(giu - .16, .2), (giu - .16, R * 1.12), (giu + .03, R * 1.16), (giu + .10, R * .98), (giu + .10, .2)], [(su - .08, .2), (su - .08, R * 1.02), (su + .02, R * 1.24), (su + .12, R * 1.20), (su + .42, R * .78), (su + .66, R * .34), (su + .84, R * .28), (su + .90, .05)])): pz.append(ferro(anelli(q), k)) # fondo e cappello
    for k, t in enumerate(T): # stecche: una e' piegata in fuori, una spezzata
        d = np.array([np.sin(t), 0, np.cos(t)]); o = c * [1, 0, 1] + d * R; p = lambda y, f=0: o + [0, y, 0] + d * f
        if k == 0: pz.append(ferro(D.corno([p(giu), p(8.1, .10), p(8.6, .26), p(9.1, .12), p(su)], [.085] * 5, 6, 9), k))
        elif k == 5: pz.append(ferro(D.corno([p(giu), p(7.95), p(8.25, .14)], [.085, .08, .03], 6, 6), k)); pz.append(ferro(D.corno([p(su), p(9.2), p(8.98, .10)], [.085, .08, .03], 6, 6), k + 1))
        else: pz.append(ferro(D.corno([p(giu), p(8.5), p(su)], [.085] * 3, 6, 4), k))
    for k in (2, 3): # dietro e' chiusa da lastre
        a, b = [c * [1, 0, 1] + np.array([np.sin(t), 0, np.cos(t)]) * R * .97 for t in (T[k], T[(k + 1) % 6])]; X = np.array([[a * (1 - s) + b * s + [0, y, 0] for s in (0, .5, 1)] for y in (giu, su)]); pz.append(ferro(N.griglia(X, np.array([[[s, q] for s in (0, .5, 1)] for q in (0, 1)])), k))
    for k, s in ((0, 1), (1, -1)): # vetri rotti sui lati, rimasti nelle guide
        t0 = np.pi / 2 * s; a, b = [c * [1, 0, 1] + np.array([np.sin(t), 0, np.cos(t)]) * R * .95 for t in (t0 - .52, t0 + .52)]; X = np.array([[a * (1 - q) + b * q + [0, giu + h * m, 0] for q, m in zip((0, .3, .55, .8, 1), (1.25, .55, .95, .35, .75))] for h in (0, 1)]); P, uv, F = N.griglia(X, np.zeros((2, 5, 2))); pz.append((P, np.tile([.06, .06], (len(uv), 1)) + uv * 0, F))
    t = np.linspace(0, 2 * np.pi, 13); pz.append(ferro(D.corno([[np.sin(a) * .34, su + 1.12 - np.cos(a) * .34, c[2]] for a in t], [.07] * 13, 6, 13), 4)) # anello in cima
    e = np.linspace(0, np.pi, 13); T2 = np.linspace(0, 2 * np.pi, 22, endpoint=False); o = c + [0, .02, .10]; P = np.array([[o + .80 * np.array([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)]) for b in T2] for a in e]); W = np.array([[[.25 + .245 * min(1, a / 1.75) * np.cos(b), .25 + .245 * min(1, a / 1.75) * np.sin(b)] for b in T2] for a in e]); p, w, F = N.griglia(P, W, True); w = np.array([W.reshape(-1, 2)[(k // 23) * 22 + (k % 23) % 22] for k in range(len(w))]); pz.append((p, w, F))
    for k in range(5): a = k * 1.257 + .3; d = np.array([np.sin(a), 0, np.cos(a)]); q = o + d * .55; pz.append(in_quadro(D.corno([q + [0, -.5, 0], q + d * .16 + [0, -.72, 0], q + d * .20 + [0, -1.0, 0]], [.11, .09, .12], 6, 5), .55, .05, .95, .45)) # tendini che tengono l'occhio al fondo
    y = np.linspace(5.9, 7.62, 9); r = np.interp(y, [5.9, 6.5, 7.1, 7.62], [1.75, 1.45, 1.12, .98]); T3 = np.linspace(0, 2 * np.pi, 26, endpoint=False) + np.pi; P = np.array([[[np.sin(t) * r[i] * 1.18, y[i], np.interp(y[i], [5.9, 7.6], [-.25, .18]) - np.cos(t) * r[i] * .86] + np.array([np.sin(t), 0, -np.cos(t)]) * .07 * np.sin(5 * t + i) for t in T3] for i in range(9)]); pz.append(in_quadro(D.anelli(P, 'pelle'), .52, .02, .98, .49)) # collo taurino, bruciato dove tocca il ferro
    g = np.random.default_rng(6)
    for k in range(9): a = k * .698; d = np.array([np.sin(a), 0, np.cos(a)]); q = c * [1, 0, 1] + d * R * .98 + [0, giu - .05, 0]; l = g.uniform(.25, .75); pz.append(ferro(D.corno([q, q + [0, -l * .5, 0] + d * .05, q + [0, -l, 0] + d * .02], [.13, .08, .03], 6, 5), k)) # colature della saldatura
    M = U.pesi16()[:13380]; te = M[:, O16['testa']]; z = rigido(pz, te > .95, [[-.75, 8.5, .3], [.75, 8.5, .3], [0, 9.3, .4]], dict(testa=1), quadro(), np.where((V[:, 1] > 6.95) & (np.abs(V[:, 0]) < 1.2) & (te > .02))[0].tolist())
    P = N.unisci(pz)[0]; b = np.clip((7.35 - P[:, 1]) / .9, 0, 1); z['pesi'][:, O16['testa']] = 1 - b; z['pesi'][:, O16['busto']] = b; return z


def cinta():
    """catena alla vita e due pelli di cuoio strappate, davanti e dietro"""
    M = U.pesi16()[:13380]; an = np.where(M[:, O16['bacino']] > .6)[0]; G = Lega(); y0 = 1.15; giro = V[an][np.abs(V[an][:, 1] - y0) < .18]; m = giro.mean(0)
    def fuori(a, y=y0): q = V[an][np.abs(V[an][:, 1] - y) < .25]; d = np.array([np.sin(a), 0, np.cos(a)]); return d, m * [1, 0, 1] + [0, y, 0] + d * (((q - m) @ d).max() + .10)
    for k in range(22): a = k / 22 * 2 * np.pi; d, c = fuori(a); G.metti(maglia(c, np.array([np.cos(a), .0, -np.sin(a)]), [0, 1., 0] if k % 2 else d, .30, .17, .065, k), c, dict(bacino=1), an)
    g = np.random.default_rng(9)
    for a0, lungo in ((0, 3.6), (np.pi, 3.4)):
        A = np.linspace(-1.0, 1.0, 9); X = np.zeros((8, 9, 3)); W = np.zeros((8, 9, 2)); orlo = lungo * (1 - .25 * np.abs(A)) * g.uniform(.72, 1.05, 9)
        for j, a in enumerate(A):
            d, c = fuori(a0 + a)
            for i in range(8): t = i / 7; X[i, j] = c + d * (.02 + .30 * t + .05 * np.sin(j * 2.1) * t) - [0, orlo[j] * t, 0]; W[i, j] = [j / 8, 1 - t]
        p, uv, F = N.griglia(X, W); G.metti((p, np.c_[.52 + .46 * uv[:, 0], .02 + .46 * uv[:, 1]], F), [0, y0 - .4, 1.1 * np.cos(a0)], dict(bacino=1), an)
    im = quadro(); cu = N.cuoio(L // 2).astype('f4'); im[L // 2:, L // 2:] = np.uint8(np.clip(cu * np.linspace(1.05, .55, L // 2)[:, None, None], 0, 255)); return G.fine(im)
