"""un corpo finito: dal popolo e dal genere ai punti in altezze del modello (piedi a -0,5, testa a +0,5) con le sue ossa"""
import numpy as np
import umano as U
from razze import RAZZE, DONNA
STATURA = dict(umano=1.24, nano=1.05, elfo=1.3, halfling=.93, tiefling=1.28, orco=1.34, gnomo=.9, dragonide=1.34, mezzelfo=1.27)
GAMBE_BORIN = .255


def muso(P, k=1.):
    """il viso del dragonide: naso e bocca si allungano in avanti e si abbassano, la fronte si schiaccia, gli zigomi si allargano"""
    c = P[:13380]; naso = c[np.argmax(np.where((c[:, 1] > U.giunto(P, 'neck03')[1] + .3) & (np.abs(c[:, 0]) < .15), c[:, 2], -9))].copy()
    occhi = U.giunto(P, 'eye.L'); sotto = np.clip((occhi[1] + .10 - P[:, 1]) / .45, 0, 1); sotto = sotto * sotto * (3 - 2 * sotto); collo = U.giunto(P, 'neck02')[1]; su = np.clip((P[:, 1] - collo + .1) / .5, 0, 1)
    avanti = np.clip((P[:, 2] - (naso[2] - 1.05)) / .95, 0, 1); avanti = avanti * avanti * (3 - 2 * avanti); largo = np.exp(-(P[:, 0] / .62) ** 4)
    w = sotto * avanti * largo * su * k; P = P.copy(); P[:, 2] += 1.05 * w; P[:, 1] += .10 * w + (naso[1] - P[:, 1]) * .16 * w; P[:, 0] *= 1 + .22 * w
    f = np.clip((P[:, 1] - occhi[1] - .15) / .8, 0, 1) * np.clip((P[:, 2] - occhi[2] + .9) / .9, 0, 1) * k; P[:, 2] -= .42 * f * f; P[:, 1] -= .30 * f
    return P


def fai(razza, sesso):
    r = RAZZE[razza]; f = sesso == 'f'; m = lambda k: r[k] + (DONNA[k] if f else 0)
    P = U.corpo(f, m('muscoli'), m('massa'), .5, r.get('vecchio', 0), r.get('popoli'), r['det'])
    if razza == 'dragonide': P = muso(P)
    P = U.proporzioni(P, r.get('lungo'), r.get('grosso'))
    P, presa = U.pugno(P)
    corpo = P[:13380]; giu, su = corpo[:, 1].min(), corpo[:, 1].max(); k = 1 / (su - giu); c = np.array([0, (su + giu) / 2, U.giunto(P, 'root')[2]])
    J = U.giunti16(P); q = lambda v: ((v - c) * k); Q = q(P); O = {n: q(J[n]) for n in U.OSSA16}
    gamba = np.linalg.norm(O['gambaD'] - O['cosciaD']) + np.linalg.norm(O['piedeD'] - O['gambaD'])
    mt = r['metri'] * (DONNA['metri'] if f else 1)
    t = lambda v: [round(float(x), 5) for x in v]
    info = dict(ossa={n: [U.PADRE[n], t(O[n])] for n in U.OSSA16}, gambe=round(float(gamba / GAMBE_BORIN), 4), presa={L: t(q(presa[L][0])) for L in 'DS'}, arma={L: [t(presa[L][1]), t(presa[L][2])] for L in 'DS'}, metri=round(mt, 3), alto_casella=STATURA[razza] * (.97 if f else 1))
    return Q, info
