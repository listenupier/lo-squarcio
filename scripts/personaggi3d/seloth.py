"""Seloth, «Ancora»: squalo di terra, incrostato di roba gettata; la coda finisce in un'ancora arrugginita, e l'ancora ha una bocca. python3 seloth.py"""
import numpy as np
from creatura import *

DORSO = np.array([(0, -.215, .500), (0, -.200, .400), (0, -.175, .270), (0, -.160, .110), (0, -.165, -.050), (0, -.170, -.190), (0, -.140, -.310), (0, -.070, -.400), (0, .030, -.440), (0, .125, -.420)])
ANC = np.array([0, .165, -.400])
PZ = {'aD': (-.145, .165), 'aS': (.145, .165), 'pD': (-.110, -.150), 'pS': (.110, -.150)}


def corpo():
    ossa = {'bacino': (None, (0, -.170, -.120)), 'petto': ('bacino', (0, -.165, .080)), 'testa': ('petto', (0, -.180, .250)), 'mandibola': ('testa', (0, -.235, .270)), 'coda0': ('bacino', DORSO[5]), 'coda1': ('coda0', DORSO[6]), 'coda2': ('coda1', DORSO[7]), 'coda3': ('coda2', DORSO[8]), 'ancora': ('coda3', DORSO[9]), 'morso': ('ancora', (0, .150, -.330))}
    for k, (x, z) in PZ.items(): s = np.sign(x); a = k[0] == 'a'; ossa.update({'s' + k: ('petto' if a else 'bacino', (x, -.215, z)), 'g' + k: ('s' + k, (x + s * (.140 if a else .100), -.235 if a else -.265, z - .030)), 'z' + k: ('g' + k, (x + s * (.180 if a else .125), -.440, z + .040))})
    c = Creatura(ossa, dict(testa=(0, -.21, .52), mandibola=(0, -.30, .44), ancora=(0, .27, -.36), morso=(0, .11, -.24), **{'z' + k: (x + np.sign(x) * (.26 if k[0] == 'a' else .18), -.48, z + .12) for k, (x, z) in PZ.items()})); g = np.random.default_rng(1301)
    # il corpo: tozzo davanti, stretto alla coda; ventre chiaro
    rx = [.030, .105, .150, .165, .145, .105, .068, .046, .034, .028]; ry = [.020, .070, .108, .130, .120, .092, .062, .044, .034, .028]
    nodi = ['testa', 'petto', 'bacino', 'coda0', 'coda1', 'coda2', 'coda3', 'ancora']
    def f(P, S, A, C):
        d = P - C; k = 1 + .14 * np.exp(-(A / .35) ** 2) * np.exp(-((S - .35) / .25) ** 2) - .10 * np.clip(-np.cos(A), 0, 1) * (S < .22) + .035 * np.sin(6 * A + 15 * S) * (S > .2); return C + d * k[..., None]
    c.metti(tubo(DORSO, rx, ry, n=30, passi=74, q=0, dorso=(0, 1, .15), forma=f), nodi, 5)
    c.metti(tubo([(0, -.275, .235), (0, -.290, .130), (0, -.290, .0), (0, -.265, -.150), (0, -.215, -.270)], [.080, .125, .130, .095, .030], [.020, .030, .034, .026, .012], n=16, passi=24, q=1), ['testa', 'petto', 'bacino', 'coda0'], 5)
    # muso: gola nera, due file di denti di ferro e d'osso, mandibola staccata
    c.metti(palla((0, -.250, .335), (.088, .030, .100), 3, 12, (0, 0, .4, .4)), 'testa')
    c.metti(tubo([(0, -.275, .235), (0, -.292, .300), (0, -.296, .370), (0, -.285, .425), (0, -.278, .440)], [.095, .098, .082, .048, .012], [.026, .028, .024, .018, .006], n=16, passi=18, q=0, dentro=(0, 0, .5, .5)), 'mandibola')
    for k in range(13):
        a = (k - 6) / 6 * 1.45; x, z = np.sin(a) * .088, .330 + np.cos(a) * .118; l = .030 + .022 * g.random(); c.metti(spina([(x, -.224, z), (x * 1.02, -.224 - l * .6, z + .008), (x * .96, -.224 - l, z - .004)], [.0125, .0085, .001], q=1, n=5, passi=5, dentro=(.55, .55, .95, .95)), 'testa')
        if k % 2 == 0 or g.random() < .6: x, z = np.sin(a) * .078, .322 + np.cos(a) * .100; l = .020 + .020 * g.random(); c.metti(spina([(x, -.280, z), (x * 1.04, -.280 + l * .6, z + .006), (x, -.280 + l, z)], [.0105, .0075, .001], q=1, n=5, passi=5, dentro=(.55, .55, .95, .95)), 'mandibola')
    c.due(lambda s: palla((s * .094, -.158, .345), (.016, .017, .021), 3, 9, (0, 0, .4, .4)), 'testa'); c.due(lambda s: palla((s * .105, -.156, .352), (.0068, .0075, .0075), 3, 7, (.6, .05, .95, .4)), 'testa')
    for s in (-1, 1): # branchie: cinque tagli
        for k in range(5): z = .205 - .026 * k; r_ = .152 + .004 * k; c.metti(tubo([(s * r_ * .86, -.110, z), (s * r_ * 1.01, -.155, z - .010), (s * r_ * .99, -.205, z - .006), (s * r_ * .84, -.245, z + .006)], [.003, .008, .008, .003], [.002, .005, .005, .002], n=6, passi=8, q=3, dentro=(0, 0, .4, .4), dorso=(s, 0, 0)), 'petto')
    # pinna: vela stracciata su ossa
    for x in (-.0035, .0035):
        P = np.array([[(x * (1 - v), -.045 + v * (.215 + .02 * np.sin(u * 9)) * np.sin(min(1, u * 1.5 + .12) * np.pi * .5) * (1 - .35 * max(0, u - .6)), .130 - .215 * u - .095 * v) for v in np.linspace(0, 1, 6)] for u in np.linspace(0, 1, 10)]); c.metti(faccia(P, 0, (np.sign(x), 0, 0), (0, 0, .5, .5)), ['petto', 'bacino'], 5)
    for k in range(4): u = .05 + .28 * k; h = .20 * np.sin(min(1, u * 1.5 + .12) * np.pi * .5) * (1 - .35 * max(0, u - .6)); c.metti(spina([(0, -.055, .130 - .215 * u), (0, -.045 + h * .6, .105 - .215 * u - .04), (0, -.038 + h * 1.02, .095 - .215 * u - .085)], [.012, .008, .001], q=1, n=6, passi=9, dentro=(.55, .55, .95, .95)), ['petto', 'bacino'], 5)
    # zampe-pinna: braccio corto, ventaglio di dita unite
    for k, (x, z) in PZ.items():
        S_, E_, W = (np.array(ossa[n + k][1]) for n in 'sgz'); s = np.sign(x); a = 1. if k[0] == 'a' else .74
        c.metti(tubo([S_ * [.6, 1, 1], S_, (S_ + E_) / 2, E_], [.062 * a, .066 * a, .052 * a, .040 * a], n=12, passi=12, q=0), ['petto' if k[0] == 'a' else 'bacino', 's' + k, 'g' + k], 6); c.metti(tubo([E_ + (S_ - E_) * .1, E_, (E_ + W) / 2, W, W + [s * .012, -.018, .02]], [.034 * a, .043 * a, .036 * a, .030 * a, .012], n=11, passi=14, q=0), ['g' + k, 'z' + k], 6)
        dita = [W + [s * .02, -.022, .01] + np.array([np.sin(u) * s, 0, np.cos(u)]) * .135 * a for u in np.linspace(-.35, 1.75, 5)]; b = W + [0, -.004, 0]
        for j, d in enumerate(dita): c.metti(tubo([b, (b * .5 + d * .5) + [0, .012, 0], d, d + (d - b) * .22 - [0, .012, 0]], [.017 * a, .013 * a, .010 * a, .001], n=7, passi=9, q=0 if j % 2 else 1), 'z' + k)
        for j in range(4): P = np.array([[b * (1 - v) + (dita[j] * (1 - u) + dita[j + 1] * u) * v * (1 - .16 * np.sin(u * np.pi)) + b * v * .16 * np.sin(u * np.pi) + [0, .004 - .004 * v, 0] for v in (0, .5, 1)] for u in np.linspace(0, 1, 4)]); c.metti(faccia(P, 0, (0, 1, 0), (0, 0, .5, .5)), 'z' + k); c.metti(faccia(P - [0, .004, 0], 0, (0, -1, 0), (0, 0, .5, .5)), 'z' + k)
    # l'ancora: fusto, ceppo, due marre; al centro la bocca
    F = [(0, .115, -.425), (0, .190, -.385), (0, .235, -.335), (0, .240, -.285)]; c.metti(tubo(F, [.030, .026, .026, .030], n=10, passi=14, q=2), 'ancora')
    c.metti(tubo([(-.120, .150, -.420), (-.060, .155, -.418), (.060, .155, -.418), (.120, .150, -.420)], [.012, .017, .017, .012], n=8, passi=10, q=2, dorso=(0, 1, 0)), 'ancora'); c.due(lambda s: palla((s * .122, .150, -.420), .021, 2, 9), 'ancora')
    for s in (-1, 1): M = Pc(np.linspace(0, 1, 5), np.array([(0, .245, -.275), (s * .080, .250, -.275), (s * .150, .225, -.300), (s * .190, .175, -.345), (s * .200, .125, -.385)])); c.metti(tubo(M(np.linspace(0, 1, 7)), [.034, .032, .028, .024, .019, .014, .002], n=10, passi=20, q=2, dorso=(0, .5, 1)), 'ancora'); c.metti(blocco_((s * .186, .172, -.335), s), 'ancora')
    c.metti(palla((0, .215, -.262), (.075, .034, .040), 3, 12, (0, 0, .4, .4)), 'ancora')
    c.metti(tubo([(-.082, .222, -.262), (-.050, .252, -.244), (0, .262, -.236), (.050, .252, -.244), (.082, .222, -.262)], [.012, .018, .020, .018, .012], n=8, passi=16, q=2, dorso=(0, 0, 1)), 'ancora'); c.metti(tubo([(-.080, .208, -.262), (-.048, .176, -.246), (0, .164, -.238), (.048, .176, -.246), (.080, .208, -.262)], [.011, .016, .018, .016, .011], n=8, passi=16, q=2, dorso=(0, 0, 1)), 'morso')
    for k in range(7): x = -.060 + .020 * k; h = 6.5 * x * x; c.metti(spina([(x, .248 - h, -.232), (x, .212 - h * .4, -.226)], [.0085, .001], q=1, n=5, passi=4, dentro=(.55, .55, .95, .95)), 'ancora'); c.metti(spina([(x * .95 + .006, .180 + h, -.232), (x * .95 + .006, .212 + h * .4, -.226)], [.0078, .001], q=1, n=5, passi=4, dentro=(.55, .55, .95, .95)), 'morso')
    # tre giri di catena stretti attorno alla coda
    for t in (.62, .72, .80): p = Pc(np.linspace(0, 1, 10), DORSO); q_ = p(t); d = uno(p(t + .02) - p(t - .02)); r = np.interp(t, np.linspace(0, 1, 10), rx) * 1.12; e1 = np.array([1., 0, 0]); e2 = np.cross(d, e1); c.metti(tubo([q_ + (e1 * np.cos(a) + e2 * np.sin(a)) * r + d * .012 * np.sin(a) for a in np.linspace(0, G, 13)], [.0085] * 13, n=6, passi=26, q=2, dorso=d, forma=lambda P, S, A, C: C + (P - C) * (1 + .35 * np.sin(S * 60))[..., None]), ['coda0', 'coda1', 'coda2', 'coda3'], 6)
    # incrostazioni sulla schiena: denti di cane, lastre, chiodi, una chiave
    for k in range(46):
        t = g.uniform(.14, .66); a = g.uniform(-1.35, 1.35); p = Pc(np.linspace(0, 1, 10), DORSO); q_ = p(t); X = np.interp(t, np.linspace(0, 1, 10), rx); Y = np.interp(t, np.linspace(0, 1, 10), ry); n_ = uno([np.sin(a), np.cos(a) * 1.1, 0]); b = q_ + np.array([np.sin(a) * X, np.cos(a) * Y, 0]) * .96; r = g.uniform(.010, .024); o = ['testa', 'petto', 'bacino', 'coda0', 'coda1']
        if abs(a) < .25 and .2 < t < .5: continue
        if k % 4: c.metti(tubo([b - n_ * .01, b + n_ * r * .7, b + n_ * r * 1.25, b + n_ * r * .9], [r * 1.25, r, r * .62, r * .3], n=8, passi=8, q=1), o, 5)
        else: c.metti(spina([b - n_ * .01, b + n_ * .030 + [0, 0, -.012], b + n_ * .052 + [0, 0, -.035]], [.009, .007, .003], q=2, n=5, passi=6), o, 5)
    return c


