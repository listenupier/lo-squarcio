"""Mirak, «Corno del richiamo»: ariete colossale ritto sulle zampe di dietro, con un solo corno ritorto e cavo che gli cresce dalla gola come una tromba. python3 mirak.py"""
import cv2
import numpy as np
from creatura import *

CORNO = [(0, .215, .150), (.010, .110, .235), (.055, .010, .275), (.135, -.035, .265), (.205, .015, .235), (.215, .105, .265), (.170, .150, .320), (.105, .135, .390), (.040, .115, .455)] # un giro intero, come i corni degli arieti, e poi la tromba


def corpo():
    ossa = {'bacino': (None, (0, -.08, -.06)), 'petto': ('bacino', (0, .07, -.03)), 'collo': ('petto', (0, .235, .055)), 'testa': ('collo', (0, .335, .135)), 'mandibola': ('testa', (0, .290, .160)), 'corno1': ('collo', (0, .200, .165)), 'corno2': ('corno1', (.055, .010, .275)), 'coda': ('bacino', (0, -.06, -.20))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'orecchio' + l: ('testa', (s * .062, .345, .125)), 'spalla' + l: ('petto', (s * .165, .150, .035)), 'gomito' + l: ('spalla' + l, (s * .225, -.010, -.025)), 'mano' + l: ('gomito' + l, (s * .205, -.150, .110)), 'anca' + l: ('bacino', (s * .110, -.090, -.03)), 'garretto' + l: ('anca' + l, (s * .150, -.285, -.135)), 'piede' + l: ('garretto' + l, (s * .145, -.440, -.010))})
    capo = ('testa', 'mandibola', 'orecchioD', 'orecchioS'); O = np.array([0, .325, .075]); grande = lambda P: O + (np.array(P, float) - O) * [1.36, 1.30, 1.22]; ossa.update({k: (ossa[k][0], tuple(grande(ossa[k][1]))) for k in capo})
    c = Creatura(ossa, dict(testa=(0, .24, .36), mandibola=(0, .20, .31), corno2=(.05, .11, .45), coda=(0, -.20, -.26))); g = np.random.default_rng(151)
    lega = c.metti; c.metti = lambda p, o, netto=5.: lega((grande(p[0]),) + tuple(p[1:]) if isinstance(o, str) and o in capo else p, o, netto) # la testa e' disegnata piccola
    pelo = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(5 * A + 9 * S) + .03 * np.sin(11 * A - 15 * S) + .02 * np.sin(23 * A + 8 * S))[..., None]
    B = [(0, -.185, -.07), (0, -.150, -.07), (0, -.080, -.06), (0, .01, -.045), (0, .10, -.025), (0, .185, .010), (0, .255, .060), (0, .315, .105), (0, .345, .13)]; bx = [.02, .085, .112, .112, .170, .200, .145, .090, .05]; by = [.02, .080, .100, .100, .140, .150, .115, .085, .05]
    c.metti(tubo(B, bx, by, n=30, passi=44, q=0, dorso=(0, 0, 1), forma=pelo), ['bacino', 'petto', 'collo'], 4)
    # testa: cranio e muso lungo, col dorso del naso curvo; livida dove il pelo manca
    c.metti(tubo([(0, .345, .055), (0, .355, .085), (0, .355, .140), (0, .335, .200), (0, .300, .262), (0, .262, .312), (0, .238, .340), (0, .228, .350)], [.015, .058, .074, .060, .047, .046, .038, .006], [.015, .058, .070, .064, .056, .046, .032, .006], n=28, passi=44, q=1, dorso=(0, 1, .4), forma=lambda P, S, A, C: C + (P - C) * (1 + .24 * np.exp(-(A / .42) ** 2) * np.exp(-((S - .55) / .25) ** 2) - .20 * np.exp(-((np.abs(A) - 1.0) / .30) ** 2) * np.exp(-((S - .58) / .17) ** 2) + .15 * np.exp(-((np.abs(A) - 1.65) / .28) ** 2) * np.exp(-((S - .46) / .13) ** 2) - .16 * np.exp(-((np.abs(A) - 2.2) / .35) ** 2) * np.exp(-((S - .62) / .14) ** 2) + .030 * np.sin(S * 64 + 1.5 * np.cos(2 * A)) * np.exp(-((S - .74) / .13) ** 2) * (np.cos(A) > -.2) + .018 * np.sin(5 * A + 23 * S))[..., None]), 'testa')
    c.metti(tubo([(0, .312, .275), (0, .268, .322), (0, .240, .352), (0, .218, .345)], [.012, .044, .036, .008], [.006, .036, .028, .006], n=16, passi=12, q=1, dorso=(0, 1, .4)), 'testa'); c.due(lambda s: palla((s * .019, .247, .357), (.0125, .0085, .0075), q=3, n=8, dentro=(.55, 0, .75, .4)), 'testa')
    c.metti(tubo([(0, .290, .150), (0, .262, .200), (0, .228, .255), (0, .200, .298), (0, .194, .312)], [.040, .038, .030, .026, .005], [.020, .022, .018, .015, .004], n=14, passi=18, q=1, dorso=(0, 1, .4)), 'mandibola')
    for k in range(6): c.due(lambda s: spina([(s * (.006 + .008 * (k % 2) + .003 * k), .208 + .010 * k, .300 - .012 * k), (s * (.008 + .008 * (k % 2) + .003 * k), .226 + .010 * k, .306 - .012 * k)], [.006, .003], q=2, n=5, passi=4), 'mandibola')
    # occhi: orbite fonde, una fessura chiara in fondo, palpebra e arcata pesanti
    c.due(lambda s: palla((s * .0575, .347, .182), (.0135, .0175, .0215), q=3, n=11, dentro=(.55, 0, .75, .4)), 'testa'); c.due(lambda s: palla((s * .0690, .346, .187), (.0058, .0072, .0088), q=3, n=9, dentro=(.78, 0, 1, 1)), 'testa')
    c.due(lambda s: tubo([(s * .036, .398, .146), (s * .060, .383, .160), (s * .0735, .370, .184), (s * .066, .350, .213), (s * .046, .335, .236)], [.008, .0145, .0165, .012, .003], n=9, passi=14, q=1), 'testa'); c.due(lambda s: tubo([(s * .066, .345, .152), (s * .0705, .329, .176), (s * .060, .321, .206), (s * .046, .306, .240)], [.004, .0095, .0105, .003], n=8, passi=12, q=1), 'testa')
    c.due(lambda s: guscio([(s * .058, .352, .115), (s * .112, .328, .112), (s * .160, .292, .120), (s * .190, .245, .132)], [.014, .034, .026, .002], [.008, .014, .010, .002], -2.4, 2.4, q=0), 'orecchio*')
    # il corno: esce dalla gola gonfia, anelli fitti, e si apre a tromba. dentro è cavo e scuro
    c.metti(tubo([(0, .285, .115), (0, .235, .145), (0, .185, .178), (0, .150, .204)], [.050, .078, .072, .050], [.040, .058, .058, .046], n=18, passi=16, q=1, dorso=(0, .5, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(6 * A + 5 * S))[..., None]), ['collo', 'corno1'], 5)
    w = [.066, .066, .064, .061, .058, .055, .055, .070, .125]; anelli = lambda P, S, A, C: C + (P - C) * (1 + .085 * np.abs(np.sin(S * 30 * np.pi)) * (1 - S ** 6) + .10 * np.cos(2 * A + 9 * S) * (1 - S) + .04 * np.sin(5 * A + 3) * S ** 5)[..., None]
    c.metti(tubo(CORNO, w, n=20, passi=84, q=2, dorso=(1, 0, 0), forma=anelli), ['corno1', 'corno2'], 6)
    P = np.array(CORNO); f = lambda u: np.array([linea(np.linspace(0, 1, 9), P[:, j])(u) for j in range(3)]); fine = uno(f(1.) - f(.97)); e1 = uno(np.cross(fine, [1, 0, 0])); e2 = np.cross(fine, e1); sv = np.linspace(-np.pi, np.pi, 29)
    I = np.array([[f(u) + (e1 * np.sin(a) + e2 * np.cos(a)) * r * (1 + .04 * np.sin(5 * a)) for a in sv] for u, r in ((1.0, .124), (.985, .111), (.95, .086), (.90, .064), (.84, .047), (.80, .004))]); nn = np.cross(I[1, 0] - I[0, 0], I[1, 1] - I[0, 0]); c.metti(foglio(I, 3, (0, .5, .5, 1), bool(nn @ fine < 0)), 'corno2')
    for k in range(9): a = G * k / 9 + .2; d = e1 * np.sin(a) + e2 * np.cos(a); b = f(1.) + d * .121; c.metti(spina([b - fine * .015, b + d * .012 + fine * .012, b + d * (.022 + .015 * g.random()) + fine * .035], [.013, .009, .001], q=2, n=5, passi=5), 'corno2') # orlo scheggiato
    # i due corni di testa li ha persi: restano i monconi, grossi, ad anelli, spezzati. sono loro a dire «ariete» da ogni lato
    mon = lambda P, S, A, C: C + (P - C) * (1 + .24 * np.abs(np.sin(S * 8 * np.pi)) ** .7 + .10 * np.exp(-(A / .5) ** 2))[..., None]
    c.due(lambda s: tubo([(s * .030, .392, .100), (s * .066, .432, .070), (s * .110, .430, .022), (s * .134, .392, -.012)], [.036, .038, .034, .031], n=13, passi=34, q=2, dorso=(0, 0, 1), forma=mon), 'testa')
    for k in range(7): a = G * k / 7; h = .016 + .026 * g.random(); c.due(lambda s: spina([(s * (.134 + .022 * np.sin(a)), .394 + .008 * np.sin(a), -.012 + .022 * np.cos(a)), (s * (.142 + .020 * np.sin(a)), .390 - h, -.020 + .020 * np.cos(a))], [.012, .001], q=2, n=5, passi=4), 'testa')
    # zampe davanti: corte, pendenti, con lo zoccolo spaccato
    zoccolo = lambda F, l, r, os_, giu: [c.metti(tubo([F + [e * r * .52, .012, 0], F + np.array([e * r * .62, -.012, 0]) + giu * .3, F + np.array([e * r * .66, 0, 0]) + giu, F + np.array([e * r * .60, 0, 0]) + giu * 1.12], [r * .50, r * .62, r * .60, r * .1], [r * .7, r * .95, r * 1.05, r * .1], n=12, passi=12, q=3, dorso=(0, 0, 1), dentro=(0, 0, .5, .5)), os_) for e in (-1, 1)]
    for l, s in (('D', -1), ('S', 1)):
        A, E, F = (np.array(ossa[n + l][1]) for n in ('spalla', 'gomito', 'mano')); c.metti(tubo([A * [.45, 1, 1], A, A * .55 + E * .45, E, E * .6 + F * .4, F * .92 + E * .08, F], [.09, .100, .078, .056, .042, .030, .032], [.09, .098, .080, .060, .044, .030, .032], n=16, passi=30, q=0, dorso=(0, 0, 1), forma=pelo), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 5); zoccolo(F, l, .036, 'mano' + l, np.array([0, -.062, .026]))
        A, E, F = (np.array(ossa[n + l][1]) for n in ('anca', 'garretto', 'piede')); K = np.array([s * .135, -.175, .065]); c.metti(tubo([A * [.5, .9, 1] + [0, .03, 0], A * .7 + K * .3, K, K * .45 + E * .55 + [0, -.004, .01], E + [0, .005, 0], E * .5 + F * .5, F], [.08, .106, .088, .050, .034, .027, .034], [.09, .125, .098, .054, .038, .028, .034], n=18, passi=36, q=0, dorso=(0, 0, 1), forma=pelo), ['bacino', 'anca' + l, 'garretto' + l, 'piede' + l], 5); zoccolo(F, l, .046, 'piede' + l, np.array([0, -.046, .016]))
    c.metti(tubo([(0, -.05, -.17), (0, -.09, -.225), (0, -.15, -.25), (0, -.20, -.245)], [.03, .034, .026, .003], n=9, passi=12, q=0), 'coda')
    # pelo bagnato a ciocche pesanti: groppa, criniera, petto, cosce
    X = [linea(np.linspace(0, 1, 9), [p[j] for p in B]) for j in range(3)]; RX, RY = linea(np.linspace(0, 1, 9), bx), linea(np.linspace(0, 1, 9), by)
    def manto(n, t0, t1, a0, a1, lungo, largo, os_):
        p, v = [], []
        for _ in range(n): t = t0 + (t1 - t0) * g.random(); a = a0 + (a1 - a0) * g.random(); d = np.array([np.sin(a), 0, np.cos(a)]); C = np.array([float(X[j](t)) for j in range(3)]); p.append(C + d * [float(RX(t)) * .96, 0, float(RY(t)) * .96]); v.append(d * .42 + [0, -1, 0])
        ciuffi(c, p, v, lungo, largo, os_, g, q=0, piega=.22)
    manto(150, .12, .45, 0, G, .050, .010, ['bacino', 'petto']); manto(165, .50, .90, .9, G - .9, .110, .016, ['petto', 'collo']); manto(110, .50, .74, -.9, .9, .105, .015, ['petto', 'collo'])
    for l, s in (('D', -1), ('S', 1)):
        for (A, r, os_, n, L_) in ((np.array([s * .120, -.10, .0]), .105, 'anca' + l, 70, .060), (np.array([s * .135, -.18, .055]), .085, 'anca' + l, 50, .050), (np.array(ossa['spalla' + l][1]), .100, 'spalla' + l, 90, .095), (np.array(ossa['gomito' + l][1]) + [0, .02, 0], .055, 'gomito' + l, 46, .075), (np.array([s * .147, -.345, -.085]), .036, 'garretto' + l, 10, .040)):
            p, v = [], []
            for _ in range(n): d = uno(g.normal(size=3) * [1, .8, 1]); d[0] = abs(d[0]) * s if g.random() < .75 else d[0]; p.append(A + d * r * .95); v.append(d * .4 + [0, -1, 0])
            ciuffi(c, p, v, L_, .013, os_, g, q=0, piega=.2)
    for s in (-1, 1): p = [np.array([s * (.058 + .012 * g.random()), .300 + .085 * g.random(), .075 + .075 * g.random()]) for _ in range(30)]; ciuffi(c, np.array(p), [np.array([s * .35, -1, -.25])] * 30, .066, .010, 'testa', g, q=0, piega=.2) # guance di lana
    p = [(g.normal() * .030, .395 + .012 * g.random(), .10 + .05 * g.random()) for _ in range(44)]; ciuffi(c, np.array(p), [np.array([q_[0] * 6, -.2, -.5 + g.random()]) for q_ in p], .065, .010, 'testa', g, q=0)
    ciuffi(c, np.array([(g.normal() * .016, .205 + .02 * g.random(), .25 + .05 * g.random()) for _ in range(26)]), [np.array([0, -1, .1])] * 26, .085, .009, 'mandibola', g, q=0); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((80, 78, 72), 1501, .16, .03); f = N.nuvole(1502, L, 4) if hasattr(N, 'nuvole') else n[1]; fili = cv2.resize(np.random.default_rng(1503).normal(size=(L, 20)).astype('f4'), (L, L), interpolation=cv2.INTER_CUBIC); c = c * (1 + .13 * fili)[..., None]; c = mescola(c, (50, 48, 45), np.clip(n[0] * .8 + n[1] * .3, 0, 1) * .8); c = mescola(c, (118, 114, 104), np.clip(fili * .5 - n[0] * .3 - .3, 0, 1) * .45)
    p, m = macchie((98, 92, 82), 1511, .20, .06); p = mescola(p, (60, 50, 52), np.clip(m[0] * .9 + m[1] * .7, 0, 1) * .75); v = np.abs(np.sin((y * 7 + .7 * m[0]) * np.pi)); p = mescola(p, (62, 34, 58), np.clip(1 - v * 6, 0, 1) * .6)
    o = osso(1521, (104, 88, 72)); o = mescola(o, (54, 44, 46), np.clip(1.1 - x * 1.5 + .2 * m[1], 0, 1) * .75); e = np.zeros((L, L, 3), 'f4') + (38, 37, 38); e[:L // 2, :L // 2] = (np.array([52, 34, 46]) * np.clip(1.15 - x * 2.4, .12, 1)[..., None])[:L // 2, :L // 2]; e[:, L // 2:] = (14, 10, 14); e[:, int(L * .78):] = (214, 190, 222); e[int(L * .42):int(L * .58), int(L * .78):] = (22, 12, 26); return [c, p, o, e]


if __name__ == '__main__': corpo().scrivi('mirak', quadri(), 1.95)
