"""Le armature che si vedono addosso (D5.ARMATURE con un tratto): piastre e cuoio borchiato. Stesso modo di nostri.py, forma e immagine nascono in codice.
   python3 esporta.py piastre_busto piastre_spalle piastre_elmo piastre_cosce cuoio_busto cuoio_spalle cuoio_bracci
   Decimetri; y in alto, z avanti, S = sinistra del personaggio (x positiva)."""
import cv2
import numpy as np
from scipy.spatial import cKDTree
import umano as U
from immagini import ferro_nudo, rumore
from nostri import ABITI, mantello, J, PELLE, RIF, S, O16, griglia, unisci, lega, guscio, fascia, giro, rilievo

M16 = U.pesi16()
M = M16[:13380]
OTTONE, CUOIO = np.array([1.05, .80, .46]), np.array([92, 62, 40])


def ossa(n, **q):
    w = np.zeros((n, 16))
    for k, v in q.items(): w[:, O16[k]] = v
    return w


def insieme(parti, quadro):
    """piu' pezzi in uno: [(pezzo, (x0, y0, x1, y1))], il rettangolo dell'immagine (0-1, y in alto) che gli tocca"""
    R, W, O, UV, F, Q = [], [], [], [], [], []; a = b = 0
    for p, (x0, y0, x1, y1) in parti:
        q = p['pesi'] if p.get('pesi') is not None else (M16[p['R']] * p['W'][:, :, None]).sum(1)
        R.append(p['R']); W.append(p['W']); O.append(p['O']); Q.append(q); UV.append(np.clip(p['UV'], 0, 1) * [x1 - x0, y1 - y0] + [x0, y0]); F += [[(i + a, j + b) for i, j in f] for f in p['F']]; a += len(p['R']); b += len(p['UV'])
    return dict(R=np.concatenate(R), W=np.concatenate(W), O=np.concatenate(O), S=S, togli=set(), UV=np.concatenate(UV), F=F, foto=None, pesi=np.concatenate(Q), quadro=quadro)


# ---------- immagini: si dipinge in coordinate del pezzo, y in basso ----------
class Tela:
    def __init__(s, w, h, seme=3, pelle=False):
        s.w, s.h, s.pelle = w, h, pelle; n = max(w, h); s.alt = np.zeros((h, w), 'f4') + .5; s.ott = np.zeros((h, w), 'f4'); s.buio = np.zeros((h, w), 'f4')
        if pelle: s.base = np.clip(CUOIO * (1 + .10 * rumore(n, 30, seme, 4) + .10 * rumore(n, 5, seme + 1, 3))[..., None], 0, 255)[:h, :w]; s.alt += .035 * rumore(n, 60, seme + 2, 2)[:h, :w]
        else: s.base = (ferro_nudo(n, seme).astype('f4') * 1.12 * np.array([.97, .99, 1.05]))[:h, :w]
    def _strato(s, fa, sfuma): q = np.zeros((s.h, s.w), 'f4'); fa(q); return cv2.GaussianBlur(q, (0, 0), max(.6, sfuma * s.h))
    def P(s, p): return int(p[0] * s.w), int(p[1] * s.h)
    def linea(s, punti, sp=.012, alto=.35, ottone=False, buio=0.):
        q = s._strato(lambda a: cv2.polylines(a, [np.array([s.P(p) for p in punti], 'i4')], False, 1., max(1, int(sp * s.h)), cv2.LINE_AA), sp * .22); s.alt += q * alto; s.buio += q * buio
        if ottone: s.ott = np.maximum(s.ott, np.clip(q * 1.6, 0, 1))
    def borchia(s, x, y, r=.010, ottone=True, alto=.6):
        q = s._strato(lambda a: cv2.circle(a, s.P((x, y)), max(2, int(r * s.h)), 1., -1, cv2.LINE_AA), r * .35); s.alt += q * alto; s.ott = np.maximum(s.ott, np.clip(q * 1.8, 0, 1)) if ottone else s.ott
        o = s._strato(lambda a: cv2.circle(a, s.P((x, y + r * .5)), max(2, int(r * 1.5 * s.h)), 1., -1, cv2.LINE_AA), r * .5); s.buio += o * .28
    def lama(s, y, ottone=False):
        """il bordo di una piastra che copre quella sotto: filo chiaro, e subito sotto l'ombra"""
        s.linea([(0, y), (1, y)], .012, .5, ottone); s.linea([(0, y + .022), (1, y + .022)], .022, -.25, buio=.55)
    def fatta(s):
        m = s.ott[..., None]; oro = np.clip(s.base.mean(-1, keepdims=True) * (1.55 if s.pelle else 1.12), 0, 200) * OTTONE; a = s.base * (1 - m) + oro * m; a = a * (1 - np.clip(s.buio, 0, .8))[..., None]
        return np.uint8(np.clip(rilievo(cv2.GaussianBlur(s.alt, (0, 0), 1.), a * 1.10, 2.0 if s.pelle else 2.1), 0, 255))


