"""Nereth, «Acqua nera»: anguilla annegata e traslucida con busto e braccia; dentro si vede acqua nera che si muove. python3 nereth.py"""
import cv2
import numpy as np
from creatura import *

CODA = [(0, -.405, -.050), (.105, -.420, -.160), (.150, -.430, -.300), (.040, -.436, -.410), (-.120, -.442, -.430), (-.235, -.450, -.340), (-.250, -.460, -.200), (-.180, -.470, -.080)]
BUSTO = [(0, -.380, -.010), (0, -.290, .030), (0, -.180, .040), (0, -.060, .005), (0, .070, -.030), (0, .170, -.025), (0, .240, .010), (0, .285, .060)]
R_C, R_B = [.112, .108, .100, .088, .070, .050, .030, .004], [.115, .108, .100, .112, .135, .105, .066, .060]


def corpo():
    ossa = {'bacino': (None, (0, -.385, -.02)), 'vita': ('bacino', (0, -.250, .035)), 'petto': ('vita', (0, -.060, .005)), 'collo': ('petto', (0, .165, -.025)), 'testa': ('collo', (0, .285, .060)), 'mandibola': ('testa', (0, .270, .085))}; p = 'bacino'
    for i in range(6): ossa[f'coda{i}'] = (p, CODA[i + 1] if i else (.060, -.412, -.105)); p = f'coda{i}'
    for k, (pa, q) in enumerate((('vita', (0, -.18, .03)), ('petto', (0, .02, .0)), ('petto', (0, .09, -.01)), ('coda1', CODA[2]), ('coda3', CODA[4]))): ossa[f'acqua{k}'] = (pa, q)
    f = dict(testa=(0, .29, .24), mandibola=(0, .24, .23), coda5=CODA[7])
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .135, .110, -.02)), 'gomito' + l: ('spalla' + l, (s * .235, -.055, .015)), 'mano' + l: ('gomito' + l, (s * .200, -.190, .165))}); f['mano' + l] = (s * .20, -.27, .30)
    c = Creatura(ossa, f); g = np.random.default_rng(341); gu = lambda P, S, A, C: C + (P - C) * (1 + .025 * np.sin(3 * A + 9 * S) + .02 * np.sin(8 * A - 14 * S))[..., None]; O = [f'coda{i}' for i in range(6)]
    # un corpo solo dalla coda al collo: cosi' l'acqua scura corre dentro senza interruzioni
    P_ = CODA[::-1] + [(0, -.392, -.030)] + BUSTO[1:]; R_ = R_C[::-1] + [.114] + R_B[1:]
    c.metti(tubo(P_, R_, [r * .92 for r in R_], n=20, passi=96, q=0, dorso=(0, .35, -1), forma=gu), O + ['bacino', 'vita', 'petto', 'collo'], 6)
    # coste che spingono da dentro
    for k in range(6):
        y = .115 - .034 * k; w = .122 - .006 * k; c.due(lambda s: tubo([(s * w * np.sin(a) * 1.0, y - .022 * (1 - np.cos(a)) + .006, -.028 + .012 * k * .5 + np.cos(a) * w * .90) for a in np.linspace(.25, 1.9, 9)], [.002, .0055, .006, .006, .0055, .005, .004, .003, .001], n=5, passi=15, q=2), 'petto')
    # cresta: raggi e pelle fino in punta di coda
    s_ = np.linspace(0, 1, 60); T = np.linspace(0, 1, len(P_)); C = np.stack([linea(T, [q[j] for q in P_])(s_) for j in range(3)], 1); Rr = linea(T, R_)(s_); Tg = np.gradient(C, axis=0); Tg /= np.linalg.norm(Tg, axis=1)[:, None]; D = np.array([0, .35, -1.]) - Tg * (Tg @ np.array([0, .35, -1.]))[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]
    h = .075 * np.sin(np.pi * np.clip(s_ * .96 + .03, 0, 1)) ** .6 * (1 + .35 * np.sin(s_ * 95)) * (1 - .5 * np.maximum(0, np.sin(s_ * 31)) ** 10); K = np.array([[C[i] + D[i] * (Rr[i] * .82 + h[i] * v) + np.cross(D[i], Tg[i]) * .012 * v * np.sin(i * .8) for v in (0, .5, 1)] for i in range(58)]); n_ = np.cross(D, Tg)[:57, None]; c.metti(faccia(K, 1, n_), O + ['bacino', 'vita', 'petto', 'collo'], 7); c.metti(faccia(K - np.cross(D, Tg)[:58, None] * .003, 1, -n_), O + ['bacino', 'vita', 'petto', 'collo'], 7)
    # testa da murena: muso stretto, bocca lunga di aghi, occhi bianchi
    c.metti(tubo([(0, .235, .015), (0, .285, .055), (0, .315, .110), (0, .312, .170), (0, .295, .225), (0, .283, .262), (0, .280, .270)], [.060, .072, .072, .055, .038, .020, .004], [.058, .066, .056, .040, .026, .014, .004], n=20, passi=28, q=1, forma=gu), ['collo', 'testa'], 6); c.metti(tubo([(0, .250, .060), (0, .252, .110), (0, .243, .170), (0, .232, .225), (0, .232, .245)], [.056, .056, .042, .026, .004], [.028, .028, .020, .013, .004], n=16, passi=20, q=1), 'mandibola')
    for k in range(9): z = .120 + .016 * k; w = .055 - .0040 * k; c.due(lambda s: spina([(s * w, .290 - .002 * k, z), (s * w * 1.06, .258 - .012 * (k % 2), z + .010)], [.0055, .0006], q=2, n=5, passi=4), 'testa'); c.due(lambda s: spina([(s * w * .84, .252 - .002 * k, z + .006), (s * w * .92, .284 + .008 * (k % 2), z + .014)], [.0050, .0006], q=2, n=5, passi=4), 'mandibola')
    c.due(lambda s: palla((s * .058, .335, .128), (.015, .018, .018), 3, 12, (.5, .5, 1, 1)), 'testa'); c.due(lambda s: tubo([(s * .022, .312, .240), (s * .045, .320, .275), (s * .060, .285, .300)], [.006, .004, .0008], n=5, passi=8, q=1), 'testa')
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A * [.45, 1, 1], A, A * .55 + E * .45, E, E * .5 + W * .5, W], [.055, .050, .034, .029, .024, .019], n=12, passi=30, q=1, dorso=(0, 0, 1), forma=gu), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6)
        d = [uno([s * x, -.62, .75]) for x in (-.55, -.18, .20, .60)]; t = [W + v * L_ for v, L_ in zip(d, (.115, .145, .145, .110))]
        for a, b in zip(d, t): c.metti(tubo([W, W * .5 + b * .5 + [0, .010, .004], b, b + a * .022 - [0, .010, 0]], [.014, .0105, .007, .0008], n=7, passi=12, q=1), 'mano' + l)
        for a, b in zip(t, t[1:]): P = np.array([[W * (1 - u) + (a * (1 - v) + b * v) * u - (a * .5 + b * .5 - W) * .30 * np.sin(np.pi * v) * u for v in np.linspace(0, 1, 5)] for u in np.linspace(.1, .93, 5)]); f_ = np.array([0, .75, .62]); c.metti(faccia(P, 1, f_), 'mano' + l); c.metti(faccia(P - f_ * .002, 1, -f_), 'mano' + l)
    # l'acqua: grumi neri che scorrono a filo di pelle
    for k, (q, r) in enumerate((((0, -.19, .072), (.070, .058, .046)), ((0, .01, .052), (.074, .066, .046)), ((.035, .10, .040), (.050, .050, .046)), ((.148, -.395, -.295), (.070, .056, .085)), ((-.120, -.415, -.425), (.075, .044, .055)))): c.metti(palla(q, r, 3, 16, (0, 0, .5, .5)), f'acqua{k}')
    for k in range(12): p = np.array([g.normal() * .05, -.40 + .02 * g.normal(), .06 + .04 * g.random()]); c.metti(palla(p, (.012, .008, .012), 1, 6), 'bacino') # uova e fango alla base
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; v = 1 - y; c, n = macchie((116, 122, 112), 3401, .09, .04); a = np.abs(v - .5) * 2 # 0 dorso, 1 ventre
    buio = np.clip((a - .34 + .14 * n[0] + .10 * n[1]) * 1.9, 0, 1); buio = cv2.GaussianBlur(buio.astype('f4'), (0, 0), 9); c = mescola(c, (30, 37, 42), buio * .86); c = mescola(c, (150, 156, 142), np.exp(-((buio - .42) / .13) ** 2) * .40); w = np.abs(np.sin((x * 21 + .7 * n[1]) * np.pi)); c = mescola(c, (128, 130, 116), (w < .10) * buio * .35)
    p, m = macchie((112, 116, 104), 3411, .11, .04); p = mescola(p, (50, 58, 62), np.clip(m[0] * .9 + m[1] * .4 - .05, 0, 1) * .75); p = mescola(p, (128, 92, 88), np.clip(-m[0] * .7 + m[1] * .4 - .45, 0, 1) * .5)
    e = np.zeros((L, L, 3), 'f4') + (13, 16, 20); e += np.clip(n[1], 0, 1)[..., None] * np.array([12, 18, 22]); q = np.array([176, 176, 162]); e[:L // 2, L // 2:] = q; return [c, p, osso(3421, (166, 158, 136)), e]


if __name__ == '__main__': corpo().scrivi('nereth', quadri(), 1.8)
