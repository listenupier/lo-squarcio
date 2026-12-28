"""Gaul, «Ossa strisciate»: resti di corpi e bestie diverse finiti nello stesso mucchio; il mucchio si e' messo a strisciare, con sei braccia prese a sei morti. python3 gaul.py"""
import numpy as np
from creatura import *

# spalla, gomito alto da ragno, polso a terra: davanti, in mezzo, dietro. i due lati non sono uguali
BR = {'0D': ((-.115, -.215, .165), (-.270, -.030, .260), (-.330, -.440, .400)), '0S': ((.110, -.205, .170), (.250, -.005, .285), (.265, -.440, .450)), '1D': ((-.150, -.225, .010), (-.370, -.060, .030), (-.500, -.440, .070)), '1S': ((.150, -.220, .000), (.395, -.020, -.020), (.480, -.440, .110)), '2D': ((-.110, -.235, -.160), (-.300, -.090, -.260), (-.400, -.440, -.360)), '2S': ((.110, -.235, -.170), (.275, -.040, -.300), (.420, -.440, -.330))}
FORTE = {'0D': 1.15, '0S': 1., '1D': .85, '1S': 1.2, '2D': 1., '2S': .8}


def corpo():
    ossa = {'bacino': (None, (0, -.225, -.06)), 'petto': ('bacino', (0, -.205, .07)), 'testa': ('petto', (0, -.165, .200)), 'mandibola': ('testa', (0, -.210, .235)), 'capoD': ('petto', (-.105, -.085, .125)), 'capoS': ('bacino', (.080, -.070, -.030)), 'coda0': ('bacino', (0, -.255, -.215)), 'coda1': ('coda0', (.02, -.350, -.350)), 'coda2': ('coda1', (.05, -.425, -.480))}
    for k, (a, b, c_) in BR.items(): ossa.update({f'a{k}': ('petto' if k[0] == '0' else 'bacino', a), f'b{k}': (f'a{k}', b), f'm{k}': (f'b{k}', c_)})
    f = dict(testa=(0, -.20, .45), mandibola=(0, -.28, .42), capoD=(-.13, -.02, .19), capoS=(.10, 0, .02), coda2=(.10, -.45, -.62)); f.update({f'm{k}': (np.array(c_) + [0, -.045, 0]) for k, (_, _, c_) in BR.items()})
    c = Creatura(ossa, f); g = np.random.default_rng(1101)
    lungo = lambda A, B, r, q=0, n=8: tubo([A, A * .93 + B * .07, A * .75 + B * .25, (A + B) / 2 + uno(np.cross(B - A, [.3, .2, 1])) * r * .5, A * .25 + B * .75, A * .07 + B * .93, B], [r * .8, r * 1.55, r * .95, r * .80, r * .95, r * 1.5, r * .7], n=n, passi=16, q=q, dorso=(0, .3, 1))
    # la massa: carne secca che tiene insieme tutto, stretta fra le costole
    c.metti(tubo([(0, -.250, -.270), (0, -.235, -.210), (0, -.225, -.110), (0, -.215, .000), (0, -.205, .090), (0, -.185, .175), (0, -.175, .215)], [.02, .070, .095, .105, .100, .070, .02], [.02, .055, .075, .080, .078, .060, .02], n=20, passi=36, q=2, forma=lambda P, S, A, C: C + (P - C) * (1 + .13 * np.sin(4 * A + 11 * S) + .09 * np.sin(7 * A - 17 * S))[..., None]), ['bacino', 'petto', 'coda0'], 5)
    # tre costati diversi, uno dietro l'altro: uomo, bestia grossa, bambagia di ossa rotte
    for z0, n, w, h, dz, r, sp, bo in ((.150, 6, .135, .120, -.030, .0095, .10, 'petto'), (-.045, 6, .180, .165, -.036, .0135, -.12, 'bacino')):
        for i in range(n):
            for s in (-1, 1):
                if (i, s) in ((3, 1), (1, -1)) and n == 6 and w > .15: continue # qualcuna manca
                z = z0 + dz * i; k = 1 - .10 * abs(i - 2); t = np.linspace(0, 1, 7); a = .10 + t * 2.35; rot = r * (1 + .15 * g.normal()); P = [(s * np.sin(x) * w * k, -.215 + np.cos(x) * h * k + sp * .1 * s, z - .035 * np.sin(x * .8) + .010 * g.normal()) for x in a]; c.metti(tubo(P, [rot * 1.1, rot, rot, rot * .95, rot * .9, rot * .8, rot * .35], n=6, passi=12, q=0), bo)
    B = Pc(np.linspace(0, 1, 6), np.array([(0, -.100, .165), (0, -.075, .080), (0, -.055, -.030), (0, -.075, -.150), (0, -.150, -.240), (0, -.225, -.290)]))
    for k in range(13): t = k / 12; p = B(t); d = uno(B(min(1, t + .03)) - B(max(0, t - .03))); up = uno(np.cross(np.cross(d, [0, 1, 0]), d)); r = .024 - .006 * t; o = ['petto', 'bacino', 'coda0']; c.metti(tubo([p - d * .014, p, p + d * .014], [r * .9, r, r * .9], n=8, passi=4, q=0), o, 6); c.metti(spina([p, p + up * r * 1.6 - d * .012, p + up * r * (2.6 + g.random()) - d * .03], [.010, .008, .001], q=0, n=5, passi=5), o, 6)
    # il muso davanti: cranio di cavallo, con la mandibola che batte
    c.metti(tubo([(0, -.140, .165), (0, -.130, .195), (0, -.130, .240), (0, -.155, .310), (0, -.185, .385), (0, -.205, .440), (0, -.215, .452)], [.02, .060, .066, .046, .034, .033, .008], [.02, .050, .055, .042, .030, .022, .006], n=18, passi=30, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 - .24 * np.exp(-((np.abs(A) - 1.25) / .38) ** 2) * np.exp(-((S - .36) / .10) ** 2) + .10 * np.exp(-(A / .5) ** 2))[..., None]), 'testa')
    c.due(lambda s: palla((s * .047, -.134, .262), (.0155, .023, .028), 3, 9, (0, 0, .4, .4)), 'testa'); c.due(lambda s: palla((s * .0600, -.134, .266), (.0055, .0060, .0060), 3, 8, (.6, .05, .95, .4)), 'testa'); c.due(lambda s: palla((s * .014, -.186, .432), (.009, .010, .016), 3, 7, (0, 0, .4, .4)), 'testa')
    c.metti(tubo([(0, -.200, .215), (0, -.235, .270), (0, -.250, .340), (0, -.250, .400), (0, -.243, .432)], [.050, .040, .026, .024, .008], [.018, .018, .013, .012, .005], n=12, passi=18, q=0), 'mandibola')
    for k in range(7):
        z = .310 + .020 * k; c.due(lambda s: spina([(s * (.036 - .0016 * k), -.180 - .0055 * k, z), (s * (.033 - .0016 * k), -.212 - .004 * k, z + .003)], [.0085, .0050], q=0, n=5, passi=3), 'testa'); c.due(lambda s: spina([(s * (.027 - .0007 * k), -.243, z - .008), (s * (.027 - .0007 * k), -.221 - .002 * k, z - .004)], [.0075, .0045], q=0, n=5, passi=3), 'mandibola')
    # due teste d'uomo che non hanno scelto di stare li'
    for C_, av, o in (((-.118, -.050, .160), (-.35, .1, 1), 'capoD'), ((.092, -.026, .000), (.8, .25, .7), 'capoS')):
        for p in teschio(C_, .050, av, 0, (3, (0, 0, .4, .4))): c.metti(p, o)
    c.metti(tubo([(-.055, -.110, .080), (-.085, -.088, .110), (-.108, -.070, .140)], [.018, .015, .016], n=7, passi=8, q=2), ['petto', 'capoD'], 6); c.metti(tubo([(.045, -.090, -.060), (.066, -.070, -.040), (.085, -.050, -.012)], [.018, .015, .016], n=7, passi=8, q=2), ['bacino', 'capoS'], 6)
    # sei braccia: ulna e radio, omero, tendini, mani lunghe aperte sul pavimento
    for k, (A, E_, W) in BR.items():
        A, E_, W = (np.array(v) for v in (A, E_, W)); r = .0155 * FORTE[k]; l = uno(np.cross(W - E_, [0, 1, 0])) * r * .85; q = 0 if k in ('0S', '1D', '2S') else 1
        c.metti(tubo([A * [.55, 1, 1] + [0, .01, 0], A, A * .8 + E_ * .2], [.035, .036, .014], n=9, passi=8, q=2), ['petto' if k[0] == '0' else 'bacino', f'a{k}'], 5); c.metti(lungo(A, E_, r * 1.25, q), f'a{k}'); c.metti(lungo(E_ + l, W + l * .7, r * .85, q, 7), f'b{k}'); c.metti(lungo(E_ - l, W - l * .7, r * .80, q, 7), f'b{k}'); c.metti(palla(E_, r * 1.9, q, 9), f'b{k}')
        c.metti(tubo([A * .7 + E_ * .3, (A + E_) / 2 - [0, .018, 0], E_ - [0, .012, 0], E_ * .7 + W * .3], [.004, .014, .010, .003], n=6, passi=10, q=2), [f'a{k}', f'b{k}'], 6) # carne secca sotto il gomito
        av = uno((W - A) * [1, 0, 1]); la = np.array([av[2], 0, -av[0]]); c.metti(palla(W + av * .018 + [0, -.012, 0], (.030 * FORTE[k], .016, .030 * FORTE[k]), 2, 9), f'm{k}')
        for j in range(5):
            u = (j - 2) / 2; L_ = (.105 - .022 * u * u) * FORTE[k] * (.75 if j == 0 else 1); d = uno(av + la * u * (.55 if j else .95)); b = W + av * .026 + la * u * .024 + [0, -.014, 0]
            if (k, j) in (('1D', 4), ('2S', 3), ('0D', 3)): L_ *= .35 # dita perse
            c.metti(tubo([b, b + d * L_ * .32 + [0, .020, 0], b + d * L_ * .70 + [0, .004, 0], b + d * L_ + [0, -.028, 0]], [.0085, .0092, .0072, .0022], n=6, passi=10, q=q, dorso=(0, 1, 0), forma=lambda P, S, A_, C: C + (P - C) * (1 + .30 * np.exp(-((S - .33) / .07) ** 2) + .25 * np.exp(-((S - .70) / .06) ** 2))[..., None]), f'm{k}')
    # la coda: una spina dorsale con un bacino in fondo, trascinata
    Q = np.array([(0, -.225, -.270), (.010, -.290, -.330), (.020, -.360, -.390), (.035, -.420, -.460), (.055, -.450, -.540), (.075, -.455, -.600)]); D = Pc(np.linspace(0, 1, 6), Q)
    for k in range(14): t = k / 13; p = D(t); d = uno(D(min(1, t + .03)) - D(max(0, t - .03))); r = .022 - .005 * t; c.metti(tubo([p - d * .010, p, p + d * .010], [r * .8, r, r * .8], n=7, passi=4, q=0), ['coda0', 'coda1', 'coda2'], 6); c.metti(spina([p - [r * 1.9, 0, 0], p + [0, r * .6, 0], p + [r * 1.9, 0, 0]], [.004, .009, .004], q=0, n=5, passi=5), ['coda0', 'coda1', 'coda2'], 6)
    c.due(lambda s: tubo([(.075 + s * .012, -.450, -.585), (.078 + s * .060, -.425, -.600), (.080 + s * .072, -.440, -.650), (.080 + s * .040, -.468, -.680), (.080 + s * .012, -.470, -.665)], [.012, .020, .017, .014, .006], [.012, .010, .010, .012, .006], n=8, passi=16, q=1), 'coda2')
    # ossa sciolte e stracci impigliati
    for k in range(16): a = g.uniform(-2.2, 2.2); z = g.uniform(-.23, .13); p = np.array([np.sin(a) * .115, -.215 + np.cos(a) * .095, z]); d = uno(g.normal(size=3) * [.8, .5, 1]) * g.uniform(.035, .075); c.metti(lungo(p - d, p + d, .0075, k % 2, 6), ['bacino', 'petto'], 6)
    for k in range(9): a = g.uniform(1.3, 1.9) * (1 if k % 2 else -1); z = -.20 + .042 * k; b = np.array([np.sin(a) * .13, -.215 + np.cos(a) * .10, z]); L_ = g.uniform(.10, .17); n_ = np.array([np.sign(a), 0, 0]); P = np.array([[b + [n_[0] * (.02 * u + .008 * np.sin(5 * u + k)), -L_ * u, e * .024 * (1 - .4 * u)] for e in (-1, 0, 1)] for u in np.linspace(0, 1, 5)]); c.metti(faccia(P, 2, n_, (0, 0, .5, .5)), ['bacino', 'petto'], 5); c.metti(faccia(P - n_ * .002, 2, -n_, (0, 0, .5, .5)), ['bacino', 'petto'], 5)
    return c


def quadri():
    L = 512; H = L // 2; a, n = macchie((132, 122, 104), 1111, .10, .04); a = mescola(a, (62, 48, 40), np.clip(n[0] * .9 + n[1] * .6, 0, 1) * .75); b, m = macchie((112, 98, 78), 1121, .12, .04); b = mescola(b, (58, 48, 40), np.clip(m[0] * .9 + m[1] * .3, 0, 1) * .65)
    y, x = np.mgrid[0:L, 0:L].astype('f4') / L; s, k = macchie((74, 46, 40), 1131, .16, .05); s = mescola(s, (112, 78, 62), np.clip(1 - np.abs(np.sin((y * 11 + .5 * k[0]) * np.pi)) * 5, 0, 1) * .55); s = mescola(s, (40, 26, 26), np.clip(k[1] * .7, 0, 1) * .6)
    e = np.zeros((L, L, 3), 'f4') + (14, 11, 11); e[H:, H:] = (196, 214, 190); return [a, b, s, e]


if __name__ == '__main__': corpo().scrivi('gaul', quadri(), 1.2)