def foglio(lato, tele):
    """tele: [(Tela, (x0, y0, x1, y1))] con y in alto, come le UV"""
    im = np.full((lato, lato, 3), 40, 'u1')
    for t, (x0, y0, x1, y1) in tele: a, b, c, d = int(x0 * lato), int(x1 * lato), int(round((1 - y1) * lato)), int(round((1 - y0) * lato)); im[c:d, a:b] = cv2.resize(t.fatta(), (b - a, d - c), interpolation=cv2.INTER_AREA)
    return im


# ---------- forme ----------
TRONCO = np.where(M[:, [O16[k] for k in ('busto', 'bacino', 'cosciaS', 'cosciaD')]].sum(1) > .85)[0]


# il corpo e la stoffa che ci sta sopra (senza braccia): falde e cinture devono starci fuori
VESTITO = np.concatenate([PELLE[TRONCO], ABITI.data[(np.abs(ABITI.data[:, 0]) < 2.6) & (ABITI.data[:, 1] < 2.6)]])


def attorno(y, T, f=VESTITO, alto=.22, dentro=.22):
    """quanto sporge il corpo vestito a quell'altezza, in ogni direzione T (0 = avanti): (centro, raggi)"""
    f = f[np.abs(f[:, 1] - y) < alto]; c = np.array([0, y, (f[:, 2].max() + f[:, 2].min()) / 2]); a = np.arctan2(f[:, 0], f[:, 2] - c[2])
    r = []
    for t in T: d = np.array([np.sin(t), 0, np.cos(t)]); m = np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < dentro; r.append(((f[m] - c) @ d).max() if m.any() else np.nan)
    r = np.array(r); ok = np.isfinite(r); return c, np.interp(np.arange(len(T)), np.where(ok)[0], r[ok])


def cucita(p):
    """le facce a cavallo della cucitura dietro la schiena stirerebbero tutta l'immagine: le si tiene sul bordo destro"""
    uv = list(p['UV']); F = []
    for f in p['F']:
        u = [uv[b][0] for _, b in f]
        if max(u) - min(u) > .5: f = [(a, b) if uv[b][0] > .5 else (a, uv.append(np.array([1., uv[b][1]])) or len(uv) - 1) for a, b in f]
        F.append(f)
    p['UV'], p['F'] = np.array(uv), F; return p


def busto(giu, alza, lisci=12):
    """la zona del petto e della schiena, senza braccia"""
    y = PELLE[:, 1]; sp = J['braccioS']; su = J['testa'][1] - .55; lato = np.abs(PELLE[:, 0]); limite = np.interp(y, [giu, sp[1] - 1.6, sp[1] - .9, sp[1] - .2, su], [2.4, sp[0] + .15, sp[0] - .30, sp[0] - .62, sp[0] - .72])
    d = (y > giu) & (y < su + .12 * lato) & (M[:, O16['busto']] + M[:, O16['bacino']] > .45) & (lato < limite); return cucita(guscio(d, alza, lisci, giro))


