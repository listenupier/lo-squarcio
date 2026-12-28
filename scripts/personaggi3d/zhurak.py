"""Zhurak, «Mazzo di chiavi»: cane scheletrico dal pelo rado, coda di chiavi arrugginite, collare cresciuto nella carne. python3 zhurak.py"""
import numpy as np
from creatura import *

CODA = [(0, .005, -.315), (0, .060, -.410), (0, .125, -.490), (0, .150, -.585), (0, .100, -.670), (0, .010, -.710)]


def chiave(c, p, d, lato, L_, osso_):
    d = uno(d); lato = np.array(lato, float); lato = uno(lato - d * (lato @ d)); r = L_ * .052; b = np.array(p, float) + d * L_ * .15
    c.metti(maglia(b, d, lato, L_ * .34, L_ * .36, r, 1, 13, 5), osso_); f = b + d * L_ * .85; c.metti(tubo([b + d * L_ * .15, b + d * L_ * .19, b + d * L_ * .22, b + d * L_ * .26, f], [r * 1.0, r * 1.7, r * 1.7, r * 1.05, r * 1.05], n=6, passi=9, q=1), osso_)
    for t, w in ((.62, .15), (.72, .10), (.81, .17)): q = b + d * L_ * t; c.metti(tubo([q, q + lato * L_ * w], [L_ * .033, L_ * .030], [r * .7, r * .6], n=4, passi=3, q=1, dorso=np.cross(d, lato), squadro=4), osso_)


