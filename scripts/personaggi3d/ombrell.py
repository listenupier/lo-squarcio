"""Ombrell, «Fauci di stoffa»: una razza di tela marcia che striscia piatta; le pieghe si aprono in una bocca larga quanto lei. python3 ombrell.py
   Due lembi (sopra e sotto) uniti sul bordo di dietro e aperti davanti: la bocca e' la fessura. Ossa: schiena a tre, ali a tre per parte, labbro sopra, labbro sotto, coda a sei."""
import cv2
import numpy as np
from creatura import *

LARGO, FONDO = .62, .50


def orlo(u):
    """u = -1..1 da un'ala all'altra: (x, z davanti, z dietro) del contorno"""
    a = np.abs(u); x = u * LARGO; return x, .36 - .34 * a ** 1.9 + .030 * np.cos(17 * u) + .018 * np.sin(31 * u + 1), -.40 + .46 * a ** 1.35 + .035 * np.sin(23 * u) + .02 * np.cos(41 * u)


def gonfio(u, v): # quanto e' spesso il corpo: alto in mezzo, niente sugli orli
    return np.clip(1 - np.abs(u) ** 2.2, 0, 1) ** .9 * np.clip(np.sin(np.pi * np.clip(v, 0, 1) ** .8), 0, 1) ** .7


def corpo():
    ossa = {'bacino': (None, (0, -.44, -.10)), 'petto': ('bacino', (0, -.43, .08)), 'labbro': ('petto', (0, -.42, .14)), 'gola': ('petto', (0, -.475, .14))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'ala1' + l: ('bacino', (s * .17, -.45, -.02)), 'ala2' + l: ('ala1' + l, (s * .33, -.46, .01)), 'ala3' + l: ('ala2' + l, (s * .48, -.47, .03))})
    for i in range(6): ossa[f'coda{i}'] = (f'coda{i - 1}' if i else 'bacino', (0, -.45 - .005 * i, -.34 - .10 * i))
    c = Creatura(ossa, {}); nm = c.nomi; g = np.random.default_rng(12)

    def pesi(P, sopra):
        x, z = P[:, 0], P[:, 2]; a = np.abs(x); Q = np.zeros((len(P), len(nm))); S = lambda t, p, q: (lambda k: k * k * (3 - 2 * k))(np.clip((t - p) / (q - p), 0, 1))
        w1, w2, w3 = S(a, .10, .24), S(a, .25, .41), S(a, .40, .56); avanti = S(z, .02, .24) * (1 - .55 * w2); ce = 1 - w1; pt = S(z, -.08, .10)
        for l, m in (('D', x < 0), ('S', x >= 0)): Q[:, nm.index('ala1' + l)] = m * w1 * (1 - w2) * (1 - avanti); Q[:, nm.index('ala2' + l)] = m * w2 * (1 - w3) * (1 - avanti); Q[:, nm.index('ala3' + l)] = m * w3 * (1 - avanti)
        Q[:, nm.index('labbro' if sopra else 'gola')] = avanti; Q[:, nm.index('petto')] = ce * (1 - avanti) * pt; Q[:, nm.index('bacino')] = ce * (1 - avanti) * (1 - pt); return Q / Q.sum(1, keepdims=True)

    def metti(p, sopra): c.pz.append(p); c.Q.append(pesi(p[0], sopra))
    n, m = 57, 27; u = np.linspace(-1, 1, n); v = np.linspace(0, 1, m); U, V = np.meshgrid(u, v, indexing='ij'); X, ZA, ZD = orlo(U); Z = ZD + (ZA - ZD) * V; B = gonfio(U, V)
    pieghe = .026 * np.sin(9 * U + 1.2 * np.sin(3 * V)) * (.25 + B) * np.sin(np.pi * np.clip(V, .05, 1) ** .7)
    dosso = -.468 + .215 * B + .045 * np.exp(-(U / .10) ** 2) * np.sin(np.pi * V) + pieghe * .8 + .050 * np.clip(V - .8, 0, 1) * 5 * (1 - U * U); sotto = -.492 + .006 * np.sin(19 * U + 9 * V) + .004
    SU = np.stack([X, dosso, Z], -1); GIU = np.stack([X, sotto, Z], -1); DS = SU - [0, .014, 0] - np.stack([X * 0, .035 * B, .01 * V], -1); DG = GIU + np.stack([X * 0, .012 + .012 * B, -.01 * V], -1)
    metti(foglio(SU, 0, gira=True), True); metti(foglio(GIU, 0), False); metti(foglio(DS, 1), True); metti(foglio(DG, 1, gira=True), False) # pelle sopra, pelle sotto, palato, lingua
    metti(foglio(np.stack([SU[:, -1], DS[:, -1]], 1), 0, (0, .9, 1, 1), True), True); metti(foglio(np.stack([GIU[:, -1], DG[:, -1]], 1), 0, (0, .9, 1, 1)), False)
    metti(foglio(np.stack([SU[:, 0], GIU[:, 0]], 1), 0, (0, 0, 1, .08)), False)
    # altri strati di stoffa sopra il dorso: lembi strappati che sporgono di lato e indietro
    for k, (a, b, h, sp) in enumerate(((.10, .62, .012, .90), (.34, .84, .026, .74), (.58, .99, .040, .56))):
        q = np.linspace(-1, 1, 41); r = np.linspace(0, 1, 9); Q_, R_ = np.meshgrid(q, r, indexing='ij'); uu = Q_ * sp; strappo = .16 * np.abs(np.sin(4 * Q_ + k)) + .06 * np.sin(11 * Q_ + 2 * k) + .05 * np.sin(23 * Q_ + k); vv = b - (b - a + strappo) * R_; vv = np.clip(vv, -.10, 1); x, za, zd = orlo(uu); z = zd + (za - zd) * vv; i = lambda T: cv2.remap(T.astype('f4'), (np.clip(vv, 0, 1) * (m - 1)).astype('f4'), ((uu + 1) / 2 * (n - 1)).astype('f4'), cv2.INTER_LINEAR)
        y = i(dosso) + h * np.sin(np.pi * np.clip(R_ * .75 + .1, 0, 1)) * (1 - Q_ ** 6) + .012 + .018 * np.sin(8 * Q_ + 2 * k) * R_; P = np.stack([x, np.maximum(y, -.485), z], -1); metti(foglio(P, 2, (0, 0, 1, 1), False), True); metti(foglio(P - [0, .008, 0], 2, (0, 0, 1, 1), True), True)
    # frange pendenti lungo le ali e dietro
    for k in range(26):
        a = -1 + 2 * (k + .5) / 26; x, za, zd = orlo(a); d = .06 + .08 * g.random(); s = np.sign(a); w = .018 + .016 * g.random(); P = np.array([[[x + s * d * .5 * abs(a) * t + e * w * (1 - .8 * t), -.478 - .008 * t, zd - d * t * (1.1 - abs(a) * .6)] for e in (-1, 1)] for t in np.linspace(0, 1, 4)]); metti(foglio(P, 2, (.1, 0, .3, 1)), False); metti(foglio(P - [0, .004, 0], 2, (.1, 0, .3, 1), True), False)
    # denti: due file sopra e due sotto, sottili, lunghi, irregolari
    for fila, (vv, N_) in enumerate(((.97, 58), (.88, 44))):
        for k in range(N_):
            a = (-1 + 2 * (k + .5) / N_) * .90 + .012 * g.normal(); i = int(np.clip(round((a + 1) / 2 * (n - 1)), 0, n - 1)); j = int(vv * (m - 1)); l = (.045 + .070 * g.random()) * (1 - .45 * a * a) * (1 - .2 * fila); st = .012 * g.normal(size=2); r = .0075
            for T, sg, su in ((DS, -1, True), (DG, 1, False)):
                b = T[i, j] + [LARGO * (a - u[i]), 0, 0]; e = T[i, j]; b[1] = e[1] - sg * .004; metti(spina([b, b + [st[0] * .4, sg * l * .55, .012], b + [st[0], sg * l, -.004 + st[1]]], [r, r * .75, .0006], q=3, n=5, passi=4, dentro=(0, 0, .5, 1)), su)
    # ventose viola scuro nel palato e occhi ciechi: bottoni di pus lungo le cuciture
    for a, b in ((-.34, .70), (-.24, .60), (.30, .72), (.20, .55), (-.13, .74), (.40, .58)): i = int((a + 1) / 2 * (n - 1)); j = int(b * (m - 1)); metti(palla(SU[i, j] + [0, .012, 0], (.020, .015, .017), q=3, n=8, dentro=(.5, 0, 1, 1)), True)
    # coda: corda di stoffa attorcigliata, con un uncino
    P = tubo([(0, -.452, -.24)] + [(0, -.455 - .005 * i, -.34 - .10 * i) for i in range(6)] + [(0, -.485, -.92)], [.075, .050, .040, .032, .026, .020, .015, .004], n=10, passi=30, q=2, forma=lambda P, S, A, C: C + (P - C) * (1 + .22 * np.cos(3 * A + 40 * S))[..., None]); c.metti(P, ['bacino'] + [f'coda{i}' for i in range(6)], 6)
    c.metti(spina([(0, -.48, -.86), (0, -.45, -.93), (0, -.40, -.95), (0, -.37, -.91)], [.014, .012, .008, .001], q=3, dentro=(0, 0, .5, 1)), 'coda5'); return c


