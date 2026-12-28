"""Le altre sette armature che si vedono addosso. Da lontano devono distinguersi per sagoma e colore, prima che per i dettagli:
   conciato = pelle scura e lucida, niente spalle · giaco = maglia corta e gonna trapuntata chiara · scaglie = bronzo, scaglie anche sulle spalle ·
   petto = corazza lucida su maniche di stoffa colorata · mezza = spalla sinistra enorme e cappello di ferro a tesa larga ·
   cotta = cappuccio di maglia e sopravveste lunga · strisce = bande scure verticali, spalle quadrate, elmo a punta.
   python3 esporta.py conciato giaco giaco_spalle scaglie scaglie_spalle petto mezza_spalla mezza_elmo cotta cotta_cappuccio strisce strisce_spalle strisce_elmo"""
import cv2
import numpy as np
from armature import Tela, M, busto, foglio, gonna, insieme, ossa, spalle, striscia
from immagini import rumore
from nostri import J, O16, PELLE, griglia, lega, unisci


# ---------- superfici ----------
def tinta_unita(t, colore, quanto=.10, seme=5):
    n = max(t.w, t.h); t.base = np.clip(np.array(colore, 'f4') * (1 + quanto * rumore(n, 12, seme, 3) + quanto * .6 * rumore(n, 90, seme + 1, 2))[..., None], 0, 255)[:t.h, :t.w]


def anelli(t, passo, y0=0, y1=1, colore=(118, 118, 122)):
    """maglia di ferro: file di anelli sfalsate, grosse quanto basta perche' dalla mappa si veda la grana"""
    y, x = np.mgrid[0:t.h, 0:t.w].astype('f4'); fila = np.floor(y / (passo * .62)); u = (x / passo + .5 * (fila % 2)) % 1 - .5; v = (y / (passo * .62)) % 1 - .5
    r = np.hypot(u, v * .85); q = np.exp(-((r - .36) / .13) ** 2); z = ((y >= y0 * t.h) & (y <= y1 * t.h)).astype('f4'); n = max(t.w, t.h); mac = (1 + .13 * rumore(n, 8, 21, 3))[:t.h, :t.w]
    t.base = t.base * (1 - z[..., None]) + (np.array(colore, 'f4') * (mac * (.55 + .75 * q))[..., None]) * z[..., None]; t.alt += .20 * q * z


def squame(t, passo, y0=0, y1=1, colore=(118, 94, 62), seme=8):
    """scaglie a U, ogni fila copre la testa di quella sotto; ognuna ha la sua sfumatura"""
    y, x = np.mgrid[0:t.h, 0:t.w].astype('f4'); alto = passo * .80; g = np.random.default_rng(seme).normal(0, 1, (400, 200)); z = (y >= y0 * t.h) & (y <= y1 * t.h); f0 = np.floor(y / alto)
    def fila(f): q = x / passo + .5 * (f % 2); u = np.abs(q % 1 - .5) * 2; v = (y - f * alto) / alto / 2; return u, v, .98 - .52 * u ** 2.4 - v, g[f.astype(int) % 400, np.floor(q).astype(int) % 200]
    u, v, d, s = fila(f0 - 1); sopra = d > 0; orlo = np.clip(d / .12, 0, 1)   # ogni punto sta nella scaglia della fila di sopra se e' dentro la sua U, altrimenti in quella che le spunta sotto
    u2, v2, _, s2 = fila(f0); col = np.where(sopra, (.80 + .13 * s + .45 * v - .20 * (u < .10)) * (.78 + .22 * orlo), .42 + .10 * s2 + .35 * v2); alt = np.where(sopra, (.10 + .42 * v) * np.clip(orlo * 1.4, .25, 1), .30 * v2)
    n = max(t.w, t.h); mac = np.clip(rumore(n, 7, seme + 2, 4)[:t.h, :t.w] - .25, 0, 1); col = col * (1 - .5 * mac); verde = np.array([.82, 1.02, .98]) * mac[..., None] + (1 - mac[..., None])
    w = z[..., None].astype('f4'); t.base = t.base * (1 - w) + np.array(colore, 'f4') * np.clip(col, .12, 1.5)[..., None] * verde * w; t.alt += alt * z


