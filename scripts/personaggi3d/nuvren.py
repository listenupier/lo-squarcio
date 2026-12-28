"""Nuvren, «Campana annegata»: granchio eremita grande come un uomo, il guscio e' una campana di bronzo verde. Alghe, chele diseguali. python3 nuvren.py"""
import cv2
import numpy as np
from creatura import *

ZAMPE = [(1.02, .40, .10), (1.62, .42, .02), (2.25, .36, -.06)]
CAMP = [(0, -.185, .15), (0, -.150, .09), (0, -.095, .02), (0, .00, -.055), (0, .11, -.115), (0, .21, -.165), (0, .275, -.20), (0, .30, -.215)]


def corpo():
    ossa = {'bacino': (None, (0, -.24, .02)), 'campana': ('bacino', (0, -.12, -.03)), 'testa': ('bacino', (0, -.235, .15))}
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'occhio' + l: ('testa', (s * .034, -.205, .215)), 'baffo' + l: ('testa', (s * .018, -.225, .235))})
        ossa.update({'spalla' + l: ('bacino', (s * .105, -.265, .135)), 'gomito' + l: ('spalla' + l, (s * .245, -.200, .215)), 'pinza' + l: ('gomito' + l, (s * .150, -.225, .345)), 'dito' + l: ('pinza' + l, ((-.150, -.185, .430) if s < 0 else (.150, -.205, .400)))})
        for k, (a, r, z) in enumerate(ZAMPE): d = np.array([s * np.sin(a), 0, np.cos(a)]); o = np.array([0, 0, z]); ossa.update({f'anca{k}{l}': ('bacino', o + d * .10 + [0, -.275, 0]), f'nodo{k}{l}': (f'anca{k}{l}', o + d * (r * .66) + [0, -.165, 0]), f'punta{k}{l}': (f'nodo{k}{l}', o + d * r + [0, -.475, 0])})
    c = Creatura(ossa, dict(campana=(0, .25, -.19), testa=(0, -.24, .23), occhioD=(-.05, -.13, .25), occhioS=(.05, -.13, .25), baffoD=(-.12, -.05, .50), baffoS=(.12, -.05, .50), ditoD=(-.10, -.20, .56), ditoS=(.13, -.21, .48))); g = np.random.default_rng(161)
    # la campana: bocca in basso davanti, corona in alto dietro. labbro grosso, tre fasce in rilievo, una crepa
    w = [.268, .262, .232, .205, .190, .172, .110, .012]; fasce = lambda S: .045 * np.exp(-((S - .035) / .03) ** 2) + sum(.030 * np.exp(-((S - k) / .012) ** 2) for k in (.17, .22, .66, .71)); amm = lambda A, S: -.10 * np.exp(-((A - 1.1) / .35) ** 2 - ((S - .40) / .10) ** 2) - .06 * np.exp(-((A + 1.9) / .4) ** 2 - ((S - .62) / .1) ** 2)
    c.metti(tubo(CAMP, w, n=40, passi=70, q=0, dorso=(0, 1, .6), forma=lambda P, S, A, C: C + (P - C) * (1 + fasce(S) + amm(A, S))[..., None]), 'campana')
    P, uv, F = tubo(CAMP[:5], [.262, .240, .205, .160, .02], n=30, passi=16, q=3, dorso=(0, 1, .6), dentro=(0, 0, .5, .5)); c.metti((P, uv, [f[::-1] for f in F]), 'campana')
    for a in np.linspace(-np.pi, np.pi, 5)[:-1] + .4: c.metti(tubo([np.array([np.sin(a) * .020, .285, -.208]) + np.array([0, .06 * np.cos(a) * .4, .05 * np.cos(a)]) * .3 , np.array([np.sin(a) * .065, .345 + .012 * np.cos(a), -.245 + .045 * np.cos(a)]), (0, .372, -.262)], [.015, .017, .014], n=8, passi=12, q=0), 'campana') # ansa della corona
    for k in range(22): # denti di cane e croste
        t = .08 + .75 * g.random(); a = g.normal() * 1.3; i = np.array([linea(np.linspace(0, 1, 8), [p[j] for p in CAMP])(t) for j in range(3)]); R = float(linea(np.linspace(0, 1, 8), w)(t)); ax = uno(np.array(CAMP[4]) - CAMP[1]); u = uno(np.array([0, 1, .6]) - ax * (ax @ np.array([0, 1, .6]))); v = np.cross(u, ax); d = v * np.sin(a) + u * np.cos(a); b = i + d * R * .98; r = .011 + .013 * g.random(); c.metti(tubo([b - d * .006, b + d * r * .9, b + d * r * 1.3], [r, r * .72, r * .35], n=7, passi=5, q=2, dorso=(1, 0, 0)), 'campana')
    # corpo: scudo corto, molle dietro; bocca di palpi
    gu = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(5 * A + 7 * S) + .04 * np.cos(2 * A))[..., None]
    c.metti(tubo([(0, -.20, -.06), (0, -.245, .0), (0, -.255, .07), (0, -.245, .14), (0, -.235, .195), (0, -.24, .232), (0, -.245, .24)], [.10, .165, .165, .135, .095, .050, .008], [.09, .095, .088, .075, .058, .036, .008], n=24, passi=30, q=1, forma=gu), ['bacino', 'testa'], 5)
    for k in range(5): c.due(lambda s: spina([(s * (.030 + .026 * k), -.172 - .009 * k, .165 - .020 * k), (s * (.034 + .029 * k), -.150 - .009 * k, .190 - .020 * k), (s * (.036 + .031 * k), -.140 - .010 * k, .215 - .020 * k)], [.013, .008, .001], q=2, n=6, passi=5), 'testa')
    for k in range(4): c.due(lambda s: tubo([(s * (.012 + .014 * k), -.250, .215 - .008 * k), (s * (.022 + .018 * k), -.285, .250 - .010 * k), (s * (.014 + .014 * k), -.325 + .006 * k, .240 - .012 * k)], [.010, .010, .002], n=6, passi=10, q=1), 'testa')
    c.due(lambda s: tubo([(s * .030, -.210, .195), (s * .040, -.170, .232), (s * .050, -.135, .248)], [.012, .0085, .010], n=8, passi=12, q=1), 'occhio*'); c.due(lambda s: palla((s * .052, -.122, .254), (.017, .020, .017), q=3, n=10, dentro=(.55, 0, 1, 1)), 'occhio*'); c.due(lambda s: tubo([(s * .018, -.225, .225), (s * .040, -.13, .315), (s * .085, -.075, .40), (s * .145, -.095, .475)], [.0068, .0050, .0036, .0008], n=6, passi=26, q=1), 'baffo*')
    # chele: la destra enorme, la sinistra sottile
    for l, s, G_, T in (('D', -1, 1.0, .092), ('S', 1, .62, .050)):
        A, E, W, D = (np.array(ossa[n + l][1]) for n in ('spalla', 'gomito', 'pinza', 'dito')); n_ = ['bacino', 'spalla' + l, 'gomito' + l, 'pinza' + l]; k = .6 + .4 * G_
        c.metti(tubo([A * [.6, 1, .8], A, A * .5 + E * .5 + [0, .012, 0], E], [.034, .038 * k, .046 * k, .040 * k], n=12, passi=16, q=1, forma=gu), n_[:2], 6); c.metti(tubo([E, E * .55 + W * .45 + [0, .015, 0], W], [.042 * k, .056 * k, .036 * k], n=12, passi=14, q=1, forma=gu), n_[2:3], 6)
        v = np.array([.35 * -s, .08, 1.]) if s < 0 else np.array([-.12, .02, 1.]); v = uno(v); L = .30 * (1 if s < 0 else .72); su = np.array([0, 1, 0]); base = W
        c.metti(tubo([base - v * .02, base + v * L * .22, base + v * L * .45, base + v * L * .68 - su * T * .35, base + v * L * .88 - su * T * .32, base + v * L * 1.02 - su * T * .02], [.026 * k, T * .80, T * .78, T * .40, T * .24, .002], [.026 * k, T * 1.05, T * .98, T * .42, T * .24, .002], n=18, passi=30, q=1, forma=gu), 'pinza' + l)
        c.metti(tubo([base + v * L * .36 + su * T * .30, base + v * L * .50 + su * T * .78, base + v * L * .72 + su * T * .80, base + v * L * .92 + su * T * .46, base + v * L * 1.04 + su * T * .08], [T * .38, T * .42, T * .34, T * .22, .002], n=14, passi=22, q=1, forma=gu), 'dito' + l)
        for i in range(6): u = .55 + .075 * i; q_ = base + v * L * u; r = T * .13 * (1 - .08 * i); c.metti(palla(q_ + su * T * (.02 - .05 * i * .2), (r, r * 1.1, r), q=2, n=6), 'pinza' + l); c.metti(palla(q_ + su * T * (.46 - .055 * i), (r, r * 1.1, r), q=2, n=6), 'dito' + l)
        for i in range(7 if s < 0 else 4): u = .12 + .1 * i; x = g.normal() * .4; q_ = base + v * L * u + su * T * .86 + np.array([x * T, 0, 0]); c.metti(spina([q_, q_ + su * T * .28 + v * .012], [T * .16, .001], q=2, n=6, passi=4), 'pinza' + l if u < .45 else 'dito' + l)
    # zampe a tre pezzi, dure, con spine
    for k, (a, r, z) in enumerate(ZAMPE):
        for l, s in (('D', -1), ('S', 1)):
            d = np.array([s * np.sin(a), 0, np.cos(a)]); H, K, F = (np.array(ossa[f'{n}{k}{l}'][1]) for n in ('anca', 'nodo', 'punta')); os_ = ['bacino', f'anca{k}{l}', f'nodo{k}{l}', f'punta{k}{l}']
            c.metti(tubo([H - d * .04, H, H * .5 + K * .5 + [0, .014, 0], K * .92 + H * .08, K], [.026, .030, .034, .028, .022], n=10, passi=18, q=1, dorso=(0, 0, 1), forma=gu), os_[:2], 7); m = lambda t: K * (1 - t) + F * t + d * .035 * np.sin(np.pi * t); c.metti(tubo([K + [0, .008, 0], m(.08), m(.35), m(.48), m(.60), m(.85), F + [0, -.022, 0]], [.016, .027, .026, .017, .018, .010, .001], n=10, passi=26, q=1, dorso=(0, 0, 1), forma=gu), os_[2:], 7)
            for t in (.15, .32, .62): b = m(t); c.metti(spina([b, b + d * .034 + [0, .010, 0]], [.0075, .0006], q=2, n=5, passi=4), os_[2])
    # alghe: strisce morte che pendono dal labbro e dalle fasce
    ax = uno(np.array(CAMP[4]) - CAMP[1])
    for k in range(26):
        t = [.04, .20, .69][k % 3]; a = -2.2 + 4.4 * g.random(); i = np.array([linea(np.linspace(0, 1, 8), [p[j] for p in CAMP])(t) for j in range(3)]); R = float(linea(np.linspace(0, 1, 8), w)(t)) * 1.05; u = uno(np.array([0, 1, .6]) - ax * (ax @ np.array([0, 1, .6]))); v = np.cross(u, ax); d = v * np.sin(a) + u * np.cos(a); b = i + d * R; f = np.cross(d, [0, 1, 0]); f = uno(f) * (.008 + .010 * g.random()); L = .06 + .13 * g.random(); giu = lambda x: b + d * (.012 + .03 * np.sin(x * 2.2)) * [1, .4, 1] + [0, -L * x, 0] + f * .5 * np.sin(5 * x + k)
        Q = np.array([[giu(x) + f * e * (1 - .7 * x) for e in (-1, 1)] for x in np.linspace(0, 1, 6)]); c.metti(foglio(Q, 3, (0, .5, .5, 1)), 'campana'); c.metti(foglio(Q + d * .001, 3, (0, .5, .5, 1), True), 'campana')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; b, n = macchie((98, 104, 94), 1601, .10, .04); b = mescola(b, (58, 50, 40), np.clip(n[0] * .9 + n[1] * .4 - .1, 0, 1) * .9); b = mescola(b, (120, 126, 112), np.clip(-n[0] * .7 + n[1] * .7 - .45, 0, 1) * .6); col = cv2.resize(np.random.default_rng(1602).normal(size=(64, 5)).astype('f4'), (L, L), interpolation=cv2.INTER_CUBIC); b = mescola(b, (70, 78, 72), np.clip(col * .6 - .2, 0, 1) * .6); k_ = np.clip((y - .82) / .18, 0, 1)[..., None]; b = b * (1 - k_) + b[::-1] * k_; b = N.rilievo(cv2.GaussianBlur((.12 * n[1] * (1 - k_[..., 0])).astype('f4'), (0, 0), 3), b, 1.)
    k, m = macchie((112, 98, 92), 1611, .16, .03); k = mescola(k, (66, 52, 54), np.clip(m[0] * .8 + m[1] * .4 - .1, 0, 1) * .85); k = mescola(k, (150, 138, 122), np.clip(-m[0] * .6 + m[1] * .8 - .55, 0, 1) * .7); o = osso(1621, (156, 146, 128)); e = np.zeros((L, L, 3), 'f4') + (26, 26, 24); e[:L // 2, :L // 2] = (np.array([58, 64, 44]) * (1 + .25 * m[1][..., None]))[:L // 2, :L // 2]; e[:, L // 2:] = (12, 12, 14); e += (np.exp(-((y - .32) / .06) ** 2 - ((x - .80) / .05) ** 2)[..., None] * 170); return [b, k, o, e]


if __name__ == '__main__': corpo().scrivi('nuvren', quadri(), 1.6)
