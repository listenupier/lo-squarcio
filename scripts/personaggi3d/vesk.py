"""Vesk, «Petto vuoto»: creatura magra e curva, tutta costole, con il petto spalancato come una seconda bocca in cui brucia una luce ambra. python3 vesk.py"""
import cv2
import numpy as np
from creatura import *

SP = [(0, -.13, -.10), (0, -.03, -.165), (0, .10, -.185), (0, .225, -.150), (0, .320, -.065), (0, .350, .035)]


def corpo():
    ossa = {'bacino': (None, (0, -.13, -.10)), 'petto': ('bacino', (0, .02, -.175)), 'collo': ('petto', (0, .335, -.010)), 'testa': ('collo', (0, .330, .125)), 'mandibola': ('testa', (0, .295, .135)), 'lume': ('petto', (0, .10, -.035)), 'coda': ('bacino', (0, -.14, -.16))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'coste' + l: ('petto', (s * .022, .10, -.165)), 'spalla' + l: ('petto', (s * .115, .275, -.050)), 'gomito' + l: ('spalla' + l, (s * .245, .085, -.100)), 'mano' + l: ('gomito' + l, (s * .215, -.135, .085)), 'anca' + l: ('bacino', (s * .060, -.145, -.09)), 'garretto' + l: ('anca' + l, (s * .125, -.290, -.165)), 'piede' + l: ('garretto' + l, (s * .115, -.465, -.045))})
    c = Creatura(ossa, dict(testa=(0, .25, .24), mandibola=(0, .22, .22), costeD=(-.13, .08, .05), costeS=(.13, .08, .05), lume=(0, .15, -.03), coda=(0, -.33, -.30), manoD=(-.21, -.26, .15), manoS=(.21, -.26, .15), piedeD=(-.12, -.48, .04), piedeS=(.12, -.48, .04))); g = np.random.default_rng(211)
    nodi = lambda n, k: lambda P, S, A, C: C + (P - C) * (1 + k * np.cos(S * n * G))[..., None]; pe = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(4 * A + 7 * S) + .04 * np.sin(9 * A - 11 * S))[..., None]
    c.metti(tubo(SP, [.026, .028, .030, .030, .026, .020], n=9, passi=84, q=2, dorso=(0, 0, -1), forma=nodi(14, .24)), ['bacino', 'petto', 'collo'], 6)
    for k in range(13): t = .06 + .07 * k; p = np.array([float(linea(np.linspace(0, 1, 6), [q[j] for q in SP])(t)) for j in range(3)]); d = np.array(SP[min(5, int(t * 5) + 1)]) - SP[int(t * 5)]; n = uno([0, d[2], -d[1]]); L = .050 + .030 * np.sin(np.pi * t); c.metti(spina([p, p + n * L * .6, p + n * L - [0, .022, 0]], [.014, .009, .001], q=2, n=5, passi=5), ['bacino', 'petto', 'collo'], 6)
    # pelle secca: dorso, spalle, ventre risucchiato
    c.metti(tubo([(0, .345, .02), (0, .325, -.055), (0, .255, -.120), (0, .18, -.150), (0, .11, -.165)], [.040, .105, .118, .085, .020], [.026, .042, .040, .028, .010], n=16, passi=22, q=0, dorso=(0, .5, -1), forma=pe), 'petto'); c.metti(tubo([(0, .0, -.150), (0, -.07, -.125), (0, -.135, -.095), (0, -.175, -.075), (0, -.19, -.07)], [.022, .055, .085, .060, .010], [.022, .040, .060, .045, .010], n=16, passi=18, q=0, dorso=(0, 0, 1), forma=pe), ['petto', 'bacino'], 5)
    # costole: due ante di denti. le punte si incrociano davanti quando si chiudono
    for i in range(8):
        y = .265 - .040 * i; R = [.090, .115, .130, .136, .130, .118, .100, .078][i]; z0 = float(linea(np.linspace(0, 1, 6)[::-1] * 0 + np.array([-.13, -.03, .10, .225, .32, .35]), [q[2] for q in SP])(y)); off = .010 if i % 2 else -.010
        def costa(s, y=y, R=R, z0=z0, i=i, off=off): return tubo([(s * .012, y, z0), (s * R * .70, y + .010, z0 - .004), (s * R * 1.06, y - .012, z0 + .070), (s * R * 1.08, y - .032, z0 + .150), (s * R * .74, y - .048, z0 + .215), (s * R * .26, y - .056 + off, z0 + .245), (s * -.012, y - .058 + off, z0 + .250)], [.0125, .0135, .0130, .0120, .0105, .0070, .0008], n=8, passi=26, q=2, dorso=(0, 1, 0))
        c.due(costa, 'coste*')
        if i < 7: c.due(lambda s: foglio(np.array([[(s * R * (.70 + .38 * np.sin(u * 1.5)), y - .012 * u - v * .040 - .010 * np.sin(np.pi * v), z0 + .13 * u) for u in np.linspace(0, .95 - .25 * (i % 3), 6)] for v in np.linspace(0, 1, 4)]) * [.97, 1, 1], 0, (0, 0, .6, .6), s > 0), 'coste*'); c.due(lambda s: foglio(np.array([[(s * R * (.70 + .38 * np.sin(u * 1.5)), y - .012 * u - v * .040 - .010 * np.sin(np.pi * v), z0 + .13 * u) for u in np.linspace(0, .95 - .25 * (i % 3), 6)] for v in np.linspace(0, 1, 4)]) * [.95, 1, 1], 3, (0, 0, .45, 1), s < 0), 'coste*')
    # la luce: una brace viva a lingue, appesa ai tendini
    c.metti(tubo([(0, -.005, -.035), (0, .030, -.03), (0, .085, -.025), (0, .145, -.03), (0, .205, -.04), (0, .250, -.05)], [.006, .036, .056, .046, .022, .001], n=14, passi=26, q=3, dorso=(0, 0, 1), dentro=(.55, 0, 1, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .20 * np.sin(4 * A + 11 * S))[..., None]), 'lume')
    for k in range(7): a = G * k / 7; b = np.array([np.sin(a) * .035, .06 + .02 * np.cos(2 * a), -.03 + np.cos(a) * .035]); d = np.array([np.sin(a), 0, np.cos(a)]); c.metti(tubo([b, b + d * .035 + [0, .05, 0], b + d * .020 + [0, .115 + .04 * (k % 2), 0]], [.014, .012, .0008], n=6, passi=10, q=3, dentro=(.55, 0, 1, 1)), 'lume')
    for a in range(6): t = G * a / 6; c.metti(tubo([(np.sin(t) * .03, .09, -.03 + .03 * np.cos(t)), (np.sin(t) * .07, .12 + .05 * np.cos(t), -.07), (np.sin(t) * .10, .13 + .10 * np.cos(t), -.12)], [.006, .004, .008], n=5, passi=8, q=0), 'petto')
    # testa piccola e cieca, pende; mascella sottile
    c.metti(tubo([(0, .345, .015), (0, .345, .070), (0, .335, .120)], [.026, .022, .024], n=9, passi=24, q=2, forma=nodi(4, .2)), 'collo'); c.metti(tubo([(0, .352, .085), (0, .365, .110), (0, .355, .150), (0, .320, .195), (0, .275, .232), (0, .245, .248)], [.014, .046, .054, .040, .026, .004], [.014, .040, .046, .032, .022, .004], n=18, passi=24, q=0, dorso=(0, 1, .5), forma=pe), 'testa'); c.metti(tubo([(0, .305, .125), (0, .275, .160), (0, .240, .205), (0, .222, .225)], [.034, .028, .018, .003], [.012, .012, .009, .003], n=10, passi=14, q=2, dorso=(0, 1, .5)), 'mandibola')
    for k in range(7): c.due(lambda s: spina([(s * (.030 - .0025 * k), .305 - .011 * k, .165 + .012 * k), (s * (.031 - .0025 * k), .280 - .011 * k, .172 + .012 * k)], [.0050, .0006], q=2, n=5, passi=4), 'testa')
    c.due(lambda s: palla((s * .040, .345, .168), (.008, .013, .013), q=3, n=8, dentro=(0, 0, .2, .2)), 'testa')
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A * [.5, 1, 1] + [0, .02, -.01], A, A * .7 + E * .3, A * .2 + E * .8, E, E * .75 + W * .25, E * .3 + W * .7, W], [.034, .042, .025, .019, .025, .026, .015, .019], n=11, passi=34, q=0, dorso=(0, 0, 1), forma=pe), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6)
        for k, (x, L) in enumerate(((-.030, .135), (-.008, .160), (.016, .145), (.034, .105))): b = W + [x * .5, -.006, .008]; c.metti(tubo([b, b + [x * .8, -.040, .034], b + [x * 1.1, -.040 - L * .35, .058], b + [x * 1.0, -.030 - L, .030]], [.013, .0115, .0105, .0008], n=6, passi=14, q=2), 'mano' + l)
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'garretto', 'piede')); K = np.array([s * .125, -.205, .030]); c.metti(tubo([A * [.5, 1, 1], A * .75 + K * .25, K, K * .4 + E * .6, E, E * .4 + W * .6, W], [.036, .046, .036, .022, .024, .016, .021], n=11, passi=32, q=0, dorso=(0, 0, 1), forma=pe), ['bacino', 'anca' + l, 'garretto' + l, 'piede' + l], 6)
        for x in (-.030, 0, .030): b = W + [x * .4, 0, 0]; c.metti(tubo([b, b + [x * .9, .004, .038], b + [x * 1.3, -.012, .072], b + [x * 1.3, -.028, .095]], [.015, .012, .010, .0008], n=6, passi=11, q=2), 'piede' + l)
    c.metti(tubo([(0, -.13, -.13), (0, -.19, -.19), (0, -.27, -.23), (0, -.33, -.30)], [.020, .015, .010, .001], n=7, passi=36, q=2, forma=nodi(8, .22)), 'coda'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((104, 90, 80), 2101, .15, .04); c = mescola(c, (56, 46, 44), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .45); c = mescola(c, (128, 88, 66), np.clip(-n[0] * .7 + n[1] * .4 - .45, 0, 1) * .35)
    e = np.zeros((L, L, 3), 'f4') + (150, 74, 30); e *= (.55 + .3 * n[0])[..., None].clip(.25, 1); e[:, :int(L * .22)][int(L * .78):] = (12, 9, 9); u = (x - .55) / .45; f = np.array([255, 178, 70]) * (1.05 - .30 * u)[..., None] - np.array([0, 70, 40]) * (np.abs(2 * y - 1) ** 2)[..., None] - np.array([0, 14, 10]) * np.clip(n[1], 0, 1)[..., None]; e[:, int(L * .52):] = f[:, int(L * .52):]; o = osso(2121, (160, 148, 124)); o = mescola(o, (92, 76, 60), np.clip(n[1] * .8, 0, 1) * .6); return [c, c, o, e]


if __name__ == '__main__': corpo().scrivi('vesk', quadri(), 1.8)