def trapunta(t, canali, y0=0, y1=1, colore=(190, 182, 166)):
    """stoffa imbottita a canali verticali: chiara, cosi' prende la tinta della classe"""
    x = np.arange(t.w) / t.w * canali % 1; g = np.abs(np.sin(x * np.pi)) ** .55; y = np.arange(t.h) / t.h; z = ((y >= y0) & (y <= y1)).astype('f4')[:, None]; n = max(t.w, t.h); mac = (1 + .08 * rumore(n, 9, 31, 3) + .05 * rumore(n, 120, 32, 2))[:t.h, :t.w]
    t.base = t.base * (1 - z[..., None]) + np.array(colore, 'f4') * ((.50 + .55 * g)[None] * mac)[..., None] * z[..., None]; t.alt += .30 * g[None] * z


def fibbia(t, x, y, a=.03, b=.09): t.linea([(x - a, y - b), (x + a, y - b), (x + a, y + b), (x - a, y + b), (x - a, y - b)], .035, .9, True); t.linea([(x, y - b * .8), (x, y + b * .8)], .025, .7, True)


A, B = (0, .40, 1, 1), (0, 0, 1, .39)   # nel foglio: il busto sopra, la gonna sotto
VITA, FIANCHI = J['busto'][1], J['cosciaS'][1]


def coppia(p, t, f, s, lato=1024): return insieme([(p, A), (f, B)], foglio(lato, [(t, A), (s, B)]))


def tesa(f, n, righe, ogni):
    """gonna a pannelli: si tolgono le facce fra un pannello e l'altro (la prima fila, sotto la cintura, resta intera)"""
    tieni = []
    for q in f['F']:
        r = min(i for i, _ in q) // n; c = sorted({i % n for i, _ in q}); j = c[0] if c[-1] - c[0] == 1 else n - 1
        if r < 2 or j % ogni != ogni - 1: tieni.append(q)
    f['F'] = tieni; return f


# ---------- armatura di cuoio ----------
def conciato():
    """un petto di cuoio bollito, liscio e quasi nero, allacciato sui fianchi: chi lo porta e' svelto e senza spalle"""
    p = busto(VITA - .35, .15, 12); f = gonna(VITA + .05, FIANCHI - .95, 28, 5, .15, .22, .10); t = Tela(1024, 620, 51, True); t.base = t.base * np.array([.62, .56, .60]); s = Tela(1024, 380, 52, True); s.base = s.base * np.array([.60, .54, .58])
    for k in (-1, 1):
        x = lambda q: .5 + k * q
        t.linea([(x(.01), .30), (x(.07), .36), (x(.15), .34), (x(.21), .24)], .030, .60); t.linea([(x(.01), .335), (x(.07), .395), (x(.15), .375), (x(.21), .275)], .030, -.5, buio=.5)   # i pettorali stampati nel cuoio
        for y in (.52, .66, .80): t.linea([(x(.02), y), (x(.09), y - .025)], .020, -.40, buio=.5)
        t.linea([(x(.25), .16), (x(.25), 1)], .040, -.5, buio=.7); [t.linea([(x(.235), y), (x(.265), y + .05)], .014, .7) for y in np.linspace(.2, .9, 9)]
        t.linea([(x(.49), .1), (x(.36), .5), (x(.49), .9)], .012, .35)
    t.linea([(.5, .08), (.5, .92)], .016, -.40, buio=.5); t.linea([(0, .015), (1, .015)], .035, .6); striscia(t, (.36, 0), (.60, 1), .075, .5); fibbia(t, .47, .46, .022, .035)
    s.linea([(0, .13), (1, .13)], .22, .5); s.linea([(0, .27), (1, .27)], .03, -.5, buio=.8); fibbia(s, .5, .13, .022, .10)
    for k in range(8): x = k / 8; s.linea([(x, .28), (x, 1)], .030, -.5, buio=1.); s.linea([(x + .015, .34), (x + .015, .93), (x + .110, .93), (x + .110, .34)], .010, .35)
    return coppia(p, t, f, s)


