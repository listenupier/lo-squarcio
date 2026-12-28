"""Harkul, «Il Riscosso»: bestia magra e rosa a quattro zampe, gobba, coperta di catrame colato e stracci; il braccio destro e' un gancio di ferro.
   Forma e colori dal disegno approvato (disegni/harkul_*). python3 harkul.py"""
import numpy as np
from creatura import *
from tessuto import ritaglio, cuci

BR = {'D': ((-.150, .050, .130), (-.262, -.120, .070), (-.268, -.225, .215)), 'S': ((.150, .050, .130), (.262, -.160, .120), (.262, -.425, .330))}
GA = {'D': ((-.100, -.060, -.290), (-.185, -.190, -.140), (-.190, -.310, -.385)), 'S': ((.100, -.060, -.290), (.185, -.190, -.140), (.190, -.310, -.385))}
STOFFA, RUGGINE, CORNO, BOCCA, BUIO, OCCHIO = (.02, .02, .48, .98), (.52, .02, .98, .98), (.02, .55, .48, .98), (.52, .55, .98, .98), (0, 0, .4, .4), (.6, .05, .95, .4) # le prime due nel riquadro 2, le altre nel 3


def striscia(c, b, giu, largo, lungo, ossa, g, q=2, dentro=STOFFA, fuori=(0, 0, 1), righe=6):
    """uno straccio che pende: pieghe, orlo a punte"""
    v = uno(giu); n = np.array(fuori, float); n = uno(n - v * (n @ v)); t = np.cross(v, n); f = g.uniform(0, 6, 3); u = np.linspace(0, 1, righe); m = 5; punte = 1 - .32 * g.random(m)
    P = np.array([[np.array(b, float) + v * lungo * k * (punte[j] if k == 1 else 1) + t * largo * (j / (m - 1) - .5) * (1 - .45 * k) + t * .10 * lungo * np.sin(3 * k + f[0]) * k + n * (.012 * np.sin(j * 2.1 + f[1] + 2 * k) + .03 * np.sin(4 * k + f[2]) * k) for j in range(m)] for k in u])
    c.metti(faccia(P, q, n, dentro), ossa, 6); c.metti(faccia(P - n * .003, q, -n, dentro), ossa, 6)


