"""Eroi: dodici corpi (classe, posa, equipaggiamento) e diciotto teste (razza, m/f). Nel gioco il corpo prende le proporzioni della razza."""
import math
from figure import *


def g_guerriero(M):
    u = uomo(M, mani=((-.215, -.14, .40), (.235, -.10, .60)), gomiti=(None, (.21, .03, .47)), torso='acciaio2', tipo_torso=FERRO, braccia='acciaio2', tipo_br=FERRO, gambe='acciaio2', stivali='acciaio2', tipo_st=FERRO, grosso=1.08)
    spallacci(M, u, s=1.12); pannello(M, (0, -.075, .36), .12, .2, 'rosso'); mantello(M, [(.655, .10, .07, .0), (.5, .15, .11, .02), (.3, .18, .15, .04), (.09, .21, .19, .06)], 1.25, 'rosso2')
    scudo(M, (-.225, -.185, .40), (-.25, -1, .08), .2, .29, 'rosso2', 'acciaio'); spada(M, (.235, -.10, .60), (.18, -.12, 1), .46, .034); return u


def g_barbaro(M):
    u = uomo(M, piedi=((-.13, -.05), (.13, .05)), largo=.145, mani=((-.09, -.17, .47), (.17, -.13, .56)), torso='pelle', braccia='pelle', guanti='cuoio', gambe='pelliccia', grosso=1.22, spalle=(0, -.02, .60))
    mantello(M, [(.68, .10, .09, -.01), (.62, .18, .12, .0), (.53, .185, .125, .02)], 2.2, 'pelliccia', .14, .07, 13, .02)
    for i in range(11): a = .1 + i * .29; palla(M, (.155 * math.cos(a), .0 + .105 * math.sin(a), .635 + .012 * (i % 2)), (.075, .07, .065), 'pelliccia', STOFFA, 1, rug=.18)
    veste(M, u, .20, .135, 'pelliccia', .12, .11); ascia(M, (.04, -.155, .52), (.62, .02, .62), .37, .27, 1.2)
    for z in (.44, .50): tubo(M, [(-.1, -.075, z + .04), (0, -.098, z), (.1, -.075, z + .05)], .009, 4, 'rosso', STOFFA)
    return u


def g_ladro(M):
    u = uomo(M, piedi=((-.14, .05), (.12, -.09)), anca=(0, .02, .315), spalle=(.0, -.035, .55), largo=.112, mani=((-.21, -.10, .33), (.17, -.19, .47)), torso='notte', braccia='cuoio2', gambe='notte', grosso=.92, guanti='cuoio2')
    mantello(M, [(.60, .09, .075, -.03), (.48, .14, .10, .0), (.3, .16, .14, .03), (.13, .20, .17, .07)], 1.5, 'notte', .07, .08); tornio(M, [(.06, 0), (.085, .02), (.08, .05), (.055, .06)], (0, -.03, .575), (0, 0, 0), 12, 'lana', STOFFA, .004)
    pugnale(M, (-.21, -.10, .33), (-.55, -.5, -.55), .24); pugnale(M, (.17, -.19, .47), (.15, -.45, .8), .25)
    tubo(M, [(-.1, -.02, .56), (0, -.095, .46), (.085, -.05, .35)], .012, 4, 'cuoio', STOFFA)
    for k in (.3, .5, .7): box(M, (.022, .012, .05), V((-.1, -.055, .56)).lerp(V((.085, -.075, .35)), k) + V((0, -.03, 0)), (0, .4, 0), 'acciaio', FERRO, 0, 0)
    return u


def g_ranger(M):
    u = uomo(M, piedi=((-.12, -.05), (.10, .05)), largo=.12, mani=((-.23, -.13, .52), (.10, -.12, .56)), torso='cuoio', braccia='verde', gambe='cuoio2', grosso=.98)
    veste(M, u, .22, .125, 'cuoio', .06, .1); mantello(M, [(.66, .10, .08, .0), (.54, .15, .105, .02), (.32, .17, .14, .04), (.1, .2, .18, .07)], 1.35, 'verde', .06, .08); arco(M, (-.235, -.14, .52), .72, .35, .1, .0)
    m = lungo((.075, .10, .40), (.25, .02, 1)); cil(M, .034, .042, .27, m.translation, m.to_euler(), 7, 'cuoio2', STOFFA)
    for i in range(4): p = m @ V((.02 * math.cos(i * 1.6), .02 * math.sin(i * 1.6), .25)); cil(M, .005, .005, .09, p, m.to_euler(), 4, 'legno', LEGNO); box(M, (.024, .004, .04), m @ V((.02 * math.cos(i * 1.6), .02 * math.sin(i * 1.6), .34)), m.to_euler(), 'lino', STOFFA, 0, 0)
    return u


