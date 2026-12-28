"""Sodd: scimmione peloso senza occhi che cammina sulle nocche. Sulla schiena porta un grappolo di sacche gialle legate con le funi; la bocca si apre
   in verticale. Forma e colori dal disegno approvato (disegni/sodd_*). python3 sodd.py"""
import numpy as np
from creatura import *
from tessuto import ritaglio, cuci
from harkul import striscia

BR = {'D': ((-.215, .060, .130), (-.315, -.150, .150), (-.285, -.360, .270)), 'S': ((.215, .060, .130), (.315, -.150, .150), (.285, -.360, .270))}
GA = {'D': ((-.130, -.150, -.215), (-.205, -.270, -.100), (-.205, -.435, -.225)), 'S': ((.130, -.150, -.215), (.205, -.270, -.100), (.205, -.435, -.225))}
SACCA, PRESA, PELLE = (.02, .52, .98, .98), (.02, .02, .48, .48), (.52, .02, .98, .48) # nel riquadro 1
STOFFA, FUNE, ROSSO = (.02, .52, .98, .98), (.02, .02, .48, .48), (.52, .02, .98, .48) # nel riquadro 2
DENTE, BOCCA, BUIO = (.02, .55, .48, .98), (.52, .55, .98, .98), (0, 0, .4, .4) # nel riquadro 3
#        centro                raggi              verso della cima  osso   mano?
SACCHE = [((-.105, .245, -.060), (.135, .125, .135), 'sacA', True), ((.095, .285, -.050), (.125, .120, .130), 'sacB', False), ((-.010, .330, .055), (.105, .095, .100), 'sacB', False), ((.170, .195, .050), (.085, .085, .085), 'sacB', False),
          ((-.165, .180, .070), (.075, .075, .075), 'sacA', False), ((-.115, .075, -.225), (.115, .130, .105), 'sacC', False), ((.110, .085, -.225), (.110, .120, .100), 'sacC', False), ((.005, .205, -.205), (.095, .090, .085), 'sacC', False)]


def sfera(C, r, n):
    """palla con l'immagine stesa per il largo attorno, cosi' le macchie non si stirano"""
    P, w, F = palla(C, r, 0, n); u = (w[:, 0] - .008) / .484; v = (w[:, 1] - .508) / .484; return P, riquadro(np.stack([v, u], -1), 1, SACCA), F


