"""I 12 strati: per ognuno i modelli e il pavimento. Temi presi dagli sfondi già nel gioco (art/sfondo_NN.webp).
uso: blocco (casella piena, copertura) · blocco2 (due caselle piene affiancate, lungo x) · minuto (a terra, piatto, si cammina)
     pozza (nella casella pericolosa) · fondo (scenario alto attorno al tabellone) · bordo (scenario basso) · luce"""
import math
from pezzi import *

STRATI = {}


def strato(i, nome):
    def d(f): STRATI[i] = lambda: dict(nome=nome, **f()); return f
    return d


# ---------- pavimenti (mattone ripetibile di 4x4 caselle, origine nell'angolo) ----------
def lastre(col='pietra3', varia=.03, spezza=.3, extra=None, seme=1, base='nero'):
    def f():
        M = Modello('pav', 'pav', seme=seme); box(M, (4, 4, .1), (2, 2, -.12), col=base, jit=0)
        for x in range(4):
            for y in range(4):
                q = M.r.random(); pezzi = [(0, 0, 1, 1)]
                if q < spezza * .5: pezzi = [(0, 0, 1, .5), (0, .5, .5, .5), (.5, .5, .5, .5)]
                elif q < spezza * .8: pezzi = [(0, 0, .6, 1), (.6, 0, .4, .55), (.6, .55, .4, .45)]
                elif q < spezza: pezzi = [(0, 0, .5, .5), (.5, 0, .5, .5), (0, .5, 1, .5)]
                for a, b, w, h in pezzi:
                    box(M, (w - (.035 if w == 1 else .022), h - (.035 if h == 1 else .022), .1), (x + a + w / 2, y + b + h / 2, -.05 + M.r.uniform(-varia, 0)), (M.r.uniform(-.012, .012), M.r.uniform(-.012, .012), 0), col, jit=.012)
        if extra: extra(M)
        return M
    return f


def assito(col='legno2', seme=2, extra=None, w=.25):
    def f():
        M = Modello('pav', 'pav', seme=seme); box(M, (4, 4, .1), (2, 2, -.2), col='nero', jit=0); n = round(4 / w)
        for i in range(n):
            y = (i + .5) * w; o = M.r.choice([0, 1, 2, 3])
            for k in range(2): asse(M, 2 - .02, w - .025, .05, ((o + k * 2 + 1) % 4 if (o + k * 2 + 1) % 4 else 4, y, -.03 + M.r.uniform(-.02, 0)), (M.r.uniform(-.015, .015), 0, 0), col); 
        if extra: extra(M)
        return M
    return f


def roccioso(col='pietra3', n=90, seme=3, dim=(.3, .75), extra=None, tipo=PIETRA):
    def f():
        M = Modello('pav', 'pav', seme=seme); box(M, (4, 4, .1), (2, 2, -.13), col=col, jit=0)
        for i in range(n):
            s = M.r.uniform(*dim); roccia(M, (s, s * M.r.uniform(.6, 1), .16), (M.r.uniform(0, 4), M.r.uniform(0, 4), -.10 + M.r.uniform(0, .025)), 2, .45, col=col, tipo=tipo)
        if extra: extra(M)
        return M
    return f


def sparsi(n, fa):
    def f(M):
        for _ in range(n): fa(M, M.r.uniform(.2, 3.8), M.r.uniform(.2, 3.8))
    return f


def zoccolo(M, w=.96, d=.96, h=.07, col='pietra2'): box(M, (w, d, h), (0, 0, h / 2), col=col, jit=.01)


