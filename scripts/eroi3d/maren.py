"""Maren: veste lunga col cappuccio, mazza tenuta a due mani. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('maren', {'fronte': 180, 'retro': 165}, {'fronte': 930, 'retro': 930}); f = m.punto
# mazza e mani: fuori dalla sagoma e dalla stoffa
mazza = [(205, 545), (240, 440), (262, 335), (308, 262), (292, 190), (350, 168), (398, 235), (366, 282), (332, 300), (318, 400), (284, 480), (245, 552)]
m.togli('fronte', mazza, [(318, 290), (400, 290), (400, 500), (338, 500)]); m.togli('retro', [(285, 130), (400, 130), (400, 330), (285, 330)], [(300, 300), (400, 300), (400, 520), (312, 520)])
m.copri('fronte', mazza, -25, 250); m.copri('fronte', [(130, 425), (240, 435), (290, 445), (285, 510), (140, 505)], -20, 190); m.copri('retro', [(268, 290), (330, 290), (330, 480), (250, 480)], -70, 60)
su = lambda y: m.quota(y)
quote = [su(y) for y in (850, 825, 785, 730, 660, 590, 520, 460, 410, 360, 310, 270, 235, 205)]
veste = pesi_veste(su(430), su(520), su(880), su(250), manto=.35); m.veste('veste', m.sagoma(quote, .78, 1.07), 28, veste, orlo=.02, tappi=(True, False))
collo = lambda p: (lambda k: {**{a: b * (1 - k) for a, b in veste(p).items()}, 'testa': k})(morbido((p[2] - su(235)) / .07))
testa = m.sagoma([su(y) for y in (222, 190, 160, 130, 100, 70, 45, 22, 2)], 1.02, .97); testa[-1] = (*testa[-1][:3], .02, .02)
m.veste('cappuccio', testa, 20, collo, tappi=(False, True)); m.viso([(190, 0), (200, 40), (209, 71), (223, 98), (221, 116), (223, 147), (205, 190)], 62, 45)
# braccia
sD, gD, pD, mD = np.array((-.115, 0, su(275))), f(108, 432, -.165), f(215, 472, -.075), f(262, 470, -.03); sS, gS, pS, mS = np.array((.115, 0, su(275))), f(335, 402, .14), f(312, 385, .10), f(282, 368, .035)
def braccio(L, a, g, p, d, r, mano, lato):
    m.tubo('omero' + L, [a, a * .5 + g * .5, g], [.050, .056, .050], 9, fisso('braccio' + L), pitt=[(88, 300, 32), (102, 400, 32)])
    m.tubo('manica' + L, [g, g * .5 + p * .5, p], r, 9, pitt=[(112, 415, 42), (150, 452, 38), (205, 470, 25)], pesi=lambda q: (lambda k: {'braccio' + L: 1 - k, 'avamb' + L: k})(morbido(.5 + (np.dot(q - g, p - g) / np.dot(p - g, p - g)) * 1.5)))
    m.tubo('mano' + L, [p, p * .4 + d * .6, d], [.021, .031, .020], 8, fisso('mano' + L), pitt=mano)
braccio('D', sD, gD, pD, mD, [.050, .042, .027], [(225, 470, 24), (252, 468, 27), (274, 468, 20)], -1); braccio('S', sS, gS, pS, mS, [.048, .040, .027], [(318, 380, 22), (292, 372, 26), (268, 368, 20)], 1)
c0, c1, c2, c3 = f(222, 540, -.055), f(256, 455, -.02), f(290, 350, .03), f(322, 268, .07); t = f(345, 230, .09)
m.tubo('manico', [c0, c1, c2, c3, t], [.017, .013, .015, .016, .014], 7, fisso('manoD'), pitt=[(322, 268, 15), (300, 330, 13)])
def punte(u): return 1 + .55 * max(0, (max(abs(u @ np.array(d)) for d in [(1, 0, 0), (0, 1, 0), (0, 0, 1), (.577, .577, .577), (-.577, .577, .577), (.577, -.577, .577), (.577, .577, -.577)]) - .93) / .07)
m.palla('mazza', t, (.036,) * 3, fisso('manoD'), 8, 12, punte); m.diretto('fronte')
for s, L, x, y in ((-1, 'D', 178, 958), (1, 'S', 240, 935)):
    m.tubo('piede' + L, [(s * .042, .035, .03), (s * .044, -.03, .036), (s * .047, -.08, .030), (s * .049, -.112, .018)], [.032, .036, .034, .014], 9, fisso('gamba' + L), schiaccia=.85, pitt=[(128, 915, 26), (160, 935, 30), (192, 955, 26), (212, 965, 14)])
    m.tubo('gamba' + L, [(s * .042, .02, .03), (s * .044, .01, .16)], [.034, .04], 8, sfuma('gamba' + L, 'coscia' + L, .10, .2), pitt=[(130, 905, 20), (140, 880, 24)])
corpo(m, su(520), (0, 0, su(225)), (0, -.02, su(20)), (sD, sS), (gD, gS), (pD, pS), (mD, mS), su(720), vita=su(430))
m.arma['D'] = c3 - c1
m.finisci(moti_umano('fendente', 'D', .8, impugna=True), {'cappuccio': ('fronte', 125, 90, 22, 35), '*': ('retro', 170, 800, 90, 40)})
