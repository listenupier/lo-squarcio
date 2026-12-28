"""Valkor, «Libro chiuso»: bestia tozza, muta, senza occhi; le fauci sono le copertine di un libro enorme rilegato in pelle. python3 valkor.py"""
import numpy as np
from creatura import *
from ymrik import blocco

PZ = {'aD': (-.165, .130), 'aS': (.165, .130), 'pD': (-.155, -.200), 'pS': (.155, -.200)}
CER = np.array([0, -.105, .170]) # la cerniera, cioe' il dorso del libro


def corpo():
    ossa = {'bacino': (None, (0, -.150, -.130)), 'petto': ('bacino', (0, -.130, .040)), 'testa': ('petto', CER), 'sopra': ('testa', CER + [0, .035, .005]), 'sotto': ('testa', CER + [0, -.035, .005]), 'coda': ('bacino', (0, -.150, -.300)), 'coda1': ('coda', (0, -.230, -.390))}
    for k, (x, z) in PZ.items(): s = np.sign(x); a = 1 if k[0] == 'a' else -1; ossa.update({'s' + k: ('petto' if a > 0 else 'bacino', (x, -.190, z)), 'g' + k: ('s' + k, (x + s * .080, -.290, z - a * .045)), 'z' + k: ('g' + k, (x + s * .070, -.440, z + a * .015))})
    c = Creatura(ossa, dict(sopra=(0, .08, .52), sotto=(0, -.20, .52), coda1=(0, -.36, -.46), **{'z' + k: (x + np.sign(x) * .07, -.48, z + .09) for k, (x, z) in PZ.items()})); g = np.random.default_rng(1701)
    piega = lambda P, S, A, C: C + (P - C) * (1 + .045 * np.sin(S * 46 + .8 * np.sin(3 * A)) * (np.abs(A) < 2.4) + .03 * np.sin(4 * A + 9 * S))[..., None]
    c.metti(tubo([(0, -.180, -.350), (0, -.170, -.310), (0, -.145, -.220), (0, -.120, -.090), (0, -.100, .040), (0, -.095, .130), (0, -.100, .190), (0, -.105, .215)], [.03, .125, .180, .200, .215, .200, .165, .03], [.03, .110, .155, .165, .180, .165, .120, .02], n=30, passi=56, q=0, forma=piega), ['bacino', 'petto', 'testa'], 5)
    # la schiena e' un dorso di libro: nervi rilevati, cucitura che ha ceduto, segnalibri di pelle
    for k, z in enumerate((-.270, -.180, -.090, .000, .090)):
        X = np.interp(z, [-.31, -.22, -.09, .04, .13], [.125, .180, .200, .215, .200]); Y = np.interp(z, [-.31, -.22, -.09, .04, .13], [.110, .155, .165, .180, .165]); y0 = np.interp(z, [-.31, -.22, -.09, .04, .13], [-.170, -.145, -.120, -.100, -.095]); c.metti(tubo([(np.sin(a) * X * 1.03, y0 + np.cos(a) * Y * 1.03, z) for a in np.linspace(-1.75, 1.75, 13)], [.004] + [.017] * 11 + [.004], n=8, passi=26, q=0, dentro=(0, 0, .5, .5)), ['bacino', 'petto'], 6)
        for j in range(4): a = (-.36, -.12, .12, .36)[j]; b = np.array([np.sin(a) * X, y0 + np.cos(a) * Y + .010, z + .045]); c.metti(tubo([b + [-.018, -.006, -.018], b + [0, .012, 0], b + [.018, -.006, .018]], [.004, .006, .004], n=5, passi=6, q=1), ['bacino', 'petto'], 6)
    # le copertine: due tavole di legno coperte di pelle, borchie, cantonali di ferro
    LU, LA = .185, .205; dirs = {}
    for o, e, pend in (('sopra', 1, .50), ('sotto', -1, -.16)):
        f = np.array([0, np.sin(pend), np.cos(pend)]); u = np.array([0, np.cos(pend), -np.sin(pend)]) * e; C = CER + [0, .040 * e, .010] + f * LU; dirs[o] = (f, u, C); L_ = lambda x, h, z: C + [x, 0, 0] + u * h + f * z
        c.metti(blocco(C + u * .020, (LA, .020, LU), 0, None, 0, (0, 0, 1, 1), .10, su=u, avanti=f), o)
        for x in (-1, 1): # cantonali e borchie
            c.metti(blocco(L_(x * (LA - .035), .020, LU - .035), (.045, .027, .045), 1, g, .003, (0, 0, .6, .6), .25, su=u, avanti=f), o); c.metti(palla(L_(x * (LA - .040), .050, LU - .040), .017, 1, 9), o); c.metti(palla(L_(x * .085, .044, -.050), .020, 1, 9), o)
        for x in (-1, 1): c.metti(tubo([L_(x * .155, .046, -.150), L_(x * .080, .046, -.040), L_(0, .048, .070), L_(-x * .030, .046, .120)], [.003, .0075, .0075, .003], n=6, passi=14, q=0, dentro=(0, 0, .4, .4), dorso=u), o) # impressioni a sbalzo, storte
        c.metti(palla(L_(0, .046, .010), (.046, .046, .046), 0, 12, (0, 0, .5, .5)), o)
        # il blocco delle pagine: tre risme sfalsate; l'orlo e' una fila di denti di carta indurita
        for j, (h, a_, l_) in enumerate(((-.012, .186, .172), (-.034, .176, .158), (-.054, .160, .140))): c.metti(blocco(L_(.004 * (j % 2), h, -.010 * j), (a_, .012, l_), 2, g, .004, (0, 0, 1, .5), .04, su=u, avanti=f), o)
        for j in range(11):
            x = (j - 5) / 5 * .158; l_ = (.062 + .030 * g.random()) * (1.25 if abs(j - 5) in (3,) else 1); b = L_(x, -.040, .135 - .030 * abs(x) / .16); c.metti(tubo([b + u * .02, b - u * l_ * .5 + f * .012, b - u * l_ + f * .002], [.0185, .0125, .0010], [.0085, .0060, .0010], n=6, passi=6, q=2, dorso=f, dentro=(.55, .55, .95, .95)), o)
        for x in (-1, 1):
            for j in range(5): z = .095 - .048 * j; l_ = .044 + .026 * g.random(); b = L_(x * .160, -.040, z); c.metti(tubo([b + u * .02, b - u * l_ * .5, b - u * l_ - [x * .006, 0, 0]], [.0165, .0110, .0010], [.0075, .0055, .0010], n=6, passi=6, q=2, dorso=(x, 0, 0), dentro=(.55, .55, .95, .95)), o)
        for j in range(9): # fogli strappati che sporgono
            x = g.uniform(-.13, .13); w = .030 + .02 * g.random(); l_ = .05 + .05 * g.random(); b = L_(x, -.020 - .03 * g.random(), .150); P = np.array([[b + [t * w, 0, 0] + f * l_ * v - u * (.035 * v * v + .012 * np.sin(6 * t + j) * v) for t in (-1, 0, 1)] for v in (0, .4, .75, 1)]); c.metti(faccia(P, 2, u, (.05, .1, .45, .45)), o); c.metti(faccia(P - u * .002, 2, -u, (.05, .1, .45, .45)), o)
    c.metti(palla(CER + [0, 0, .045], (.150, .060, .055), 3, 12, (0, 0, .5, .5)), 'testa')
    f, u, C = dirs['sotto']; Q = [CER + np.array([0, -.02, .06]), CER + np.array([.02, .000, .17]), CER + np.array([-.02, -.012, .28]), CER + np.array([.01, -.055, .37]), CER + np.array([.03, -.150, .41])]
    c.metti(tubo(Q, [.034, .034, .030, .028, .010], [.010, .010, .008, .006, .003], n=8, passi=24, q=0, dentro=(.5, .5, 1, 1)), 'sotto') # lingua: un segnalibro
    for x in (-1, 1): c.metti(tubo([CER + [x * .165, .055, -.010], CER + [x * .188, .0, .020], CER + [x * .165, -.055, -.010]], [.020, .026, .020], n=8, passi=10, q=0), 'testa'); c.metti(tubo([dirs['sotto'][2] + [x * .11, -.02, LU], dirs['sotto'][2] + [x * .112, -.055, LU + .025], dirs['sotto'][2] + [x * .108, -.115, LU + .015]], [.016, .014, .012], [.006, .006, .005], n=6, passi=9, q=1), 'sotto') # fermagli rotti
    # collo di pelle cucita
    c.metti(tubo([(0, -.105, .120), (0, -.105, .165), (0, -.105, .185)], [.200, .190, .150], [.150, .110, .070], n=24, passi=8, q=0), ['petto', 'testa'], 5)
    for k, (x, z) in PZ.items():
        S_, E_, W = (np.array(ossa[n + k][1]) for n in 'sgz'); s = np.sign(x); gr = lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(S * 26) + .04 * np.sin(3 * A))[..., None]
        c.metti(tubo([S_ * [.55, .9, 1], S_, (S_ + E_) / 2, E_], [.080, .096, .082, .062], n=14, passi=16, q=0, forma=gr), ['petto' if k[0] == 'a' else 'bacino', 's' + k, 'g' + k], 6); c.metti(tubo([E_ + (S_ - E_) * .1, E_, (E_ + W) / 2, W, W + [0, -.018, .005]], [.05, .064, .058, .056, .050], n=14, passi=16, q=0, forma=gr), ['g' + k, 'z' + k], 6); c.metti(palla(W + [0, -.018, .020], (.066, .028, .072), 0, 11), 'z' + k)
        for j in range(3): u_ = j - 1; b = W + [u_ * .038, -.018, .070]; c.metti(tubo([b, b + [u_ * .006, .008, .030], b + [u_ * .012, -.026, .062]], [.020, .017, .002], n=7, passi=8, q=1, dentro=(.55, .55, .95, .95)), 'z' + k)
    c.metti(tubo([(0, -.160, -.310), (0, -.210, -.370), (.01, -.290, -.410), (.02, -.370, -.450)], [.050, .034, .022, .003], n=9, passi=18, q=0, forma=piega), ['bacino', 'coda', 'coda1'], 5)
    return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((84, 58, 42), 1711, .15, .05); p = mescola(p, (42, 30, 26), np.clip(n[0] * .9 + n[1] * .5, 0, 1) * .7); p = mescola(p, (124, 92, 64), np.clip(n[1] * .9 - .45, 0, 1) * .6); p = mescola(p, (30, 22, 20), np.clip(1 - np.abs(np.sin((x * 3 + .5 * n[1] + .3 * n[0]) * np.pi)) * 14, 0, 1) * .5)
    f = ferro(1721, base=(78, 72, 64), ruggine=(90, 58, 38)); f[:H, H:] = (np.array([70, 60, 48]) * (1 + .12 * n[1])[..., None])[:H, H:]
    c, m = macchie((150, 134, 102), 1731, .08, .03); c = mescola(c, (98, 76, 50), np.clip(m[0] * .8 + m[1] * .4, 0, 1) * .55); r = scritte(c.copy(), 1741, 15, (44, 34, 30), .7, (2, 4)); r[:H] = (mescola(c, (66, 50, 36), np.clip(np.sin(y * 170 * np.pi) + .3 * m[1] - .2, 0, 1) * .5))[:H]; r[:H, H:] = c[:H, H:] * .95
    e = np.zeros((L, L, 3), 'f4') + (13, 9, 9); return [p, f, r, e]


if __name__ == '__main__': corpo().scrivi('valkor', quadri(), 1.5)
