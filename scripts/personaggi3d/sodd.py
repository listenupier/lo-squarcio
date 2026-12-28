"""Sodd: massa gobba che cammina sulle nocche. La schiena e' un grappolo di sacche giallastre cucite con lo spago; la testa,
   piccola e senza occhi, ha una bocca che si apre in verticale. Pezzi per mostri.py, misure in decimetri sul corpo di riferimento"""
import cv2
import numpy as np
from scipy.spatial import cKDTree
import umano as U, immagini as I, nostri as N, drago as D
from immagini import rumore

V, O16, L = N.PELLE, N.O16, 1024
uno = lambda v: v / np.linalg.norm(v)


def carne(lato=1024):
    """fuliggine con chiazze di zolfo; piu' chiara su nocche e petto"""
    a = np.array(I.Image.open(I.SISTEMA + I.MEZZO).convert('RGB').resize((lato, lato), I.Image.LANCZOS)).astype('f4'); g = I.luce(a)[..., None]; d = g - cv2.GaussianBlur(g[..., 0], (0, 0), 18)[..., None]; p = np.nan_to_num(I.posizioni(lato))
    n1, n2, n3 = rumore(lato, 8, 61), rumore(lato, 36, 62), rumore(lato, 120, 63, 3); col = np.array([74, 68, 62], 'f4') * (1 + .16 * n2 + .08 * n3)[..., None] + d * 2.6
    z = np.clip(n1 * .9 + n2 * .4 - .45, 0, 1)[..., None] * .70; col = col * (1 - z) + z * np.array([136, 108, 66]) * (1 + .16 * n3[..., None])
    alto = np.clip((p[..., 1] - 3.) / 3.5, 0, 1) * np.clip((-p[..., 2] + .4) / 1., 0, 1); col = col * (1 - .55 * alto[..., None]) + .55 * alto[..., None] * np.array([132, 104, 68]) # verso le sacche la pelle ingiallisce
    ven = np.exp(-(rumore(lato, 11, 64, 3) / .05) ** 2)[..., None] * .35; col = col * (1 - ven) + ven * np.array([40, 34, 36])
    return np.uint8(np.clip(col, 0, 255))


def pelle_sacca():
    """zolfo sporco, vene livide, base scura; due cuciture grosse con lo spago (u = 0,25 e 0,75). Sotto: spago, denti, buio come in drago.zona"""
    H = int(.6 * L); y, x = np.mgrid[0:H, 0:L].astype('f4'); v = 1 - y / H; n1, n2, n3 = (rumore(L, k, q, 4)[:H] for k, q in ((6, 51), (28, 52), (110, 53)))
    col = np.array([152, 120, 90], 'f4') * (1 + .12 * n1 + .10 * n2 + .05 * n3)[..., None]; r = np.clip(n1 * .7 + n2 * .5 - .3, 0, 1)[..., None] * .55; col = col * (1 - r) + r * np.array([112, 66, 56])
    ven = np.exp(-(rumore(L, 10, 54, 3)[:H] / .05) ** 2)[..., None] * .50; col = col * (1 - ven) + ven * np.array([92, 58, 66]); giu = np.clip((.66 - v + .12 * n2 + .08 * n1) / .50, 0, 1)[..., None] ** 1.2; col = col * (1 - .86 * giu) + .86 * giu * np.array([46, 37, 31])
    ru = np.abs(np.sin(x / L * 2 * np.pi * 9 + 2.5 * n1)) ** 5 * (np.clip(.62 - v, 0, .40) + np.clip(v - .84, 0, .16)) * 2.; h = .55 - .5 * ru + .10 * n2 + .05 * n3; spago = np.zeros((H, L), 'f4')
    for c in (.25, .75):
        q = (x / L - c) * L + 7 * np.sin(v * 21 + c * 9); h -= .55 * np.exp(-(q / 7) ** 2); col *= (1 - .55 * np.exp(-(q / 11) ** 2))[..., None]; b = np.abs(((v * 13 + c) % 1) - .5) * 2; cr = (np.abs(((v * 13 + c + q / 70) % 1) - .5) < .13) & (np.abs(q) < 30); spago = np.maximum(spago, cr.astype('f4')); buco = np.exp(-((np.abs(q) - 31) / 6) ** 2) * (np.abs(((v * 13 + c + np.sign(q) * .44) % 1) - .5) < .16); col *= (1 - .7 * buco)[..., None]
    s = cv2.GaussianBlur(spago, (0, 0), 1.2); h = h + .5 * s; col = col * (1 - s[..., None]) + s[..., None] * np.array([150, 126, 90]) * (.8 + .25 * np.sin((x + y) * 1.1))[..., None]; im = np.zeros((L, L, 3), 'f4'); im[:H] = N.rilievo(cv2.GaussianBlur(h.astype('f4'), (0, 0), 1.2), col, .9)
    q = D.immagine().astype('f4'); im[H:] = q[H:]; im[int(.62 * L):int(.80 * L), 512:int(.63 * L)] *= np.array([.86, .78, .56]); k = slice(int(.82 * L), L); yy = np.arange(L - int(.82 * L)); im[k] = (np.array([122, 100, 68], 'f4'))[None, None] * (.75 + .35 * np.sin(np.arange(L)[None] * .35 + yy[:, None] * .5))[..., None]
    return np.uint8(np.clip(im, 0, 255))