def gonna(y0, y1, n, righe, scarto, fuori, onda=0.):
    """anelli che scendono dai fianchi: falde di ferro o strisce di cuoio. Le gambe se ne portano dietro una parte"""
    T = np.linspace(0, 2 * np.pi, n, endpoint=False); P = np.zeros((righe, n, 3)); W = np.zeros((righe, n, 2)); pesi = np.zeros((righe, n, 16)); prima = 0
    for i in range(righe):
        k = i / (righe - 1); y = y0 + (y1 - y0) * k; c, r = attorno(y, T); r = np.maximum(r + scarto + fuori * k, prima); prima = r - .03
        for j, t in enumerate(T): P[i, j] = c + np.array([np.sin(t), 0, np.cos(t)]) * r[j]; P[i, j, 1] -= onda * k * abs(np.sin(t)) ; g = .72 * k; lx = np.clip(.5 + np.sin(t) * 1.6, 0, 1); pesi[i, j, O16['bacino']] = 1 - g; pesi[i, j, O16['cosciaS']] = g * lx; pesi[i, j, O16['cosciaD']] = g * (1 - lx); W[i, j] = [(j / n + .5) % 1, 1 - k]
    for _ in range(2): P = (np.roll(P, 1, 1) + 2 * P + np.roll(P, -1, 1)) / 4
    p, uv, F = griglia(P, W); F += [[(i * n + n - 1, i * n + n - 1), ((i + 1) * n + n - 1, (i + 1) * n + n - 1), ((i + 1) * n, (i + 1) * n), (i * n, i * n)] for i in range(righe - 1)]
    return lega(p, uv, F, M[:, [O16['busto'], O16['bacino']]].sum(1) > .9, pesi.reshape(-1, 16))


def spalle(lame, C=15, R=5):
    """spallacci a lame, una sopra l'altra. lame[lato] = [(da, a, raggio dentro, raggio fuori, apertura, quanto segue il braccio)]"""
    pz, pesi = [], []; n = max(len(v) for v in lame.values())
    for L, s in (('S', 1), ('D', -1)):
        c = J['braccio' + L]; v = J['avamb' + L] - c; v = v / np.linalg.norm(v); avanti = np.cross(v, [0, 1., 0]); avanti /= np.linalg.norm(avanti); alto = np.cross(avanti, v); alto *= np.sign(alto[1])
        for k, (a0, a1, r0, r1, larg, segue) in enumerate(lame[L]):
            T = np.linspace(-1, 1, C); P = np.zeros((R, C, 3)); W = np.zeros((R, C, 2))
            for i, r in enumerate(np.linspace(0, 1, R)):
                rag = r0 + (r1 - r0) * np.sin(r * np.pi / 2) + .10 * max(0, r - .72) / .28   # l'orlo di fuori si alza: fra una lama e l'altra si vede lo scalino
                for j, t in enumerate(T): an = t * 1.62 * larg; P[i, j] = c + v * (a0 + (a1 - a0) * r) + alto * np.cos(an) * rag + avanti * np.sin(an) * rag; W[i, j] = [(.5 if s < 0 else 0) + (j + .5) / C / 2, 1 - (k + r * .94 + .03) / n]
            p, uv, F = griglia(P, W); pz.append((p, uv, [q if s > 0 else q[::-1] for q in F])); pesi.append(ossa(len(p), **{'braccio' + L: segue, 'busto': 1 - segue}))
    P, UV, F = unisci(pz); return lega(P, UV, F, None, np.concatenate(pesi)), n