# ---------- giaco di maglia ----------
def giaco():
    """maglia di ferro fino alla vita, sopra una veste imbottita chiara che scende sulle cosce"""
    p = busto(VITA - .30, .16, 12); f = gonna(VITA + .02, FIANCHI - 1.9, 32, 6, .14, .34, .10); t = Tela(1024, 620, 53); anelli(t, 15); t.linea([(0, .02), (1, .02)], .05, .5, True); t.linea([(.5, .02), (.5, .22)], .02, -.5, buio=.8)
    s = Tela(1024, 380, 54); trapunta(s, 26); q = Tela(1024, 380, 53); anelli(q, 15)
    y, x = np.mgrid[0:380, 0:1024].astype('f4'); m = (y / 380 < .40 + .10 * np.abs(((x / 1024 * 16) % 1) - .5) * 2)[..., None]; s.base = np.where(m, q.base, s.base); s.alt = np.where(m[..., 0], q.alt + .10, s.alt); om = cv2.GaussianBlur(m[..., 0].astype('f4'), (0, 0), 6); s.buio += np.clip(om - m[..., 0], 0, 1) * 1.1   # l'orlo a punte della maglia
    s.linea([(0, .12), (1, .12)], .17, .5, buio=.62); fibbia(s, .5, .12, .02, .08); s.linea([(0, .96), (1, .96)], .03, -.3, buio=.45)
    return coppia(p, t, f, s)


def giaco_spalle():
    p, n = spalle({k: [(-.55, 1.45, .74, .98, 1.34, .72)] for k in 'SD'}, 13, 6); t = Tela(512, 256, 55); anelli(t, 13); t.linea([(0, .93), (1, .93)], .06, .5, True); return insieme([(p, (0, 0, 1, 1))], foglio(256, [(t, (0, 0, 1, 1))]))


# ---------- corazza a scaglie ----------
def scaglie():
    p = busto(VITA - .40, .22, 12); f = gonna(VITA + .02, FIANCHI - 1.45, 32, 6, .20, .34, .14); t = Tela(1024, 620, 57); squame(t, 40); t.linea([(0, .02), (1, .02)], .06, .7, True)
    for k in (-1, 1): striscia(t, (.5 + k * .20, 0), (.5 + k * .20, .30), .05, .06)
    s = Tela(1024, 380, 58); squame(s, 42, .20, 1); s.linea([(0, .10), (1, .10)], .20, .6, buio=.72); [s.borchia(x, .10, .05) for x in np.linspace(.03, .97, 16)]; fibbia(s, .5, .10, .03, .08); s.linea([(0, .97), (1, .97)], .03, .5, True); return coppia(p, t, f, s)


def scaglie_spalle():
    p, n = spalle({k: [(-.80, .46, .76, 1.14, 1.20, .42), (.18, 1.16, 1.02, 1.12, 1.14, .74)] for k in 'SD'}, 13, 5); t = Tela(512, 380, 59); squame(t, 30); [t.lama((k + .92) / n, True) for k in range(n)]; return insieme([(p, (0, 0, 1, 1))], foglio(512, [(t, (0, 0, 1, 1))]))


