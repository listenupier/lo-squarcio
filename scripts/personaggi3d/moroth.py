"""Moroth, «Nube di insetti»: un nugolo che si addensa in una testa senza corpo e due artigli; il resto vola attorno. python3 moroth.py
   Ogni insetto e' un guscetto con due ali. La testa e' in quattro spicchi, cosi' puo' disfarsi quando muore."""
import cv2
import numpy as np
from creatura import *

TESTA = np.array([0, .16, 0.])


def insetto(p, n, d, l, ali=True, lucido=0.):
    """p posto, n verso l'alto del dorso, d dove guarda, l lungo"""
    n = uno(n); d = uno(d - n * (d @ n)); f = np.cross(n, d); m = lambda x, y, z: p + (f * x + n * y + d * z) * l; u = lucido; P, UV, F = [], [], []
    P += [m(0, .05, .5), m(.17, .02, .15), m(0, .20, .05), m(-.17, .02, .15), m(.15, .02, -.3), m(0, .16, -.35), m(-.15, .02, -.3), m(0, .03, -.55)]; UV += [(.5, .9), (.9, .6), (.5, .6), (.1, .6), (.9, .3), (.5, .3), (.1, .3), (.5, .05)]; F += [[0, 1, 2], [0, 2, 3], [1, 4, 5, 2], [2, 5, 6, 3], [4, 7, 5], [5, 7, 6]]
    if ali:
        for s in (1, -1): k = len(P); P += [m(s * .06, .16, .1), m(s * .50, .34, -.10), m(s * .42, .26, -.62), m(s * .06, .18, -.25)]; UV += [(.1, .9), (.9, .9), (.9, .1), (.1, .1)]; F += [[k, k + 1, k + 2, k + 3]]; UV[-4:] = [(a, b - 10) for a, b in UV[-4:]]
    UV = np.array(UV, float); a = UV[:, 1] < -5; UV[a, 1] += 10; w = riquadro(UV, 0, (.5 * u, 0, .5 + .5 * u, 1)); w[a] = riquadro(UV[a], 1); return np.array(P), w, [[(i, i) for i in q] for q in F]


