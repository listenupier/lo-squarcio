"""Kordath, «Battaglio»: bestia massiccia dalle spalle enormi; la testa e' un battaglio di bronzo senza faccia, il petto una campana crepata con dentro una lingua. python3 kordath.py"""
import cv2
import numpy as np
from creatura import *

CAMP = [(0, .095, .335), (0, .100, .290), (0, .110, .200), (0, .120, .100), (0, .125, .030), (0, .125, .0)] # dalla bocca, davanti, verso il fondo
LING = [(0, .080, .080), (0, .045, .200), (0, -.005, .315), (0, -.095, .370), (0, -.185, .365)]


def corpo():
    ossa = {'bacino': (None, (0, -.10, -.20)), 'petto': ('bacino', (0, .01, -.08)), 'collo': ('petto', (0, .270, .060)), 'testa': ('collo', (0, .345, .235)), 'coda': ('bacino', (0, -.08, -.34))}
    for i, p in enumerate(LING[:4]): ossa[f'lingua{i}'] = (f'lingua{i - 1}' if i else 'petto', p)
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .240, .165, .030)), 'gomito' + l: ('spalla' + l, (s * .345, -.110, -.020)), 'pugno' + l: ('gomito' + l, (s * .300, -.410, .130)), 'anca' + l: ('bacino', (s * .115, -.120, -.21)), 'ginocchio' + l: ('anca' + l, (s * .170, -.275, -.110)), 'piede' + l: ('ginocchio' + l, (s * .150, -.455, -.215))})
    c = Creatura(ossa, dict(testa=(0, .20, .43), petto=(0, .16, .06), coda=(0, -.22, -.42), lingua3=LING[4])); g = np.random.default_rng(191)
    pelle = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(4 * A + 8 * S) + .03 * np.sin(9 * A - 13 * S) + .015 * np.sin(21 * A + 10 * S))[..., None]
    # tronco: groppa bassa, schiena che sale in una gobba di muscoli
    c.metti(tubo([(0, -.11, -.36), (0, -.10, -.31), (0, -.07, -.21), (0, .02, -.10), (0, .13, -.01), (0, .200, .070), (0, .235, .130), (0, .25, .16)], [.02, .105, .150, .185, .245, .235, .130, .03], [.02, .100, .140, .165, .175, .135, .080, .02], n=30, passi=44, q=0, dorso=(0, 1, -.3), forma=pelle), ['bacino', 'petto'], 4)
    for k in range(9): z = .10 - .052 * k; yy = [.325, .335, .300, .245, .185, .130, .085, .050, .015][k]; c.metti(spina([(0, yy - .035, z), (.006 * g.normal(), yy + .028, z - .020), (.012 * g.normal(), yy + .062 - .004 * k, z - .055)], [.026, .017, .002], q=2, n=7, passi=6), 'petto' if k < 5 else 'bacino')
    # il petto-campana: bocca in avanti, labbro grosso, una crepa vera (il bordo manca)
    w = [.190, .188, .165, .150, .120, .012]; n = 48; th = np.linspace(-np.pi, np.pi, n); X = [linea(np.linspace(0, 1, 6), [p[j] for p in CAMP]) for j in range(3)]; W = linea(np.linspace(0, 1, 6), w)
    def camp(S, k=1.): # la crepa parte dal labbro in basso a destra e sale stringendosi
        out = []
        for u in S:
            C = np.array([float(x(u)) for x in X]); larga = .20 * max(0, 1 - u / .62) ** .8; q = []
            for t in th: a0 = -2.25 + .22 * np.sin(u * 17) + .10 * np.sin(u * 41); d = (t - a0 + np.pi) % G - np.pi; d = np.sign(d if d else 1) * (larga + abs(d) * (1 - larga / np.pi)); a = a0 + d; r = float(W(u)) * k * (1 + .06 * np.exp(-((u - .03) / .04) ** 2) + .028 * np.exp(-((u - .22) / .015) ** 2) + .028 * np.exp(-((u - .28) / .015) ** 2) - .07 * np.exp(-((a - 1.2) / .3) ** 2 - ((u - .3) / .1) ** 2)); q.append(C + [np.sin(a) * r, np.cos(a) * r * .98, 0])
            out.append(q)
        return np.array(out)
    # le due estremita' della griglia cadono in alto dietro (a = ±pi), chiuse una sull'altra
    S = np.linspace(0, 1, 26); P = camp(S); th = np.linspace(-2.25, -2.25 + G, n); P = camp(S); I_ = camp(np.linspace(0, .9, 16), .90); ori = lambda Q, fuori: bool((np.cross(Q[1, n // 3] - Q[0, n // 3], Q[1, n // 3 + 1] - Q[0, n // 3 + 1 - 1]) @ (Q[0, n // 3] - np.array(CAMP[0])) > 0) != fuori)
    c.metti(foglio(P, 1, gira=ori(P, True)), 'petto'); c.metti(foglio(I_, 3, (0, 0, .5, .5), gira=ori(I_, False)), 'petto'); O_ = np.stack([I_[0], P[0]], 0); c.metti(foglio(O_, 1, (0, 0, .08, 1)), 'petto'); c.metti(foglio(O_, 1, (0, 0, .08, 1), True), 'petto')
    for a in np.linspace(-1.5, 1.5, 8): # carne che stringe la campana
        b = np.array([np.sin(a) * .175, .115 + np.cos(a) * .170, .10]); c.metti(tubo([b - [0, 0, .09], b + [0, .012, 0], b + [np.sin(a) * -.012, np.cos(a) * -.012, .10], b + [np.sin(a) * -.010, np.cos(a) * -.010, .150]], [.040, .036, .020, .002], n=8, passi=10, q=0, forma=pelle), 'petto')
    # la lingua
    c.metti(tubo(LING, [.050, .062, .060, .050, .010], [.034, .036, .030, .022, .006], n=16, passi=34, q=3, dorso=(0, 1, .2), dentro=(0, .5, .5, 1), forma=lambda P, S, A, C: C + (P - C) * (1 - .16 * np.exp(-(A / .35) ** 2) + .03 * np.sin(6 * A + 11 * S))[..., None]), [f'lingua{i}' for i in range(4)], 5)
    # collo come un cavo di tendini, testa a battaglio: gambo, pera, puntale. nessuna faccia
    c.metti(tubo([(0, .20, .03), (0, .265, .075), (0, .320, .150), (0, .345, .225), (0, .340, .270)], [.130, .095, .062, .048, .040], [.100, .080, .058, .048, .040], n=18, passi=24, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .10 * np.abs(np.sin(4 * A + 3 * S)))[..., None]), ['petto', 'collo'], 5)
    c.metti(tubo([(0, .347, .205), (0, .345, .245), (0, .328, .290), (0, .295, .335), (0, .245, .385), (0, .200, .425), (0, .168, .453), (0, .140, .478), (0, .118, .498), (0, .108, .505)], [.052, .040, .042, .070, .112, .118, .080, .044, .042, .006], n=26, passi=48, q=1, dorso=(1, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.exp(-((S - .16) / .02) ** 2) + .04 * np.exp(-((S - .72) / .015) ** 2) - .10 * np.exp(-((A - .6) / .45) ** 2 - ((S - .50) / .08) ** 2) - .07 * np.exp(-((A + 1.8) / .4) ** 2 - ((S - .56) / .07) ** 2))[..., None]), 'testa')
    # braccia enormi, pugni a terra; gambe corte
    for l, s in (('D', -1), ('S', 1)):
        A, E, W_ = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'pugno')); c.metti(tubo([A * [.45, 1, 1] + [0, .03, 0], A * [.9, 1, 1] + [0, .012, 0], A * .6 + E * .4, E, E * .6 + W_ * .4, E * .15 + W_ * .85, W_], [.135, .150, .112, .080, .092, .060, .062], [.130, .150, .115, .082, .094, .060, .058], n=20, passi=38, q=0, dorso=(0, 0, 1), forma=pelle), ['petto', 'spalla' + l, 'gomito' + l, 'pugno' + l], 5)
        for k in range(5): a = -.9 + .45 * k; b = A + np.array([s * .115 * np.cos(a * .5), .095 - .03 * abs(k - 2), .10 * np.sin(a)]); c.metti(spina([b - [s * .02, .02, 0], b + [s * .022, .035, -.010], b + [s * .040, .075, -.030]], [.026, .016, .002], q=2, n=7, passi=6), 'spalla' + l)
        for j, x in enumerate((-.048, -.016, .016, .048)): b = W_ + [x, -.005, .020]; c.metti(tubo([b - [0, 0, .03], b + [x * .15, .004, .034], b + [x * .2, -.030, .056], b + [x * .15, -.062, .030], b + [0, -.066, -.004]], [.024, .026, .024, .021, .010], n=9, passi=14, q=0), 'pugno' + l)
        c.metti(tubo([W_ + [-s * .035, 0, 0], W_ + [-s * .076, -.02, .020], W_ + [-s * .070, -.058, .044]], [.024, .022, .010], n=8, passi=9, q=0), 'pugno' + l); r = W_ * .72 + E * .28; ax = uno(W_ - E); e1 = uno(np.cross(ax, [1, 0, 0])); e2 = np.cross(ax, e1); c.metti(tubo([r + (e1 * np.sin(t) + e2 * np.cos(t)) * .078 for t in np.linspace(-np.pi, np.pi, 15)], [.016] * 15, [.024] * 15, n=8, passi=26, q=1, dorso=tuple(ax)), 'gomito' + l) # fascia di bronzo cresciuta nel polso
        A, E, W_ = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); c.metti(tubo([A * [.6, 1, 1] + [0, .03, 0], A, A * .5 + E * .5, E, E * .5 + W_ * .5, W_], [.100, .105, .092, .066, .052, .046], [.110, .115, .098, .068, .054, .048], n=18, passi=28, q=0, dorso=(0, 0, 1), forma=pelle), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 5)
        for x in (-.034, 0, .034): b = W_ + [x, -.008, .01]; c.metti(tubo([b, b + [x * .5, -.006, .055], b + [x * .7, -.030, .100], b + [x * .7, -.040, .122]], [.028, .025, .017, .002], n=8, passi=10, q=0), 'piede' + l)
    c.metti(tubo([(0, -.09, -.33), (0, -.13, -.38), (0, -.20, -.41), (0, -.25, -.41)], [.045, .032, .018, .002], n=10, passi=12, q=0), 'coda'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((82, 78, 76), 1901, .15, .04); c = N.rilievo(cv2.GaussianBlur((.13 * n[1] + .10 * n[0]).astype('f4'), (0, 0), 4), c, 1.1); c = mescola(c, (52, 50, 50), np.clip(n[0] * .8 + n[1] * .25, 0, 1) * .6); c = mescola(c, (100, 74, 68), np.clip(-n[0] * .7 + n[1] * .5 - .45, 0, 1) * .35)
    b, m = macchie((104, 88, 64), 1911, .09, .04); b = mescola(b, (74, 80, 70), np.clip(m[0] * .9 + m[1] * .5 - .05, 0, 1) * .55); b = mescola(b, (54, 44, 34), np.clip(-m[0] * .8 + m[1] * .5 - .4, 0, 1) * .8); b = N.rilievo(cv2.GaussianBlur((.10 * m[1]).astype('f4'), (0, 0), 3), b, 1.)
    e = np.zeros((L, L, 3), 'f4') + (24, 22, 18); l_, k = macchie((112, 56, 58), 1921, .12, .03); l_ = mescola(l_, (64, 28, 34), np.clip(k[0] * .8 + .1, 0, 1) * .8); e[:L // 2, :L // 2] = l_[:L // 2, :L // 2]; return [c, b, osso(1931, (150, 142, 124)), e]


if __name__ == '__main__': corpo().scrivi('kordath', quadri(), 2.3)