# ---------- piastre ----------
def piastre_busto():
    p = busto(J['busto'][1] - .25, .27); P = PELLE[p['R'][:, 0]] + p['O']; petto = np.exp(-((P[:, 1] - 4.55) / 1.25) ** 2) * (P[:, 2] > .3)   # lo spigolo in mezzo al petto
    p['O'][:, 2] += petto * .34 * np.clip(1 - np.abs(P[:, 0]) / 1.15, 0, 1); p['O'][:, 2] -= .10 * np.exp(-((P[:, 1] - 5.9) / .5) ** 2) * (P[:, 2] > .3)
    n = 30; T = np.linspace(0, 2 * np.pi, n, endpoint=False); G = np.zeros((4, n, 3)); W = np.zeros((4, n, 2))   # la gorgiera
    for i, (y, x, z, cz) in enumerate(((6.05, 1.62, 1.18, .18), (6.42, 1.22, 1.05, .20), (6.78, .98, .98, .28), (7.12, 1.10, 1.12, .34))):
        for j, t in enumerate(T): G[i, j] = [np.sin(t) * x, y - .10 * np.cos(t) * (i > 1) + (.10 if i == 0 else 0) * abs(np.sin(t)), cz + np.cos(t) * z]; W[i, j] = [j / n, 1 - i / 3]
    g, uv, F = griglia(G, W, True); F = [q[::-1] for q in F]; gola = lega(g, uv, F, M[:, O16['busto']] > .8, ossa(len(g), busto=1.))
    falde = gonna(J['busto'][1] + .02, J['cosciaS'][1] - 1.35, 28, 7, .20, .30, .30)
    t = Tela(1024, 620); [t.linea([(.5, .03), (.5, .80)], .010, .55), t.lama(.80, True), t.lama(.90)]
    for s in (-1, 1):
        x = lambda q: .5 + s * q
        t.linea([(x(.030), .06), (x(.10), .20), (x(.165), .44), (x(.12), .66), (x(.02), .80)], .012, .45, True); t.linea([(x(.055), .10), (x(.125), .24), (x(.19), .46), (x(.15), .70)], .006, .25)
        for q in np.linspace(.06, .74, 7): t.linea([(x(.24), q), (x(.36), q + .05)], .006, -.25, buio=.35)   # incisioni sui fianchi e sulla schiena
        t.linea([(x(.49), .06), (x(.40), .22), (x(.47), .5), (x(.42), .76)], .008, .4); [t.borchia(x(q), .955, .013) for q in np.linspace(.03, .47, 10)]; [t.borchia(x(q), .855, .009, False) for q in np.linspace(.05, .45, 8)]
    t.linea([(0, .012), (1, .012)], .022, .5, True)
    c = Tela(512, 128, 5); c.lama(.42); c.linea([(0, .06), (1, .06)], .07, .6, True); [c.borchia(x, .80, .035) for x in np.linspace(.03, .97, 18)]
    f = Tela(1024, 420, 7); [f.lama(y, y > .7) for y in (.22, .46, .70, .955)]; [f.borchia(x, y - .055, .013, False) for x in np.linspace(.02, .98, 25) for y in (.22, .46, .70)]
    for x in np.linspace(0, 1, 7): f.linea([(x, .05), (x, 1)], .012, -.4, buio=.5)
    A, B, D = (0, .42, 1, 1), (0, .30, 1, .41), (0, 0, 1, .29); return insieme([(p, A), (gola, B), (falde, D)], foglio(1024, [(t, A), (c, B), (f, D)]))


def piastre_spalle():
    """la sinistra, dalla parte dello scudo e dei colpi, e' piu' grande e ha una cresta che copre il collo"""
    p, n = spalle({'S': [(-.95, .40, .86, 1.30, 1.22, .35), (.18, .78, 1.16, 1.24, 1.14, .62), (.60, 1.14, 1.06, 1.10, 1.08, .82), (.98, 1.52, .96, .98, 1.02, .92)], 'D': [(-.82, .32, .78, 1.12, 1.20, .40), (.12, .68, 1.02, 1.08, 1.12, .68), (.54, 1.04, .94, .96, 1.06, .86), (.92, 1.38, .86, .86, 1.0, .93)]})
    t = np.linspace(-1, 1, 13); G = np.zeros((3, 13, 3)); W = np.zeros((3, 13, 2)); c = J['braccioS']
    for i, h in enumerate((0, .5, 1)):
        for j, a in enumerate(t): G[i, j] = [c[0] - .42 - .10 * h + .30 * a * a, c[1] + 1.06 - .62 * a * a + h * .72 * (1 - .75 * a * a), c[2] - .02 + a * 1.02]; W[i, j] = [(a + 1) / 2, h]
    g, uv, F = griglia(G, W); cresta = lega(g, uv, F, None, ossa(len(g), busto=.62, braccioS=.38))
    q = Tela(1024, 560, 11)
    for k in range(n):
        for x0 in (0, .5):
            q.lama((k + .90) / n, k == 0 or k == n - 1); [q.borchia(x0 + x, (k + .74) / n, .011, k == 0) for x in np.linspace(.03, .47, 9)]
            if k == 0: q.linea([(x0 + .25 + .16 * np.cos(a), .115 + .085 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 40)], .008, .5, True); q.linea([(x0 + .25, .02), (x0 + .25, .21)], .010, .6, True)
            else: q.linea([(x0 + .06, (k + .4) / n), (x0 + .25, (k + .60) / n), (x0 + .44, (k + .4) / n)], .006, .3)
    b = Tela(512, 128, 13); b.linea([(0, .10), (1, .10)], .10, .6, True); [b.borchia(x, .45, .04) for x in np.linspace(.06, .94, 9)]
    A, B = (0, .22, 1, 1), (0, 0, 1, .20); return insieme([(p, A), (cresta, B)], foglio(512, [(q, A), (b, B)]))