# ================= 1. HALDRIM — fondaco sul ciglio: archi, casse, ganci, corde =================
@strato(0, 'Haldrim')
def s0():
    L = []
    M = Modello('casse', 'blocco', 3, seme=1); cassa(M, (.56, .5, .46), (-.17, .16, 0), .08); cassa(M, (.42, .42, .4), (.25, -.18, 0), -.2); cassa(M, (.4, .36, .34), (-.12, .15, .48), .35, 'legno2'); barile(M, .17, .44, (.29, .27, 0)); asse(M, .7, pos=(-.15, -.33, .04), rot=(0, .06, .3)); L.append(M)
    M = Modello('barili', 'blocco', 2, seme=2)
    for x, y in ((-.23, .2), (.23, .22), (-.02, -.2)): barile(M, .22, .56, (x, y, 0), (0, 0, M.r.uniform(0, 3)))
    barile(M, .19, .5, (.0, .1, .56), (0, 0, 1)); sacco(M, .13, .24, (.33, -.24, 0)); L.append(M)
    M = Modello('pilastro', 'blocco', 2, seme=3); zoccolo(M); conci(M, .62, .95, .62, (0, 0, .06), 0, .2, 'pietra', .12); box(M, (.74, .74, .1), (0, 0, 1.0)); catena(M, (-.3, -.33, .9), (.3, -.33, .9), .28); tubo(M, [(.0, -.34, .62), (0, -.36, .5), (.05, -.38, .44), (.09, -.36, .5)], .018, 5, 'ferro2', FERRO); macerie(M, .42, 5); L.append(M)
    M = Modello('casse_lunghe', 'blocco2', 3, seme=4); cassa(M, (.8, .6, .5), (-.52, .06, 0), .04); cassa(M, (.62, .55, .42), (.28, .12, 0), -.1, 'legno2', True); cassa(M, (.56, .46, .36), (-.42, .08, .52), -.25); barile(M, .2, .5, (.75, -.05, 0)); barile(M, .2, .52, (.2, -.3, .2), (math.pi / 2, 0, 1.4)); corda(M, (-.9, -.28, .5), (-.1, -.28, .5), .12); L.append(M)
    M = Modello('muro_rotto', 'blocco2', 2, seme=5); zoccolo(M, 1.94); conci(M, 1.8, 1.25, .5, (0, .1, .05), 0, .19, 'pietra', .5); macerie(M, .8, 9, (0, -.15, 0)); asse(M, .9, pos=(.3, -.3, .3), rot=(.2, .7, .3)); L.append(M)
    # a terra
    M = Modello('assi_sparse', 'minuto', 2, seme=6); asse(M, .62, .12, pos=(.05, .1, .02), rot=(0, 0, .4)); asse(M, .5, .1, pos=(-.1, -.12, .035), rot=(0, .03, -.5), col='legno2'); L.append(M)
    M = Modello('corda_a_terra', 'minuto', 1, seme=7); tubo(M, [(.26 * (1 - i / 60) * math.cos(i * .55), .26 * (1 - i / 60) * math.sin(i * .55), .02 + .03 * (i // 12) * .5) for i in range(36)], .018, 4, 'corda', STOFFA); L.append(M)
    M = Modello('ghiaia', 'minuto', 3, seme=8); macerie(M, .34, 8, dim=(.04, .12)); L.append(M)
    M = Modello('gancio', 'minuto', 1, seme=9); tubo(M, [(-.2, 0, .02), (.05, .02, .02), (.16, .08, .02), (.14, .18, .02), (.05, .17, .03)], [.02, .02, .02, .018, .004], 5, 'ferro2', FERRO); catena(M, (-.2, 0, .02), (-.36, .2, .02), 0); L.append(M)
    # scenario
    M = Modello('arcata', 'fondo', 3, 3, 10, scala_uv=.6)
    conci(M, 3.6, 3.3, .5, (0, .3, 0), 0, .27, 'pietra', .28, [(-.95, .95, 0, 2.15)]); arco(M, 1.9, 1.45, .62, (0, .26, 0), 0, 8, .26, 'chiara', .3); box(M, (1.8, .05, 2.2), (0, .5, 1.1), col='nero', jit=0)
    lanterna(M, (-1.35, -.12, 1.5), 1.5); box(M, (.05, .3, .05), (-1.35, .0, 1.86), col='ferro', tipo=FERRO); catena(M, (-.5, .0, 2.35), (-.5, -.05, 1.1), 0); catena(M, (.35, .0, 2.35), (.35, -.05, 1.4), 0); macerie(M, 1.5, 14, (0, -.1, 0), (.1, .3)); L.append(M)
    M = Modello('gru', 'fondo', 2, 2, 11, scala_uv=.7); zoccolo(M, 1.5, 1.5, .16); trave(M, (0, 0, .1), (0, 0, 2.9), .2); trave(M, (0, .1, 2.7), (0, -1.5, 3.3), .15); trave(M, (0, 0, 1.6), (0, -.95, 3.0), .1); ruota(M, .5, (.22, 0, .8), (0, math.pi / 2, 0), .1); ruota(M, .16, (0, -1.4, 3.18), (0, math.pi / 2, 0), .08, 4)
    for a in (0, 1.57, 3.14, 4.71): trave(M, (.65 * math.cos(a), .65 * math.sin(a), .1), (0, 0, .95), .1)
    tubo(M, [(0, -1.5, 3.2), (0, -1.5, 1.5)], .025, 4, 'corda', STOFFA); cassa(M, (.6, .55, .5), (0, -1.5, .92), .5); L.append(M)
    M = Modello('catasta', 'fondo', 2, 2, 12, scala_uv=.7)
    for p, d, z in (((-.7, .3, 0), (.9, .8, .8), .05), ((.25, .4, 0), (.8, .75, .65), -.1), ((-.5, .35, .82), (.75, .7, .6), .2), ((.95, .1, 0), (.55, .5, .5), .4), ((.2, .35, .67), (.6, .55, .5), -.2), ((-.45, .3, 1.44), (.5, .45, .45), .5)): cassa(M, d, p, z, M.r.choice(['legno', 'legno2']))
    barile(M, .28, .7, (-.2, -.5, 0)); barile(M, .28, .7, (-1.05, -.45, 0)); barile(M, .26, .66, (.5, -.45, .26), (math.pi / 2, 0, .6)); L.append(M)
    M = Modello('passerella', 'bordo', 2, 2, 13, scala_uv=.7)
    for i in range(9): asse(M, 1.1, .2, .05, (M.r.uniform(-.05, .05), -.95 + i * .23, .22 + M.r.uniform(-.02, .02)), (0, M.r.uniform(-.04, .04), M.r.uniform(-.05, .05)), M.r.choice(['legno', 'legno2']))
    for x in (-.5, .5):
        for y in (-.9, .0, .85): cil(M, .07, .06, .62, (x, y, 0), col='legno', tipo=LEGNO, n=7)
        corda(M, (x, -.9, .58), (x, 0, .58), .12); corda(M, (x, 0, .58), (x, .85, .58), .12)
    L.append(M)
    M = Modello('barili_bassi', 'bordo', 2, 1, 14); barile(M, .22, .56, (0, 0, 0)); barile(M, .22, .56, (.45, .1, .22), (math.pi / 2, 0, .7)); sacco(M, .18, .32, (-.4, .12, 0)); macerie(M, .6, 5); L.append(M)
    M = Modello('macerie_grandi', 'bordo', 3, 1, 15); macerie(M, .7, 14, dim=(.12, .36)); trave(M, (-.7, .2, .1), (.6, -.1, .4), .1); L.append(M)
    M = Modello('lampione', 'luce', 1, seme=16); lanterna(M, (.36, .36, .0), 1.35); macerie(M, .1, 3, (.3, .3, 0), (.03, .07)); L.append(M)
    M = Modello('relitti', 'pozza', 1, seme=17); asse(M, .8, .14, pos=(.0, .1, .03), rot=(0, .05, .5)); asse(M, .5, .12, pos=(.1, -.2, .02), rot=(.1, 0, -.3), col='legno2'); trave(M, (-.35, -.3, -.05), (-.28, -.25, .22), .09); L.append(M)
    return dict(modelli=L, pavimento=lastre(extra=sparsi(26, lambda M, x, y: macerie(M, .1, 2, (x, y, 0), (.03, .08))), seme=1))


# ================= 2. VESSARAK — dogana dei mercanti: balle, libri contabili, bilance =================
@strato(1, 'Vessarak')
def s1():
    L = []
    M = Modello('balle', 'blocco', 3, seme=1); balla(M, (.62, .46, .36), (-.12, .2, 0), .05); balla(M, (.6, .44, .36), (-.02, -.24, 0), -.06, 'stoffa2'); balla(M, (.56, .44, .34), (-.05, .02, .37), .3); sacco(M, .15, .3, (.36, .25, 0)); L.append(M)
    M = Modello('banco_libri', 'blocco', 3, seme=2); box(M, (.86, .6, .07), (0, 0, .52), col='legno', tipo=LEGNO)
    for x in (-.36, .36):
        for y in (-.22, .22): trave(M, (x, y, 0), (x, y, .5), .08)
    box(M, (.7, .44, .3), (0, .02, .3), col='legno2', tipo=LEGNO)
    for i in range(5): libro(M, (-.26 + M.r.uniform(-.02, .02), .1, .575 + i * .045), M.r.uniform(-.3, .3), (.26, .19, .045))
    box(M, (.2, .27, .02), (.12, -.05, .58), (.1, .06, .1), 'carta', STOFFA); box(M, (.2, .27, .02), (.31, -.03, .58), (.1, -.06, .1), 'carta', STOFFA); candele(M, (.32, .2, .555), 2, .05); L.append(M)
    M = Modello('scaffale_merci', 'blocco', 2, seme=3)
    for x in (-.42, .42):
        for y in (-.2, .2): trave(M, (x, y, 0), (x, y, 1.2), .07)
    for z in (.1, .48, .86): asse(M, .92, .5, .045, (0, 0, z))
    for z in (.12, .5, .88):
        for x in (-.26, .02, .28):
            q = M.r.random()
            if q < .4: sacco(M, .12, .24, (x, 0, z))
            elif q < .75: cassa(M, (.23, .3, .22), (x, 0, z), M.r.uniform(-.1, .1), 'legno2')
            else: tornio(M, [(.06, 0), (.11, .08), (.1, .17), (.05, .22), (.06, .25)], (x, 0, z), n=8, col='pietra2')
    L.append(M)
    M = Modello('muro_balle', 'blocco2', 3, seme=4)
    for i, (x, y, z, r) in enumerate(((-.62, .1, 0, 0), (.0, .14, 0, .04), (.62, .08, 0, -.03), (-.3, .12, .37, .05), (.34, .1, .37, -.06), (.0, .1, .74, .1), (-.55, -.33, 0, .3))): balla(M, (.6, .48, .36), (x, y, z), r, 'stoffa' if i % 2 else 'stoffa2')
    corda(M, (-.9, -.16, .4), (.9, -.16, .4), .06); L.append(M)
    M = Modello('muro_dogana', 'blocco2', 2, seme=5); zoccolo(M, 1.94); conci(M, 1.8, 1.2, .46, (0, .12, .05), 0, .2, 'pietra', .38); sbarre(M, .7, .8, (.3, -.14, .15), 0, .12); sacco(M, .17, .34, (-.55, -.28, 0)); sacco(M, .15, .28, (-.25, -.3, 0), 'stoffa2'); L.append(M)
    M = Modello('bilancia', 'blocco', 1, seme=6); zoccolo(M, .9, .9, .12); cil(M, .07, .045, 1.05, (0, 0, .12), n=8, col='ferro2', tipo=FERRO); box(M, (.9, .05, .05), (0, 0, 1.16), (0, .12, 0), 'ferro2', FERRO)
    for sx, z in ((-1, 1.2), (1, 1.1)):
        for a in (0, 2.1, 4.2): corda(M, (sx * .4, 0, z), (sx * .4 + .15 * math.cos(a), .15 * math.sin(a), z - .62), 0, .008, 1)
        tornio(M, [(.05, 0), (.17, .05), (.18, .07), (.15, .06), (0, .02)], (sx * .4, 0, z - .68), n=12, col='ferro2', tipo=FERRO)
    for i in range(3): cil(M, .035, .035, .07, (.4 + .05 * i - .05, .03 * (i % 2), .46), n=6, col='ferro', tipo=FERRO)
    L.append(M)
    M = Modello('carte', 'minuto', 3, seme=7)
    for _ in range(6): box(M, (.13, .18, .006), (M.r.uniform(-.26, .26), M.r.uniform(-.26, .26), .012 + M.r.uniform(0, .01)), (0, 0, M.r.uniform(0, 3)), 'carta', STOFFA, 0, .002)
    L.append(M)
    M = Modello('libri_a_terra', 'minuto', 2, seme=8)
    for _ in range(4): libro(M, (M.r.uniform(-.22, .22), M.r.uniform(-.22, .22), .025), M.r.uniform(0, 3), (.17, .12, .04))
    L.append(M)
    M = Modello('monete', 'minuto', 1, seme=9)
    for _ in range(14): cil(M, .028, .028, .012, (M.r.gauss(0, .1), M.r.gauss(0, .1), .003), n=6, col='ferro2', tipo=FERRO)
    L.append(M)
    M = Modello('ghiaia', 'minuto', 2, seme=10); macerie(M, .32, 7, dim=(.04, .11)); L.append(M)
    M = Modello('portico', 'fondo', 3, 3.4, 11, scala_uv=.6)
    for i in (-1, 0, 1): pilastro(M, .22, 1.7, (i * 1.55, 0, 0), 'chiara')
    for i in (-.5, .5): arco(M, 1.05, 1.9, .5, (i * 1.55, 0, .05), 0, 6, .24, 'pietra', .35, 0, False)
    conci(M, 3.5, 1.1, .4, (0, .12, 2.75), 0, .24, 'pietra', .4); box(M, (3.3, .1, 2.9), (0, .55, 1.45), col='nero', jit=0)
    for x in (-.8, .8): balla(M, (.7, .5, .4), (x, .1, 0), .1); balla(M, (.62, .46, .36), (x + .05, .12, .41), -.1, 'stoffa2')
    lanterna(M, (0, -.42, 1.35), 1.4); L.append(M)
    M = Modello('grande_bilancia', 'fondo', 1, 2.4, 12, scala_uv=.7); zoccolo(M, 1.2, 1.0, .2); zoccolo(M, .8, .7, .36); cil(M, .13, .08, 2.4, (0, 0, .3), n=10, col='ferro2', tipo=FERRO); box(M, (2.2, .09, .1), (0, 0, 2.68), (0, .1, 0), 'ferro2', FERRO); roccia(M, (.24, .24, .24), (0, 0, 2.86), 2, .1, col='ferro2', tipo=FERRO)
    for sx, z in ((-1, 2.78), (1, 2.58)):
        for a in (0, 1.57, 3.14, 4.71): corda(M, (sx * 1.02, 0, z), (sx * 1.02 + .36 * math.cos(a), .36 * math.sin(a), z - 1.5), 0, .012, 1)
        tornio(M, [(.12, 0), (.4, .1), (.42, .14), (.36, .12), (0, .04)], (sx * 1.02, 0, z - 1.62), n=14, col='ferro2', tipo=FERRO)
    for k in range(5): teschio(M, (1.02 + .15 * math.cos(k * 1.3), .15 * math.sin(k * 1.3), 1.04 + .06 * (k % 2)), .09, k)
    L.append(M)
    M = Modello('scaffalone', 'fondo', 2, 2.2, 13, scala_uv=.65)
    for x in (-1, 0, 1):
        for y in (-.25, .3): trave(M, (x, y, 0), (x, y, 2.7), .1)
    for z in (.12, .78, 1.44, 2.1): asse(M, 2.15, .7, .06, (0, 0, z))
    for z in (.15, .81, 1.47):
        for x in (-.75, -.27, .3, .75): (balla(M, (.42, .5, .36), (x, 0, z), .05, M.r.choice(['stoffa', 'stoffa2'])) if M.r.random() < .55 else cassa(M, (.38, .45, .4), (x, 0, z), .06, 'legno2'))
    for k in range(5): sacco(M, .16, .32, (-.8 + k * .4, 0, 2.13))
    L.append(M)
    M = Modello('sacchi', 'bordo', 3, 1, 14)
    for x, y, z in ((-.25, .1, 0), (.12, .16, 0), (.0, -.2, 0), (-.05, .05, .24), (.42, -.1, 0)): sacco(M, .2, .34, (x, y, z), M.r.choice(['stoffa', 'stoffa2']))
    L.append(M)
    M = Modello('carretto', 'bordo', 2, 1.8, 15, scala_uv=.8)
    asse(M, 1.3, .8, .06, (0, 0, .42)); ruota(M, .34, (.05, -.48, .34), (math.pi / 2, 0, 0), .08); ruota(M, .34, (.05, .48, .34), (math.pi / 2, 0, 0), .08)
    for y in (-.36, .36): trave(M, (-.6, y, .42), (-1.25, y * .8, .12), .06); asse(M, 1.3, .2, .04, (0, y, .54), (math.pi / 2, 0, 0))
    balla(M, (.55, .5, .32), (-.2, 0, .46), .1); sacco(M, .18, .3, (.35, .05, .46)); L.append(M)
    M = Modello('macerie', 'bordo', 2, 1, 16); macerie(M, .7, 13, dim=(.12, .34)); libro(M, (.2, -.3, .05), .4, (.25, .18, .06)); L.append(M)
    M = Modello('candele', 'luce', 1, seme=17); candele(M, (.33, .33, 0), 5, .1); L.append(M)
    M = Modello('orlo_rotto', 'pozza', 1, seme=18); macerie(M, .42, 5, dim=(.08, .18)); libro(M, (.2, .1, .04), 1, (.2, .14, .04)); L.append(M)
    return dict(modelli=L, pavimento=lastre(extra=sparsi(14, lambda M, x, y: box(M, (.1, .14, .006), (x, y, .006), (0, 0, M.r.uniform(0, 3)), 'carta', STOFFA, 0, .003)), seme=5))


# ================= 3. CORVENNE — frutteto murato sotto terra: alberi torti, gabbie, frutti =================
def gabbia(M, pos, r=.16, h=.4):
    x, y, z = pos
    for q in (0, .5, 1): tornio(M, [(r * (1.05 if q < 1 else .6), h * q * .8 - .012), (r * (1.05 if q < 1 else .6), h * q * .8 + .012)], pos, n=10, col='ferro2', tipo=FERRO)
    for i in range(8):
        a = 6.283 * i / 8; c, s = math.cos(a), math.sin(a); tubo(M, [(x + r * c, y + r * s, z), (x + r * c, y + r * s, z + h * .55), (x + r * .55 * c, y + r * .55 * s, z + h * .85), (x, y, z + h)], .01, 4, 'ferro2', FERRO)
    cil(M, r, r, .02, pos, n=10, col='ferro', tipo=FERRO); teschio(M, (x, y, z + .02), r * .5, M.r.uniform(0, 6))


@strato(2, 'Corvenne')
def s2():
    L = []
    M = Modello('ceppo', 'blocco', 2, seme=1); albero(M, .5, r=.27, prof=1, torto=.2, rami=0, radici=7); cil(M, .27, .25, .1, (0, 0, .5), n=9, col='osso2', tipo=LEGNO, jit=.02); tubo(M, [(.1, .05, .5), (.2, .1, .8), (.14, .22, 1.05), (.3, .3, 1.2)], [.07, .05, .035, .005], 6); ciuffo(M, (.3, -.25, 0), 9, .2); L.append(M)
    M = Modello('albero_nano', 'blocco', 3, seme=2); P = []; albero(M, 1.15, r=.13, prof=2, torto=.75, rami=3, radici=6, punte=P)
    for p in P[::2]: roccia(M, (.11, .11, .14), p - Vector((0, 0, .1)), 1, .15, col='sangue', tipo=STOFFA)
    ciuffo(M, (-.25, -.2, 0), 8, .18); L.append(M)
    M = Modello('gabbia', 'blocco', 1, seme=3); zoccolo(M, .86, .86, .1, 'pietra'); trave(M, (.28, .28, .05), (.28, .28, 1.35), .09); trave(M, (.28, .28, 1.3), (-.1, -.1, 1.38), .07); catena(M, (-.06, -.06, 1.34), (-.06, -.06, 1.02), 0); gabbia(M, (-.06, -.06, .5), .22, .52); ciuffo(M, (-.3, .25, .08), 8, .2); L.append(M)
    M = Modello('muretto_edera', 'blocco2', 3, seme=4); zoccolo(M, 1.94); conci(M, 1.84, .95, .44, (0, .08, .05), 0, .17, 'pietra', .4)
    for k in range(4): x = -.7 + k * .45; tubo(M, [(x, -.3, 0), (x + .08, -.19, .3), (x - .06, -.18, .6), (x + .1, -.1, .85)], [.045, .035, .025, .005], 5, 'legno', LEGNO, .1)
    for k in range(9): ciuffo(M, (M.r.uniform(-.9, .9), M.r.uniform(-.4, -.25), 0), 6, .2)
    L.append(M)
    M = Modello('tronco_caduto', 'blocco2', 2, seme=5); tubo(M, [(-.95, -.05, .22), (-.4, .06, .27), (.2, -.02, .25), (.85, .1, .3)], [.24, .22, .2, .15], 9, 'legno', LEGNO, .08)
    for x, a, h in ((-.4, .5, .5), (.1, -.6, .6), (.5, .4, .45)): tubo(M, [(x, 0, .35), (x + .1, a * .3, .35 + h * .6), (x + .25, a * .5, .35 + h)], [.08, .05, .006], 6, 'legno')
    for k in range(6): ciuffo(M, (M.r.uniform(-.9, .9), M.r.choice([-.32, .34]), 0), 7, .22)
    cil(M, .235, .235, .02, (-.95, -.05, .22), (0, -math.pi / 2, 0), 9, 'osso2', LEGNO); L.append(M)
    M = Modello('erba', 'minuto', 3, seme=6)
    for _ in range(4): ciuffo(M, (M.r.uniform(-.22, .22), M.r.uniform(-.22, .22), 0), 8, .14)
    L.append(M)
    M = Modello('radici', 'minuto', 2, seme=7)
    for k in range(3): a = k * 2.1; tubo(M, [(0, 0, .02), (.16 * math.cos(a), .16 * math.sin(a), .045), (.3 * math.cos(a + .4), .3 * math.sin(a + .4), .02), (.42 * math.cos(a + .3), .42 * math.sin(a + .3), -.01)], [.045, .038, .022, .005], 5, 'legno', LEGNO, .1)
    L.append(M)
    M = Modello('frutti', 'minuto', 2, seme=8)
    for _ in range(5): roccia(M, (.09, .09, .09), (M.r.uniform(-.25, .25), M.r.uniform(-.25, .25), .035), 1, .15, col='sangue', tipo=STOFFA)
    ciuffo(M, (0, 0, 0), 6, .1); L.append(M)
    M = Modello('sassi', 'minuto', 2, seme=9); macerie(M, .3, 6, dim=(.05, .12)); ciuffo(M, (.1, .1, 0), 5, .1); L.append(M)
    for k in (0, 1):
        M = Modello('grande_albero' + str(k), 'fondo', 3, 2.6, 10 + k, scala_uv=.6); P = []; albero(M, 3.4, r=.32, prof=4, torto=.62, rami=3 if k else 2, radici=8, punte=P, n=8)
        for p in P[::3]: roccia(M, (.17, .17, .22), p - Vector((0, 0, .14)), 1, .15, col='sangue', tipo=STOFFA)
        for p in P[1::9][:2]: catena(M, p, p - Vector((0, 0, .5)), 0); gabbia(M, (p.x, p.y, p.z - 1.05), .2, .55)
        for _ in range(8): ciuffo(M, (M.r.uniform(-1, 1), M.r.uniform(-.8, .5), 0), 7, .28)
        L.append(M)
    M = Modello('muro_brolo', 'fondo', 2, 3, 12, scala_uv=.6); conci(M, 3.2, 2.5, .45, (0, .25, 0), 0, .24, 'pietra', .5, [(-.6, .6, 0, 1.5)]); arco(M, 1.1, 1.0, .55, (0, .2, 0), 0, 6, .22, 'chiara', .3); box(M, (1.1, .05, 1.6), (0, .45, .8), col='nero', jit=0)
    for k in range(6): x = M.r.uniform(-1.5, 1.5); tubo(M, [(x, -.1, 0), (x + .15, -.02, .7), (x - .1, -.02, 1.3), (x + .2, .0, 1.9)], [.07, .05, .035, .006], 5, 'legno', LEGNO, .12)
    for _ in range(12): ciuffo(M, (M.r.uniform(-1.5, 1.5), M.r.uniform(-.4, -.05), 0), 7, .28)
    L.append(M)
    M = Modello('cespuglio', 'bordo', 3, 1, 13); 
    for k in range(5): a = k * 1.3; tubo(M, [(0, 0, 0), (.15 * math.cos(a), .15 * math.sin(a), .25), (.4 * math.cos(a + .3), .4 * math.sin(a + .3), .42), (.5 * math.cos(a), .5 * math.sin(a), .62)], [.05, .035, .02, .004], 5, 'legno')
    for _ in range(9): ciuffo(M, (M.r.uniform(-.45, .45), M.r.uniform(-.45, .45), 0), 8, .32)
    L.append(M)
    M = Modello('radicione', 'bordo', 2, 1.6, 14); tubo(M, [(-.9, 0, -.05), (-.45, .2, .28), (.05, 0, .36), (.5, -.25, .2), (.95, -.1, -.05)], [.09, .14, .13, .1, .04], 7, 'legno', LEGNO, .1); tubo(M, [(0, 0, .3), (.2, .4, .15), (.35, .8, -.03)], [.09, .06, .01], 6, 'legno')
    for _ in range(6): ciuffo(M, (M.r.uniform(-.8, .8), M.r.uniform(-.4, .4), 0), 7, .24)
    L.append(M)
    M = Modello('macerie', 'bordo', 1, 1, 15); macerie(M, .6, 9, dim=(.12, .34)); [ciuffo(M, (M.r.uniform(-.5, .5), M.r.uniform(-.5, .5), 0), 7, .25) for _ in range(5)]; L.append(M)
    M = Modello('lucciole', 'luce', 1, seme=16); lanterna(M, (.34, .34, 0), 1.2); ciuffo(M, (.25, .35, 0), 7, .16); L.append(M)
    M = Modello('canne', 'pozza', 1, seme=17); [ciuffo(M, (M.r.uniform(-.3, .3), M.r.uniform(-.3, .3), 0), 6, .3) for _ in range(3)]; roccia(M, (.25, .2, .12), (.15, -.1, .01), 1, .3); L.append(M)
    return dict(modelli=L, pavimento=roccioso((.235, .245, .225), 60, 3, (.35, .8), sparsi(70, lambda M, x, y: ciuffo(M, (x, y, -.03), 5, .09, 'muschio', .09))))


# ================= 4. DOLMOR — ciglio nella nebbia: speroni di roccia, corde di vita, radici morte =================
@strato(3, 'Dolmor')
def s3():
    L = []
    M = Modello('sperone', 'blocco', 3, seme=1); roccia(M, (.85, .8, .7), (0, 0, .2), 3, .5); roccia(M, (.5, .45, 1.5), (-.1, .1, .6), 3, .5); roccia(M, (.4, .35, .8), (.24, -.1, .4), 2, .5); L.append(M)
    M = Modello('masso', 'blocco', 3, seme=2); roccia(M, (.95, .9, 1.0), (0, .02, .33), 3, .55); macerie(M, .45, 5, (0, -.1, 0), (.08, .18)); tubo(M, [(.1, .2, .7), (.2, .1, .95), (.1, -.05, 1.1), (.28, -.12, 1.3)], [.05, .035, .02, .004], 5, 'legno'); L.append(M)
    M = Modello('palo_corde', 'blocco', 2, seme=3); roccia(M, (.8, .75, .55), (0, 0, .1), 2, .5); trave(M, (0, 0, .2), (.05, .02, 1.4), .13)
    for i in range(6): tornio(M, [(.095, 0), (.11, .03), (.095, .06)], (.02 + i * .002, .01, .8 + i * .06), n=8, col='corda', tipo=STOFFA)
    tubo(M, curva((.03, 0, 1.0), (.55, .4, .1), .1), .02, 4, 'corda', STOFFA); tubo(M, curva((.03, 0, 1.0), (-.5, .35, .1), .1), .02, 4, 'corda', STOFFA); telo(M, .2, .45, (.18, .02, 1.35), .3, 'sangue2', 1, .5, .02, 4, 4); L.append(M)
    M = Modello('cresta', 'blocco2', 3, seme=4); roccia(M, (1.1, .8, 1.1), (-.42, .05, .3), 3, .5); roccia(M, (1.0, .75, .8), (.45, 0, .22), 3, .5); roccia(M, (.45, .4, 1.4), (-.25, .1, .55), 3, .5); macerie(M, .8, 7, (0, -.1, 0), (.08, .2)); L.append(M)
    M = Modello('tronco_morto', 'blocco2', 2, seme=5); roccia(M, (.8, .7, .6), (-.5, .05, .1), 2, .5); tubo(M, [(-.8, .1, .25), (-.2, .0, .42), (.4, .08, .36), (.95, -.02, .12)], [.17, .16, .13, .07], 8, 'legno', LEGNO, .1)
    for x, s in ((-.3, 1), (.1, -1), (.45, 1)): tubo(M, [(x, 0, .4), (x + .08, s * .15, .72), (x + .3, s * .2, .95), (x + .28, s * .36, 1.12)], [.06, .045, .025, .004], 5, 'legno')
    L.append(M)
    M = Modello('sassi', 'minuto', 3, seme=6); macerie(M, .34, 8, dim=(.05, .15)); L.append(M)
    M = Modello('sterpi', 'minuto', 2, seme=7); [ciuffo(M, (M.r.uniform(-.2, .2), M.r.uniform(-.2, .2), 0), 6, .16, 'corda') for _ in range(3)]; L.append(M)
    M = Modello('corda', 'minuto', 1, seme=8); tubo(M, [(-.45, -.1, .02), (-.2, .12, .02), (.05, -.05, .02), (.25, .1, .02), (.46, 0, .02)], .02, 4, 'corda', STOFFA); L.append(M)
    M = Modello('radici', 'minuto', 2, seme=9); [tubo(M, [(0, 0, .02), (.18 * math.cos(a), .18 * math.sin(a), .04), (.38 * math.cos(a + .5), .38 * math.sin(a + .5), 0)], [.035, .025, .004], 5, 'legno', LEGNO, .1) for a in (0, 1.8, 4)]; L.append(M)
    for k in (0, 1):
        M = Modello('guglia' + str(k), 'fondo', 3, 2.4, 10 + k, scala_uv=.55); 
        for x, y, w, h in ((-.5, .2, 1.1, 3.6), (.35, .3, 1.0, 2.6), (0, -.15, 1.0, 1.5), (.95, 0, .7, 1.2), (-1.0, -.1, .7, 1.4)): roccia(M, (w, w * .85, h * (1.5 if k else 1.2)), (x, y, h * .3), 3, .55)
        for _ in range(3): x = M.r.uniform(-.8, .8); tubo(M, [(x, -.3, .5), (x + .1, -.5, .8), (x - .1, -.6, 1.2), (x + .15, -.7, 1.5)], [.07, .05, .03, .004], 5, 'legno')
        L.append(M)
    M = Modello('lanterna_curva', 'fondo', 2, 1.8, 12, scala_uv=.7); roccia(M, (1.7, 1.3, 1.0), (0, .1, .15), 3, .5); tubo(M, [(-.3, .1, .4), (-.35, .05, 1.4), (-.2, 0, 2.2), (.15, -.1, 2.6), (.45, -.15, 2.45)], [.09, .08, .07, .05, .035], 6, 'legno', LEGNO, .08); catena(M, (.45, -.15, 2.45), (.45, -.15, 2.1), 0); lanterna(M, (.45, -.15, 1.72), 1.8); L.append(M)
    M = Modello('ponte_rotto', 'fondo', 1, 2.6, 13, scala_uv=.7)
    for x in (-1.1, 1.1): trave(M, (x, -.3, 0), (x, -.25, 1.7), .15); trave(M, (x, .5, 0), (x, .5, 1.6), .14)
    for i in range(8):
        if i not in (4, 5): asse(M, .24, .9, .05, (-1 + i * .29, .1, .75 - .25 * math.sin(i / 7 * 3.14)), (M.r.uniform(-.1, .1), M.r.uniform(-.1, .1), 0))
    for y in (-.3, .5): corda(M, (-1.1, y, 1.5), (1.1, y, 1.5), .35, .025, 10); corda(M, (-1.1, y, .85), (1.1, y, .85), .28, .025, 10)
    L.append(M)
    M = Modello('rocce', 'bordo', 3, 1.2, 14); roccia(M, (.9, .8, .6), (-.1, 0, .12), 3, .5); roccia(M, (.5, .45, .45), (.45, .2, .1), 2, .5); macerie(M, .7, 8, dim=(.08, .22)); L.append(M)
    M = Modello('sterpaglia', 'bordo', 2, 1, 15); [tubo(M, [(0, 0, 0), (.15 * math.cos(a), .15 * math.sin(a), .25), (.38 * math.cos(a + .4), .38 * math.sin(a + .4), .5)], [.045, .03, .004], 5, 'legno') for a in (0, 1.2, 2.6, 4, 5.2)]; macerie(M, .5, 6); L.append(M)
    M = Modello('picchetti', 'bordo', 1, 1.6, 16)
    for x in (-.7, 0, .7): trave(M, (x, 0, 0), (x + .04, .02, .62), .08)
    corda(M, (-.7, 0, .56), (0, 0, .56), .14, .02); corda(M, (0, 0, .56), (.7, 0, .56), .1, .02); macerie(M, .7, 6); L.append(M)
    M = Modello('lume', 'luce', 1, seme=17); lanterna(M, (.35, .35, .04), 1.35); roccia(M, (.24, .22, .12), (.33, .35, 0), 1, .3); L.append(M)
    M = Modello('orlo', 'pozza', 1, seme=18); macerie(M, .45, 6, dim=(.08, .2)); L.append(M)
    return dict(modelli=L, pavimento=roccioso('pietra3', 85, 7, (.35, .95)))


# ================= 5. YMRATH — campanili sommersi: guglie, campane, travi marce =================
def campana(M, r, pos, rot=(0, 0, 0), col='ferro2'):
    tornio(M, [(r * 1.0, 0), (r * .96, r * .12), (r * .74, r * .5), (r * .6, r * 1.05), (r * .5, r * 1.35), (r * .25, r * 1.5), (0, r * 1.52)], pos, rot, 14, col, FERRO)
    m = Matrix.Translation(pos) @ Euler(rot).to_matrix().to_4x4()
    tornio(M, [(r * .92, r * .02), (r * .66, r * .5), (r * .5, r * 1.1), (0, r * 1.2)][::-1], pos, rot, 12, 'nero', FERRO); tornio(M, [(r * .76, r * .46), (r * .79, r * .5), (r * .73, r * .54)], pos, rot, 14, col, FERRO)
    tubo(M, [m @ Vector((-r * .16, 0, r * 1.45)), m @ Vector((-r * .16, 0, r * 1.75)), m @ Vector((r * .16, 0, r * 1.75)), m @ Vector((r * .16, 0, r * 1.45))], r * .07, 5, col, FERRO)


def guglia(M, w, h, pos, incl=(0, 0), col='pietra'):
    m = Matrix.Translation(pos) @ Euler((incl[0], incl[1], 0)).to_matrix().to_4x4(); e = (incl[0], incl[1], 0)
    T = Modello('t', 't', seme=M.r.randint(0, 999)); conci(T, w, h * .55, w, (0, 0, 0), 0, .2, col, 0); box(T, (w * 1.2, w * 1.2, .1), (0, 0, h * .55 + .03), col='chiara'); cil(T, w * .74, .02, h * .5, (0, 0, h * .55 + .08), (0, 0, math.pi / 4), 4, 'pietra2')
    for a in range(4): cil(T, .06 * w * 2, .01, h * .16, (w * .5 * (1 if a % 2 else -1), w * .5 * (1 if a > 1 else -1), h * .6), n=4, col='pietra2'); 
    for a in range(4): R = Matrix.Rotation(a * math.pi / 2, 4, 'Z'); box(T, (w * .26, .03, h * .3), R @ Vector((0, -w * .515, h * .3)), (0, 0, a * math.pi / 2), 'nero', PIETRA, 0, 0)
    M.innesta(T, pos, 0, 1, e)


@strato(4, 'Ymrath')
def s4():
    L = []
    M = Modello('campana', 'blocco', 3, seme=1); campana(M, .4, (0, .02, .06), (.22, .16, 0)); asse(M, .9, .13, .05, (.05, -.38, .03), (0, 0, .2), 'legno2'); macerie(M, .45, 4, dim=(.07, .15)); L.append(M)
    M = Modello('pinnacolo', 'blocco', 3, seme=2); zoccolo(M, .9, .9, .09); guglia(M, .5, 1.5, (0, 0, .05), (.06, .1)); macerie(M, .45, 4, dim=(.07, .15)); L.append(M)
    M = Modello('pilastro_mozzo', 'blocco', 2, seme=3); pilastro(M, .27, .85, rotto=True); macerie(M, .45, 6, dim=(.08, .18)); L.append(M)
    M = Modello('ringhiera', 'blocco2', 3, seme=4); zoccolo(M, 1.94, .7, .14)
    for i in range(7): x = -.81 + i * .27; tornio(M, [(.07, 0), (.05, .06), (.085, .22), (.05, .4), (.07, .48)], (x, 0, .14), n=8, col='chiara')
    box(M, (1.2, .3, .13), (-.32, 0, .68), (0, .02, 0), 'pietra'); box(M, (.62, .3, .13), (.66, -.06, .5), (0, .45, .1), 'pietra'); box(M, (.26, .3, .85), (-.88, 0, .5), col='pietra'); cil(M, .17, .01, .3, (-.88, 0, .92), n=4, col='pietra2'); L.append(M)
    M = Modello('tetto_sommerso', 'blocco2', 3, seme=5)
    for sy in (-1, 1):
        for i in range(4):
            for j in range(8): box(M, (.25, .23, .035), (-.86 + j * .245, sy * (.40 - i * .115), .06 + i * .17), (sy * -.95 if sy < 0 else -.95 * sy, 0, M.r.uniform(-.04, .04)), M.r.choice(['pietra2', 'pietra3', 'pietra']))
    trave(M, (-1, 0, .74), (1, 0, .74), .11); box(M, (1.8, .6, .4), (0, 0, .2), col='pietra3'); L.append(M)
    M = Modello('assi_marce', 'minuto', 2, seme=6); asse(M, .6, .11, pos=(0, .1, .02), rot=(0, 0, .3), col='legno2'); asse(M, .42, .1, pos=(-.05, -.14, .02), rot=(0, 0, -.6)); L.append(M)
    M = Modello('sassi', 'minuto', 3, seme=7); macerie(M, .33, 7, dim=(.05, .13)); L.append(M)
    M = Modello('alghe', 'minuto', 2, seme=8); [tubo(M, [(M.r.uniform(-.1, .1), M.r.uniform(-.1, .1), .01), (.2 * math.cos(a), .2 * math.sin(a), .025), (.38 * math.cos(a + .5), .38 * math.sin(a + .5), .008)], [.02, .022, .004], 4, 'muschio', STOFFA) for a in (0, 1, 2.2, 3.5, 5)]; L.append(M)
    M = Modello('campanella', 'minuto', 1, seme=9); campana(M, .1, (0, 0, .09), (1.5, 0, .6)); L.append(M)
    M = Modello('campanile', 'fondo', 3, 2, 10, scala_uv=.55)
    conci(M, 1.4, 1.7, 1.2, (0, .1, 0), 0, .24, 'pietra', 0); box(M, (1.7, 1.5, .14), (0, .1, 1.76), col='chiara')
    for sx in (-1, 1):
        for sy in (-1, 1): conci(M, .3, 1.15, .3, (sx * .55, .1 + sy * .45, 1.82), 0, .2, 'pietra', 0)
    arco(M, .8, .75, .3, (0, -.35, 1.82), 0, 6, .16, 'chiara', .4, 0, False); campana(M, .32, (0, .1, 1.98), (.12, 0, 0)); box(M, (1.65, 1.45, .13), (0, .1, 3.03), col='chiara'); cil(M, .98, .02, 1.7, (0, .1, 3.08), (0, 0, math.pi / 4), 4, 'pietra2'); macerie(M, 1.0, 9, (0, -.3, 0), (.12, .3)); L.append(M)
    M = Modello('guglie_affondate', 'fondo', 2, 2.6, 11, scala_uv=.6); guglia(M, .8, 2.7, (-.6, .2, -.2), (.1, .16)); guglia(M, .55, 1.9, (.55, .0, -.1), (-.08, -.2)); macerie(M, 1.2, 10, dim=(.12, .3)); trave(M, (-.1, -.6, .05), (1.1, .2, .7), .12); L.append(M)
    M = Modello('grande_campana', 'fondo', 1, 2.2, 12, scala_uv=.65); campana(M, .8, (0, 0, .5), (.12, -.1, 0))
    for x in (-1.05, 1.05): trave(M, (x, -.5, 0), (x * .85, 0, 2.5), .16); trave(M, (x, .5, 0), (x * .85, 0, 2.5), .16)
    trave(M, (-1.2, 0, 2.45), (1.2, 0, 2.45), .2); catena(M, (0, 0, 2.4), (.05, 0, 1.85), 0); L.append(M)
    M = Modello('relitto', 'bordo', 2, 1.6, 13); [asse(M, 1.3, .16, .05, (M.r.uniform(-.2, .2), -.4 + i * .2, .1 + .05 * (i % 2)), (0, M.r.uniform(-.08, .08), M.r.uniform(-.12, .12)), M.r.choice(['legno', 'legno2'])) for i in range(5)]; trave(M, (-.6, -.4, 0), (-.5, .5, .5), .1); L.append(M)
    M = Modello('guglia_bassa', 'bordo', 2, 1, 14); cil(M, .5, .02, .85, (0, 0, -.1), (.1, .15, .4), 4, 'pietra2'); macerie(M, .6, 7, dim=(.1, .24)); L.append(M)
    M = Modello('macerie', 'bordo', 2, 1, 15); macerie(M, .65, 11, dim=(.12, .34)); campana(M, .2, (.2, -.2, .1), (1.3, 0, 1)); L.append(M)
    M = Modello('lume', 'luce', 1, seme=16); lanterna(M, (.35, .35, 0), 1.35); L.append(M)
    M = Modello('spuntoni', 'pozza', 1, seme=17); cil(M, .13, .01, .32, (.12, .1, -.05), (.15, .1, 0), 4, 'pietra2'); asse(M, .5, .1, pos=(-.1, -.12, .015), rot=(0, 0, .7), col='legno2'); L.append(M)
    return dict(modelli=L, pavimento=lastre('pietra3', .04, .35, sparsi(30, lambda M, x, y: tubo(M, [(x, y, 0), (x + .06, y + .05, .01), (x + .14, y + .02, 0)], [.014, .012, .003], 4, 'muschio', STOFFA)), 9))


# ================= 6. SELVANE — miniera: puntelli, rotaie, carrelli, cristalli =================
@strato(5, 'Selvane')
def s5():
    L = []; AMB = (1, .5, .2)
    def carrello(M, pos, rz=0, incl=0, carico=True):
        T = Modello('c', 'c', seme=5)
        for sx in (-1, 1): box(T, (.05, .56, .42), (sx * .38, 0, .42), (0, sx * .16, 0), 'ferro2', FERRO)
        for sy in (-1, 1): box(T, (.76, .05, .42), (0, sy * .27, .42), (-sy * .12, 0, 0), 'ferro2', FERRO)
        box(T, (.7, .5, .05), (0, 0, .22), col='ferro', tipo=FERRO); [box(T, (.03, .6, .44), (x, 0, .42), col='ferro', tipo=FERRO) for x in (-.2, .2)]
        for sx in (-1, 1):
            for sy in (-1, 1): cil(T, .12, .12, .05, (sx * .24, sy * .24 + .025, .12), (math.pi / 2, 0, 0), 10, 'ferro', FERRO)
        if carico: macerie(T, .26, 9, (0, 0, .5), (.12, .24))
        M.innesta(T, pos, 0, 1, (incl, 0, rz))
    def cristalli(M, pos, s=1, n=6):
        for i in range(n): a = 6.28 * i / n; k = M.r.uniform(.5, 1) * s; cristallo(M, (pos[0] + .09 * s * math.cos(a), pos[1] + .09 * s * math.sin(a), pos[2] - .03), .42 * k, .055 * k + .01, (-.55 * math.sin(a), .55 * math.cos(a)), (.70, .36, .20) if i % 3 else (.40, .20, .13), LUCE if i % 3 else OSSO)
    M = Modello('carrello', 'blocco', 3, seme=1, emette=AMB); [asse(M, .9, .1, .05, (x, 0, .02), (0, 0, math.pi / 2), 'legno2') for x in (-.3, .05, .38)]; [box(M, (.96, .035, .05), (0, y, .06), col='ferro2', tipo=FERRO) for y in (-.24, .24)]; carrello(M, (0, 0, .06), .04); L.append(M)
    M = Modello('puntello', 'blocco', 2, seme=2, emette=AMB)
    for x in (-.36, .36): trave(M, (x, .1, 0), (x * .9, .1, 1.15), .15)
    trave(M, (-.5, .1, 1.2), (.5, .1, 1.16), .16); trave(M, (-.34, .1, .7), (.0, .1, 1.12), .08); roccia(M, (.85, .5, 1.0), (0, .28, .3), 3, .5); macerie(M, .45, 6, (0, -.15, 0), (.08, .2)); lanterna(M, (.1, -.02, .86), .8); L.append(M)
    M = Modello('cristalli', 'blocco', 2, seme=3, emette=AMB); roccia(M, (.95, .9, .75), (0, 0, .15), 3, .5); cristalli(M, (-.1, .05, .4), 1.5, 7); cristalli(M, (.25, -.2, .25), .9, 5); L.append(M)
    M = Modello('frana', 'blocco2', 3, seme=4, emette=AMB); roccia(M, (1.1, .85, 1.0), (-.45, .08, .28), 3, .5); roccia(M, (.95, .8, .75), (.45, .05, .2), 3, .5); trave(M, (-.9, -.2, .1), (.3, .1, 1.0), .14); trave(M, (.9, -.25, .05), (.1, .0, .8), .13); macerie(M, .9, 9, (0, -.15, 0), (.08, .22)); cristalli(M, (.55, -.15, .4), .8, 5); L.append(M)
    M = Modello('attrezzi', 'blocco2', 2, seme=5, emette=AMB); cassa(M, (.7, .5, .45), (-.55, .1, 0), .05, 'legno', True); barile(M, .22, .55, (.05, .15, 0)); carrello(M, (.6, 0, .25), 1.4, .9, False); macerie(M, .5, 8, (.55, -.2, 0), (.08, .2))
    for a in (.2, -.3): trave(M, (-.7, -.25, .02), (-.5 + a, .0, .95), .045); box(M, (.42, .05, .06), (-.5 + a, 0, .95), (0, .1, .3), 'ferro2', FERRO)
    L.append(M)
    M = Modello('rotaia', 'minuto', 2, seme=6); [asse(M, .5, .08, .03, (x, 0, .015), (0, 0, 1.57 + M.r.uniform(-.1, .1)), 'legno2') for x in (-.28, 0, .28)]; [box(M, (.86, .025, .03), (0, y, .045), (0, 0, .02), 'ferro2', FERRO) for y in (-.15, .15)]; L.append(M)
    M = Modello('sassi', 'minuto', 3, seme=7); macerie(M, .34, 9, dim=(.05, .14)); L.append(M)
    M = Modello('schegge', 'minuto', 1, seme=8, emette=AMB); [cristallo(M, (M.r.uniform(-.2, .2), M.r.uniform(-.2, .2), .0), .13, .025, (M.r.uniform(-.9, .9), M.r.uniform(-.9, .9)), (.70, .36, .20), LUCE if k % 2 else OSSO) for k in range(5)]; L.append(M)
    M = Modello('piccone', 'minuto', 1, seme=9); trave(M, (-.3, -.1, .02), (.2, .1, .03), .035); tubo(M, [(.08, .3, .03), (.2, .12, .04), (.26, -.12, .03)], [.006, .03, .006], 5, 'ferro2', FERRO); L.append(M)
    M = Modello('galleria', 'fondo', 3, 3, 10, scala_uv=.55, emette=AMB)
    for x, y, w, h in ((-1.35, .3, 1.2, 3.4), (1.35, .3, 1.2, 3.1), (0, .5, 1.8, 1.4), (-.7, .45, 1.1, 1.3), (.75, .45, 1.1, 1.3)): roccia(M, (w, 1.2, h if abs(x) > 1 else h), (x, y, h * .35 if abs(x) > 1 else 2.45), 3, .5)
    box(M, (2, .05, 2.2), (0, .5, 1.1), col='nero', jit=0)
    for q in (0, .45):
        for x in (-.85, .85): trave(M, (x, q - .35, 0), (x * .9, q - .35, 1.95), .2)
        trave(M, (-1.1, q - .35, 2.02), (1.1, q - .35, 1.98), .22)
    trave(M, (-.78, -.35, 1.35), (-.3, -.35, 1.95), .1); trave(M, (.78, -.35, 1.35), (.3, -.35, 1.95), .1); [asse(M, .8, .12, .05, (0, -1.0 + i * .28, .02), (0, 0, M.r.uniform(-.06, .06)), 'legno2') for i in range(6)]; [box(M, (.04, 1.8, .06), (x, -.3, .07), col='ferro2', tipo=FERRO) for x in (-.26, .26)]
    lanterna(M, (.0, -.4, 1.55), 1.4); cristalli(M, (-1.2, -.35, 1.1), 1.4, 6); L.append(M)
    M = Modello('parete', 'fondo', 2, 2.4, 11, scala_uv=.55, emette=AMB); [roccia(M, (w, 1.0, h * 1.25), (x, y, h * .33), 3, .5) for x, y, w, h in ((-.7, .3, 1.3, 3.0), (.5, .35, 1.4, 2.4), (0, -.05, 1.2, 1.3), (1.0, 0, .8, 1.2))]; cristalli(M, (.1, -.4, 1.15), 2, 8); cristalli(M, (-.9, -.2, 1.7), 1.4, 6); cristalli(M, (.95, -.35, .7), 1.1, 5); macerie(M, 1.1, 8, (0, -.4, 0), (.1, .28)); L.append(M)
    M = Modello('argano', 'fondo', 1, 2, 12, scala_uv=.7, emette=AMB)
    for x in (-.7, .7): trave(M, (x, -.45, 0), (x, 0, 2.0), .15); trave(M, (x, .45, 0), (x, 0, 2.0), .15)
    cil(M, .2, .2, 1.5, (-.75, 0, 1.75), (0, math.pi / 2, 0), 10, 'legno', LEGNO); ruota(M, .5, (.95, 0, 1.75), (0, math.pi / 2, 0), .09); [tornio(M, [(.2, 0), (.235, .03), (.2, .06)], (-.3 + i * .07, 0, 1.75), (0, math.pi / 2, 0), 10, 'corda', STOFFA) for i in range(8)]; tubo(M, [(0, -.2, 1.7), (0, -.2, .75)], .025, 4, 'corda', STOFFA); tornio(M, [(.2, 0), (.26, .4), (.23, .4), (0, .1)], (0, -.2, .3), n=10, col='legno', tipo=LEGNO); macerie(M, .9, 8, dim=(.1, .28)); L.append(M)
    M = Modello('rocce', 'bordo', 3, 1.2, 13, emette=AMB); roccia(M, (.9, .8, .6), (-.1, 0, .12), 3, .5); macerie(M, .7, 10, dim=(.1, .26)); cristalli(M, (.35, .1, .05), .9, 5); L.append(M)
    M = Modello('binari', 'bordo', 2, 1.8, 14); [asse(M, .7, .12, .05, (-.75 + i * .3, 0, .03), (0, 0, 1.57 + M.r.uniform(-.1, .1)), 'legno2') for i in range(6)]; [box(M, (1.8, .04, .06), (0, y, .08), (0, 0, .02), 'ferro2', FERRO) for y in (-.22, .22)]; macerie(M, .8, 7, dim=(.08, .2)); L.append(M)
    M = Modello('legname', 'bordo', 1, 1.4, 15); [trave(M, (-.65, -.2 + (i % 3) * .2, .08 + (i // 3) * .16), (.65, -.2 + (i % 3) * .2 + M.r.uniform(-.06, .06), .08 + (i // 3) * .16), .15) for i in range(5)]; L.append(M)
    M = Modello('lume', 'luce', 1, seme=16, emette=AMB); lanterna(M, (.35, .35, 0), 1.35); macerie(M, .08, 2, (.28, .3, 0), (.05, .09)); L.append(M)
    M = Modello('orlo', 'pozza', 1, seme=17); macerie(M, .44, 5, dim=(.08, .18)); trave(M, (-.4, -.2, .03), (.35, .2, .06), .08); L.append(M)
    return dict(modelli=L, pavimento=roccioso('pietra3', 110, 13, (.25, .6), sparsi(30, lambda M, x, y: macerie(M, .1, 2, (x, y, -.02), (.04, .09)))))
