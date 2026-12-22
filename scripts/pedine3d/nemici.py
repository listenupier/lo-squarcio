"""Nemici, boss e alleati: una sagoma propria per ognuno, presa dalla sua illustrazione (art/nemico_*.webp)."""
import math
from figure import *
from pezzi import _m

GRUPPI = {}


def ped(g, nome):
    def deco(f): GRUPPI.setdefault(str(g), []).append((nome, f)); return f
    return deco


def modelli(g, solo=None):
    L = []
    for i, (n, f) in enumerate(GRUPPI[g]):
        if solo and n not in solo: continue
        M = Modello(n, 'figura', seme=i + 7); f(M); L.append(M)
    return L


def grumi(M, c, r, n, dim, col, schiaccia=1, sotto=False):
    """bozzi sparsi su una sfera: sacchi, bubboni, pelliccia"""
    for i in range(n):
        a = 2.4 * i; z = 1 - (i + .5) / n * (2 if sotto else 1.15); q = math.sqrt(max(0, 1 - z * z)); s = dim * M.r.uniform(.75, 1.25)
        palla(M, V(c) + V((q * r[0] * math.cos(a), q * r[1] * math.sin(a), z * r[2])), (s, s, s * schiaccia), col, STOFFA, 1, rug=.08)


def artigli(M, p, d, col='osso2', s=1, n=3):
    m = lungo(p, d)
    for i in range(n): a = (i - (n - 1) / 2) * .5; b = m @ V((math.sin(a) * .022 * s, 0, .015 * s)); tubo(M, [b, m @ V((math.sin(a) * .05 * s, -.012 * s, .045 * s)), m @ V((math.sin(a) * .05 * s, .012 * s, .085 * s))], [.011 * s, .008 * s, .002], 5, col, OSSO)


def muso(M, u, pelle, w=1.1, h=1, mento=1.2, naso=1, luce=None, giu=0):
    x, y, z = u['collo']; viso(M, pelle, w, h, mento, naso, pos=(x, y - giu * .6, z - giu), luce=luce); return V((x, y - giu * .6, z - giu))


def berretto(M, c, col='cuoio2', w=1.1):
    tornio(M, [(.07 * w, 0), (.092 * w, .025), (.08 * w, .05), (.0, .058)], c + V((0, .0, .155)), (.12, 0, 0), 10, col, STOFFA); palla(M, c + V((0, -.085 * w, .158)), (.11 * w, .07, .016), 'notte', STOFFA, 1)


def uncino(M, p, d, s=1, col='ruggine'):
    m = lungo(p, d); tubo(M, [m @ V(q) for q in ((0, 0, 0), (0, 0, .16 * s), (.03 * s, 0, .23 * s), (.09 * s, 0, .25 * s), (.135 * s, 0, .20 * s), (.13 * s, 0, .13 * s))], [.013, .013, .017, .017, .013, .002], 6, col, FERRO)


def anelli(M, P, r, passo=.03, col='corda', tipo=STOFFA, n=8, a=.10):
    """tubo a trefoli: fune o catena grossa che si muove"""
    pp = [V(p) for p in P]; Q = []
    for i in range(len(pp) - 1):
        p0, p1, p2, p3 = pp[max(i - 1, 0)], pp[i], pp[i + 1], pp[min(i + 2, len(pp) - 1)]; k = max(2, int((p2 - p1).length / passo))
        for j in range(k): t = j / k; Q.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    Q.append(pp[-1]); R = r if callable(r) else (lambda t: r); N = len(Q) - 1; tubo(M, Q, [R(i / N) * (1 + (a if i % 2 else -a)) for i in range(N + 1)], n, col, tipo); return Q


# ---------- 1. Haldrim ----------
@ped(1, 'harkul')
def f(M):
    u = uomo(M, piedi=((-.13, .0), (.13, -.03)), largo=.16, spalle=(0, -.03, .585), mani=((-.25, -.12, .33), (.25, -.08, .33)), torso='cuoio', braccia='pelle', gambe='cuoio2', guanti='ruggine', grosso=1.3, pancia=.045)
    pannello(M, (0, -.125, .50), .17, .33, 'cuoio2', .02); c = muso(M, u, 'pelle', 1.12, .92, 1.4, 1.1, giu=.02); berretto(M, c); uncino(M, (-.25, -.12, .40), (-.12, -.25, -1), 1.35)
    grumi(M, (-.17, -.02, .60), (.045, .045, .04), 5, .045, 'pelle'); grumi(M, (.17, -.02, .60), (.045, .045, .04), 5, .045, 'pelle')


@ped(1, 'veyrn')
def f(M):
    anelli(M, [(-.32, -.12, .03), (-.12, -.22, .045), (.14, -.16, .05), (.24, .02, .10), (.10, .06, .22), (-.12, .0, .32), (-.24, -.02, .50), (-.17, .0, .72), (.02, .02, .80), (.20, .0, .70), (.22, -.03, .50), (.08, -.10, .40), (-.08, -.12, .46)], lambda t: .062 * min(1, t * 4 + .35) * (1 if t < .9 else 1 - (t - .9) * 5), .034, 'lino', a=.13)
    ruota(M, .12, (.0, .0, .60), (math.pi / 2, 0, 0), .05, 6, 'ruggine', 12); box(M, (.05, .085, .26), (0, .0, .72), col='ruggine', tipo=FERRO); tubo(M, [(0, 0, .84), (0, 0, .92), (.05, 0, .95), (.05, 0, .89)], .014, 5, 'ferro2', FERRO)
    for p in ((-.26, -.06, .56), (.17, -.075, .30), (.1, -.05, .79)): palla(M, p, (.05, .035, .04), 'osso', OSSO, 2); palla(M, V(p) + V((0, -.017, 0)), (.022, .014, .03), 'nero', STOFFA, 1)
    for i in range(6): a = i * 1.1; tubo(M, [(-.08, -.12, .46), (-.08 + .05 * math.cos(a), -.17, .46 + .05 * math.sin(a)), (-.08 + .07 * math.cos(a), -.2, .46 + .1 * math.sin(a))], [.012, .008, .002], 4, 'lino', STOFFA)


@ped(1, 'sodd')
def f(M):
    u = uomo(M, piedi=((-.09, .10), (.10, -.06)), anca=(0, .06, .32), spalle=(0, -.10, .46), largo=.115, mani=((-.15, -.20, .16), (.17, -.20, .20)), torso='marcio', braccia='marcio', gambe='notte', guanti='marcio', stivali='marcio', grosso=.88)
    muso(M, u, 'marcio', .95, .95, 1.1, .8, giu=.075); c = (0, .06, .66)
    palla(M, c, (.38, .32, .36), 'zolfo', STOFFA, 2, rug=.08); grumi(M, c, (.17, .14, .17), 11, .17, 'zolfo', .9)
    for a in (-.5, .5): corda(M, (a * .42, -.06, .50), (a * .1, -.12, .84), -.06, .010)
    for p in ((-.1, .02, .88), (.12, .05, .85)): tornio(M, [(.03, 0), (.016, .03), (.035, .06)], p, (.2, 0, 0), 7, 'zolfo', STOFFA)


@ped(1, 'gruvar')
def f(M):
    # uccello-gru: corpo di piume e ferro, collo a tubo, lanterna crepata per testa
    for sx, p in ((-1, (-.13, .02)), (1, (.14, -.08))):
        tubo(M, [(sx * .10, .06, .62), (sx * .13, .12, .42), (p[0], p[1] + .02, .22), (p[0], p[1], .05)], [.06, .036, .024, .028], 7, 'ruggine', FERRO)
        for a in (-.6, 0, .6): tubo(M, [(p[0], p[1], .05), (p[0] + .08 * math.sin(a), p[1] - .08 * math.cos(a), .045), (p[0] + .14 * math.sin(a), p[1] - .14 * math.cos(a), .0)], [.022, .017, .003], 5, 'osso2', OSSO)
    palla(M, (0, .12, .72), (.36, .54, .36), 'notte', STOFFA, 3, (.25, 0, 0), .05)
    for i in range(34):
        a = 2.4 * i; k = i / 34; b = V((.17 * math.cos(a) * math.sin(.5 + 2.2 * k), .12 + .25 * math.cos(.5 + 2.2 * k) * -1, .72 + .16 * math.sin(a) * math.sin(.5 + 2.2 * k))); lamina(M, lungo(b, (b.x * 1.2, .9, -.35 + b.z * .3 - .2)), [(0, .016), (.09, .028), (.2, .002)], .005, 'pelliccia' if i % 3 else 'ruggine', STOFFA)
    tubo(M, [(0, -.10, .76), (0, -.22, .84), (0, -.25, .98), (0, -.24, 1.10)], [.085, .065, .055, .06], 9, 'ruggine', FERRO, .05)
    for z in (.88, .97, 1.05): cil(M, .068, .068, .022, (0, -.245, z), n=9, col='ferro2', tipo=FERRO)
    lanterna(M, (0, -.25, 1.10), 1.35); cil(M, .072, .072, .17, (0, -.25, 1.14), n=6, col='brace', tipo=LUCE)
    for sx in (-1, 1):
        for q in (0, 1): tubo(M, [(sx * .1, .16 + q * .05, .84), (sx * .26, .26 + q * .06, 1.16)], .010, 4, 'ferro2', FERRO)
        for t in (.25, .5, .75): p = V((sx * .1, .16, .84)).lerp(V((sx * .26, .26, 1.16)), t); tubo(M, [p, p + V((0, .055, .02))], .007, 4, 'ferro2', FERRO)
        catena(M, (sx * .13, -.06, .68), (sx * .17, -.12, .30), .0, .05, .013); uncino(M, (sx * .17, -.12, .32), (0, 0, -1), .5)


def magro(M, pelle='pallido', stracci='lana', curvo=.07, mani=((-.2, -.16, .24), (.2, -.14, .26)), piedi=((-.10, .05), (.10, -.05)), grosso=.8, testa=True, giu=.03, luce=None, dita=True, largo=.115, anca=.35, alte=.58, **k):
    """figura emaciata e curva, stracci ai fianchi, dita lunghe"""
    u = uomo(M, piedi=piedi, anca=(0, .03, anca), spalle=(0, -curvo, alte), largo=largo, mani=mani, torso=pelle, braccia=pelle, gambe=pelle, guanti=pelle, stivali=pelle, grosso=grosso, cintura=stracci)
    for i in range(3):
        for sx in (-1, 1): tubo(M, [(sx * .015, -curvo * .55 - .052 * grosso, .43 + i * .035), (sx * .06 * grosso, -curvo * .55 - .035 * grosso, .425 + i * .038)], .006, 4, 'cuoio2', STOFFA)
    if stracci: veste(M, u, .19, .105, stracci, .14, .09)
    if testa: u['testa'] = muso(M, u, pelle, .95, 1.0, 1.0, .7, luce, giu)
    if dita:
        for m in mani: artigli(M, m, (0, -.25, -1), pelle, 1.0, 4)
    return u


def teschio_su(M, u, s=.095, giu=.02, rx=0, luce=None):
    x, y, z = u['collo']; teschio(M, (x, y - .01 - giu, z - giu), s, 0, rx)
    if luce:
        for sx in (-1, 1): palla(M, (x + sx * s * .36, y - .02 - giu - s * .98, z - giu + s * .98), (s * .3, s * .2, s * .28), luce, LUCE, 1)
    return V((x, y - .01 - giu, z - giu))


def scheletro(M, piedi=((-.09, .03), (.10, -.05)), mani=((-.2, -.12, .33), (.2, -.13, .36)), z=.34, seduto=False, col='osso'):
    a, s = V((0, .01, z)), V((0, -.02, z + .26)); tubo(M, [a, a.lerp(s, .5) + V((0, .02, 0)), s, s + V((0, -.005, .08))], [.03, .024, .026, .02], 6, col, OSSO)
    palla(M, a, (.16, .10, .07), col, OSSO, 2); m = s - V((0, 0, .02))
    for i in range(4):
        q = z + .12 + i * .042; w = .085 - .012 * abs(i - 2)
        for sx in (-1, 1): tubo(M, [(0, .03, q + .015), (sx * w, .0, q + .005), (sx * w * .75, -.065, q - .015), (0, -.075, q - .01)], .0125, 5, col, OSSO)
    for sx, p, h in zip((-1, 1), piedi, mani):
        o = s + V((sx * .115, 0, .005)); osso(M, s + V((0, 0, .01)), o, .018); e = o.lerp(V(h), .5) + V((sx * .04, .04, -.03)); osso(M, o, e, .021); osso(M, e, h, .018); palla(M, h, (.045, .045, .05), col, OSSO, 1); artigli(M, h, (0, -.3, -1), col, .8, 3)
        f = V((p[0], p[1], .04)); k = V((sx * .085, -.20, z + .01)) if seduto else (a + V((sx * .06, 0, 0))).lerp(f, .5) + V((sx * .015, -.035, .01)); osso(M, a + V((sx * .06, 0, -.01)), k, .026); osso(M, k, f, .022); stivale(M, p, sx * .25, .85, col, OSSO)
    return dict(collo=(0, -.025, z + .335), anca=a, spalle=s)


