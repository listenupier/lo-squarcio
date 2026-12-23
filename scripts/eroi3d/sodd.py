"""Sodd: portatore piegato sotto i sacchi, colpisce caricando col corpo. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('sodd', {'fronte': 300, 'retro': 275}, {'fronte': 930, 'retro': 930}); f = m.punto; su = m.quota
m.copri('fronte', [(165, 400), (300, 370), (385, 340), (385, 420), (300, 440), (170, 470)], 40, 130); m.copri('fronte', [(440, 360), (515, 360), (515, 450), (440, 450)], -70, 40); m.copri('retro', [(360, 370), (520, 350), (520, 470), (360, 480)], -110, 190)
busto = [(0, 0, su(705), .150, .120), (0, 0, su(640), .140, .112), (0, 0, su(570), .130, .104), (0, -.005, su(510), .118, .096), (0, -.03, su(460), .125, .104), (0, -.07, su(400), .142, .115), (0, -.12, su(340), .150, .120), (0, -.17, su(290), .138, .110), (0, -.22, su(255), .095, .085)]
m.veste('veste', busto, 26, pesi_veste(su(480), su(550), su(720), su(280), braccia=0), orlo=.07, tappi=(True, True))
giro = [(.735, .070, .03), (.765, .080, .012), (.80, .086, .002), (.84, .088, 0), (.88, .086, .004), (.915, .074, .012), (.94, .052, .02), (.955, .018, .026)]
m.veste('testa', [(0, -.31 + dy, z, r, r * 1.1) for z, r, dy in giro], 20, fisso('testa'), tappi=(True, True)); m.viso([(500, 125), (520, 175), (524, 215), (530, 240), (518, 275), (506, 305)], 82, 50)
sacco = lambda p: {'busto': .55, 'manto': .45}; gonfio = lambda u: .92 + .16 * (abs(u[0]) ** 4 + abs(u[1]) ** 4 + abs(u[2]) ** 4)
m.palla('saccoalto', (0, -.10, .93), (.165, .150, .105), sacco, 9, 16, gonfio); m.palla('saccodietro', (-.01, .14, .81), (.190, .150, .125), sacco, 9, 16, gonfio); m.palla('saccobasso', (-.01, .20, .59), (.205, .150, .140), sacco, 9, 16, gonfio)
SACCHI = [((0, -.10, .93), (.165, .150, .105)), ((-.01, .14, .81), (.190, .150, .125)), ((-.01, .20, .59), (.205, .150, .140))]
def posata(q, giri=4):
    """la fune corre sulla pelle dei sacchi: i punti si infittiscono e chi sta vicino a un sacco ci si appoggia"""
    q = np.array(q, float); t = np.linspace(0, len(q) - 1, (len(q) - 1) * giri + 1); V = np.array([np.interp(t, range(len(q)), q[:, i]) for i in range(3)]).T
    for i, p in enumerate(V):
        K = [np.linalg.norm((p - c) / r) for c, r in SACCHI]; j = int(np.argmin(K))
        if K[j] < 1.35 and i < len(V) - giri: c, r = np.array(SACCHI[j][0]), np.array(SACCHI[j][1]); u = (p - c) / r / K[j]; V[i] = c + u * r * (.95 + .16 * (abs(u) ** 4).sum())
    return V
corda = lambda n, q, pesi, pitt: m.tubo(n, posata(q), .014, 5, pesi, pitt=pitt)
fune = [(258, 55, 13), (315, 120, 13), (342, 210, 13), (360, 320, 13)]
sD, gD, pD, mD = np.array((-.145, -.13, su(300))), f(178, 435, -.195), f(318, 392, -.100), f(372, 370, -.062); sS, gS, pS, mS = np.array((.145, -.13, su(300))), f(512, 440, .205), f(500, 412, .120), f(470, 388, .075)
for s, d in ((-1, mD), (1, mS)):
    corda('fune' + 'DxS'[s + 1], [(s * .10, .02, 1.035), (s * .125, -.12, 1.0), (s * .13, -.235, .90), (s * .10, -.262, .76), tuple(d + (0, -.004, .04)), tuple(d + (0, .01, -.05)), (s * .11, -.105, .47)], sacco, fune)
    corda('laccio' + 'DxS'[s + 1], [(s * .10, .02, 1.03), (s * .15, .12, .925), (s * .20, .17, .75), (s * .19, .10, .62), (s * .13, -.05, .49)], sacco, fune)
corda('cinghia', [(-.21, .10, .70), (-.16, .27, .70), (0, .345, .70), (.16, .27, .70), (.21, .10, .70)], sacco, fune)
piega = lambda L, g, p: lambda q: (lambda k: {'braccio' + L: 1 - k, 'avamb' + L: k})(morbido(.5 + np.dot(q - g, p - g) / np.dot(p - g, p - g) * 1.5))
for L, a, g, p, d in (('D', sD, gD, pD, mD), ('S', sS, gS, pS, mS)):
    m.tubo('omero' + L, [a, a * .5 + g * .5, g * .9 + a * .1, g], [.056, .062, .058, .046], 9, fisso('braccio' + L), pitt=[(250, 285, 36), (225, 340, 42), (190, 400, 36), (180, 425, 30)])
    m.tubo('avambraccio' + L, [g, g * .5 + p * .5, p], [.036, .035, .025], 9, piega(L, g, p), pitt=[(190, 440, 26), (250, 418, 26), (315, 392, 20)])
    m.tubo('mano' + L, [p, p * .4 + d * .6, d], [.025, .036, .022], 8, fisso('mano' + L), pitt=[(320, 390, 20), (350, 378, 30), (376, 372, 22)])
for s, L in ((-1, 'D'), (1, 'S')):
    m.tubo('stivale' + L, [(s * .058, .045, .032), (s * .060, -.03, .042), (s * .064, -.085, .034), (s * .067, -.13, .018)], [.033, .040, .036, .015], 9, fisso('gamba' + L), schiaccia=.85, pitt=[(245, 905, 24), (270, 930, 30), (305, 955, 28), (335, 970, 14)])
    m.tubo('gambale' + L, [(s * .058, .02, .03), (s * .058, .010, .11), (s * .058, .002, .19)], [.034, .036, .046], 9, fisso('gamba' + L), pitt=[(255, 885, 28), (250, 830, 28), (245, 790, 36)])
    m.tubo('braca' + L, [(s * .058, .002, .165), (s * .060, 0, .22), (s * .062, 0, .33)], [.052, .062, .066], 9, sfuma('gamba' + L, 'coscia' + L, .15, .22), pitt=[(245, 790, 40), (250, 725, 44)])
corpo(m, su(550), (0, -.20, su(290)), (0, -.33, .95), (sD, sS), (gD, gS), (pD, pS), (mD, mS), .19, vita=su(480), gambe_x=.058, manto=(0, .10, .72))
moti = moti_umano('fendente', 'D', .8, testa=-4, impugna=True); F = dict(testa=(-4, 0, 0)); piu = lambda **k: {**F, **k}
carica = dict(alza=(0, -.17, -.03), bacino=(9, 0, 6), busto=(12, 0, 8), testa=(-14, 0, -8), manto=(-7, 0, 0), cosciaD=(-34, 0, 0), gambaD=(26, 0, 0), cosciaS=(22, 0, 0), gambaS=(8, 0, 0))
moti['attacca'] = (30, 30, False, {0: F, 8: piu(alza=(0, .08, -.03), bacino=(-5, 0, -8), busto=(-8, 0, -10), testa=(6, 0, 10), manto=(6, 0, 0), cosciaD=(14, 0, 0), cosciaS=(-22, 0, 0), gambaS=(22, 0, 0)), 12: carica, 16: {**carica, 'alza': (0, -.18, -.035), 'manto': (9, 0, 0)}, 30: F})
moti['potere'] = (36, 24, False, {0: F, 9: piu(alza=(0, .02, -.07), bacino=(8, 0, 0), busto=(10, 0, 0), manto=(6, 0, 0), cosciaD=(-30, 0, 0), gambaD=(44, 0, 0), cosciaS=(-30, 0, 0), gambaS=(44, 0, 0)), 16: piu(alza=(0, 0, .07), busto=(-14, 0, 0), testa=(-10, 0, 0), manto=(-10, 0, 0)), 21: piu(alza=(0, -.02, -.05), busto=(12, 0, 0), manto=(12, 0, 0), cosciaD=(-22, 0, 0), gambaD=(34, 0, 0), cosciaS=(-22, 0, 0), gambaS=(34, 0, 0)), 36: F})
m.finisci(moti, {'testa': ('fronte', 440, 165, 25, 22), 'saccoalto': ('fronte', 225, 135, 45, 35), 'saccodietro': ('retro', 190, 140, 70, 40), 'saccobasso': ('retro', 150, 330, 80, 45), '*': ('retro', 230, 600, 70, 50)})
