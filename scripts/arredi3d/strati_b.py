"""Strati 7-12 (vedi strati.py per le regole d'uso)."""
import math, pezzi
from pezzi import *
from strati import strato, lastre, assito, roccioso, sparsi, zoccolo


# ================= 7. NORUUN — sala del silenzio: colonne fasciate, gong velati, teli =================
def fascia(M, r, z0, z1, pos=(0, 0), n=6):
    for i in range(n):
        z = z0 + (z1 - z0) * (i + .5) / n; h = (z1 - z0) / n
        tornio(M, [(r, -h * .55), (r * 1.07, 0), (r, h * .55)], (pos[0], pos[1], z), (M.r.uniform(-.14, .14), M.r.uniform(-.14, .14), 0), 10, M.r.choice(['stoffa', 'stoffa', 'stoffa2']), STOFFA, r * .03)


def gong(M, r, pos, rz=0, telo_=True):
    x, y, z = pos; w = r * 1.35; R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z')
    for sx in (-1, 1): trave(M, R @ Vector((sx * w, 0, 0)), R @ Vector((sx * w, 0, r * 2.9)), r * .2); box(M, (r * .3, r * 1.3, r * .16), R @ Vector((sx * w, 0, r * .08)), (0, 0, rz), 'legno', LEGNO)
    trave(M, R @ Vector((-w * 1.15, 0, r * 2.9)), R @ Vector((w * 1.15, 0, r * 2.9)), r * .22); c = R @ Vector((0, 0, r * 1.5)); e = (Matrix.Rotation(rz, 3, 'Z') @ Euler((math.pi / 2, 0, 0)).to_matrix()).to_euler()
    tornio(M, [(0, .02), (r * .25, .05), (r * .32, .02), (r * .85, .02), (r, -.03), (r, -.07), (0, -.07)][::-1], c, e, 18, 'ferro2', FERRO)
    for sx in (-1, 1): catena(M, R @ Vector((sx * r * .5, 0, r * 2.8)), R @ Vector((sx * r * .5, 0, r * 2.3)), 0)
    if telo_:
        telo(M, r * 1.9, r * 1.9, R @ Vector((0, -.12, r * 2.55)), rz, 'stoffa', 3, .3, .05, 10, 6)
        for k in (.32, .68): box(M, (r * 2.05, .22, .03), R @ Vector((0, -.04, r * 2.5 - r * 1.9 * k)), (0, M.r.uniform(-.3, .3), rz), 'corda', STOFFA)


@strato(6, 'Noruun')
def s6():
    L = []
    M = Modello('colonna_fasciata', 'blocco', 3, seme=1); zoccolo(M, .92, .92, .12, 'pietra'); cil(M, .27, .25, 1.1, (0, 0, .12), n=10, col='chiara'); fascia(M, .29, .2, 1.05); box(M, (.78, .78, .12), (0, 0, 1.24), col='chiara'); telo(M, .3, .5, (.1, -.32, .75), 0, 'stoffa', 1, .5, .03, 5, 4); L.append(M)
    M = Modello('gong_velato', 'blocco', 3, seme=2); zoccolo(M, .94, .7, .06); gong(M, .34, (0, 0, .06)); L.append(M)
    M = Modello('statua_velata', 'blocco', 2, seme=3); zoccolo(M, .8, .8, .16, 'pietra'); figura(M, 1.12, (0, 0, .16), 0, 'stoffa', True, STOFFA); fascia(M, .108, 1.13, 1.27, (0, -.03), 2); candele(M, (0, -.34, .16), 3, .16, (.04, .1)); L.append(M)
    M = Modello('paravento', 'blocco2', 3, seme=4); zoccolo(M, 1.94, .6, .06)
    for x in (-.92, -.3, .32, .92): trave(M, (x, .02, 0), (x, .02, 1.25), .08)
    trave(M, (-1, .02, 1.22), (1, .02, 1.22), .08)
    for i, x in enumerate((-.61, .01, .62)): telo(M, .56, 1.1, (x, -.02 + .04 * (i % 2), 1.2), 0, 'stoffa' if i != 1 else 'stoffa2', 2, .3, .045, 9, 6)
    candele(M, (.6, -.3, .06), 3, .1); L.append(M)
    M = Modello('banco_fasce', 'blocco2', 2, seme=5); box(M, (1.7, .62, .12), (0, 0, .5), col='pietra'); [box(M, (.2, .56, .46), (x, 0, .23), col='pietra2') for x in (-.62, .62)]; figura(M, 1.35, (-.72, 0, .66), 0, 'stoffa', True, STOFFA) if False else None
    tubo(M, [(-.75, 0, .7), (-.45, 0, .72), (.1, 0, .69), (.7, 0, .64)], [.09, .17, .15, .07], 10, 'stoffa', STOFFA, .05); roccia(M, (.2, .22, .22), (-.84, 0, .7), 2, .1, col='stoffa', tipo=STOFFA)
    for x in (-.4, -.05, .3): box(M, (.05, .36, .34), (x, 0, .69), (0, M.r.uniform(-.1, .1), 0), 'corda', STOFFA)
    telo(M, .7, .42, (.1, -.33, .55), 0, 'sangue2', 2, .4, .03, 8, 4); candele(M, (.0, .24, .56), 3, .15); L.append(M)
    M = Modello('fasce_a_terra', 'minuto', 3, seme=6); [tubo(M, [(M.r.uniform(-.3, .3), M.r.uniform(-.3, .3), .012) for _ in range(4)], [.03, .035, .03, .02], 4, 'stoffa', STOFFA) for _ in range(2)]; L.append(M)
    M = Modello('sassi', 'minuto', 2, seme=7); macerie(M, .3, 6, dim=(.04, .1)); L.append(M)
    M = Modello('cera', 'minuto', 2, seme=8); candele(M, (0, 0, 0), 4, .13, (.03, .09)); L.append(M)
    M = Modello('campanello_muto', 'minuto', 1, seme=9); tornio(M, [(.08, 0), (.075, .04), (.05, .1), (0, .12)], (0, 0, .07), (1.4, 0, .5), 10, 'ferro2', FERRO); box(M, (.2, .05, .05), (0, -.02, .07), (0, .2, .5), 'stoffa', STOFFA); L.append(M)
    M = Modello('colonnato', 'fondo', 3, 3.2, 10, scala_uv=.6)
    for x in (-1.35, 0, 1.35): zoccolo2 = box(M, (.8, .8, .2), (x, 0, .1), col='pietra'); cil(M, .29, .27, 2.7, (x, 0, .2), n=10, col='chiara'); fascia(M, .31, .5, 2.3, (x, 0), 9); box(M, (.85, .85, .16), (x, 0, 2.95), col='chiara')
    trave(M, (-1.8, 0, 3.12), (1.8, 0, 3.12), .24); telo(M, 1.0, 2.1, (-.68, .02, 3.0), 0, 'stoffa', 3, .3, .07, 10, 7); telo(M, 1.0, 1.7, (.68, .02, 3.0), 0, 'stoffa2', 3, .35, .07, 10, 7); box(M, (3.2, .06, 2.9), (0, .55, 1.45), col='nero', jit=0); L.append(M)
    M = Modello('grande_gong', 'fondo', 2, 2.6, 11, scala_uv=.6); zoccolo(M, 2.6, 1.1, .16); gong(M, .88, (0, 0, .16)); candele(M, (-.9, -.42, .16), 4, .16, (.08, .22)); candele(M, (.85, -.42, .16), 4, .16, (.08, .22)); L.append(M)
    M = Modello('statue', 'fondo', 1, 2.4, 12, scala_uv=.65); [(box(M, (.8, .8, .5), (x, 0, .25), col='pietra'), figura(M, 1.9, (x, 0, .5), 0, 'stoffa', True, STOFFA), fascia(M, .178, 2.14, 2.38, (x, -.05), 3)) for x in (-.7, .7)]; telo(M, 1.1, .8, (0, -.15, 1.7), 0, 'stoffa2', 2, .3, .06); L.append(M)
    M = Modello('panca', 'bordo', 2, 1.4, 13); box(M, (1.3, .36, .08), (0, 0, .34), col='pietra'); [box(M, (.14, .3, .3), (x, 0, .15), col='pietra2') for x in (-.45, .45)]; telo(M, .5, .3, (.1, -.19, .39), 0, 'stoffa', 2, .4, .03, 6, 3); L.append(M)
    M = Modello('fagotti', 'bordo', 3, 1.2, 14); [(tubo(M, [(-.45, y, .12), (-.2, y, .15), (.2, y, .14), (.5, y, .09)], [.07, .14, .13, .06], 8, 'stoffa', STOFFA, .06), [box(M, (.04, .3, .28), (x, y, .14), col='corda', tipo=STOFFA) for x in (-.15, .15)]) for y in (-.22, .16)]; macerie(M, .5, 5); L.append(M)
    M = Modello('macerie', 'bordo', 2, 1, 15); macerie(M, .65, 12, dim=(.1, .3)); L.append(M)
    M = Modello('ceri', 'luce', 1, seme=16); candele(M, (.33, .33, 0), 6, .11, (.08, .24)); L.append(M)
    M = Modello('orlo', 'pozza', 1, seme=17); macerie(M, .42, 5, dim=(.08, .16)); tubo(M, [(-.4, 0, .02), (-.1, .1, .04), (.2, -.1, .02), (.42, .05, .01)], .03, 4, 'stoffa', STOFFA); L.append(M)
    return dict(modelli=L, pavimento=lastre((.27, .262, .272), varia=.015, spezza=.12, seme=21))


