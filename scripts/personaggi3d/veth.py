"""Veth, «Numeri dipinti»: lupo senza pelo, pelle di pergamena tesa coperta di segni che non si leggono. python3 veth.py"""
import numpy as np
from creatura import *

CODA = [(0, .020, -.330), (0, .000, -.430), (0, -.080, -.500), (0, -.190, -.540), (0, -.290, -.610)]


def corpo():
    ossa = {'bacino': (None, (0, -.020, -.210)), 'petto': ('bacino', (0, .030, .020)), 'collo': ('petto', (0, .075, .200)), 'testa': ('collo', (0, .130, .345)), 'mandibola': ('testa', (0, .105, .375))}
    p = 'bacino'
    for i in range(4): ossa[f'coda{i}'] = (p, CODA[i]); p = f'coda{i}'
    for i, z in enumerate((-.16, -.02, .12, .24)): ossa[f'pag{i}'] = ('petto' if 0 < i < 3 else 'bacino' if i == 0 else 'collo', (0, (.075, .135, .165, .150)[i], z))
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .105, .010, .110)), 'gomito' + l: ('spalla' + l, (s * .135, -.200, .045)), 'mano' + l: ('gomito' + l, (s * .120, -.440, .100)), 'anca' + l: ('bacino', (s * .080, -.010, -.240)), 'ginocchio' + l: ('anca' + l, (s * .118, -.190, -.150)), 'piede' + l: ('ginocchio' + l, (s * .108, -.310, -.315))})
    f = dict(testa=(0, .10, .60), mandibola=(0, .03, .55), coda3=CODA[4])
    for i, z in enumerate((-.22, -.08, .05, .16)): f[f'pag{i}'] = (0, (.18, .27, .31, .27)[i], z)
    for l, s in (('D', -1), ('S', 1)): f.update({'mano' + l: (s * .12, -.48, .17), 'piede' + l: (s * .11, -.48, -.25)})
    c = Creatura(ossa, f); g = np.random.default_rng(421); gu = lambda P, S, A, C: C + (P - C) * (1 + .025 * np.sin(3 * A + 9 * S) + .02 * np.sin(8 * A - 14 * S))[..., None]
    Z = [-.345, -.280, -.180, -.070, .050, .160, .240]; Y = [-.005, .000, .015, .020, .015, .035, .070]; RX = [.02, .088, .062, .088, .128, .112, .076]; RY = [.02, .088, .062, .108, .158, .138, .090]; f_ = lambda z, q: float(np.interp(z, Z, q))
    c.metti(tubo(list(zip([0] * 7, Y, Z)), RX, RY, n=26, passi=44, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .025 * np.sin(3 * A + 9 * S) - .045 * np.clip(np.sin((S - .38) * 52), 0, 1) * (S > .38) * (S < .85) * (np.abs(A) > .4) * (np.abs(A) < 2.4))[..., None]), ['bacino', 'petto', 'collo'], 5)
    # cucita sotto con lo spago; dove ha ceduto si vede il vuoto
    for k in range(13): z = -.24 + .038 * k; y = f_(z, Y) - f_(z, RY) - .001; c.metti(tubo([(-.022, y + .004, z - .008), (0, y - .006, z), (.022, y + .004, z + .008)], .0042, n=5, passi=5, q=2), ['bacino', 'petto', 'collo'], 6)
    for z0, a0, w in ((-.02, 1.35, .050), (.10, -1.25, .062), (-.23, 1.0, .040)):
        P = np.array([[np.array([np.sin(a0 + e * w * 5 * np.cos(u)) * f_(z0 + w * np.sin(u), RX), f_(z0 + w * np.sin(u), Y) + np.cos(a0 + e * w * 5 * np.cos(u)) * f_(z0 + w * np.sin(u), RY), z0 + w * np.sin(u)]) * [1.022, 1, 1] + [0, .003 * np.cos(a0), 0] for e in np.linspace(-1, 1, 5)] for u in np.linspace(-1.45, 1.45, 9)]); c.metti(faccia(P, 3, np.array([np.sin(a0), np.cos(a0), 0]), (0, 0, .4, .4)), ['bacino', 'petto'], 5)
        for k in range(7): u = -1.3 + 2.6 * k / 6; e = (-1) ** k; z = z0 + w * np.sin(u); a = a0 + e * w * 5 * np.cos(u); b = np.array([np.sin(a) * f_(z, RX), f_(z, Y) + np.cos(a) * f_(z, RY), z]); n_ = np.array([np.sin(a), np.cos(a), 0]); t = np.array([np.cos(a), -np.sin(a), 0]) * e; c.metti(penna(b, t * .8 + n_ * .7, n_, .034, .013, 1, (0, 0, .5, 1), .5)[0], ['bacino', 'petto'], 5); c.metti(penna(b, t * .8 + n_ * .7, n_, .034, .013, 1, (0, 0, .5, 1), .5)[1], ['bacino', 'petto'], 5)
    # collo e testa: pelle tirata sul teschio, niente labbra, occhi coperti da pergamena
    c.metti(tubo([(0, .040, .150), (0, .075, .230), (0, .110, .300), (0, .135, .355), (0, .145, .385)], [.098, .080, .062, .056, .046], [.120, .092, .070, .060, .046], n=20, passi=20, q=0, dorso=(0, 1, -.4), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.abs(np.sin(3 * A)))[..., None]), ['petto', 'collo', 'testa'], 5)
    c.metti(tubo([(0, .130, .330), (0, .160, .372), (0, .165, .425), (0, .140, .482), (0, .120, .545), (0, .110, .592), (0, .106, .604)], [.040, .078, .080, .050, .039, .031, .008], [.040, .066, .058, .038, .029, .024, .006], n=22, passi=32, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 - .24 * np.exp(-((np.abs(A) - 1.1) / .30) ** 2) * np.exp(-((S - .42) / .09) ** 2) + .16 * np.exp(-((np.abs(A) - .75) / .25) ** 2) * np.exp(-((S - .36) / .08) ** 2))[..., None]), ['collo', 'testa'], 7)
    c.metti(palla((0, .117, .599), (.021, .015, .013), 3, 9, (0, 0, .4, .4)), 'testa'); c.metti(tubo([(0, .092, .355), (0, .070, .420), (0, .048, .490), (0, .034, .545), (0, .036, .562)], [.060, .052, .037, .026, .008], [.024, .022, .018, .015, .006], n=14, passi=18, q=0), 'mandibola'); c.metti(palla((0, .098, .43), (.046, .022, .10), 3, 12, (0, 0, .4, .4)), 'testa')
    # lingua: un segnalibro strappato
    P = np.array([[(e * .015 * (1 - .15 * u), q[1], q[2]) for e in np.linspace(-1, 1, 3)] for u, q in zip(np.linspace(0, 1, 9), Pc([0, .4, .7, 1], [(0, .085, .42), (0, .066, .54), (0, .030, .600), (0, -.070, .605)])(np.linspace(0, 1, 9)))]); c.metti(faccia(P, 3, np.array([0, 1., .5]), (.55, .55, .95, .95)), 'mandibola'); c.metti(faccia(P - [0, .002, .002], 3, np.array([0, -1., -.5]), (.55, .55, .95, .95)), 'mandibola')
    for s in (-1, 1):
        for k in range(8): z = .435 + .022 * k; x = float(np.interp(z, [.43, .485, .55, .60], [.060, .042, .034, .024])); L_ = .056 if k in (5, 6) else .026 + .010 * (k % 2); y = float(np.interp(z, [.43, .50, .60], [.124, .110, .096])); c.metti(spina([(s * x, y + .008, z), (s * x * 1.06, y - L_ * .5, z + .005), (s * x, y - L_, z + .002)], [.0088, .0060, .0008], q=2, n=5, passi=5), 'testa'); x *= .84; y = float(np.interp(z, [.43, .50, .57], [.085, .064, .048])); c.metti(spina([(s * x, y, z - .020), (s * x * 1.1, y + (.050 if k == 6 else .026), z - .016)], [.0078, .0008], q=2, n=5, passi=4), 'mandibola')
        # l'occhio e' un cerchio d'inchiostro dipinto sulla pelle chiusa
        c.metti(palla((s * .058, .172, .440), (.021, .020, .024), 0, 10), 'testa'); c.metti(palla((s * .0675, .174, .443), (.013, .015, .019), 3, 6, (0, 0, .4, .4)), 'testa')
        B = np.array([s * .052, .205, .372])
        for e, n_ in ((0, (s * 1., .2, .8)), (1, (-s * 1., -.2, -.8))): c.metti(faccia(np.array([[B + [s * (.034 * u) + s * .034 * (v - .5) * (1 - u) - s * .003 * e, .105 * u, -.050 * u - .044 * (v - .5) * (1 - .8 * u) - .003 * e] for v in np.linspace(0, 1, 4)] for u in np.linspace(0, 1, 5)]), 0, np.array(n_)), 'testa')
    # criniera di pagine: ventagli di fogli strappati che si aprono sulla schiena
    for i, (z0, y0, L_) in enumerate(((-.16, .070, .115), (-.02, .125, .150), (.12, .160, .165), (.24, .148, .135))):
        for k in range(9):
            a = (k - 4) / 4 * .85; b = np.array([np.sin(a) * .030, y0 - .012, z0 + .028 * ((k * 5) % 3 - 1)]); v = uno([np.sin(a), .92 * np.cos(a), -.62 + .12 * g.normal()]); n_ = np.array([np.cos(a), -np.sin(a), 0]); w = uno(np.cross(v, n_)); W = .040 + .012 * g.random(); L = L_ * (.8 + .4 * g.random()); O = np.array([[b + v * L * u * (1 - .16 * (j % 2) * (u > .9)) + w * W * (e - .5) * (.75 + .35 * u) + n_ * np.sign(a + .01) * .030 * u * u * (1 + abs(a)) for j, e in enumerate(np.linspace(0, 1, 5))] for u in np.linspace(0, 1, 5)])
            for e in (1, -1): c.metti(faccia(O - n_ * .0012 * (1 - e), 1, n_ * e, ((k % 2) * .5, 0, (k % 2) * .5 + .5, 1)), f'pag{i}')
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A + [-s * .025, .070, .020], A, A * .45 + E * .55, E * .96 + A * .04, E * .8 + W * .2, E * .4 + W * .6, W * .95 + E * .05, W], [.034, .056, .046, .036, .032, .022, .028, .025], [.050, .078, .056, .042, .034, .022, .028, .025], n=14, passi=34, q=0, dorso=(0, 0, 1), forma=gu), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6)
        H = np.array([[E * (1 - u) + A * u + [0, 0, -.022 - .050 * v * np.sin(np.pi * u) - .075 * v * u] for v in np.linspace(0, 1, 4)] for u in np.linspace(0, 1, 7)]); [c.metti(faccia(H + [s * .002 * e, 0, 0], 1, np.array([s * e * 1., 0, 0]), (0, 0, .5, 1)), ['petto', 'spalla' + l], 6) for e in (1, -1)]
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); T = np.array([s * .108, -.462, -.290]); c.metti(tubo([A + [-s * .025, .030, 0], A, A * .5 + E * .5, E, E * .6 + W * .4, W * .92 + E * .08, W, W * .5 + T * .5, T], [.040, .062, .054, .038, .028, .020, .024, .018, .021], [.055, .090, .072, .044, .033, .021, .026, .018, .021], n=14, passi=42, q=0, dorso=(0, 0, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 6)
        for W, o in ((np.array(ossa['mano' + l][1]), 'mano' + l), (T, 'piede' + l)):
            c.metti(palla((W[0], -.462, W[2] + .012), (.036, .024, .042), 0, 12), o)
            for x in (-.48, -.15, .18, .50): d = np.array([s * np.sin(x), 0, np.cos(x)]); b = np.array([W[0], -.462, W[2]]) + d * .022; c.metti(tubo([b, b + d * .034 + [0, .006, 0], b + d * .064 - [0, .014, 0]], [.019, .016, .012], n=7, passi=8, q=0), o); c.metti(spina([b + d * .056 - [0, .008, 0], b + d * .092 - [0, .010, 0], b + d * .110 - [0, .028, 0]], [.0095, .0068, .0008], q=3, dentro=(0, 0, .4, .4), n=5, passi=6), o)
    # coda: una striscia di rotolo che si srotola
    Q = Pc(np.linspace(0, 1, 5), np.array(CODA)); c.metti(tubo([(0, .005, -.29), CODA[0], Q(.14)], [.042, .026, .010], n=10, passi=9, q=0), ['bacino', 'coda0'], 6)
    P = np.array([[Q(t) + np.array([e * (.034 + .010 * np.sin(t * 9)), .010 * abs(e), 0]) for e in np.linspace(-1, 1, 4)] for t in np.linspace(.02, 1, 22)])
    for e in (1, -1): c.metti(faccia(P - np.array([0, .7, -.7]) * .0012 * (1 - e), 1, np.array([0, .7, -.7]) * e, (0, 0, 1, .32)), ['bacino'] + [f'coda{i}' for i in range(4)], 7)
    b = np.array(CODA[4]); S_ = [b + [0, -.024 + .024 * np.cos(x) * (1 - x / 22), -.024 * np.sin(x) * (1 - x / 22)] for x in np.linspace(0, 11, 24)]; P = np.array([[q + [e * .040, 0, 0] for e in (-1, 0, 1)] for q in S_])
    for e in (1, -1): N_ = np.array(P); k = faccia(N_, 1, np.array([0, 1., 0]) * e, (0, 0, 1, .32)); c.metti(k, 'coda3')
    return c


def quadri():
    c, n = macchie((150, 146, 140), 4201, .09, .05); c = mescola(c, (96, 86, 82), np.clip(n[0] * .8 + n[1] * .5 - .05, 0, 1) * .75); p = scritte(c, 4211, 21, (40, 32, 32), .62, (2, 3))
    k, m = macchie((168, 163, 154), 4221, .08, .05); k = mescola(k, (112, 100, 92), np.clip(m[0] * .8 + m[1] * .4 - .1, 0, 1) * .55); k = scritte(k, 4231, 18, (40, 32, 32), .6, (2, 3))
    e = np.zeros((512, 512, 3), 'f4') + (14, 12, 14); r, _ = macchie((66, 36, 36), 4241, .12, .06); e[:256, 256:] = r[:256, 256:]; return [p, k, osso(4251, (138, 124, 96)), e]


if __name__ == '__main__': corpo().scrivi('veth', quadri(), 1.5)
