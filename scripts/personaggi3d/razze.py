"""Com'e' fatto ogni popolo, a partire dal corpo unico. I numeri di forza (massa, muscoli) seguono js/ricetta3d.js."""
ORECCHIE = lambda k: {'ears/x-ear-shape-pointed': k, 'ears/x-ear-scale-vert-incr': .9 * k, 'ears/x-ear-rot-backward': .5 * k, 'ears/x-ear-wing-incr': .35 * k, 'ears/x-ear-trans-up': .3 * k}
RAZZE = {
    'umano': dict(metri=1.78, massa=.52, muscoli=.72, det={}),
    'mezzelfo': dict(metri=1.78, massa=.48, muscoli=.66, det={**ORECCHIE(.7), 'head/head-oval': .4, 'cheek/x-cheek-bones-incr': .3}),
    'elfo': dict(metri=1.82, massa=.36, muscoli=.62, det={**ORECCHIE(1.6), 'head/head-oval': .6, 'cheek/x-cheek-bones-incr': .7, 'chin/chin-width-decr': .5, 'nose/nose-scale-horiz-decr': .4, 'eyes/x-eye-corner2-up': .6}, lungo=dict(coscia=1.04, gamba=1.05, avamb=1.03), grosso=dict(busto=.96)),
    'nano': dict(metri=1.38, massa=.72, muscoli=.95, det={'nose/nose-scale-horiz-incr': .7, 'nose/nose-volume-incr': .5, 'forehead/forehead-trans-forward': .5, 'chin/chin-width-incr': .5, 'neck/neck-scale-horiz-incr': .6},
                 lungo=dict(coscia=.66, gamba=.64, piede=1.02, busto=.90, braccio=.82, avamb=.84, mano=1.10, testa=1.24), grosso=dict(coscia=1.08, gamba=1.10, busto=1.10, bacino=1.08, braccio=1.12, avamb=1.14)),
    'halfling': dict(metri=1.3, massa=.60, muscoli=.62, vecchio=.3, det={**ORECCHIE(.45), 'cheek/x-cheek-bones-incr': .6, 'chin/chin-prominent-incr': .4, 'nose/nose-scale-vert-incr': .3}, lungo=dict(coscia=.74, gamba=.74, piede=1.12, busto=.80, braccio=.76, avamb=.76, mano=1.0, testa=1.08), grosso=dict(coscia=.94, gamba=.94, busto=.92, bacino=.94, braccio=.92, avamb=.94)),
    'gnomo': dict(metri=1.28, massa=.46, muscoli=.45, vecchio=.35, det={**ORECCHIE(.9), 'nose/nose-scale-vert-incr': .7, 'nose/nose-scale-depth-incr': 1., 'nose/nose-volume-incr': .8, 'nose/nose-hump-incr': .5, 'chin/chin-prominent-incr': .4}, lungo=dict(coscia=.68, gamba=.70, piede=1.05, busto=.76, braccio=.74, avamb=.76, mano=1.02, testa=1.18), grosso=dict(coscia=.82, gamba=.82, busto=.82, bacino=.84, braccio=.78, avamb=.82)),
    'orco': dict(metri=1.98, massa=.66, muscoli=1., det={**ORECCHIE(.8), 'chin/chin-prominent-incr': .9, 'chin/chin-width-incr': .9, 'chin/chin-prognathism-incr': .8, 'forehead/forehead-trans-forward': .8, 'forehead/forehead-scale-vert-decr': .7, 'nose/nose-flaring-incr': .8, 'nose/nose-scale-horiz-incr': .9, 'nose/nose-scale-depth-decr': .5, 'nose/nose-compression-compress': .5, 'mouth/mouth-lowerlip-volume-incr': .7, 'mouth/mouth-scale-horiz-incr': .8, 'neck/neck-scale-horiz-incr': 1., 'torso/torso-vshape-incr': .7},
                 lungo=dict(busto=1.02, braccio=1.05, avamb=1.05, mano=1.12, piede=1.06, testa=.98), grosso=dict(busto=1.08, braccio=1.14, avamb=1.14, coscia=1.06, gamba=1.04)),
    'tiefling': dict(metri=1.80, massa=.44, muscoli=.68, det={**ORECCHIE(1.), 'cheek/x-cheek-bones-incr': .8, 'chin/chin-triangle': .5, 'eyebrows/eyebrows-angle-up': .7, 'nose/nose-scale-horiz-decr': .3}),
    'dragonide': dict(metri=1.96, massa=.62, muscoli=.95, det={'neck/neck-scale-horiz-incr': 1., 'neck/neck-scale-depth-incr': .8, 'torso/torso-vshape-incr': .5}, lungo=dict(busto=1.02, mano=1.10, piede=1.12, testa=1.02), grosso=dict(busto=1.08, braccio=1.10, avamb=1.10, coscia=1.06, gamba=1.04)),
    # secondo gruppo (28 dic): Goliath, Aasimar, Duergar
    'goliath': dict(metri=2.25, massa=.60, muscoli=1., det={'chin/chin-width-incr': .8, 'chin/chin-prominent-incr': .5, 'forehead/forehead-trans-forward': .5, 'cheek/x-cheek-bones-incr': .6, 'nose/nose-scale-horiz-incr': .3, 'neck/neck-scale-horiz-incr': 1., 'neck/neck-scale-depth-incr': .6, 'torso/torso-vshape-incr': .9},
                    lungo=dict(coscia=1.05, gamba=1.06, busto=1.04, braccio=1.05, avamb=1.05, mano=1.12, piede=1.05, testa=.94), grosso=dict(busto=1.10, braccio=1.16, avamb=1.16, coscia=1.08, gamba=1.06)),
    'aasimar': dict(metri=1.80, massa=.42, muscoli=.68, det={'head/head-oval': .5, 'cheek/x-cheek-bones-incr': .5, 'nose/nose-scale-horiz-decr': .3, 'chin/chin-width-decr': .2}),
    'duergar': dict(metri=1.36, massa=.56, muscoli=1., det={'nose/nose-scale-vert-incr': .5, 'nose/nose-hump-incr': .4, 'forehead/forehead-trans-forward': .7, 'cheek/x-cheek-bones-incr': .9, 'chin/chin-width-incr': .3, 'neck/neck-scale-horiz-incr': .5},
                    lungo=dict(coscia=.68, gamba=.66, piede=1.02, busto=.90, braccio=.86, avamb=.88, mano=1.12, testa=1.22), grosso=dict(coscia=1.0, gamba=1.02, busto=1.04, bacino=1.0, braccio=1.06, avamb=1.10)),
}
# sguardo da chi scende nel Baratro: palpebre basse, sopracciglia tirate giu', guance asciutte. Il viso di partenza e' quello stupito e liscio di un manichino
_E = 'expression/units/caucasian/'
for _n, (_giu, _occhi, _scavo) in dict(umano=(.55, .30, .5), mezzelfo=(.40, .22, .4), elfo=(.35, .25, .5), nano=(.75, .30, .1), halfling=(.40, .15, 0), gnomo=(.45, .15, .2), orco=(.95, .35, .2), tiefling=(.65, .32, .6), goliath=(.80, .32, .5), aasimar=(.30, .22, .45), duergar=(.90, .36, .9)).items():
    for _l in ('left', 'right'): RAZZE[_n]['det'].update({f'{_E}eyebrows-{_l}-down': _giu, f'{_E}eye-{_l}-slit': _occhi})
    RAZZE[_n]['det'].update({'cheek/x-cheek-volume-decr': _scavo, 'mouth/mouth-angles-down': .25})
# teste un poco piu' grandi del vero: dall'alto e da lontano il viso si deve trovare subito
for _n, _k in dict(umano=1.08, mezzelfo=1.08, elfo=1.08, tiefling=1.08, orco=1.05, aasimar=1.08).items(): RAZZE[_n]['lungo'] = {**RAZZE[_n].get('lungo', {}), 'testa': _k}
DONNA = dict(metri=.95, massa=-.04, muscoli=-.12)