# ================= 8. THESSALOR — grotta allagata: stalagmiti, mani, campana da palombaro, reti =================
def stalag(M, h, r, pos, n=7):
    x, y, z = pos; pr = []; k = 5
    for i in range(k + 1): q = i / k; pr.append((max(.006, r * (1 - q) ** .75 * (1 + .14 * (i % 2))), h * q))
    tornio(M, pr, (x, y, z - .03), (M.r.uniform(-.08, .08), M.r.uniform(-.08, .08), 0), n, 'pietra', PIETRA, r * .12)


def rete(M, p0, p1, h, n=7, m=4, cala=.3):
    A = curva(p0, p1, cala, n); griglia = [[a - Vector((0, 0, h * j / m)) + Vector((M.r.uniform(-.03, .03), M.r.uniform(-.03, .03), 0)) for a in A] for j in range(m + 1)]
    for r in griglia: tubo(M, r, .013, 3, 'corda', STOFFA, chiudi=False)
    for i in range(n + 1): tubo(M, [g[i] for g in griglia], .013, 3, 'corda', STOFFA, chiudi=False)


@strato(7, 'Thessalor')
def s7():
    L = []
    M = Modello('stalagmiti', 'blocco', 3, seme=1); roccia(M, (.95, .9, .4), (0, 0, .06), 2, .4); [stalag(M, h, r, p) for h, r, p in ((1.35, .22, (-.1, .1, .1)), (.85, .17, (.25, .15, .08)), (.7, .15, (.05, -.26, .08)), (.45, .12, (-.32, -.18, .08)))]; L.append(M)
    M = Modello('mani', 'blocco', 2, seme=2); roccia(M, (.95, .9, .55), (0, 0, .06), 3, .45, col='pietra2'); [mano(M, p, s, a, i, 'osso2') for p, s, a, i in (((-.1, .1, .25), .48, .2, .15), ((.25, -.05, .2), .38, -.6, .3), ((-.28, -.2, .18), .32, .9, .3), ((.1, .3, .2), .33, 2.5, .2))]; L.append(M)
    M = Modello('scafandro', 'blocco', 1, seme=3); zoccolo(M, .9, .9, .06); tornio(M, [(.36, 0), (.4, .1), (.4, .5), (.34, .72), (.2, .86), (.1, .9), (.1, .98), (0, 1.0)], (0, 0, .06), (.1, .08, 0), 14, 'ferro2', FERRO); [tornio(M, [(.09, 0), (.13, 0), (.13, .05), (.09, .05), (.08, .02)], (.37 * math.cos(a), .37 * math.sin(a), .5), (0, math.pi / 2, a), 10, 'ferro', FERRO) for a in (-1.57, -.3, 2.8)]; [cil(M, .03, .03, .04, (.41 * math.cos(a), .41 * math.sin(a), .19), n=5, col='ferro', tipo=FERRO) for a in [i * .628 for i in range(10)]]; L.append(M)
    M = Modello('barriera', 'blocco2', 3, seme=4); roccia(M, (1.1, .8, .5), (-.45, 0, .08), 3, .45); roccia(M, (1.0, .8, .45), (.45, 0, .06), 3, .45); [stalag(M, h, r, p) for h, r, p in ((1.3, .22, (-.6, .1, .1)), (.8, .17, (-.2, .0, .1)), (1.05, .2, (.3, .12, .1)), (.7, .16, (.7, -.05, .08)), (.5, .13, (-.05, -.25, .08)))]; rete(M, (-.6, -.05, .95), (.35, -.05, .85), .5, 7, 4, .12); L.append(M)
    M = Modello('barca', 'blocco2', 2, seme=5)
    for sy in (-1, 1):
        for j in range(3): tubo(M, [(-.95, 0, .42 + j * .06), (-.5, sy * (.24 + j * .05), .12 + j * .14), (.1, sy * (.3 + j * .05), .08 + j * .14), (.65, sy * (.22 + j * .05), .1 + j * .14), (.92, sy * .1, .2 + j * .1)], .055, 4, 'legno' if j % 2 else 'legno2')
    box(M, (1.3, .4, .06), (0, 0, .1), col='legno2', tipo=LEGNO); [asse(M, .14, .72, .04, (x, 0, .4)) for x in (-.3, .3)]; rete(M, (-.2, -.36, .52), (.7, -.34, .5), .42, 5, 3, .03); mano(M, (.1, .05, .15), .4, .3, -.2); L.append(M)
    M = Modello('conchiglie', 'minuto', 2, seme=6); [tornio(M, [(.0, .0), (.05, .015), (.035, .04), (.012, .07), (0, .08)], (M.r.uniform(-.25, .25), M.r.uniform(-.25, .25), .005), (M.r.uniform(-.8, .8), M.r.uniform(-.8, .8), 0), 7, 'osso', OSSO) for _ in range(6)]; L.append(M)
    M = Modello('sassi', 'minuto', 3, seme=7); macerie(M, .33, 7, dim=(.05, .14)); L.append(M)
    M = Modello('denti_di_roccia', 'minuto', 2, seme=8); [stalag(M, M.r.uniform(.08, .17), .05, (M.r.uniform(-.25, .25), M.r.uniform(-.25, .25), 0), 5) for _ in range(5)]; L.append(M)
    M = Modello('alghe', 'minuto', 2, seme=9); [tubo(M, [(0, 0, .01), (.2 * math.cos(a), .2 * math.sin(a), .025), (.38 * math.cos(a + .6), .38 * math.sin(a + .6), .008)], [.02, .022, .004], 4, 'muschio', STOFFA) for a in (0, 1.1, 2.4, 3.5, 5)]; L.append(M)
    for k in (0, 1):
        M = Modello('colonna_grotta' + str(k), 'fondo', 3, 2.4, 10 + k, scala_uv=.55); roccia(M, (2.2, 1.3, .9), (0, .2, .15), 3, .45)
        for h, r, p in ((3.6, .42, (-.55, .3, .1)), (2.5, .34, (.45, .35, .1)), (1.5, .26, (0, -.2, .1)), (1.1, .2, (.9, 0, .1)), (.8, .18, (-1.0, -.1, .05))): stalag(M, h * (1.12 if k else 1), r, p, 9)
        rete(M, (-.55, .1, 2.2), (.5, .15, 1.8), 1.0, 8, 5, .22); L.append(M)
    M = Modello('campana_palombaro', 'fondo', 1, 2.2, 12, scala_uv=.65); roccia(M, (2.1, 1.6, .7), (0, 0, .05), 3, .4); tornio(M, [(.78, 0), (.84, .15), (.84, 1.0), (.72, 1.45), (.42, 1.75), (.2, 1.82), (.2, 2.0), (0, 2.05)], (0, 0, .25), (.12, .2, 0), 16, 'ferro2', FERRO); [tornio(M, [(.2, 0), (.28, 0), (.28, .09), (.2, .09), (.18, .03)], (.80 * math.cos(a) + .1, .80 * math.sin(a), .95), (0, math.pi / 2, a), 12, 'ferro', FERRO) for a in (-2.3, -.9)]; [cil(M, .045, .045, .06, (.86 * math.cos(a) + .03, .86 * math.sin(a), .5), n=5, col='ferro', tipo=FERRO) for a in [i * .52 for i in range(12)]]; catena(M, (.35, 0, 2.2), (1.1, -.6, .3), .25); L.append(M)
    M = Modello('mani_giganti', 'fondo', 1, 2, 13, scala_uv=.65); roccia(M, (1.9, 1.3, .7), (0, .1, .05), 3, .45, col='pietra2'); mano(M, (-.45, .1, .2), 1.15, .2, .12); mano(M, (.45, 0, .15), .85, -.4, .2); mano(M, (.0, -.4, .15), .55, .1, .35); L.append(M)
    M = Modello('stalagmiti_basse', 'bordo', 3, 1.1, 14); [stalag(M, M.r.uniform(.25, .65), .14, (M.r.uniform(-.45, .45), M.r.uniform(-.45, .45), 0), 7) for _ in range(7)]; L.append(M)
    M = Modello('rocce', 'bordo', 2, 1.2, 15); roccia(M, (.95, .8, .5), (0, 0, .08), 3, .5); macerie(M, .65, 8, dim=(.1, .24)); L.append(M)
    M = Modello('rete_stesa', 'bordo', 1, 1.6, 16); [cil(M, .05, .04, .6, (x, 0, 0), n=6, col='legno', tipo=LEGNO) for x in (-.7, 0, .7)]; rete(M, (-.7, 0, .55), (.7, 0, .55), .42, 9, 3, .05); L.append(M)
    M = Modello('fungo_lume', 'luce', 1, seme=17); [(cil(M, .022, .016, h, (.33 + x, .33 + y, 0), n=6, col='osso', tipo=OSSO), tornio(M, [(.0, 0), (.075, .0), (.055, .045), (0, .065)], (.33 + x, .33 + y, h), n=8, col=(.6, .9, .75), tipo=LUCE)) for x, y, h in ((0, 0, .22), (.09, -.06, .14), (-.08, .05, .11), (-.02, -.11, .08))]; L.append(M)
    M = Modello('mano_acqua', 'pozza', 1, seme=18); mano(M, (0, 0, -.06), .3, .3, .25); L.append(M)
    return dict(modelli=L, pavimento=roccioso((.265, .272, .262), 70, 23, (.4, .9)))