def corpo():
    ossa = {'bacino': (None, (0, -.130, -.215)), 'petto': ('bacino', (0, .030, .020)), 'testa': ('petto', (0, .085, .200)), 'labD': ('testa', (-.040, .040, .300)), 'labS': ('testa', (.040, .040, .300)), 'sacA': ('petto', (-.09, .140, -.02)), 'sacB': ('petto', (.09, .150, -.01)), 'sacC': ('petto', (0, .06, -.14)), 'stracci': ('petto', (0, .05, .02))}
    for l in 'DS': ossa.update({'omero' + l: ('petto', BR[l][0]), 'gomito' + l: ('omero' + l, BR[l][1]), 'mano' + l: ('gomito' + l, BR[l][2]), 'anca' + l: ('bacino', GA[l][0]), 'gin' + l: ('anca' + l, GA[l][1]), 'piede' + l: ('gin' + l, GA[l][2])})
    f = dict(testa=(0, .04, .36), labD=(-.05, .0, .42), labS=(.05, .0, .42), sacA=(-.1, .26, -.05), sacB=(.07, .30, 0), sacC=(0, .1, -.24), stracci=(0, -.2, .02))
    for l, s in (('D', -1), ('S', 1)): f.update({'mano' + l: (s * .27, -.46, .31), 'piede' + l: (s * .21, -.47, -.12)})
    c = Creatura(ossa, f); g = np.random.default_rng(2201)
    molle = lambda P, S, A, C: C + (P - C) * (1 + .045 * np.sin(4 * A + 6 * S) + .03 * np.sin(9 * A - 8 * S))[..., None]
    tronco = [(0, -.140, -.330), (0, -.130, -.290), (0, -.090, -.190), (0, -.030, -.070), (0, .010, .050), (0, .020, .140), (0, .025, .200), (0, .025, .225)]; RX, RY = [.04, .140, .180, .200, .225, .215, .150, .04], [.04, .120, .155, .170, .185, .170, .120, .03]
    c.metti(tubo(tronco, RX, RY, n=24, passi=34, q=0, forma=molle), ['bacino', 'petto'], 5)
    # testa: un muso di pelle grinzosa che esce dal pelo e finisce in una fessura verticale piena di denti
    ru = lambda P, S, A, C: C + (P - C) * (1 + .040 * np.sin(S * 62 + 1.2 * np.cos(2 * A)) * (S > .25) * (S < .93) + .03 * np.sin(5 * A))[..., None]
    muso = [(0, .110, .130), (0, .105, .190), (0, .085, .260), (0, .050, .325), (0, .010, .375), (0, -.012, .398), (0, -.018, .404)]
    p = tubo(muso, [.10, .118, .106, .080, .064, .056, .042], [.10, .125, .124, .122, .125, .122, .108], n=26, passi=40, q=1, dentro=PELLE, forma=ru); P = p[0]; t = np.clip((P[:, 2] - .285) / .06, 0, 1); Q = {'testa': 1 - t, 'labD': t * np.clip(.5 - P[:, 0] / .05, 0, 1), 'labS': t * np.clip(.5 + P[:, 0] / .05, 0, 1)}; c.metti(p, Q)
    cen, asse = np.array([0, -.018, .404]), uno([0, -.32, 1]); su = uno([0, 1, .32])
    c.metti(palla(cen - asse * .040, (.038, .100, .040), 3, 14, BUIO), 'testa')
    for s, o in ((-1, 'labD'), (1, 'labS')): # labbro carnoso e denti: ogni meta' ha il suo osso, cosi' la bocca si apre di lato
        an = np.linspace(.20, np.pi - .10, 13); arco = lambda k, h=0.: [cen + np.array([s * np.sin(a) * .043 * k, 0, 0]) + su * np.cos(a) * .110 * k + asse * h for a in an]
        c.metti(tubo(arco(1.06, .000), [.010] + [.017] * 11 + [.010], n=8, passi=26, q=3, dentro=BOCCA, dorso=asse), o); c.metti(tubo(arco(.98, -.030), [.010] + [.018] * 11 + [.010], n=7, passi=20, q=3, dentro=BOCCA, dorso=asse), o)
        for j, a in enumerate(np.linspace(.22, np.pi - .22, 9)):
            b = cen + np.array([s * np.sin(a) * .043, 0, 0]) + su * np.cos(a) * .110; d = uno(np.array([-s * np.sin(a), 0, 0]) * .9 - su * np.cos(a) * 1.1 + asse * .5); l_ = .032 + .016 * g.random(); c.metti(spina([b - d * .008, b + d * l_ * .5, b + d * l_ - asse * .006], [.0092, .0070, .001], q=3, n=6, passi=5, dentro=DENTE), o)
    # arti: braccia enormi, avambraccio e mani nudi; nocche a terra
    musc = lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(3 * A + 6 * S) + .03 * np.sin(8 * A - 7 * S))[..., None]
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) for v in BR[l]); o = ['petto', 'omero' + l, 'gomito' + l, 'mano' + l]
        c.metti(tubo([A * [.5, 1, 1] + [0, .02, 0], A, (A + E) / 2, E, E * .85 + W * .15], [.110, .132, .105, .088, .07], n=16, passi=22, q=0, dorso=(0, 0, 1), forma=musc), o, 6)
        c.metti(tubo([E * 1.0 - (W - E) * .12, E, E * .6 + W * .4, E * .2 + W * .8, W, W + [0, -.030, .012]], [.060, .080, .076, .060, .056, .050], n=16, passi=26, q=1, dentro=PELLE, dorso=(0, 0, 1), forma=musc), o[1:], 6)
        c.metti(palla(W + [0, -.040, .022], (.066, .050, .056), 1, 12, PELLE), 'mano' + l)
        for k in range(4): # dita ripiegate: la nocca davanti tocca terra
            x = (k - 1.5) * .034; b = W + [x, -.040, .050]; h = .010 * abs(k - 1.4); c.metti(tubo([b, b + [x * .12, .004, .042 - h], b + [x * .15, -.036, .062 - h], b + [x * .10, -.072, .040 - h], b + [x * .05, -.074, .004]], [.024, .026, .023, .020, .014], n=9, passi=16, q=1, dentro=PELLE, dorso=(0, 1, 1)), 'mano' + l)
        b = W + [-s * .058, -.026, .020]; c.metti(tubo([b, b + [-s * .026, -.018, .030], b + [-s * .014, -.050, .050]], [.024, .021, .013], n=8, passi=10, q=1, dentro=PELLE), 'mano' + l)
        A, K, H = (np.array(v) for v in GA[l]); o = ['bacino', 'anca' + l, 'gin' + l, 'piede' + l]
        c.metti(tubo([A * [.5, 1, 1], A, (A + K) / 2, K, K * .7 + H * .3], [.095, .118, .104, .084, .07], n=14, passi=18, q=0, dorso=(0, 0, 1), forma=musc), o, 6); c.metti(tubo([K, K * .6 + H * .4, H + [0, .02, 0], H + [0, -.025, .010]], [.066, .066, .052, .046], n=13, passi=16, q=1, dentro=PELLE, dorso=(0, 0, 1), forma=musc), o[2:], 6)
        c.metti(tubo([H + [0, -.020, -.030], H + [0, -.018, .010], H + [s * .008, -.030, .070], H + [s * .012, -.042, .110]], [.034, .050, .060, .050], [.030, .038, .030, .018], n=12, passi=14, q=1, dentro=PELLE), 'piede' + l)
        for k in range(5): x = (k - 2) * .023; r = .015 + .006 * (k == (0 if s > 0 else 4)); c.metti(palla(H + [s * .012 + x, -.046, .124 - .006 * abs(k - 1)], (r, .015, .026), 1, 7, PELLE), 'piede' + l)
    # sacche: otri gonfi che pendono un po', stretti dalle funi
    for i, (C, r, o, m) in enumerate(SACCHE):
        C = np.array(C); r = np.array(r); p = sfera(C, r, 18 if r[0] > .1 else 13); P = p[0]; d = (P - C) / r; f = g.uniform(0, 6, 3); P[:] = C + (P - C) * (1 + .05 * np.sin(3 * d[:, 0] + 2 * d[:, 1] + f[0]) + .035 * np.sin(5 * d[:, 2] + f[1]) - .035 * np.exp(-(d[:, 0] * .8 + d[:, 2] * .6) ** 2 / .008))[:, None]
        P[:, 1] -= .05 * r[1] * (d[:, 0] ** 2); c.metti(p, o)
        if m: # il palmo che preme da dentro: un'altra calotta con l'ombra della mano, sul fianco destro
            a, b = np.meshgrid(np.linspace(-.85, .85, 13), np.linspace(-.85, .85, 13), indexing='ij'); n = np.stack([-np.cos(a) * np.cos(b), np.sin(b), np.sin(a) * np.cos(b)], -1); P = C + n * r * 1.045; c.metti(faccia(P, 1, (-1, 0, 0), PRESA), o)
        for v in (((.1, 1, .35), (.9, .2, .5)) if m else ((.25, .1, 1), (1, .15, -.2))): # due giri di fune per sacca
            v = uno(np.array(v) + g.normal(size=3) * .16); a = uno(np.cross(v, [.2, 1, .1])); b = np.cross(v, a); q = [C + (a * np.cos(t) + b * np.sin(t)) * r * 1.03 for t in np.linspace(0, G, 12)]; c.metti(corda(q, .0105, 2, 24, 5, 20, FUNE), o)
    giro = lambda u, h: [np.array([np.sin(a) * (np.interp(u, np.linspace(0, 1, 8), RX) + h), np.interp(u, np.linspace(0, 1, 8), [v[1] for v in tronco]) + np.cos(a) * (np.interp(u, np.linspace(0, 1, 8), RY) + h), np.interp(u, np.linspace(0, 1, 8), [v[2] for v in tronco])]) for a in np.linspace(0, G, 15)]
    for u in (.30, .52): c.metti(corda(giro(u, .030), .012, 2, 40, 5, 40, FUNE), 'petto' if u > .4 else ['bacino', 'petto'])
    # stoffe strappate: grezze e rosse, dai fianchi e di dietro
    for k in range(16):
        s = (-1) ** k; z = -.24 + .024 * k; y = .13 - .25 * abs(z - .05); rosso = k % 5 in (1, 2) and k % 3; X = np.interp(z, [v[2] for v in tronco], RX) + .055
        striscia(c, (s * X, y, z), (s * .30, -1, g.uniform(-.15, .15)), g.uniform(.075, .13) * (.7 if rosso else 1), g.uniform(.17, .33), ['stracci', 'petto', 'bacino'] if z > -.1 else ['bacino', 'petto'], g, dentro=ROSSO if rosso else STOFFA, fuori=(s, .15, 0), righe=5)
    for k in range(5): striscia(c, ((k - 2) * .072 + g.uniform(-.02, .02), -.020 - .012 * abs(k - 2), -.345 - .004 * (k % 2)), ((k - 2) * .08, -1, -.2), (.12, .06, .14, .07, .10)[k], (.15, .24, .12, .27, .18)[k], 'bacino', g, dentro=ROSSO if k == 1 else STOFFA, fuori=(0, .1, -1), righe=5)
    # pelo: ciocche a punta, a strati, che cadono verso il basso e indietro
    def pelo(b, n, v, lungo, largo, ossa):
        n = uno(n); v = np.array(v, float) + g.normal(size=3) * .22; v = uno(v - n * (v @ n) * .8); f = uno(np.cross(v, n)); L_ = lungo * g.uniform(.65, 1.3); w = largo * g.uniform(.7, 1.2); k = g.uniform(-.3, .3)
        P = np.array([[b - n * .010 + v * L_ * t + n * (.030 * np.sin(np.pi * min(t * 1.1, 1)) + .010) + f * (w * (1 - t) ** .8 * e + k * L_ * t * t) for e in (-1, 1)] for t in (0, .5, 1.)]); u0 = g.uniform(.02, .70); v0 = g.uniform(.02, .74); c.metti(faccia(P, 0, n, (u0, v0, u0 + .28, v0 + .24)), ossa, 6)
    def manto(asse_, raggi, quanti, lungo, largo, ossa, s0=0., s1=1., via=lambda n, b: False):
        asse_ = np.array(asse_, float); T = np.linspace(0, 1, len(asse_)); C_ = Pc(T, asse_); r_ = Pc(T, np.array(raggi, float)); k = 0
        while k < quanti:
            t = g.uniform(s0, s1); d = uno(C_(min(t + .02, 1)) - C_(max(t - .02, 0))); n = g.normal(size=3); n = uno(n - d * (n @ d)); b = C_(t) + n * r_(t) * .98; k += 1
            if via(n, b): continue
            pelo(b, n, np.array([0, -1, -.25]) * .9 + d * .8, lungo, largo, ossa)
    manto(tronco, np.minimum(RX, RY) * np.array(1.06), 460, .105, .024, ['bacino', 'petto'], .06, .93, lambda n, b: n[1] > .55 and b[2] < .10)
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) for v in BR[l]); manto([A * [.6, 1, 1], A, (A + E) / 2, E, E * .6 + W * .4], [.112, .134, .108, .092, .084], 300, .100, .022, ['petto', 'omero' + l, 'gomito' + l], .05, .98)
        A, K, H = (np.array(v) for v in GA[l]); manto([A, (A + K) / 2, K, K * .7 + H * .3], [.118, .106, .086, .074], 130, .085, .021, ['bacino', 'anca' + l, 'gin' + l], .0, .98)
    for k in range(230): # cappuccio di pelo attorno al muso
        a = g.uniform(-np.pi, np.pi); z = g.uniform(.10, .235); n = np.array([np.sin(a), np.cos(a), .15]); b = np.array([0, .100 - (z - .19) * .25, z]) + n * [.114, .124, .1]; pelo(b, n, [np.sin(a) * .5, -.9 + .5 * np.cos(a), .35 if z > .2 else -.1], .085, .020, 'testa' if z > .17 else ['petto', 'testa'])
    return c