def giro_corda(M, c, rx, ry, col='corda', r=.012, incl=0, n=12):
    tubo(M, [V(c) + V((rx * math.cos(i / n * 6.283), ry * math.sin(i / n * 6.283), incl * math.cos(i / n * 6.283))) for i in range(n + 1)], r, 4, col, STOFFA if col == 'corda' else FERRO)


def giro_catena(M, c, rx, ry, incl=0, sp=.013, n=10):
    P = [V(c) + V((rx * math.cos(i / n * 6.283), ry * math.sin(i / n * 6.283), incl * math.cos(i / n * 6.283))) for i in range(n + 1)]
    for p, q in zip(P, P[1:]): catena(M, p, q, 0, .05, sp)


# ---------- 2. Vessarak ----------
@ped(2, 'ombrell')
def f(M):
    loft(M, [(.0, .30, .24, 0, .02), (.12, .32, .27, 0, .02), (.30, .31, .26, 0, .02), (.36, .29, .24, 0, .02), (.52, .29, .24, 0, .02), (.68, .24, .21, 0, .0), (.82, .17, .17, 0, -.03), (.90, .06, .07, 0, -.02)], 16, 'zolfo', STOFFA, .10, .012)
    giro_corda(M, (0, .02, .34), .31, .26, r=.02); c = (0, -.235, .64)
    for k, col in ((.0, 'zolfo'), (.03, 'zolfo'), (.055, 'cuoio')): tornio(M, [(.155 - k * 1.5, -.05), (.175 - k * 1.5, .0), (.15 - k * 1.5, .035), (.11 - k * 1.4, .0)], V(c) + V((0, k * .7, 0)), (1.45, .2, 0), 14, col, STOFFA, .008)
    palla(M, V(c) + V((0, .02, 0)), (.20, .11, .24), 'nero', STOFFA, 2)
    for sx in (-1, 1): arto(M, [(sx * .25, -.05, .52), (sx * .37, -.12, .34), (sx * .33, -.20, .14)], [.11, .10, .085], 'zolfo'); palla(M, (sx * .33, -.21, .10), (.13, .12, .12), 'cuoio', STOFFA, 1, rug=.1)


@ped(2, 'sivane')
def f(M):
    u = uomo(M, anca=(0, .03, .34), spalle=(0, -.05, .59), mani=((-.10, -.21, .47), (.13, -.20, .44)), torso='lino', braccia='lino', senza_gambe=True, grosso=.85, guanti='pallido'); veste(M, u, 0, .15, 'lino', .10, .13); pannello(M, (0, -.09, .56), .08, .46, 'rosso2', .08); pannello(M, (-.09, -.085, .33), .05, .28, 'rosso', .05)
    teschio_su(M, u, .098, .02, .1); x, y, z = u['collo']
    for i in range(5): box(M, (.006, .01, .03), (x - .03 + i * .015, y - .128, z + .035), col='nero', tipo=STOFFA, bev=0, jit=0)
    for sx, rz in ((-1, .35), (1, -.35)): box(M, (.13, .022, .19), (sx * .062 + .02, -.24, .52), (-.25, 0, rz), 'legno2', LEGNO, 0, 0); box(M, (.10, .012, .155), (sx * .062 + .02, -.252, .523), (-.25, 0, rz), 'nero', PIETRA, 0, 0)
    tornio(M, [(.075, 0), (.10, .02), (.08, .055)], (0, -.045, .59), (0, 0, 0), 12, 'lana', STOFFA, .006)


@ped(2, 'marchak')
def f(M):
    u = uomo(M, piedi=((-.13, .03), (.13, -.03)), largo=.155, spalle=(0, -.07, .57), mani=((-.22, -.18, .36), (.24, -.12, .28)), torso='ruggine', braccia='ruggine', gambe='notte', guanti='notte', stivali='ruggine', grosso=1.25)
    pannello(M, (0, -.135, .50), .19, .34, 'notte', .02); muso(M, u, 'ruggine', 1.08, .98, 1.3, .9, 'brace', .035)
    for i in range(9): a = .3 + i * .32; dente(M, (.17 * math.cos(a), -.02 + .07 * math.sin(a), .60), .08, .014, (-.4 * math.sin(a), .5 * math.cos(a)), 'osso2', 0)
    m = asta(M, (-.22, -.18, .36), (.75, -.12, -.38), .40, .14, .014, 'ferro2', FERRO); box(M, (.10, .10, .05), m @ V((0, 0, .41)), m.to_euler(), 'brace', LUCE, 0, 0); box(M, (.075, .075, .05), m @ V((0, 0, .365)), m.to_euler(), 'ferro', FERRO, 0, 0)


@ped(2, 'dovren')
def f(M):
    # doganiere rospo: ventre enorme, veste d'oro spento, berretto da ufficiale, registro e bilancia
    loft(M, [(0, .25, .21), (.10, .23, .20), (.32, .235, .215, 0, -.02), (.50, .20, .17, 0, .0), (.62, .15, .12, 0, .0), (.68, .10, .09, 0, -.01)], 16, 'ottone', STOFFA, .08, .006)
    pannello(M, (0, -.235, .44), .14, .36, 'cuoio', .0); giro_corda(M, (0, -.02, .40), .235, .215, r=.018)
    for sx in (-1, 1): arto(M, [(sx * .15, 0, .60), (sx * .26, -.05, .47), (sx * .17, -.22, .49)], [.075, .08, .07], 'ottone'); palla(M, (sx * .16, -.24, .49), (.07, .07, .06), 'marcio', STOFFA, 1); stivale(M, (sx * .13, -.16), sx * .3, 1.3, 'marcio')
    palla(M, (0, -.05, .77), (.27, .25, .19), 'marcio', STOFFA, 3); palla(M, (0, -.10, .71), (.29, .20, .10), 'osso2', STOFFA, 2); tubo(M, [(-.125, -.13, .745), (-.05, -.195, .73), (.05, -.195, .73), (.125, -.13, .745)], .006, 4, 'nero', STOFFA)
    for sx in (-1, 1): palla(M, (sx * .075, -.13, .83), (.075, .065, .07), 'marcio', STOFFA, 2); palla(M, (sx * .078, -.16, .835), (.035, .02, .035), 'zolfo', LUCE, 1)
    tornio(M, [(.10, 0), (.15, .035), (.13, .07), (0, .08)], (0, -.03, .855), (.1, 0, 0), 12, 'notte', STOFFA); palla(M, (0, -.14, .86), (.17, .10, .02), 'nero', STOFFA, 1); palla(M, (0, -.165, .90), (.035, .02, .035), 'ottone', FERRO, 1)
    libro(M, (.15, -.27, .54), dim=(.17, .14, .055), col='cuoio2', rot=(.55, 0, -.25)); tubo(M, [(-.23, -.26, .52), (-.09, -.26, .52)], .008, 5, 'ottone', FERRO)
    for sx in (-1, 1): tubo(M, [(-.16 + sx * .07, -.26, .52), (-.16 + sx * .07, -.26, .44)], .003, 3, 'ferro2', FERRO); cil(M, .02, .036, .014, (-.16 + sx * .07, -.26, .425), n=8, col='ottone', tipo=FERRO)


# ---------- 3. Corvenne ----------
def rametti(M, p, d, n=3, l=.2, r=.013, col='legno2'):
    for i in range(n):
        e = (V(d).normalized() + V([M.r.uniform(-.55, .55) for _ in range(3)])).normalized(); q = V(p) + e * l * .5 + V((0, 0, .02)); tubo(M, [p, q, q + (e + V([M.r.uniform(-.6, .6) for _ in range(3)])).normalized() * l * .5], [r, r * .7, .002], 5, col, LEGNO, .1)
        tubo(M, [q, q + (e + V([M.r.uniform(-.9, .9) for _ in range(3)])).normalized() * l * .4], [r * .6, .002], 4, col, LEGNO)


@ped(3, 'isvar')
def f(M):
    u = uomo(M, mani=((-.24, -.12, .30), (.24, -.12, .30)), torso='muschio', braccia='muschio', gambe='muschio', guanti='legno', stivali='legno2', tipo_st=LEGNO, grosso=1.08, largo=.14); muso(M, u, 'marcio', 1, 1, 1.1, 1)
    mantello(M, [(.655, .11, .09, 0), (.45, .17, .12, .01), (.22, .19, .15, .03)], 1.9, 'verde', .08, .1)
    for sx in (-1, 1): rametti(M, (sx * .14, .02, .63), (sx * .7, .1, 1), 4, .30); rametti(M, (sx * .19, -.03, .48), (sx, 0, .3), 2, .16); artigli(M, (sx * .24, -.12, .30), (sx * .1, -.2, -1), 'legno', 1.8, 4); rametti(M, (sx * .11, .0, .05), (sx, -.6, -.1), 2, .14)
    for i in range(4): tubo(M, [(-.08 + i * .05, -.085, .38), (-.03 + i * .02, -.105, .48), (.06 - i * .04, -.09, .60)], [.012, .014, .008], 5, 'legno', LEGNO, .1)
    rametti(M, (0, .03, .80), (0, .3, 1), 4, .16, .01)


@ped(3, 'moroth')
def f(M):
    u = uomo(M, mani=((-.21, -.08, .30), (.21, -.10, .32)), torso='nero', braccia='nero', gambe='nero', guanti='nero', stivali='nero', cintura=None, grosso=.92); x, y, z = u['collo']; palla(M, (x, y, z + .1), (.14, .15, .19), 'nero', STOFFA, 2, rug=.08)
    for i in range(120):
        a = M.r.uniform(0, 6.283); t = M.r.random() ** 1.2; zz = .04 + .84 * t; q = (.12 + .10 * math.sin(3.1 * min(1, zz)) + M.r.random() ** 2 * .16) * (.7 if zz > .72 else 1); p = V((q * 1.2 * math.cos(a), q * math.sin(a), zz)); s = M.r.uniform(.014, .024)
        lamina(M, lungo(p, [M.r.uniform(-1, 1) for _ in range(3)]), [(-s, .002), (0, s * .75), (s * 1.3, .002)], s * .3, 'nero' if i % 4 else 'rosso2', STOFFA)
    for sx in (-1, 1): palla(M, (x + sx * .03, y - .075, z + .11), (.024, .016, .018), 'rosso', LUCE, 1)


@ped(3, 'pellun')
def f(M):
    tubo(M, [(0, .02, .0), (0, .02, .16), (.01, .01, .36), (0, .02, .56), (0, .03, .70)], [.24, .19, .175, .15, .11], 12, 'marcio', LEGNO, .08); grumi(M, (0, -.03, .22), (.19, .17, .10), 10, .11, 'marcio')
    for i in range(7): a = i * .9 + .3; tubo(M, [(.14 * math.cos(a), .02 + .14 * math.sin(a), .16), (.25 * math.cos(a), .02 + .24 * math.sin(a), .07), (.35 * math.cos(a + .2), .02 + .33 * math.sin(a + .2), .005)], [.07, .045, .008], 6, 'marcio', LEGNO, .1)
    for i, (dx, dy, dz) in enumerate(((-.32, -.03, .82), (.33, -.02, .85), (-.14, .1, 1.0), (.14, .08, 1.04))): tubo(M, [(dx * .2, .02, .58), (dx * .75, dy, .70), (dx, dy, dz)], [.065, .04, .02], 6, 'marcio', LEGNO, .1); rametti(M, (dx, dy, dz), (dx, 0, .8), 3, .16, .014, 'legno2')
    for sx in (-1, 1): palla(M, (sx * .062, -.145, .52), (.075, .05, .06), 'nero', STOFFA, 1); palla(M, (sx * .062, -.165, .52), (.028, .02, .026), 'zolfo', LUCE, 1); tubo(M, [(sx * .015, -.16, .535), (sx * .07, -.165, .57), (sx * .12, -.13, .575)], .018, 5, 'marcio', LEGNO, .1)
    palla(M, (0, -.15, .39), (.13, .07, .15), 'nero', STOFFA, 2)
    for i in range(6): dente(M, (-.05 + i * .02, -.185, .455 if i % 2 else .325), .05, .010, (3.14 if i % 2 else 0, 0), 'osso', 0)
    for p in ((-.24, -.10, .50), (.25, -.10, .53), (-.30, -.05, .70), (.17, -.13, .74)): tubo(M, [V(p) + V((0, 0, .13)), p], .005, 4, 'legno2', LEGNO); palla(M, p, (.095, .095, .10), 'viola', STOFFA, 2); palla(M, V(p) + V((.005, -.04, -.01)), (.05, .03, .05), 'rosso', STOFFA, 1)