# ================= 9. XHORNETH — ergastolo: celle, ceppi, patiboli, catene =================
@strato(8, 'Xhorneth')
def s8():
    L = []
    M = Modello('gabbia_uomo', 'blocco', 3, seme=1); zoccolo(M, .92, .92, .08); box(M, (.78, .78, .06), (0, 0, .11), col='ferro', tipo=FERRO); box(M, (.8, .8, .07), (0, 0, 1.22), col='ferro2', tipo=FERRO)
    for a in range(4): R = Matrix.Rotation(a * math.pi / 2, 3, 'Z'); sbarre(M, .74, 1.08, R @ Vector((0, -.37, .12)), a * math.pi / 2, .125, .016, storte=.02)
    teschio(M, (.05, .02, .14), .1, .5); osso(M, (-.2, .1, .16), (.1, .25, .16), .022); osso(M, (-.15, -.15, .16), (-.2, .2, .17), .022); L.append(M)
    M = Modello('ceppi', 'blocco', 2, seme=2); zoccolo(M, .94, .8, .14); [trave(M, (x, 0, .1), (x, 0, 1.15), .13) for x in (-.38, .38)]; box(M, (.9, .1, .2), (0, 0, .85), col='legno', tipo=LEGNO); box(M, (.9, .1, .2), (0, 0, 1.06), col='legno2', tipo=LEGNO); [cil(M, r, r, .13, (x, .065, .955), (math.pi / 2, 0, 0), 10, 'nero', LEGNO) for x, r in ((-.24, .05), (0, .09), (.24, .05))]; catena(M, (-.38, -.08, .7), (-.1, -.3, .16), .1); box(M, (.3, .22, .01), (.1, -.2, .145), (0, 0, .4), 'sangue', STOFFA); L.append(M)
    M = Modello('colonna_catene', 'blocco', 2, seme=3); zoccolo(M); conci(M, .56, 1.15, .56, (0, 0, .06), 0, .2, 'pietra', .1); [tornio(M, [(.29 * 1.41, -.03), (.31 * 1.41, 0), (.29 * 1.41, .03)], (0, 0, z), (0, 0, .785), 4, 'ferro2', FERRO) for z in (.4, .9)]; catena(M, (-.2, -.31, .9), (-.05, -.4, .1), .02); catena(M, (.2, -.31, .9), (.24, -.42, .1), .02); [tornio(M, [(.05, -.02), (.07, 0), (.05, .02)], p, (.3, 0, 0), 8, 'ferro', FERRO) for p in ((-.05, -.4, .08), (.24, -.42, .08))]; L.append(M)
    M = Modello('muro_cella', 'blocco2', 3, seme=4); zoccolo(M, 1.94, .8); conci(M, .5, 1.3, .44, (-.7, 0, .05), 0, .2, 'pietra', .15); conci(M, .5, 1.3, .44, (.7, 0, .05), 0, .2, 'pietra', .3); sbarre(M, .92, 1.15, (0, -.02, .06), 0, .13, .018); box(M, (1.2, .5, .14), (0, 0, 1.27), col='pietra'); box(M, (.16, .07, .2), (.28, -.05, .6), col='ferro', tipo=FERRO); macerie(M, .7, 6, (0, -.2, 0), (.06, .14)); L.append(M)
    M = Modello('tavolaccio', 'blocco2', 2, seme=5); [trave(M, (x, y, 0), (x, y, .6), .1) for x in (-.8, .8) for y in (-.25, .25)]; [asse(M, 1.85, .19, .06, (0, -.3 + i * .2, .62)) for i in range(4)]; ruota(M, .26, (-.98, 0, .62), (0, math.pi / 2, 0), .06, 6); [box(M, (.05, .8, .05), (x, 0, .67), col='ferro2', tipo=FERRO) for x in (-.5, .45)]; box(M, (.7, .4, .01), (.0, 0, .657), col='sangue', tipo=STOFFA); catena(M, (.6, -.2, .67), (.85, -.38, .1), .02); [box(M, (.3, .03, .02), (-.1 + i * .12, .1 * (i % 2), .67), (0, 0, .4 * i), 'ferro2', FERRO) for i in range(4)]; L.append(M)
    M = Modello('catene_a_terra', 'minuto', 3, seme=6); catena(M, (-.35, -.1, .015), (.0, .12, .015), 0); catena(M, (.0, .12, .015), (.32, -.12, .015), 0); tornio(M, [(.05, -.015), (.07, 0), (.05, .015)], (.36, -.15, .02), n=8, col='ferro', tipo=FERRO); L.append(M)
    M = Modello('ossa', 'minuto', 2, seme=7); teschio(M, (.05, .1, -.01), .075, 1); osso(M, (-.25, -.05, .02), (.0, -.18, .02), .018); osso(M, (-.2, .1, .02), (-.05, .2, .02), .015); L.append(M)
    M = Modello('sassi', 'minuto', 2, seme=8); macerie(M, .32, 7, dim=(.04, .12)); L.append(M)
    M = Modello('sangue', 'minuto', 1, seme=9); [cil(M, r, r, .006, (x, y, 0), n=11, col=(.20, .055, .06), tipo=STOFFA, jit=.012) for x, y, r in ((0, 0, .17), (.2, .08, .07), (.14, -.18, .05), (-.2, .13, .04))]; L.append(M)
    M = Modello('ballatoi', 'fondo', 3, 3.2, 10, scala_uv=.55); conci(M, 3.4, 3.4, .4, (0, .4, 0), 0, .28, 'pietra', .15)
    for piano in (0, 1):
        z = piano * 1.65
        for x in (-1.1, 0, 1.1): box(M, (.72, .06, 1.1), (x, .19, z + .62), col='nero', jit=0); sbarre(M, .7, 1.1, (x, .14, z + .07), 0, .14, .02, storte=.02); box(M, (.95, .12, .14), (x, .16, z + 1.24), col='chiara')
        if piano: box(M, (3.4, .6, .08), (0, -.1, z - .02), col='ferro', tipo=FERRO); sbarre(M, 3.4, .55, (0, -.38, z + .02), 0, .2, .014); [trave(M, (x, .2, z - .5), (x, -.35, z - .04), .06, 'ferro2') for x in (-1.5, -.5, .5, 1.5)]
    catena(M, (-.55, -.4, 2.1), (-.55, -.45, .7), 0); catena(M, (.55, -.4, 2.1), (.55, -.45, 1.0), 0); L.append(M)
    M = Modello('patibolo', 'fondo', 2, 2.2, 11, scala_uv=.65); [asse(M, 2.0, .22, .06, (0, -.6 + i * .24, .72), col='legno' if i % 2 else 'legno2') for i in range(6)]; [trave(M, (x, y, 0), (x, y, .7), .14) for x in (-.9, .9) for y in (-.55, .55)]; trave(M, (-.75, .3, .7), (-.75, .3, 2.9), .17); trave(M, (-.9, .3, 2.85), (.75, .3, 2.85), .16); trave(M, (-.75, .3, 2.2), (-.15, .3, 2.82), .1); [asse(M, .6, .2, .05, (.4, -.85 - i * .2, .58 - i * .2)) for i in range(3)]
    tubo(M, [(.45, .3, 2.8), (.45, .3, 1.95)], .025, 5, 'corda', STOFFA); tubo(M, [(.45 + .12 * math.sin(a), .3, 1.80 - .15 * math.cos(a) * -1) for a in [i * .628 for i in range(11)]], .025, 5, 'corda', STOFFA); L.append(M)
    M = Modello('gabbie_appese', 'fondo', 1, 2, 12, scala_uv=.65); trave(M, (-.9, 0, 0), (-.9, 0, 3.1), .2); trave(M, (-1.1, 0, 3.0), (1.0, 0, 3.0), .17); trave(M, (-.9, 0, 2.2), (-.2, 0, 2.95), .1); macerie(M, .8, 8, (-.6, 0, 0), (.12, .3))
    for x, z, r in ((-.1, 1.5, .26), (.7, 1.0, .3)):
        catena(M, (x, 0, 2.95), (x, 0, z + 1.05), 0)
        for q in (0, .5, 1): tornio(M, [(r, -.02), (r + .02, 0), (r, .02)], (x, 0, z + q * .8), n=10, col='ferro2', tipo=FERRO)
        for i in range(9): a = 6.283 * i / 9; tubo(M, [(x + r * math.cos(a), r * math.sin(a), z), (x + r * math.cos(a), r * math.sin(a), z + .8), (x, 0, z + 1.05)], .013, 4, 'ferro2', FERRO)
        cil(M, r, r, .03, (x, 0, z), n=10, col='ferro', tipo=FERRO); gabbia_toracica(M, (x, 0, z + .03), .42, 1); teschio(M, (x, -.05, z + .4), .09)
    L.append(M)
    M = Modello('cancello_basso', 'bordo', 2, 1.6, 13); sbarre(M, 1.4, .55, (0, 0, 0), 0, .14, .018, True, .03); [box(M, (.2, .2, .6), (x, 0, .3), col='pietra') for x in (-.75, .75)]; L.append(M)
    M = Modello('ossario', 'bordo', 2, 1, 14); [teschio(M, (M.r.uniform(-.35, .35), M.r.uniform(-.35, .35), 0), .1, M.r.uniform(0, 6)) for _ in range(5)]; [osso(M, (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5), .03), (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5), .06), .025) for _ in range(6)]; L.append(M)
    M = Modello('macerie', 'bordo', 2, 1, 15); macerie(M, .65, 12, dim=(.12, .34)); catena(M, (-.5, -.4, .02), (.5, .3, .1), .02); L.append(M)
    M = Modello('braciere', 'luce', 1, seme=16); [trave(M, (.34 + .1 * math.cos(a), .34 + .1 * math.sin(a), 0), (.34 + .05 * math.cos(a), .34 + .05 * math.sin(a), .22), .02, 'ferro2') for a in (0, 2.1, 4.2)]; tornio(M, [(.06, .2), (.12, .27), (.13, .3), (.1, .28), (0, .25)], (.34, .34, 0), n=10, col='ferro2', tipo=FERRO); [roccia(M, (.09, .09, .07), (.34 + .05 * math.cos(a), .34 + .05 * math.sin(a), .29), 1, .3, col=(1, .42, .2), tipo=LUCE) for a in (0, 1.6, 3.1, 4.7)]; L.append(M)
    M = Modello('grata', 'pozza', 1, seme=17); sbarre(M, .8, .8, (0, .4, .03), 0, .13, .018); M.v = [Vector((v.x, v.z - .4, .04 + (v.y - .4))) for v in M.v]; L.append(M)
    return dict(modelli=L, pavimento=lastre('pietra3', varia=.025, spezza=.3, extra=sparsi(2, lambda M, x, y: cil(M, .10, .10, .006, (x, y, 0), n=11, col='sangue2', tipo=STOFFA, jit=.02)), seme=31))