def g_chierico(M):
    u = uomo(M, mani=((-.2, -.15, .56), (.215, -.08, .40)), torso='lino', braccia='acciaio2', tipo_br=FERRO, gambe='lana', grosso=1.05)
    veste(M, u, .035, .155, 'lino', .07); pannello(M, (0, -.085, .60), .09, .5, 'rosso', .09); mantello(M, [(.66, .11, .08, -.01), (.56, .165, .11, .0), (.46, .175, .12, .01)], 2.3, 'lana', .03, .0, 12)
    mazza(M, (.215, -.08, .40), (.12, -.5, -.75), .27, 1.1); catena(M, (-.2, -.15, .56), (-.205, -.155, .40), 0, .03, .008); cil(M, .02, .042, .035, (-.205, -.155, .345), n=8, col='ottone', tipo=FERRO); cil(M, .042, .015, .045, (-.205, -.155, .38), n=8, col='ottone', tipo=FERRO); palla(M, (-.205, -.155, .378), (.062, .062, .022), 'brace', LUCE, 1)
    cil(M, .034, .034, .012, (0, -.112, .52), (1.4, 0, 0), 10, 'ottone', FERRO); return u


def g_paladino(M):
    u = uomo(M, piedi=((-.12, 0), (.12, 0)), largo=.135, mani=((-.03, -.18, .455), (.03, -.18, .49)), gomiti=((-.19, -.06, .44), (.19, -.06, .46)), torso='acciaio', tipo_torso=FERRO, braccia='acciaio', tipo_br=FERRO, gambe='acciaio', stivali='acciaio', tipo_st=FERRO, guanti='acciaio2', grosso=1.14)
    spallacci(M, u, .135, 1.25, 'acciaio'); veste(M, u, .17, .145, 'lino', .05, .12); mantello(M, [(.665, .11, .08, .0), (.5, .16, .12, .03), (.3, .195, .16, .05), (.05, .235, .21, .08)], 1.3, 'lino', .05, .05)
    spada(M, (0, -.185, .47), (0, -.03, -1), .46, .042, due=True); tornio(M, [(.075, 0), (.085, .03), (.07, .05)], (0, -.005, .625), (0, 0, 0), 12, 'acciaio', FERRO); return u


def g_mago(M):
    u = uomo(M, mani=((-.19, -.15, .47), (.2, -.12, .50)), torso='notte', braccia='notte', senza_gambe=True, grosso=.94, guanti='pallido')
    veste(M, u, .0, .175, 'notte', .10, .15); mantello(M, [(.655, .10, .08, -.01), (.52, .15, .11, .01), (.28, .175, .15, .03), (.03, .215, .2, .05)], 1.75, 'lana', .06, .05, 12)
    for sx, h in ((-1, (-.19, -.15, .47)), (1, (.2, -.12, .50))): arto(M, [V(h) + V((-sx * .06, .05, .02)), V(h) + V((0, .01, -.01))], [.045, .062], 'notte')
    bastone(M, (.2, -.13, .50), (.05, -.03, 1), .40, .49, 'brace'); libro(M, (-.19, -.175, .50), dim=(.15, .11, .035), col='rosso2', rot=(.5, 0, .25)); tornio(M, [(.06, 0), (.085, .04), (.095, .085)], (0, .0, .625), (.1, 0, 0), 12, 'lana', STOFFA, 0, -.6, math.pi + .6); return u


def g_stregone(M):
    u = uomo(M, piedi=((-.11, .06), (.09, -.07)), mani=((-.235, -.09, .66), (.2, -.17, .44)), gomiti=((-.21, .02, .52), None), torso='lino', braccia='rosso2', gambe='notte', grosso=.95, guanti='pelle', largo=.115)
    mantello(M, [(.645, .10, .085, -.01), (.5, .135, .10, .0), (.34, .15, .12, .02), (.07, .215, .2, .07)], 2.35, 'rosso2', .07, .06, 14)
    palla(M, (-.245, -.10, .755), (.085, .085, .085), 'brace', LUCE, 2, rug=.1)
    for i in range(6): a = i * 1.05; cristallo(M, (-.245 + .035 * math.cos(a), -.10 + .035 * math.sin(a), .76), .085 + .03 * (i % 2), .013, (.5 * math.sin(a) * -1, .5 * math.cos(a)), 'brace')
    tubo(M, [(.2, -.17, .44), (.23, -.2, .48), (.2, -.23, .52), (.23, -.25, .56)], [.014, .012, .008, .002], 5, 'brace', LUCE); return u


def g_warlock(M):
    u = uomo(M, mani=((-.21, -.13, .50), (.19, -.14, .50)), torso='viola', braccia='notte', senza_gambe=True, grosso=.93, guanti='pallido', largo=.115)
    veste(M, u, .0, .16, 'notte', .11, .14); mantello(M, [(.72, .125, .10, .02), (.64, .10, .08, .0), (.5, .15, .12, .02), (.25, .18, .16, .04), (.02, .22, .21, .06)], 1.55, 'viola', .06, .06, 12)
    for i, (dx, dz, l) in enumerate(((-.10, .16, 1), (-.05, .22, .8), (-.14, .05, .9))):
        p = V((-.21, -.13, .50)); tubo(M, [p, p + V((dx * .5, -.05, dz * .3)), p + V((dx * 1.1, -.05, dz * .8)), p + V((dx * .7, -.08, dz * 1.2)), p + V((dx * .3, -.06, dz * 1.15))], [.026, .022, .017, .011, .003], 6, 'viola', STOFFA, .05)
    libro(M, (.19, -.17, .53), dim=(.16, .12, .045), col='rosso2', rot=(.6, 0, -.25)); palla(M, (.19, -.21, .555), (.04, .02, .03), 'brace', LUCE, 1); return u