@ped(3, 'sarvik')
def f(M):
    u = magro(M, 'verde', 'notte', .13, ((-.22, -.20, .40), (.23, -.17, .27)), grosso=.95, testa=False, largo=.14, alte=.66, anca=.40); pannello(M, (0, -.12, .57), .17, .40, 'cuoio2', .02); cappuccio(M, dict(collo=(0, -.17, .64)), 'verde', 'verde', None, .95); teschio(M, (0, -.20, .65), .075)
    c = V((-.22, -.20, .40))
    for k in (-.16, .16): m = lungo(c + V((.02, -.02, -.02)), (.62 + k, -.25, -.42 + k * 1.2)); lamina(M, m, [(.0, .012), (.10, .034), (.36, .024), (.44, .002)], .010, 'ruggine', FERRO); tubo(M, [c + V((.02, -.02, -.02)), m @ V((0, 0, -.16))], .013, 5, 'legno', LEGNO)
    palla(M, c + V((.02, -.02, -.02)), (.04, .04, .04), 'ferro2', FERRO, 1); rametti(M, (.10, -.09, .62), (.4, .5, 1), 3, .20); rametti(M, (-.10, -.09, .62), (-.4, .5, 1), 3, .20)


# ---------- 4. Dolmor ----------
def fumo(M, P, r, col=(.66, .63, .68), n=7):
    anelli(M, P, r, .04, col, STOFFA, n, .10)


@ped(4, 'aelwyn')
def f(M):
    u = magro(M, 'pallido', 'lana', .06, ((-.21, -.10, .27), (.20, -.14, .30)), testa=False); c = teschio_su(M, u, .092, .02, -.15); palla(M, c + V((0, -.085, .02)), (.055, .04, .075), 'nero', STOFFA, 1); tornio(M, [(.07, 0), (.095, .02), (.075, .05)], (0, -.05, .585), (.1, 0, 0), 11, 'lana', STOFFA, .006)
    fumo(M, [c + V((0, -.10, .02)), (.10, -.22, .60), (.20, -.20, .44), (.14, -.26, .26), (.26, -.16, .12), (.0, -.26, .05), (-.24, -.12, .04)], lambda t: .022 + .045 * t if t < .85 else .06 * (1 - t) / .15 + .004)
    fumo(M, [(.25, .05, .03), (.08, .24, .05), (-.18, .18, .04), (-.30, .0, .03)], lambda t: .045 * math.sin(3.14 * min(.98, t + .02)) + .004)


@ped(4, 'lurr')
def f(M):
    # bestia curva coperta d'aculei, col palo da pesca che le cresce dalla schiena e un'esca impiccata con la lanterna
    u = uomo(M, piedi=((-.12, .12), (.12, .02)), anca=(0, .12, .30), spalle=(0, -.06, .46), largo=.15, mani=((-.21, -.20, .06), (.21, -.18, .06)), torso='muschio', braccia='muschio', gambe='muschio', guanti='muschio', stivali='muschio', grosso=1.25); muso(M, u, 'muschio', 1.02, .9, 1.4, .6, 'zolfo', .10)
    for m in ((-.21, -.20, .06), (.21, -.18, .06)): artigli(M, m, (0, -1, -.3), 'osso2', 1.1, 4)
    for i in range(22): a = 2.4 * i; k = i / 22; dente(M, (.13 * math.cos(a), .10 - .16 * k + .04 * math.sin(a), .42 + .12 * k + .03 * abs(math.sin(a))), .15, .014, (.7, .7 * math.cos(a)), 'legno2', 0)
    tubo(M, [(.02, .10, .48), (.06, .10, .80), (-.02, -.05, 1.02), (-.18, -.18, 1.04), (-.26, -.22, .96)], [.028, .022, .016, .012, .008], 6, 'legno', LEGNO, .1); corda(M, (-.26, -.22, .97), (-.26, -.22, .84), 0, .006, 2)
    loft(M, [(.56, .05, .035), (.68, .04, .03), (.76, .05, .035), (.80, .025, .025)], 9, 'notte', STOFFA, .15, pos=(-.26, -.22, 0)); palla(M, (-.26, -.235, .82), (.055, .055, .065), 'pallido', STOFFA, 2); lanterna(M, (-.26, -.24, .40), .75); cil(M, .042, .042, .085, (-.26, -.24, .425), n=6, col='zolfo', tipo=LUCE); corda(M, (-.26, -.24, .50), (-.26, -.23, .60), 0, .005, 2)


@ped(4, 'dolven')
def f(M):
    u = uomo(M, piedi=((-.10, .04), (.13, -.06)), spalle=(0, -.05, .57), mani=((-.19, -.15, .32), (.19, -.16, .36)), torso='pallido', braccia='pallido', gambe='pallido', guanti='pallido', stivali='pallido', grosso=1.05, cintura=None); x, y, z = u['collo']; teschio_su(M, u, .095, .03)
    for i in range(9): zz = .33 + i * .031; w = .088 + .035 * math.sin((zz - .33) * 6); giro_corda(M, (0, -.05 * (zz - .33) / .24, zz), w + .012, w * .8 + .008, r=.012, incl=.012 * (-1) ** i, n=10)
    for sx in (-1, 1):
        for k in range(4): p = V((sx * .16, -.03, .52)).lerp(V((sx * .19, -.14, .35)), k / 3.); giro_corda(M, p + V((sx * .02, .02, -.01)), .048, .048, r=.009, n=8)
        for k in range(3): giro_corda(M, (sx * .10, -.02, .14 + k * .055), .052, .05, r=.009, n=8)
        tubo(M, [(x + sx * .06, y, z + .15), (x + sx * .12, y - .01, z + .20), (x + sx * .14, y - .04, z + .28)], [.026, .018, .003], 6, 'osso2', OSSO)
    for i in range(3): giro_corda(M, (0, -.06, z + .04 + i * .04), .088, .098, r=.010, n=10)
    anelli(M, [(.10, .05, .40), (.24, .16, .18), (.30, .02, .02), (.14, -.24, .015), (-.14, -.26, .015), (-.32, -.05, .015)], .012, .06, 'corda', n=4)


@ped(4, 'mirak')
def f(M):
    u = uomo(M, anca=(0, .02, .42), spalle=(0, -.02, .74), largo=.14, mani=((-.21, -.17, .50), (.25, -.10, .62)), torso='viola', braccia='viola', senza_gambe=True, grosso=1.0, guanti='osso2'); veste(M, u, 0, .20, 'viola', .13, .17); mantello(M, [(.80, .13, .10, 0), (.62, .20, .14, .01), (.3, .22, .19, .04), (.04, .27, .24, .07)], 1.6, 'viola', .08, .10, 12)
    gabbia_toracica(M, (0, -.03, .60), .19, 0, 4) if False else [tubo(M, [(sx * .01, -.10, .58 + i * .035), (sx * .075, -.085, .57 + i * .037)], .009, 4, 'osso', OSSO) for i in range(4) for sx in (-1, 1)]; cappuccio(M, u, 'viola', 'nero', None, 1.1); x, y, z = u['collo']; palla(M, (x, y - .065, z + .06), (.06, .04, .11), 'nero', STOFFA, 2)
    for sx in (-1, 1): tubo(M, [(x + sx * .05, y, z + .20), (x + sx * .17, y - .02, z + .22), (x + sx * .27, y - .01, z + .29), (x + sx * .27, y, z + .39), (x + sx * .20, y, z + .42)], [.034, .032, .024, .013, .002], 7, 'osso2', OSSO, .06); grumi(M, (sx * .15, -.01, .77), (.05, .05, .04), 4, .07, 'osso2')
    m = asta(M, (.25, -.10, .62), (.06, -.05, 1), .36, .60, .016, 'legno2'); tornio(M, [(.02, 0), (.035, .06), (.07, .11), (.055, .10)], m @ V((0, 0, .33)), m.to_euler(), 9, 'osso2', OSSO)
    anelli(M, [(-.12, -.18, .53), (-.22, -.20, .48), (-.31, -.22, .36), (-.33, -.25, .22)], lambda t: .014 + .05 * t * t, .05, 'osso2', OSSO, 8, .05)


# ---------- 5. Ymrath ----------
def campanella(M, p, r, col='ottone', rot=(0, 0, 0)):
    tornio(M, [(r, 0), (r * .82, r * .35), (r * .62, r * 1.05), (r * .45, r * 1.45), (.0, r * 1.6)], p, rot, 10, col, FERRO); palla(M, V(p) + V((0, 0, .0)), (r * .5, r * .5, r * .5), 'ferro', FERRO, 1)


@ped(5, 'nuvren')
def f(M):
    u = uomo(M, spalle=(0, -.03, .60), largo=.14, mani=((-.06, -.20, .46), (.25, -.12, .72)), torso='notte', braccia='notte', senza_gambe=True, grosso=1.08, guanti='marcio'); veste(M, u, 0, .19, 'notte', .12, .165); mantello(M, [(.66, .13, .10, 0), (.5, .18, .13, .01), (.3, .2, .17, .03)], 2.2, 'lana', .10, .1, 13); cappuccio(M, u, 'lana', 'nero', 'pallido', 1.05)
    for i in range(12): a = i * .52; tubo(M, [(.13 * math.cos(a), -.01 + .11 * math.sin(a), .60), (.18 * math.cos(a), -.01 + .15 * math.sin(a), .48), (.18 * math.cos(a + .1), .0 + .155 * math.sin(a + .1), .34 - .05 * (i % 3))], [.012, .010, .003], 4, 'verde', STOFFA)
    campanella(M, (.27, -.14, .76), .115); tubo(M, [(.25, -.12, .72), (.27, -.13, .93), (.27, -.14, .95)], .012, 5, 'corda', STOFFA); anelli(M, [(-.06, -.20, .46), (.05, -.24, .30), (.10, -.27, .10), (.22, -.22, .02)], .012, .05, 'verde', n=5)


@ped(5, 'ghel')
def f(M):
    ruota(M, .43, (0, .06, .47), (math.pi / 2, 0, 0), .09, 8, 'legno2', 18)
    for i in range(6): a = i * 1.047 + .3; box(M, (.09, .11, .05), (.40 * math.cos(a), .06, .47 + .40 * math.sin(a)), (0, -a, 0), 'ruggine', FERRO, 0, 0)
    u = uomo(M, piedi=((-.17, -.03), (.17, -.03)), anca=(0, -.04, .36), spalle=(0, -.05, .58), largo=.12, mani=((-.27, -.04, .70), (.27, -.04, .70)), gomiti=((-.21, -.05, .60), (.21, -.05, .60)), torso='pallido', braccia='pallido', gambe='pallido', guanti='pallido', stivali='pallido', grosso=.84); veste(M, u, .24, .10, 'lana', .12, .07)
    muso(M, u, 'pallido', .92, .95, 1.1, .8, giu=.05)
    for i in range(7): dente(M, (-.06 + i * .02, .0, .78), .10, .008, (.2, (i - 3) * .2), 'cuoio2', 0)
    for sx in (-1, 1): box(M, (.07, .07, .03), (sx * .255, -.04, .665), (0, 0, 0), 'ruggine', FERRO, 0, 0); trave(M, (sx * .20, .14, 0), (sx * .05, .13, .47), .05, 'legno') if False else tubo(M, [(sx * .24, .16, 0), (sx * .05, .12, .47)], .026, 5, 'legno', LEGNO)


@ped(5, 'isaule')
def f(M):
    u = scheletro(M, mani=((-.21, -.12, .32), (.24, -.12, .44)), z=.38, col='osso'); teschio_su(M, u, .10, .01); bastone(M, (.24, -.13, .44), (.02, -.02, 1), .05, .43); veste(M, dict(anca=V((0, .01, .37))), .22, .09, 'cuoio', .15, .08)
    for i, p in enumerate(((-.05, -.12, .44), (.06, -.12, .47), (.0, -.135, .36), (-.09, -.09, .54), (.10, -.09, .37))): campanella(M, p, .038 - .003 * (i % 2)); tubo(M, [V(p) + V((0, 0, .055)), V(p) + V((0, .05, .10))], .007, 4, 'legno', LEGNO)
    tubo(M, [(.10, 0, .66), (.17, .01, .82), (.23, -.01, .90), (.25, -.02, .87)], [.02, .016, .012, .006], 5, 'legno', LEGNO, .1); campanella(M, (.25, -.02, .77), .055); rametti(M, (-.11, .0, .66), (-.4, .2, 1), 3, .15, .010, 'legno')