# ================= 10. AUMERIL — archivio dei nomi: scaffali, cariatidi, scrittoi, pile di libri =================
def scaffale(M, w, h, d, pos, rz=0, ripiani=4, pieno=.85, col='legno'):
    R = Matrix.Translation(pos) @ Matrix.Rotation(rz, 4, 'Z')
    for sx in (-1, 1): box(M, (.07, d, h), R @ Vector((sx * w / 2, 0, h / 2)), (0, 0, rz), col, LEGNO)
    box(M, (w, .03, h), R @ Vector((0, d / 2 - .02, h / 2)), (0, 0, rz), 'legno2', LEGNO); box(M, (w + .16, d + .08, .08), R @ Vector((0, 0, h + .02)), (0, 0, rz), col, LEGNO); box(M, (w + .1, d + .05, .1), R @ Vector((0, 0, .05)), (0, 0, rz), col, LEGNO)
    p = (h - .12) / ripiani
    for i in range(ripiani):
        z = .1 + i * p; box(M, (w, d - .02, .035), R @ Vector((0, 0, z)), (0, 0, rz), col, LEGNO); x = -w / 2 + .07
        while x < w / 2 - .1:
            sp = M.r.uniform(.045, .09); hh = p * M.r.uniform(.6, .84)
            if M.r.random() < pieno: box(M, (sp - .006, d * .72, hh), R @ Vector((x + sp / 2, -d * .1, z + .02 + hh / 2)), (0, M.r.choice([0, 0, 0, .12]), rz), (lambda c: M.q.choice(pezzi.RICCO.COPERTINE) if pezzi.RICCO and M.q.random() < .8 else c)(M.r.choice(['sangue2', 'legno2', 'pietra3', 'stoffa2', 'pietra2', 'stoffa'])), STOFFA, 0, .002)
            x += sp
    if pezzi.RICCO:      # sopra lo scaffale non resta una tavola nuda: libri stesi e carte
        for i in range(max(2, round(w * 3.2))): libro(M, R @ Vector((-w * .42 + w * .84 * (i + M.q.random()) / max(2, round(w * 3.2)), M.q.uniform(-.2, .2) * d, h + .085 + .02 * (i % 2))), rz + M.q.uniform(-.9, .9), (M.q.uniform(.17, .24), M.q.uniform(.12, .17), M.q.uniform(.035, .06)))


