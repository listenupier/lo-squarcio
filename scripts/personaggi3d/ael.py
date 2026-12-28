"""Ael, «Catena viva»: millepiedi di anelli di ferro, sotto ogni anello zampe d'osso, testa a tenaglia. python3 ael.py"""
import numpy as np
from creatura import *

DAV = [(0, -.310, .160), (0, -.285, .275), (0, -.200, .365), (0, -.085, .400), (0, .035, .390), (0, .145, .385)] # d0..d4 e fine: si alza come un serpente
DIE = [(.010, -.312, .040), (.045, -.315, -.075), (.080, -.320, -.190), (.070, -.326, -.305), (.010, -.332, -.410), (-.070, -.340, -.490), (-.165, -.350, -.545)]


def corpo():
    ossa = {'bacino': (None, (0, -.310, .100))}; p = 'bacino'
    for i in range(5): ossa[f'd{i}'] = (p, DAV[i]); p = f'd{i}'
    ossa['testa'] = (p, DAV[5]); p = 'bacino'
    for i in range(6): ossa[f'c{i}'] = (p, DIE[i]); p = f'c{i}'
    for l, s in (('D', -1), ('S', 1)): ossa['ganascia' + l] = ('testa', (s * .062, .205, .430))
    f = dict(testa=(0, .22, .44), c5=DIE[6], ganasciaD=(-.02, .17, .66), ganasciaS=(.02, .17, .66))
    SEG = [(f'd{i}', np.array(DAV[i]), np.array(DAV[i + 1])) for i in range(5)] + [('bacino', np.array(DAV[0]), np.array(DIE[0]))] + [(f'c{i}', np.array(DIE[i]), np.array(DIE[i + 1])) for i in range(6)]
    gambe = []
    for n, a, b in SEG:
        m = (a + b) / 2; d = uno(b - a); d = d if n[0] == 'd' else -d; lato = uno(np.cross([0, 1, 0], d)) if abs(d[1]) < .8 else np.array([1., 0, 0]); giu = uno(np.cross(d, lato)); giu = giu if giu[1] < 0 or n[0] == 'd' and abs(d[1]) > .5 and giu[2] > 0 else -giu; giu = -giu if n in ('d3', 'd4') and giu[2] < 0 else giu; gambe.append((n, m, d, lato, giu))
        for l, s in (('D', -1), ('S', 1)): ossa[f'z{n}{l}'] = (n, m + lato * s * .070 + giu * .030)
    for n, m, d, lato, giu in gambe:
        for l, s in (('D', -1), ('S', 1)): f[f'z{n}{l}'] = m + lato * s * .20 + giu * .15
    c = Creatura(ossa, f); g = np.random.default_rng(391)
    # filo di carne nera dentro gli anelli: si vede solo tra uno e l'altro
    P = [np.array(v) for v in DIE[::-1]] + [np.array(v) for v in DAV]; c.metti(tubo(P, [.010, .026, .034, .040, .044, .046, .048, .050, .050, .048, .046, .046, .044], n=12, passi=60, q=3, dentro=(0, 0, .45, .45), forma=lambda P, S, A, C: C + (P - C) * (1 + .16 * np.sin(S * 170))[..., None]), [n for n, *_ in SEG], 7)
    for j, (n, m, d, lato, giu) in enumerate(gambe):
        k = 1.0 if n[0] != 'c' else 1 - .085 * int(n[1]); R = .098 * k; e = np.cross(d, lato)
        # l'anello: ferro battuto, spesso, largo di piatto; una saldatura e due orecchie da cui escono le zampe
        a = np.linspace(0, G, 25); r_ = R * (1 + .03 * np.sin(3 * a + j)); C_ = [m + lato * np.sin(x) * v + e * np.cos(x) * v for x, v in zip(a, r_)]; c.metti(tubo(C_, .019 * k, .040 * k, n=8, passi=33, q=1, dorso=d, squadro=3.2), n)
        c.metti(palla(m - giu * R * 1.02, (.030 * k, .026 * k, .030 * k), 1, 8), n); c.metti(spina([m - giu * R, m - giu * (R + .050 * k) - d * .018, m - giu * (R + .085 * k) - d * .055], [.0145 * k, .010 * k, .001], q=1, n=6, passi=7), n)
        # le maglie che lo legano al prossimo
        for s in (-1, 1): c.metti(maglia(m + lato * s * R * .80 - d * .055 * k - giu * R * .30, d, giu, .082 * k, .046 * k, .0088 * k, 1, 13, 5), n)
        for l, s in (('D', -1), ('S', 1)):
            b = m + lato * s * .068 * k + giu * .040 * k; su = n in ('d2', 'd3', 'd4'); L_ = k * (.86 if su else 1); q1 = b + (lato * s * .105 - giu * (.010 if su else .040) + d * .020) * L_; y = .150; q2 = b + (lato * s * (.090 if su else .150) + giu * (.150 if su else .152) + d * (.055 if su else .008)) * L_
            if not su: q2[1] = -.487 + .012 * (j % 2)
            c.metti(palla(b, (.019 * k,) * 3, 1, 7), n); O = f'z{n}{l}'; c.metti(tubo([b, b * .75 + q1 * .25, b * .3 + q1 * .7, q1], [.0125 * k, .0095 * k, .0085 * k, .0135 * k], n=7, passi=10, q=2), O); c.metti(palla(q1, (.0150 * k,) * 3, 2, 7), O); c.metti(tubo([q1, q1 * .7 + q2 * .3, q1 * .25 + q2 * .75, q2], [.0120 * k, .0085 * k, .0070 * k, .0010], n=6, passi=11, q=2), O)
    # coda: l'ultimo anello spezzato, a uncino
    b = np.array(DIE[6]); d = uno(b - np.array(DIE[5])); c.metti(tubo([b - d * .05, b + d * .030, b + d * .075 + [0, .040, 0], b + d * .070 + [0, .095, 0], b + d * .020 + [0, .115, 0]], [.018, .017, .014, .010, .001], n=8, passi=18, q=1), 'c5')
    # testa: perno, due ganasce da fabbro con denti d'osso piantati dentro; bocca tonda e occhi fitti
    T = np.array(DAV[5]); c.metti(tubo([(0, .125, .375), (0, .165, .385), (0, .205, .405), (0, .225, .440), (0, .222, .475), (0, .215, .485)], [.052, .078, .092, .084, .052, .01], [.050, .070, .072, .060, .040, .01], n=20, passi=22, q=0, dorso=(0, .6, -.8), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(5 * A + 12 * S))[..., None]), ['d4', 'testa'], 6)
    c.metti(tornio([(.004, .030), (.026, .024), (.040, .034), (.050, .026), (.052, .010), (.046, 0)], 3, 18, (.55, .55, .95, .95), (0, .205, .462)), 'testa'); c.metti(palla((0, .205, .490), (.026, .026, .008), 3, 10, (0, 0, .4, .4)), 'testa')
    for k in range(11): a = G * k / 11; c.metti(spina([(np.sin(a) * .036, .205 + np.cos(a) * .036, .488), (np.sin(a) * .016, .205 + np.cos(a) * .016, .512)], [.0062, .0007], q=2, n=5, passi=4), 'testa')
    c.metti(tubo([(0, .255, .400), (0, .262, .400), (0, .285, .400), (0, .290, .400)], [.040, .044, .042, .020], n=14, passi=8, q=1), 'testa'); c.metti(maglia((0, .272, .400), (1, 0, 0), (0, 0, 1), .150, .150, .0125, 1, 20, 6), 'testa')
    for l, s in (('D', -1), ('S', 1)):
        O = 'ganascia' + l; A = [(s * .040, .210, .405), (s * .100, .212, .440), (s * .142, .205, .505), (s * .138, .192, .580), (s * .082, .180, .640), (s * .022, .172, .664)]; c.metti(tubo(A, [.024, .027, .027, .025, .020, .007], [.034, .040, .042, .038, .028, .010], n=11, passi=30, q=1, squadro=3), O); c.metti(palla((s * .062, .212, .425), (.036, .046, .036), 1, 10), O)
        q = Pc(np.linspace(0, 1, 6), np.array(A, float))
        for k, t in enumerate((.44, .54, .64, .74, .84, .93)): b = q(t); v = uno([-s * 1., -.10, -.35 + .5 * (t < .6)]); c.metti(spina([b + v * .012, b + v * (.052 + .016 * (k % 2)), b + v * (.072 + .024 * (k % 2)) + [0, -.012, 0]], [.0115, .0075, .0008], q=2, n=6, passi=7), O)
        c.metti(tubo([(s * .085, .235, .425), (s * .150, .285, .400), (s * .185, .300, .330)], [.012, .009, .002], n=7, passi=12, q=1), O)
        for k in range(5): a = .35 + .30 * k; p = np.array([s * np.sin(a) * .070, .205 + np.cos(a) * .058, .458 - .012 * k]); r = .0125 - .0012 * k; c.metti(palla(p, (r * 1.35,) * 3, 0, 8), 'testa'); c.metti(palla(p + [s * .003, .002, .008], (r, r, r), 3, 8, (0, .55, .4, .95)), 'testa')
    return c


def quadri():
    L = 512; c, n = macchie((72, 58, 56), 3901, .13, .05); c = mescola(c, (42, 34, 36), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .6)
    e = np.zeros((L, L, 3), 'f4') + (24, 18, 19); e[:L // 2, L // 2:] = (84, 40, 44); e[:L // 2, :L // 2] = (150, 134, 96); return [c, ferro(3911, (72, 64, 60), (84, 54, 40)), osso(3921, (156, 146, 122)), e]


if __name__ == '__main__': corpo().scrivi('ael', quadri(), 1.7)
