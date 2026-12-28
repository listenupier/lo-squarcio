"""Marchak, «Marchio rovente»: bestia tozza a quattro zampe, placche di ghisa sulla schiena, pelle ustionata, il muso e' un ferro da marchio. python3 marchak.py"""
import cv2
import numpy as np
from creatura import *


def corpo():
    ossa = {'bacino': (None, (0, -.04, -.28)), 'petto': ('bacino', (0, .02, .06)), 'collo': ('petto', (0, .04, .32)), 'testa': ('collo', (0, -.02, .48)), 'mandibola': ('testa', (0, -.10, .50)), 'coda': ('bacino', (0, .0, -.42))}
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'spalla' + l: ('petto', (s * .20, -.06, .22)), 'gomito' + l: ('spalla' + l, (s * .27, -.26, .15)), 'zampa' + l: ('gomito' + l, (s * .25, -.44, .24)), 'anca' + l: ('bacino', (s * .17, -.08, -.30)), 'ginocchio' + l: ('anca' + l, (s * .22, -.24, -.20)), 'piede' + l: ('ginocchio' + l, (s * .19, -.44, -.32))})
    c = Creatura(ossa, dict(testa=(0, -.03, .62), mandibola=(0, -.14, .66), coda=(0, -.10, -.62), petto=(0, .04, .30), bacino=(0, .0, .04)))

    def rugoso(P, S, A, C): return C + (P - C) * (1 + .035 * np.sin(9 * A + 14 * S) + .03 * np.sin(23 * S + 3 * A))[..., None]
    c.metti(tubo([(0, -.06, -.47), (0, -.03, -.42), (0, -.02, -.26), (0, -.04, -.02), (0, .02, .20), (0, .03, .34), (0, .0, .44), (0, -.02, .50)], [.01, .10, .175, .185, .235, .20, .145, .10], [.01, .10, .165, .175, .225, .20, .14, .10], n=30, passi=34, q=0, forma=rugoso), ['bacino', 'petto', 'collo', 'testa'], 4)
    # zampe a colonna, con unghioni di ghisa
    c.due(lambda s: tubo([(s * .13, .02, .20), (s * .21, -.07, .22), (s * .27, -.25, .15), (s * .255, -.38, .21), (s * .25, -.455, .25), (s * .25, -.47, .30)], [.10, .125, .085, .075, .090, .05], [.11, .13, .085, .070, .055, .03], n=16, passi=20, q=0, dorso=(0, 0, 1), forma=rugoso), ['petto', 'spalla*', 'gomito*', 'zampa*'])
    c.due(lambda s: tubo([(s * .10, .0, -.28), (s * .175, -.09, -.30), (s * .22, -.24, -.20), (s * .195, -.36, -.30), (s * .19, -.455, -.31), (s * .19, -.47, -.25)], [.09, .115, .080, .060, .075, .04], [.11, .14, .080, .060, .050, .03], n=16, passi=20, q=0, dorso=(0, 0, 1), forma=rugoso), ['bacino', 'anca*', 'ginocchio*', 'piede*'])
    for x0, z0, o in ((.25, .27, 'zampa*'), (.19, -.27, 'piede*')):
        for k in (-1, 0, 1): c.due(lambda s: spina([(s * x0 + k * .05, -.45, z0), (s * x0 + k * .06, -.445, z0 + .06), (s * x0 + k * .065, -.485, z0 + .12)], [.026, .024, .004], q=1), o)
    # placche di ghisa sovrapposte, dal collo alla groppa, piu' larghe sulle spalle; ognuna si alza sull'orlo di dietro
    for k, z in enumerate(np.linspace(.36, -.40, 7)):
        w = float(linea([-.45, -.3, 0, .2, .4], [.135, .20, .215, .265, .215])(z)); y = float(linea([-.45, -.2, 0, .2, .4], [-.06, -.02, -.04, .02, .02])(z)); a = np.linspace(-1.62, 1.62, 13) if k else np.linspace(-1.3, 1.3, 13); y -= 0 if k else .035; t = np.linspace(0, 1, 5)
        P = np.array([[[np.sin(x) * (w + .028 * u + .012 * np.cos(8 * x)), y + np.cos(x) * (w * .98 + .040 * u) + .016 * np.exp(-(x / .25) ** 2), z + .075 - .165 * u - .03 * np.cos(x * 1.5) * u] for x in a[::-1]] for u in t]); c.metti(piastra(P, .020, q=1), ['bacino', 'petto', 'collo'], 7)
        for x in (-.95, -.42, .42, .95): b = np.array([np.sin(x) * (w + .024), y + np.cos(x) * (w + .034), z - .045]); c.metti(palla(b, .015, q=1, n=6), ['bacino', 'petto', 'collo'], 7)
        if 0 < k < 6: # punte di ferro fuso colate dal bordo
            for x in (-.22, .22): n = np.array([np.sin(x), np.cos(x), 0]); b = np.array([0, y, z - .06]) + n * (w + .02); c.metti(spina([b, b + n * .05 + [0, 0, -.02], b + n * .10 + [0, 0, -.07]], [.030, .018, .002], q=1), ['bacino', 'petto', 'collo'], 7)
    c.due(lambda s: piastra(np.array([[[s * (.335 - .05 * u * u - .035 * v * v), -.02 - .19 * u, .22 + .115 * v * (1 - .3 * u) * -s] for v in np.linspace(-1, 1, 7)] for u in np.linspace(-.35, 1, 6)]), .02, q=1), 'spalla*')
    # testa: collare di ghisa, cranio bruciato, stelo, e il marchio che le fa da muso
    c.metti(tubo([(0, -.01, .44), (0, .02, .50), (0, .01, .58), (0, -.02, .645)], [.10, .125, .10, .062], [.10, .115, .085, .060], n=20, passi=14, q=0, forma=rugoso), 'testa')
    c.metti(tubo([(0, -.02, .60), (0, -.02, .615), (0, -.02, .66), (0, -.02, .665)], [.06, .085, .080, .045], n=18, passi=8, q=1), 'testa'); c.metti(tubo([(0, -.02, .65), (0, -.02, .74)], [.040, .036], n=12, passi=4, q=1), 'testa')
    T = np.linspace(0, G, 25); o = np.array([0, -.02, .755]); pr = np.array([[.001, -.018], [.150, -.018], [.158, 0], [.150, .018], [.001, .018]]); c.metti(foglio(np.array([[o + [np.sin(x) * r, np.cos(x) * r, h] for x in T] for r, h in pr]), q=3, dentro=(0, 0, .30, 1)), 'testa')
    segno = lambda p, r=.017: c.metti(tubo([o + [x, y, .030] for x, y in p], r, .020, n=8, passi=max(4, 5 * len(p)), q=3, dorso=(0, 0, 1), dentro=(.62, 0, 1, 1)), 'testa') # segno inventato, da dogana: un cerchio rotto e tre righe di conto
    segno([(np.sin(a) * .124, np.cos(a) * .124) for a in np.linspace(.25, G * .80, 15)]); segno([(-.085, .045), (.085, .045)], .015); segno([(-.085, -.005), (-.01, -.005)], .015); segno([(.03, -.005), (.085, -.005)], .015); segno([(-.06, -.055), (.02, -.055)], .015)
    # mandibola e denti: la bocca e' sotto il ferro
    c.metti(tubo([(0, -.095, .46), (0, -.125, .54), (0, -.145, .63), (0, -.135, .685)], [.075, .085, .062, .02], [.035, .036, .028, .012], n=14, passi=12, q=0), 'mandibola')
    for z, x, l in ((.55, .070, .045), (.59, .064, .060), (.63, .052, .050), (.665, .032, .070)): c.due(lambda s: spina([(s * x, -.125, z), (s * x * 1.12, -.10 + l * .3, z + .008), (s * x * 1.02, -.105 + l, z + .02)], [.012, .010, .001], q=2), 'mandibola'); c.due(lambda s: spina([(s * x * .95, -.05, z - .015), (s * x, -.075, z - .01), (s * x * .95, -.05 - l * .9, z)], [.011, .009, .001], q=2), 'testa')
    c.due(lambda s: palla((s * .085, .045, .575), (.020, .017, .020), q=3, n=8, dentro=(.62, 0, 1, 1)), 'testa') # occhi: due braci
    c.due(lambda s: spina([(s * .09, .08, .50), (s * .15, .13, .46), (s * .165, .19, .38), (s * .13, .22, .31)], [.034, .028, .018, .003], q=1, n=8, passi=10), 'testa')
    c.metti(tubo([(0, .0, -.42), (0, .02, -.50), (0, -.06, -.60), (0, -.17, -.66)], [.055, .040, .028, .008], n=10, passi=12, q=0), 'coda')
    for k in range(3): c.metti(spina([(0, .02 - .05 * k, -.50 - .05 * k), (0, .07 - .055 * k, -.54 - .055 * k), (0, .09 - .07 * k, -.60 - .06 * k)], [.018, .013, .002], q=1), 'coda')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((52, 42, 40), 401, .20, .10) # pelle ustionata: croste nere, crepe che bruciano dentro
    g = np.random.default_rng(6); from scipy.spatial import cKDTree; s = g.uniform(0, 1, (420, 2)); s = np.r_[s, s + [1, 0], s - [1, 0], s + [0, 1], s - [0, 1]]; d, i = cKDTree(s).query(np.c_[(x + .010 * n[1]).ravel(), (y + .010 * n[2]).ravel()], k=2); k = ((d[:, 1] - d[:, 0]) * 60).reshape(L, L); cr = np.clip(1 - k, 0, 1)
    h = cv2.GaussianBlur(np.clip(k, 0, 1).astype('f4'), (0, 0), 1.6); c = N.rilievo(h, c * (.8 + .35 * g.random(len(s))[i[:, 0] % 420].reshape(L, L))[..., None], 1.4); vivo = np.clip(n[0] * .9 + .1, 0, 1); c = mescola(c, (84, 36, 32), np.clip(n[1] * .6 + n[0] * .3 - .5, 0, 1) * .6); c = mescola(c, (170, 44, 14), cr ** 1.8 * vivo * .8); c = mescola(c, (232, 104, 40), cr ** 6 * vivo * .7)
    f = I.ferro_nudo(L).astype('f4'); f = f.mean(2, keepdims=True) * np.array([.44, .43, .45]); m, q = macchie((1, 1, 1), 421, .16, .12); f = N.rilievo(cv2.GaussianBlur((.5 + .12 * q[1] + .10 * q[2]).astype('f4'), (0, 0), 1), f * m, 1.6); f = mescola(f, (92, 48, 30), np.clip(q[0] * .5 + q[1] * .4 - .35, 0, 1) * .75); bordo = np.clip((x - .86) * 7, 0, 1); f = f + bordo[..., None] * 34 # ghisa, consumata sull'orlo
    r = mescola(np.ones((L, L, 3), 'f4') * np.array([40, 16, 15]), (118, 22, 12), np.clip(.55 + .35 * n[1], 0, 1)); r = np.where((x > .6)[..., None], np.array([214, 62, 20]) * (1 + .12 * n[1] + .08 * n[2])[..., None], r) # muso rosso cupo, segno piu' caldo
    return [c, f, osso(431, (128, 112, 88)), r]


if __name__ == '__main__': corpo().scrivi('marchak', quadri(), 1.7)