# ---------- corazza di piastre ----------
def petto():
    """solo il petto e la schiena, lucidi, con lo spigolo in mezzo: sotto, strisce di cuoio chiaro"""
    p = busto(VITA - .05, .28); P = PELLE[p['R'][:, 0]] + p['O']; g = np.exp(-((P[:, 1] - 4.35) / 1.15) ** 2) * (P[:, 2] > .3); p['O'][:, 2] += g * .46 * np.clip(1 - np.abs(P[:, 0]) / 1.25, 0, 1)
    f = gonna(VITA + .10, FIANCHI - .85, 32, 5, .18, .30, .12); t = Tela(1024, 620, 61); t.base = np.clip(t.base * 1.12 + 6, 0, 200); t.linea([(.5, .05), (.5, .94)], .014, .7)
    for k in (-1, 1):
        x = lambda q: .5 + k * q
        t.linea([(x(.02), .16), (x(.12), .20), (x(.21), .36), (x(.23), .60), (x(.17), .82), (x(.02), .92)], .010, .5, True); t.linea([(x(.27), 0), (x(.27), 1)], .030, -.5, buio=.75); [fibbia(t, x(.27), y, .018, .03) for y in (.34, .62)]
    t.linea([(0, .02), (1, .02)], .05, .7, True); t.linea([(0, .97), (1, .97)], .05, .7, True)
    s = Tela(1024, 380, 62, True); s.base = np.clip(s.base * 1.20 * np.array([.96, 1., 1.06]), 0, 255); s.linea([(0, .12), (1, .12)], .20, .5, buio=.6); fibbia(s, .5, .12, .02, .08)
    for k in range(16): x = k / 16; s.linea([(x, .24), (x, 1)], .035, -.5, buio=1.1); s.borchia(x + .031, .86, .045); s.borchia(x + .031, .55, .03)
    return coppia(p, t, f, s)


# ---------- mezza piastra ----------
def mezza_spalla():
    """una spalla sola, enorme, a sinistra: tre lame e un'ala che copre il collo. La destra ha appena una coppa"""
    p, n = spalle({'S': [(-1.10, .55, 1.00, 1.62, 1.26, .34), (.28, 1.02, 1.44, 1.54, 1.18, .60), (.80, 1.56, 1.32, 1.36, 1.10, .82)], 'D': [(-.55, .40, .70, .94, 1.05, .50)]}); G = np.zeros((3, 13, 3)); W = np.zeros((3, 13, 2)); c = J['braccioS']
    for i, h in enumerate((0, .5, 1)):
        for j, a in enumerate(np.linspace(-1, 1, 13)): G[i, j] = [c[0] - .40 + .10 * h + .34 * a * a, c[1] + 1.26 - .66 * a * a + h * 1.02 * (1 - .7 * a * a), c[2] + a * 1.22]; W[i, j] = [(a + 1) / 2, h]
    g, uv, F = griglia(G, W); ala = lega(g, uv, F, None, ossa(len(g), busto=.62, braccioS=.38)); q = Tela(1024, 560, 65); q.base = q.base * 1.08
    for k in range(n):
        for x0 in (0, .5): q.lama((k + .90) / n, True); [q.borchia(x0 + x, (k + .74) / n, .014) for x in np.linspace(.03, .47, 8)]
        q.linea([(.51, (k + .10) / n), (.75, (k + .62) / n), (.99, (k + .10) / n)], .010, .45)
    b = Tela(512, 160, 66); b.linea([(0, .12), (1, .12)], .13, .7, True); [b.borchia(x, .48, .05) for x in np.linspace(.06, .94, 8)]; C, D = (0, .22, 1, 1), (0, 0, 1, .20); return insieme([(p, C), (ala, D)], foglio(512, [(q, C), (b, D)]))


TESTA = M[:, O16['testa']] > .6


def tornio(Y, R, n=32, schiaccia=1.20, cz=.58):
    """un elmo girato: Y altezze, R mezze larghezze; piu' lungo che largo, come la testa"""
    T = np.linspace(-np.pi, np.pi, n, endpoint=False); P = np.zeros((len(Y), n, 3)); W = np.zeros((len(Y), n, 2)); l = np.r_[0, np.cumsum(np.hypot(np.diff(Y), np.diff(R)))]
    for i in range(len(Y)):
        for j, t in enumerate(T): P[i, j] = [np.sin(t) * R[i], Y[i], cz + np.cos(t) * R[i] * schiaccia]; W[i, j] = [(t + np.pi) / 2 / np.pi, l[i] / l[-1]]
    p, uv, F = griglia(P, W, True); return p, uv, [q[::-1] for q in F]