@ped(5, 'kordath')
def f(M):
    # bruto in ginocchio, testa saldata in un battaglio di campana
    for sx in (-1, 1): arto(M, [(sx * .13, .08, .24), (sx * .24, -.16, .13), (sx * .20, .16, .07)], [.13, .11, .07], 'lana'); arto(M, [(sx * .27, -.02, .66), (sx * .40, -.10, .42), (sx * .36, -.24, .12)], [.13, .105, .085], 'lana'); palla(M, (sx * .36, -.27, .075), (.17, .19, .14), 'lana', STOFFA, 2); palla(M, (sx * .27, 0, .68), (.27, .26, .25), 'lana', STOFFA, 2)
    loft(M, [(.08, .21, .20, 0, .04), (.25, .27, .27, 0, -.02), (.42, .27, .25, 0, .0), (.62, .29, .21, 0, .02), (.76, .17, .14, 0, .0)], 14, 'lana'); palla(M, (0, -.14, .74), (.21, .21, .23), 'lana', STOFFA, 3)
    for sx in (-1, 1): palla(M, (sx * .045, -.235, .755), (.05, .03, .03), 'nero', STOFFA, 1)
    box(M, (.09, .02, .012), (0, -.245, .68), col='nero', tipo=STOFFA, bev=0); tornio(M, [(.15, -.02), (.155, .04), (.12, .09), (.10, .26), (.115, .33), (.125, .36), (0, .37)], (0, -.09, .81), (.12, 0, 0), 14, 'acciaio2', FERRO)
    for k, (z, i) in enumerate(((.35, .06), (.45, -.08), (.56, .10), (.64, -.05))): giro_corda(M, (0, .0, z), .292, .262, r=.018, incl=i, n=14)
    for sx in (-1, 1):
        for k in range(3): giro_corda(M, (sx * .385, -.13 - k * .035, .36 - k * .08), .11, .11, r=.013, n=9)


# ---------- 6. Selvane ----------
@ped(6, 'dolgrim')
def f(M):
    box(M, (.44, .60, .05), (0, .05, .22), col='ferro', tipo=FERRO); bm = bmesh.new()
    A = [bm.verts.new(p) for p in ((-.19, -.22, .25), (.19, -.22, .25), (.19, .32, .25), (-.19, .32, .25))]; B = [bm.verts.new(p) for p in ((-.25, -.27, .58), (.25, -.27, .58), (.25, .38, .58), (-.25, .38, .58))]
    for i in range(4): j = (i + 1) % 4; bm.faces.new((A[i], A[j], B[j], B[i]))
    bm.faces.new(B); bm.faces.new(A[::-1]); M.agg(bm, _m((0, 0, 0)), 'legno2', LEGNO)
    for y in (-.27, .37): box(M, (.54, .035, .05), (0, y, .57), col='ruggine', tipo=FERRO)
    for sx in (-1, 1):
        box(M, (.035, .68, .05), (sx * .255, .05, .57), col='ruggine', tipo=FERRO)
        for y in (-.14, .24): ruota(M, .11, (sx * .25, y, .11), (0, math.pi / 2, 0), .05, 6, 'ferro2', 12)
        for y in (-.24, .10, .34): tubo(M, [(sx * .22, y, .30), (sx * .36, y - .05, .36), (sx * .42, y - .11, .0)], [.03, .024, .004], 6, 'carne', STOFFA, .08)
    grumi(M, (0, .10, .58), (.20, .24, .12), 14, .13, 'carne'); tubo(M, [(0, .10, .62), (0, -.04, .74), (0, -.20, .80), (0, -.40, .80)], [.15, .15, .12, .05], 9, 'carne', STOFFA, .08); tubo(M, [(0, -.10, .58), (0, -.26, .56), (0, -.40, .53)], [.12, .09, .035], 9, 'carne', STOFFA, .08); palla(M, (0, -.24, .67), (.15, .26, .13), 'rosso2', STOFFA, 2)
    for i in range(6):
        for sx in (-1, 1): dente(M, (sx * (.095 - .012 * i), -.18 - i * .038, .735), .075, .014, (3.14, 0), 'osso', 0); dente(M, (sx * (.075 - .010 * i), -.20 - i * .033, .585), .065, .013, (0, 0), 'osso', 0)
    for sx in (-1, 1): palla(M, (sx * .085, -.18, .83), (.045, .045, .04), 'brace', LUCE, 1)


def casco(M, c, col='ferro2'):
    tornio(M, [(.115, 0), (.112, .012), (.090, .02), (.084, .055), (.055, .09), (0, .10)], c + V((0, 0, .13)), (.08, 0, 0), 12, col, FERRO); cil(M, .026, .026, .025, c + V((0, -.092, .165)), (1.5, 0, 0), 8, 'ferro', FERRO)


def piccone(M, p, d, su=.36, giu=.2, s=1):
    m = asta(M, p, d, su, giu, .016); tubo(M, [m @ V(q) for q in ((-.20 * s, 0, su - .07 * s), (-.10 * s, 0, su - .015), (0, 0, su), (.10 * s, 0, su - .015), (.20 * s, 0, su - .07 * s))], [.003, .018, .026, .018, .003], 6, 'ruggine', FERRO)


@ped(6, 'vesk')
def f(M):
    u = uomo(M, mani=((-.23, -.13, .36), (.20, -.08, .33)), torso='lana', braccia='lana', gambe='cuoio2', guanti='cuoio2', grosso=1.02); veste(M, u, .22, .125, 'lana', .08, .10); c = teschio_su(M, u, .092, .0); casco(M, c + V((0, .015, -.0)))
    palla(M, (0, -.06, .50), (.15, .09, .20), 'nero', STOFFA, 2); palla(M, (0, -.085, .49), (.095, .06, .14), 'brace', LUCE, 2, rug=.12)
    for i in range(3):
        for sx in (-1, 1): tubo(M, [(sx * .085, -.07, .44 + i * .05), (sx * .05, -.115, .435 + i * .05), (sx * .015, -.118, .43 + i * .05)], [.012, .010, .003], 5, 'osso', OSSO)
    piccone(M, (-.23, -.13, .36), (.03, -.10, -1), .32, .12, .9)


@ped(6, 'tilmar')
def f(M):
    u = uomo(M, piedi=((-.09, .07), (.10, -.05)), anca=(0, .05, .33), spalle=(0, -.06, .54), largo=.112, mani=((-.09, -.18, .55), (.17, -.24, .47)), torso='viola', braccia='viola', gambe='zolfo', guanti='pallido', grosso=.9); mantello(M, [(.60, .10, .08, -.03), (.45, .14, .11, .0), (.17, .17, .15, .04)], 1.9, 'viola', .06, .07, 11); c = muso(M, u, 'pallido', .95, .95, .8, 1.4, giu=.03); berretto(M, c, 'viola', 1.05)
    lanterna(M, (.18, -.27, .24), 1.15); cil(M, .062, .062, .13, (.18, -.27, .275), n=6, col=(1, .78, .42), tipo=LUCE); tubo(M, [(.18, -.27, .47), (.18, -.27, .50)], .02, 5, 'ferro2', FERRO)


@ped(6, 'aurgon')
def f(M):
    u = uomo(M, piedi=((-.14, .02), (.14, -.03)), largo=.17, anca=(0, 0, .38), spalle=(0, -.04, .68), mani=((-.19, -.19, .44), (.27, -.08, .38)), torso='cuoio', braccia='ruggine', gambe='cuoio2', guanti='pelle', grosso=1.32, pancia=.03); mantello(M, [(.75, .15, .11, -.02), (.58, .22, .15, .0), (.20, .24, .18, .04)], 2.25, 'ruggine', .05, .06, 13); pannello(M, (0, -.15, .55), .16, .34, 'cuoio2', .02)
    c = muso(M, u, 'pelle', 1.15, .98, 1.5, 1.2, 'brace', .02); berretto(M, c, 'notte', 1.18); orecchie(M, .04, 'pelle', 1.1); piccone(M, (-.19, -.19, .44), (.55, -.15, -.62), .40, .26, 1.25); tubo(M, [(-.06, -.09, .72), (0, -.155, .60), (.06, -.09, .72)], .006, 4, 'ferro2', FERRO); cil(M, .014, .014, .05, (0, -.165, .565), (0, .6, 0), 7, 'ottone', FERRO)


# ---------- 7. Noruun ----------
@ped(7, 'bardel')
def f(M):
    u = uomo(M, spalle=(0, -.01, .62), mani=((-.19, -.09, .32), (.19, -.09, .32)), torso='lana', braccia='lana', senza_gambe=True, grosso=.95, guanti='osso2'); veste(M, u, 0, .165, 'lana', .13, .14); mantello(M, [(.69, .11, .09, 0), (.5, .15, .12, .01), (.3, .17, .14, .02), (.05, .2, .18, .04)], 1.3, 'acciaio2', .09, .10); cappuccio(M, u, 'lana', 'pallido', None, 1.02); x, y, z = u['collo']
    for sx in (-1, 1): palla(M, (x + sx * .026, y - .058, z + .115), (.026, .014, .018), 'nero', STOFFA, 1); pannello(M, (sx * .06, -.10, .58), .04, .48, 'osso2', .07); artigli(M, (sx * .19, -.09, .32), (0, -.2, -1), 'osso2', 1.1, 4)
    for i in range(5): box(M, (.005, .012, .032), (x - .028 + i * .014, y - .064, z + .055), col='nero', tipo=STOFFA, bev=0, jit=0)


@ped(7, 'yune')
def f(M):
    c = V((0, 0, .54)); cil(M, .38, .38, .05, c + V((0, .03, 0)), (math.pi / 2, 0, 0), 20, 'ruggine', FERRO); tornio(M, [(.37, 0), (.385, .03), (.35, .055), (.31, .03), (.25, .07), (0, .11)], c + V((0, -.0, 0)), (math.pi / 2, 0, 0), 20, 'ottone', FERRO)
    palla(M, c + V((0, -.08, .0)), (.44, .16, .52), 'ottone', FERRO, 3)
    for sx in (-1, 1): palla(M, c + V((sx * .10, -.145, .06)), (.11, .05, .06), 'nero', STOFFA, 1); tubo(M, [c + V((sx * .03, -.165, .085)), c + V((sx * .10, -.16, .125)), c + V((sx * .17, -.12, .115))], [.022, .022, .01], 6, 'ottone', FERRO); catena(M, c + V((sx * .22, .02, .28)), (sx * .34, .05, 1.0), 0, .06, .016); catena(M, c + V((sx * .28, .02, -.26)), (sx * .33, -.02, .02), 0, .06, .014); tubo(M, [c + V((sx * .06, -.15, -.06)), c + V((sx * .11, -.13, -.13))], .012, 5, 'cuoio2', FERRO)
    loft(M, [(0, .035, .035), (.12, .018, .025)], 7, 'ottone', FERRO, pos=c + V((0, -.165, -.07))); box(M, (.13, .02, .016), c + V((0, -.155, -.145)), col='nero', tipo=STOFFA, bev=0)
    for i in range(5): dente(M, c + V((-.045 + i * .022, -.165, -.135)), .03, .008, (3.14, 0), 'osso2', 0)
    for sx in (-1, 1): tubo(M, [(sx * .36, .05, 0), (sx * .36, .05, 1.0)], .024, 6, 'legno2', LEGNO); cil(M, .07, .05, .04, (sx * .36, .05, 0), n=7, col='pietra2')
    tubo(M, [(-.40, .05, 1.0), (.40, .05, 1.0)], .026, 6, 'legno2', LEGNO)


@ped(7, 'karth')
def f(M):
    u = magro(M, 'rosso', 'lana', .08, ((-.24, -.12, .22), (.24, -.12, .24)), ((-.13, .02), (.13, -.04)), grosso=.86); c = u['testa']
    for sx in (-1, 1): palla(M, c + V((sx * .036, -.082, .115)), (.038, .035, .038), 'zolfo', OSSO, 2); box(M, (.007, .008, .028), c + V((sx * .036, -.100, .115)), col='nero', tipo=STOFFA, bev=0, jit=0)
    palla(M, c + V((0, -.085, .035)), (.075, .05, .065), 'nero', STOFFA, 2); anelli(M, [c + V((0, -.09, .035)), c + V((.01, -.15, -.01)), c + V((-.03, -.16, -.13)), c + V((.03, -.17, -.25)), c + V((.09, -.20, -.24))], lambda t: .024 * (1 - t * .75), .03, (.66, .16, .17), STOFFA, 7, .05)