def corpo():
    ossa = {'bacino': (None, (0, -.040, -.290)), 'petto': ('bacino', (0, .090, -.040)), 'collo': ('petto', (0, .110, .200)), 'testa': ('collo', (0, .020, .360)), 'mandibola': ('testa', (0, -.020, .375))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'omero' + l: ('petto', BR[l][0]), 'gomito' + l: ('omero' + l, BR[l][1]), 'mano' + l: ('gomito' + l, BR[l][2]), 'anca' + l: ('bacino', GA[l][0]), 'gin' + l: ('anca' + l, GA[l][1]), 'piede' + l: ('gin' + l, GA[l][2])})
    ossa['stracci'] = ('petto', (0, .02, .02)); ossa['catena'] = ('petto', (-.175, .06, .06))
    c = Creatura(ossa, dict(testa=(0, -.02, .60), mandibola=(0, -.12, .54), manoD=(-.22, -.46, .30), manoS=(.27, -.47, .42), piedeD=(-.20, -.47, -.30), piedeS=(.20, -.47, -.30), stracci=(0, -.2, .02), catena=(-.19, -.2, .07))); g = np.random.default_rng(2101)
    # tronco: torace stretto e fondo, vita scavata, coste sotto la pelle
    coste = lambda P, S, A, C: C + (P - C) * (1 + .045 * np.sin(S * 70) * (np.abs(np.abs(A) - 1.6) < .9) * (S > .25) * (S < .78) + .05 * np.sin(4 * A + 5 * S) - .10 * np.exp(-((S - .34) / .10) ** 2) * (np.abs(A) > 1.3))[..., None]
    schiena = [(0, -.070, -.400), (0, -.050, -.350), (0, -.010, -.250), (0, .050, -.130), (0, .085, .000), (0, .085, .110), (0, .070, .190), (0, .045, .250)]
    RX, RY = [.03, .095, .118, .125, .155, .165, .125, .085], [.03, .085, .105, .125, .165, .175, .135, .090]
    c.metti(tubo(schiena, RX, RY, n=24, passi=40, q=0, forma=coste), ['bacino', 'petto', 'collo'], 5)
    tendini = lambda P, S, A, C: C + (P - C) * (1 + .09 * np.sin(5 * A + 6 * S) + .03 * np.sin(11 * A - 9 * S))[..., None]
    c.metti(tubo([(0, .090, .130), (0, .090, .220), (0, .060, .300), (0, .020, .365), (0, .005, .400)], [.120, .105, .086, .080, .05], [.130, .115, .092, .084, .05], n=22, passi=26, q=0, forma=tendini), ['petto', 'collo', 'testa'], 5)
    # testa: lunga, bassa, becco che si spacca in due uncini, denti radi
    fronte = lambda P, S, A, C: C + (P - C) * (1 + .10 * np.exp(-((S - .36) / .07) ** 2) * np.exp(-((np.abs(A) - .85) / .35) ** 2) - .16 * np.exp(-((S - .47) / .06) ** 2) * np.exp(-((np.abs(A) - 1.25) / .35) ** 2) + .035 * np.sin(6 * A + 15 * S))[..., None]
    c.metti(tubo([(0, .010, .320), (0, .022, .370), (0, .022, .430), (0, .006, .490), (0, -.022, .545), (0, -.060, .580), (0, -.085, .588)], [.05, .078, .084, .070, .052, .032, .01], [.05, .070, .068, .056, .046, .034, .01], n=24, passi=36, q=0, forma=fronte), 'testa')
    for s in (-1, 1): # due zanne-uncino che scendono dal muso, l'occhio infossato, l'angolo della bocca scoperto
        c.metti(tubo([(s * .022, -.030, .545), (s * .032, -.066, .580), (s * .034, -.112, .590), (s * .028, -.156, .576), (s * .020, -.186, .552)], [.030, .025, .017, .010, .001], n=8, passi=14, q=3, dentro=CORNO), 'testa')
        c.metti(palla((s * .071, .026, .462), (.017, .015, .018), 3, 8, BUIO), 'testa'); c.metti(palla((s * .078, .027, .466), (.0088, .0088, .0088), 3, 8, OCCHIO), 'testa')
        c.metti(tubo([(s * .056, .052, .434), (s * .079, .049, .462), (s * .070, .030, .496)], [.006, .013, .005], n=7, passi=10, q=0), 'testa')
        c.metti(tubo([(s * .066, -.022, .370), (s * .068, -.040, .430), (s * .050, -.062, .500), (s * .026, -.095, .545)], [.012, .016, .014, .006], n=8, passi=16, q=0), 'mandibola')
        c.metti(tubo([(s * .058, -.004, .392), (s * .062, -.024, .420), (s * .056, -.038, .455)], [.014, .017, .010], n=8, passi=9, q=3, dentro=BOCCA), ['testa', 'mandibola'], 4)
        for k in range(5): # denti di sopra e di sotto
            u = k / 4; b = np.array([s * (.056 - .026 * u), -.022 - .030 * u, .455 + .085 * u]); l_ = .030 + .016 * (k % 2); c.metti(spina([b + [0, .012, 0], b - [0, l_ * .5, 0], b - [s * .004, l_, -.004]], [.0085, .0065, .001], q=3, n=6, passi=5, dentro=CORNO), 'testa')
            b = np.array([s * (.056 - .034 * u), -.050 - .040 * u, .440 + .085 * u]); c.metti(spina([b - [0, .010, 0], b + [0, l_ * .45, 0], b + [-s * .003, l_ * .95, .004]], [.0085, .0060, .001], q=3, n=6, passi=5, dentro=CORNO), 'mandibola')
    c.metti(palla((0, -.020, .440), (.054, .034, .080), 3, 12, BUIO), 'testa')
    c.metti(tubo([(0, -.030, .345), (0, -.050, .400), (0, -.072, .465), (0, -.105, .530), (0, -.150, .566), (0, -.185, .572)], [.040, .064, .054, .036, .020, .001], [.030, .030, .026, .026, .018, .001], n=16, passi=24, q=0, forma=tendini), 'mandibola')
    c.metti(tubo([(0, -.030, .380), (0, -.040, .450), (0, -.066, .515)], [.040, .034, .010], [.014, .014, .006], n=10, passi=12, q=3, dentro=BOCCA), 'mandibola')
    # braccia: lunghe, nervose; la sinistra finisce in una mano enorme, la destra nel gancio
    musc = lambda P, S, A, C: C + (P - C) * (1 + .10 * np.sin(3 * A + 3.5 * S * 2 + .8) + .05 * np.sin(7 * A - 5 * S))[..., None]
    for l, s in (('D', -1), ('S', 1)):
        A, E, W = (np.array(v) for v in BR[l]); m = (A + E) / 2 + [s * .012, .012, .010]; f = (E * .65 + W * .35) + [0, 0, .012]
        c.metti(tubo([A * [.45, 1, 1] + [0, .03, 0], A, m, E * .85 + m * .15, E, E * .88 + W * .12, f, E * .3 + W * .7, W], [.070, .088, .066, .047, .050, .054, .056, .038, .036], n=14, passi=32, q=0, dorso=(0, 0, 1), forma=musc), ['petto', 'omero' + l, 'gomito' + l, 'mano' + l], 6)
        c.metti(palla(E + [s * .006, .006, -.022], (.030, .034, .030), 0, 9), ['omero' + l, 'gomito' + l], 4)
    W = np.array(BR['S'][2]); o = 'manoS'; c.metti(tubo([W + [0, .03, -.02], W + [0, .004, .010], W + [0, -.022, .050], W + [0, -.032, .080]], [.036, .048, .062, .050], [.034, .034, .027, .018], n=14, passi=14, q=0, dorso=(0, 1, .3)), o)
    for k, (a, l_) in enumerate(((-.62, .150), (-.18, .180), (.20, .172), (.62, .140))):
        d = np.array([np.sin(a), 0, np.cos(a)]); b = W + [0, -.028, .035] + d * .040; c.metti(tubo([b, b + d * l_ * .35 + [0, .026, 0], b + d * l_ * .72 + [0, .004, 0], b + d * l_ - [0, .016, 0]], [.023, .021, .017, .014], n=8, passi=11, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .13 * np.sin(S * 17))[..., None]), o)
        p = b + d * l_ - [0, .014, 0]; c.metti(spina([p - d * .010 + [0, .004, 0], p + d * .024 + [0, .006, 0], p + d * .058 - [0, .022, 0]], [.013, .011, .001], q=3, n=7, passi=7, dentro=CORNO), o)
    # gancio: fasce, manicotto di ferro, uncino ritorto
    W = np.array(BR['D'][2]); E = np.array(BR['D'][1]); d = uno(W - E); H = [W - d * .03, W + d * .025, W + [.004, -.085, .035], W + [.004, -.150, .040], W + [.014, -.205, .055], W + [.045, -.238, .105], W + [.090, -.225, .160], W + [.105, -.170, .185], W + [.092, -.128, .172]]
    scheggia = lambda P, S, A, C: C + (P - C) * (1 + .09 * np.sin(9 * S * 6 + 2 * np.cos(A)) + .07 * np.cos(4 * A))[..., None]
    c.metti(tubo(H, [.050, .055, .050, .034, .034, .034, .029, .017, .001], n=9, passi=40, q=2, dentro=RUGGINE, dorso=(1, 0, 0), forma=scheggia), 'manoD')
    for k, t in enumerate((-.085, -.055, -.022, .012)): C = W + d * t; r = .050 + .005 * (k % 2); c.metti(tubo([C - d * .022, C - d * .015, C + d * .012, C + d * .024], [r * .95, r * 1.12, r * 1.18, r * 1.02], n=14, passi=8, q=2, dentro=RUGGINE if k == 2 else STOFFA, dorso=(1, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(3 * A + 5 * S))[..., None]), 'manoD')
    for k in range(5): a = g.uniform(0, G); striscia(c, W - d * .06 + np.array([np.cos(a) * .045, 0, np.sin(a) * .045]), (np.cos(a) * .25, -1, np.sin(a) * .25 - .2), .035, .06 + .05 * g.random(), 'manoD', g, fuori=(np.cos(a), 0, np.sin(a)), righe=4)
    # zampe di dietro: ginocchio avanti, garretto alto, piede lungo
    for l, s in (('D', -1), ('S', 1)):
        A, K, H = (np.array(v) for v in GA[l]); T = np.array([s * .200, -.455, -.320]); m = (A + K) / 2 + [s * .012, .004, .012]
        c.metti(tubo([A * [.5, 1, 1], A, m, K, (K + H) / 2 + [0, .012, .010], H], [.070, .092, .078, .054, .046, .030], n=14, passi=27, q=0, dorso=(0, 0, 1), forma=musc), ['bacino', 'anca' + l, 'gin' + l, 'piede' + l], 6)
        c.metti(tubo([H + [0, .012, .010], H + [0, .0, -.008], (H + T) / 2, T + [0, .018, 0], T + [0, -.008, .040]], [.022, .031, .027, .032, .040], [.022, .031, .027, .030, .020], n=12, passi=20, q=0, dorso=(0, 0, -1), forma=musc), ['piede' + l]); c.metti(palla(K + [0, .008, .018], (.036, .038, .028), 0, 9), ['anca' + l, 'gin' + l], 4)
        for k, a in enumerate((-.55, -.05, .45)):
            d = np.array([np.sin(a), 0, np.cos(a)]); b = T + [0, -.010, .025] + d * .020; c.metti(tubo([b, b + d * .040 + [0, .014, 0], b + d * .080 - [0, .010, 0]], [.021, .019, .013], n=8, passi=9, q=0), 'piede' + l); p = b + d * .080 - [0, .008, 0]; c.metti(spina([p - d * .008, p + d * .020 + [0, .004, 0], p + d * .046 - [0, .018, 0]], [.012, .010, .001], q=3, n=6, passi=6, dentro=CORNO), 'piede' + l)
    # catrame: una crosta spessa dalla fronte ai lombi, corde colate sopra, gocce che pendono
    dor = schiena[:6] + [(0, .092, .190), (0, .086, .235), (0, .058, .305), (0, .030, .370), (0, .024, .425), (0, .016, .465)]; DX = RX[:6] + [.128, .110, .092, .084, .087, .072]; DY = RY[:6] + [.135, .118, .097, .086, .070, .058]
    c.metti(guscio(dor, DX, DY, -1.12, 1.12, q=1, n=12, passi=40, alza=.016, spesso=.014, strappo=.12, seme=3), ['bacino', 'petto', 'collo', 'testa'], 5)
    t = np.linspace(0, 1, len(dor)); C_, X_, Y_ = Pc(t, np.array(dor)), Pc(t, DX), Pc(t, DY); su = lambda u, a, h: C_(np.clip(u, 0, 1)) + np.array([np.sin(a) * (X_(np.clip(u, 0, 1)) + h), np.cos(a) * (Y_(np.clip(u, 0, 1)) + h), 0])
    for k in range(44): # corde: seguono la schiena, serpeggiano
        u0 = g.uniform(.02, .80); a0 = g.uniform(-1.15, 1.15); lu = g.uniform(.14, .30); f = g.uniform(0, 6); r = g.uniform(.009, .017); q = [su(u0 + lu * v, a0 + .16 * np.sin(5 * v + f) + .25 * a0 * (1 - v), .018 + .006 * np.sin(9 * v + f)) for v in np.linspace(0, 1, 7)]
        c.metti(tubo(q, [.002] + [r * 1.15] * 5 + [.002], n=5, passi=12, q=1, forma=lambda P, S, A, C: C + (P - C) * (1 + .22 * np.sin(S * 26 + f))[..., None]), ['bacino', 'petto', 'collo', 'testa'], 5)
    for k in range(26): # colature sui fianchi
        s = (-1) ** k; u0 = g.uniform(.04, .70); b = su(u0, s * g.uniform(.95, 1.15), .016); l_ = g.uniform(.05, .13); c.metti(tubo([b + [-s * .010, .02, 0], b, b + [s * .010, -l_ * .55, 0], b + [s * .002, -l_, 0]], [.006, .014, .011, .004], n=5, passi=7, q=1), ['bacino', 'petto', 'collo'], 5)
    # stracci dai fianchi, cinghia di ferro sulla spalla con l'anello e la catena, altra catena ai lombi
    for k in range(20):
        s = (-1) ** k; u0 = .06 + .60 * (k // 2) / 9 + g.uniform(-.02, .02); b = su(u0, s * 1.25, .010); striscia(c, b, (s * .10, -1, g.uniform(-.2, .2)), g.uniform(.07, .11), g.uniform(.12, .25), ['stracci', 'petto', 'bacino'] if u0 > .3 else ['bacino', 'petto'], g, fuori=(s, .1, 0))
    def giro(u, h, r, dentro, a0=-1.75, a1=1.75): return tubo([su(u + .02 * np.sin(a), a, h) for a in np.linspace(a0, a1, 15)], [.004] + [r] * 13 + [.004], [.003] + [.006] * 13 + [.003], n=6, passi=34, q=2, dentro=dentro, dorso=(0, 1, 0))
    c.metti(giro(.425, .030, .017, STOFFA), 'petto'); c.metti(giro(.47, .032, .015, RUGGINE), 'petto')
    b = np.array([-.196, .040, .075]); c.metti(maglia(b, (0, 1, .1), (0, 0, 1), .080, .080, .009, 2, 13, 7, RUGGINE), 'catena')
    for p, _ in catena([b + [0, -.036, 0], b + [-.004, -.12, .004], b + [.002, -.215, 0]], .048, .030, .0062, 2, (1, 0, 0), RUGGINE, 10, 5): c.metti(p, 'catena')
    for p, _ in catena([su(.12 + .02 * abs(a), a, .030) for a in np.linspace(-1.9, 1.9, 11)], .046, .030, .0062, 2, (0, 0, 1), RUGGINE, 8, 4): c.metti(p, 'bacino')
    return c


def quadri():
    L = 512; H = L // 2; y = np.linspace(1, 0, L)[:, None, None]; r = lambda n, z, gira=0, p=.75: ritaglio('harkul_' + n, z, gira, p)
    n = [rumore(L, k, 2110 + i, 4) for i, k in enumerate((5, 18))]
    p = cuci([r('pelle', 1.9), r('collo', 1.6)], L, 84, 28, 1); p = p * (1 - .42 * np.clip(np.abs(y - .5) * 2 - .45, 0, 1) ** 1.2); p = p * (1 + .10 * n[0] + .06 * n[1])[..., None]; p = mescola(p, (128, 62, 62), np.clip(n[0] * .9 - .25, 0, 1) * .35)
    g_ = p.mean(2, keepdims=True); p = (g_ + (p - g_) * .72) * .90 # la lanterna accende il rosa
    t = cuci(r('catrame', 1.7), L, 84, 28, 2) * .62; s = np.zeros((L, L, 3), 'f4'); s[:, :H] = cuci(np.clip(ritaglio('sodd_stoffa', 1.6) * np.array([1.05, 1., .88]), 0, 255), L, 72, 24, 3)[:, :H]; s[:, H:] = (cuci(r('ruggine', 1.5), L, 60, 20, 4) * .35 + ferro(2131, (78, 58, 48), (150, 78, 38), (128, 104, 88)) * .72)[:, H:]
    e = np.zeros((L, L, 3), 'f4') + (14, 8, 8); u = np.linspace(0, 1, H)[None, :, None]; e[:H, :H] = (np.array([150, 88, 78]) * (1 - u) + np.array([178, 132, 84]) * u) * (1 + .10 * n[1][:H, :H, None]); e[:H, H:] = np.array([128, 48, 46]) * (1 + .25 * n[1][:H, H:, None]); e[H:, H:] = (178, 116, 44); return [p, t, s, e]


if __name__ == '__main__': corpo().scrivi('harkul', quadri(), 2.4)
