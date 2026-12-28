"""Oroc, «Timbro»: lumaca gigante d'inchiostro con molti occhi, il piede e' un timbro di gomma e ferro. python3 oroc.py"""
import numpy as np
from creatura import *

COLLO = [(0, -.220, .100), (0, -.120, .215), (0, .015, .270), (0, .140, .290)]
STELI = [(-.055, .205, .300, -.50, .16, .190), (.055, .205, .300, .50, .16, .200), (-.080, .165, .325, -1.05, .45, .125), (.080, .165, .325, 1.05, .45, .120), (-.022, .225, .285, -.18, -.25, .150), (.030, .222, .285, .22, -.30, .135)]


def corpo():
    ossa = {'bacino': (None, (0, -.400, -.060)), 'mantello': ('bacino', (0, -.270, -.080)), 'guscio': ('mantello', (0, -.120, -.110)), 'collo0': ('mantello', COLLO[0]), 'collo1': ('collo0', COLLO[1]), 'collo2': ('collo1', COLLO[2]), 'testa': ('collo2', COLLO[3]), 'bocca': ('testa', (0, .125, .350)), 'coda': ('mantello', (0, -.340, -.300))}; f = {}
    for k, (x, y, z, dx, dz, L_) in enumerate(STELI): v = uno([dx, 1, dz]); b = np.array([x, y, z]); ossa[f'o{k}0'] = ('testa', b); ossa[f'o{k}1'] = (f'o{k}0', b + v * L_ * .5); f[f'o{k}1'] = b + v * L_
    f.update(bacino=(0, -.48, -.06), guscio=(0, .16, -.16), testa=(0, .20, .35), bocca=(0, .09, .41), coda=(0, -.36, -.46))
    c = Creatura(ossa, f); g = np.random.default_rng(431)
    # il timbro: piastra di ferro inchiodata, gomma sotto coi segni a rovescio, telaio con due manici
    qd = lambda y0, y1, w, d, q, e=.004, z=-.05: tubo([(0, y0 - .001, z), (0, y0, z), (0, y0 + e, z), (0, y1 - e, z), (0, y1, z), (0, y1 + .001, z)], [.002, w - e, w, w, w - e, .002], [.002, d - e, d, d, d - e, .002], n=32, passi=14, q=q, dorso=(0, 0, 1), squadro=9, dentro=(.55, 0, .95, .45) if q == 3 else (0, 0, 1, 1))
    c.metti(qd(-.495, -.452, .236, .330, 3), 'bacino'); c.metti(qd(-.452, -.408, .258, .352, 1), 'bacino'); c.metti(qd(-.408, -.388, .205, .295, 1), 'bacino')
    for x in np.linspace(-.20, .20, 7): c.metti(tubo([(x, -.474, .270), (x + .012 * (-1) ** int(x * 30), -.474, .290)], [.016, .013], [.014, .010], n=6, passi=3, q=3, squadro=4, dentro=(.55, 0, .95, .45)), 'bacino')
    for x in (-.228, .228):
        for z in np.linspace(-.35, .25, 6): c.metti(palla((x, -.404, z), (.015, .012, .015), 1, 8), 'bacino')
        s = np.sign(x); c.metti(tubo([(x, -.410, -.17), (x + s * .010, -.345, -.17), (x + s * .012, -.330, -.10), (x + s * .012, -.330, .02), (x + s * .010, -.345, .09), (x, -.410, .09)], .0135, n=7, passi=22, q=1), 'bacino')
    # corpo d'inchiostro: cola sul timbro a lobi, si stringe nel collo
    c.metti(tubo([(0, -.385, -.440), (0, -.350, -.400), (0, -.315, -.290), (0, -.285, -.130), (0, -.265, .030), (0, -.225, .130), (0, -.120, .215), (0, .015, .265), (0, .110, .285), (0, .175, .300), (0, .222, .300), (0, .235, .298)], [.01, .070, .150, .185, .170, .135, .098, .084, .092, .102, .066, .01], [.01, .040, .100, .130, .130, .110, .088, .078, .086, .090, .058, .01], n=26, passi=72, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(5 * A + 14 * S) + .035 * np.sin(11 * A - 22 * S) + .05 * np.sin(S * 55) * (S > .45) * (np.abs(A) > 1.7))[..., None]), ['coda', 'mantello', 'collo0', 'collo1', 'collo2', 'testa'], 5)
    for k in range(22): # orlo che cola: lobi densi sul bordo del ferro
        a = G * (k + .4 * g.random()) / 22; b = np.array([np.sin(a) * .185, -.372, -.06 + np.cos(a) * .275]); u = np.array([np.sin(a), 0, np.cos(a)]); L_ = .02 + .055 * g.random(); w = .022 + .016 * g.random(); c.metti(tubo([b - u * .05 + [0, .040, 0], b, b + u * .038 - [0, .012, 0], b + u * .052 - [0, .020 + L_, 0], b + u * .052 - [0, .028 + L_, 0]], [w * 1.5, w * 1.3, w, w * .9, .002], n=8, passi=12, q=0), 'mantello')
    # guscio: spirale d'inchiostro secco, crepata, con le gocce rapprese
    N_ = 74; Gu = lambda t: np.array([0, -.020, -.130]) + np.array([0, np.sin(4.9 + t * 14.5), np.cos(4.9 + t * 14.5)]) * (.185 * np.exp(-1.85 * t)) + np.array([.0 + .115 * t, 0, 0]); T_ = np.linspace(0, 1, 26); r_ = .128 * np.exp(-1.75 * T_)
    for s in (-1, 1): c.metti(tubo([Gu(t) * [s, 1, 1] for t in T_], r_ * [.95] * 1, r_, n=16, passi=N_, q=2, dorso=(1, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .07 * np.abs(np.sin(S * 70)) + .03 * np.sin(5 * A + 30 * S))[..., None]), 'guscio')
    c.metti(tubo([Gu(0) + [0, .02, .02], Gu(0), Gu(0) - [0, .05, .012]], [.150, .140, .150], [.12, .118, .125], n=20, passi=8, q=0), ['mantello', 'guscio'], 5)
    for k in range(15): t = .02 + .42 * g.random(); a = g.uniform(-1.3, 1.3); C_ = Gu(t); o = uno(C_ - np.array([0, -.020, -.130])); r = .128 * np.exp(-1.75 * t); b = C_ + (o * np.cos(a) + np.array([1, 0, 0]) * np.sin(a)) * r; v = uno(o * np.cos(a) + np.array([np.sin(a), 0, 0]) + [0, .15, 0]); L_ = .030 + .055 * g.random(); c.metti(spina([b - v * .01, b + v * L_ * .5, b + v * L_ - [0, L_ * .35, 0]], [.017, .010, .0012], q=2, n=6, passi=6), 'guscio')
    # tanti occhi: in cima agli steli e sparsi sul collo, di misure diverse, ognuno guarda altrove
    for k, (x, y, z, dx, dz, L_) in enumerate(STELI):
        b = np.array([x, y, z]); v = uno([dx, 1, dz]); r = (.036, .030, .026, .029, .023, .021)[k]; e = b + v * L_; O = [f'o{k}0', f'o{k}1']; c.metti(tubo([b - v * .03, b, b + v * L_ * .5 + [0, 0, .010], e - v * r * .5, e], [.026, .021, .0135, .017, r * .75], n=9, passi=18, q=0), ['testa'] + O, 6)
        gz = uno([dx * .6, .10 - .2 * (k % 2), 1.]); c.metti(palla(e, (r * 1.10,) * 3, 0, 11), O[1]); c.metti(palla(e + gz * r * .32, (r * .92,) * 3, 3, 13, (0, .55, .4, .95)), O[1]); c.metti(palla(e + gz * r * .98, (r * .40, r * .52, r * .30), 3, 9, (.55, .55, .95, .95)), O[1]); c.metti(palla(e + gz * r * 1.18, (r * .14, r * .34, r * .15), 3, 7, (0, 0, .4, .4)), O[1])
    for k in range(19):
        t = g.uniform(0, 1); C_ = Pc(np.linspace(0, 1, 4), np.array(COLLO))(t); a = g.uniform(-1.7, 1.7); n_ = uno([np.sin(a), .12 + .25 * t, np.cos(a) * (1 if t > .2 else .7)]); R_ = np.interp(t, [0, .35, .7, 1], [.128, .096, .083, .090]); p = C_ + n_ * R_; r = .010 + .014 * g.random(); O = ['collo0', 'collo1', 'collo2', 'testa']
        c.metti(palla(p, (r * 1.3,) * 3, 0, 9), O, 5); c.metti(palla(p + n_ * r * .55, (r,) * 3, 3, 9, (0, .55, .4, .95)), O, 5); c.metti(palla(p + n_ * r * 1.32 + [.1 * r * g.normal(), 0, 0], (r * .42, r * .48, r * .32), 3, 7, (0, 0, .4, .4)), O, 5)
    # bocca a imbuto con la radula, sputa inchiostro
    c.metti(tubo([(0, .135, .340), (0, .118, .378), (0, .098, .412), (0, .094, .418), (0, .104, .398), (0, .125, .360)], [.058, .050, .062, .052, .034, .018], n=18, passi=20, q=0, dorso=(0, 1, .4)), ['testa', 'bocca'], 6); c.metti(palla((0, .112, .388), (.036, .032, .020), 3, 10, (0, 0, .4, .4)), 'bocca')
    for k in range(12): a = G * k / 12; b = np.array([np.sin(a) * .046, .102 + np.cos(a) * .042, .404 + np.cos(a) * .012]); c.metti(spina([b, b * [.45, 1, 1] + [0, (.102 - b[1]) * .5, .012]], [.0068, .0008], q=1, n=5, passi=4), 'bocca')
    for x, L_ in ((-.030, .10), (.010, .16), (.038, .07)): b = np.array([x, .056, .408]); c.metti(tubo([b + [0, .012, -.004], b - [0, L_ * .4, 0], b - [0, L_ * .85, 0], b - [0, L_, 0]], [.0085, .0045, .0095, .001], n=6, passi=11, q=0), 'bocca')
    return c