@ped(7, 'menulor')
def f(M):
    u = uomo(M, anca=(0, .01, .42), spalle=(0, -.01, .76), largo=.135, mani=((-.25, -.10, .60), (.24, -.16, .60)), torso='rosso2', braccia='rosso2', senza_gambe=True, grosso=1.0, guanti='osso2'); veste(M, u, 0, .20, 'rosso2', .10, .17); mantello(M, [(.82, .12, .10, 0), (.6, .17, .14, .01), (.3, .21, .18, .03), (0, .27, .25, .06)], 2.2, 'rosso2', .06, .05, 14); pannello(M, (0, -.10, .74), .10, .66, 'lino', .10)
    for sx in (-1, 1): pannello(M, (sx * .10, -.09, .72), .045, .60, 'lino', .10); arto(M, [(sx * .20, -.06, .60), (sx * .235, -.12, .56)], [.05, .08], 'rosso2'); grumi(M, (sx * .15, 0, .79), (.05, .05, .04), 5, .06, 'osso2'); dente(M, (sx * .17, 0, .81), .12, .018, (0, sx * .6), 'osso', 0)
    x, y, z = u['collo']; palla(M, (x, y, z + .10), (.13, .14, .17), 'rosso2', STOFFA, 2); tubo(M, [(x, y - .04, z + .13), (x, y - .10, z + .09), (x, y - .16, z + .02)], [.058, .045, .022], 8, 'osso', OSSO)
    for sx in (-1, 1):
        palla(M, (x + sx * .034, y - .078, z + .125), (.032, .025, .03), 'nero', STOFFA, 1); o = V((x + sx * .04, y - .02, z + .18)); tubo(M, [o, o + V((sx * .08, 0, .08)), o + V((sx * .10, 0, .17)), o + V((sx * .17, 0, .23))], [.018, .015, .012, .002], 5, 'osso2', OSSO)
        for a, b in (((sx * .08, 0, .08), (sx * .15, 0, .10)), ((sx * .10, 0, .16), (sx * .05, 0, .23)), ((0, 0, .02), (sx * .01, 0, .16))): tubo(M, [o + V(a), o + V(b)], [.012, .002], 5, 'osso2', OSSO)
    m = asta(M, (-.25, -.10, .60), (-.02, -.02, 1), .42, .60, .015, 'legno2'); teschio(M, m @ V((0, 0, .40)), .055, corna=True); artigli(M, (.24, -.17, .61), (.1, -.5, 1), 'osso2', 1.1, 4)


# ---------- 8. Thessalor ----------
@ped(8, 'nereth')
def f(M):
    u = uomo(M, piedi=((-.12, .04), (.13, -.04)), largo=.155, spalle=(0, -.05, .575), mani=((-.23, -.13, .26), (.22, -.14, .30)), torso='marcio', braccia='marcio', gambe='muschio', guanti='marcio', stivali='marcio', grosso=1.28, pancia=.075, cintura=None); veste(M, u, .22, .145, 'muschio', .12, .12); c = muso(M, u, 'marcio', 1.12, 1.0, 1.4, .9, 'pallido', .03); capelli_bagnati(M, c, 'nero')
    for p in ((-.2, -.1, .30), (.2, -.12, .34), (-.1, -.12, .22), (.12, -.13, .25), (0, -.16, .24)): tubo(M, [p, V(p) - V((0, 0, .10 + .05 * M.r.random()))], [.012, .003], 5, 'nero', STOFFA)
    palla(M, (0, -.02, .004), (.62, .52, .02), 'nero', STOFFA, 2)


def capelli_bagnati(M, c, col='notte', n=10, l=.17):
    for i in range(n): a = .35 + i * (math.pi * 1.0 / (n - 1)) * .8; tubo(M, [c + V((.03 * math.cos(a), .01 + .03 * math.sin(a), .20)), c + V((.080 * math.cos(a), .08 * math.sin(a), .15)), c + V((.092 * math.cos(a), .085 * math.sin(a), .20 - l * M.r.uniform(.8, 1.3)))], [.02, .018, .003], 5, col, STOFFA)


@ped(8, 'tuul')
def f(M):
    tubo(M, [(0, .30, .50), (0, .20, .42), (0, .06, .34), (0, -.06, .28)], [.085, .075, .10, .11], 10, 'pallido', STOFFA, .04); loft(M, [(0, .09, .09), (.02, .06, .06)], 9, 'rosso2', STOFFA, pos=(0, .305, .50)); palla(M, (0, -.02, .29), (.32, .30, .16), 'pallido', STOFFA, 3, (.2, 0, 0)); osso(M, (0, .28, .48), (0, .36, .55), .022)
    for i, (x, l, y0) in enumerate(((-.135, .20, -.08), (-.065, .27, -.12), (.01, .29, -.13), (.085, .27, -.12), (.17, .17, .04))):
        a = V((x, y0, .29)); k = a + V((x * .9, -l * .45, .13)); j = a + V((x * 1.25, -l * .95, -.02)); p = a + V((x * 1.4, -l * 1.15, -.285)); tubo(M, [a, k, j, p], [.050, .042, .034, .024], 8, 'pallido', STOFFA, .03); palla(M, k, (.095, .095, .085), 'pallido', STOFFA, 1); box(M, (.035, .02, .05), p + V((0, -.02, .02)), (.4, 0, 0), 'osso', OSSO, 0, 0)
        tubo(M, [(x * .5, .10, .35), a + V((0, .02, .065)), k + V((0, 0, .035))], .010, 4, 'osso2', STOFFA)


@ped(8, 'vask')
def f(M):
    u = magro(M, 'verde', 'muschio', .12, ((-.18, -.22, .32), (.12, -.23, .36)), grosso=.92, luce='pallido', largo=.13); c = u['testa']; grumi(M, (0, .03, .60), (.10, .06, .05), 7, .07, 'muschio'); capelli_bagnati(M, c, 'muschio', 8, .12)
    for i in range(6): dente(M, (0, .06 - .01 * i, .42 + i * .04), .09, .013, (.9, 0), 'verde', 0)
    G = [[V((-.18 + j * .06 + (j - 2.5) * .035 * i, -.23 - .02 * i - .01 * abs(j - 2.5), .33 - i * .075)) for j in range(6)] for i in range(5)]
    for r in G: tubo(M, r, .006, 4, 'osso2', OSSO)
    for j in range(6): tubo(M, [G[i][j] for i in range(5)], .006, 4, 'corda', STOFFA)
    for i in range(6): osso(M, (-.26 + i * .10, -.30 - .03 * (i % 2), .02), (-.20 + i * .10, -.34 + .05 * (i % 3), .05), .014)
    teschio(M, (.05, -.32, .0), .055)


@ped(8, 'emmerac')
def f(M):
    u = uomo(M, piedi=((-.14, .02), (.14, -.03)), largo=.165, anca=(0, 0, .38), spalle=(0, -.01, .66), mani=((-.26, -.10, .36), (.26, -.13, .40)), torso='cuoio', braccia='cuoio', gambe='cuoio', guanti='cuoio2', stivali='ferro2', tipo_st=FERRO, grosso=1.38); x, y, z = u['collo']
    tornio(M, [(.20, -.06), (.19, .0), (.12, .035), (.105, .05)], (x, y + .01, z - .02), (0, 0, 0), 14, 'ottone', FERRO); palla(M, (x, y, z + .15), (.29, .30, .30), 'ottone', FERRO, 3); tornio(M, [(.105, 0), (.108, .035), (.078, .035), (.075, .0)], (x, y - .125, z + .15), (math.pi / 2, 0, 0), 12, 'ottone', FERRO); palla(M, (x, y - .135, z + .15), (.15, .05, .15), 'nero', STOFFA, 2)
    for sx in (-1, 1): cil(M, .05, .05, .025, (x + sx * .135, y, z + .16), (0, sx * math.pi / 2, 0), 10, 'ottone', FERRO); tubo(M, [(x + sx * .10, y + .10, z + .20), (x + sx * .20, y + .16, z + .10), (sx * .15, .13, .55)], .022, 6, 'cuoio2', STOFFA)
    for i in range(3): tubo(M, [(x - .05 + i * .05, y - .165, z + .09), (x - .05 + i * .05, y - .175, z + .21)], .006, 4, 'ottone', FERRO)
    cil(M, .04, .04, .035, (x, y, z + .29), n=8, col='ottone', tipo=FERRO); giro_corda(M, (0, 0, .42), .125, .11, r=.018); catena(M, (-.26, -.10, .36), (-.28, -.16, .03), 0, .055, .016); catena(M, (-.28, -.16, .02), (-.12, -.30, .02), 0, .055, .016); pugnale(M, (.26, -.13, .40), (.15, -.6, .55), .27)


# ---------- 9. Xhorneth ----------
@ped(9, 'zhurak')
def f(M):
    u = magro(M, 'carne', 'rosso2', .11, ((-.22, -.16, .30), (.22, -.15, .34)), testa=False, grosso=.82); pannello(M, (0, -.115, .50), .13, .36, 'rosso2', .02); cappuccio(M, dict(collo=(0, -.12, .60)), 'cuoio2', 'nero', None, .92); teschio(M, (0, -.145, .605), .078)
    c = V((-.22, -.17, .22)); tubo(M, [c + V((.06 * math.cos(i * .785), 0, .06 * math.sin(i * .785))) for i in range(9)], .009, 5, 'ferro2', FERRO)
    for i in range(4): a = -2.4 + i * .55; p = c + V((.06 * math.cos(a), 0, .06 * math.sin(a))); q = p + V((.03 * (i - 1.5), -.01, -.12)); tubo(M, [p, q], .008, 5, 'acciaio2', FERRO); box(M, (.04, .01, .025), q + V((.012, 0, .01)), col='acciaio2', tipo=FERRO, bev=0)
    mazza(M, (.22, -.15, .34), (.15, -.45, -.6), .26, .75); catena(M, (-.2, -.14, .36), (-.12, .02, .36), .12, .05, .012)


@ped(9, 'ael')
def f(M):
    # serpente di catena: spire a terra, collo eretto, fauci di ganci
    P = [(-.10, .26, .07), (.20, .22, .07), (.32, -.02, .08), (.14, -.24, .08), (-.16, -.22, .09), (-.29, .0, .12), (-.12, .16, .19), (.12, .10, .28), (.16, -.02, .42), (.02, -.02, .56), (-.12, .0, .68), (-.11, -.04, .84), (.0, -.14, .92), (.04, -.25, .88)]
    Q = anelli(M, P, lambda t: .035 + .055 * math.sin(min(1, t * 1.35 + .12) * 2.6), .035, 'ferro2', FERRO, 7, .22)
    for i in range(1, len(Q) - 2, 2): d = (Q[i + 1] - Q[i]).normalized(); e = d.to_track_quat('Z', 'Y').to_euler(); r = .045 + .05 * math.sin(min(1, i / len(Q) * 1.35 + .12) * 2.6); tornio(M, [(r + .012, -.012), (r + .022, 0), (r + .012, .012), (r, 0)], Q[i], e, 8, 'ruggine' if i % 4 == 1 else 'acciaio2', FERRO)
    h = V((.045, -.28, .87)); tubo(M, [h, h + V((.01, -.08, .05)), h + V((.015, -.17, .03))], [.075, .06, .018], 7, 'ruggine', FERRO); tubo(M, [h + V((0, 0, -.04)), h + V((.01, -.07, -.08)), h + V((.015, -.14, -.10))], [.055, .04, .014], 7, 'ruggine', FERRO)
    for i in range(4):
        for sx in (-1, 1): dente(M, h + V((sx * .036, -.04 - i * .035, .012)), .055, .009, (3.0, 0), 'acciaio', 0); dente(M, h + V((sx * .03, -.03 - i * .03, -.075)), .045, .008, (0, 0), 'acciaio', 0)
    for sx in (-1, 1): palla(M, h + V((sx * .05, -.03, .055)), (.032, .032, .028), 'brace', LUCE, 1)
    for i in range(5): dente(M, h + V((-.03 + .015 * i, .03, .05)), .12, .010, (.9, (i - 2) * .35), 'ferro2', 0)


