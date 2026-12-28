"""Kyrmund, «Abaco d'osso»: centauro d'osso altissimo, il costato e' un abaco le cui palline sono piccoli teschi, dita lunghe come aste. python3 kyrmund.py"""
import numpy as np
from creatura import *

ASTE = [.012, .062, .112, .162, .212]; MAZZI = [(2, 3), (4, 1), (1, 4), (3, 2), (2, 3)] # quanti teschi a destra e a sinistra di ogni asta
BR = ((.165, .245, .075), (.265, .030, .055), (.255, -.130, .200))


def corpo():
    ossa = {'bacino': (None, (0, -.090, -.260)), 'schiena': ('bacino', (0, -.070, -.090)), 'garrese': ('schiena', (0, -.070, .060)), 'vita': ('garrese', (0, -.035, .100)), 'petto': ('vita', (0, .110, .085)), 'collo': ('petto', (0, .265, .080)), 'testa': ('collo', (0, .345, .110)), 'mandibola': ('testa', (0, .355, .130)), 'coda0': ('bacino', (0, -.070, -.330)), 'coda1': ('coda0', (0, -.150, -.420))}
    for i, y in enumerate(ASTE):
        for l, s in (('D', -1), ('S', 1)): ossa[f'k{i}{l}'] = ('petto', (s * .06, y, .165))
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) * [s, 1, 1] for v in BR); ossa.update({'braccio' + l: ('petto', A), 'gomito' + l: ('braccio' + l, E), 'mano' + l: ('gomito' + l, W), 'dita' + l: ('mano' + l, W + [-s * .010, -.055, .055]), 'punte' + l: ('dita' + l, W + [-s * .015, -.145, .110])})
        ossa.update({'spalla' + l: ('garrese', (s * .075, -.105, .080)), 'ginocchio' + l: ('spalla' + l, (s * .092, -.275, .105)), 'zoccolo' + l: ('ginocchio' + l, (s * .092, -.445, .090)), 'anca' + l: ('bacino', (s * .080, -.110, -.270)), 'garretto' + l: ('anca' + l, (s * .100, -.280, -.330)), 'piede' + l: ('garretto' + l, (s * .100, -.445, -.290))})
    f = dict(testa=(0, .52, .16), mandibola=(0, .33, .21), collo=(0, .34, .10), coda1=(0, -.33, -.47))
    for i, y in enumerate(ASTE):
        for l, s in (('D', -1), ('S', 1)): f[f'k{i}{l}'] = (s * .10, y, .17)
    for l, s in (('D', -1), ('S', 1)): f.update({'punte' + l: (s * .23, -.36, .33), 'zoccolo' + l: (s * .09, -.49, .11), 'piede' + l: (s * .10, -.49, -.27)})
    c = Creatura(ossa, f); g = np.random.default_rng(451); nodi = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(3 * A + 9 * S) + .03 * np.sin(8 * A - 16 * S))[..., None]
    def lungo(p, r, o, n=9, e=1.55, q=0): # osso lungo: teste grosse, fusto stretto
        p = [np.array(v, float) for v in p]; a, b = p[0], p[-1]; c.metti(tubo([a, a * .92 + b * .08, a * .78 + b * .22 + (p[1] - (a + b) / 2) * .8 if len(p) > 2 else a * .78 + b * .22, p[1] if len(p) > 2 else (a + b) / 2, a * .2 + b * .8, a * .07 + b * .93, b], [r * .7, r * e, r * 1.05, r * .85, r * 1.0, r * e, r * .7], n=n, passi=15, q=q, forma=nodi), o)
    # groppa: vertebre con le spine, costole di cavallo, pelle secca a brandelli
    SP = Pc([0, .3, .6, .85, 1], np.array([(0, -.060, -.335), (0, -.035, -.230), (0, -.050, -.090), (0, -.040, .030), (0, -.020, .095)])); OS = ['bacino', 'schiena', 'garrese']
    c.metti(tubo([SP(t) for t in np.linspace(0, 1, 6)], .017, n=8, passi=16, q=0), OS, 6)
    for t in np.linspace(.02, .98, 15): p = SP(t); c.metti(palla(p, (.024, .020, .014), 0, 7), OS, 6); c.metti(spina([p + [0, .010, 0], p + [0, .046 + .018 * np.sin(np.pi * t), -.020]], [.0095, .0028], q=0, n=5, passi=4), OS, 6)
    for i in range(7):
        t = .34 + .085 * i; p = SP(t); w = .085 + .022 * np.sin(np.pi * i / 6); h = .150 + .025 * np.sin(np.pi * i / 6)
        for s in (-1, 1): c.metti(tubo([p, p + [s * w * .75, -.018, -.006], p + [s * w, -h * .45, -.012], p + [s * w * .70, -h * .88, 0], p + [s * w * .18, -h * (1.0 if i % 3 else .8), .012]], [.0095, .0115, .0110, .0095, .005], n=6, passi=14, q=0), OS, 6)
    c.metti(tubo([SP(.40) - [0, .165, 0], SP(.62) - [0, .180, 0], SP(.86) - [0, .150, -.02]], [.010, .016, .013], n=7, passi=10, q=0), ['schiena', 'garrese'], 6)
    for s in (-1, 1): c.metti(tubo([(s * .020, -.045, -.225), (s * .070, -.030, -.240), (s * .092, -.085, -.275), (s * .050, -.130, -.325), (s * .012, -.095, -.340)], [.014, .026, .030, .020, .009], n=8, passi=18, q=0, forma=nodi), 'bacino'); c.metti(tubo([(s * .018, -.030, .040), (s * .060, -.050, .062), (s * .080, -.105, .082)], [.014, .030, .020], n=8, passi=10, q=0), 'garrese')
    for k in range(10): t = .15 + .078 * k; s = (-1) ** k; p = SP(t) + [s * .060, -.040, 0]; L_ = .10 + .09 * g.random(); P = np.array([[p + [s * (.030 + .010 * np.sin(4 * u + k)), -L_ * u * (1 - .3 * (j % 2) * (u > .85)), (e - .5) * .080 * (1 - .4 * u)] for j, e in enumerate(np.linspace(0, 1, 4))] for u in np.linspace(0, 1, 5)]); [c.metti(faccia(P - [s * .0015 * (1 - v), 0, 0], 3, np.array([s * v * 1., 0, 0]), (0, .55, .95, .95)), OS, 6) for v in (1, -1)]
    # torso: colonna dietro, cornice ricurva ai lati, aste d'ottone, teschi infilati
    CO = Pc([0, .35, .7, 1], np.array([(0, -.045, .095), (0, .060, .060), (0, .180, .045), (0, .265, .075)])); T_ = ['garrese', 'vita', 'petto']; c.metti(tubo([CO(t) for t in np.linspace(0, 1, 6)], .017, n=8, passi=18, q=0), T_, 6)
    for t in np.linspace(.03, .97, 11): c.metti(palla(CO(t), (.025, .013, .021), 0, 7), T_, 6); c.metti(spina([CO(t) - [0, 0, .012], CO(t) - [0, .014, .046]], [.0095, .002], q=0, n=5, passi=4), T_, 6)
    cx = lambda y: .118 + .040 * np.sin(np.pi * np.clip((y + .03) / .30, 0, 1)) + .018 * (y > .15)
    for s in (-1, 1):
        c.metti(tubo([np.array([s * cx(y), y, .150 + .020 * np.sin(np.pi * (y + .03) / .30)]) for y in np.linspace(-.030, .250, 7)], [.017, .015, .015, .015, .015, .017, .019], n=8, passi=24, q=0, forma=nodi), 'petto')
        for y in np.linspace(-.005, .235, 6): p = CO(np.interp(y, [-.045, .265], [0, 1])); c.metti(tubo([p, [s * cx(y) * .80, y + .022, p[2] - .012], [s * cx(y) * 1.12, y + .012, .080], [s * cx(y), y, .150]], [.0085, .0115, .0115, .009], n=6, passi=14, q=0), ['petto'])
        c.metti(tubo([(0, .262, .150), (s * .070, .272, .145), (s * .165, .258, .080)], [.012, .013, .019], n=7, passi=12, q=0), 'petto'); c.metti(tubo([(0, -.040, .140), (s * .06, -.036, .155), (s * .118, -.030, .150)], [.020, .017, .017], n=7, passi=10, q=0), 'petto')
    for i, y in enumerate(ASTE):
        X = cx(y) - .006; z = .152 + .020 * np.sin(np.pi * (y + .03) / .30); r = .0205; c.metti(tubo([(-X - .016, y, z), (0, y, z + .004), (X + .016, y, z)], .0052, n=6, passi=8, q=1), 'petto')
        for s in (-1, 1): c.metti(palla((s * (X + .018), y, z), (.009, .010, .010), 1, 6), 'petto')
        for l, s, m in (('D', -1, MAZZI[i][0]), ('S', 1, MAZZI[i][1])):
            for k in range(m): [c.metti(p, f'k{i}{l}') for p in teschio((s * (X - .012 - r - k * r * 2.02), y, z + .003), r, (.12 * np.sin(k * 3 + i), -.05, 1), 2, (3, (0, 0, .4, .4)))]
    # collo lungo, teschio stretto e altissimo, senza orbite: al loro posto file di fori; corona di aste spezzate
    for t in np.linspace(0, 1, 5): c.metti(palla((0, .272 + .072 * t, .078 + .030 * t), (.021, .0115, .021), 0, 8), ['petto', 'collo', 'testa'], 6)
    c.metti(tubo([(0, .545, .085), (0, .530, .105), (0, .480, .125), (0, .425, .140), (0, .385, .160), (0, .352, .182), (0, .340, .186)], [.012, .040, .056, .055, .047, .030, .008], [.012, .046, .062, .056, .046, .026, .008], n=18, passi=30, q=0, dorso=(0, .3, 1), forma=lambda P, S, A, C: C + (P - C) * (1 - .12 * np.exp(-((np.abs(A) - 1.0) / .30) ** 2) * np.exp(-((S - .66) / .13) ** 2) + .03 * np.sin(5 * A + 8 * S))[..., None]), 'testa')
    for r_, (y, z) in enumerate(((.500, .172), (.470, .186), (.440, .194), (.412, .200))):
        for x in ((-.024, 0, .024), (-.034, -.012, .012, .034), (-.030, 0, .030), (-.016, .016))[r_]: c.metti(palla((x, y, z - 9 * x * x), (.0072, .0086, .0075), 3, 7, (0, 0, .4, .4)), 'testa')
    for k in range(8): x = -.028 + .008 * k; c.metti(spina([(x, .366, .200 - 9 * x * x), (x, .336 - .006 * (k % 2), .204 - 9 * x * x)], [.0056, .0016], q=2, n=5, passi=4), 'testa'); c.metti(spina([(x * .9, .310, .188 - 8 * x * x), (x * .9, .336, .194 - 8 * x * x)], [.0052, .0014], q=2, n=5, passi=4), 'mandibola')
    c.metti(tubo([(-.044, .385, .118), (-.040, .335, .142), (-.026, .302, .178), (0, .296, .192), (.026, .302, .178), (.040, .335, .142), (.044, .385, .118)], [.009, .011, .012, .013, .012, .011, .009], n=7, passi=22, q=0), 'mandibola'); c.metti(palla((0, .345, .160), (.030, .020, .026), 3, 9, (0, 0, .4, .4)), 'testa')
    for k in range(9): a = -2.0 + 4.0 * k / 8; b = np.array([np.sin(a) * .046, .500 - .010 * abs(a), .098 - np.cos(a) * .040]); v = uno([np.sin(a) * .55, 1, -.30 - .2 * np.cos(a)]); L_ = .070 + .050 * ((k * 3) % 4) / 3; c.metti(tubo([b, b + v * L_ * .6, b + v * L_], [.0062, .0056, .0045 if k % 2 else .0008], n=6, passi=6, q=1), 'testa'); (k % 3 == 1) and [c.metti(p, 'testa') for p in teschio(b + v * L_ * .55, .0125, (np.sin(a), 0, 1))]
    # braccia sottili, mani enormi: dita come aste da conto
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) * [s, 1, 1] for v in BR); c.metti(palla(A, (.028,) * 3, 0, 9), 'braccio' + l); lungo((A, E), .0150, 'braccio' + l); lungo((E + [s * .008, 0, 0], W + [s * .008, 0, 0]), .0105, 'gomito' + l); lungo((E - [s * .012, 0, 0], W - [s * .010, 0, 0]), .0090, 'gomito' + l); c.metti(spina([E, E + [s * .015, .012, -.055]], [.014, .002], q=0, n=6, passi=5), 'gomito' + l)
        K = np.array(ossa['dita' + l][1]); T = np.array(ossa['punte' + l][1]); d = uno(K - W); lt = uno(np.cross(d, [0, 1, .3])); c.metti(palla(W + d * .012, (.026, .022, .024), 0, 9), 'mano' + l)
        for k in range(5):
            x = (k - 2) / 2; b0 = W + d * .016 + lt * x * .016; b1 = K + lt * x * .040; v1 = uno(T - K + lt * x * .040); m = b1 + v1 * (.095 - .012 * abs(x)); v2 = uno(v1 + np.array([0, -.55, -.10])); e = m + v2 * (.165 - .028 * abs(x)); c.metti(tubo([b0, b1], [.0085, .0100], n=6, passi=5, q=0), 'mano' + l); c.metti(palla(b1, (.0125,) * 3, 0, 6), 'dita' + l); c.metti(tubo([b1, b1 * .5 + m * .5, m], [.0092, .0070, .0092], n=6, passi=8, q=0), 'dita' + l); c.metti(palla(m, (.0110,) * 3, 0, 6), 'punte' + l); c.metti(tubo([m, m * .5 + e * .5, m * .12 + e * .88, e], [.0085, .0066, .0058, .0007], n=6, passi=9, q=0), 'punte' + l)
        for a, b, w, r in (('spalla', 'ginocchio', 'zoccolo', .0185), ('anca', 'garretto', 'piede', .0205)):
            A, E, W = (np.array(ossa[q + l][1]) for q in (a, b, w)); lungo((A, E), r, a + l); lungo((E, W), r * .72, b + l); c.metti(palla(E + [0, 0, .010 if a == 'spalla' else -.014], (.024, .026, .026), 0, 9), b + l); lungo((E + [s * .012, -.012, -.014], W * .8 + E * .2 + [s * .010, 0, -.010]), r * .32, b + l)
            c.metti(tubo([W + [0, .020, -.004], W + [0, -.008, .012], W + [0, -.036, .024], W + [0, -.048, .028]], [.020, .025, .034, .036], [.022, .028, .040, .043], n=11, passi=9, q=3, dorso=(0, 0, 1), dentro=(.55, 0, .95, .45)), w + l)
    for k in range(26): # coda: crine secco e cordicelle da conto
        a = g.uniform(-1, 1); b = np.array([a * .014, -.062, -.335]); q = [b, b + [a * .03, -.030, -.075], b + [a * .06 + .01 * g.normal(), -.140, -.115], b + [a * .075, -.250 - .05 * g.random(), -.120 + .02 * g.normal()]]; c.metti(tubo(q, [.0050, .0048, .0036, .0008], n=4, passi=10, q=3, dentro=(.55, 0, .95, .45)), ['coda0', 'coda1'], 6)
    return c


def quadri():
    L = 512; c, n = macchie((140, 134, 124), 4501, .11, .06); c = mescola(c, (80, 70, 62), np.clip(n[0] * .9 + n[1] * .5 - .05, 0, 1) * .65); c = mescola(c, (56, 44, 38), np.clip(n[1] * .9 + n[2] * .4 - .6, 0, 1) * .7)
    t, m = macchie((168, 162, 150), 4511, .08, .05); t = mescola(t, (84, 60, 48), np.clip(m[0] * .8 + m[1] * .4, 0, 1) * .5); e = np.zeros((L, L, 3), 'f4') + (12, 10, 11); p, k = macchie((112, 88, 66), 4521, .12, .06); p = scritte(p, 4531, 14, (36, 28, 26), .7); H = L // 2; e[:H] = p[:H]; r, k = macchie((48, 42, 40), 4541, .14, .07); e[H:, H:] = r[H:, H:]
    return [c, ferro(4551, (104, 84, 52), (70, 56, 42), (142, 122, 82)), t, e]


if __name__ == '__main__': corpo().scrivi('kyrmund', quadri(), 2.8)
