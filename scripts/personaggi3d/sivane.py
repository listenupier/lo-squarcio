"""Sivane, «Tavoletta di cera»: altissima, collo lungo e curvo, bocca cucita da orecchio a orecchio, quattro braccia; due palmi sono lastre di cera incise che si sciolgono. python3 sivane.py"""
import cv2
import numpy as np
from creatura import *


def corpo():
    ossa = {'bacino': (None, (0, -.02, -.01)), 'busto': ('bacino', (0, .06, -.015)), 'collo1': ('busto', (0, .22, -.025)), 'collo2': ('collo1', (0, .32, -.065)), 'collo3': ('collo2', (0, .415, -.045)), 'collo4': ('collo3', (0, .455, .025)), 'testa': ('collo4', (0, .435, .095)),
        'veloA1': ('bacino', (0, -.03, .045)), 'veloA2': ('veloA1', (0, -.17, .06)), 'veloB1': ('bacino', (0, -.03, -.06)), 'veloB2': ('veloB1', (0, -.19, -.09))}
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'spalla' + l: ('busto', (s * .085, .185, -.015)), 'gomito' + l: ('spalla' + l, (s * .205, .06, -.02)), 'mano' + l: ('gomito' + l, (s * .19, .19, .135)), 'spallab' + l: ('busto', (s * .070, .075, -.02)), 'gomitob' + l: ('spallab' + l, (s * .185, -.075, -.075)), 'manob' + l: ('gomitob' + l, (s * .16, -.235, .035)), 'dita' + l: ('manob' + l, (s * .16, -.275, .05)),
            'anca' + l: ('bacino', (s * .045, -.045, -.01)), 'ginocchio' + l: ('anca' + l, (s * .075, -.245, .065)), 'piede' + l: ('ginocchio' + l, (s * .07, -.455, -.035))})
    c = Creatura(ossa, dict(testa=(0, .38, .20), veloA2=(0, -.36, .07), veloB2=(0, -.40, -.13))); g = np.random.default_rng(31)

    def cola(P, S, A, C): return C + (P - C) * (1 + .06 * np.sin(5 * A + 3 * np.sin(6 * S)) + .02 * np.sin(31 * S))[..., None] # cera colata lungo gli arti
    def costole(P, S, A, C): return C + (P - C) * (1 + .075 * np.sin(62 * S) * np.clip(np.sin(np.pi * np.clip((S - .30) / .50, 0, 1)), 0, 1) * (np.abs(np.sin(A)) ** .5) - .12 * np.exp(-((np.abs(A) - np.pi) / .35) ** 2))[..., None]
    c.metti(tubo([(0, -.075, .0), (0, -.045, -.005), (0, -.01, -.01), (0, .05, -.015), (0, .11, -.01), (0, .165, -.01), (0, .205, -.02), (0, .235, -.03)], [.02, .058, .062, .046, .066, .082, .066, .034], [.02, .046, .048, .036, .056, .062, .048, .030], n=26, passi=54, q=0, dorso=(0, 0, 1), forma=costole), ['bacino', 'busto', 'collo1'], 4)
    c.metti(tubo([(0, .195, -.02), (0, .26, -.045), (0, .33, -.067), (0, .39, -.06), (0, .435, -.022), (0, .455, .03), (0, .440, .09), (0, .415, .125)], [.044, .033, .026, .024, .024, .026, .032, .034], n=16, passi=44, q=0, dorso=(0, 0, -1), forma=lambda P, S, A, C: C + (P - C) * (1 + .10 * np.sin(95 * S) * (np.abs(A) < .9) + .05 * np.sin(4 * A + 9 * S))[..., None]), ['busto', 'collo1', 'collo2', 'collo3', 'collo4', 'testa'], 4)
    for t in np.linspace(.08, .92, 13): # vertebre a spina sul dorso del collo
        p = [linea([0, .25, .5, .75, 1], v)(t) for v in ((.21, .32, .415, .458, .44), (-.045, -.093, -.068, .015, .07))]; q = [linea([0, .25, .5, .75, 1], v)(min(t + .02, 1)) for v in ((.21, .32, .415, .458, .44), (-.045, -.093, -.068, .015, .07))]; d = uno([0, q[1] - p[1], -(q[0] - p[0])]); b = np.array([0, p[0], p[1]]) - d * .006; c.metti(spina([b, b + d * .018, b + d * .038 + [0, .004, 0]], [.0095, .007, .0006], q=0, n=6, passi=5), ['collo1', 'collo2', 'collo3', 'collo4'], 6)
    # testa: un uovo di cera, orbite vuote, la bocca cucita che gira da un orecchio all'altro
    o = np.array([0, .395, .150]); r = np.array([.058, .080, .078]); su = lambda e, t, k=1.: o + r * k * np.array([np.cos(e) * np.sin(t), np.sin(e), np.cos(e) * np.cos(t)]) * np.array([1 - .22 * (np.sin(e) < 0) * abs(np.sin(e)), 1, 1]); E_ = np.linspace(-np.pi / 2, np.pi / 2, 19); T_ = np.linspace(-np.pi, np.pi, 28, endpoint=False)
    def incavo(e, t): return 1 - .20 * np.exp(-((e - .22) / .20) ** 2 - ((abs(t) - .52) / .20) ** 2) - .05 * np.exp(-((e + .34) / .12) ** 2) * (abs(t) < 1.75) + .03 * np.sin(6 * t) * np.cos(e)
    P = np.array([[su(e, t, incavo(e, t)) for t in T_[::-1]] for e in E_]); c.metti((lambda p, w, F: (p, riquadro(w, 0), F))(*N.griglia(P, np.stack(np.meshgrid(np.linspace(0, 1, 19), np.arange(28) / 28, indexing='ij'), -1), True)), 'testa')
    for s in (-1, 1): c.metti(palla(su(.22, s * .52, .84), (.0085, .0175, .008), q=3, n=8, dentro=(0, 0, .4, 1)), 'testa')
    em = lambda t: -.30 - .16 * (abs(t) / 1.75) ** 2 + .03 * np.sin(4 * t); c.metti(tubo([su(em(t), t, .965) for t in np.linspace(-1.75, 1.75, 21)], .0055, .0055, n=6, passi=44, q=3, dentro=(0, 0, .4, 1)), 'testa')
    for i, t in enumerate(np.linspace(-1.68, 1.68, 19)): h = .15 + .04 * g.random(); k = .05 * g.normal(); c.metti(tubo([su(em(t) - h, t - k, .985), su(em(t) - h * .5, t - k * .5, 1.045), su(em(t) + h * .5, t + k * .5, 1.045), su(em(t) + h, t + k, .985)], .0036, n=5, passi=7, q=3, dentro=(.5, 0, 1, 1)), 'testa')
    for t in (-2.2, -1.2, .2, 1.4, 2.4): b = su(-.95, t, .93); c.metti(spina([b, b + [0, -.022, 0], b + [0, -.05 - .03 * g.random(), .003]], [.010, .006, .001], q=0), 'testa')
    # braccia alte, quelle delle lastre
    c.due(lambda s: tubo([(s * .045, .185, -.015), (s * .085, .190, -.015), (s * .145, .125, -.022), (s * .205, .06, -.02), (s * .20, .125, .06), (s * .19, .18, .125), (s * .19, .20, .145)], [.030, .032, .020, .022, .018, .015, .024], n=12, passi=34, q=0, dorso=(0, 0, 1), forma=cola), ['busto', 'spalla*', 'gomito*', 'mano*'], 6)
    def lastra(s):
        a = np.linspace(-1, 1, 9); h = np.linspace(1, -1, 13); P = np.array([[[s * .19 + x * (.062 + .007 * np.sin(5 * y)), .235 + y * .092 + .008 * np.sin(3 * x) * (y > .9) - .010 * abs(np.sin(6 * x)) * (y < -.9), .158 - .010 * x * x + .004 * np.sin(7 * y)] for x in a] for y in h]); return piastra(P, .020, q=2)
    c.due(lastra, 'mano*')
    for k in range(9): # colature dal bordo basso, lunghe e storte
        x = -.056 + .014 * k; l = .035 + .075 * g.random(); c.due(lambda s: spina([(s * .19 + x, .150, .148), (s * .19 + x, .142 - l * .4, .152), (s * .19 + x * 1.03, .142 - l * .9, .150), (s * .19 + x * 1.03, .142 - l, .150)], [.0085, .0058, .0072, .001], q=2, n=6, passi=7, dentro=(0, 0, .2, .2)), 'mano*')
    for k, y in enumerate((.29, .26, .23, .20)): c.due(lambda s: tubo([(s * .19, .195, .135), (s * (.19 + .035), y - .012, .128), (s * (.19 + .070), y, .142), (s * (.19 + .064), y + .004, .168), (s * (.19 + .045), y + .004, .170)], [.012, .0075, .0065, .0055, .002], n=6, passi=12, q=0), 'mano*')
    # braccia basse: lunghe, dita come candele consumate
    c.due(lambda s: tubo([(s * .035, .080, -.02), (s * .070, .080, -.02), (s * .13, .0, -.05), (s * .185, -.075, -.075), (s * .175, -.155, -.02), (s * .16, -.225, .030), (s * .16, -.262, .046)], [.026, .028, .018, .020, .015, .014, .021], [.026, .028, .018, .020, .015, .012, .012], n=12, passi=34, q=0, dorso=(0, 0, 1), forma=cola), ['busto', 'spallab*', 'gomitob*', 'manob*'], 6)
    for k in range(5): d = (k - 2) * .011; l = (.10, .135, .145, .13, .085)[k]; c.due(lambda s: tubo([(s * .16 + d, -.250, .044), (s * .16 + d * 1.6, -.262 - l * .35, .062), (s * .16 + d * 1.9, -.262 - l * .75, .060), (s * .16 + d * 1.7, -.262 - l, .040)], [.0085, .0068, .0055, .0008], n=6, passi=12, q=0), 'dita*')
    # gambe da trampoliere
    c.due(lambda s: tubo([(s * .025, -.020, -.01), (s * .045, -.055, -.008), (s * .062, -.15, .035), (s * .075, -.245, .065), (s * .073, -.35, .012), (s * .07, -.445, -.032), (s * .07, -.485, -.030)], [.034, .038, .025, .024, .017, .014, .020], n=12, passi=34, q=0, dorso=(0, 0, 1), forma=cola), ['bacino', 'anca*', 'ginocchio*', 'piede*'], 6)
    for a in (-.55, 0, .55, np.pi): c.due(lambda s: tubo([(s * .07, -.462, -.034), (s * .07 + .045 * np.sin(a), -.475, -.034 + .050 * np.cos(a)), (s * .07 + .085 * np.sin(a), -.493, -.034 + (.095 if a < 3 else .055) * np.cos(a))], [.014, .010, .002], n=6, passi=8, q=0), 'piede*')
    # fodera rosso spento: la pelle si apre sul petto e pende dai fianchi come una veste rovesciata
    def velo(a0, a1, y0, lungo, rag, fuori, seme, n=17, m=12):
        P = np.zeros((m, n, 3))
        for j, a in enumerate(np.linspace(a0, a1, n)):
            l = lungo * (1 - .30 * abs(np.sin(8 * a + seme)) - .22 * g.random())
            for i, t in enumerate(np.linspace(0, 1, m)): rr = rag * (1 + .10 * np.sin(9 * a + seme) * t) + fuori * t ** 1.2; P[i, j] = [np.sin(a) * rr * 1.15, y0 - l * t, -.008 + np.cos(a) * rr * .92]
        return P
    for a0, a1, y0, l, rag, fu, sm, o_ in ((-.36, .30, -.022, .34, .058, .035, 1, ['bacino', 'veloA1', 'veloA2']), (2.45, 3.75, -.018, .44, .060, .075, 2, ['bacino', 'veloB1', 'veloB2']), (1.15, 2.0, -.020, .20, .062, .050, 3, ['bacino', 'ancaS']), (-1.75, -1.2, -.020, .27, .062, .050, 4, ['bacino', 'ancaD'])): P = velo(a0, a1, y0, l, rag, fu, sm); c.metti(foglio(P, 1), o_, 6); c.metti(foglio(P * [.965, 1, .965], 1, gira=True), o_, 6)
    def risvolto(s): # lembi del petto aperti come un cappotto di pelle
        P = np.array([[[s * (.020 + .012 * np.sin(6 * t) + u * (.014 + .030 * np.sin(np.pi * t) * (1 + .3 * np.sin(17 * t + s)))), .205 - .19 * t, .052 + .010 * np.sin(np.pi * t) + .030 * np.sin(u * 2.2) - .012 * u * u] for u in np.linspace(0, 1, 7)] for t in np.linspace(0, 1, 14)]); return N.unisci([foglio(P, 1, gira=s < 0), foglio(P - [0, 0, .006], 0, gira=s > 0)])
    c.due(risvolto, 'busto'); c.metti(foglio(np.array([[[x * .034 * np.sin(np.pi * np.clip(t, .06, .94)), .20 - .18 * t, .0515 + .004 * np.cos(x)] for x in np.linspace(-1, 1, 5)] for t in np.linspace(0, 1, 10)]), 1, (0, 0, .4, .5)), 'busto'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((158, 150, 134), 601, .08, .025); f = .5 + .5 * np.sin((y * 11 + .7 * n[0]) * G); c = N.rilievo(cv2.GaussianBlur((.10 * f + .07 * n[1]).astype('f4'), (0, 0), 4), c * (.93 + .07 * f)[..., None], .9); c = mescola(c, (96, 78, 70), np.clip(n[0] * .7 + n[1] * .3 - .45, 0, 1) * .6); c = mescola(c, (116, 66, 60), np.clip(-n[0] * .6 + n[1] * .3 - .45, 0, 1) * .55)
    r, q = macchie((78, 24, 22), 611, .24, .10); k = .5 + .5 * np.sin((y * 7 + .5 * q[0]) * G); r = N.rilievo(cv2.GaussianBlur((.6 * k + .08 * np.sin(x * G * 90)).astype('f4'), (0, 0), .8), r * (.6 + .5 * k)[..., None], 1.2); r = mescola(r, (24, 14, 14), np.clip(x * 1.5 - .75 + .3 * q[1], 0, 1) * .8)
    # lastra: righe di segni incisi (inventati), consumati in basso dove la cera cola
    g = np.random.default_rng(8); t = np.zeros((L, L), 'u1')
    for i in range(11):
        px = 34
        while px < L - 50:
            w = int(g.integers(10, 30)); py = 44 + i * 38
            for _ in range(int(g.integers(2, 4))): a = (px + int(g.integers(0, w)), py + int(g.integers(-11, 12))); b = (px + int(g.integers(0, w)), py + int(g.integers(-11, 12))); cv2.line(t, a, b, 255, int(g.integers(3, 6)), cv2.LINE_AA)
            px += w + int(g.integers(9, 26))
    t = t.T; t = cv2.remap(t, ((x + .004 * n[1] * x) * L).astype('f4'), ((y + .0008 * n[2]) * L).astype('f4'), cv2.INTER_LINEAR) / 255.; t = t * np.clip(1.25 - .9 * np.clip(x - .45 + .15 * n[0], 0, 1) * 2, .1, 1); w, _ = macchie((172, 158, 126), 621, .07, .03); w = N.rilievo(cv2.GaussianBlur((1 - t).astype('f4'), (0, 0), 1.6), w, 2.2); w = mescola(w, (46, 24, 20), np.clip(t, 0, 1) * .85)
    s = np.zeros((L, L, 3), 'f4'); s[:, :int(L * .45)] = (12, 9, 9); s[:, int(L * .45):] = macchie((60, 30, 26), 631)[0][:, int(L * .45):]; return [c, r, w, s]


if __name__ == '__main__': corpo().scrivi('sivane', quadri(), 2.3)