@strato(9, 'Aumeril')
def s9():
    L = []
    def pila(M, x, y, n, z=0):
        for i in range(n): libro(M, (x + M.r.uniform(-.02, .02), y + M.r.uniform(-.02, .02), z + .03 + i * .055), M.r.uniform(-.4, .4), (.25 - i * .006, .18, .05))
    M = Modello('scaffale', 'blocco', 3, seme=1); scaffale(M, .82, 1.2, .42, (0, .14, 0), 0, 3); pila(M, -.25, -.28, 4); pila(M, .2, -.3, 2); L.append(M)
    M = Modello('cariatide', 'blocco', 2, seme=2); box(M, (.8, .8, .26), (0, 0, .13), col='pietra'); figura(M, 1.05, (0, 0, .26), 0, 'chiara'); libro(M, (0, -.24, .88), 0, (.22, .17, .05), 'carta', (.7, 0, 0)); pila(M, .3, -.32, 2, .0) ; L.append(M)
    M = Modello('pile', 'blocco', 2, seme=3); zoccolo(M, .9, .9, .05); [pila(M, x, y, n, .05) for x, y, n in ((-.25, .2, 16), (.1, .24, 11), (.32, -.05, 14), (-.1, -.12, 8), (-.33, -.22, 5), (.2, -.33, 4))]; candele(M, (-.1, -.12, .52), 2, .04); L.append(M)
    M = Modello('scaffale_doppio', 'blocco2', 3, seme=4); scaffale(M, 1.75, 1.28, .44, (0, .12, 0), 0, 3); pila(M, -.6, -.28, 3); pila(M, .5, -.28, 5); L.append(M)
    M = Modello('scrittoio', 'blocco2', 2, seme=5); box(M, (1.7, .72, .08), (0, 0, .62), col='legno', tipo=LEGNO); [box(M, (.42, .62, .58), (x, 0, .3), col='legno2', tipo=LEGNO) for x in (-.58, .58)]; [box(M, (.34, .02, .15), (x, -.32, z), col='legno', tipo=LEGNO) for x in (-.58, .58) for z in (.16, .34, .5)]; pila(M, -.6, .1, 6, .66); pila(M, .65, .12, 4, .66); [box(M, (.2, .27, .02), (x, -.1, .68), (.05, a, 0), 'carta', STOFFA) for x, a in ((-.1, .1), (.1, -.1))]; candele(M, (.35, .2, .66), 3, .07); cil(M, .03, .04, .06, (.32, -.15, .66), n=7, col='ferro', tipo=FERRO); L.append(M)
    M = Modello('libri', 'minuto', 3, seme=6); [libro(M, (M.r.uniform(-.24, .24), M.r.uniform(-.24, .24), .025), M.r.uniform(0, 3), (.17, .12, .04)) for _ in range(5)]; L.append(M)
    M = Modello('fogli', 'minuto', 3, seme=7); [box(M, (.13, .18, .006), (M.r.uniform(-.28, .28), M.r.uniform(-.28, .28), .01 + .003 * i), (0, 0, M.r.uniform(0, 3)), 'carta', STOFFA, 0, .002) for i in range(8)]; L.append(M)
    M = Modello('rotoli', 'minuto', 1, seme=8); [cil(M, .03, .03, .24, (M.r.uniform(-.2, .2), M.r.uniform(-.2, .2), .03), (math.pi / 2, 0, M.r.uniform(0, 3)), 7, 'carta', STOFFA) for _ in range(5)]; L.append(M)
    M = Modello('sassi', 'minuto', 1, seme=9); macerie(M, .3, 6, dim=(.04, .1)); L.append(M)
    M = Modello('biblioteca', 'fondo', 3, 3.3, 10, scala_uv=.55); [scaffale(M, 1.35, 3.1, .5, (x, .2, 0), 0, 6, .9) for x in (-.95, .95)]; box(M, (.5, .55, .5), (0, .05, .25), col='pietra'); figura(M, 1.9, (0, .02, .5), 0, 'chiara'); box(M, (.62, .6, .16), (0, .1, 2.55), col='chiara'); conci(M, .5, .6, .4, (0, .2, 2.62), 0, .2, 'pietra', 0); box(M, (3.5, .62, .14), (0, .2, 3.25), col='pietra')
    trave(M, (1.0, -.65, 0), (1.05, -.1, 2.4), .06); trave(M, (1.35, -.65, 0), (1.4, -.1, 2.4), .06); [asse(M, .36, .06, .04, (1.19, -.6 + i * .075, .3 + i * .32)) for i in range(7)]; [pila(M, x, -.3, n) for x, n in ((-.6, 6), (-1.2, 4), (.4, 3))]; L.append(M)
    M = Modello('arco_archivio', 'fondo', 2, 2.8, 11, scala_uv=.6); arco(M, 1.5, 1.7, .6, (0, .1, 0), 0, 8, .26, 'chiara', .3); [figura(M, 1.3, (sx * 1.25, -.1, .4), 0, 'pietra') for sx in (-1, 1)]; [box(M, (.6, .6, .4), (sx * 1.25, -.1, .2), col='pietra2') for sx in (-1, 1)]; box(M, (1.5, .05, 2.6), (0, .4, 1.2), col='nero', jit=0); lanterna(M, (0, -.05, 1.6), 1.6); catena(M, (0, -.05, 2.75), (0, -.05, 1.95), 0); L.append(M)
    M = Modello('scaffale_caduto', 'fondo', 1, 2.4, 12, scala_uv=.65); T = Modello('t', 't', seme=4); scaffale(T, 1.5, 2.2, .45, (0, 0, 0), 0, 5, .6); M.innesta(T, (-.7, .2, .15), 0, 1, (0, .95, 0)); [libro(M, (M.r.uniform(-1, 1), M.r.uniform(-.8, .2), .03), M.r.uniform(0, 3), (.24, .17, .05)) for _ in range(16)]; roccia(M, (.7, .6, .7), (.7, .2, .2), 2, .4); L.append(M)
    M = Modello('pile_basse', 'bordo', 3, 1, 13); [pila(M, x, y, n) for x, y, n in ((-.3, .1, 7), (.1, .25, 4), (.3, -.15, 6), (-.1, -.3, 3))]; [libro(M, (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5), .03), M.r.uniform(0, 3)) for _ in range(5)]; L.append(M)
    M = Modello('leggio', 'bordo', 1, 1, 14); cil(M, .2, .16, .08, (0, 0, 0), n=8, col='pietra'); cil(M, .05, .05, .45, (0, 0, .08), n=8, col='legno', tipo=LEGNO); box(M, (.42, .32, .04), (0, 0, .56), (.5, 0, 0), 'legno', LEGNO); libro(M, (0, -.02, .6), 0, (.34, .24, .05), 'carta', (.5, 0, 0)); L.append(M)
    M = Modello('macerie', 'bordo', 2, 1, 15); macerie(M, .65, 11, dim=(.12, .32)); [libro(M, (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5), .05), M.r.uniform(0, 3)) for _ in range(4)]; L.append(M)
    M = Modello('ceri', 'luce', 1, seme=16); candele(M, (.33, .33, 0), 5, .1, (.08, .2)); L.append(M)
    M = Modello('orlo', 'pozza', 1, seme=17); macerie(M, .42, 4, dim=(.08, .16)); libro(M, (.1, -.1, .03), 1); libro(M, (-.2, .15, .03), 2); L.append(M)
    return dict(modelli=L, pavimento=lastre('pietra3', varia=.012, spezza=.22, extra=sparsi(12, lambda M, x, y: box(M, (.1, .14, .006), (x, y, .006), (0, 0, M.r.uniform(0, 3)), 'carta', STOFFA, 0, .003)), seme=41))