def mezza_elmo():
    """cappello di ferro: la tesa larga e' cio' che si riconosce dall'alto"""
    p, uv, F = tornio(np.array([8.30, 8.18, 8.06, 8.22, 8.44, 8.80, 9.16, 9.46, 9.62, 9.68]), np.array([1.16, 1.55, 2.02, 1.72, 1.22, 1.14, .98, .66, .30, .02])); p[:, 1] -= .10 * np.cos(np.arctan2(p[:, 0], p[:, 2] - .58)) * (p[:, 1] < 8.5) * (np.hypot(p[:, 0], p[:, 2] - .58) > 1.3); g = lega(p, uv, F, TESTA, ossa(len(p), testa=1.))
    t = Tela(1024, 512, 67); y = lambda q: 1 - q; t.linea([(0, y(.262)), (1, y(.262))], .035, .7, True); t.linea([(0, y(.53)), (1, y(.53))], .04, .6, True); [t.borchia(x, y(.48), .020) for x in np.linspace(.02, .98, 22)]; [t.linea([(x, y(.55)), (x, 0)], .02, .55) for x in (.0, .25, .5, .75, 1.)]; return insieme([(g, (0, 0, 1, 1))], foglio(512, [(t, (0, 0, 1, 1))]))


# ---------- cotta di maglia ----------
def cotta():
    """sopravveste lunga, senza maniche, spaccata davanti e dietro: prende la tinta della classe. Sotto spunta la maglia"""
    p = busto(VITA - .35, .19, 14); f = gonna(VITA + .02, FIANCHI - 2.75, 32, 8, .16, .46, .06); t = Tela(1024, 620, 71); s = Tela(1024, 480, 72)
    for q in (t, s): tinta_unita(q, (186, 178, 164), .07, 73)
    for k in np.linspace(0, 1, 15): t.linea([(k, .35), (k + .01, 1)], .03, -.14, buio=.14); s.linea([(k, .2), (k + .01, 1)], .05, -.20, buio=.22)
    for k in (-1, 1): t.linea([(.5 + k * .062, .22), (.5 + k * .062, .86)], .012, .1, buio=.35)
    t.linea([(.5, .24), (.5, .84)], .075, .12, True); t.linea([(.405, .46), (.595, .46)], .075, .12, True); t.linea([(0, .02), (1, .02)], .04, .2, buio=.5)   # il segno cucito sul petto: una croce piena, di stoffa
    s.linea([(0, .09), (1, .09)], .13, .5, buio=.66); fibbia(s, .5, .09, .02, .06); q = Tela(1024, 480, 74); anelli(q, 15); m = np.zeros((480, 1024), 'f4'); m[int(.86 * 480):] = 1; s.base = s.base * (1 - m[..., None]) + q.base * m[..., None]; s.alt = s.alt * (1 - m) + q.alt * m; s.linea([(0, .84), (1, .84)], .03, -.3, buio=.7); s.linea([(0, .80), (1, .80)], .015, .3, True)
    for x in (.5, .002, .998): s.linea([(x, .34), (x, .85)], .035, -.6, buio=1.2)
    return coppia(p, t, f, s)


