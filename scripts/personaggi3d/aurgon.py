"""Aurgon, «Piccone del turno»: talpa gigantesca corazzata di cristallo, artigli lunghi come picconi, occhi ambra ciechi. python3 aurgon.py"""
import cv2
import numpy as np
from creatura import *

DORSO = [(0, -.13, -.44), (0, -.09, -.38), (0, -.03, -.24), (0, .02, -.08), (0, .04, .08), (0, .01, .22), (0, -.04, .32)]
RX, RY = [.02, .16, .245, .275, .280, .225, .10], [.02, .14, .220, .250, .250, .200, .10]


def corpo():
    ossa = {'bacino': (None, (0, -.08, -.22)), 'petto': ('bacino', (0, .0, .02)), 'testa': ('petto', (0, -.04, .27)), 'muso': ('testa', (0, -.095, .455)), 'mandibola': ('testa', (0, -.115, .345)), 'coda': ('bacino', (0, -.14, -.42))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .200, -.040, .160)), 'gomito' + l: ('spalla' + l, (s * .365, -.170, .100)), 'mano' + l: ('gomito' + l, (s * .345, -.385, .215)), 'anca' + l: ('bacino', (s * .165, -.160, -.260)), 'ginocchio' + l: ('anca' + l, (s * .240, -.300, -.180)), 'piede' + l: ('ginocchio' + l, (s * .215, -.455, -.260))})
    c = Creatura(ossa, dict(testa=(0, -.10, .45), muso=(0, -.105, .52), mandibola=(0, -.15, .44), coda=(0, -.22, -.60), manoD=(-.34, -.44, .36), manoS=(.34, -.44, .36))); g = np.random.default_rng(231)
    gu = lambda P, S, A, C: C + (P - C) * (1 + .03 * np.sin(4 * A + 8 * S) + .025 * np.sin(9 * A - 13 * S))[..., None]
    c.metti(tubo(DORSO, RX, RY, n=30, passi=44, q=0, forma=gu), ['bacino', 'petto'], 5)
    def corpo_a(s, a, k=1.): t = np.linspace(0, 1, 7); p = np.array([float(linea(t, [q[j] for q in DORSO])(s)) for j in range(3)]); return p + np.array([np.sin(a) * float(linea(t, RX)(s)), np.cos(a) * float(linea(t, RY)(s)), 0]) * k
    # muso: cuneo pieghettato, narici con la stella di carne, denti storti
    c.metti(tubo([(0, -.02, .19), (0, -.045, .27), (0, -.075, .36), (0, -.095, .43), (0, -.103, .480), (0, -.105, .492)], [.15, .165, .115, .066, .046, .01], [.14, .140, .085, .050, .036, .01], n=22, passi=34, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 - .05 * np.abs(np.sin(S * 11 * np.pi)) ** 5 * (S > .45) + .03 * np.sin(5 * A + 9 * S))[..., None]), ['petto', 'testa', 'muso'], 6)
    for k in range(18): a = G * (k + .5) / 18; L_ = .060 + .030 * (k % 2); d = np.array([np.sin(a), np.cos(a), 0]); b = np.array([0, -.104, .482]) + d * .030; c.metti(tubo([b - d * .008, b + d * .020 + [0, 0, .014], b + d * L_ * .8 + [0, 0, .030], b + d * L_ + [0, 0, .052]], [.012, .0105, .0085, .003], n=6, passi=9, q=2, dentro=(0, 0, .45, 1)), 'muso')
    c.due(lambda s: palla((s * .016, -.100, .490), (.012, .014, .008), q=3, n=8, dentro=(0, 0, .2, .2)), 'muso')
    c.metti(tubo([(0, -.125, .30), (0, -.150, .36), (0, -.158, .42), (0, -.155, .450)], [.085, .064, .036, .006], [.035, .028, .018, .006], n=14, passi=14, q=0), 'mandibola')
    for k in range(8): z = .335 + .015 * k; w = .070 - .0055 * k; c.due(lambda s: spina([(s * w, -.108, z), (s * w * 1.05, -.140 - .012 * (k % 3), z + .008)], [.0085, .001], q=2, n=5, passi=4, dentro=(.5, 0, 1, 1)), 'testa'); c.due(lambda s: spina([(s * w * .85, -.150, z + .006), (s * w * .95, -.118, z + .014)], [.007, .001], q=2, n=5, passi=4, dentro=(.5, 0, 1, 1)), 'mandibola')
    c.due(lambda s: palla((s * .108, -.026, .340), (.022, .025, .026), q=3, n=10, dentro=(.25, 0, .48, .4)), 'testa'); c.due(lambda s: tubo([(s * (.114 - .006 * np.cos(a)), -.026 + .028 * np.sin(a), .340 + .029 * np.cos(a)) for a in np.linspace(-np.pi, np.pi, 11)], .008, n=6, passi=16, q=0), 'testa')
    # corazza: cristalli fitti che nascono dalla schiena e pendono all'indietro; i piu' alti in cresta
    for i in range(9):
        s = .13 + .68 * i / 8
        for j in range(7):
            a = -1.30 + 2.6 * j / 6 + .14 * g.normal() + (.2 if i % 2 else -.2); alto = np.exp(-(a / .55) ** 2); p = corpo_a(s + .025 * g.normal(), a, .86); L_ = (.115 + .235 * alto * (.45 + .85 * g.random()) + .05 * g.random()) * (1 if .1 < s < .75 else .7); r = .032 + .026 * alto * g.random() + .010 * g.random()
            for h in range(1 + (alto > .5)): c.metti(cristallo(p + h * np.array([.035, .0, .03]) * g.normal(size=3), [np.sin(a) * .95 + (.15 + .25 * h) * g.normal(), np.cos(a) * .95, -.65 + (.3 + .2 * h) * g.normal()], L_ * (1 - .45 * h), r * (1 - .4 * h), q=3, dentro=(.52, 0, 1, 1), storto=g.random()), ['bacino', 'petto'], 5)
    for j in range(7): a = -.95 + 1.9 * j / 6; c.metti(cristallo((np.sin(a) * .115, -.045 + np.cos(a) * .115, .285), [np.sin(a), np.cos(a), -.35], .075 + .05 * np.cos(a), .020, q=3, dentro=(.52, 0, 1, 1), storto=g.random()), 'testa')
    # ventre e fianchi di pelo corto e sporco
    p, v = [], []
    for k in range(230): s, a = g.uniform(.08, .92), g.choice([-1, 1]) * g.uniform(1.15, 2.6); p.append(corpo_a(s, a, .97)); v.append(np.array([np.sin(a) * .5, -.7, -.7]))
    ciuffi(c, np.array(p), v, .085, .014, ['bacino', 'petto'], g, q=0, piega=.2, netto=5)
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A * [.55, 1, 1], A, A * .4 + E * .6, E, E * .5 + W * .5, W, W + [0, -.02, .05]], [.120, .130, .115, .095, .092, .098, .06], [.120, .130, .115, .095, .085, .070, .03], n=16, passi=34, q=0, dorso=(0, .3, 1), forma=gu), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6)
        for k in range(5):
            x = (k - 2) * .043; b = W + [x, -.005, .055 - abs(k - 2) * .010]; L_ = (.215, .275, .300, .275, .200)[k]; c.metti(tubo([b - [0, 0, .035], b, b + [x * .25, .030, L_ * .30], b + [x * .5, .015, L_ * .68], b + [x * .6, -.062, L_]], [.024, .029, .024, .017, .001], [.022, .031, .028, .021, .001], n=8, passi=18, q=2, dentro=(.5, 0, 1, 1)), 'mano' + l)
        for k in range(4): t = .25 + .5 * k / 3; q = E * (1 - t) + W * t; c.metti(cristallo(q + [s * .055, .03, 0], [s * 1., .7, -.3 + .3 * g.normal()], .080 + .05 * g.random(), .018 + .008 * g.random(), q=3, dentro=(.52, 0, 1, 1), storto=g.random()), 'gomito' + l)
        for k in range(4): d = np.array([s * (.6 + .3 * g.random()), 1, .5 * g.normal()]); c.metti(cristallo(A + [s * .03, .085, .03 * g.normal()], d, .11 + .06 * g.random(), .026, q=3, dentro=(.52, 0, 1, 1), storto=g.random()), 'spalla' + l)
        q = A[None] * (1 - np.linspace(0, 1, 34))[:, None] + E[None] * np.linspace(0, 1, 34)[:, None] + g.normal(size=(34, 3)) * .05 + [0, -.05, 0]; ciuffi(c, q, [np.array([s * .3, -1, -.2])] * 34, .075, .013, ['spalla' + l, 'gomito' + l], g, q=0, piega=.2)
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); c.metti(tubo([A * [.6, 1, 1], A, E, E * .4 + W * .6, W, W + [0, -.015, .06]], [.110, .125, .085, .055, .058, .035], [.110, .125, .085, .055, .045, .020], n=14, passi=26, q=0, dorso=(0, .3, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 5)
        for x in (-.036, -.012, .012, .036): b = W + [x, -.012, .045]; c.metti(tubo([b, b + [x * .4, .010, .045], b + [x * .6, -.022, .095]], [.015, .013, .001], n=6, passi=8, q=2, dentro=(.5, 0, 1, 1)), 'piede' + l)
    c.metti(tubo([(0, -.12, -.40), (0, -.16, -.47), (0, -.20, -.54), (0, -.22, -.61)], [.035, .026, .017, .003], n=9, passi=30, q=2, dentro=(0, 0, .45, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .10 * np.cos(S * 14 * G))[..., None]), 'coda'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((72, 64, 62), 2301, .13, .05); c = mescola(c, (46, 40, 42), np.clip(n[0] * .8 + n[1] * .3, 0, 1) * .5)
    o = osso(2321, (128, 116, 98)); k, m = macchie((104, 72, 68), 2331, .12, .04); h = L // 2; o[:, :h] = k[:, :h]; e = np.zeros((L, L, 3), 'f4') + (16, 13, 14); j = int(L * .5); i = int(L * .24); e[:, i:j] = np.array([206, 146, 62]) * (1 + .15 * n[1][:, i:j])[..., None]
    q = facce(np.clip((x - .52) / .48, 0, 1), 1 - y, (44, 38, 42), (190, 130, 66), (74, 58, 40), n[0]); e[:, j:] = q[:, j:]; return [c, c, o, e]


if __name__ == '__main__': corpo().scrivi('aurgon', quadri(), 2.4)
