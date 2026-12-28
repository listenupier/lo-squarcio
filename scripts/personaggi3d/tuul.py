"""Tuul, «Dita striscianti»: mano pallida grande come un cane che corre sulle dita, con un occhio lattiginoso nel polso. python3 tuul.py"""
import cv2
import numpy as np
from creatura import *

# nocca, falange di mezzo, ultima falange, punta a terra. d0 = mignolo (destra) ... d3 = indice, p = pollice
DITA = {'d0': ((-.150, -.120, .100), (-.300, .010, .130), (-.375, -.360, .150), (-.385, -.488, .165)), 'd1': ((-.062, -.095, .165), (-.150, .070, .310), (-.200, -.350, .405), (-.205, -.488, .425)), 'd2': ((.040, -.090, .175), (.050, .095, .345), (.055, -.340, .460), (.058, -.488, .482)), 'd3': ((.138, -.105, .140), (.245, .060, .260), (.305, -.350, .335), (.315, -.488, .350)), 'p': ((.130, -.155, -.080), (.315, -.070, -.130), (.375, -.375, -.170), (.390, -.488, -.150))}
GROSSO = {'d0': .046, 'd1': .054, 'd2': .057, 'd3': .054, 'p': .062}


def corpo():
    ossa = {'bacino': (None, (0, -.130, .02)), 'polso0': ('bacino', (0, -.110, -.150)), 'polso1': ('polso0', (0, .080, -.260)), 'occhio': ('polso1', (0, .262, -.150)), 'palpebra': ('polso1', (0, .262, -.150))}
    for k, q in DITA.items():
        for i in range(3): ossa[f'{k}{i}'] = (f'{k}{i - 1}' if i else 'bacino', q[i])
    c = Creatura(ossa, {'polso1': (0, .25, -.18), 'occhio': (0, .262, -.09), 'palpebra': (0, .262, -.09), **{k + '2': q[3] for k, q in DITA.items()}}); g = np.random.default_rng(351); gu = lambda P, S, A, C: C + (P - C) * (1 + .03 * np.sin(4 * A + 7 * S) + .02 * np.sin(9 * A - 12 * S))[..., None]
    # dorso della mano, coi tendini tesi verso le nocche; sotto, il palmo coi cuscini
    c.metti(tubo([(0, -.100, -.205), (0, -.110, -.170), (.005, -.122, -.070), (0, -.125, .040), (-.005, -.120, .130), (-.005, -.130, .185), (-.005, -.135, .200)], [.075, .112, .165, .188, .185, .120, .02], [.070, .090, .080, .074, .066, .045, .02], n=26, passi=36, q=0, forma=gu), ['bacino', 'polso0'], 5)
    for k in 'd0 d1 d2 d3'.split(): q = np.array(DITA[k][0]); c.metti(tubo([(q[0] * .30, -.030, -.120), (q[0] * .62, -.034, -.010), (q[0] * .92, -.040, q[2] * .70), q + [0, .045, 0]], [.006, .011, .013, .010], n=7, passi=16, q=0), 'bacino')
    for x, z, r in ((.085, -.080, .075), (-.085, -.060, .070), (-.10, .10, .045), (-.03, .13, .045), (.05, .13, .045), (.12, .10, .045)): c.metti(palla((x, -.172, z), (r, r * .45, r), 0, 14, (.35, .35, .65, .65)), 'bacino')
    # dita: tre falangi, pieghe sulle giunture, unghie scheggiate su cui corre
    for k, q in DITA.items():
        a, b, d, e = (np.array(v) for v in q); r = GROSSO[k]; nn = lambda P, S, A, C: C + (P - C) * (1 + .16 * np.exp(-((S - .47) / .045) ** 2) + .10 * np.exp(-((S - .86) / .03) ** 2) + .022 * np.sin(S * 70) * (np.abs(S - .47) < .09) + .02 * np.sin(3 * A + 8 * S))[..., None]
        c.metti(tubo([a * [.75, 1, .8], a, a * .5 + b * .5 + [0, .012, 0], b * .96 + a * .04, b * .94 + d * .06, b * .5 + d * .5, d, d * .35 + e * .65, e + [0, .012, 0]], [r * 1.1, r * 1.12, r * .92, r * .96, r * .96, r * .74, r * .72, r * .60, r * .22], n=14, passi=46, q=0, dorso=(a[0], .3, a[2] + .05), forma=nn), ['bacino'] + [f'{k}{i}' for i in range(3)], 7)
        f_ = uno([b[0] - a[0], 0, b[2] - a[2]]); o = d * .30 + e * .70 + f_ * r * .50; l_ = np.cross([0, 1, 0], f_); P = np.array([[o + l_ * r * .50 * u * (1 - .25 * w) + f_ * (.012 * (1 - u * u) + .012 * w) + np.array([0, .045 - w * (.078 + .010 * np.sin(u * 5 + r * 900)), 0]) for u in np.linspace(-1, 1, 6)] for w in np.linspace(0, 1, 6)]); c.metti(faccia(P, 2, f_), f'{k}2'); c.metti(faccia(P - f_ * .008, 2, -f_), f'{k}2')
    # polso strappato che si inarca in avanti come una coda di scorpione: in fondo, al posto dell'osso, l'occhio
    c.metti(tubo([(0, -.108, -.110), (0, -.095, -.190), (0, -.010, -.255), (0, .090, -.268), (0, .185, -.240), (0, .245, -.180), (0, .264, -.120)], [.100, .102, .088, .078, .080, .090, .096], [.080, .088, .080, .072, .074, .084, .090], n=22, passi=44, q=0, dorso=(0, .3, -1), forma=lambda P, S, A, C: gu(P, S, A, C) + (P - C) * (.03 * np.sin(S * 60) * (S > .3))[..., None]), ['bacino', 'polso0', 'polso1'], 5)
    c.metti(tubo([(0, .264, -.124), (0, .264, -.150), (0, .262, -.165)], [.090, .070, .02], [.085, .066, .02], n=18, passi=6, q=1), 'polso1'); c.metti(palla((0, .264, -.118), (.072, .070, .066), 3, 26), 'occhio')
    for k in range(17): # orlo di pelle a brandelli
        a = G * k / 17; d = np.array([np.sin(a), np.cos(a), 0]); o = np.array([0, .264, -.118]) + d * [.092, .087, 0]; L_ = .030 + .045 * g.random(); W = .021; P = np.array([[o + np.cross(d, [0, 0, 1]) * W * u * (1 - .85 * w) + np.array([0, 0, L_ * w]) + d * (.012 * np.sin(w * 2.5) - .016 * w * (k % 3)) for u in (-1, 0, 1)] for w in np.linspace(0, 1, 4)]); c.metti(faccia(P, 0, d), 'polso1'); c.metti(faccia(P - d * .004, 1, -d), 'polso1')
    t = np.linspace(-1.35, 1.35, 13); P = np.array([[np.array([0, .264, -.118]) + np.array([np.sin(a) * np.cos(b) * .080, np.sin(b) * .078, np.cos(a) * np.cos(b) * .075]) for a in t] for b in np.linspace(.38, 1.35, 7)]); f_ = np.array([0, .6, .8]); c.metti(faccia(P, 0, f_, (0, 0, .4, .6)), 'palpebra'); c.metti(faccia(P * .995 + np.array([0, .264, -.118]) * .005, 1, -f_), 'palpebra')
    for s in (-1, 1): c.metti(tubo([(s * .030, -.03, -.262 - .068), (s * .034, .09, -.268 - .070), (s * .040, .19, -.235 - .058)], [.006, .011, .008], n=6, passi=12, q=0), ['polso0', 'polso1'], 5)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((132, 128, 122), 3501, .08, .03); c = mescola(c, (92, 84, 96), np.clip(n[0] * .8 + n[1] * .3, 0, 1) * .55); c = mescola(c, (140, 104, 98), np.clip(-n[0] * .7 + n[1] * .4 - .4, 0, 1) * .5); v = np.abs(np.sin((y * 6 + .6 * n[0] + .20 * n[1]) * np.pi)); c = mescola(c, (74, 80, 104), (v < .055) * .55)
    r, m = macchie((118, 66, 62), 3511, .13, .05); r = mescola(r, (74, 38, 42), np.clip(m[0] * .9, 0, 1) * .6); u, k = macchie((104, 92, 72), 3521, .12, .05); u = mescola(u, (48, 38, 32), np.clip((1 - np.abs(y - .5) * 1.2) * k[1], 0, 1) * .7)
    # occhio visto sulla sfera: x da un polo all'altro, v attorno (davanti = meta')
    lat, lon = x * np.pi, (1 - y) * G - np.pi; X, Y, Z = np.sin(lat) * np.sin(lon), np.cos(lat), np.sin(lat) * np.cos(lon); d = np.hypot(X, Y); e, q = macchie((186, 180, 164), 3531, .05, .02); e = mescola(e, (142, 74, 66), (np.abs(np.sin((np.arctan2(X, Y) * 5 + 1.3 * q[0]) * 1.0)) < .10) * np.clip(d * 1.8 - .75, 0, 1) * .8); f = Z > 0; e = mescola(e, (110, 118, 118), f * np.clip((.50 - d) * 14, 0, 1) * .8); e = mescola(e, (62, 72, 76), f * np.exp(-((d - .48) / .045) ** 2) * .8); e = mescola(e, (58, 62, 66), f * np.clip((.20 - d) * 14, 0, 1) * .75); return [c, r, u, e]


if __name__ == '__main__': corpo().scrivi('tuul', quadri(), 1.0)
