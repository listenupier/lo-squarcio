"""Pip: halfling ladro, ricci, mantellina, pugnale al fianco che impugna quando colpisce. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('pip', {'fronte': 228, 'retro': 220}, {'fronte': 920, 'retro': 920}); f = m.punto; su = m.quota
m.togli('fronte', [(0, 395), (152, 395), (160, 480), (150, 640), (125, 760), (0, 830)], [(385, 330), (438, 330), (438, 720), (345, 720), (378, 560)]); m.togli('retro', [(318, 440), (428, 380), (428, 680), (345, 680), (330, 560)])
m.copri('fronte', [(332, 445), (372, 445), (380, 560), (326, 705), (300, 695), (314, 575), (298, 545)], -72, 10); m.copri('fronte', [(92, 600), (150, 600), (182, 700), (95, 700)], 60, 40)
quote = [su(y) for y in (672, 640, 600, 560, 520, 480, 440, 400, 360, 320, 285, 255, 228, 208)]
veste = pesi_veste(su(500), su(560), su(700), su(290)); collo = lambda p: (lambda k: {**{a: b * (1 - k) for a, b in veste(p).items()}, 'testa': k})(morbido((p[2] - su(225)) / .06))
corpo_s = m.sagoma(quote, .74, 1.0, {('fronte', 'min'): lambda y: 150 if y > 395 else 0, ('fronte', 'max'): lambda y: 378 if y > 330 else 999, ('retro', 'min'): lambda y: 120 if y > 380 else 0, ('retro', 'max'): lambda y: 338 if y > 380 else 999})
m.veste('veste', corpo_s, 26, collo, orlo=.02, tappi=(True, False))
testa = m.sagoma([su(y) for y in (222, 200, 175, 150, 120, 90, 60, 35, 15, 4)], 1.02, .92); testa[-1] = (*testa[-1][:3], .03, .03); m.veste('testa', testa, 22, collo, tappi=(False, True), forma=lambda a, z: 1 + (.03 * math.sin(7 * a + 40 * z) if z > su(120) else 0)); m.viso([(280, 60), (293, 104), (302, 122), (318, 153), (314, 178), (317, 210), (281, 231)], 88, 50)
pm = lambda p: (lambda k: {'manto': k, 'busto': 1 - k})(morbido((su(330) - p[2]) / .3) * .9)
m.veste('mantello', [(-.01, .055, su(790), .175, .13), (-.008, .05, su(700), .185, .135), (-.006, .042, su(600), .185, .135), (-.004, .034, su(500), .182, .130), (0, .024, su(400), .178, .126), (0, .014, su(320), .172, .122)], 22, pm, orlo=.06, apri=lambda z: 1.45, tappi=(False, False))
sD, gD, pD, mD = np.array((-.135, .005, su(345))), f(92, 512, -.185), f(118, 632, -.172), f(160, 696, -.150); sS, gS, pS, mS = np.array((.135, .005, su(345))), f(412, 440, .182), f(422, 548, .188), f(404, 622, .178)
piega = lambda L, g, p: lambda q: (lambda k: {'braccio' + L: 1 - k, 'avamb' + L: k})(morbido(.5 + np.dot(q - g, p - g) / np.dot(p - g, p - g) * 1.5))
for L, a, g, p, d in (('D', sD, gD, pD, mD), ('S', sS, gS, pS, mS)):
    m.tubo('omero' + L, [a, a * .5 + g * .5, g], [.052, .050, .043], 9, fisso('braccio' + L), pitt=[(135, 405, 30), (122, 490, 28)]); m.tubo('manica' + L, [g, g * .5 + p * .5, p], [.043, .038, .028], 9, piega(L, g, p), pitt=[(114, 505, 28), (116, 570, 27), (126, 630, 20)])
    m.tubo('mano' + L, [p, p * .5 + d * .5, d], [.022, .033, .017], 8, fisso('mano' + L), pitt=[(122, 632, 24), (142, 662, 34), (162, 692, 18)])
# il pugnale: uno nel fodero e uno in mano, se ne vede sempre uno solo
fod = [f(361, 452, .105), f(352, 505, .108), f(343, 545, .11), f(335, 600, .108), f(318, 690, .10)]; m.tubo('fodero', fod, [.013, .010, .020, .016, .004], 6, fisso('pugnale'), schiaccia=.6, pitt=[(361, 455, 13), (354, 505, 10), (345, 542, 28), (336, 600, 15), (316, 690, 4)])
imp = pD * .35 + mD * .65; av = np.array((.05, -.9, -.15)); av /= np.linalg.norm(av); m.tubo('lama', [imp - av * .05, imp + av * .03, imp + av * .045, imp + av * .06, imp + av * .19], [.012, .010, .026, .014, .002], 6, fisso('lama'), schiaccia=.5, pitt=[(361, 455, 13), (354, 505, 10), (345, 542, 28), (340, 575, 14), (316, 690, 4)])
for s, L in ((-1, 'D'), (1, 'S')):
    m.tubo('stivale' + L, [(s * .056, .045, .034), (s * .058, -.03, .044), (s * .062, -.08, .035), (s * .065, -.12, .020)], [.034, .042, .038, .016], 9, fisso('gamba' + L), schiaccia=.85, pitt=[(180, 905, 26), (205, 930, 32), (235, 952, 30), (262, 968, 14)])
    m.tubo('gambale' + L, [(s * .056, .02, .03), (s * .057, .010, .10), (s * .058, .004, .17)], [.038, .040, .046], 9, fisso('gamba' + L), pitt=[(185, 895, 30), (188, 850, 30), (180, 805, 36)])
    m.tubo('braca' + L, [(s * .058, .004, .15), (s * .060, 0, .22), (s * .060, 0, .33)], [.047, .062, .066], 9, sfuma('gamba' + L, 'coscia' + L, .14, .21), pitt=[(180, 800, 40), (175, 730, 48)])
corpo(m, su(570), (0, 0, su(225)), (0, -.02, su(20)), (sD, sS), (gD, gS), (pD, pS), (mD, mS), .18, vita=su(500), gambe_x=.058); m.osso('pugnale', 'bacino', fod[2], fod[4]); m.osso('lama', 'manoD', imp, imp + av * .1)
m.grandezze = {'pugnale': 1, 'lama': .01}; m.arma['D'] = av; moti = moti_umano('stoccata', 'D', 1., china=.6)
for nome in ('attacca', 'potere'):
    for t, q in moti[nome][3].items():
        if 0 < t < (30 if nome == 'attacca' else 36): q.update({'pugnale*': .01, 'lama*': 1})
m.capo = (6, 0, 0)
m.finisci(moti, {'testa': ('retro', 215, 140, 40, 30), '*': ('retro', 200, 560, 60, 40)})
