"""Yune, «Gong»: massa di bronzo e carne su tre zampe, il corpo e' un disco cavo con un volto che urla senza voce. python3 yune.py"""
import cv2
import numpy as np
from creatura import *

R = .300; Y0 = .115 # raggio della conca, altezza del centro


def alto(X, Y):
    """il volto sbalzato nel fondo del disco, in raggi"""
    e = lambda x, y, a, b: np.exp(-((X - x) / a) ** 2 - ((Y - y) / b) ** 2); r2 = X * X + Y * Y
    m = np.hypot(X / .235, (Y + .37) / .31); b = 1 / (1 + np.exp((m - 1) * 11)); h = .30 * np.clip(1 - r2, 0, 1) ** .8 + .13 * np.exp(-((Y - .37 - .16 * np.abs(X)) / .085) ** 2) * np.exp(-(X / .50) ** 4) + .24 * e(0, .10, .085, .20) + .10 * e(0, -.02, .15, .07)
    for s in (-1, 1): h += .15 * e(s * .43, .0, .15, .22) - .24 * e(s * .245, .205, .145, .095) + .05 * e(s * .245, .20, .07, .045)
    h += .13 * np.exp(-((m - 1.18) / .16) ** 2) - .85 * b; h += .025 * np.sin(np.arctan2(X, Y) * 14 + 6 * np.sqrt(r2)) * np.clip(r2 - .35, 0, 1); return h, b


