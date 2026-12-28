"""Vhaalor, «Corona del primo gettato»: re cadavere tre volte la sua misura; la corona sono le costole che gli escono dal cranio, le braccia strisciano a terra. python3 vhaalor.py"""
import numpy as np
from creatura import *

LATI = (('D', -1), ('S', 1)); T = np.array([0, .275, .185])


def corpo():
    ossa = {'bacino': (None, (0, -.110, -.060)), 'ventre': ('bacino', (0, -.040, -.050)), 'petto': ('ventre', (0, .085, -.030)), 'collo': ('petto', (0, .215, .040)), 'testa': ('collo', (0, .265, .120)), 'mandibola': ('testa', (0, .240, .150)), 'manto0': ('petto', (0, .160, -.130)), 'manto1': ('manto0', (0, -.080, -.220)), 'manto2': ('manto1', (0, -.300, -.300))}
    for l, s in LATI: ossa.update({'omero' + l: ('petto', (s * .195, .185, .010)), 'gomito' + l: ('omero' + l, (s * .300, -.075, -.050)), 'polso' + l: ('gomito' + l, (s * .315, -.400, .070)), 'coscia' + l: ('bacino', (s * .080, -.135, -.050)), 'ginocchio' + l: ('coscia' + l, (s * .115, -.265, .055)), 'piede' + l: ('ginocchio' + l, (s * .105, -.440, -.045))})
    f = dict(testa=(0, .42, .16), mandibola=(0, .13, .22), manto2=(0, -.45, -.40)); [f.update({'polso' + l: (s * .32, -.47, .20), 'piede' + l: (s * .11, -.48, .06)}) for l, s in LATI]
    c = Creatura(ossa, f); g = np.random.default_rng(1401)
    # tronco secco e curvo: gabbia grande, ventre risucchiato
    B = np.array([(0, -.175, -.060), (0, -.140, -.060), (0, -.080, -.062), (0, -.030, -.055), (0, .060, -.040), (0, .140, -.020), (0, .195, .005), (0, .230, .040), (0, .245, .075)])
    c.metti(tubo(B, [.030, .092, .084, .066, .118, .150, .135, .070, .046], [.030, .070, .056, .044, .086, .104, .088, .060, .044], n=28, passi=44, q=0, dorso=(0, 0, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .030 * np.sin(S * 58) * (S > .42) * (S < .80) * (np.abs(A) > .2) - .07 * np.exp(-(A / .22) ** 2) * (S > .4))[..., None]), ['bacino', 'ventre', 'petto', 'collo'], 5)
    for i in range(7): # costole che spingono la pelle
        y = .165 - .026 * i; w = .150 - .010 * abs(i - 2); z0 = -.012 - .006 * i; c.due(lambda s: tubo([(s * w * np.sin(a), y - .020 * (1 - np.cos(a * .5)) - .020 * (a > 1.6), z0 + np.cos(a) * w * .74) for a in np.linspace(.24, 2.3, 7)], [.004, .0095, .010, .010, .009, .007, .003], n=6, passi=12, q=0 if i % 3 else 1), 'petto')
    c.metti(palla((0, -.030, .018), (.040, .062, .022), 3, 10, (0, 0, .4, .4)), 'ventre') # il ventre e' un buco
    for k in range(5): a = -1.9 + .95 * k; b = np.array([np.cos(a) * .040, -.030 + np.sin(a) * .060, .030]); c.metti(tubo([b * [1.2, 1.05, 1], b, b * [.5, .6, 1.05]], [.008, .006, .002], n=5, passi=6, q=0), 'ventre')
    for k in range(9): z = np.array([(0, .215, -.055), (0, .175, -.108), (0, .120, -.128), (0, .060, -.126), (0, .000, -.110), (0, -.045, -.105), (0, -.085, -.115), (0, -.120, -.128), (0, -.155, -.125)])[k]; c.metti(spina([z + [0, 0, .02], z + [0, .010, -.012], z + [0, -.006, -.034]], [.017, .013, .003], q=1, n=6, passi=5), ['petto', 'ventre', 'bacino'], 6)
    # collo e testa: la faccia guarda chi sta sotto
    c.metti(tubo([(0, .205, .020), (0, .232, .070), (0, .252, .115), (0, .268, .140)], [.062, .046, .040, .042], n=16, passi=18, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .10 * np.sin(5 * A) + .04 * np.sin(S * 40))[..., None]), ['petto', 'collo', 'testa'], 5)
    testa_morta(c, T, 1.22, q=0, denti=10)
    # la corona: costole che bucano il cranio e si aprono; in mezzo resta il cerchio di ferro di un re
    for k in range(11):
        a = -2.5 + .5 * k; d = np.array([np.sin(a), 0, np.cos(a)]); C = T + [0, .034, -.048]; b = C + d * [.066, 0, .080]; h = (.150 + .030 * np.sin(k * 2.3)) * (1.12 if abs(k - 5) < 2 else 1) * (.45 if k in (2, 8) else 1)
        c.metti(tubo([b - d * .020 - [0, .012, 0], b + d * .012 + [0, .018, 0], b + d * .040 + [0, h * .45, 0], b + d * .036 + [0, h * .85, 0], b + d * .010 + [0, h * 1.12, 0]], [.0125, .0125, .0105, .0085, .0020], [.008, .008, .007, .006, .0015], n=7, passi=15, q=1, dorso=d), 'testa'); c.metti(palla(b + [0, -.002, 0], (.019, .013, .019), 0, 8), 'testa')
    c.metti(tubo([T + [np.sin(a) * .078, .040 + .006 * np.cos(a), -.048 + np.cos(a) * .092] for a in np.linspace(0, G, 17)], [.0055] * 17, [.012] * 17, n=6, passi=40, q=2, dorso=(0, 1, 0), dentro=(.55, .55, .95, .95)), 'testa')
    p = [T + np.array([np.sin(a) * .070, .010 + .02 * g.random(), -.055 - .055 * np.cos(a)]) for a in g.uniform(-1.6, 1.6, 44)]; ciuffi(c, p, [np.array([(q_[0]) * 4, -1.8, -.35]) for q_ in p], .24, .010, 'testa', g, q=3, dentro=(0, .55, .45, .95), piega=.10)
    p = [T + np.array([g.uniform(-.034, .034), -.158, .034]) for a in range(20)]; ciuffi(c, p, [np.array([q_[0] * 3, -1.8, -.1]) for q_ in p], .15, .008, 'mandibola', g, q=3, dentro=(0, .55, .45, .95), piega=.14)
    nodo = lambda P, S, A, C: C + (P - C) * (1 + .07 * np.sin(4 * A + 14 * S) + .05 * np.sin(7 * A - 9 * S))[..., None]
    for l, s in LATI:
        O_, E_, W = (np.array(ossa[n + l][1]) for n in ('omero', 'gomito', 'polso'))
        c.metti(tubo([(s * .100, .190, .0), (s * .165, .205, .005), O_ + [s * .012, .006, 0], O_ * .7 + E_ * .3, O_ * .3 + E_ * .7, E_], [.060, .072, .062, .044, .034, .040], n=15, passi=24, q=0, forma=nodo), ['petto', 'omero' + l, 'gomito' + l], 5)
        c.metti(tubo([E_ + (O_ - E_) * .06, E_, E_ * .75 + W * .25, E_ * .3 + W * .7, W, W + [0, -.012, .015]], [.026, .043, .042, .029, .031, .012], n=14, passi=26, q=0, forma=nodo), ['gomito' + l, 'polso' + l], 6); c.metti(palla(E_ + [0, .004, -.022], (.026, .034, .024), 1, 9), 'gomito' + l)
        av = np.array([-s * .10, 0, 1.]); av = uno(av); la = np.array([av[2], 0, -av[0]]); c.metti(palla(W + av * .035 + [0, -.022, 0], (.047, .024, .052), 0, 12), 'polso' + l)
        for j in range(5): # dita lunghissime, piatte sul pavimento
            u = (j - 2) / 2; d = uno(av + la * u * (.42 if j not in (0 if s > 0 else 4,) else .95)); L_ = .190 - .045 * u * u; b = W + av * .055 + la * u * .038 + [0, -.024, 0]
            c.metti(tubo([b, b + d * L_ * .30 + [0, .034, 0], b + d * L_ * .65 + [0, .006, 0], b + d * L_ + [0, -.036, 0]], [.0145, .0140, .0115, .0070], n=8, passi=14, q=0, dorso=(0, 1, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .30 * np.exp(-((S - .32) / .06) ** 2) + .25 * np.exp(-((S - .66) / .05) ** 2))[..., None]), 'polso' + l); c.metti(spina([b + d * L_ * .92 + [0, -.024, 0], b + d * L_ * 1.12 + [0, -.045, 0]], [.0085, .001], q=1, n=6, passi=5), 'polso' + l)
        c.metti(tubo([W + [np.sin(a) * .036, .030 + .004 * np.sin(a * 3), np.cos(a) * .036] for a in np.linspace(0, G, 13)], [.007] * 13, [.013] * 13, n=6, passi=22, q=2, dorso=(0, 1, 0), dentro=(.55, .55, .95, .95)), 'polso' + l) # bracciale di ferro
        K, F_, Q = (np.array(ossa[n + l][1]) for n in ('coscia', 'ginocchio', 'piede'))
        c.metti(tubo([K + [-s * .03, .02, 0], K, (K + F_) / 2, F_], [.052, .062, .048, .042], n=13, passi=14, q=0, forma=nodo), ['bacino', 'coscia' + l, 'ginocchio' + l], 6); c.metti(tubo([F_ + (K - F_) * .05, F_, F_ * .7 + Q * .3, Q, Q + [0, -.014, .010]], [.026, .043, .040, .026, .012], n=12, passi=16, q=0, forma=nodo), ['ginocchio' + l, 'piede' + l], 6)
        c.metti(tubo([Q + [0, -.010, -.040], Q + [0, -.012, .010], Q + [0, -.026, .065], Q + [0, -.034, .100]], [.022, .034, .042, .030], [.018, .026, .018, .010], n=10, passi=10, q=0), 'piede' + l); [c.metti(tubo([Q + [x, -.026, .080], Q + [x * 1.2, -.022, .110], Q + [x * 1.25, -.036, .140]], [.011, .010, .004], n=6, passi=7, q=0), 'piede' + l) for x in (-.032, -.011, .011, .032)]
        # la stola reale: strisce larghe dalle spalle, marce in fondo
    def stoffa(b0, b1, giu, n, no, nodi_, w=1., onda=0., q=2):
        """drappo stracciato: b0..b1 orlo alto, giu = funzione u,v -> punto"""
        P = np.array([[giu(u, v) for v in np.linspace(0, 1, 9)] for u in np.linspace(0, 1, n)]); nn = np.array(no, float); c.metti(faccia(P, q, nn, (0, 0, .5, .5)), nodi_, 5); c.metti(faccia(P - uno(nn) * .004, q, -nn, (0, 0, .5, .5)), nodi_, 5)
    for k in range(9): # mantello dietro, a strisce che toccano terra e strisciano
        x0 = (k - 4) / 4; l_ = .92 + .08 * np.sin(k * 2.1); ph = k * 1.7; hh = .115
        stoffa(0, 0, lambda u, v, x0=x0, l_=l_, ph=ph: np.array([(x0 * .175 + (u - .5) * .062) * (1 + .55 * v), .225 - .10 * abs(x0) ** 2 * (1 - v) - .675 * l_ * np.sin(min(1, v * 1.02) * np.pi / 2) ** 1.0 + (.006 * np.sin(8 * u + ph)), -.060 - .095 * np.sin(min(1, v * 5) * np.pi / 2) * (1 - .5 * x0 ** 2) - .17 * v ** 1.4 + .018 * np.sin(ph + 5 * v + 3 * u) - (.03 * g.random() if v > .98 else 0)]), 5, (x0 * .5, .2, -1), ['petto', 'manto0', 'manto1', 'manto2'])
    for s in (-1, 1): # orlo di pelliccia marcia sulle spalle
        p = [np.array([s * (.03 + .19 * t), .232 - .030 * t ** 2 + .012 * g.normal(), -.055 + .05 * g.normal() * .5]) for t in g.uniform(0, 1, 38)]; ciuffi(c, p, [np.array([q_[0] * 1.5, .15, -1. if g.random() < .6 else .5]) for q_ in p], .075, .017, 'petto', g, q=3, dentro=(.55, .55, .95, .95), piega=.25)
    for k in range(7): x0 = (k - 3) / 3; l_ = .75 + .25 * g.random(); stoffa(0, 0, lambda u, v, x0=x0, l_=l_: np.array([x0 * .088 * (1 + .25 * v) + (u - .5) * .036, -.125 - .230 * l_ * v, .008 - .035 * x0 ** 2 + .035 * v + .010 * np.sin(4 * v + x0 * 5 + 3 * u)]), 4, (x0 * .5, .1, 1), ['bacino'])
    return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((104, 96, 84), 1411, .11, .05); p = mescola(p, (62, 52, 48), np.clip(n[0] * .9 + n[1] * .4, 0, 1) * .6); p = mescola(p, (78, 82, 80), np.clip(-n[0] * .8 - .2, 0, 1) * .5); p = mescola(p, (46, 38, 38), np.clip(1 - np.abs(np.sin((x * 2.3 + .4 * n[1] + .3 * n[0]) * np.pi)) * 16, 0, 1) * .35)
    o, m = macchie((148, 136, 112), 1421, .11, .04); o = mescola(o, (84, 66, 48), np.clip(m[0] * .8 + m[1] * .5, 0, 1) * .65)
    s, k = macchie((54, 34, 34), 1431, .13, .05); s = mescola(s, (30, 22, 24), np.clip(k[0] * .9 + .2 * np.sin(x * 60), 0, 1) * .6); s = mescola(s, (84, 74, 62), np.clip(k[1] * .9 - .35, 0, 1) * .55); fe = ferro(1441); s[:H, H:] = fe[:H, H:]
    e = np.zeros((L, L, 3), 'f4') + (12, 9, 9); f = N.rumore(L, 60, 5, 2) if hasattr(N, 'rumore') else rumore(L, 60, 5, 2); e[:H, :H] = (np.array([74, 68, 62]) * (1 + .25 * f)[..., None])[:H, :H]; e[:H, H:] = (np.array([58, 50, 44]) * (1 + .3 * f)[..., None])[:H, H:]; e[H:, H:] = (226, 176, 96); return [p, o, s, e]


if __name__ == '__main__': corpo().scrivi('vhaalor', quadri(), 1.7)