@ped(9, 'vorgul')
def f(M):
    u = uomo(M, piedi=((-.17, .03), (.17, -.04)), anca=(0, .02, .44), spalle=(0, -.07, .82), largo=.225, mani=((-.33, -.16, .38), (.33, -.18, .42)), torso='carne', braccia='carne', gambe='carne', guanti='carne', stivali='carne', grosso=1.85); veste(M, u, .24, .19, 'cuoio2', .12, .16); muso(M, u, 'carne', 1.15, 1.0, 1.4, 1.1, giu=.05); capelli_bagnati(M, V(u['collo']) + V((0, -.03, -.05)), 'nero', 8, .16)
    for sx, y, z in ((-1, -.13, .45), (1, -.15, .49)): m = _m((sx * .325, y, z), (.4, 0, 0)); cil(M, .078, .078, .07, m.translation, (.4, 0, 0), 10, 'ruggine', FERRO); catena(M, (sx * .34, y - .05, z), (sx * .36, y - .13, .12), .0, .075, .022)
    for sx, p in ((-1, (-.17, .03)), (1, (.17, -.04))): cil(M, .075, .075, .06, (p[0], p[1], .10), n=10, col='ruggine', tipo=FERRO); catena(M, (p[0] + sx * .06, p[1], .10), (p[0] + sx * .20, p[1] - .16, .02), .02, .07, .02)


@ped(9, 'ithrenn')
def f(M):
    u = uomo(M, piedi=((-.14, .03), (.14, -.04)), largo=.175, anca=(0, 0, .40), spalle=(0, -.05, .70), mani=((-.27, -.14, .36), (.27, -.15, .38)), torso='ruggine', braccia='ruggine', gambe='ferro', guanti='carne', stivali='ruggine', tipo_st=FERRO, tipo_br=FERRO, grosso=1.4); c = muso(M, u, 'carne', 1.08, 1.02, 1.2, 1, 'brace', .03); spallacci(M, u, .185, 1.7, 'ruggine', True)
    for i in range(9): a = i * .7; catena(M, c + V((.05 * math.cos(a), .05 * math.sin(a), .19)), c + V((.105 * math.cos(a), .09 * math.sin(a), .0 - .05 * (i % 2))), 0, .042, .012)
    for z, i, w in ((.44, .05, .15), (.52, -.07, .165), (.60, .06, .18), (.66, -.04, .175)): giro_catena(M, (0, -.03, z), w + .01, w * .72 + .01, i)
    for sx in (-1, 1):
        for k in range(5): catena(M, (sx * (.24 + .02 * k), -.15 + .03 * (k % 2), .40), (sx * (.20 + .05 * k), -.20 - .03 * (k % 3), .03), 0, .055, .015)
        for k in range(3): p = V((sx * (.10 + .06 * k), .05, .78 - .02 * k)); tubo(M, [p, p + V((sx * .05, .05, .22 - .04 * k))], [.014, .003], 5, 'ferro2', FERRO)
    for i in range(6): catena(M, (-.10 + i * .04, -.13, .40), (-.13 + i * .05, -.17, .16 + .03 * (i % 2)), 0, .05, .013)
    c0 = c + V((0, .06, .22)); [tubo(M, [c0 + V((.07 * math.cos(a), .07 * math.sin(a), 0)), c0 + V((.07 * math.cos(a), .07 * math.sin(a), .10)), c0 + V((0, 0, .15))], .007, 4, 'ferro2', FERRO) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.24)]


# ---------- 10. Aumeril ----------
@ped(10, 'veth')
def f(M):
    u = magro(M, (.56, .50, .36), 'cuoio2', .10, ((-.23, -.15, .24), (.23, -.15, .26)), grosso=1.0, largo=.135)
    S = {0: ((0, 0), (1, 0), (1, 2), (0, 2), (0, 0)), 1: ((.2, .2), (.6, 0), (.6, 2)), 3: ((0, 0), (1, 0), (.4, .9), (1, 1.3), (.5, 2), (0, 1.8)), 7: ((0, 0), (1, 0), (.3, 2)), 5: ((1, 0), (0, 0), (0, .9), (1, 1.1), (.8, 2), (0, 2))}
    def cifra(k, p, d, s): m = lungo(p, d); tubo(M, [m @ V(((x - .5) * s * .9, -(1 - y) * s * .9 * -1, .0)) for x, y in S[k]], s * .13, 4, 'nero', STOFFA)
    for i, (k, x, y, z) in enumerate(((7, -.06, -.115, .53), (3, .04, -.12, .53), (5, -.045, -.10, .44), (1, .05, -.10, .43), (0, .0, -.125, .60))): cifra(k, (x, y, z), (x * .6, -1, 0), .036)
    for sx in (-1, 1): cifra(7 if sx > 0 else 3, (sx * .15, -.13, .57), (sx * .4, -1, .1), .034); cifra(1, (sx * .10, -.075, .22), (0, -1, 0), .03); cifra(5, (sx * .205, -.125, .42), (sx * .2, -1, 0), .026)


@ped(10, 'oroc')
def f(M):
    box(M, (.56, .46, .12), (0, 0, .06), col='pietra2'); box(M, (.60, .50, .03), (0, 0, .015), col='nero'); loft(M, [(.11, .23, .18), (.22, .20, .16), (.34, .125, .11), (.46, .065, .06), (.60, .06, .055), (.68, .09, .085)], 14, 'viola', STOFFA, .08, .008); palla(M, (0, 0, .80), (.36, .34, .34), 'viola', STOFFA, 3, rug=.02)
    for sx in (-1, 1): arto(M, [(sx * .12, -.02, .36), (sx * .23, -.05, .25), (sx * .22, -.18, .13)], [.055, .045, .035], 'viola'); palla(M, (sx * .22, -.20, .13), (.08, .09, .05), 'viola', STOFFA, 1)
    for i in range(18):
        k = (i + .5) / 18; z = 1 - 1.75 * k; q = math.sqrt(max(0, 1 - z * z)); a = -math.pi / 2 + (i * 2.4 % 6.283 - math.pi) * .75; r = .028 if i % 4 else .05; d = V((q * math.cos(a), q * math.sin(a), z)); p = V((0, 0, .80)) + V((d.x * .172, d.y * .163, d.z * .162)); palla(M, p, (r * 2, r * 2, r * 1.7), 'osso', OSSO, 2 if r > .03 else 1); palla(M, p + d * r * .72, (r * .9, r * .9, r * .9), 'nero', STOFFA, 1)
    for i in range(7): a = i * .9; tubo(M, [(.27 * math.cos(a), .22 * math.sin(a), .12), (.285 * math.cos(a), .235 * math.sin(a), .03)], [.018, .006], 5, 'nero', STOFFA)


@ped(10, 'lisaeu')
def f(M):
    u = uomo(M, piedi=((-.1, -.2), (.1, -.2)), anca=(0, .06, .30), spalle=(0, -.01, .58), mani=((-.19, -.24, .45), (.21, -.16, .40)), torso='lino', braccia='lino', senza_gambe=True, guanti='nero', grosso=.92); loft(M, [(0, .19, .19, 0, -.04), (.2, .175, .18, 0, -.05), (.30, .14, .16, 0, -.02), (.36, .10, .09, 0, .05)], 16, 'lino', STOFFA, .10); mantello(M, [(.655, .11, .09, 0), (.5, .16, .13, .01), (.32, .17, .15, .04)], 2.1, 'lana', .06, .06)
    c = muso(M, u, 'pallido', .95, 1.0, 1.1, 1, giu=.02); tornio(M, [(.078, 0), (.084, .02), (.078, .042)], c + V((0, -.006, .088)), (0, 0, 0), 12, 'lino', STOFFA, .003); capelli_bagnati(M, c, 'osso2', 6, .12)
    for m in ((-.19, -.24, .45), (.21, -.16, .40)): artigli(M, m, (0, -.6, -.7), 'nero', 1.7, 4); arto(M, [m, V(m) + V((0, .06, .03))], [.026, .03], 'nero')
    libro(M, (-.16, -.28, .37), dim=(.26, .17, .05), col='cuoio2', rot=(.35, 0, .1)); tubo(M, [(-.16, -.27, 0), (-.16, -.27, .35)], .022, 6, 'legno2', LEGNO); box(M, (.28, .22, .05), (0, .12, .27), col='legno2', tipo=LEGNO)
    for i in range(4): libro(M, (.24, -.14, .03 + i * .05), i * .4, (.17, .13, .048)); palla(M, (.0, -.28, .004), (.2, .12, .012), 'nero', STOFFA, 1)


@ped(10, 'kyrmund')
def f(M):
    u = uomo(M, piedi=((-.12, .05), (.12, -.05)), anca=(0, .02, .46), spalle=(0, -.07, .80), largo=.13, mani=((-.05, -.25, .66), (.23, -.24, .60)), torso='cuoio2', braccia='cuoio2', gambe='cuoio2', guanti='osso2', grosso=.95); mantello(M, [(.87, .11, .09, -.04), (.62, .16, .12, .0), (.40, .17, .14, .04), (.14, .20, .18, .08)], 1.7, 'cuoio', .06, .10, 12); c = teschio_su(M, u, .095, .03, .1); pannello(M, (0, -.115, .76), .07, .22, 'ottone', .02)
    tornio(M, [(.15, 0), (.152, .012), (.088, .018), (.084, .10), (.095, .19), (0, .195)], c + V((0, .0, .155)), (.12, .06, 0), 14, 'notte', STOFFA); tornio(M, [(.089, .022), (.089, .05)], c + V((0, .0, .155)), (.12, .06, 0), 14, 'rosso2', STOFFA); cil(M, .034, .034, .012, c + V((.036, -.096, .095)), (1.5, 0, 0), 9, 'ottone', FERRO)
    o = V((.10, -.30, .60)); R = Matrix.Rotation(.25, 3, 'Y')
    for sx in (-1, 1): osso(M, o + R @ V((sx * .17, 0, -.18)), o + R @ V((sx * .17, 0, .18)), .024)
    for sz in (-1, 1): osso(M, o + R @ V((-.19, 0, sz * .165)), o + R @ V((.19, 0, sz * .165)), .024)
    for i in range(4):
        z = -.10 + i * .066; tubo(M, [o + R @ V((-.17, 0, z)), o + R @ V((.17, 0, z))], .006, 4, 'ferro2', FERRO)
        for j in range(4): palla(M, o + R @ V((-.13 + j * .045 + .09 * ((i + j) % 2), 0, z)), (.036, .046, .046), 'osso' if (i + j) % 3 else 'rosso2', OSSO, 1)


# ---------- 11. Dhurgaal ----------
@ped(11, 'gaul')
def f(M):
    from strati_b import cumulo
    cumulo(M, .58, .30, (0, .12, 0), 9, 16, .085); arto(M, [(0, .10, .28), (0, -.04, .32), (0, -.13, .28)], [.11, .10, .08], 'marcio')
    for sx, m, e in ((-1, (-.16, -.36, .03), (-.19, -.20, .22)), (1, (.24, -.22, .03), (.24, -.12, .24))): arto(M, [(sx * .09, -.10, .28), e, m], [.045, .036, .026], 'marcio'); palla(M, m, (.06, .07, .04), 'marcio', STOFFA, 1); artigli(M, m, (sx * .1, -1, -.1), 'marcio', 1.5, 4)
    c = V((0, -.20, .22)); viso(M, 'marcio', .98, .98, 1.1, .8, pos=c); capelli_bagnati(M, c, 'verde', 9, .16); palla(M, c + V((0, -.085, .038)), (.05, .03, .045), 'nero', STOFFA, 1)
    for i in range(3): osso(M, (-.2 + i * .2, .15, .30), (-.28 + i * .28, .20, .55 - .05 * i), .022)


@ped(11, 'seloth')
def f(M):
    # ancora viva: fusto con fauci, marre, ceppo, catene
    tubo(M, [(0, .02, .12), (0, .0, .30), (0, .0, .55), (0, .0, .80)], [.10, .095, .06, .045], 9, 'ruggine', FERRO, .08); tubo(M, [(-.40, 0, .36), (-.33, 0, .16), (-.16, 0, .05), (0, 0, .04), (.16, 0, .05), (.33, 0, .16), (.40, 0, .36)], [.022, .05, .065, .08, .065, .05, .022], 8, 'ruggine', FERRO, .06)
    for sx in (-1, 1): m = lungo((sx * .385, 0, .28), (sx * -.05, 0, 1)); lamina(M, m, [(-.08, .02), (.0, .085), (.17, .003)], .022, 'ruggine', FERRO); cil(M, .042, .042, .05, (sx * .23, 0, .74), (0, sx * math.pi / 2, 0), 8, 'ferro2', FERRO)
    tubo(M, [(-.26, 0, .74), (.26, 0, .74)], .034, 7, 'legno2', LEGNO); tubo(M, [(.085 * math.cos(i * .6283), 0, .90 + .085 * math.sin(i * .6283)) for i in range(11)], .020, 6, 'ruggine', FERRO)
    palla(M, (0, -.075, .36), (.15, .08, .27), 'nero', STOFFA, 2)
    for i in range(7): a = i * .9; p = V((.066 * math.cos(a), -.105, .36 + .12 * math.sin(a))); dente(M, p, .05, .011, (0, -math.atan2(math.cos(a), -math.sin(a)) * -1), 'osso', 0)
    for sx in (-1, 1): palla(M, (sx * .04, -.055, .565), (.034, .03, .03), 'brace', LUCE, 1)
    for z, i in ((.20, .05), (.50, -.05), (.62, .06)): giro_catena(M, (0, 0, z), .105, .10, i, .015, 8)
    catena(M, (-.20, -.03, .72), (-.24, -.10, .30), 0, .06, .016); catena(M, (.20, -.03, .72), (.13, -.10, .42), 0, .06, .016)


