"""Harkul: gigante curvo col grembiule, gancio nella destra. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('harkul', {'fronte': 180, 'retro': 175}, {'fronte': 930, 'retro': 930}); f = m.punto; su = m.quota
testa_f = [(185, 0), (345, 0), (345, 205), (225, 205), (200, 140), (175, 70)]; testa_r = [(185, 0), (360, 0), (360, 180), (300, 170), (250, 110), (185, 90)]
m.togli('fronte', testa_f); m.togli('retro', testa_r)
m.copri('fronte', [(0, 290), (118, 290), (120, 400), (135, 600), (145, 750), (45, 750), (40, 560), (0, 400)], 110, 30); m.copri('fronte', [(300, 290), (375, 290), (375, 610), (300, 610)], -90, 0); m.copri('retro', [(225, 280), (350, 280), (360, 600), (285, 600), (240, 430)], -100, 20)
quote = [su(y) for y in (735, 690, 640, 580, 520, 460, 410, 360, 310, 260, 210, 170, 135, 105)]
veste = pesi_veste(su(420), su(500), su(760), su(170), braccia=.2)
corpo_s = m.sagoma(quote, .80, 1.0, {('fronte', 'min'): lambda y: 70 if 250 < y < 480 else (40 if y >= 480 else 30), ('fronte', 'max'): lambda y: 302 if y > 230 else 330, ('retro', 'min'): lambda y: 48, ('retro', 'max'): lambda y: 262 if y > 270 else 300})
m.veste('veste', corpo_s, 26, veste, orlo=.045, tappi=(True, True))
c = np.array((0, -.145)); giro = [(su(215) - .02, .055, .02), (su(195), .068, .008), (su(165), .078, 0), (su(130), .083, 0), (su(95), .084, .002), (su(60), .080, .004), (su(32), .066, .006), (su(10), .040, .008), (su(2), .014, .01)]
m.veste('testa', [(0, c[1] + dy, z + .03, r, r * 1.1) for z, r, dy in giro], 22, fisso('testa'), tappi=(True, True)); m.viso([(280, 0), (292, 45), (314, 95), (320, 130), (310, 160), (300, 200)], 78, 50)
m.tubo('collo', [(0, -.03, su(170)), (0, -.13, su(150) + .02)], [.105, .072], 10, fisso('busto'), pitt=[(215, 215, 30), (240, 200, 30)])
for s in (-1, 1): m.tubo('orecchio', [(s * .080, -.135, su(100) + .035), (s * .100, -.122, su(85) + .035), (s * .122, -.105, su(66) + .035)], [.020, .016, .003], 6, fisso('testa'), schiaccia=.5, pitt=[(212, 108, 18), (200, 90, 14), (186, 68, 3)])
sD, gD, pD, mD = np.array((-.165, 0, su(190))), f(68, 385, -.205), f(76, 515, -.190), f(100, 595, -.172); sS, gS, pS, mS = np.array((.165, 0, su(190))), f(345, 380, .205), f(338, 510, .190), f(332, 585, .178)
piega = lambda L, g, p: lambda q: (lambda k: {'braccio' + L: 1 - k, 'avamb' + L: k})(morbido(.5 + np.dot(q - g, p - g) / np.dot(p - g, p - g) * 1.5))
for L, a, g, p, d in (('D', sD, gD, pD, mD), ('S', sS, gS, pS, mS)):
    m.tubo('omero' + L, [a * [.5, 1, 1] + (0, -.01, .055), a * [.85, 1, 1] + (0, 0, .025), a * .5 + g * .5, g * .92 + a * .08, g], [.030, .062, .066, .064, .050], 10, fisso('braccio' + L), pitt=[(130, 130, 24), (95, 175, 38), (82, 250, 42), (70, 335, 46), (70, 375, 38)])
    m.tubo('avambraccio' + L, [g, g * .5 + p * .5, p], [.044, .043, .032], 9, piega(L, g, p), pitt=[(64, 405, 20), (70, 460, 20), (82, 515, 17)])
    m.tubo('mano' + L, [p, p * .5 + d * .5, d, d + (0, -.01, -.03)], [.032, .046, .040, .016], 9, fisso('mano' + L), pitt=[(80, 520, 30), (85, 555, 34), (92, 585, 26), (105, 612, 14)])
gancio = [f(x, y, -.172) for x, y in ((104, 598), (110, 640), (120, 672), (126, 705), (112, 738), (84, 742), (62, 722), (56, 692))]
m.tubo('gancio', gancio, [.012, .014, .012, .016, .018, .016, .011, .003], 7, fisso('manoD'))
for s, L in ((-1, 'D'), (1, 'S')):
    m.tubo('stivale' + L, [(s * .062, .05, .032), (s * .064, -.03, .042), (s * .068, -.09, .034), (s * .072, -.14, .018)], [.036, .042, .038, .015], 9, fisso('gamba' + L), schiaccia=.85, pitt=[(100, 915, 24), (130, 935, 30), (165, 955, 28), (195, 970, 14)])
    m.tubo('gambale' + L, [(s * .062, .02, .03), (s * .063, .010, .10), (s * .064, .004, .18)], [.044, .056, .060], 9, fisso('gamba' + L), pitt=[(105, 895, 32), (95, 840, 40), (92, 780, 42)])
    m.tubo('braca' + L, [(s * .064, .004, .17), (s * .066, 0, .24), (s * .066, 0, .34)], [.061, .070, .074], 9, sfuma('gamba' + L, 'coscia' + L, .16, .23), pitt=[(92, 790, 42), (100, 745, 44)])
corpo(m, su(500), (0, -.08, su(170)), (0, -.16, su(20)), (sD, sS), (gD, gS), (pD, pS), (mD, mS), .20, vita=su(420), gambe_x=.064); m.luce = (38, .34, .75); m.capo = (-16, 0, 0); m.arma['D'] = gancio[3] - gancio[0]
moti = moti_umano('fendente', 'D', .85, testa=-4, china=.6)
m.finisci(moti, {'testa': ('retro', 262, 45, 30, 25), '*': ('retro', 150, 560, 60, 60)})
