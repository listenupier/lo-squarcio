"""Gruvar (l'unico mostro nato dal corpo di MakeHuman; gli altri usano creatura.py): corpo umano deformato fino a non esserlo piu', con teste, arti e pelli fatti in codice. Le descrizioni stanno in
   stile-v4/Prompt ChatGPT 3 v3. Uso: python3 mostri.py [nome] -> art/persona3d/{corpi/<nome>_m.bin, pelle/<nome>.webp, pezzi/<nome>_*}"""
import sys
import numpy as np
from scipy.spatial import cKDTree
import umano as U, corpi as C, immagini as I, nostri as N, drago as D, esporta as E, gruvar

J, O16, V = N.J, N.O16, N.PELLE
MOSTRI = {
    'gruvar': dict(metri=3.0, massa=.80, muscoli=1., vecchio=.3, statura=2.0, pugni=.55, det={'neck/neck-scale-horiz-incr': 1., 'torso/torso-vshape-incr': 1.},
                   lungo=dict(braccioD=1.34, avambD=1.36, manoD=2.7, braccioS=1.12, avambS=1.12, manoS=1.25, testa=1.22, busto=1.06, coscia=.66, gamba=.64, piede=1.3), grosso=dict(braccioD=1.62, avambD=2.05, braccioS=1.22, avambS=1.25, coscia=1.16, gamba=1.18, bacino=1.12, busto=1.50)),
}


def rigido(pz, dove, tre, pesi, quadro, via=()):
    P, UV, F = N.unisci(pz); idx = np.where(dove)[0]; t = idx[cKDTree(V[idx]).query(tre)[1]]; q = np.zeros((len(P), 16))
    for n, w in pesi.items(): q[:, O16[n]] = w
    return dict(R=np.tile(t, (len(P), 1)), W=np.tile([1 / 3] * 3, (len(P), 1)), O=P - V[t].mean(0), S=N.S, togli=set(via), UV=UV, F=F, foto=None, pesi=q, quadro=quadro)


PEZZI = {'gruvar': {'testa': (lambda: gruvar.testa(rigido), 512), 'catene': (gruvar.catene, 512), 'cinta': (gruvar.cinta, 256)}}
PELLE = {'gruvar': gruvar.carne}
if __name__ == '__main__':
    for nome in sys.argv[1:] or MOSTRI:
        r = MOSTRI[nome]; B, info = C.fai(nome, 'm', r); info['alto_casella'] = r['statura']; E.scrivi(f'corpi/{nome}_m.bin', dict(v=len(E.usati), **info), [np.round(B[E.usati] * 30000).astype('<i2')]); I.salva(PELLE[nome](), f'{E.FUORI}pelle/{nome}.webp', 86)
        E.PZ = {'corpo': E.Z.corpo()}
        for k, (f, lato) in PEZZI[nome].items(): n = f'{nome}_{k}'; N.NOSTRI[n] = (f, lato); E.PZ[n] = f(); print(E.un_pezzo(n))
