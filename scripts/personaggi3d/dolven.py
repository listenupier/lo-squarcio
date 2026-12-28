"""Dolven, «Fune infinita»: ragno dal ventre rigonfio, sei zampe ossute, che fila corda grezza e ne porta addosso i bozzoli. python3 dolven.py"""
import cv2
import numpy as np
from creatura import *

ZAMPE = [(.42, .36, .06), (1.40, .33, .02), (2.45, .37, -.02)] # angolo, distanza del piede, z dell'attacco


def corpo():
    ossa = {'bacino': (None, (0, -.10, .0)), 'addome': ('bacino', (0, -.07, -.07)), 'testa': ('bacino', (0, -.09, .09)), 'fune1': ('addome', (0, -.06, -.45)), 'fune2': ('fune1', (0, -.24, -.50)), 'fune3': ('fune2', (0, -.42, -.52))}
    for l, s in (('D', -1), ('S', 1)):
        ossa['zanna' + l] = ('testa', (s * .030, -.115, .165))
        for k, (a, r, z) in enumerate(ZAMPE): d = np.array([s * np.sin(a), 0, np.cos(a)]); o = np.array([0, 0, z]); ossa.update({f'anca{k}{l}': ('bacino', o + d * .065 + [0, -.10, 0]), f'nodo{k}{l}': (f'anca{k}{l}', o + d * (r * .60) + [0, .13, 0]), f'punta{k}{l}': (f'nodo{k}{l}', o + d * r + [0, -.475, 0])})
    c = Creatura(ossa, dict(testa=(0, -.10, .18), addome=(0, .02, -.40), fune3=(0, -.49, -.60))); g = np.random.default_rng(121)
    pelle = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(4 * A + 5 * S) + .035 * np.sin(9 * A - 11 * S))[..., None]
    B = [(0, -.10, -.03), (0, -.075, -.07), (0, -.03, -.15), (0, .005, -.26), (0, .0, -.36), (0, -.035, -.43), (0, -.06, -.465), (0, -.065, -.475)]; bx = [.03, .050, .135, .185, .165, .095, .040, .006]; by = [.03, .045, .130, .175, .155, .085, .036, .006]
    c.metti(tubo(B, bx, by, n=28, passi=38, q=0, forma=pelle), ['bacino', 'addome'], 5); c.metti(tubo([(0, -.105, -.05), (0, -.10, .0), (0, -.095, .07), (0, -.095, .13), (0, -.105, .175), (0, -.11, .19)], [.03, .070, .088, .070, .045, .008], [.03, .052, .060, .052, .038, .008], n=20, passi=24, q=0, forma=pelle), ['bacino', 'testa'], 5)
    # placche d'osso sul dorso della testa e creste
    for k in range(6): z = .13 - .045 * k; c.due(lambda s: spina([(s * .030, -.045 + .006 * k, z), (s * .042, -.018 + .006 * k, z - .012), (s * .046, .012 + .012 * (k % 2), z - .034)], [.014, .010, .001], q=2), ['testa', 'bacino'], 6)
    for x, y, z, r in ((.018, -.066, .160, .0125), (.042, -.070, .148, .0095), (.028, -.088, .172, .0085), (.055, -.085, .130, .0075), (.012, -.092, .182, .006)): c.due(lambda s: palla((s * x, y, z), (r, r, r), q=3, n=8, dentro=(.55, 0, 1, 1)), 'testa')
    c.due(lambda s: tubo([(s * .026, -.100, .155), (s * .034, -.118, .185), (s * .034, -.150, .200), (s * .024, -.185, .190), (s * .014, -.208, .172)], [.020, .024, .018, .010, .001], n=9, passi=16, q=2, dorso=(0, 0, 1)), 'zanna*'); c.due(lambda s: tubo([(s * .045, -.115, .140), (s * .070, -.130, .190), (s * .060, -.165, .225), (s * .050, -.185, .215)], [.012, .011, .008, .002], n=7, passi=12, q=2), 'testa')
    # zampe: ossa vere, sottili in mezzo e nodose ai capi
    for k, (a, r, z) in enumerate(ZAMPE):
        for l, s in (('D', -1), ('S', 1)):
            d = np.array([s * np.sin(a), 0, np.cos(a)]); o = np.array([0, 0, z]); H = o + d * .065 + [0, -.10, 0]; K = o + d * (r * .60) + [0, .13, 0]; F = o + d * r + [0, -.475, 0]; os_ = ['bacino', f'anca{k}{l}', f'nodo{k}{l}', f'punta{k}{l}']; mz = lambda t: K * (1 - t) + F * t + d * .020 * np.sin(np.pi * t)
            c.metti(tubo([H - d * .05, H, H * .75 + K * .25, H * .35 + K * .65, H * .08 + K * .92, K], [.024, .031, .017, .015, .026, .024], n=10, passi=26, q=2, dorso=(0, 0, 1), forma=pelle), os_, 7); c.metti(tubo([K + [0, .012, 0], mz(.05), mz(.18), mz(.42), mz(.50), mz(.60), mz(.9), F + [0, -.024, 0]], [.012, .027, .014, .013, .020, .012, .008, .001], n=10, passi=34, q=2, dorso=(0, 0, 1), forma=pelle), [f'nodo{k}{l}', f'punta{k}{l}'], 7)
            for t in (.12, .30, .72): b = mz(t); c.metti(spina([b, b + d * .020 + [0, .010, 0], b + d * .042 + [0, .034, 0]], [.008, .005, .0006], q=2, n=5, passi=4), f'nodo{k}{l}')
            for w0, w1 in ((.44, .56),) if k != 1 else ((.20, .34), (.62, .70)): c.metti(corda([mz(w0 + (w1 - w0) * t) + np.array([np.sin(18 * t), 0, np.cos(18 * t)]) * .021 for t in np.linspace(0, 1, 16)], .0062, giri=8, passi=44, lati=6), f'nodo{k}{l}') # corda avvolta
    # corda grezza attorno al ventre, e bozzoli legati sopra
    E_ = lambda t: (np.array([linea(np.linspace(0, 1, 8), [p[j] for p in B])(t) for j in range(3)]), float(linea(np.linspace(0, 1, 8), bx)(t)), float(linea(np.linspace(0, 1, 8), by)(t)))
    def giro(t0, t1, n, k, r):
        p = []
        for i in np.linspace(0, 1, int(n * 14)): C, X, Y = E_(t0 + (t1 - t0) * i); a = i * n * G + k; p.append(C + [np.sin(a) * (X + r * .6), np.cos(a) * (Y + r * .6), .02 * np.sin(2 * a + k)])
        return corda(p, r, giri=9 * n, passi=int(n * 26))
    c.metti(giro(.26, .52, 4, .3, .0095), 'addome'); c.metti(giro(.78, .60, 2, 2., .0085), 'addome')
    for (x, y, z), v, l, r in (((-.095, .125, -.20), (-.35, .25, -.9), .105, .052), ((.105, .120, -.27), (.55, .15, -.8), .125, .060), ((.0, .185, -.33), (.1, .25, 1.), .095, .046), ((-.165, .0, -.31), (-.1, -.7, -.6), .085, .040)):
        v = uno(v); o = np.array([x, y, z]); p = [o - v * l, o - v * l * .7, o, o + v * l * .65, o + v * l * .95, o + v * l]; c.metti(tubo(p, [.006, r * .72, r, r * .70, r * .28, .004], n=14, passi=16, q=1, dorso=(0, 1, .1), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(24 * S + A) + .05 * np.sin(3 * A))[..., None]), 'addome')
        e = uno(np.cross(v, [0, 1, .1])); f = np.cross(v, e); q = []; [q.append(o + v * l * (-.75 + 1.5 * i) + (e * np.sin(i * 26) + f * np.cos(i * 26)) * (r * (1 - .9 * (1.5 * i - .75) ** 2) + .004)) for i in np.linspace(0, 1, 44)]; c.metti(corda(q, .0068, giri=30, passi=74), 'addome')
    # la fune che esce dalle filiere e striscia dietro
    c.metti(corda([(0, -.06, -.45), (.004, -.14, -.485), (0, -.24, -.50), (-.004, -.34, -.512), (0, -.42, -.52), (.005, -.475, -.555), (.02, -.488, -.62), (.06, -.489, -.68), (.02, -.489, -.73)], [.016, .014, .013, .013, .013, .013, .013, .012, .010], giri=30, passi=56, lati=9), ['addome', 'fune1', 'fune2', 'fune3'], 6); c.due(lambda s: tubo([(s * .015, -.055, -.44), (s * .028, -.070, -.475), (s * .012, -.090, -.495)], [.016, .012, .003], n=7, passi=8, q=2), 'addome')
    A = []; V = []
    for i in range(120): t = .22 + .60 * g.random(); a = G * g.random(); C, X, Y = E_(t); n = np.array([np.sin(a), np.cos(a), -.35]); A.append(C + [np.sin(a) * X * .97, np.cos(a) * Y * .97, 0]); V.append(n * .5 + [0, -.4, -.8])
    ciuffi(c, A, V, .035, .0035, 'addome', g, q=3, dentro=(0, 0, .5, 1)); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((116, 108, 98), 1201, .16, .04); c = N.rilievo(cv2.GaussianBlur((.12 * n[1] + .10 * n[0]).astype('f4'), (0, 0), 4), c, 1.); c = mescola(c, (54, 48, 46), np.clip(n[0] * .8 + n[1] * .4 - .1, 0, 1) * .85); c = mescola(c, (96, 58, 50), np.clip(-n[0] * .6 + n[1] * .5 - .5, 0, 1) * .6)
    k, m = macchie((138, 116, 82), 1211, .14, .06); f = .5 + .5 * np.sin((x * 40 + y * 12) * G); k = k * (.70 + .36 * f)[..., None]; k = mescola(k, (74, 60, 46), np.clip(m[0] * .8 + m[1] * .4 - .2, 0, 1) * .7)
    o = macchie((164, 152, 126), 1221, .10, .03); b = mescola(o[0], (88, 76, 62), np.clip(o[1][0] * .7 + o[1][1] * .6 - .25, 0, 1) * .75); e = np.zeros((L, L, 3), 'f4') + (52, 46, 44); e[:, L // 2:] = (20, 14, 16); e[:, L // 2:] += (np.exp(-((y - .3) / .10) ** 2 - ((x - .75) / .08) ** 2)[:, L // 2:, None] * np.array([210, 196, 170])); return [c, k, b, e]


if __name__ == '__main__': corpo().scrivi('dolven', quadri(), 1.5)