def mano(a, b):
    """altezza di una mano aperta che preme da dentro, nel piano (a, b)"""
    h = np.exp(-(np.hypot(a / .52, (b + .30) / .55)) ** 4) * .85
    for x0, x1, y1 in ((-.40, -.62, .92), (-.14, -.20, 1.22), (.12, .20, 1.24), (.36, .58, 1.02), (-.42, -1.02, .18)):
        p, q = np.array([x0, .05 if x0 != -.42 else -.45]), np.array([x1, y1]); d = q - p; t = np.clip(((a - p[0]) * d[0] + (b - p[1]) * d[1]) / (d @ d), 0, 1); h = np.maximum(h, np.exp(-(np.hypot(a - p[0] - t * d[0], b - p[1] - t * d[1]) / .15) ** 2) * (.80 + .20 * t))
    return h


def sacca(c, su, r, lunga=1.2, seme=0, righe=13, colonne=20, preme=None, nodo=False):
    """otre di pelle: base stretta nella schiena, pancia gonfia, a volte la cima strozzata dallo spago"""
    g = np.random.default_rng(seme); su = uno(np.array(su, float)); a = uno(np.cross(su, [.3, .2, 1.])); b = np.cross(su, a); t = np.linspace(0, 1, righe); T = np.linspace(0, 2 * np.pi, colonne, endpoint=False) + g.uniform(0, 6)
    e = np.pi * (.16 + .84 * t); rr = np.sin(e) ** .80 * (1 + .10 * np.sin(e * 2)); hh = -np.cos(e) * lunga
    if nodo: k = np.clip((t - .80) / .2, 0, 1); rr = np.where(k > 0, np.maximum(rr, .15 + .16 * np.sin(k * np.pi * 1.1 - .6)), rr); hh = hh + .28 * k
    f = g.uniform(0, 6, 3); P = np.zeros((righe, colonne, 3))
    for i in range(righe): w = r * rr[i] * (1 + .11 * np.sin(2 * T + f[0] + 2 * t[i]) + .06 * np.sin(3 * T + f[1] - 2 * t[i]) + .02 * np.sin(7 * T + f[2]) * (1 - t[i])); w *= 1 - .07 * np.exp(-(np.cos(T - T[0]) / .16) ** 2); P[i] = c + su * hh[i] * r + (np.cos(T)[:, None] * a + np.sin(T)[:, None] * b) * w[:, None]
    q = np.clip(((P - c) @ su) / (r * lunga) * .5 + .5, 0, 1); P[..., 1] -= r * .34 * q ** 2 * (1 - abs(su[1])) ** .5; gi = np.clip(-(P[..., 1] - c[1]) / r, 0, 1); P = c + (P - c) * (1 + .20 * gi * q)[..., None] # il peso le fa pendere
    P[-1] = P[-1].mean(0) if not nodo else P[-1]
    if preme: # la mano spinge verso 'dove', con le dita verso 'dita'
        dove, dita, forza = preme; n = uno(np.array(dove, float)); y = uno(np.array(dita, float) - n * (n @ np.array(dita, float))); x = np.cross(y, n); q = P - c; m = mano(q @ x, q @ y) * ((q @ n) > .2 * r); m2 = np.exp(-(np.hypot(q @ x, q @ y) / 1.35) ** 4) * ((q @ n) > 0); P = P + n * (m * forza + m2 * forza * .35)[..., None]
    return D.anelli(P, 'pelle')