def corpo():
    ossa = {'bacino': (None, (0, -.010, -.200)), 'petto': ('bacino', (0, .000, .030)), 'collo': ('petto', (0, .040, .215)), 'testa': ('collo', (0, .195, .350)), 'mandibola': ('testa', (0, .165, .395))}
    p = 'bacino'
    for i in range(5): ossa[f'coda{i}'] = (p, CODA[i]); p = f'coda{i}'
    for i, x in enumerate((-.018, .018, 0)): ossa[f'mazzo{i}'] = ('coda4', (x, .010, -.710))
    for l, s in (('D', -1), ('S', 1)): ossa.update({'orecchio' + l: ('testa', (s * .045, .245, .365)), 'spalla' + l: ('petto', (s * .080, -.020, .115)), 'gomito' + l: ('spalla' + l, (s * .105, -.205, .050)), 'mano' + l: ('gomito' + l, (s * .092, -.440, .090)), 'anca' + l: ('bacino', (s * .062, .000, -.235)), 'ginocchio' + l: ('anca' + l, (s * .100, -.185, -.150)), 'piede' + l: ('ginocchio' + l, (s * .090, -.310, -.310))})
    f = dict(testa=(0, .165, .60), mandibola=(0, .110, .57), coda4=CODA[5], mazzo0=(-.03, -.13, -.73), mazzo1=(.03, -.13, -.73), mazzo2=(0, -.14, -.76))
    for l, s in (('D', -1), ('S', 1)): f.update({'orecchio' + l: (s * .08, .31, .33), 'mano' + l: (s * .09, -.48, .15), 'piede' + l: (s * .09, -.48, -.25)})
    c = Creatura(ossa, f); g = np.random.default_rng(381); gu = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(3 * A + 9 * S) + .025 * np.sin(7 * A - 15 * S))[..., None]
    Z = [-.330, -.270, -.170, -.070, .050, .160, .240]; Y = [-.015, .000, .012, .000, -.030, -.005, .050]; RX = [.02, .072, .044, .066, .096, .084, .056]; RY = [.02, .075, .050, .092, .142, .120, .070]
    c.metti(tubo(list(zip([0] * 7, Y, Z)), RX, RY, n=26, passi=44, q=0, forma=gu), ['bacino', 'petto', 'collo'], 5); f_ = lambda z, q: float(np.interp(z, Z, q))
    # costole a fior di pelle, alcune bucano fuori; spina dorsale; creste del bacino
    for i in range(8):
        z = -.095 + .034 * i
        for s in (-1, 1):
            nuda = (i * 2 + (s > 0)) % 5 == 0; P = [np.array([np.sin(a) * f_(z - .030 * k, RX) * 1.0, f_(z - .030 * k, Y) + np.cos(a) * f_(z - .030 * k, RY) * 1.0, z - .030 * k]) * [s, 1, 1] for a, k in ((.28, 0), (.8, .3), (1.4, .8), (2.0, 1), (2.55, .7))]; c.metti(tubo(P, [.006, .0105, .0115, .010, .004], n=6, passi=15, q=2 if nuda else 0), ['petto', 'bacino'], 5)
    for k in range(17): z = -.300 + .0335 * k; c.metti(palla((0, f_(z, Y) + f_(z, RY) + .002, z), (.0125, .018, .0125), 2 if k % 4 == 1 else 0, 7), ['bacino', 'petto', 'collo'], 6)
    for s in (-1, 1): c.metti(tubo([(s * .030, .070, -.180), (s * .058, .078, -.225), (s * .056, .040, -.285), (s * .030, .010, -.320)], [.010, .020, .018, .008], n=7, passi=12, q=0), 'bacino'); c.metti(tubo([(s * .040, .110, .130), (s * .082, .050, .150), (s * .092, -.030, .130)], [.008, .020, .012], n=7, passi=10, q=0), 'petto')
    # collo tirato, collare di ferro sprofondato: la carne gonfia lo ha quasi ricoperto
    c.metti(tubo([(0, .010, .160), (0, .050, .225), (0, .115, .290), (0, .175, .340), (0, .215, .375)], [.070, .062, .050, .046, .04], [.095, .078, .058, .052, .045], n=20, passi=24, q=0, dorso=(0, 1, -.6), forma=lambda P, S, A, C: C + (P - C) * (1 + .09 * np.abs(np.sin(3.5 * A)))[..., None]), ['petto', 'collo', 'testa'], 5)
    K = np.array([0, .100, .277]); d = uno([0, .72, .69]); c.metti(tubo([K - d * .031, K - d * .030, K + d * .030, K + d * .031], [.055, .080, .078, .052], [.060, .086, .084, .056], n=22, passi=9, q=1, dorso=(0, 1, -.6)), 'collo')
    for e, r in ((-.036, .150), (.036, .140)): c.metti(maglia(K + d * e, (1, 0, 0), np.cross(d, [1, 0, 0]), r, r, .0165, 0, 26, 8), 'collo', 5)
    for k in range(7): a = G * (k + .3) / 7; n_ = np.array([np.sin(a), 0, 0]) + np.cos(a) * uno(np.cross(d, [1, 0, 0])); c.metti(spina([K + n_ * .070, K + n_ * .132 + d * .012], [.0125, .001], q=1, n=6, passi=5), 'collo'); c.metti(palla(K + n_ * .080 + d * .024 * (-1) ** k, (.024, .020, .024), 0, 8), 'collo')
    for p, t in catena([K - [0, .076, .030], K - [0, .130, .010], K - [0, .205, .020]], .056, .034, .0068): c.metti(p, 'collo')
    # muso scarnito, denti scoperti fino alla guancia
    c.metti(tubo([(0, .190, .335), (0, .215, .375), (0, .220, .425), (0, .196, .480), (0, .180, .545), (0, .172, .590), (0, .168, .602)], [.034, .058, .060, .036, .029, .023, .006], [.036, .052, .046, .030, .023, .019, .005], n=22, passi=32, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 - .22 * np.exp(-((np.abs(A) - 1.15) / .32) ** 2) * np.exp(-((S - .42) / .10) ** 2) + .05 * np.sin(6 * A + 20 * S))[..., None]), ['collo', 'testa'], 7); c.metti(palla((0, .179, .597), (.016, .012, .011), 3, 9, (0, 0, .4, .4)), 'testa')
    c.metti(tubo([(0, .155, .375), (0, .140, .430), (0, .125, .500), (0, .115, .560), (0, .118, .578)], [.044, .037, .025, .018, .005], [.018, .017, .013, .011, .004], n=14, passi=18, q=0), 'mandibola'); c.metti(tubo([(0, .163, .40), (0, .148, .49), (0, .143, .575), (0, .118, .612)], [.026, .021, .016, .006], [.007, .006, .006, .003], n=8, passi=12, q=3, dentro=(0, .55, .4, 1)), 'mandibola')
    for s in (-1, 1):
        for k in range(8): z = .425 + .021 * k; x = float(np.interp(z, [.42, .48, .545, .59], [.043, .031, .025, .018])); L_ = .044 if k == 6 else .020 + .006 * (k % 2); y = float(np.interp(z, [.42, .48, .59], [.186, .172, .158])); c.metti(spina([(s * x, y + .006, z), (s * x * 1.05, y - L_, z + .004)], [.0068, .0008], q=2, n=5, passi=4), 'testa'); x *= .82; y = float(np.interp(z, [.42, .50, .57], [.146, .132, .122])); c.metti(spina([(s * x, y, z - .008), (s * x * 1.1, y + (.040 if k == 6 else .020), z - .006)], [.006, .0008], q=2, n=5, passi=4), 'mandibola')
        c.metti(palla((s * .044, .226, .444), (.0145, .0095, .016), 3, 10, (0, 0, .4, .4)), 'testa'); c.metti(palla((s * .0525, .226, .451), (.0062, .0062, .0070), 3, 9, (.55, .55, .95, .95)), 'testa'); c.metti(tubo([(s * .030, .252, .465), (s * .052, .248, .442), (s * .060, .226, .415), (s * .050, .200, .425)], [.006, .011, .012, .008], n=6, passi=10, q=0), 'testa')
        B = np.array([s * .040, .245, .365]); P = np.array([[B + [s * (.004 + .040 * u) + s * .024 * (v - .5) * (1 - u), .080 * u * (1 - .35 * (v > .6)) - .030 * u * u, -.045 * u - .030 * (v - .5) * (1 - .7 * u)] for v in np.linspace(0, 1, 5)] for u in np.linspace(0, 1, 5)]); c.metti(faccia(P, 0, np.array([s * 1., .2, .8])), 'orecchio' + 'DS'[s > 0]); c.metti(faccia(P - [s * .003, 0, .003], 0, np.array([-s * 1., -.2, -.8])), 'orecchio' + 'DS'[s > 0])
    # zampe: ossa e tendini
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A + [-s * .020, .060, .020], A, A * .45 + E * .55, E * .96 + A * .04, E * .8 + W * .2, E * .4 + W * .6, W * .95 + E * .05, W], [.028, .046, .036, .029, .026, .0165, .021, .019], [.040, .062, .044, .034, .027, .0165, .021, .019], n=13, passi=36, q=0, dorso=(0, 0, 1), forma=gu), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6); c.metti(palla(E + [0, .012, -.022], (.013, .018, .016), 2, 8), 'gomito' + l)
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); T = np.array([s * .090, -.465, -.285]); c.metti(tubo([A + [-s * .020, .020, 0], A, A * .5 + E * .5, E, E * .6 + W * .4, W * .92 + E * .08, W, W * .5 + T * .5, T], [.036, .052, .044, .030, .022, .015, .018, .0135, .016], [.050, .074, .058, .034, .026, .016, .020, .0135, .016], n=13, passi=44, q=0, dorso=(0, 0, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 6)
        for W, o in ((W * 0 + ossa['mano' + l][1], 'mano' + l), (T, 'piede' + l)):
            for x in (-.42, -.12, .16, .46): d = np.array([s * np.sin(x), 0, np.cos(x)]); b = np.array([W[0], -.458, W[2]]) + d * .010; c.metti(tubo([b, b + d * .028 + [0, .006, 0], b + d * .056 - [0, .016, 0]], [.015, .013, .010], n=7, passi=8, q=0), o); c.metti(spina([b + d * .050 - [0, .010, 0], b + d * .078 - [0, .012, 0], b + d * .096 - [0, .032, 0]], [.0072, .0052, .0007], q=2, n=5, passi=6), o)
    # pelo rado a ciuffi lungo la schiena e il collo
    pu, ve = [], []
    for k in range(120): z = g.uniform(-.30, .22); a = g.normal(0, .55); pu.append([np.sin(a) * f_(z, RX), f_(z, Y) + np.cos(a) * f_(z, RY), z]); ve.append([np.sin(a) * .5, .55, -.8])
    ciuffi(c, np.array(pu), np.array(ve), .058, .008, ['bacino', 'petto', 'collo'], g, q=3, dentro=(.55, 0, .95, .45))
    # coda: vertebre, un filo di ferro, chiavi appese; in fondo l'anello col mazzo
    O = [f'coda{i}' for i in range(5)]; c.metti(tubo([(0, .0, -.28)] + CODA, [.030, .021, .013, .0095, .008, .007, .006], n=9, passi=40, q=0), ['bacino'] + O, 6); Q = Pc(np.linspace(0, 1, 6), np.array(CODA))
    for t in np.linspace(.04, .95, 16): c.metti(palla(Q(t) + [0, .006, 0], (.0135 - .004 * t, .0155 - .004 * t, .010), 2, 6), O, 6)
    for k, t in enumerate((.24, .36, .48, .60, .72, .84)): c.metti(maglia(Q(t) - [0, .010, 0], (0, 1, 0), (1, 0, 0), .044, .044, .0042, 1, 11, 5), O[min(4, int(t * 5))]); s = (-1) ** k; chiave(c, Q(t) - [0, .024, 0], (s * .42, -1, -.18 * (k % 3)), (.3, .2 * s, 1), .105 + .020 * (k % 3), O[min(4, int(t * 5))])
    M_ = np.array(CODA[5]); c.metti(maglia(M_ - [0, .030, 0], (0, 1, 0), (1, 0, .3), .092, .092, .0075, 1, 18, 6), 'coda4')
    for k in range(8): a = -1.0 + 2.0 * k / 7; chiave(c, M_ + [np.sin(a) * .036, -.030 - np.cos(a) * .036, .006 * (-1) ** k], (np.sin(a) * .75, -1, .22 * (-1) ** k), (np.cos(k * 1.3), 0, np.sin(k * 1.3)), .125 + .030 * (k % 3), f'mazzo{0 if k < 3 else 1 if k > 5 else 2}')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((128, 124, 122), 3801, .12, .05); c = mescola(c, (82, 78, 80), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .6); c = mescola(c, (132, 98, 90), np.clip(-n[0] * .7 + n[1] * .4 - .35, 0, 1) * .5)
    e = np.zeros((L, L, 3), 'f4') + (17, 13, 13); e[:L // 2, L // 2:] = (150, 136, 92); e[L // 2:, L // 2:] = (np.array([48, 42, 40]) * (1 + .3 * n[2])[..., None])[L // 2:, L // 2:]; e[:L // 2, :L // 2] = (66, 42, 44); return [c, ferro(3811), osso(3821, (142, 130, 106)), e]


if __name__ == '__main__': corpo().scrivi('zhurak', quadri(), 1.4)
