"""Sarvik, «Cesoie»: mantide gigantesca di legno e chitina; le zampe davanti sono le due lame di una cesoia arrugginita, la testa un cranio di cavallo avvolto nell'edera. python3 sarvik.py"""
import cv2
import numpy as np
from creatura import *

ZAMPE = [(.70, .30, .10), (2.15, .33, -.14)] # angolo, distanza del piede, z dell'attacco


def corpo():
    ossa = {'bacino': (None, (0, -.09, -.05)), 'addome1': ('bacino', (0, -.08, -.14)), 'addome2': ('addome1', (0, -.03, -.32)), 'torace': ('bacino', (0, -.05, .04)), 'collo': ('torace', (0, .225, .10)), 'testa': ('collo', (0, .305, .125)), 'mandibola': ('testa', (0, .275, .135))}
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'spalla' + l: ('torace', (s * .055, .19, .11)), 'gomito' + l: ('spalla' + l, (s * .185, .255, .235)), 'lama' + l: ('gomito' + l, (s * .175, .03, .30)), 'elitra' + l: ('bacino', (s * .035, -.02, -.09))})
        for k, (a, r, z) in enumerate(ZAMPE): d = np.array([s * np.sin(a), 0, np.cos(a)]); o = np.array([0, 0, z]); ossa.update({f'anca{k}{l}': ('bacino', (s * .05, -.10, z * .7)), f'nodo{k}{l}': (f'anca{k}{l}', o + d * (r * .62) + [0, .075, 0]), f'punta{k}{l}': (f'nodo{k}{l}', o + d * r + [0, -.475, 0])})
    c = Creatura(ossa, dict(testa=(0, .22, .33), mandibola=(0, .17, .30), addome2=(0, .05, -.50), torace=(0, .20, .10), lamaD=(-.16, -.34, .36), lamaS=(.16, -.34, .36))); g = np.random.default_rng(97)
    nodo = lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(4 * A + 11 * S) + .05 * np.sin(3 * A - 17 * S))[..., None]
    anelli = lambda P, S, A, C: C + (P - C) * (1 + .11 * ((S * 7.5) % 1) - .03 + .03 * np.sin(5 * A))[..., None]
    A_ = [(0, -.06, .02), (0, -.085, -.05), (0, -.09, -.14), (0, -.07, -.24), (0, -.03, -.34), (0, .02, -.43), (0, .055, -.495), (0, .065, -.515)]; c.metti(tubo(A_, [.045, .070, .095, .112, .098, .066, .028, .004], [.040, .060, .080, .092, .082, .056, .024, .004], n=22, passi=52, q=0, forma=anelli), ['bacino', 'addome1', 'addome2'], 5)
    T_ = [(0, -.085, -.02), (0, -.04, .045), (0, .05, .070), (0, .14, .092), (0, .20, .105), (0, .245, .110), (0, .30, .122)]; c.metti(tubo(T_, [.055, .058, .046, .058, .072, .038, .028], [.050, .050, .040, .048, .056, .034, .026], n=18, passi=40, q=1, dorso=(0, 0, -1), forma=nodo), ['bacino', 'torace', 'collo', 'testa'], 5)
    c.metti(guscio(T_[1:6], [.058, .046, .058, .072, .038], [.050, .040, .048, .056, .034], -1.2, 1.2, q=0, n=11, passi=24, dorso=(0, 0, -1), alza=.012, seme=4, strappo=.05), ['torace', 'collo'], 5)
    for k in range(9): t = k / 8; y = -.03 + .24 * t; z = float(linea([-.05, .05, .14, .20, .25], [-.005, .028, .040, .045, .072])(y)); c.metti(spina([(0, y, z), (0, y + .02, z - .03), (0, y + .05, z - .055 - .02 * g.random())], [.013, .009, .001], q=1), ['torace', 'collo'], 5)
    # elitre: due scorze lunghe sopra l'addome, socchiuse
    def elitra(s): t = np.linspace(0, 1, 18); u = np.linspace(-1, 1, 7); return piastra(np.array([[[s * (.050 + .030 * np.sin(np.pi * i ** .8) + (.050 * np.sin(np.pi * np.clip(i, .04, 1) ** .7) + .008) * j + .005 * np.sin(17 * i)), -.018 + .055 * np.sin(np.pi * i * .75) + .085 * i * i - .030 * j * j - .03 * (s * j > 0) * abs(j) + .006 * np.sin(23 * i + 3 * j), -.085 - .42 * i] for j in (u if s > 0 else u)] for i in t]), .008, q=1)
    c.due(elitra, 'elitra*')
    # quattro zampe: ginocchia piu' alte del corpo, punte da compasso
    for k, (a, r, z) in enumerate(ZAMPE):
        for l, s in (('D', -1), ('S', 1)):
            d = np.array([s * np.sin(a), 0, np.cos(a)]); o = np.array([0, 0, z]); H = np.array([s * .05, -.10, z * .7]); K = o + d * (r * .62) + [0, .075, 0]; F = o + d * r + [0, -.475, 0]; os_ = ['bacino', f'anca{k}{l}', f'nodo{k}{l}', f'punta{k}{l}']
            c.metti(tubo([H * [.3, 1, .9], H, H * .6 + K * .4 + [0, .015, 0], K, K * .7 + F * .3 + d * .018, K * .3 + F * .7 + d * .014, F, F + [0, -.024, 0]], [.030, .034, .024, .021, .0155, .012, .008, .001], n=10, passi=40, q=1, dorso=(0, 0, 1), forma=nodo), os_, 6)
            for t in (.18, .36, .54, .72): b = K * (1 - t) + F * t + d * .016; c.metti(spina([b, b + d * .022 - [0, .012, 0], b + d * .036 - [0, .036, 0]], [.0085, .006, .0006], q=0, n=5, passi=4), f'nodo{k}{l}')
            c.metti(spina([K, K + [0, .03, 0] + d * .012, K + [0, .065, 0] + d * .035], [.018, .011, .001], q=1), [f'anca{k}{l}', f'nodo{k}{l}'], 6)
    # cesoie: braccio di legno, perno, e la lama
    for l, s in (('D', -1), ('S', 1)):
        H, K, W = (np.array(ossa[n + l][1]) for n in ('spalla', 'gomito', 'lama')); os_ = ['torace', 'spalla' + l, 'gomito' + l, 'lama' + l]
        c.metti(tubo([H * [.3, 1, 1], H, (H + K) / 2 + [0, .012, 0], K, (K + W) / 2 + [s * .012, 0, .012], W], [.032, .036, .036, .030, .030, .024], n=12, passi=36, q=1, dorso=(0, 0, 1), forma=nodo), os_, 6)
        for t in (.25, .5, .75): b = K * (1 - t) + W * t; c.metti(spina([b + [0, 0, -.02], b + [-s * .01, -.01, -.045], b + [-s * .01, .0, -.075]], [.012, .008, .001], q=0), 'gomito' + l)
        c.metti(tubo([W + [-s * .034, 0, 0], W + [-s * .030, 0, 0], W + [s * .030, 0, 0], W + [s * .034, 0, 0]], [.010, .034, .034, .010], n=12, passi=8, q=2, dorso=(0, 0, 1), dentro=(0, 0, .3, .3)), 'lama' + l)
        # lama: dritta dietro, panciuta davanti, filo intaccato; e' appesa al perno e punta in basso
        t = np.linspace(0, 1, 22); G_ = []
        for i in t:
            w = .050 + .046 * np.sin(np.pi * np.clip(i * 1.1 + .12, 0, 1)) - .080 * i ** 5; tk = .009 * (1 - .75 * i); y = W[1] + .015 - .425 * i; z = W[2] + .055 * i * i - .008; fi = w * 1.25 - (.007 * ((i * 11) % 1) if .1 < i < .92 else 0); G_.append([[W[0] + s * tk, y, z - .022 * (1 - i)], [W[0] + s * tk, y, z + w * .45], [W[0] + s * .001, y, z + fi], [W[0] - s * tk, y, z + w * .45], [W[0] - s * tk, y, z - .022 * (1 - i)], [W[0] + s * tk, y, z - .022 * (1 - i)]])
        c.metti(foglio(np.array(G_), 2, (0, .0, 1, 1), gira=s > 0), 'lama' + l)
    # testa: cranio di cavallo lungo, orbite, fossa del naso, denti; l'edera lo tiene legato al collo
    ca = [(0, .325, .085), (0, .340, .120), (0, .330, .165), (0, .300, .215), (0, .262, .265), (0, .228, .305), (0, .210, .325), (0, .205, .332)]; rx = [.022, .050, .054, .038, .029, .031, .024, .006]; ry = [.022, .046, .052, .042, .032, .027, .020, .006]
    def teschio(P, S, A, C): return C + (P - C) * (1 - .30 * np.exp(-((S - .30) / .07) ** 2 - ((np.abs(A) - 1.15) / .38) ** 2) + .12 * np.exp(-((S - .20) / .05) ** 2 - ((np.abs(A) - 1.0) / .35) ** 2) - .20 * np.exp(-((S - .78) / .09) ** 2 - ((np.abs(A) - .75) / .35) ** 2) + .02 * np.sin(5 * A + 9 * S))[..., None]
    c.metti(tubo(ca, rx, ry, n=22, passi=44, q=3, dentro=(0, 0, .5, 1), forma=teschio), 'testa'); Cq = lambda t: np.array([linea(np.linspace(0, 1, 8), [p[j] for p in ca])(t) for j in range(3)])
    c.due(lambda s: palla(Cq(.30) + [s * .040, .010, .004], (.012, .017, .017), q=3, n=8, dentro=(.55, .55, .7, 1)), 'testa'); c.due(lambda s: palla(Cq(.30) + [s * .047, .010, .006], (.006, .007, .007), q=3, n=7, dentro=(.55, 0, .7, .4)), 'testa')
    c.metti(tubo([(0, .285, .125), (0, .262, .165), (0, .222, .225), (0, .185, .280), (0, .172, .300)], [.040, .036, .022, .020, .006], [.030, .024, .015, .012, .004], n=12, passi=20, q=3, dentro=(0, 0, .5, 1)), 'mandibola')
    for k in range(7): t = .55 + .40 * k / 6; p = Cq(t); r = float(linea(np.linspace(0, 1, 8), rx)(t)); q = float(linea(np.linspace(0, 1, 8), ry)(t)); c.due(lambda s: tubo([p + [s * r * .62, -q * .60, -q * .45], p + [s * r * .66, -q * .60 - .012, -q * .45 - .004], p + [s * r * .64, -q * .60 - .021, -q * .45 - .006]], [.0065, .006, .003], n=5, passi=4, q=3, dentro=(0, .5, .4, 1)), 'testa')
    def edera(p, r, os_, passo=.024):
        p = np.array(p, float); c.metti(tubo(p, r, n=6, passi=5 * len(p), q=0, forma=nodo), os_, 6); t = np.linspace(0, 1, len(p)); L_ = np.linalg.norm(np.diff(p, axis=0), axis=1).sum()
        for i in np.linspace(.04, 1, max(3, int(L_ / passo))):
            b = np.array([linea(t, p[:, j])(i) for j in range(3)]) if len(p) > 2 else p[0] * (1 - i) + p[-1] * i; n = uno(g.normal(size=3) + [0, .5, 0]); d = uno(np.cross(n, g.normal(size=3))); f = np.cross(n, d); h = .017 + .012 * g.random(); X = [(0, 0), (.55, .35), (.35, .75), (0, 1.1), (-.35, .75), (-.55, .35)]; P = np.array([b + n * .004 + (f * x + d * y) * h - n * h * .25 * abs(x) for x, y in X]); w = riquadro(np.array([(.5 + .4 * x, .1 + .7 * y) for x, y in X]), 3, (.74, 0, 1, 1)); F = [[(i_, i_) for i_ in q] for q in ([0, 1, 2, 3], [0, 3, 4, 5])]; c.metti((P, w, F), os_, 6); c.metti((P - n * .0015, w, [q[::-1] for q in F]), os_, 6)
    giro = lambda t, a, k=1.12: Cq(t) + [np.sin(a) * float(linea(np.linspace(0, 1, 8), rx)(t)) * k, np.cos(a) * float(linea(np.linspace(0, 1, 8), ry)(t)) * k, .3 * np.cos(a) * .02]
    edera([giro(.06 + .68 * t, 11 * t) for t in np.linspace(0, 1, 26)], .0050, 'testa'); edera([giro(.10 + .40 * t, 2 - 8 * t) for t in np.linspace(0, 1, 18)], .0042, 'testa')
    edera([(np.sin(9 * t) * .052, .04 + .26 * t, .088 + .03 * t + np.cos(9 * t) * .050) for t in np.linspace(0, 1, 26)], .0060, ['torace', 'collo', 'testa'])
    for x, z, l in ((-.05, .13, .16), (.045, .12, .20), (.02, .20, .10), (-.03, .09, .24)): edera([(x, .30, z), (x * 1.3, .30 - l * .4, z - .012), (x * 1.2, .30 - l, z - .004)], .0035, 'testa', .020)
    for a, l in ((-.7, .16), (.55, .20), (-.2, .13)): d = np.array([np.sin(a), 1.2, -.5]); d = uno(d); b = Cq(.12) + [np.sin(a) * .03, .03, 0]; c.metti(tubo([b, b + d * l * .4, b + d * l * .7 + [np.sin(a) * .02, 0, -.02], b + d * l + [np.sin(a) * .06, -.01, -.05]], [.012, .008, .005, .0006], n=6, passi=12, q=1, forma=nodo), 'testa') # antenne di ramo
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; k, n = macchie((46, 50, 36), 1101, .18, .04); f = np.clip(((x * 7.5) % 1 - .75) * 4, 0, 1); k = mescola(k, (92, 82, 52), f * .8); k = mescola(k, (82, 40, 28), np.clip(n[0] * .8 + n[1] * .4 - .3, 0, 1) * .7); k = N.rilievo(cv2.GaussianBlur((.10 * n[1] + .10 * f).astype('f4'), (0, 0), 3), k, 1.) # chitina
    b, m = corteccia((82, 70, 54), 1111); b = mescola(b, (68, 76, 50), np.clip(m[0] * .7 + m[1] * .5 - .35, 0, 1) * .7)
    r = I.ferro_nudo(L).astype('f4').mean(2, keepdims=True) * np.array([.62, .60, .58]); q = macchie((1, 1, 1), 1121, .14, .06)[1]; r = mescola(r, (104, 60, 40), np.clip(.20 + q[0] * .8 + q[1] * .6 - .5 * np.exp(-((y - .60) / .10) ** 2), 0, 1) * .88); r = mescola(r, (48, 26, 20), np.clip(q[1] * .8 - q[0] * .3 - .45, 0, 1) * .8); filo = np.exp(-((y - .60) / .05) ** 2); r = r + filo[..., None] * 60 # lama: ruggine, filo vivo (a meta' della v)
    o = osso(1131, (152, 142, 116)); h = np.array(np.concatenate([o[:, :int(L * .52)], np.zeros((L, L - int(L * .52), 3), 'f4')], 1)); a, z = int(L * .52), int(L * .73); h[:L // 2, a:z] = (10, 9, 8); h[L // 2:, a:z] = (176, 104, 34); e = macchie((58, 70, 38), 1132, .30, .06)[0]; h[:, z:] = e[:, z:]; return [k, b, r, h]


if __name__ == '__main__': corpo().scrivi('sarvik', quadri(), 2.4)
