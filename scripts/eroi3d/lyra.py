"""Lyra: elfa maga, capelli lunghi, bastone nella sinistra. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('lyra', {'fronte': 150, 'retro': 135}, {'fronte': 925, 'retro': 925}); f = m.punto; su = m.quota
bastone = [(258, 0), (352, 0), (352, 115), (328, 330), (302, 480), (292, 700), (278, 950), (236, 950), (254, 700), (266, 450), (268, 300), (283, 200)]
m.togli('fronte', bastone, [(262, 240), (340, 240), (330, 330), (285, 400), (262, 400)]); m.togli('retro', [(240, 0), (352, 0), (352, 330), (318, 440), (228, 440), (262, 300)], [(262, 300), (345, 300), (302, 500), (288, 700), (265, 950), (228, 950), (236, 840), (256, 700)])
m.copri('fronte', bastone, -45, 0); m.copri('fronte', [(268, 235), (335, 240), (320, 340), (262, 395), (245, 350)], -40, 130)
m.copri('fronte', [(55, 425), (122, 408), (138, 540), (152, 640), (78, 612), (68, 500)], 85, 70); m.copri('retro', [(205, 440), (330, 280), (345, 240), (270, 240), (240, 330), (205, 390)], -110, 60)
quote = [su(y) for y in (850, 815, 770, 720, 660, 600, 540, 480, 430, 390, 350, 300, 260, 225, 195)]
veste = pesi_veste(su(400), su(500), su(870), su(240), manto=.35); collo = lambda p: (lambda k: {**{a: b * (1 - k) for a, b in veste(p).items()}, 'testa': k})(morbido((p[2] - su(215)) / .08) * (1 if p[1] < .03 else .8))
m.veste('veste', m.sagoma(quote, .74, 1.05), 28, collo, orlo=.03, tappi=(True, False))
testa = m.sagoma([su(y) for y in (200, 175, 150, 125, 100, 75, 50, 28, 10, 2)], .98, .92); testa[-1] = (*testa[-1][:3], .02, .02); m.veste('testa', testa, 22, collo, tappi=(False, True)); m.viso([(160, 2), (175, 17), (193, 44), (207, 65), (204, 81), (205, 104), (184, 147)], 68, 55)
for s in (-1, 1): m.tubo('orecchio', [f(132, 98, -.062) * [s, 1, 1], f(108, 96, -.078) * [s, 1, 1], f(80, 86, -.092) * [s, 1, 1]], [.014, .013, .003], 6, fisso('testa'), schiaccia=.5, pitt=[(130, 108, 14), (108, 98, 11), (80, 86, 4)])
sD, gD, pD, mD = np.array((-.105, .005, su(255))), f(86, 425, -.135), f(110, 552, -.118), f(130, 622, -.10); sS, gS, pS, mS = np.array((.10, 0, su(255))), f(262, 392, .135), f(303, 318, .12), f(303, 262, .112)
piega = lambda L, g, p: lambda q: (lambda k: {'braccio' + L: 1 - k, 'avamb' + L: k})(morbido(.5 + np.dot(q - g, p - g) / np.dot(p - g, p - g) * 1.5))
man = [(95, 440, 30), (98, 490, 25), (108, 548, 17)]
for L, a, g, p, d in (('D', sD, gD, pD, mD), ('S', sS, gS, pS, mS)):
    m.tubo('omero' + L, [a, a * .5 + g * .5, g], [.046, .046, .036], 9, fisso('braccio' + L), pitt=[(75, 300, 32), (80, 400, 32)]); m.tubo('manica' + L, [g, g * .5 + p * .5, p], [.036, .028, .019], 9, piega(L, g, p), pitt=man)
    m.tubo('mano' + L, [p, p * .5 + d * .5, d] if L == 'D' else [p, p * .35 + d * .65, d], [.016, .023, .010] if L == 'D' else [.018, .027, .018], 8, fisso('mano' + L), pitt=[(110, 552, 16), (120, 585, 23), (132, 620, 12)] if L == 'D' else [(296, 312, 18), (303, 285, 24), (303, 255, 18)])
asta = [f(255, 935, .07), f(272, 700, .085), f(284, 460, .10), f(293, 300, .11), f(303, 180, .115), f(300, 122, .115)]
m.tubo('asta', asta, [.010, .011, .012, .012, .013, .017], 7, fisso('manoS')); m.palla('gemma', f(309, 68, .115), (.034, .030, .058), fisso('manoS'), 7, 10); m.diretto('fronte')
for s, L in ((-1, 'D'), (1, 'S')):
    m.tubo('piede' + L, [(s * .042, .04, .03), (s * .044, -.03, .036), (s * .047, -.08, .029), (s * .05, -.118, .016)], [.030, .034, .032, .012], 9, fisso('gamba' + L), schiaccia=.85, pitt=[(100, 912, 24), (125, 935, 28), (160, 955, 26), (190, 970, 12)])
    m.tubo('gamba' + L, [(s * .042, .02, .03), (s * .044, .01, .16)], [.031, .036], 8, sfuma('gamba' + L, 'coscia' + L, .10, .2), pitt=[(105, 910, 18), (120, 888, 22)])
corpo(m, su(500), (0, 0, su(215)), (0, -.02, su(15)), (sD, sS), (gD, gS), (pD, pS), (mD, mS), su(720), vita=su(400)); m.arma['S'] = asta[4] - asta[2]
m.capo = (8, 0, 0)
m.finisci(moti_umano('bastone', 'S', .8, impugna='S', china=.45), {'testa': ('retro', 125, 90, 35, 40), '*': ('retro', 130, 640, 70, 40)})