def sacche():
    M = U.pesi16()[:13380]; pz, R, W, O, Q = [], [], [], [], []; tr = np.where((M[:, O16['busto']] + M[:, O16['bacino']] + M[:, O16['manto']] > .8) & (N.N_PELLE[:, 2] < -.2))[0]; k3 = cKDTree(V[tr])

    def metti(p, base, molle):
        P = p[0]; t = tr[k3.query(base, k=24)[1]]; t = t[[0, 9, 20]]; pz.append(p); R.append(np.tile(t, (len(P), 1))); W.append(np.tile([1 / 3] * 3, (len(P), 1))); O.append(P - V[t].mean(0)); q = np.zeros(16); q[O16['manto']] = molle; q[O16['busto']] = 1 - molle; q = M[t].mean(0) * .5 + q * .5 if base[1] < 2.6 else q; Q.append(np.tile(q, (len(P), 1)))
    for c, su, r, l, molle, x in (
        ((.25, 6.2, -1.45), (.05, .75, -.75), 2.05, 1.05, .45, {}), ((1.75, 6.2, -.95), (.75, .75, -.25), 1.50, 1.1, .30, dict(righe=44, colonne=64, preme=((.55, .72, .42), (.75, .2, -.6), .46))),
        ((-1.75, 5.9, -1.0), (-.8, .6, -.35), 1.50, 1.2, .30, dict(nodo=True)), ((-.95, 6.75, -1.35), (-.25, .75, -.5), 1.05, 1.05, .50, {}), ((1.45, 4.0, -1.25), (.6, .1, -.8), 1.55, 1.05, .25, {}), ((-1.05, 3.7, -1.35), (-.35, .05, -.95), 1.75, 1.0, .25, {}),
        ((.55, 2.3, -1.15), (.2, -.1, -1.), 1.35, .95, .10, dict(nodo=True)), ((1.35, 7.1, -1.15), (.45, .8, -.4), .70, 1.2, .5, dict(nodo=True)), ((-2.75, 6.2, -.35), (-.9, .5, 0), .85, 1.1, .1, {}), ((.05, 4.6, -1.7), (.1, .2, -1.), 1.0, 1.1, .3, {}), ((-1.9, 4.9, -.9), (-1., .1, -.4), .95, 1.1, .2, {}), ((-.25, .75, -.75), (-.1, -.35, -.9), 1.30, .9, 0, {})):
        c = np.array(c, float); metti(sacca(c, su, r, l, seme=int(abs(c[0]) * 100 + c[1] * 7), **x), c, molle)
        if x.get('nodo'): s = uno(np.array(su, float)); o = c + s * r * (l * .84 + .10); a = uno(np.cross(s, [.3, .2, 1])); b = np.cross(s, a); metti(D.corno([o + (a * np.cos(k) + b * np.sin(k)) * r * .27 + s * .02 * k for k in np.linspace(0, 6.4, 12)], [.055] * 12, 5, 18, 'piastre'), c, molle)
    P, UV, F = N.unisci(pz); return dict(R=np.concatenate(R), W=np.concatenate(W), O=np.concatenate(O), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=np.concatenate(Q), quadro=pelle_sacca())