def tela(base, seme, L=512):
    """tela di sacco marcia: trama fine e piatta, poche pieghe larghe e morbide, colature d'umido, muffa"""
    c, n = macchie(base, seme, .22, .06); y, x = np.mgrid[0:L, 0:L].astype('f4') / L; trama = .5 * np.sin(x * G * 85) + .5 * np.sin(y * G * 85 + n[1]); f = .5 + .5 * np.sin((y * 3 + .10 * n[0]) * G); h = .035 * trama + .30 * f + .05 * n[1]
    c = N.rilievo(cv2.GaussianBlur(h.astype('f4'), (0, 0), 1.2), c * (.84 + .16 * f)[..., None], .9); c = mescola(c, (48, 41, 34), np.clip(n[0] * .8 + n[1] * .3 - .15, 0, 1) * .75); c = mescola(c, (50, 34, 46), np.clip(-n[0] * .7 + n[1] * .4 - .35, 0, 1) * .75)
    cuciture = np.clip(1 - np.abs(((y * 3 + .03 * n[1]) % 1) - .5) * 90, 0, 1) * (np.sin(x * G * 40) > -.2); return mescola(c, (22, 18, 16), cuciture * .8), n


def quadri():
    L = 512; a, n = tela((112, 102, 70), 501); y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    v, q = macchie((38, 19, 34), 511, .28, .10); f = .5 + .5 * np.sin((x * 8 + .6 * q[0] + .3 * np.sin(y * 9)) * G); v = N.rilievo(cv2.GaussianBlur(f.astype('f4'), (0, 0), 2), v * (.6 + .6 * f)[..., None], 1.6); v = mescola(v, (74, 32, 44), np.clip(q[1] * .7 - .3, 0, 1) * .7)
    s, _ = tela((88, 80, 58), 521); o = osso(531, (186, 170, 120)); o[:, L // 2:] = macchie((116, 106, 66), 532, .2, .1)[0][:, L // 2:]; return [a, v, s, o]


if __name__ == '__main__': corpo().scrivi('ombrell', quadri(), 1.7)
