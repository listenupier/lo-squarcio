"""Tilmar, «Lume di lumite»: falena notturna grande come un cane, ali sfilacciate, l'addome e' un cristallo acceso. python3 tilmar.py"""
import cv2
import numpy as np
from creatura import *


def ala(radice, punta, coda, corda, passi, seme, gobba=.02, m=9):
    """dalla radice alla punta (riga) e dal bordo d'attacco a quello strappato (colonna): il bordo di dietro e' fatto di lembi"""
    g = np.random.default_rng(seme); a, b, c_ = (np.array(q, float) for q in (radice, punta, coda)); u = np.linspace(0, 1, passi); P = np.zeros((passi, m, 3)); k = 1 + .08 * np.sin(u * 23) - .30 * np.maximum(0, np.sin(u * 17 + seme)) ** 8 - .42 * np.maximum(0, np.sin(u * 29 + 2 * seme)) ** 14 - .10 * g.random(passi)
    for i, t in enumerate(u):
        q = a * (1 - t) + b * t + np.array([0, gobba * np.sin(np.pi * t), .05 * np.sin(np.pi * t)]); l = corda * (np.sin(np.pi * min(1, .16 + .84 * t ** .75)) ** .55 * (1 - .25 * t) + .03) * (k[i] if t > .1 else 1)
        for j, v in enumerate(np.linspace(0, 1, m)): P[i, j] = q + c_ * l * v + np.array([0, -.10 * l * v * v + .006 * np.sin(v * 9 + t * 25), 0])
    return P