# ================= 11. DHURGAAL — la fossa: cumuli d'ossa, troni, relitti, lame piantate =================
def spada(M, pos, h=.8, incl=(0, 0), rz=0):
    m = _m(pos, (incl[0], incl[1], rz)); e = m.to_euler(); box(M, (.07, .016, h * .72), m @ Vector((0, 0, h * .36)), e, 'ferro2', FERRO); box(M, (.28, .04, .04), m @ Vector((0, 0, h * .73)), e, 'ferro', FERRO); box(M, (.035, .035, h * .2), m @ Vector((0, 0, h * .85)), e, 'stoffa2', STOFFA); roccia(M, (.06, .06, .06), m @ Vector((0, 0, h * .97)), 1, .1, col='ferro2', tipo=FERRO)


from pezzi import _m


def cumulo(M, w, h, pos=(0, 0, 0), teschi=8, ossa=14, s=.1):
    roccia(M, (w, w * .9, h * 1.5), (pos[0], pos[1], pos[2] + h * .15), 3, .45, col=(.30, .29, .27))
    def su(): a = M.r.uniform(0, 6.28); q = M.r.random() ** .6; return Vector((pos[0] + q * w * .47 * math.cos(a), pos[1] + q * w * .42 * math.sin(a), pos[2] + h * .86 * math.sqrt(max(0, 1 - q * q))))
    for _ in range(teschi): p = su(); teschio(M, p - Vector((0, 0, s * .5)), s * M.r.uniform(.85, 1.1), M.r.uniform(-1.2, 1.2), M.r.uniform(-.3, .3))
    for _ in range(ossa): p = su(); d = Vector((M.r.uniform(-1, 1), M.r.uniform(-1, 1), M.r.uniform(-.4, .5))).normalized() * s * 1.5; osso(M, p - d, p + d, s * .22)