def cotta_cappuccio():
    """cappuccio di maglia: chiuso attorno al viso, si allarga sulle spalle"""
    n = 36; T = np.linspace(-np.pi, np.pi, n, endpoint=False); Y = np.array([6.02, 6.34, 6.66, 6.98, 7.30, 7.62, 7.94, 8.26, 8.58, 8.90, 9.18, 9.36, 9.42]); rx = np.array([1.86, 1.52, 1.20, 1.02, .98, 1.00, 1.03, 1.05, 1.02, .88, .60, .30, .02]); rz = np.array([1.34, 1.26, 1.18, 1.16, 1.20, 1.25, 1.28, 1.29, 1.24, 1.06, .72, .36, .02]); cz = np.array([.20, .28, .40, .50, .58, .62, .62, .60, .57, .55, .54, .54, .54]); P = np.zeros((13, n, 3)); W = np.zeros((13, n, 2))
    for i in range(13):
        for j, t in enumerate(T): r = 1 / np.hypot(np.sin(t) / rx[i], np.cos(t) / rz[i]); P[i, j] = [np.sin(t) * r, Y[i] - .16 * abs(np.sin(t)) * (i < 2), cz[i] + np.cos(t) * r]; W[i, j] = [(t + np.pi) / 2 / np.pi, i / 12]
    p, uv, F = griglia(P, W, True); F = [q[::-1] for q in F]
    def viso(q): i = np.mean([v[0] // n for v in q]); t = abs(np.mean([v[1] % (n + 1) for v in q]) / n * 2 * np.pi - np.pi); return 4 < i < 8 and t < .72 or 3.9 < i < 4 and t < .4
    F = [q for q in F if not viso(q)]; h = np.clip((p[:, 1] - 6.2) / .9, 0, 1); w = np.zeros((len(p), 16)); w[:, O16['testa']] = h; w[:, O16['busto']] = 1 - h; g = lega(p, uv, F, None, w); t = Tela(1024, 640, 75); anelli(t, 17)
    u = lambda a: a / 2 / np.pi + .5; t.linea([(u(a * .76), 1 - (.50 + .19 * b)) for a, b in ((-1, -1), (-1, 1), (1, 1), (1, -1), (-1, -1))], .035, .5, buio=.45); t.linea([(0, .985), (1, .985)], .03, .6, True); return insieme([(g, (0, 0, 1, 1))], foglio(512, [(t, (0, 0, 1, 1))]))


# ---------- corazza a strisce ----------
def bande(t, quante, y0, y1, vuoto=.20):
    """strisce di ferro scuro rivettate su cuoio rosso"""
    y, x = np.mgrid[0:t.h, 0:t.w].astype('f4'); u = (x / t.w * quante) % 1; m = ((u > vuoto / 2) & (u < 1 - vuoto / 2) & (y > y0 * t.h) & (y < y1 * t.h)).astype('f4'); m = cv2.GaussianBlur(m, (0, 0), .8); f = Tela(t.w, t.h, 81).base * .80 * np.array([.92, .97, 1.08]); t.base = t.base * (1 - m[..., None]) + f * m[..., None]; t.alt += m * (.45 + .25 * np.cos((u - .5) * np.pi)); t.buio += np.clip(cv2.GaussianBlur(m, (0, 0), 5) - m, 0, 1) * .9
    for k in range(quante): [t.borchia((k + .5) / quante, y, .016) for y in (y0 + .05, (y0 + y1) / 2, y1 - .05)]


def strisce():
    p = busto(VITA - .20, .24, 12); n = 32; f = tesa(gonna(VITA + .02, FIANCHI - 1.85, n, 7, .20, .40, .0), n, 7, 8); t = Tela(1024, 620, 82, True); s = Tela(1024, 380, 83, True)
    for q in (t, s): q.base = q.base * np.array([1.25, .72, .66])
    bande(t, 22, .07, .52); bande(t, 22, .56, .97); t.linea([(0, .02), (1, .02)], .05, .6, True); t.linea([(0, .54), (1, .54)], .05, .5, buio=.5)
    bande(s, 24, .26, .95, .26); s.linea([(0, .11), (1, .11)], .19, .5, buio=.66); fibbia(s, .5, .11, .02, .08); return coppia(p, t, f, s)


def strisce_spalle():
    """due tavole squadrate, dritte e larghe"""
    p, n = spalle({k: [(-.72, 1.36, 1.10, 1.34, 1.00, .56)] for k in 'SD'}, 11, 5); t = Tela(512, 256, 84, True); t.base = t.base * np.array([1.25, .72, .66]); bande(t, 14, .06, .88, .22); t.linea([(0, .95), (1, .95)], .08, .6, True); return insieme([(p, (0, 0, 1, 1))], foglio(512, [(t, (0, 0, 1, 1))]))


def strisce_elmo():
    """elmo a punta con il nasale; dietro e ai lati, una tenda di strisce"""
    p, uv, F = tornio(np.array([8.36, 8.50, 8.86, 9.24, 9.62, 10.0, 10.34, 10.52]), np.array([1.20, 1.15, 1.05, .84, .56, .28, .10, .02]), 28); T = np.linspace(.80, 2 * np.pi - .80, 23); G = np.zeros((5, 23, 3)); W = np.zeros((5, 23, 2))
    for i, h in enumerate(np.linspace(0, 1, 5)):
        for j, t in enumerate(T): r = 1.16 + .36 * h ** 2; G[i, j] = [np.sin(t) * r, 8.48 - 1.75 * h, .58 - .10 * h + np.cos(t) * r * 1.16]; W[i, j] = [j / 22, 1 - h]
    N = np.array([[[x, y, z] for x in (-.13, 0, .13)] for y, z in ((8.62, 1.98), (8.20, 2.12), (7.80, 2.20), (7.62, 2.16))]); N[:, 1, 2] += .08; NW = np.array([[[x, y] for x in (0, .5, 1)] for y in (1, .66, .33, 0)], 'f8')
    q, v, H = griglia(G, W); a, b, K = griglia(N, NW); pz = [lega(P, U_, X, TESTA, w) for P, U_, X, w in ((p, uv, F, ossa(len(p), testa=1.)), (q, v, H, ossa(len(q), testa=.85, busto=.15)), (a, b, K, ossa(len(a), testa=1.)))]
    t = Tela(1024, 512, 85); t.base *= .92; [t.linea([(x, 1), (x, .06)], .022, .5) for x in np.linspace(0, 1, 9)]; t.linea([(0, .95), (1, .95)], .09, .7, True); [t.borchia(x, .95, .022, False) for x in np.linspace(.02, .98, 24)]; c = Tela(1024, 300, 86, True); c.base = c.base * np.array([1.25, .72, .66]); bande(c, 17, .06, .94, .2); d = Tela(64, 128, 87); d.linea([(0, .5), (1, .5)], .1, .3)
    X, Y, Z = (0, .42, 1, 1), (0, 0, .88, .40), (.90, 0, 1, .40); return insieme([(pz[0], X), (pz[1], Y), (pz[2], Z)], foglio(512, [(t, X), (c, Y), (d, Z)]))


def maniche():
    """due immagini per la tunica 'maglia': stoffa imbottita chiara (prende la tinta) e maglia di ferro fino ai polsi"""
    from immagini import Image, salva; import esporta
    a = Tela(512, 512, 91); trapunta(a, 40, colore=(176, 170, 158)); b = Tela(512, 512, 92); anelli(b, 9)
    for n, t in (('imbottito', a), ('anelli', b)): salva(Image.fromarray(t.fatta()), f'{esporta.FUORI}pezzi/{n}.webp')


PEZZI = {n: (f, 1024 if n in ('conciato', 'giaco', 'scaglie', 'petto', 'cotta', 'strisce') else 256 if n == 'giaco_spalle' else 512) for n, f in dict(conciato=conciato, giaco=giaco, giaco_spalle=giaco_spalle, scaglie=scaglie, scaglie_spalle=scaglie_spalle, petto=petto, mezza_spalla=mezza_spalla, mezza_elmo=mezza_elmo, cotta=cotta, cotta_cappuccio=cotta_cappuccio, strisce=strisce, strisce_spalle=strisce_spalle, strisce_elmo=strisce_elmo).items()}
