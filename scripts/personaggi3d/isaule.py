"""Isaule, «Rintocco»: uccello scheletrico trampoliere, alto e sottile, con campanelle d'oro ossidato cresciute tra le costole. python3 isaule.py"""
import cv2
import numpy as np
from creatura import *

COLLO = [(0, .085, .105), (0, .150, .175), (0, .235, .165), (0, .325, .110), (0, .400, .125)]
CAMP = [(-.062, .020, .085), (.062, .020, .085), (-.086, .012, .010), (.086, .012, .010), (0, .005, .110), (-.066, .010, -.060), (.066, .010, -.060)]
O = np.array([0, -.015, -.02])


def busto(P): # il busto e' disegnato piccolo e poi ingrandito; il collo si sposta con lui
    return O + (np.array(P, float) - O) * [1.42, 1.38, 1.30]


def corpo():
    ossa = {'bacino': (None, (0, .015, -.04)), 'petto': ('bacino', (0, .045, .01)), 'coda': ('bacino', (0, .02, -.13))}
    for i, p in enumerate(COLLO[:4]): ossa[f'collo{i}'] = (f'collo{i - 1}' if i else 'petto', p)
    ossa.update({'testa': ('collo3', COLLO[4]), 'becco': ('testa', (0, .392, .155))})
    for i, p in enumerate(CAMP): ossa[f'camp{i}'] = ('petto', p)
    for l, s in (('D', -1), ('S', 1)): ossa.update({'ala' + l: ('petto', (s * .055, .100, .045)), 'ulna' + l: ('ala' + l, (s * .105, .060, -.105)), 'mano' + l: ('ulna' + l, (s * .110, .095, .040)), 'anca' + l: ('bacino', (s * .050, -.015, -.02)), 'garretto' + l: ('anca' + l, (s * .070, -.215, -.085)), 'piede' + l: ('garretto' + l, (s * .075, -.470, .0))})
    su = busto(COLLO[0]) - COLLO[0]; alto = lambda P: np.array(P, float) + su; dove = lambda n: busto if n[:3] in ('bac', 'pet', 'cod', 'cam', 'ala', 'uln', 'man') else (lambda P: np.array(P, float) if n[:3] in ('gar', 'pie') else busto(P)) if n[:3] in ('gar', 'pie', 'anc') else alto
    P0 = dict(ossa); ossa = {k: (p, tuple(dove(k)(v))) for k, (p, v) in ossa.items()}
    c = Creatura(ossa, dict(testa=(0, .39, .19), becco=(0, .33, .37), coda=(0, -.04, -.27), manoD=(-.09, .0, -.20), manoS=(.09, .0, -.20), piedeD=(-.08, -.48, .06), piedeS=(.08, -.48, .06), **{f'camp{i}': tuple(np.array(p) - [0, .06, 0]) for i, p in enumerate(CAMP)})); g = np.random.default_rng(181)
    c.fine = {k: dove(k)(v) for k, v in c.fine.items()}; lega = c.metti
    def metti(p, o, netto=5.): n = o if isinstance(o, str) else ('petto' if 'petto' in o and 'collo0' not in o or o[0] == 'bacino' and o[1][:4] != 'anca' else 'collo' if o[0] in ('petto', 'collo0') else o[1]); lega(((np.array(p[0]) if n[:3] in ('anc', 'gar', 'pie') else dove(n)(p[0])),) + tuple(p[1:]), o, netto)
    c.metti = metti; ossa_ = ossa; ossa = {k: (p, tuple(v) if k[:3] not in ('anc',) else ossa_[k][1]) for k, (p, v) in P0.items()} # da qui in poi i pezzi si disegnano sulle misure piccole, tranne le gambe
    nodi = lambda n, k: lambda P, S, A, C: C + (P - C) * (1 + k * np.cos(S * n * G))[..., None]
    # spina, sterno a carena, costole: gabbia aperta, le campanelle si vedono
    c.metti(tubo([(0, .02, -.16), (0, .055, -.10), (0, .085, -.02), (0, .095, .06), (0, .085, .105)], [.010, .020, .019, .018, .016], n=8, passi=54, q=2, forma=nodi(9, .28)), ['bacino', 'petto', 'coda'], 6)
    K = [(0, .055, .145), (0, -.020, .135), (0, -.075, .075), (0, -.090, .0), (0, -.070, -.06)]; c.metti(tubo(K, [.012, .010, .010, .008, .002], [.020, .032, .034, .022, .002], n=8, passi=24, q=2, dorso=(0, -1, .3)), 'petto')
    for i in range(6):
        z = .095 - .034 * i; top = .092 - .004 * i; k = np.array(K[min(3, 1 + i // 2)]) * .5 + np.array(K[min(4, 2 + i // 2)]) * .5; c.due(lambda s: tubo([(s * .010, top, z), (s * (.066 + .006 * min(i, 3)), top - .012, z - .012), (s * (.092 + .008 * min(i, 3) - .006 * max(0, i - 3)), top - .070, z - .004), (s * .056, top - .135 + .006 * i, z + .008), (s * .006, k[1], k[2])], [.0068, .0075, .0072, .0066, .0050], n=6, passi=18, q=2, dorso=(0, 1, 0)), 'petto')
    c.metti(tubo([(0, .045, -.03), (0, .015, -.06), (0, -.01, -.10), (0, .01, -.145)], [.035, .066, .050, .010], [.014, .034, .030, .010], n=12, passi=14, q=0), 'bacino') # bacino con pelle secca
    # campanelle, con l'attacco e il battaglio
    for i, p in enumerate(CAMP):
        p = np.array(p); h = [.084, .084, .076, .076, .096, .066, .066][i]; r = h * .50; c.metti(tubo([p + [0, .014, 0], p, p - [0, h * .12, 0], p - [0, h * .55, 0], p - [0, h * .86, 0], p - [0, h, 0]], [.004, r * .30, r * .58, r * .74, r * .95, r * 1.12], n=14, passi=16, q=1, dorso=(0, 0, 1)), f'camp{i}'); P_, u, F = tubo([p - [0, h * .25, 0], p - [0, h * .6, 0], p - [0, h, 0]], [r * .3, r * .66, r * 1.06], n=14, passi=5, q=3, dorso=(0, 0, 1), dentro=(0, 0, .45, 1)); c.metti((P_, u, [f[::-1] for f in F]), f'camp{i}'); c.metti(tubo([p - [0, h * .2, 0], p - [0, h * .85, 0], p - [0, h * 1.05, 0], p - [0, h * 1.18, 0]], [.0025, .003, r * .30, .002], n=6, passi=9, q=1, dorso=(0, 0, 1)), f'camp{i}')
        a = np.array([0, .080, p[2]]); c.metti(tubo([p + [0, .008, 0], (p + a) / 2 + [p[0] * .3, 0, 0], a], [.005, .0045, .006], n=5, passi=7, q=0), f'camp{i}' if p[1] > .06 else 'petto')
    # collo lungo di vertebre con brandelli di pelle, cranio e becco
    cl = [f'collo{i}' for i in range(4)]; c.metti(tubo([(0, .075, .075)] + COLLO, [.019, .0165, .0155, .0145, .0135, .014], n=8, passi=92, q=2, dorso=(0, 1, 1), forma=nodi(17, .26)), ['petto'] + cl, 6); c.metti(tubo([(0, .080, .100), (0, .130, .172), (0, .190, .188)], [.019, .017, .004], n=8, passi=12, q=0), cl[:2], 6)
    c.metti(tubo([(0, .392, .092), (0, .408, .105), (0, .415, .135), (0, .403, .168), (0, .386, .205), (0, .364, .275), (0, .330, .345), (0, .300, .378)], [.010, .030, .036, .029, .018, .0125, .0085, .001], [.010, .026, .032, .025, .015, .0105, .0075, .001], n=14, passi=34, q=2, dorso=(0, 1, .3)), 'testa'); c.metti(tubo([(0, .388, .140), (0, .376, .180), (0, .350, .260), (0, .318, .330), (0, .300, .355)], [.018, .015, .0095, .0065, .001], [.008, .008, .007, .005, .001], n=9, passi=20, q=2, dorso=(0, 1, .3)), 'becco')
    c.due(lambda s: palla((s * .029, .414, .146), (.0085, .0125, .0125), q=3, n=9, dentro=(.55, 0, 1, 1)), 'testa')
    for k in range(6): c.metti(spina([(.010 * g.normal(), .430 - .004 * k, .125 - .010 * k), (.016 * g.normal(), .470 - .012 * k, .085 - .018 * k), (.03 * g.normal(), .490 - .020 * k, .030 - .020 * k)], [.0045, .0038, .0005], q=0, n=5, passi=6), 'testa')
    # ali: ossa piegate e poche penne marce
    def penna(b, v, n, L, w, os_):
        v = uno(v); f = uno(np.cross(v, n)); Q = np.array([[b + v * L * t + f * e * w * np.sin(np.pi * min(1, t * .85 + .12)) * (1 - .35 * (np.sin(t * 19 + L * 90) > .55) * (e > 0)) - np.array([0, .10 * L * t * t, 0]) for e in (-1, 0, 1)] for t in np.linspace(0, 1, 9)]); Q[:, 1] += uno(n) * w * .25; c.metti(foglio(Q, 0, (.5, 0, 1, 1)), os_); c.metti(foglio(Q - uno(n) * .0015, 0, (.5, 0, 1, 1), True), os_)
    for l, s in (('D', -1), ('S', 1)):
        A, E, M, F = np.array(ossa['ala' + l][1]), np.array(ossa['ulna' + l][1]), np.array(ossa['mano' + l][1]), np.array([s * .090, .0, -.20]); n = np.array([s * 1., .25, 0])
        c.metti(tubo([A, A * .5 + E * .5, E], [.014, .0085, .013], n=8, passi=10, q=2), 'ala' + l); c.metti(tubo([E, E * .5 + M * .5 + [s * .006, 0, 0], M], [.012, .0072, .011], n=8, passi=10, q=2), 'ulna' + l); c.metti(tubo([M, M * .55 + F * .45 + [0, .03, 0], F], [.011, .0072, .001], n=8, passi=12, q=2), 'mano' + l)
        for i in range(7): t = (i + .5) / 7; penna(E * (1 - t) + M * t, [s * .05, -.50 + .12 * t, -1.], n, .165 + .05 * t, .021, 'ulna' + l)
        for i in range(8): t = i / 8; penna(M * (1 - t) + F * t + [0, .03 * np.sin(np.pi * t), 0], [s * .03, -.42 + .1 * t, -1.], n, .27 - .07 * t, .021, 'mano' + l)
        for i in range(3): t = (i + .6) / 3.4; penna(A * (1 - t) + E * t, [s * .05, -.9, -.6], n, .085, .015, 'ala' + l)
        # gambe da trampoliere
        H, K_, P_ = (np.array(ossa[q + l][1]) for q in ('anca', 'garretto', 'piede')); c.metti(tubo([H + [0, .015, 0], H, H * .65 + K_ * .35, H * .1 + K_ * .9, K_], [.018, .024, .0135, .0105, .0165], n=9, passi=18, q=2, dorso=(0, 0, 1)), ['bacino', 'anca' + l], 7); c.metti(tubo([K_ + [0, .006, 0], K_ * .92 + P_ * .08, K_ * .5 + P_ * .5, K_ * .1 + P_ * .9, P_], [.010, .0165, .0090, .0092, .013], n=9, passi=18, q=2, dorso=(0, 0, 1)), 'garretto' + l); c.metti(tubo([H, H * .75 + K_ * .25, H * .5 + K_ * .5], [.028, .030, .012], n=9, passi=8, q=0, dorso=(0, 0, 1)), 'anca' + l)
        for a, L in ((-.55, .115), (.0, .135), (.55, .115), (np.pi, .075)): d = np.array([np.sin(a + s * .12), 0, np.cos(a + s * .12)]); c.metti(tubo([P_, P_ + d * L * .35 + [0, .006, 0], P_ + d * L * .72 + [0, -.010, 0], P_ + d * L + [0, -.018, 0]], [.0105, .0085, .0080, .0008], n=6, passi=12, q=2), 'piede' + l)
    for k in range(7): a = (k - 3) * .16; penna(np.array([.006 * (k - 3), .015, -.145]), [np.sin(a), -.35, -np.cos(a)], np.array([0, 1, -.3]), .17 - .012 * abs(k - 3), .015, 'coda')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((84, 72, 66), 1801, .16, .04); c = mescola(c, (48, 40, 40), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .8); p = np.zeros((L, L, 3), 'f4') + (54, 56, 58); p *= (1 + .16 * np.sin((np.abs(y - .5) * 60 + x * 40)) + .15 * n[1])[..., None]; p = mescola(p, (128, 122, 110), np.exp(-((y - .5) / .035) ** 2) * .8); c[:, L // 2:] = p[:, L // 2:]
    b, m = macchie((122, 102, 68), 1811, .09, .04); b = mescola(b, (66, 70, 60), np.clip(m[0] * .9 + m[1] * .4 - .05, 0, 1) * .6); b = mescola(b, (168, 146, 100), np.clip(np.exp(-((x - .93) / .05) ** 2) * .7 - m[1] * .1, 0, 1)); o = osso(1821, (176, 168, 146)); o = mescola(o, (104, 92, 76), np.clip(m[0] * .7 - .05, 0, 1) * .6); e = np.zeros((L, L, 3), 'f4') + (30, 24, 16); e[:, L // 2:] = (14, 12, 12); e += (np.exp(-((y - .30) / .07) ** 2 - ((x - .78) / .06) ** 2)[..., None] * np.array([210, 170, 90])); return [c, b, o, e]


if __name__ == '__main__': corpo().scrivi('isaule', quadri(), 2.1)
