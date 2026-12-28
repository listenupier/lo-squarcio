"""Isvar, «Ramo innestato»: un cervo mezzo carne e mezzo corteccia; le corna sono rami di spine e la zampa davanti sinistra e' un ramo che fa da mazza. python3 isvar.py"""
import cv2
import numpy as np
from creatura import *


def corpo():
    ossa = {'bacino': (None, (0, .03, -.24)), 'petto': ('bacino', (0, .04, .06)), 'collo': ('petto', (0, .10, .20)), 'testa': ('collo', (0, .275, .315)), 'mandibola': ('testa', (0, .245, .335)), 'coda': ('bacino', (0, .07, -.36))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .085, .0, .16)), 'gomito' + l: ('spalla' + l, (s * .105, -.22, .175)), 'zampa' + l: ('gomito' + l, (s * .10, -.445, .15)), 'anca' + l: ('bacino', (s * .080, .0, -.25)), 'garretto' + l: ('anca' + l, (s * .105, -.23, -.36)), 'piede' + l: ('garretto' + l, (s * .095, -.445, -.28))})
    c = Creatura(ossa, dict(testa=(0, .235, .44), mandibola=(0, .19, .42), coda=(0, -.03, -.44), petto=(0, .06, .18), bacino=(0, .04, .04))); g = np.random.default_rng(61)
    fibre = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(7 * A + 10 * S) + .03 * np.sin(12 * A - 9 * S))[..., None]
    B = [(0, .05, -.375), (0, .045, -.34), (0, .035, -.25), (0, .02, -.10), (0, .02, .05), (0, .05, .16), (0, .115, .225), (0, .19, .265), (0, .255, .300), (0, .285, .325)]; bx = [.01, .070, .105, .098, .125, .110, .078, .060, .052, .040]; by = [.01, .085, .120, .105, .150, .145, .105, .078, .062, .045]
    c.metti(tubo(B, bx, by, n=26, passi=44, q=0, forma=fibre), ['bacino', 'petto', 'collo', 'testa'], 5)
    # meta' sinistra: corteccia che si e' mangiata il fianco, il collo e mezza groppa
    c.metti(guscio(B[1:9], bx[1:9], by[1:9], .05, 2.25, n=13, passi=40, seme=3), ['bacino', 'petto', 'collo', 'testa'], 5); c.metti(guscio(B[4:9], bx[4:9], by[4:9], -.55, .25, n=6, passi=22, seme=5, alza=.02), ['petto', 'collo', 'testa'], 5)
    for k in range(7): # costole scoperte sul fianco di carne
        z = .115 - .036 * k; h = float(linea([-.16, 0, .12], [.095, .118, .14])(z)); c.metti(tubo([(-.030, .02 + h, z), (-.105, .02 + h * .55, z + .005), (-.128 + .003 * k, .02 - h * .15, z - .008), (-.085, .02 - h * .85, z - .016)], [.007, .010, .009, .003], n=6, passi=12, q=2), ['bacino', 'petto'], 6)
    for k in range(16): t = k / 15; z = .24 - .60 * t; y = float(linea([-.36, -.25, 0, .16, .24], [.125, .152, .145, .19, .245])(z)); h = .035 + .055 * np.sin(np.pi * t) * g.random() + .02; x = .02 * g.normal(); c.metti(spina([(x, y - .02, z), (x + .01, y + h * .5, z - .012), (x + .025 * g.normal(), y + h, z - .04)], [.014, .009, .001], q=1), ['bacino', 'petto', 'collo'], 6)
    # zampe: destra e dietro di carne e tendini, con lo zoccolo spaccato
    def zampa(p, r, ossa, q=0): c.metti(tubo(p, r, n=13, passi=30, q=q, dorso=(0, 0, 1), forma=fibre), ossa, 6)
    zampa([(-.045, .06, .15), (-.085, .0, .165), (-.108, -.11, .150), (-.105, -.215, .180), (-.102, -.33, .165), (-.10, -.435, .150), (-.10, -.455, .160)], [.05, .062, .043, .031, .019, .021, .022], ['petto', 'spallaD', 'gomitoD', 'zampaD'])
    for l, s in (('D', -1), ('S', 1)): zampa([(s * .035, .06, -.25), (s * .080, .02, -.245), (s * .108, -.10, -.225), (s * .108, -.185, -.315), (s * .105, -.24, -.362), (s * .100, -.35, -.315), (s * .095, -.435, -.28), (s * .095, -.455, -.27)], [.06, .080, .062, .034, .024, .018, .020, .022], ['bacino', 'anca' + l, 'garretto' + l, 'piede' + l], 1 if s > 0 else 0)
    for x, z, o in ((-.10, .16, 'zampaD'), (-.095, -.27, 'piedeD'), (.095, -.27, 'piedeS')):
        for k in (-1, 1): c.metti(tubo([(x + k * .011, -.440, z - .012), (x + k * .013, -.465, z + .004), (x + k * .015, -.488, z + .030), (x + k * .013, -.496, z + .052)], [.015, .018, .017, .004], [.015, .018, .012, .003], n=8, passi=8, q=2), o)
    # la mazza: un ramo storto, tre volte piu' grosso, che finisce in un nodo irto
    nodo = lambda P, S, A, C: C + (P - C) * (1 + .09 * np.sin(5 * A + 12 * S) + .10 * np.sin(3 * A - 19 * S))[..., None]; o_ = ['petto', 'spallaS', 'gomitoS', 'zampaS']
    c.metti(tubo([(.04, .08, .13), (.085, .01, .165), (.125, -.10, .165), (.120, -.21, .185), (.105, -.30, .165), (.100, -.375, .152), (.10, -.44, .155), (.10, -.492, .155), (.10, -.498, .155)], [.06, .082, .060, .058, .055, .088, .112, .070, .01], n=18, passi=40, q=1, dorso=(0, 0, 1), forma=nodo), o_, 6)
    for k in range(20): a = G * g.random(); y = -.35 - .11 * g.random(); d = np.array([np.sin(a), .10 + .25 * g.random(), np.cos(a)]); b = np.array([.10, y, .153]) + d * .085; l = .05 + .05 * g.random(); c.metti(spina([b, b + d * l * .5, b + d * l + [0, .012, 0]], [.015, .009, .001], q=1), 'zampaS')
    for y, a, l in ((-.04, 1.2, .13), (-.13, 2.0, .11), (-.20, .4, .10)): d = np.array([np.sin(a), .5, np.cos(a) * .6]); b = np.array([.115, y, .165]) + d * .035; c.metti(spina([b, b + d * l * .5 + [0, .01, 0], b + d * l + [0, .05, .0]], [.018, .011, .002], q=1), ['spallaS', 'gomitoS'], 6)
    # testa: muso lungo, meta' cranio scoperto; mandibola che pende
    M = [(0, .285, .300), (0, .290, .335), (0, .272, .385), (0, .245, .435), (0, .225, .475), (0, .215, .488)]; c.metti(tubo(M, [.035, .050, .042, .030, .028, .008], [.035, .046, .040, .028, .022, .008], n=18, passi=24, q=2), 'testa'); c.metti(guscio(M[:5], [.035, .050, .042, .030, .028], [.035, .046, .040, .028, .022], -2.3, .1, q=0, n=9, passi=20, seme=7, alza=.006, spesso=.004), 'testa'); c.metti(guscio(M[:4], [.035, .050, .042, .030], [.035, .046, .040, .028], .6, 2.4, n=7, passi=14, seme=8, alza=.010), 'testa')
    c.metti(tubo([(0, .245, .330), (0, .222, .375), (0, .198, .43), (0, .188, .462)], [.030, .028, .020, .007], [.015, .014, .010, .005], n=10, passi=14, q=2), 'mandibola')
    for z, y in ((.40, .234), (.42, .224), (.44, .214), (.458, .207)): c.due(lambda s: spina([(s * .020, y + .008, z), (s * .023, y - .006, z + .002), (s * .021, y - .024, z + .006)], [.006, .005, .0006], q=2, n=5, passi=4), 'testa'); c.due(lambda s: spina([(s * .016, y - .024, z - .012), (s * .019, y - .012, z - .01), (s * .017, y + .004, z - .006)], [.005, .004, .0006], q=2, n=5, passi=4), 'mandibola')
    c.due(lambda s: palla((s * .043, .297, .352), (.013, .015, .017), q=3, n=8, dentro=(.55, 0, 1, 1)), 'testa'); c.metti(spina([(-.04, .305, .315), (-.085, .325, .30), (-.13, .315, .275)], [.018, .020, .002], q=0), 'testa')
    # corna: due rami carichi di spine, uno piu' alto dell'altro
    def ramo(b, d, l, r, giro, prof):
        b, d = np.array(b, float), uno(d); p = [b]; v = d.copy()
        for i in range(4): v = uno(v + np.array(giro) * .28 + g.normal(size=3) * .10); p.append(p[-1] + v * l / 4)
        c.metti(tubo(p, [r, r * .85, r * .70, r * .50, r * .08], n=8, passi=16, q=1, dorso=(0, .1, 1), forma=nodo), 'testa')
        for i in (1, 2, 3):
            for _ in range(2 if prof else 1): w = uno(np.cross(v, g.normal(size=3))); c.metti(spina([p[i], p[i] + w * .022 + v * .006, p[i] + w * .045 + v * .02], [r * .45, r * .28, .0006], q=1, n=5, passi=4), 'testa')
            if prof: ramo(p[i], uno(uno(np.cross(v, g.normal(size=3))) + v * .9 + [0, .5, 0]), l * .50, r * .58, [0, .5, 0], prof - 1)
        if prof < 2: # foglie secche, poche
            w = uno(g.normal(size=3)); e = p[3]; c.metti(foglio(np.array([[e + np.array([x * .010 * np.sin(np.pi * np.clip(t, .05, 1)), -t * .045, 0]) + w * t * .012 for x in (-1, 0, 1)] for t in np.linspace(0, 1, 4)]), 3, (0, 0, .5, 1)), 'testa'); c.metti(foglio(np.array([[e + np.array([x * .010 * np.sin(np.pi * np.clip(t, .05, 1)), -t * .045, 0]) + w * t * .012 for x in (-1, 0, 1)] for t in np.linspace(0, 1, 4)]), 3, (0, 0, .5, 1), True), 'testa')
    ramo((-.028, .325, .315), (-.75, .75, -.25), .27, .019, [.25, .8, .1], 2); ramo((.030, .325, .315), (.80, .85, -.30), .33, .023, [-.15, .8, .05], 2)
    for k in range(9): a = -.5 + k * .13; x = -.075 + .13 * g.random(); c.metti(spina([(x, -.10 + .02 * abs(x) * 10, .13 - .05 * k), (x * 1.1, -.15, .125 - .05 * k), (x * 1.1, -.18 - .05 * g.random(), .13 - .05 * k)], [.009, .006, .001], q=3, dentro=(0, 0, .5, 1)), ['bacino', 'petto'], 6)
    c.metti(tubo([(0, .07, -.355), (0, .06, -.40), (0, .01, -.435), (0, -.05, -.445)], [.022, .026, .020, .002], n=8, passi=10, q=0), 'coda'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((122, 70, 58), 801, .18, .04); k = .5 + .5 * np.sin((y * 14 + .8 * n[0] + 1.2 * x) * G); c = N.rilievo(cv2.GaussianBlur((.20 * k + .06 * n[1]).astype('f4'), (0, 0), 2), c * (.78 + .24 * k)[..., None], 1.1); c = mescola(c, (124, 108, 88), np.clip(k - .72, 0, 1) * 1.8 * np.clip(n[1] + .4, 0, 1)); c = mescola(c, (66, 74, 52), np.clip(n[0] * .8 + n[1] * .4 - .1, 0, 1) * .85); c = mescola(c, (34, 22, 22), np.clip(-n[0] * .7 + n[2] * .3 - .45, 0, 1) * .8)
    b, m = corteccia((138, 128, 114), 811); b = mescola(b, (86, 96, 62), np.clip(m[0] * .7 + m[1] * .6 - .55, 0, 1) * .7); f, _ = macchie((74, 70, 44), 831, .25, .08); f[:, int(L * .52):] = macchie((176, 190, 84), 832, .15, .05)[0][:, int(L * .52):]; return [c, b, osso(821, (142, 132, 104)), f]


if __name__ == '__main__': corpo().scrivi('isvar', quadri(), 1.95)