def corpo():
    ossa = {'bacino': (None, (0, .10, 0)), 'testa': ('bacino', TESTA + [0, 0, -.02]), 'mandibola': ('testa', TESTA + [0, -.075, -.02])}
    for i in range(4): ossa[f'fetta{i}'] = ('testa', TESTA + np.array([(-.07, .06, .03), (.07, .06, .03), (-.07, .04, -.09), (.07, .04, -.09)][i]))
    for l, s in (('D', -1), ('S', 1)):
        ossa['mano' + l] = ('bacino', (s * .30, -.02, .10))
        for k in range(4): b = np.array([s * .30 + (k - 1.5) * .040, -.03, .165]); ossa[f'dito{k}{l}'] = ('mano' + l, b); ossa[f'unghia{k}{l}'] = (f'dito{k}{l}', b + [(k - 1.5) * .012, -.045, .075])
    for i in range(6): ossa[f'nube{i}'] = ('bacino', (0, .10, 0))
    CODA = [np.array(v) for v in ((0, .150, -.06), (0, .110, -.17), (0, .020, -.29), (0, -.085, -.40), (0, -.150, -.53), (0, -.135, -.66))]; ossa.update(coda0=('bacino', CODA[1]), coda1=('coda0', CODA[2]), coda2=('coda1', CODA[3]))
    c = Creatura(ossa, dict(coda2=CODA[5])); g = np.random.default_rng(83)
    # forma della testa: teschio senza volto preciso, orbite vuote, zigomi, fauci
    def cranio(e, t): # raggio nella direzione (elevazione e, giro t; t = 0 davanti)
        r = .150 * (1 + .10 * np.cos(e) * np.cos(t) ** 2 + .12 * np.sin(e)); r *= 1 - .16 * np.clip(-np.sin(e), 0, 1) ** 1.2; r -= .070 * np.exp(-((e - .10) / .23) ** 4 - ((abs(t) - .50) / .30) ** 4); r += .022 * np.exp(-((e + .20) / .15) ** 2 - ((abs(t) - .75) / .30) ** 2); r -= .040 * np.exp(-((e + .62) / .15) ** 2 - (t / .62) ** 4); r += .024 * np.exp(-((e - .44) / .11) ** 2 - ((abs(t) - .45) / .45) ** 2); r -= .045 * np.exp(-((e + .22) / .13) ** 2 - (t / .15) ** 2); r *= 1 - .20 * np.clip(-np.sin(e) + .1, 0, 1) * (np.sin(t) ** 2); return r
    dire = lambda e, t: np.array([.92 * np.cos(e) * np.sin(t), 1.10 * np.sin(e), 1.05 * np.cos(e) * np.cos(t)]); punto = lambda e, t, k=1.: TESTA + dire(e, t) * cranio(e, t) * k
    def fetta(p): return f"fetta{(0 if p[0] < 0 else 1) + (0 if p[2] > -.02 else 2)}"
    # il buio dentro: la massa che da lontano fa leggere la forma
    E_ = np.linspace(-1.5, 1.5, 15); T_ = np.linspace(-np.pi, np.pi, 25)
    for i, (t0, t1) in enumerate(((-np.pi / 2, 0), (0, np.pi / 2), (-np.pi, -np.pi / 2), (np.pi / 2, np.pi))): c.metti(foglio(np.array([[punto(e, t, .90 + .05 * np.sin(9 * t + 7 * e)) for t in np.linspace(t0, t1, 9)] for e in E_ if e > -.62]), 0, (0, 0, .5, 1)), f'fetta{i}'); c.metti(foglio(np.array([[punto(e, t, .55) for t in np.linspace(t0, t1, 7)] for e in (-.62, .2, 1.4)]), 0, (0, 0, .5, 1), True), f'fetta{i}')
    M = np.array([[TESTA + [np.sin(t) * .098 * h, -.128 + .040 * (1 - h) * -1 - .012 * np.cos(2 * t), .010 + np.cos(t) * .115 * h] for t in np.linspace(-2.0, 2.0, 13)] for h in (1, .9, .55, .05)]); c.metti(foglio(M, 0, (0, 0, .5, 1)), 'mandibola'); c.metti(foglio(M + [0, .012, 0], 0, (0, 0, .5, 1), True), 'mandibola')
    for s in (-1, 1): c.metti(palla(punto(.08, s * .48, .97), (.029, .023, .016), q=2, n=8), f'fetta{0 if s < 0 else 1}')
    for k in range(11): # zanne: mandibole di scarabeo messe in fila
        t = -.75 + 1.5 * k / 10; b = punto(-.52, t, .97); l = .045 + .040 * g.random(); c.metti(spina([b, b + [0, -l * .5, .008], b + [0, -l, 0]], [.0085, .006, .0008], q=3, n=5, passi=4), fetta(b)); b = TESTA + [np.sin(t) * .098, -.124, .010 + np.cos(t) * .115]; c.metti(spina([b, b + [0, l * .4, .006], b + [0, l * .8, 0]], [.0075, .005, .0008], q=3, n=5, passi=4), 'mandibola')
    # insetti a scaglie sopra la testa: seguono la forma, tutti col muso verso il davanti-basso
    N_ = 330
    for i in range(N_): # spirale di Fibonacci: coprono senza buchi e senza file
        y = 1 - 2 * (i + .5) / N_; e = np.arcsin(y); t = (i * 2.399963) % G - np.pi
        if e < -.66 or (abs(e - .10) < .24 and abs(abs(t) - .50) < .32) or (abs(e + .22) < .12 and abs(t) < .13): continue
        p = punto(e, t, .99 + .03 * g.random()); n = uno(np.cross(punto(e, t + .05) - punto(e, t - .05), punto(e + .05, t) - punto(e - .05, t))); n = n if n @ dire(e, t) > 0 else -n; d = np.array([.6 * g.normal(), -.7 + .4 * g.normal(), .8]); c.metti(insetto(p, n + .25 * g.normal(size=3), d, .030 + .022 * g.random(), g.random() < .45, float(g.random() < .22)), fetta(p))
    for i in range(42): t = -1.9 + 3.8 * g.random(); h = .3 + .7 * g.random(); p = TESTA + [np.sin(t) * .100 * h, -.136 - .03 * (1 - h), .010 + np.cos(t) * .117 * h]; c.metti(insetto(p, [np.sin(t) * h, -.8, np.cos(t) * h], g.normal(size=3), .030 + .018 * g.random(), g.random() < .4, float(g.random() < .2)), 'mandibola')
    # artigli: palmo e quattro dita uncinate, coperti anche loro
    for l, s in (('D', -1), ('S', 1)):
        o = np.array([s * .30, -.02, .10]); pal = palla(o, (.085, .038, .078), q=0, n=12, dentro=(0, 0, .5, 1)); c.metti(pal, 'mano' + l)
        for i in range(70): e = np.arcsin(1 - 2 * (i + .5) / 70); t = (i * 2.399963) % G; v = dire(e, t); c.metti(insetto(o + v * [.085, .038, .078], v / [.085, .038, .078], [.3 * g.normal(), .3 * g.normal(), 1], .030 + .018 * g.random(), g.random() < .4, float(g.random() < .22)), 'mano' + l)
        for k in range(4):
            a, b = ossa[f'dito{k}{l}'][1], ossa[f'unghia{k}{l}'][1]; a, b = np.array(a), np.array(b); q = [a + [0, .012, -.03], a + [0, .014, .015], (a + b) / 2 + [0, .022, .006], b]; c.metti(tubo(q, [.018, .020, .017, .014], n=8, passi=8, q=0, dentro=(0, 0, .5, 1)), f'dito{k}{l}'); w = b + [(k - 1.5) * .008, -.075, .030]; c.metti(spina([b + [0, .006, -.008], b + [0, -.030, .030], w], [.015, .011, .0008], q=3, n=6, passi=6), f'unghia{k}{l}')
            for i in range(13): t = i / 12; p = np.array([linea([0, .33, .66, 1], [z[j] for z in q])(t) for j in range(3)]); v = uno([g.normal(), .5 + g.normal() * .8, .3 * g.normal()]); c.metti(insetto(p + v * .017, v, uno(b - a), .028 + .016 * g.random(), g.random() < .4, float(g.random() < .22)), f'dito{k}{l}')
        for i in range(34): t = g.random(); p = np.array([s * (.10 + .17 * t), .06 - .07 * t + .025 * g.normal(), .02 + .06 * t]) + g.normal(size=3) * .020; c.metti(insetto(p, g.normal(size=3) + [0, 1, 0], [s, 0, .3], .026 + .018 * g.random(), True, float(g.random() < .2)), {'bacino': 1 - t, 'mano' + l: t + 1e-6}) # filo d'insetti che lega gli artigli
    # la scia: il nugolo ha un verso, come una cometa. di lato si legge una testa che trascina una spina di insetti, non una nuvola
    lega_ = ['bacino', 'coda0', 'coda1', 'coda2']; RC = [.105, .098, .076, .058, .034, .006]; c.metti(tubo(CODA, RC, n=12, passi=26, q=0, dorso=(0, 1, 0), dentro=(0, 0, .5, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .16 * np.sin(5 * A + 16 * S))[..., None]), lega_, 6); fc = [linea(np.linspace(0, 1, 6), [q[j] for q in CODA]) for j in range(3)]; rc = linea(np.linspace(0, 1, 6), RC); pc = lambda t: np.array([float(f(t)) for f in fc])
    for i in range(290): t = .06 + .92 * g.random(); a = G * g.random(); d = uno(pc(min(1, t + .03)) - pc(t - .03)); e = uno(np.cross(d, [1, 0, 0])); v = np.array([1., 0, 0]) * np.sin(a) + e * np.cos(a); c.metti(insetto(pc(t) + v * float(rc(t)) * 1.03, v + .2 * g.normal(size=3), -d, .032 + .020 * g.random(), g.random() < .4, float(g.random() < .25)), lega_, 6)
    for k in range(9): t = .08 + .10 * k; d = uno(pc(t + .03) - pc(t - .03)); up = uno(np.cross([1, 0, 0], d)); up = up if up[1] > 0 else -up; h = .085 * (1 - .75 * t); b = pc(t) + up * float(rc(t)) * .8; c.metti(spina([b, b + up * h * .6 + d * h * .3, b + up * h + d * h * .9], [.017 * (1 - .5 * t), .011, .001], q=3, n=6, passi=5), lega_, 6) # cresta di mandibole
    for l, s in (('D', -1), ('S', 1)): c.metti(tubo([(s * .07, .10, -.07), (s * .17, .09, -.06), (s * .25, .04, .01), (s * .295, -.005, .07)], [.055, .044, .038, .050], n=10, passi=14, q=0, dentro=(0, 0, .5, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .18 * np.sin(4 * A + 14 * S))[..., None]), ['bacino', 'mano' + l], 3)
    for l, s in (('D', -1), ('S', 1)):
        for i in range(105): t = g.random(); q = [linea([0, .4, .75, 1], z)(t) for z in ((.07, .17, .25, .295), (.10, .09, .04, -.005), (-.07, -.06, .01, .07))]; v = uno(g.normal(size=3) * [.4, 1, 1]); c.metti(insetto(np.array([s * q[0], q[1], q[2]]) + v * (.054 - .014 * np.sin(t * np.pi)), v, [s * .8, -.3, .5], .032 + .018 * g.random(), g.random() < .4, float(g.random() < .25)), ['bacino', 'mano' + l], 3)
    # il nugolo: sei gusci che girano ognuno per conto suo
    for i in range(84): k = i % 6; v = uno(g.normal(size=3) * [1, .75, 1]); p = np.array([0, .10, 0]) + v * (.20 + .20 * g.random() ** 1.5) * [1.05, .85, 1.0]; c.metti(insetto(p, [0, 1, 0] + .5 * g.normal(size=3), np.cross([0, 1, 0], v) * (1 if k % 2 else -1), .024 + .020 * g.random(), True, float(g.random() < .25)), f'nube{k}')
    for i in range(14): t = .5 * g.random(); a = G * g.random(); r = .10 * (1 - t) + .02; c.metti(insetto(np.array([np.sin(a) * r, -.02 - .34 * t, np.cos(a) * r - .03]), g.normal(size=3) + [0, 1, 0], [np.cos(a), .4, -np.sin(a)], .024 + .018 * g.random(), True, float(g.random() < .25)), f'nube{i % 6}') # coda del nugolo, sotto la testa
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((38, 35, 39), 1001, .18, .05); h = L // 2; r = macchie((104, 30, 26), 1002, .22, .05)[0]; bordo = np.clip(1 - np.abs(x * 2 % 1 - .5) * 2, 0, 1); q = c.copy(); q[:, h:] = r[:, h:]; q = q * (.62 + .75 * bordo ** 2)[..., None]; q += (np.exp(-((x * 2 % 1 - .42) / .05) ** 2) * 26)[..., None] # riga lucida sul dorso
    v = np.abs(np.sin(x * 22 + 4 * y)) ** .3; w = np.array([58, 52, 48]) * (.55 + .55 * v)[..., None]; o = np.zeros((L, L, 3), 'f4') + (255, 84, 34); d = osso(1003, (176, 150, 112)); return [q, w, o, d]


if __name__ == '__main__': corpo().scrivi('moroth', quadri(), 1.2)