def trono(M, col='pietra2', h=.80):
    box(M, (.40, .34, .26), (0, .12, .13), col=col); box(M, (.44, .09, h), (0, .28, h / 2), col=col)
    for sx in (-1, 1): box(M, (.075, .34, .44), (sx * .215, .10, .22), col=col); box(M, (.10, .10, .10), (sx * .19, .28, h + .03), (0, .3 * sx, 0), col=col)


@ped(11, 'ymrik')
def f(M):
    trono(M, 'muschio', .86); u = scheletro(M, ((-.09, -.24), (.10, -.26)), ((-.215, -.07, .46), (.215, -.07, .46)), .32, True); teschio_su(M, u, .10, .01, .12, 'zolfo'); pezzi.ciuffo(M, (.2, .2, .86), 7, .1, 'muschio', .07); pezzi.ciuffo(M, (-.2, .1, .44), 6, .08, 'muschio', .05); pannello(M, (0, -.05, .33), .12, .20, 'verde', .0)


@ped(11, 'vhaalor')
def f(M):
    trono(M, 'pietra2', 1.02); u = uomo(M, anca=(0, .05, .34), spalle=(0, .02, .64), largo=.14, mani=((-.215, -.09, .47), (.215, -.09, .47)), gomiti=((-.24, .06, .50), (.24, .06, .50)), torso='zolfo', braccia='zolfo', senza_gambe=True, guanti='osso2', grosso=1.0)
    loft(M, [(.0, .185, .13, 0, -.15), (.18, .175, .14, 0, -.14), (.33, .16, .17, 0, -.08), (.39, .12, .12, 0, .02)], 16, 'lino', STOFFA, .12, .004); c = teschio_su(M, u, .105, .0, -.05, 'zolfo'); tornio(M, [(.10, 0), (.13, .03), (.115, .08)], (0, .02, .655), (0, 0, 0), 12, 'zolfo', STOFFA, .008)
    for sx in (-1, 1): stivale(M, (sx * .09, -.27), sx * .2, 1, 'osso2', OSSO); tubo(M, [c + V((sx * .09, .02, .12)), c + V((sx * .11, .03, .0)), (sx * .13, .0, .55)], [.03, .035, .01], 6, 'cuoio', STOFFA)
    tornio(M, [(.092, 0), (.096, .035), (.088, .035), (.085, .0)], c + V((0, .0, .165)), (-.05, 0, 0), 12, 'ottone', FERRO)
    for i in range(7): a = i * .8976 - 1.57; lamina(M, lungo(c + V((.09 * math.cos(a), .09 * math.sin(a), .19)), (.35 * math.cos(a), .35 * math.sin(a), 1)), [(0, .02), (.05, .014), (.12 if i % 2 else .08, .002)], .007, 'ottone', FERRO)
    for i in range(5): osso(M, (-.3 + i * .14, -.30, .02), (-.22 + i * .14, -.34 + .05 * (i % 2), .03), .016)
    teschio(M, (.27, -.24, 0), .07, .4)


# ---------- 12. Il Baratro ----------
@ped(12, 'illyr')
def f(M):
    grumi(M, (0, 0, .0), (.24, .22, .10), 14, .14, 'pietra3'); tubo(M, [(0, .02, .02), (.01, .01, .20), (0, .0, .36), (0, .0, .48)], [.12, .095, .10, .135], 8, 'osso2', OSSO, .10); palla(M, (0, .0, .54), (.31, .17, .26), 'osso2', OSSO, 2, rug=.06)
    for i, (x, l, a) in enumerate(((-.12, .26, -.32), (-.045, .34, -.10), (.035, .33, .10), (.11, .27, .30))):
        b = V((x, 0, .62)); k = b + V((math.sin(a) * l * .5, -.03, l * .5)); p = k + V((math.sin(a) * l * .25, -.085, l * .40)); tubo(M, [b, k, p], [.045, .036, .024], 7, 'osso2', OSSO, .10); cristallo(M, k - V((0, 0, .02)), .045, .042, col='brace'); lamina(M, lungo(p, (math.sin(a) * .3, -.45, .7)), [(-.02, .02), (.03, .022), (.12, .001)], .012, 'osso', OSSO)
    tubo(M, [(.13, .0, .50), (.24, -.04, .58), (.27, -.09, .70)], [.048, .038, .024], 7, 'osso2', OSSO, .1); lamina(M, lungo((.27, -.09, .70), (0, -.4, .7)), [(-.02, .02), (.03, .02), (.10, .001)], .012, 'osso', OSSO)
    for P in (((0, -.10, .10), (.03, -.10, .28), (-.02, -.105, .44), (.0, -.10, .60)), ((-.02, -.105, .44), (-.09, -.09, .56)), ((-.0, -.10, .50), (.08, -.09, .60))): tubo(M, P, .014, 5, 'brace', LUCE)
    for i in range(9): a = i * .7; cristallo(M, (.15 * math.cos(a), .14 * math.sin(a), .04), .16 + .07 * (i % 3), .028, (-.45 * math.sin(a), .45 * math.cos(a)), 'osso2' if i % 3 else 'brace', OSSO if i % 3 else LUCE)


@ped(12, 'tsu')
def f(M):
    c = (.80, .78, .75); fumo(M, [(-.26, -.14, .03), (-.04, -.22, .05), (.18, -.08, .12), (.17, .02, .28), (-.02, .04, .42), (-.17, .02, .56), (-.13, .0, .74), (.0, -.02, .84)], lambda t: .025 + .10 * math.sin(min(1, t * 1.05) * 2.9), c, 9)
    h = V((.05, -.06, .82)); tornio(M, [(.10, .0), (.15, .08), (.165, .16), (.135, .19), (.10, .10), (.0, .06)], h + V((-.05, .06, .0)), (1.25, 0, .25), 14, c, STOFFA, .008); palla(M, h + V((-.02, -.035, .01)), (.19, .10, .24), 'nero', STOFFA, 2)
    for i in range(12): a = i * .5236; b = h + V((-.03 + .13 * math.cos(a), .03, .15 * math.sin(a))); tubo(M, [b, b + V((-.05 + .06 * math.cos(a), .10, .05 + .04 * math.sin(a))), b + V((-.14 + .03 * math.cos(a), .20, .02 * math.sin(a) + .02 * (i % 3)))], [.022, .015, .002], 5, c, STOFFA)
    for i in range(5): z = .18 + i * .12; a = i * 1.3; tubo(M, [(.14 * math.cos(a), .10 * math.sin(a), z), (.24 * math.cos(a + .4), .18 * math.sin(a + .4), z + .05), (.30 * math.cos(a + .9), .20 * math.sin(a + .9), z + .0)], [.02, .012, .002], 5, c, STOFFA)


@ped(12, 'valkor')
def f(M):
    u = uomo(M, piedi=((-.13, .03), (.13, -.04)), largo=.155, spalle=(0, -.04, .60), mani=((-.12, -.24, .55), (.17, -.23, .40)), torso='viola', braccia='viola', gambe='notte', guanti='pallido', grosso=1.15); veste(M, u, .12, .16, 'viola', .12, .13); mantello(M, [(.68, .13, .10, -.01), (.5, .19, .14, .01), (.25, .21, .17, .03), (.05, .24, .21, .06)], 1.7, 'viola', .08, .10, 12); cappuccio(M, u, 'viola', 'pallido', 'zolfo', 1.05)
    m = _m((.03, -.29, .47), (1.35, .28, 0)); e = m.to_euler(); box(M, (.29, .37, .075), m.translation, e, 'carta', STOFFA, 0, 0)
    for s in (-1, 1): box(M, (.32, .40, .018), m @ V((0, 0, s * .045)), e, 'cuoio2', STOFFA, 0, 0); [box(M, (.055, .055, .022), m @ V((x * .135, y * .175, s * .047)), e, 'ottone', FERRO, 0, 0) for x in (-1, 1) for y in (-1, 1)]
    box(M, (.03, .40, .10), m @ V((-.16, 0, 0)), e, 'cuoio2', STOFFA, 0, 0)
    for y in (-.09, .09): box(M, (.05, .035, .11), m @ V((.15, y, 0)), e, 'ottone', FERRO, 0, 0)
    cil(M, .055, .055, .012, m @ V((0, 0, .052)), e, 10, 'ottone', FERRO)


@ped(12, 'yhuun')
def f(M):
    # fauci di roccia: mandibole spalancate, denti di pietra, gola di brace, zampe di radice
    grumi(M, (0, .10, .18), (.34, .28, .20), 16, .24, 'pietra3'); roccia(M, (.62, .50, .46), (0, .20, .60), 3, .35, (0, 0, .2), 'pietra3'); tubo(M, [(0, .20, .74), (0, .02, .88), (0, -.18, .90), (0, -.34, .80)], [.25, .23, .17, .05], 9, 'pietra3', PIETRA, .12); tubo(M, [(0, .16, .34), (0, -.06, .27), (0, -.24, .27), (0, -.36, .34)], [.24, .20, .13, .04], 9, 'pietra3', PIETRA, .12)
    palla(M, (0, .0, .56), (.34, .36, .40), 'brace', LUCE, 2); palla(M, (0, .04, .56), (.44, .30, .52), 'rosso2', STOFFA, 2)
    for i in range(8):
        for sx in (-1, 1): k = i / 8; dente(M, (sx * (.17 - .13 * k * k), -.02 - k * .30, .78 - .03 * k), .16 - .05 * k, .026, (3.05, 0), 'osso2', 0); dente(M, (sx * (.15 - .12 * k * k), -.05 - k * .28, .36 + .02 * k), .13 - .04 * k, .024, (0, 0), 'osso2', 0)
    for sx in (-1, 1): palla(M, (sx * .15, -.05, .98), (.07, .06, .05), 'brace', LUCE, 1); [dente(M, (sx * (.09 + .07 * j), .12 + .08 * j, .98 - .10 * j), .22, .035, (.6, sx * (.2 + .25 * j)), 'pietra2', .1) for j in range(4)]; tubo(M, [(sx * .12, .16, .46), (sx * .30, .06, .42), (sx * .46, -.06, .36), (sx * .44, -.26, .03)], [.10, .10, .08, .05], 7, 'pietra3', PIETRA, .14); artigli(M, (sx * .44, -.26, .05), (sx * .2, -1, -.25), 'osso2', 2.2, 4)


# ---------- boss ----------
@ped('boss', 'tsathoggua')
def f(M):
    # il dio-rospo, addormentato e immenso: ventre, pelliccia rada, palpebre calate
    P = 'cuoio2'; loft(M, [(0, .52, .44), (.14, .56, .48, 0, -.02), (.40, .54, .47, 0, -.03), (.64, .43, .36, 0, .02), (.82, .32, .27, 0, .02), (.90, .2, .18, 0, 0)], 18, P, STOFFA, .02, .012); palla(M, (0, -.16, .38), (.80, .72, .66), 'cuoio', STOFFA, 3)
    for sx in (-1, 1): arto(M, [(sx * .36, .02, .74), (sx * .56, -.16, .52), (sx * .34, -.46, .40)], [.15, .12, .085], P); palla(M, (sx * .32, -.50, .39), (.17, .19, .11), P, STOFFA, 2); artigli(M, (sx * .32, -.52, .38), (sx * -.2, -1, -.4), 'osso2', 2.0, 4); arto(M, [(sx * .34, .02, .20), (sx * .60, -.24, .24), (sx * .46, -.44, .08)], [.19, .16, .10], P); palla(M, (sx * .44, -.50, .05), (.25, .30, .10), P, STOFFA, 2); artigli(M, (sx * .44, -.56, .05), (sx * .15, -1, -.1), 'osso2', 2.6, 4)
    palla(M, (0, -.10, 1.02), (.60, .52, .40), P, STOFFA, 3); palla(M, (0, -.20, .92), (.64, .42, .20), 'pelliccia', STOFFA, 3); tubo(M, [(-.29, -.24, .98), (-.14, -.385, .955), (.0, -.41, .965), (.14, -.385, .955), (.29, -.24, .98)], .012, 5, 'nero', STOFFA)
    for sx in (-1, 1): palla(M, (sx * .17, -.24, 1.14), (.19, .16, .16), P, STOFFA, 2); palla(M, (sx * .175, -.305, 1.125), (.11, .06, .07), 'zolfo', LUCE, 2); palla(M, (sx * .175, -.30, 1.165), (.17, .11, .07), P, STOFFA, 2); tubo(M, [(sx * .24, -.0, 1.14), (sx * .35, .06, 1.20), (sx * .43, .10, 1.13)], [.06, .035, .004], 8, P, STOFFA)
    for i in range(9):  # zanne storte che escono dalla bocca chiusa
        x = -.24 + i * .06; dente(M, (x, -.40 + 1.5 * x * x, .955 + .25 * x * x), .085 if i % 2 else .13, .02, (.15, x * .5), 'osso2', 0)
    for i in range(26):  # pelliccia rada e bagnata, aderente a spalle e dorso
        a = .1 + i * .118; k = (i % 3) * .16; z = .80 - k * .9; q = .30 + k * .55; p = V((q * math.cos(a), .04 + q * .8 * math.sin(a), z)); tubo(M, [p, p + V((.05 * math.cos(a), .05 * math.sin(a), -.03)), p + V((.07 * math.cos(a), .06 * math.sin(a), -.17))], [.035, .026, .002], 5, 'notte', STOFFA)
    palla(M, (0, -.16, .006), (1.25, 1.1, .03), 'nero', STOFFA, 2)