def blocco_(C, s):
    """la patta della marra: una punta di lancia piatta"""
    C = np.array(C, float); P = np.array([(-.034, .024, .010), (.034, .024, .010), (.026, -.030, -.024), (0, -.075, -.060), (-.026, -.030, -.024)]); n = uno((.0, -.6, .8)); f = C + P; z = [facce_(f[[0, 1, 2]], n), facce_(f[[0, 2, 4]], n), facce_(f[[4, 2, 3]], n), facce_(f[[0, 1, 2]] - n * .014, -n), facce_(f[[0, 2, 4]] - n * .014, -n), facce_(f[[4, 2, 3]] - n * .014, -n)]; return N.unisci(z)


def facce_(T, n):
    a, b, d = T; return faccia(np.array([[a, b], [(a + d) / 2, (b + d) / 2], [d, d + (b - a) * .02]]), 2, n, (.1, .1, .6, .6))


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((82, 82, 76), 1311, .13, .05); p = mescola(p, (46, 47, 46), np.clip(n[0] * .9 + n[1] * .4, 0, 1) * .65); p = mescola(p, (104, 98, 84), np.clip(n[1] * .9 - .45, 0, 1) * .6); p = mescola(p, (92, 58, 40), np.clip(-n[0] * .8 - .35, 0, 1) * .5)
    v, m = macchie((106, 96, 80), 1321, .12, .05); v = mescola(v, (76, 68, 58), np.clip(m[0] * .8 + m[1] * .5, 0, 1) * .65); v[:H, H:] = (np.array([168, 158, 134]) * (1 + .12 * m[1])[..., None])[:H, H:]
    r = ferro(1331, base=(82, 62, 50), ruggine=(112, 60, 34)); e = np.zeros((L, L, 3), 'f4') + (14, 9, 10); e[H:, H:] = (214, 190, 120); return [p, v, r, e]


if __name__ == '__main__': corpo().scrivi('seloth', quadri(), 1.5)