def quadri():
    L = 512; H = L // 2; r = lambda n, z, p=.75: ritaglio('sodd_' + n, z, 0, p); n = [rumore(L, k, 2210 + i, 4) for i, k in enumerate((5, 18, 60))]; Y, X = np.mgrid[0:H, 0:H].astype('f4') / H
    p = cuci(np.rot90(r('pelo', 1.7)).copy(), L, 100, 34, 1); p = p * (1 + .16 * n[0] + .08 * n[1])[..., None] * np.array([.70, .66, .64]) # il pelo corre lungo x, come le ciocche
    q = np.zeros((L, L, 3), 'f4'); q[:H] = cuci(r('sacca', 1.7, .5), L, 110, 40, 2)[:H] * np.array([.88, .86, .80]); q[H:] = cuci(r('pelle', 1.5), L, 80, 28, 3)[H:] * .86; vene = np.exp(-(rumore(L, 9, 2231, 3) / .045) ** 2); q[:H] = mescola(q[:H], (118, 58, 34), vene[:H] * .45)
    m = q[:H, H:].copy(); a, b = (Y - .58) * 2.7, (X - .5) * 2.7; h = np.exp(-(np.hypot(a / .34, b / .34)) ** 4) # ombra di mano: palmo e cinque dita
    for x0, x1, y1, w in ((-.24, -.42, -.78, .085), (-.08, -.12, -.98, .09), (.10, .14, -.96, .09), (.25, .40, -.74, .08), (.24, .72, -.12, .095)): p0 = np.array([-.10, x0]); d = np.array([y1, x1]) - p0; t = np.clip(((a - p0[0]) * d[0] + (b - p0[1]) * d[1]) / (d @ d), 0, 1); h = np.maximum(h, np.exp(-(np.hypot(a - p0[0] - t * d[0], b - p0[1] - t * d[1]) / w) ** 4))
    q[H:, :H] = mescola(m, (58, 32, 18), h * .80)
    s = np.zeros((L, L, 3), 'f4'); s[:H] = cuci(r('stoffa', 1.6), L, 76, 26, 4)[:H]; s[H:, H:] = cuci(r('rosso', 1.8), L, 70, 24, 5)[H:, H:] * .95; s[H:, :H] = np.array([112, 90, 68]) * (.80 + .30 * np.sin((X * 26 + Y * 5) * G) * .6 + .10 * n[2][H:, :H])[..., None]
    e = np.zeros((L, L, 3), 'f4') + (16, 7, 8); e[:H, :H] = (np.array([150, 116, 78]) * (.7 + .5 * X[..., None])) * (1 + .08 * n[1][:H, :H, None]); e[:H, H:] = np.array([134, 74, 70]) * (1 + .20 * n[1][:H, H:, None]); return [p, q, s, e]


if __name__ == '__main__': corpo().scrivi('sodd', quadri(), 2.4)