def g_bardo(M):
    u = uomo(M, piedi=((-.11, -.05), (.12, .04)), mani=((-.21, -.10, .55), (.06, -.17, .43)), torso='rosso2', braccia='lino', gambe='cuoio2', grosso=.95)
    veste(M, u, .25, .115, 'rosso2', .07, .095); mantello(M, [(.655, .1, .08, .0), (.5, .15, .12, .03), (.3, .165, .14, .05)], 1.1, 'lana', .06, .06, 9)
    m = lungo((.075, -.145, .40), (-.80, .06, .42)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.5)
    for v in bm.verts: v.co = V((v.co.x * .17, max(-.032, min(.05, v.co.y * .13)), v.co.z * .235 - .02 + (.05 * (v.co.z > .2) * v.co.z)))
    M.agg(bm, m, 'legno', LEGNO); box(M, (.028, .016, .26), m @ V((0, -.012, .2)), m.to_euler(), 'cuoio2', LEGNO, 0, 0); box(M, (.045, .018, .07), m @ V((0, .012, .345)), (m.to_3x3() @ Matrix.Rotation(-.7, 3, 'X')).to_euler(), 'cuoio2', LEGNO, 0, 0); cil(M, .028, .028, .006, m @ V((0, -.032, .02)), (m.to_3x3() @ Matrix.Rotation(math.pi / 2, 3, 'X')).to_euler(), 9, 'nero', STOFFA); return u


def g_druido(M):
    u = uomo(M, mani=((-.19, -.12, .43), (.21, -.12, .52)), torso='verde', braccia='pelliccia', senza_gambe=True, grosso=1.0)
    veste(M, u, .0, .165, 'verde', .12, .145); mantello(M, [(.665, .11, .09, -.01), (.56, .17, .12, .0), (.35, .18, .15, .03), (.1, .2, .18, .05)], 1.9, 'pelliccia', .10, .10, 13, .018)
    for sx in (-1, 1):
        o = V((sx * .13, .02, .645)); tubo(M, [o, o + V((sx * .06, .01, .07)), o + V((sx * .07, .0, .15)), o + V((sx * .13, -.01, .21))], [.018, .015, .011, .003], 5, 'osso2', OSSO); tubo(M, [o + V((sx * .062, .01, .08)), o + V((sx * .12, -.02, .10)), o + V((sx * .16, -.03, .15))], [.012, .009, .002], 5, 'osso2', OSSO)
        pezzi.ciuffo(M, o + V((0, -.02, -.01)), 6, .08, 'muschio', .05)
    bastone(M, (.21, -.12, .52), (.02, -.02, 1), .36, .51, 'uncino'); pezzi.ciuffo(M, (.2, -.12, .9), 5, .08, 'muschio', .04); return u


def g_monaco(M):
    u = uomo(M, piedi=((-.16, .04), (.12, -.08)), anca=(0, .02, .31), spalle=(0, -.02, .56), mani=((-.13, -.21, .53), (.22, -.10, .42)), gomiti=((-.19, -.06, .46), (.21, .03, .40)), torso='lino', braccia='pelle', guanti='lino', gambe='lana', stivali='lino', grosso=1.0, cintura='rosso')
    veste(M, u, .19, .125, 'lana', .08, .105); pannello(M, (.05, -.08, .325), .05, .22, 'rosso'); tubo(M, [(-.1, .0, .60), (0, -.085, .47), (.085, -.03, .345)], .02, 5, 'lana', STOFFA)
    for i in range(12): a = i * .5236; palla(M, (.075 * math.cos(a), -.03 + .075 * math.sin(a), .605 - .035 * max(0, -math.sin(a))), (.028, .028, .028), 'cuoio2', OSSO, 1)
    for p in (V((-.13, -.21, .53)), V((.22, -.10, .42))): palla(M, p, (.07, .07, .07), 'lino', STOFFA, 1)
    return u


CORPI = dict(guerriero=g_guerriero, barbaro=g_barbaro, ladro=g_ladro, ranger=g_ranger, chierico=g_chierico, paladino=g_paladino, mago=g_mago, stregone=g_stregone, warlock=g_warlock, bardo=g_bardo, druido=g_druido, monaco=g_monaco)


def modelli(solo=None):
    L = []
    for i, (n, f) in enumerate(CORPI.items()):
        if solo and n not in solo: continue
        M = Modello(n, 'corpo', seme=i + 1); M.extra = dict(collo=[round(x, 3) for x in f(M)['collo']]); L.append(M)
    for i, (n, f) in enumerate(TESTE.items()):
        if solo and n not in solo: continue
        for g in (0, 1): M = Modello(n + ('_f' if g else ''), 'testa', seme=40 + i * 2 + g); f(M, g); L.append(M)
    return L