def quadri():
    L = 512; c, n = macchie((40, 40, 45), 4301, .16, .06); c = mescola(c, (18, 18, 22), np.clip(n[0] * .9 + n[1] * .4, 0, 1) * .75); c = mescola(c, (92, 92, 100), np.clip(n[1] * .9 - .55, 0, 1) * .55)
    s, m = macchie((72, 66, 66), 4311, .14, .06); s = mescola(s, (30, 30, 38), np.clip(m[0] * .9, 0, 1) * .6); s = mescola(s, (112, 100, 92), np.clip(-m[0] * .6 + m[1] * .6 - .45, 0, 1) * .5)
    e = np.zeros((L, L, 3), 'f4') + (10, 9, 12); g_, k = macchie((104, 56, 46), 4321, .10, .05); e[:] = scritte(g_, 4331, 7, (24, 20, 22), .6); e[L // 2:, :L // 2] = (10, 9, 12); e[:L // 2, :L // 2] = np.array([164, 156, 134]) * (1 + .05 * k[1][:L // 2, :L // 2, None]); e[:L // 2, L // 2:] = (132, 92, 44); return [c, ferro(4341, (96, 90, 86), (96, 60, 42), (142, 136, 126)), s, e]


if __name__ == '__main__': corpo().scrivi('oroc', quadri(), 1.7)