@strato(10, 'Dhurgaal')
def s10():
    L = []
    M = Modello('cumulo', 'blocco', 3, seme=1); cumulo(M, .92, .75, teschi=9, ossa=14); spada(M, (.15, .1, .4), .85, (.2, -.25)); L.append(M)
    M = Modello('trono_rotto', 'blocco', 1, seme=2); zoccolo(M, .92, .92, .12, 'pietra'); box(M, (.7, .6, .34), (0, 0, .29), col='pietra'); box(M, (.7, .16, .85), (0, .25, .85), (-.05, 0, .0), 'chiara'); [box(M, (.13, .56, .26), (x, 0, .58), col='pietra') for x in (-.3, .3)]; [cil(M, .07, .01, .24, (x, .27, 1.25), n=4, col='pietra2') for x in (-.27, .27)]; teschio(M, (0, -.02, .46), .1, .2); osso(M, (-.3, -.4, .15), (.05, -.38, .15)); L.append(M)
    M = Modello('costole', 'blocco', 2, seme=3); roccia(M, (.9, .85, .35), (0, 0, .05), 2, .4, col='pietra2')
    for i, y in enumerate((-.28, -.05, .18, .38)):
        for sx in (-1, 1): k = 1 - .1 * abs(i - 1.3); tubo(M, [(sx * .12, y, .12), (sx * .4 * k, y + .02, .4), (sx * .36 * k, y + .04, .85 * k + .1), (sx * .08, y + .05, 1.12 * k + .05)], [.06, .055, .04, .008], 6, 'osso', OSSO)
    [roccia(M, (.17, .16, .16), (0, -.4 + i * .19, .17), 1, .2, col='osso2', tipo=OSSO) for i in range(5)]; L.append(M)
    M = Modello('barricata', 'blocco2', 3, seme=4); cumulo(M, 1.05, .5, (-.42, .08, 0), 6, 9); trave(M, (-.9, -.2, 0), (.35, .1, 1.05), .13); trave(M, (.9, -.25, 0), (-.05, .15, 1.0), .12); ruota(M, .38, (.55, -.05, .4), (1.25, .2, 0), .08); asse(M, 1.0, .2, .05, (.4, .25, .4), (.9, .15, 0)); spada(M, (.2, -.2, .0), .9, (.1, .35)); L.append(M)
    M = Modello('cumulo_grande', 'blocco2', 3, seme=5); cumulo(M, 1.1, .8, (-.38, .02, 0), 9, 12); cumulo(M, .95, .55, (.48, 0, 0), 6, 9); [spada(M, p, .8, i) for p, i in (((-.4, .1, .5), (.15, .2)), ((.5, .1, .25), (-.2, -.3)))]; teschio(M, (-.38, -.3, .3), .17, 0, .1, True); L.append(M)
    M = Modello('ossa', 'minuto', 3, seme=6); [osso(M, (x, y, .02), (x + .2 * math.cos(a), y + .2 * math.sin(a), .025), .018) for x, y, a in ((-.2, .1, .4), (.05, -.15, 2), (.1, .15, -.7), (-.15, -.2, .1))]; L.append(M)
    M = Modello('teschi', 'minuto', 2, seme=7); teschio(M, (-.1, .05, -.01), .08, .5); teschio(M, (.15, -.12, -.01), .07, -1); osso(M, (0, .2, .02), (.22, .15, .02), .016); L.append(M)
    M = Modello('lama', 'minuto', 1, seme=8); spada(M, (-.3, 0, .03), .65, (0, 1.53), .3); L.append(M)
    M = Modello('sassi', 'minuto', 2, seme=9); macerie(M, .32, 7, dim=(.05, .12)); L.append(M)
    M = Modello('trono', 'fondo', 1, 2.6, 10, scala_uv=.6); [box(M, (2.4 - i * .5, 1.7 - i * .35, .2), (0, -.05 + i * .1, .1 + i * .2), col='pietra' if i % 2 else 'pietra2') for i in range(3)]; box(M, (1.1, .8, .5), (0, .15, .85), col='pietra'); box(M, (1.15, .24, 2.0), (0, .5, 1.7), col='chiara'); [box(M, (.2, .8, .42), (x, .1, 1.2), col='pietra') for x in (-.52, .52)]; [(box(M, (.2, .28, 2.4), (x, .5, 1.8), col='pietra'), cil(M, .16, .01, .6, (x, .5, 3.0), n=4, col='pietra2')) for x in (-.66, .66)]; teschio(M, (0, .3, 2.45), .26, 0, 0, True); cumulo(M, 1.0, .4, (-1.1, -.5, 0), 6, 8); cumulo(M, .9, .35, (1.1, -.5, 0), 5, 7); L.append(M)
    M = Modello('montagna_ossa', 'fondo', 3, 2.6, 11, scala_uv=.55); cumulo(M, 2.6, 1.7, (0, .3, 0), 22, 26, .17); cumulo(M, 1.5, .7, (.7, -.4, 0), 9, 10, .13); [spada(M, p, 1.3, i) for p, i in (((-.4, .1, 1.3), (.15, .25)), ((.6, .3, 1.0), (-.1, -.3)), ((-.9, .0, .7), (.2, -.2)))]; trave(M, (-1.2, -.3, .1), (.2, .5, 2.5), .15); telo(M, .7, 1.0, (-.05, .28, 2.2), .3, 'sangue2', 2, .5, .06); L.append(M)
    M = Modello('gabbia_gigante', 'fondo', 2, 3, 12, scala_uv=.6)
    for i in range(6):
        y = -.1; x = -1.25 + i * .5; k = 1 - .13 * abs(i - 2.2)
        for sy in (-1, 1): tubo(M, [(x, .2 + sy * .1, .1), (x + .05, .2 + sy * .75 * k, .8 * k), (x + .12, .2 + sy * .7 * k, 1.8 * k), (x + .18, .2 + sy * .12, 2.5 * k)], [.13, .12, .09, .015], 7, 'osso', OSSO, .04)
        roccia(M, (.36, .34, .34), (x, .2, .2), 2, .25, col='osso2', tipo=OSSO)
    teschio(M, (1.6, -.1, .0), .5, .9); macerie(M, 1.3, 9, dim=(.1, .26)); L.append(M)
    M = Modello('relitto', 'bordo', 2, 1.4, 13); [trave(M, (M.r.uniform(-.7, .7), M.r.uniform(-.5, .5), .05), (M.r.uniform(-.7, .7), M.r.uniform(-.5, .5), M.r.uniform(.15, .5)), .1) for _ in range(6)]; ruota(M, .3, (.3, .1, .2), (.5, .2, 0), .07); L.append(M)
    M = Modello('cumulo_basso', 'bordo', 3, 1.1, 14); cumulo(M, 1.0, .4, teschi=8, ossa=10); L.append(M)
    M = Modello('macerie', 'bordo', 1, 1, 15); macerie(M, .65, 11, dim=(.12, .32)); L.append(M)
    M = Modello('teschio_lume', 'luce', 1, seme=16); teschio(M, (.33, .33, 0), .11, .4); candele(M, (.33, .33, .19), 1, .005, (.06, .08)); candele(M, (.22, .4, 0), 3, .06); L.append(M)
    M = Modello('ossa_melma', 'pozza', 1, seme=17); teschio(M, (.1, .05, -.06), .1, .4); mano(M, (-.18, -.1, -.05), .22, .3, .3); osso(M, (-.1, .25, .01), (.2, .2, .05), .02); L.append(M)
    return dict(modelli=L, pavimento=roccioso((.28, .278, .262), 60, 51, (.35, .8), sparsi(34, lambda M, x, y: osso(M, (x, y, -.01), (x + M.r.uniform(-.14, .14), y + M.r.uniform(-.14, .14), -.005), .013))))


# ================= 12. IL BARATRO — la gola: denti, carne pietrificata, vertebre, occhi, tentacoli =================
def occhio(M, pos, r, rz=0, rx=0):
    m = _m(pos, (rx, 0, rz)); roccia(M, (r * 2.7, r * 1.8, r * 2.3), m @ Vector((0, r * .5, 0)), 2, .25, (rx, 0, rz), 'carne', STOFFA); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r); M.agg(bm, m @ Matrix.Translation((0, -r * .25, 0)), (.50, .46, .41), OSSO)
    roccia(M, (r * 2.5, r * 1.7, r * 1.5), m @ Vector((0, -r * .45, r * .72)), 2, .15, (rx + .35, 0, rz), 'carne', STOFFA); roccia(M, (r * 2.4, r * 1.5, r * 1.1), m @ Vector((0, -r * .4, -r * .85)), 2, .15, (rx - .3, 0, rz), 'carne', STOFFA)
    e = m.to_euler(); box(M, (r * .28, r * .1, r * 1.15), m @ Vector((0, -r * 1.2, 0)), e, 'nero', OSSO, 0, 0); tornio(M, [(r * .62, 0), (r * .5, r * .12), (0, r * .16)], m @ Vector((0, -r * 1.06, 0)), (Matrix.Rotation(rz, 3, 'Z') @ Euler((math.pi / 2 + rx, 0, 0)).to_matrix()).to_euler(), 12, (.50, .17, .11), LUCE)


