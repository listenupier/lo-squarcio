"""Tsathoggua: dio rospo enorme e addormentato. Largo, molle, bagnato, occhi quasi chiusi, bocca larghissima; la lingua e' una colata di fango nero. python3 tsathoggua.py"""
import numpy as np
from creatura import *

BR = {'D': ((-.300, .020, .060), (-.430, -.200, .070), (-.400, -.430, .240)), 'S': ((.300, .020, .060), (.430, -.200, .070), (.400, -.430, .240))}
GA = {'D': ((-.215, -.260, -.060), (-.430, -.190, .080), (-.360, -.435, .010)), 'S': ((.215, -.260, -.060), (.430, -.190, .080), (.360, -.435, .010))}
LING = [(0, .130, .060), (0, .120, .170), (0, .100, .260), (0, .080, .330)]


def corpo():
    ossa = {'bacino': (None, (0, -.250, -.080)), 'petto': ('bacino', (0, -.050, -.060)), 'testa': ('petto', (0, .130, -.010)), 'mandibola': ('testa', (0, .120, .000)), 'gozzo': ('petto', (0, -.010, .130)), 'l0': ('petto', LING[0]), 'l1': ('l0', LING[1]), 'l2': ('l1', LING[2])}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'palp' + l: ('testa', (s * .185, .325, .075)), 'omero' + l: ('petto', BR[l][0]), 'gomito' + l: ('omero' + l, BR[l][1]), 'mano' + l: ('gomito' + l, BR[l][2]), 'anca' + l: ('bacino', GA[l][0]), 'gin' + l: ('anca' + l, GA[l][1]), 'piede' + l: ('gin' + l, GA[l][2])})
    f = dict(testa=(0, .35, .10), mandibola=(0, .06, .30), gozzo=(0, -.05, .28), l2=LING[3]); [f.update({'palp' + l: (s * .20, .33, .14), 'mano' + l: (s * .39, -.47, .34), 'piede' + l: (s * .38, -.47, .22)}) for l, s in (('D', -1), ('S', 1))]
    c = Creatura(ossa, f); g = np.random.default_rng(1901)
    molle = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(3 * A + 7 * S) + .05 * np.sin(S * 30 + .6 * np.cos(2 * A)) * (S > .15) * (S < .62) + .02 * np.sin(9 * A - 13 * S))[..., None]
    # corpo: una montagna seduta, rotoli di pelle che scendono
    c.metti(tubo([(0, -.480, -.040), (0, -.460, -.040), (0, -.390, -.040), (0, -.270, -.045), (0, -.130, -.050), (0, .000, -.045), (0, .090, -.035), (0, .150, -.030), (0, .180, -.030)], [.10, .270, .355, .375, .350, .315, .285, .230, .05], [.08, .230, .290, .305, .280, .245, .215, .170, .04], n=36, passi=48, q=0, dorso=(0, 0, 1), forma=molle), ['bacino', 'petto', 'testa'], 4)
    c.metti(tubo([(0, -.470, .150), (0, -.440, .175), (0, -.320, .190), (0, -.180, .170), (0, -.060, .140), (0, .010, .120)], [.06, .200, .255, .235, .190, .06], [.04, .085, .110, .105, .080, .03], n=24, passi=26, q=1, dorso=(0, 0, 1), forma=molle), ['bacino', 'petto'], 5) # ventre chiaro
    c.metti(palla((0, -.005, .150), (.205, .085, .110), 1, 20), 'gozzo')
    # testa: piu' larga che alta; labbro lunghissimo che gira fino alle spalle
    def arco(t0, t1, rx, rz, y, cade, n=17): return [(np.sin(t) * rx, y - cade * abs(t / 1.6) ** 2.2, -.010 + np.cos(t) * rz) for t in np.linspace(t0, t1, n)]
    c.metti(tubo([(0, .110, -.150), (0, .165, -.140), (0, .200, -.060), (0, .210, .050), (0, .190, .160), (0, .160, .235), (0, .145, .262)], [.05, .220, .290, .290, .235, .130, .02], [.03, .080, .110, .105, .080, .045, .01], n=32, passi=36, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .03 * np.sin(5 * A + 9 * S) - .25 * np.clip(-np.cos(A), 0, 1) ** 2 * (S > .3))[..., None]), 'testa')
    c.metti(tubo(arco(-1.75, 1.75, .305, .275, .135, .055), [.012] + [.034] * 15 + [.012], [.010] + [.026] * 15 + [.010], n=11, passi=50, q=0, dorso=(0, 1, 0)), 'testa')
    c.metti(palla((0, .105, .060), (.268, .042, .190), 3, 18, (0, 0, .4, .4)), 'testa')
    c.metti(tubo([(0, .070, -.120), (0, .075, -.020), (0, .070, .100), (0, .075, .200), (0, .080, .245)], [.230, .275, .245, .140, .02], [.04, .052, .048, .034, .01], n=26, passi=20, q=1), 'mandibola')
    c.metti(tubo(arco(-1.72, 1.72, .300, .268, .092, .050), [.012] + [.034] * 15 + [.012], [.010] + [.024] * 15 + [.010], n=11, passi=50, q=0, dorso=(0, 1, 0)), 'mandibola')
    for k in range(25): # denti piccoli e fitti, storti
        t = -1.45 + 2.9 * k / 24; b = np.array(arco(t, t, .285, .252, .128, .055, 1)[0]); l_ = .026 + .022 * g.random(); c.metti(spina([b + [0, .012, 0], b - [0, l_ * .6, 0], b - [.006 * g.normal(), l_, 0]], [.0095, .0065, .001], q=2, n=5, passi=4), 'testa')
        if k % 2: b = np.array(arco(t, t, .278, .245, .100, .050, 1)[0]); c.metti(spina([b - [0, .010, 0], b + [0, l_ * .6, 0], b + [.006 * g.normal(), l_ * 1.1, 0]], [.0090, .0060, .001], q=2, n=5, passi=4), 'mandibola')
    c.due(lambda s: palla((s * .034, .232, .222), (.0095, .0075, .0080), 3, 8, (0, 0, .4, .4)), 'testa')
    for l, s in (('D', -1), ('S', 1)): # occhi: bulbi grossi, quasi tutti coperti
        E = np.array([s * .190, .290, .090]); c.metti(palla(E - [0, .015, .02], (.082, .074, .080), 0, 14), 'testa'); c.metti(palla(E + [s * .006, .008, .024], (.060, .056, .058), 3, 14, (.55, .05, .98, .42)), 'testa'); d = uno([s * .35, .05, 1]); c.metti(palla(E + [s * .006, .004, .024] + d * .052, (.030, .0055, .012), 3, 9, (0, 0, .4, .4)), 'testa')
        for giro, (h, sp) in enumerate(((.010, .017), (.028, .018), (.046, .016))): c.metti(tubo([E + [s * .006, .0, .024] + np.array([np.sin(a) * (.066 - .006 * giro), h - .010 * abs(a) ** 2 * (giro == 0), np.cos(a) * (.066 - .010 * giro)]) for a in np.linspace(-1.7, 1.7, 9) + s * .3], [.006] + [sp] * 7 + [.006], n=8, passi=18, q=0, dorso=(0, 1, 0)), 'palp' + l)
        c.metti(palla(E + [s * .006, .046, .012], (.058, .024, .056), 0, 11), 'palp' + l); c.metti(tubo([E + [s * .006, .0, .024] + np.array([np.sin(a) * .066, -.020 - .012 * np.cos(a), np.cos(a) * .064]) for a in np.linspace(-1.5, 1.5, 7) + s * .3], [.005] + [.014] * 5 + [.005], n=7, passi=14, q=0, dorso=(0, 1, 0)), 'testa')
    # lingua: fango nero, arrotolata dentro finche' non colpisce
    c.metti(tubo([(0, .095, .000), *[(x, y - .030, z) for x, y, z in LING[1:3]], (0, .060, .225)], [.060, .064, .056, .03], [.018, .022, .020, .01], n=14, passi=26, q=3, dentro=(.05, .55, .45, .95), forma=lambda P, S, A, C: C + (P - C) * (1 + .10 * np.sin(4 * A + 17 * S))[..., None]), ['l0', 'l1', 'l2'], 4)
    for k in range(4): x = (k - 1.5) * .026; c.metti(tubo([(x, .066, .195), (x * 1.5, .058, .222), (x * 1.8, .062, .240)], [.016, .011, .002], n=6, passi=7, q=3, dentro=(.05, .55, .45, .95)), 'l2')
    # braccia e zampe
    pie = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(S * 34 + np.cos(A)) + .03 * np.sin(4 * A + 8 * S))[..., None]
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) for v in BR[l]); c.metti(tubo([A * [.6, 1, 1], A, A * .5 + E * .5, E, E * .5 + W * .5, W, W + [0, -.02, .02]], [.10, .120, .095, .082, .066, .052, .02], n=16, passi=28, q=0, dorso=(0, 0, 1), forma=pie), ['petto', 'omero' + l, 'gomito' + l, 'mano' + l], 5); c.metti(palla(W + [0, -.018, .022], (.064, .030, .062), 0, 12), 'mano' + l)
        for j in range(4): u = (j - 1.5) / 1.5; d = uno([u * .75 + s * -.05, 0, 1]); b = W + d * .045 - [0, .020, 0]; c.metti(tubo([b, b + d * .045 + [0, .012, 0], b + d * .095 - [0, .008, 0], b + d * .125 - [0, .014, 0]], [.024, .019, .017, .006], [.018, .015, .013, .005], n=8, passi=11, q=0, dorso=(0, 1, 0)), 'mano' + l); c.metti(palla(b + d * .112 - [0, .010, 0], (.021, .012, .021), 1, 8), 'mano' + l)
        A, E, W = (np.array(v) for v in GA[l]); c.metti(tubo([A * [.7, 1, 1], A, A * .45 + E * .55, E, E * .5 + W * .5 + [0, 0, -.03], W], [.12, .150, .130, .098, .078, .050], n=16, passi=26, q=0, dorso=(0, 0, 1), forma=pie), ['bacino', 'anca' + l, 'gin' + l, 'piede' + l], 5)
        dita = [W + [s * .02, -.028, .04] + np.array([np.sin(a) * s, 0, np.cos(a)]) * .185 for a in np.linspace(-.35, .95, 4)]; b = W + [0, -.018, .01]; c.metti(palla(W + [0, -.014, .02], (.058, .030, .062), 0, 10), 'piede' + l)
        for d in dita: c.metti(tubo([b, (b + d) / 2 + [0, .012, 0], d, d + (d - b) * .10], [.026, .018, .015, .005], n=7, passi=9, q=0), 'piede' + l); c.metti(palla(d, (.022, .011, .022), 1, 8), 'piede' + l)
        for j in range(3): P = np.array([[b * (1 - v) + (dita[j] * (1 - u) + dita[j + 1] * u) * v * (1 - .14 * np.sin(u * np.pi)) + b * v * .14 * np.sin(u * np.pi) for v in (0, .5, 1)] for u in np.linspace(0, 1, 4)]); c.metti(faccia(P, 0, (0, 1, 0), (0, 0, .5, .5)), 'piede' + l); c.metti(faccia(P - [0, .004, 0], 0, (0, -1, 0), (0, 0, .5, .5)), 'piede' + l)
    # verruche e roba attaccata: ossa di offerte, muschio colato
    for k in range(85):
        a = g.uniform(-2.9, 2.9); y = g.uniform(-.38, .14)
        if abs(a) < .75: continue
        X = np.interp(y, [-.39, -.27, -.13, 0, .09, .15], [.355, .375, .350, .315, .285, .230]); Z = np.interp(y, [-.39, -.27, -.13, 0, .09, .15], [.290, .305, .280, .245, .215, .170]); r = g.uniform(.008, .026) * (1.2 if g.random() < .2 else 1); p = np.array([np.sin(a) * X, y, -.045 + np.cos(a) * Z]); c.metti(palla(p, (r, r, r), 0 if k % 4 else 1, 6 if r < .018 else 8), ['bacino', 'petto', 'testa'], 4)
    for k in range(26): x = g.uniform(-.24, .24); z = g.uniform(-.10, .12); y = .205 + .105 * np.sqrt(max(0, 1 - (x / .30) ** 2)); r = g.uniform(.006, .017); c.metti(palla((x, y - .004, z), (r, r, r), 0 if k % 3 else 1, 6), 'testa')
    return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((74, 74, 58), 1911, .16, .05); p = mescola(p, (36, 38, 36), np.clip(n[0] * .9 + n[1] * .6, 0, 1) * .7); p = mescola(p, (112, 100, 70), np.clip(n[1] * 1.0 - .45, 0, 1) * .6); p = mescola(p, (66, 48, 50), np.clip(-n[0] * .9 - .3, 0, 1) * .5)
    v, m = macchie((118, 108, 84), 1921, .12, .05); v = mescola(v, (74, 68, 56), np.clip(m[0] * .8 + m[1] * .5, 0, 1) * .65); o = osso(1931, (128, 114, 84))
    e = np.zeros((L, L, 3), 'f4') + (13, 12, 11); f = rumore(L, 26, 7, 3); e[:H, H:] = (np.array([150, 112, 44]) * (1 + .25 * f)[..., None])[:H, H:]; e[H:, :H] = (np.array([26, 25, 24]) * (1 + .35 * f)[..., None])[H:, :H]; return [p, v, o, e]


if __name__ == '__main__': corpo().scrivi('tsathoggua', quadri(), 1.95)
