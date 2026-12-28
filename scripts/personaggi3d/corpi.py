"""un corpo finito: dal popolo e dal genere ai punti in altezze del modello (piedi a -0,5, testa a +0,5) con le sue ossa"""
import numpy as np
import umano as U
from razze import RAZZE, DONNA
STATURA = dict(umano=1.24, nano=1.05, elfo=1.3, halfling=.93, tiefling=1.28, orco=1.34, gnomo=.9, dragonide=1.34, mezzelfo=1.27, goliath=1.55, aasimar=1.28, duergar=1.04, goblin=.96, hobgoblin=1.28, changeling=1.24, ferrato=1.4, bugbear=1.5, lucertola=1.3, coboldo=.94, kenku=1.16, tabaxi=1.26)
GAMBE_BORIN = .255


def fai(razza, sesso, r=None):
    r = r or RAZZE[razza]; f = sesso == 'f'; m = lambda k: r[k] + (DONNA[k] if f else 0)
    P = U.corpo(f, m('muscoli'), m('massa'), .5, r.get('vecchio', 0), r.get('popoli'), r['det'])
    if 'punte' in r: P = U.punte(P, *r['punte'])
    P = U.proporzioni(P, r.get('lungo'), r.get('grosso'))
    P, presa = U.pugno(P, r.get('pugni', 1.))
    corpo = P[:13380]; giu, su = corpo[:, 1].min(), corpo[:, 1].max(); k = 1 / (su - giu); c = np.array([0, (su + giu) / 2, U.giunto(P, 'root')[2]])
    J = U.giunti16(P); q = lambda v: ((v - c) * k); Q = q(P); O = {n: q(J[n]) for n in U.OSSA16}
    gamba = np.linalg.norm(O['gambaD'] - O['cosciaD']) + np.linalg.norm(O['piedeD'] - O['gambaD'])
    mt = r['metri'] * (DONNA['metri'] if f else 1)
    t = lambda v: [round(float(x), 5) for x in v]
    info = dict(ossa={n: [U.PADRE[n], t(O[n])] for n in U.OSSA16}, gambe=round(float(gamba / GAMBE_BORIN), 4), presa={L: t(q(presa[L][0])) for L in 'DS'}, arma={L: [t(presa[L][1]), t(presa[L][2])] for L in 'DS'}, metri=round(mt, 3), alto_casella=STATURA.get(razza, 1.3) * (.97 if f else 1))
    return Q, info