@ped('boss', 'nyarlathotep')
def f(M):
    # il regista: figura altissima in nero, corona di scena, volto vuoto con una fessura di brace, strascico che diventa tentacoli
    u = uomo(M, anca=(0, .0, .64), spalle=(0, -.02, 1.10), largo=.16, mani=((-.30, -.20, 1.04), (.27, -.22, .76)), gomiti=((-.29, -.02, .92), None), torso='nero', braccia='nero', senza_gambe=True, guanti='osso', grosso=1.0); veste(M, u, .10, .25, 'nero', .13, .22); mantello(M, [(1.24, .19, .15, .03), (1.14, .15, .11, .0), (.85, .21, .16, .02), (.45, .27, .23, .05), (.05, .38, .35, .10)], 1.75, 'rosso2', .07, .08, 15, .014)
    for i in range(9): a = -2.9 + i * .72; b = V((.20 * math.cos(a), .17 * math.sin(a), .16)); tubo(M, [b, b + V((.12 * math.cos(a), .12 * math.sin(a), -.10)), b + V((.24 * math.cos(a + .2), .22 * math.sin(a + .2), -.12)), b + V((.30 * math.cos(a + .6), .28 * math.sin(a + .6), -.02 + .06 * (i % 2)))], [.06, .042, .026, .003], 7, 'nero' if i % 2 else 'viola', STOFFA, .05)
    x, y, z = u['collo']; palla(M, (x, y, z + .11), (.155, .165, .22), 'osso', OSSO, 3); tubo(M, [(x, y - .083, z + .17), (x + .004, y - .092, z + .11), (x, y - .078, z + .045)], [.004, .013, .004], 6, 'brace', LUCE); palla(M, (x, y + .03, z + .13), (.19, .17, .25), 'nero', STOFFA, 2)
    for i in range(9): a = i * .698 - 1.57; tubo(M, [(x + .075 * math.cos(a), y + .02 + .075 * math.sin(a), z + .20), (x + .11 * math.cos(a), y + .02 + .10 * math.sin(a), z + .30 + .05 * (i % 2)), (x + .10 * math.cos(a + .3), y + .02 + .09 * math.sin(a + .3), z + .40 + .07 * (i % 2))], [.018, .013, .002], 5, 'ottone', FERRO)
    pannello(M, (0, -.10, 1.08), .09, .85, 'rosso2', .14); artigli(M, (-.30, -.21, 1.06), (-.1, -.4, 1), 'osso', 1.7, 5)
    for i in range(4): q = V((.27, -.23, .74)); corda(M, q + V((-.03 + .02 * i, -.02, 0)), (.18 + .07 * i, -.30, .32 + .05 * (i % 2)), 0, .004, 2); palla(M, (.18 + .07 * i, -.30, .30 + .05 * (i % 2)), (.035, .03, .045), 'pallido', STOFFA, 1); loft(M, [(0, .022, .015), (.07, .012, .01)], 6, 'rosso' if i % 2 else 'lana', STOFFA, .1, pos=(.18 + .07 * i, -.30, .205 + .05 * (i % 2)))
    lamina(M, lungo((-.30, -.21, 1.10), (-.12, -.15, 1)), [(0, .012), (.05, .032), (.34, .02), (.46, .002)], .009, 'acciaio', FERRO)


# ---------- alleati ----------
def da_testa(M, u, fatta, f=0, s=1):
    t = Modello('t', 'testa', seme=5); fatta(t, f); M.innesta(t, u['collo'], 0, s)


@ped('alleati', 'falenide')
def f(M, capo=False):
    u = uomo(M, mani=((-.20, -.12, .38), (.23, -.12, .52)), torso='lana', braccia='notte', gambe='notte', grosso=.92); da_testa(M, u, testa_elfo); mantello(M, [(.655, .1, .08, 0), (.5, .14, .11, .01), (.3, .15, .13, .02)], .9, 'rosso2' if capo else 'lana', .05, .06, 8)
    for sx in (-1, 1):
        for a, b, c in (((sx * .06, .08, .62), (sx * .40, .16, .92), (sx * .44, .14, .52)), ((sx * .06, .08, .54), (sx * .38, .14, .50), (sx * .24, .14, .14))):
            for s in (-1, 1): bm = bmesh.new(); f_ = [bm.verts.new(V(p) + V((0, s * .006, 0))) for p in (a, V(a).lerp(V(b), .6) + V((0, 0, .06)), b, V(b).lerp(V(c), .5) + V((sx * .05, 0, 0)), c, V(c).lerp(V(a), .5) + V((0, 0, -.02)))]; bm.faces.new(f_ if s * sx < 0 else f_[::-1]); M.agg(bm, Matrix.Identity(4), 'pallido', STOFFA)
            tubo(M, [a, V(a).lerp(V(b), .6) + V((0, 0, .06)), b], .009, 4, 'osso2', OSSO); m = V(a).lerp(V(b), .62).lerp(V(c), .3); palla(M, m + V((0, -.008, 0)), (.075, .012, .075), 'cuoio2', STOFFA, 2)
        tubo(M, [V(u['collo']) + V((sx * .03, -.03, .19)), V(u['collo']) + V((sx * .08, -.08, .27)), V(u['collo']) + V((sx * .14, -.09, .27))], [.008, .007, .002], 4, 'osso2', OSSO)
    spada(M, (.23, -.12, .52), (.2, -.25, 1), .40 if capo else .28, .026)
    if capo: spallacci(M, u, .125, .95)


GRUPPI['alleati'].append(('vael', lambda M: GRUPPI['alleati'][0][1](M, True)))


def popolano(M, testa, f=0, torso='lana', gambe='cuoio2', mani=((-.2, -.10, .38), (.22, -.12, .44)), grosso=1.05, **k):
    u = uomo(M, mani=mani, torso=torso, gambe=gambe, grosso=grosso, **k); da_testa(M, u, testa, f); return u


@ped('alleati', 'portuale')
def f(M): u = popolano(M, testa_umano, 0, 'cuoio', braccia='pelle', grosso=1.15, largo=.14); pannello(M, (0, -.085, .50), .15, .28, 'cuoio2', .02); berretto(M, V(u['collo']) + V((0, 0, .005)), 'notte', 1.0); uncino(M, (.22, -.12, .48), (.1, -.5, .8), 1.1, 'acciaio2')


@ped('alleati', 'aldous')
def f(M): u = popolano(M, testa_umano, 0, 'lana', braccia='cuoio2', grosso=1.1, mani=((-.2, -.12, .46), (.2, -.14, .52)), largo=.135); mantello(M, [(.655, .11, .09, 0), (.5, .16, .12, .02), (.2, .18, .16, .05)], 1.3, 'cuoio', .06, .07); cristallo(M, (-.2, -.12, .43), .10, .034, (.3, -.2), 'brace'); ascia(M, (.2, -.14, .52), (.1, -.1, 1), .26, .26, 1, False); giro_corda(M, (0, -.02, .50), .13, .10, r=.018, incl=.09)


@ped('alleati', 'cantiniere')
def f(M): popolano(M, testa_nano if False else testa_umano, 0, 'lino', braccia='lino', grosso=1.2, pancia=.05, largo=.135, mani=((-.2, -.12, .38), (.22, -.12, .54))); pannello(M, (0, -.135, .46), .17, .30, 'cuoio2', .02); asta(M, (.22, -.12, .54), (.15, -.25, 1), .32, .14, .015, 'ferro2', FERRO)


@ped('alleati', 'condannato')
def f(M): u = popolano(M, testa_umano, 0, 'notte', braccia='carne', gambe='notte', stivali='carne', guanti='carne', grosso=.95, mani=((-.08, -.19, .42), (.17, -.13, .56))); veste(M, u, .20, .11, 'notte', .15, .1); m = asta(M, (.05, -.17, .50), (.6, .1, .75), .36, .28, .021, 'nero'); palla(M, m @ V((0, 0, .36)), (.05, .05, .07), 'brace', LUCE, 1)


@ped('alleati', 'cenere')
def f(M): u = uomo(M, mani=((-.2, -.10, .40), (.22, -.12, .50)), torso='acciaio2', braccia='lana', gambe='notte', grosso=1.1, tipo_torso=FERRO); da_testa(M, u, testa_umano); veste(M, u, .10, .145, 'acciaio2', .08, .12); mantello(M, [(.66, .12, .09, 0), (.5, .17, .12, .01), (.35, .18, .13, .02)], 2.1, 'notte', .05, .05); mazza(M, (.22, -.12, .50), (.2, -.3, 1), .30, 1.1); palla(M, (-.21, -.14, .38), (.12, .05, .15), 'pallido', OSSO, 2)


@ped('alleati', 'adepto')
def f(M): u = uomo(M, mani=((-.17, -.17, .50), (.19, -.13, .44)), torso='verde', braccia='pallido', senza_gambe=True, grosso=.92, guanti='pallido'); veste(M, u, 0, .15, 'verde', .11, .13); da_testa(M, u, testa_umano); [giro_corda(M, V((-.17, -.17, .50)) + V((0, 0, .015 * i - .02)), .042, .042, r=.010, n=8) for i in range(4)]; anelli(M, [(-.17, -.17, .48), (-.10, -.24, .34), (.08, -.24, .32), (.19, -.14, .44)], .011, .05, 'corda', n=5)


@ped('alleati', 'selvana')
def f(M): u = uomo(M, mani=((-.2, -.10, .40), (.22, -.12, .54)), torso='cuoio', braccia='pelle', gambe='verde', guanti='pelle', grosso=.94); veste(M, u, .24, .11, 'cuoio', .12, .09); da_testa(M, u, testa_umano, 1); m = asta(M, (.22, -.12, .54), (.05, -.12, 1), .32, .40, .014); lamina(M, m @ Matrix.Translation((0, 0, .32)), [(-.02, .008), (.02, .034), (.13, .002)], .010, 'acciaio', FERRO); corda(M, m @ V((0, 0, .30)), (.22, -.10, .30), -.05, .006)


@ped('alleati', 'servo')
def f(M):
    u = uomo(M, mani=((-.17, -.18, .48), (.2, -.10, .38)), torso='lino', braccia='lino', senza_gambe=True, grosso=1.05, guanti='pallido'); veste(M, u, 0, .16, 'lino', .10, .14); x, y, z = u['collo']; palla(M, (x, y - .008, z + .10), (.16, .17, .20), 'pallido', STOFFA, 3); cil(M, .03, .032, .06, (x, y, z - .03), n=8, col='pallido', tipo=STOFFA); mantello(M, [(.66, .11, .09, 0), (.45, .15, .12, .01), (.1, .18, .16, .04)], 1.4, 'lana', .06, .06)
    for i in range(14): k = (i + .5) / 14; zz = 1 - 1.8 * k; q = math.sqrt(max(0, 1 - zz * zz)); a = -math.pi / 2 + (i * 2.4 % 6.283 - math.pi) * .7; d = V((q * math.cos(a), q * math.sin(a), zz)); p = V((x + d.x * .078, y - .008 + d.y * .083, z + .10 + d.z * .097)); palla(M, p, (.032, .032, .026), 'osso', OSSO, 1); palla(M, p + d * .011, (.015, .015, .015), 'nero', STOFFA, 1)
    tornio(M, [(.03, 0), (.012, .03), (.012, .07), (.045, .10), (.055, .15), (.045, .15)], (-.17, -.21, .46), (0, 0, 0), 10, 'acciaio', FERRO)