def corpo():
    ossa = {'bacino': (None, (0, 0, 0)), 'testa': ('bacino', (0, .035, .115)), 'addome0': ('bacino', (0, -.010, -.095)), 'addome1': ('addome0', (0, -.035, -.215))}
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'ala0' + l: ('bacino', (s * .055, .055, .030)), 'ala1' + l: ('ala0' + l, (s * .260, .085, .075)), 'vela' + l: ('bacino', (s * .055, .040, -.045)), 'baffo0' + l: ('testa', (s * .030, .080, .165)), 'baffo1' + l: ('baffo0' + l, (s * .090, .165, .235))})
        for i, z in enumerate((.060, .005, -.050)): ossa.update({f'z{i}{l}': ('bacino', (s * .045, -.060, z)), f't{i}{l}': (f'z{i}{l}', (s * (.130 + .01 * i), -.110, z + (.05, 0, -.05)[i]))})
    fine = dict(testa=(0, .02, .20), addome1=(0, -.075, -.42))
    for l, s in (('D', -1), ('S', 1)):
        fine.update({'ala1' + l: (s * .58, .07, .03), 'vela' + l: (s * .30, .0, -.26), 'baffo1' + l: (s * .17, .20, .30)})
        for i in range(3): fine[f't{i}{l}'] = (s * .15, -.27, (.14, 0, -.14)[i])
    c = Creatura(ossa, fine); g = np.random.default_rng(221)
    c.metti(tubo([(0, .0, -.125), (0, .005, -.10), (0, .010, -.03), (0, .015, .05), (0, .025, .10), (0, .03, .125)], [.02, .062, .088, .086, .058, .02], [.02, .058, .080, .078, .052, .02], n=18, passi=22, q=0), 'bacino'); c.metti(palla((0, .040, .155), (.050, .046, .052), 0, 16), 'testa')
    # collare e groppa di pelo, a strati verso dietro
    for n, z, r, lu in ((46, .105, .060, .085), (54, .060, .080, .090), (54, .010, .086, .090), (46, -.045, .080, .085), (34, -.090, .062, .080)):
        a = g.uniform(-2.3, 2.3, n); p = np.array([(np.sin(q) * r, .012 + np.cos(q) * r * .92, z + .02 * g.normal()) for q in a]); ciuffi(c, p, [np.array([np.sin(q) * .9, np.cos(q) * .9, -.9]) for q in a], lu, .012, 'bacino', g, q=0, piega=.3)
    a = g.uniform(-np.pi, np.pi, 40); ciuffi(c, np.array([(np.sin(q) * .040, .040 + np.cos(q) * .038, .135) for q in a]), [np.array([np.sin(q), np.cos(q), .1]) for q in a], .045, .009, 'testa', g, q=0)
    c.due(lambda s: palla((s * .040, .050, .178), (.024, .029, .024), q=3, n=14, dentro=(0, 0, .2, .2)), 'testa'); c.metti(tubo([(0, .012, .195), (0, -.030, .225), (0, -.062, .212), (0, -.058, .185), (0, -.040, .192)], [.010, .008, .006, .005, .002], n=6, passi=18, q=2), 'testa'); c.due(lambda s: spina([(s * .016, .010, .190), (s * .022, -.025, .212), (s * .008, -.048, .218)], [.009, .007, .001], q=2, n=6, passi=6), 'testa')
    # antenne a pettine
    for l, s in (('D', -1), ('S', 1)):
        A = np.array([(s * .030, .080, .165), (s * .060, .130, .200), (s * .110, .175, .245), (s * .170, .195, .290)]); c.metti(tubo(A, [.008, .006, .005, .001], n=5, passi=12, q=2), ['baffo0' + l, 'baffo1' + l], 6)
        for k in range(13):
            t = .12 + .84 * k / 12; p = np.array([np.interp(t * 3, range(4), A[:, j]) for j in range(3)])
            for w in (-1, 1): d = uno([w * .7 * s + .3 * s, w * -.35, w * -.7 + .45]); L_ = .050 * np.sin(np.pi * (.12 + .84 * t)); c.metti(tubo([p, p + d * L_ * .6, p + d * L_ + [0, -.006, 0]], [.0034, .0026, .0006], n=3, passi=3, q=2), ['baffo0' + l, 'baffo1' + l], 6)
        # ali: davanti lunghe, dietro larghe, con le nervature in rilievo
        for nome, (r, p, co, cd, n, se), os_ in (('ala', ((s * .035, .060, .055), (s * .585, .085, .100), (s * .06, -.05, -1), .270, 46, 3), ['ala0' + l, 'ala1' + l]), ('vela', ((s * .035, .040, -.010), (s * .400, .010, -.130), (s * .16, -.08, -1), .300, 34, 7), 'vela' + l)):
            P = ala(r, p, co, cd, n, se); f = np.cross(P[1, 4] - P[0, 4], P[0, 5] - P[0, 4])[1] > 0; c.metti(foglio(P, 1, (0, 0, 1, 1), not f), os_, 7); c.metti(foglio(P - [0, .0035, 0], 1, (0, 0, 1, 1), f), os_, 7); c.metti(tubo(P[:, 0] + [0, .001, 0], np.linspace(.012, .003, n), n=6, passi=24, q=0), os_, 7)
            for j in range(2, 9): i0 = int(n * .10); i1 = int(n * (.18 + .095 * j)); q = np.array([P[min(n - 1, int(i0 + (i1 - i0) * w)), min(8, int(w ** 1.3 * 8))] for w in np.linspace(0, .94, 7)]) + [0, .002, 0]; c.metti(tubo(q, np.linspace(.0055, .0018, 7), n=4, passi=12, q=0), os_, 7)
        for i, z in enumerate((.060, .005, -.050)):
            A, B, D = np.array(ossa[f'z{i}{l}'][1]), np.array(ossa[f't{i}{l}'][1]), np.array(fine[f't{i}{l}']); c.metti(tubo([A * [.6, 1, 1] + [0, .02, 0], A * .5 + B * .5 + [0, -.02, 0], B], [.015, .013, .009], n=6, passi=10, q=2), f'z{i}{l}'); c.metti(tubo([B, B * .5 + D * .5 + [s * .012, 0, 0], D, D + [s * .012, -.012, .012]], [.009, .007, .0045, .0008], n=6, passi=12, q=2), f't{i}{l}')
            for k in range(5): p = B * (1 - k / 5) + D * k / 5; c.metti(spina([p, p + [s * .016, -.006, .012 * (-1) ** k]], [.004, .0005], q=2, n=4, passi=3), f't{i}{l}')
    # addome: segmenti di guscio che lasciano il posto al cristallo
    for k, (z, y, r) in enumerate(((-.110, -.008, .060), (-.148, -.018, .066), (-.186, -.028, .064), (-.224, -.038, .056))): c.metti(tubo([(0, y + .008, z + .026), (0, y, z), (0, y - .008, z - .026)], [r * .82, r, r * .90], n=16, passi=7, q=2, dentro=(0, 0, .6, 1)), ['addome0', 'addome1'], 5)
    c.metti(cristallo((0, -.030, -.20), (0, -.17, -1), .285, .060, q=3, dentro=(.52, 0, 1, 1), storto=.3), 'addome1')
    for k in range(11): a = G * k / 11 + .3 * g.random(); d = np.array([np.sin(a) * .75, np.cos(a) * .75 - .12, -1]); c.metti(cristallo((np.sin(a) * .030, -.036 + np.cos(a) * .030, -.215), d, .085 + .080 * g.random(), .014 + .012 * g.random(), q=3, dentro=(.52, 0, 1, 1), storto=g.random()), 'addome1')
    for k in range(5): c.metti(cristallo((.02 * g.normal(), .075, .03 - .035 * k), [.5 * g.normal(), 1, -.5], .055 + .03 * g.random(), .010, q=3, dentro=(.52, 0, 1, 1)), 'bacino')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((96, 86, 78), 2201, .13, .04); c *= (.62 + .55 * x)[..., None]
    a, m = macchie((136, 122, 104), 2211, .10, .03); v = 1 - y # x = verso la punta, v = verso il bordo strappato (v gia' ribaltata in riquadro)
    for q, l, col, k in ((.24, .05, (54, 46, 44), .75), (.52, .035, (178, 162, 132), .55), (.80, .07, (50, 42, 42), .7)): a = mescola(a, col, np.exp(-((v - q - .05 * np.sin(x * 19) - .05 * m[0]) / l) ** 2) * k)
    r = np.hypot((x - .60) * 1.9, (v - .42)); a = mescola(a, (40, 32, 32), np.exp(-((r - .125) / .035) ** 2) * .95); a = mescola(a, (176, 128, 70), np.exp(-((r - .075) / .028) ** 2) * .9); a = mescola(a, (24, 18, 20), np.clip(1.3 - r / .05, 0, 1)); a = mescola(a, (58, 48, 46), np.clip((v - .9) * 8, 0, 1) * .8)
    k, _ = macchie((78, 66, 58), 2221, .13, .04); e = np.zeros((L, L, 3), 'f4') + (20, 16, 18); e += np.exp(-((y - .86) / .03) ** 2 - ((x - .06) / .03) ** 2)[..., None] * np.array([190, 150, 100]); l = facce(np.clip((x - .52) / .48, 0, 1), 1 - y, (92, 140, 138), (196, 232, 220), (70, 70, 62), n[0]); h = int(L * .5); e[:, h:] = l[:, h:]; return [c, a, k, e]


if __name__ == '__main__': corpo().scrivi('tilmar', quadri(), 1.2)