@strato(11, 'Il Baratro')
def s11():
    L = []; AMB = (1, .32, .16)
    M = Modello('denti', 'blocco', 3, seme=1, emette=AMB); roccia(M, (.95, .9, .5), (0, 0, .06), 3, .4, col='carne', tipo=STOFFA); [dente(M, p, h, r, i) for p, h, r, i in (((-.12, .12, .1), 1.3, .19, (.05, -.1)), ((.25, .1, .1), .9, .15, (0, .2)), ((.05, -.25, .08), .7, .13, (-.1, .05)), ((-.32, -.18, .08), .55, .11, (-.1, -.2)))]; L.append(M)
    M = Modello('occhio', 'blocco', 1, seme=2, emette=AMB); roccia(M, (.95, .9, .9), (0, .05, .25), 3, .45, col='carne', tipo=STOFFA); occhio(M, (0, -.22, .62), .24, 0, -.35); [tentacolo(M, (x, y, .3), .8, .07, 'carne', g, 6, 8, f) for x, y, g, f in ((-.32, .2, 1.4, 2), (.32, .22, -1.4, 1))]; L.append(M)
    M = Modello('tentacoli', 'blocco', 3, seme=3, emette=AMB); roccia(M, (.9, .85, .45), (0, 0, .05), 3, .45, col='pietra2'); [tentacolo(M, (x, y, .1), h, r, 'carne', g, 8, 11, f) for x, y, h, r, g, f in ((0, .05, 1.35, .15, 1.5, 0), (.25, -.1, .95, .11, -1.8, 2), (-.25, -.1, .85, .11, 1.8, 4), (-.05, -.3, .6, .08, 2, 5))]; L.append(M)
    M = Modello('mascella', 'blocco2', 3, seme=4, emette=AMB); tubo(M, [(-.95, .15, .1), (-.5, -.05, .26), (0, -.12, .3), (.5, -.05, .26), (.95, .15, .1)], [.14, .2, .22, .2, .14], 8, 'carne', STOFFA, .08); [dente(M, (-.8 + i * .2, .1 - .2 * math.cos((i - 4) * .35), .32), (.55, .8, .62, .95, .7, 1.0, .6, .85, .5)[i], .1, (0, (i - 4) * .04)) for i in range(9)]; macerie(M, .8, 5, (0, -.2, 0), (.07, .15)); L.append(M)
    M = Modello('vertebre', 'blocco2', 2, seme=5, emette=AMB); 
    for i in range(6): x = -.82 + i * .33; z = .26 + .14 * math.sin(i); cil(M, .17, .17, .24, (x - .12, 0, z), (0, math.pi / 2, .1 * (i % 2)), 9, 'osso2', OSSO, .015); dente(M, (x, .02, z + .08), .62, .07, (.12, .22)); [dente(M, (x, sy * .1, z), .34, .06, (-sy * 1.25, 0)) for sy in (-1, 1)]
    macerie(M, .8, 6, (0, 0, 0), (.07, .16)); L.append(M)
    M = Modello('dentini', 'minuto', 3, seme=6); [dente(M, (M.r.uniform(-.25, .25), M.r.uniform(-.25, .25), .02), M.r.uniform(.09, .18), .035, (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5))) for _ in range(5)]; L.append(M)
    M = Modello('vene', 'minuto', 1, seme=7); [tubo(M, [(0, 0, .015), (.17 * math.cos(a), .17 * math.sin(a), .035), (.32 * math.cos(a + .5), .32 * math.sin(a + .5), .02), (.45 * math.cos(a + .3), .45 * math.sin(a + .3), -.005)], [.032, .026, .016, .004], 5, 'sangue2', STOFFA, .1) for a in (0, 1.7, 3.9)]; L.append(M)
    M = Modello('sassi', 'minuto', 2, seme=8); macerie(M, .32, 7, dim=(.05, .13)); L.append(M)
    M = Modello('gola', 'fondo', 3, 3.2, 10, scala_uv=.55, emette=AMB); [roccia(M, (w, 1.1, h), (x, .4, z), 3, .5, col='carne', tipo=STOFFA) for x, z, w, h in ((-1.3, .9, 1.1, 3.0), (1.3, .9, 1.1, 3.0), (0, 2.7, 2.2, 1.2), (-.8, 2.2, 1.1, 1.4), (.8, 2.2, 1.1, 1.4))]; box(M, (2, .05, 2.4), (0, .55, 1.2), col='nero', jit=0)
    for i in range(7): x = -.9 + i * .3; dente(M, (x, -.05, 2.15 + .25 * math.cos((i - 3) * .5)), .75 if i % 2 else 1.05, .13, (math.pi, 0)); dente(M, (x, -.25, 0), .5 if i % 2 else .75, .13)
    L.append(M)
    M = Modello('zanne', 'fondo', 3, 2.6, 11, scala_uv=.55, emette=AMB); roccia(M, (2.5, 1.4, .8), (0, .2, .05), 3, .45, col='carne', tipo=STOFFA); [dente(M, p, h, r, i, 'osso', .35) for p, h, r, i in (((-.75, .2, .1), 3.0, .32, (0, .12)), ((.1, .35, .1), 2.3, .28, (0, -.05)), ((.8, .15, .1), 2.7, .3, (0, -.14)), ((-.3, -.3, .1), 1.2, .19, (-.1, 0)), ((.45, -.35, .1), 1.0, .17, (-.1, 0)))]; L.append(M)
    M = Modello('massa', 'fondo', 2, 2.6, 12, scala_uv=.6, emette=AMB); roccia(M, (2.4, 1.5, 2.6), (0, .4, .55), 4, .5, col='carne', tipo=STOFFA); occhio(M, (-.35, -.35, 1.25), .32, -.15, -.2); occhio(M, (.5, -.3, .8), .22, .3, -.1); occhio(M, (.35, -.1, 1.6), .16, .2, -.4); [tentacolo(M, (x, -.2, .2), h, .16, 'carne', g, 8, 12, f) for x, h, g, f in ((-1.0, 1.9, 1.4, 2), (1.05, 1.6, -1.5, 1), (0, 1.0, 1.8, 4.7))]; L.append(M)
    M = Modello('scala_di_pietra', 'fondo', 1, 2.2, 13, scala_uv=.65, emette=AMB); [box(M, (1.5, .4, .24 * (i + 1)), (0, -.7 + i * .32, .12 * (i + 1)), col='pietra' if i % 2 else 'pietra2') for i in range(7)]; [dente(M, (sx * .9, -.6 + i * .55, 0), 1.0 + i * .4, .15, (0, sx * -.08)) for sx in (-1, 1) for i in range(4)]; L.append(M)
    M = Modello('denti_bassi', 'bordo', 3, 1.1, 14); [dente(M, (.42 * math.cos(a), .42 * math.sin(a), 0), M.r.uniform(.3, .6), .11, (0, 0)) for a in (0, .9, 1.9, 2.8, 4, 5.2)]; L.append(M)
    M = Modello('tentacoli_bassi', 'bordo', 2, 1.1, 15); [tentacolo(M, (.3 * math.cos(a), .3 * math.sin(a), 0), .5, .08, 'carne', 1.8, 6, 8, a) for a in (0, 1.5, 3, 4.5)]; macerie(M, .55, 5); L.append(M)
    M = Modello('carne', 'bordo', 2, 1.2, 16); roccia(M, (1.0, .8, .45), (0, 0, .06), 3, .5, col='carne', tipo=STOFFA); [tubo(M, [(0, 0, .22), (.35 * math.cos(a), .35 * math.sin(a), .14), (.65 * math.cos(a + .3), .65 * math.sin(a + .3), 0)], [.07, .05, .01], 5, 'sangue', STOFFA, .1) for a in (0, 1.3, 2.6, 4.4)]; L.append(M)
    M = Modello('brace', 'luce', 1, seme=17, emette=AMB); [cristallo(M, (.33 + x, .33 + y, -.02), h, .04, (a, b), (.82, .30, .17)) for x, y, h, a, b in ((0, 0, .3, .1, 0), (.08, -.03, .2, -.3, .3), (-.08, .04, .18, .3, -.4), (0, -.1, .14, .5, .1))]; L.append(M)
    M = Modello('zanna', 'pozza', 1, seme=18); [dente(M, p, .42, .08, i) for p, i in (((-.36, -.3, -.02), (-.3, .3)), ((.36, -.28, -.02), (-.3, -.3)), ((.34, .34, -.02), (.3, -.3)), ((-.34, .34, -.02), (.3, .3)))]; L.append(M)
    return dict(modelli=L, pavimento=roccioso((.27, .235, .235), 60, 61, (.4, .95), sparsi(26, lambda M, x, y: tubo(M, [(x, y, -.03), (x + M.r.uniform(-.2, .2), y + M.r.uniform(-.2, .2), -.005), (x + M.r.uniform(-.4, .4), y + M.r.uniform(-.4, .4), -.03)], [.02, .022, .006], 5, 'sangue2', STOFFA))))