def piastre_elmo():
    """barbuta: chiusa tutto attorno, con un taglio a T per gli occhi e la bocca, e una cresta sopra. Il viso si vede, i capelli no"""
    n = 40; T = np.linspace(-np.pi, np.pi, n, endpoint=False); Y = np.array([6.72, 6.98, 7.30, 7.66, 7.96, 8.38, 8.70, 9.02, 9.30, 9.50, 9.60]); capo = np.where((M[:, O16['testa']] > .5) & (np.abs(PELLE[:, 0]) < .84))[0]
    rx = np.array([1.20, 1.06, 1.02, 1.06, 1.10, 1.13, 1.10, .98, .74, .42, .02]); rz = np.array([1.42, 1.26, 1.26, 1.34, 1.38, 1.40, 1.36, 1.20, .90, .50, .02]); cz = np.array([.52, .56, .62, .64, .64, .62, .60, .58, .56, .55, .55]); P = np.zeros((len(Y), n, 3)); W = np.zeros((len(Y), n, 2))
    for i, y in enumerate(Y):
        for j, t in enumerate(T): r = 1 / np.hypot(np.sin(t) / rx[i], np.cos(t) / rz[i]); punta = .16 * np.exp(-(t / .30) ** 2) * (y < 8.6); P[i, j] = [np.sin(t) * r, y - .22 * np.cos(t) * (i == 0), cz[i] + np.cos(t) * (r + punta)]; W[i, j] = [(t + np.pi) / 2 / np.pi, (y - Y[0]) / (Y[-1] - Y[0])]
    p, uv, F = griglia(P, W, True); F = [q[::-1] for q in F]
    def aperto(q): i = np.mean([v[0] // n for v in q]); js = [v[1] % (n + 1) for v in q]; t = abs(np.mean(js) / n * 2 * np.pi - np.pi); return 4 < i < 5 and t < .86 or i < 4 and t < .23 + .05 * (4 - i) or 4 < i + .5 and False
    F = [q for q in F if not aperto(q)]
    a = np.linspace(-.35, np.pi * .92, 22); C = np.zeros((3, 22, 3)); V = np.zeros((3, 22, 2))   # la cresta: una lama sottile dalla fronte alla nuca
    for j, q in enumerate(a):
        z, y = .58 + 1.44 * np.cos(q), 8.38 + 1.22 * np.sin(q); h = .06 + .40 * np.sin(np.clip((q + .35) / (np.pi * .92 + .35), 0, 1) * np.pi) ** .7
        for i, (x, e) in enumerate(((.13, 0), (0, h), (-.13, 0))): C[i, j] = [x, y + np.sin(q) * e, z + np.cos(q) * e]; V[i, j] = [j / 21, i / 2]
    c, cv, G = griglia(C, V); testa = M[:, O16['testa']] > .6; guscio_ = lega(p, uv, F, testa, ossa(len(p), testa=1.)); cresta = lega(c, cv, G, testa, ossa(len(c), testa=1.))
    t = Tela(1024, 640, 17); u = lambda an: an / 2 / np.pi + .5; v = lambda y: 1 - (y - Y[0]) / (Y[-1] - Y[0])
    for s in (-1, 1):   # il filo d'ottone gira attorno al taglio
        t.linea([(u(s * .50), v(6.76)), (u(s * .31), v(7.6)), (u(s * .31), v(7.92)), (u(s * .92), v(7.92)), (u(s * .98), v(8.16)), (u(s * .90), v(8.42)), (u(0), v(8.44))], .020, .6, True); [t.borchia(u(s * q), v(8.62), .012) for q in np.linspace(.12, 3.05, 12)]; [t.borchia(u(s * q), v(7.15), .010, False) for q in np.linspace(.75, 3.0, 9)]
        t.linea([(u(s * 1.25), v(8.3)), (u(s * 1.7), v(7.9)), (u(s * 2.2), v(8.2)), (u(s * 2.8), v(7.8))], .008, .35)
    t.lama(v(7.02), True); t.linea([(0, v(8.52)), (1, v(8.52))], .012, .4); b = Tela(512, 96, 19); b.linea([(0, .5), (1, .5)], .10, .7, True)
    A, B = (0, .16, 1, 1), (0, 0, 1, .14); return insieme([(guscio_, A), (cresta, B)], foglio(512, [(t, A), (b, B)]))


def piastre_cosce():
    """cosciali e ginocchiere: la ginocchiera sta fra coscia e gamba, cosi' piegandosi non si stacca"""
    c = fascia('coscia', .34, .86, .26, None, -.25); c['pesi'] = None; pz, pesi = [], []
    for L, s in (('S', 1), ('D', -1)):
        k = J['gamba' + L]; f = PELLE[np.linalg.norm(PELLE - k, axis=1) < 1.2]; z0 = f[:, 2].max(); T = np.linspace(-1, 1, 9); G = np.zeros((7, 9, 3)); W = np.zeros((7, 9, 2))
        for i, h in enumerate(np.linspace(-1, 1, 7)):
            for j, a in enumerate(T): r = np.sqrt(max(0, 1 - .80 * h * h)); G[i, j] = [k[0] + s * .02 + a * (.98 * r + .10), k[1] + .10 - h * .86, z0 + .30 * r - .98 * a * a * (.9 + .2 * r) + .05]; W[i, j] = [(.5 if s < 0 else 0) + (a + 1) / 4 * .98 + .005, (1 - h) / 2]
        p, uv, F = griglia(G, W); pz.append((p, uv, F)); pesi.append(ossa(len(p), **{'coscia' + L: .5, 'gamba' + L: .5}))
    P, UV, F = unisci(pz); g = lega(P, UV, F, None, np.concatenate(pesi)); t = Tela(512, 300, 23); [t.lama(y, y > .8) for y in (.10, .50, .92)]; t.linea([(.5, .05), (.5, .95)], .02, .5); [t.borchia(x, y, .02, False) for x in np.linspace(.1, .9, 7) for y in (.20, .60)]
    b = Tela(512, 200, 29)
    for x in (.25, .75): b.linea([(x + .15 * np.cos(a), .5 + .30 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 30)], .035, .6, True); b.borchia(x, .5, .09)
    A, B = (0, .42, 1, 1), (0, 0, 1, .40); return insieme([(c, A), (g, B)], foglio(256, [(t, A), (b, B)]))


# ---------- cuoio borchiato ----------
def striscia(t, a, b, sp=.05, passo=.045):
    """una cinghia dipinta: bordo cucito e borchie"""
    a, b = np.array(a, float), np.array(b, float); t.linea([a, b], sp * 1.35, -.10, buio=.55); t.linea([a, b], sp, .34); n = max(2, int(np.hypot((b - a)[0] * t.w / t.h, (b - a)[1]) / passo)); [t.borchia(*(a + (b - a) * k), sp * .22) for k in np.linspace(.03, .97, n)]


def cuoio_busto():
    p = busto(J['busto'][1] - .45, .17, 12); f = gonna(J['busto'][1] + .05, J['cosciaS'][1] - 1.75, 36, 7, .16, .26, .20)
    t = Tela(1024, 640, 31, True)
    for i in range(-14, 16): x = i / 14; t.linea([(x, 0), (x + .5, 1)], .008, -.28, buio=.35); t.linea([(x + .5, 0), (x, 1)], .008, -.28, buio=.35)   # impuntura a rombi
    for r in range(8):
        for k in range(15): t.borchia((k + (r % 2) * .5) / 14, .0 + r * .1429, .021)
    t.linea([(0, .012), (1, .012)], .03, .5, buio=.2); t.linea([(.5, .0), (.5, 1)], .030, -.4, buio=.6)
    for y in np.linspace(.10, .90, 7): t.linea([(.468, y), (.532, y + .035)], .012, .5, buio=.1); t.linea([(.532, y), (.468, y + .035)], .012, .5, buio=.1)   # laccio davanti
    striscia(t, (.31, .0), (.66, 1.), .085, .07); striscia(t, (.93, .0), (.80, 1.), .085, .07)
    s = Tela(1024, 360, 37, True)
    for k in range(12): x = k / 12; s.linea([(x, .26), (x, 1)], .035, -.5, buio=1.1); s.linea([(x + .012, .26), (x + .012, .95), (x + .071, .95), (x + .071, .26)], .008, .35); [s.borchia(x + .0417, y, .026) for y in (.40, .62, .86)]
    striscia(s, (0, .12), (1, .12), .20, .16); s.linea([(.47, .03), (.53, .03), (.53, .21), (.47, .21), (.47, .03)], .03, .9, True); s.linea([(.50, .04), (.50, .20)], .022, .7, True)   # la cintura con la fibbia
    A, B = (0, .36, 1, 1), (0, 0, 1, .35); return insieme([(p, A), (f, B)], foglio(1024, [(t, A), (s, B)]))


def cuoio_spalle():
    """tre lembi di cuoio sulla destra, uno solo e corto sulla sinistra: il braccio che tira resta libero"""
    p, n = spalle({'D': [(-.85, .42, .74, 1.12, 1.18, .40), (.16, .86, 1.02, 1.10, 1.10, .68), (.62, 1.36, .94, 1.00, 1.04, .86)], 'S': [(-.72, .34, .72, .98, 1.10, .42), (.12, .72, .90, .94, 1.0, .72)]}, 13)
    t = Tela(512, 400, 41, True)
    for k in range(n):
        for x0 in (0, .5): t.lama((k + .90) / n); t.linea([(x0 + .01, (k + .80) / n), (x0 + .49, (k + .80) / n)], .006, -.3, buio=.4); [t.borchia(x0 + x, (k + .60) / n, .022) for x in np.linspace(.05, .45, 7)]; [t.borchia(x0 + x, (k + .28) / n, .015) for x in np.linspace(.08, .42, 6)]
    A = (0, 0, 1, 1); return insieme([(p, A)], foglio(512, [(t, A)]))


def cuoio_bracci():
    c = fascia('avamb', .16, .90, .20, None); t = Tela(256, 256, 43, True); [striscia(t, (0, y), (1, y), .085, .10) for y in (.14, .50, .86)]; t.linea([(.5, .02), (.5, .98)], .05, .5); [t.borchia(.5, y, .035) for y in (.32, .68)]
    c['quadro'] = t.fatta(); return c


def telo(fondo):
    """il mantello di chi ha la corazza sotto: lo stesso di nostri.py, piu' staccato dalla schiena. L'immagine e' quella del mantello comune"""
    z = mantello(fondo, ''); y = (PELLE[z['R']] * z['W'][:, :, None]).sum(1)[:, 1] + z['O'][:, 1]; z['O'][:, 2] -= .34; z['O'][:, 1] += .10 * (y > J['braccioS'][1]); return z


PEZZI = {'mantello_lungo_arm': (lambda: telo(J['piedeS'][1] + .75), 512), 'mantello_corto_arm': (lambda: telo(J['cosciaS'][1] - 1.2), 512), 'piastre_busto': (piastre_busto, 1024), 'piastre_spalle': (piastre_spalle, 512), 'piastre_elmo': (piastre_elmo, 512), 'piastre_cosce': (piastre_cosce, 256), 'cuoio_busto': (cuoio_busto, 1024), 'cuoio_spalle': (cuoio_spalle, 512), 'cuoio_bracci': (cuoio_bracci, 256)}