def testa(rigido):
    """due guance senza occhi strette attorno a una bocca verticale: denti sui due lati, gola nera"""
    pz = []; g = np.random.default_rng(5)
    for s in (1, -1):
        z = np.linspace(-.7, 1.62, 18); q = (z + .7) / 2.32; apre = .10 + .30 * np.clip((z - .1) / 1.5, 0, 1) ** 1.2; largo = .62 * np.sin(np.pi * (.12 + .80 * q)) ** .6; alto = 1.05 * np.sin(np.pi * (.16 + .74 * q)) ** .55; su, giu = 7.72 + alto * .92, 7.72 - alto

        def onde(P, T): return P + (P - P.mean(1, keepdims=True)) * (.05 * np.sin(P[:, :, 2:3] * 9 + 3 * np.sin(T)[None, :, None]) + .04 * np.sin(3 * T)[None, :, None])
        P = D.loft(z, largo * .62, su, giu, 22, 2.3, onde); P[..., 0] += s * (np.r_[apre[0], apre, apre[-1]] + np.r_[largo[0], largo, largo[-1]] * .50)[:, None]; pz.append(D.anelli(P, 'pelle'))
        for i, t in enumerate(np.linspace(-1.0, .92, 12)): # denti lungo il bordo, dal mento alla fronte
            zz = 1.52 - .55 * t * t; b = np.array([s * (.13 + .30 * np.clip((zz - .1) / 1.5, 0, 1)), 7.70 + t * .86, zz]); l = g.uniform(.24, .50) * (1.2 - .5 * abs(t)); d = uno(np.array([-s * .75, g.normal(0, .15) - .12 * t, .55])); pz.append(D.corno([b - d * .10 + [s * .12, 0, -.05], b + d * l * .5, b + d * l], [.085, .062, .005], 6, 4, 'denti'))
        for t in np.linspace(-.7, .7, 7): b = np.array([s * .26, 7.70 + t * .9, .85]); d = uno(np.array([-s * .8, 0, .3])); l = g.uniform(.16, .30); pz.append(D.corno([b, b + d * l * .5, b + d * l], [.06, .045, .005], 5, 4, 'denti'))
    z = np.linspace(-.3, 1.18, 6); pz.append(D.anelli(D.loft(z, z * 0 + .36, z * 0 + 8.45, z * 0 + 6.95, 12), 'buio'))
    y = np.linspace(6.2, 8.0, 8); T = np.linspace(0, 2 * np.pi, 24, endpoint=False) + np.pi; r = np.interp(y, [6.2, 6.8, 7.4, 8.0], [1.35, 1.15, .92, .55]); P = np.array([[[np.sin(t) * r[i] * 1.15, y[i], -.25 - np.cos(t) * r[i] * .85] for t in T] for i in range(8)]); p, uv, F = D.anelli(P, 'pelle'); uv[:, 1] = .40 + (uv[:, 1] - .40) * .3; pz.append((p, uv, F))
    M = U.pesi16()[:13380]; te = M[:, O16['testa']]; im = pelle_sacca().astype('f4'); H = int(.6 * L); n = rumore(L, 12, 71)[:H]; im[:H] = im[:H] * np.array([.84, .74, .76]) * (1 + .18 * n[..., None]) + 14
    z = rigido(pz, te > .95, [[-.75, 8.5, .3], [.75, 8.5, .3], [0, 9.3, .4]], dict(testa=1), np.uint8(np.clip(im, 0, 255)), np.where((V[:, 1] > 7.05) & (np.abs(V[:, 0]) < 1.2) & (te > .02))[0].tolist())
    P = N.unisci(pz)[0]; b = np.clip((7.3 - P[:, 1]) / .8, 0, 1) * (P[:, 2] < .7); z['pesi'][:, O16['testa']] = 1 - b; z['pesi'][:, O16['busto']] = b; return z