def corpo():
    ossa = {'bacino': (None, (0, -.03, -.09)), 'disco': ('bacino', (0, Y0, .02)), 'mandibola': ('disco', (0, .06, .06)), 'gobba': ('bacino', (0, .08, -.17))}
    Z = {'D': (-.17, .02), 'S': (.17, .02), 'P': (0, -.22)}; A_ = {'D': ((-.150, -.075, -.03), (-.265, -.215, .100), (-.235, -.445, .020)), 'S': ((.150, -.075, -.03), (.265, -.215, .100), (.235, -.445, .020)), 'P': ((0, -.060, -.200), (0, -.170, -.370), (0, -.440, -.315))}
    for l, (a, b, d) in A_.items(): ossa.update({'anca' + l: ('bacino', a), 'ginocchio' + l: ('anca' + l, b), 'piede' + l: ('ginocchio' + l, d)})
    c = Creatura(ossa, dict(disco=(0, Y0, .10), mandibola=(0, -.12, .08), gobba=(0, .10, -.30))); g = np.random.default_rng(311); gu = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(4 * A + 8 * S) + .03 * np.sin(9 * A - 12 * S))[..., None]
    k = (0, Y0, 0)
    # conca di bronzo: dorso bombato, orlo grosso, dentro il volto
    F = np.array([(.02, -.095), (.10, -.092), (.19, -.075), (.262, -.040), (.312, .010), (.338, .040), (.345, .058), (.338, .074), (.318, .078), (.302, .066), (.298, .045)]); c.metti(tornio(F, 1, 44, (0, 0, .5, 1), k), 'disco')
    for i in range(22): a = G * i / 22; c.metti(palla((np.sin(a) * .328, Y0 + np.cos(a) * .328, .078), (.010, .010, .007), 1, 7, (0, 0, .4, .4)), 'disco')
    nr, na = 26, 48; r = np.linspace(.015, 1, nr) ** .9; t = np.linspace(0, G, na + 1); X = r[:, None] * np.sin(t); Y = r[:, None] * np.cos(t); h, b = alto(X, Y); P = np.stack([X * R, Y * R + Y0, .012 + .036 * r[:, None] ** 4 + h * .155], -1); p = faccia(P, 3, np.array([0, 0, 1.])); c.metti(p, 'disco')
    w = np.clip((-.06 - Y) / .16, 0, 1) * np.clip((.96 - r[:, None]) / .22, 0, 1); w = (w * w * (3 - 2 * w)).reshape(-1); Q = np.zeros((len(p[0]), len(c.nomi))); Q[:, c.nomi.index('mandibola')] = w; Q[:, c.nomi.index('disco')] = 1 - w; c.Q[-1] = Q
    for i in range(9): x = (-.17 + .34 * i / 8) * R; u = np.sqrt(max(0, 1 - (x / R / .235) ** 2)); c.metti(spina([(x, Y0 + (-.37 + .31 * u) * R + .010, .048), (x * .96, Y0 + (-.37 + .31 * u) * R - .020 - .010 * g.random(), .062)], [.0085, .0015], q=2, n=6, passi=5), 'disco')
    for i in range(8): x = (-.15 + .30 * i / 7) * R; u = np.sqrt(max(0, 1 - (x / R / .235) ** 2)); c.metti(spina([(x, Y0 + (-.37 - .31 * u) * R - .008, .040), (x * .96, Y0 + (-.37 - .31 * u) * R + .018 + .008 * g.random(), .056)], [.008, .0015], q=2, n=6, passi=5), 'mandibola')
    # carne dietro: gobba che stringe il disco, con labbra che ne mordono l'orlo
    c.metti(tubo([(0, .052, -.080), (0, .052, -.105), (0, .040, -.17), (0, .00, -.255), (0, -.03, -.300), (0, -.04, -.312)], [.225, .260, .225, .155, .080, .01], [.200, .245, .215, .145, .075, .01], n=28, passi=30, q=0, forma=gu), ['bacino', 'gobba'], 4)
    c.metti(tubo([(-.17, -.060, -.055), (0, -.110, -.105), (.17, -.060, -.055)], [.070, .095, .070], n=16, passi=18, q=0, forma=gu), 'bacino')
    for i in range(12): a = -2.5 + 5.0 * i / 11 + .1 * g.normal(); d = np.array([np.sin(a), np.cos(a), 0]); o = np.array(k, float); W = .026 + .012 * g.random(); c.metti(tubo([o + d * .23 + [0, 0, -.115], o + d * .315 + [0, 0, -.055], o + d * .362 + [0, 0, .030], o + d * .345 + [0, 0, .092], o + d * .300 + [0, 0, .094]], [W * 1.6, W * 1.35, W, W * .85, W * .35], n=9, passi=18, q=0, dorso=d, forma=gu), {'bacino': .35, 'disco': .65})
    for i in range(9): z = -.09 - .025 * i; y = .285 - 2.6 * (z + .10) ** 2 * 1.9; c.metti(spina([(.012 * g.normal(), y - .02, z), (.012 * g.normal(), y + .045 + .02 * g.random(), z - .02)], [.020, .001], q=1, n=6, passi=5, dentro=(0, 0, .5, 1)), 'gobba')
    for l, (A, E, W) in A_.items():
        A, E, W = np.array(A), np.array(E), np.array(W); f = uno([0, 0, -1.]) if l == 'P' else uno([np.sign(W[0]) * .35, 0, 1]); c.metti(tubo([A * [.7, 1, .8], A, A * .5 + E * .5, E, E * .5 + W * .5, W, W + [0, -.035, 0]], [.085, .098, .090, .074, .058, .054, .058], n=15, passi=32, q=0, dorso=(0, 0, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 5)
        for u in (.55, .70): q = E * (1 - u) + W * u; c.metti(tubo([q + (E - W) * .035, q, q - (E - W) * .035], [.062, .070, .062], n=16, passi=7, q=1, dorso=(0, 0, 1), dentro=(0, 0, .5, 1)), 'ginocchio' + l)
        c.metti(palla(E + uno(E - (A + W) / 2) * .045, (.045, .050, .035), 1, 10, (0, 0, .5, 1)), 'ginocchio' + l)
        for a in (-.8, 0, .8): d = np.array([f[0] * np.cos(a) + f[2] * np.sin(a), 0, f[2] * np.cos(a) - f[0] * np.sin(a)]); b = W + [0, -.015, 0]; c.metti(tubo([b + d * .02, b + d * .055 + [0, .004, 0], b + d * .090 - [0, .018, 0], b + d * .110 - [0, .038, 0]], [.034, .032, .022, .002], n=8, passi=10, q=2, dorso=(0, 1, 0)), 'piede' + l)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; v = 1 - y; c, n = macchie((104, 82, 76), 3101, .12, .04); c = mescola(c, (64, 50, 54), np.clip(n[0] * .8 + n[1] * .35, 0, 1) * .55)
    b, m = macchie((90, 73, 50), 3111, .12, .05); b = mescola(b, (62, 78, 70), np.clip(m[0] * .9 + m[1] * .5 - .15, 0, 1) * .6); b = mescola(b, (52, 40, 30), np.clip(-m[0] * .8, 0, 1) * .5)
    f, k = macchie((98, 80, 54), 3121, .10, .04); X, Y = x * np.sin(v * G), x * np.cos(v * G); h, o = alto(X, Y); f = mescola(f, (52, 38, 30), np.clip(.20 - h, 0, 1) * 1.8); f = mescola(f, (140, 116, 78), np.clip(h - .38, 0, 1) * 3.0); f = mescola(f, (64, 82, 74), np.clip(k[0] * .8 + k[1] * .6 - .2, 0, 1) * .45); f = mescola(f, (12, 8, 9), np.clip(o * 1.7 - .2, 0, 1))
    for s in (-1, 1): f = mescola(f, (22, 15, 14), np.exp(-((X - s * .245) / .10) ** 2 - ((Y - .19) / .035) ** 2) * .95)
    return [c, b, osso(3131, (140, 126, 100)), f]


if __name__ == '__main__': corpo().scrivi('yune', quadri(), 1.7)
