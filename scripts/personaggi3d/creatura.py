"""Cassetta degli attrezzi per i mostri che non hanno niente di umano: tubi, piastre, spine, ossa con nomi scelti da noi. Li muove js/bestie3d.js.
   Misure in altezze del modello, terra a y = -0,5, davanti +z, la sua destra e' -x. L'immagine e' divisa in quattro riquadri (0 e 1 sopra, 2 e 3 sotto)."""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
import immagini as I, nostri as N, esporta as E
from immagini import rumore

G = 2 * np.pi
uno = lambda v: np.array(v, float) / (np.linalg.norm(v) + 1e-12)
linea = lambda k, v: Pc(np.array(k, float), np.array(v, float))


def riquadro(uv, q, dentro=(0, 0, 1, 1)):
    """uv 0..1 nel riquadro q; v = 1 in alto. dentro = la parte del riquadro da usare"""
    x0, y0, x1, y1 = dentro; u = x0 + (x1 - x0) * uv[..., 0]; v = y0 + (y1 - y0) * uv[..., 1]; m = .008
    return np.stack([(q % 2) * .5 + m + u * (.5 - 2 * m), (.5 if q < 2 else 0) + m + v * (.5 - 2 * m)], -1)


def tubo(punti, rx, ry=None, n=16, passi=None, q=0, dorso=(0, 1, 0), forma=None, dentro=(0, 0, 1, 1), squadro=2.):
    """carne attorno a una curva: rx largo, ry alto (numeri per ogni punto). forma(P, s, a) sposta i punti; a = 0 sul dorso. Torna (P, uv, F)"""
    punti = np.array(punti, float); t = np.linspace(0, 1, len(punti)); passi = passi or 4 * len(punti); s = np.linspace(0, 1, passi); C = Pc(t, punti)(s); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    X = Pc(t, np.broadcast_to(rx, len(punti)))(s); Y = Pc(t, np.broadcast_to(rx if ry is None else ry, len(punti)))(s); a = np.linspace(-np.pi, np.pi, n, endpoint=False); P = np.zeros((passi, n, 3)); d = np.array(dorso, float); su = np.array((0, 0, 1.) if abs(T[0][1]) > .7 else (0, 1., 0)); su = uno(su - T[0] * (su @ T[0]))
    for i in range(passi):
        u = d - T[i] * (d @ T[i])
        if np.linalg.norm(u) > .15: su = uno(u)
        else: su = uno(su - T[i] * (su @ T[i]))
        f = np.cross(su, T[i]); c, k = np.cos(a), np.sin(a); e = 2 / squadro; P[i] = C[i] + np.outer(np.sign(k) * np.abs(k) ** e * X[i], f) + np.outer(np.sign(c) * np.abs(c) ** e * Y[i], su)
        d = d if np.linalg.norm(u) > .15 else su
    if forma: S, A = np.meshgrid(s, a, indexing='ij'); P = forma(P, S, A, C[:, None])
    uv = np.stack(np.meshgrid(s, np.arange(n) / n, indexing='ij'), -1); p, w, F = N.griglia(P, uv, True); w[w[:, 1] >= 1, 1] = 1; return p, riquadro(w, q, dentro), F


def foglio(P, q=0, dentro=(0, 0, 1, 1), gira=False):
    """griglia aperta di punti"""
    n, m = P.shape[:2]; uv = np.stack(np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij'), -1).reshape(-1, 2); k = lambda i, j: i * m + j
    return P.reshape(-1, 3), riquadro(uv, q, dentro), [[(k(*c),) * 2 for c in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))][::-1 if gira else 1] for i in range(n - 1) for j in range(m - 1)]


def piastra(P, spesso, q=1, dentro=(0, 0, 1, 1)):
    """un foglio con lo spessore: faccia, rovescio e bordo. P dev'essere ordinato con la faccia in fuori (righe x colonne)"""
    u = np.gradient(P, axis=0); v = np.gradient(P, axis=1); n = np.cross(u, v); n /= np.linalg.norm(n, axis=2)[..., None] + 1e-12; B = P - n * spesso; o = [foglio(P, q, dentro), foglio(B, q, dentro, True)]
    for a, b, g in ((P[0], B[0], True), (P[-1], B[-1], False), (P[:, 0], B[:, 0], False), (P[:, -1], B[:, -1], True)): o.append(foglio(np.stack([a, b], 0), q, dentro, not g))
    return N.unisci(o)


def spina(punti, raggi, q=2, n=6, passi=6, dentro=(0, 0, 1, 1)): return tubo(punti, raggi, n=n, passi=passi, q=q, dentro=dentro)


def palla(c, r, q=0, n=12, dentro=(0, 0, 1, 1)):
    r = np.broadcast_to(r, 3); a = np.linspace(0, np.pi, n // 2 + 2); b = np.linspace(-np.pi, np.pi, n, endpoint=False); P = np.array([[[np.sin(x) * np.sin(y) * r[0], np.cos(x) * r[1], np.sin(x) * np.cos(y) * r[2]] for y in b] for x in a]) + np.array(c, float)
    p, w, F = N.griglia(P, np.stack(np.meshgrid(np.linspace(0, 1, len(a)), np.arange(n) / n, indexing='ij'), -1), True); return p, riquadro(w, q, dentro), F


class Creatura:
    """ossa = {nome: (padre, punto)}; metti(pezzo, ossa) lega ogni punto alle ossa date, sfumando con la distanza dal segmento osso-figlio"""
    def __init__(s, ossa, fine=None): s.ossa = {k: (p, np.array(v, float)) for k, (p, v) in ossa.items()}; s.nomi = list(ossa); s.fine = {k: np.array(v, float) for k, v in (fine or {}).items()}; s.pz, s.Q = [], []
    def tratto(s, n):
        a = s.ossa[n][1]
        if n in s.fine: return a, s.fine[n]
        f = [v for p, v in s.ossa.values() if p == n]; return a, (np.mean(f, 0) if f else a)
    def metti(s, p, ossa, netto=5.):
        P = p[0]; Q = np.zeros((len(P), len(s.nomi)))
        if isinstance(ossa, str): Q[:, s.nomi.index(ossa)] = 1
        elif isinstance(ossa, dict):
            for k, w in ossa.items(): Q[:, s.nomi.index(k)] = w
        else:
            for k in ossa: a, b = s.tratto(k); d = b - a; t = np.clip(((P - a) @ d) / (d @ d + 1e-9), 0, 1); Q[:, s.nomi.index(k)] = 1 / (np.linalg.norm(P - a - t[:, None] * d, axis=1) + .012) ** netto
        s.pz.append(p); s.Q.append(Q / Q.sum(1, keepdims=True))
    def due(s, fa, ossa, netto=5.):
        """lo stesso pezzo a destra e a sinistra: fa(s) con s = -1 (destra) o 1; i nomi in ossa prendono D o S"""
        for k, l in ((-1, 'D'), (1, 'S')): s.metti(fa(k), [o.replace('*', l) for o in ossa] if not isinstance(ossa, str) else ossa.replace('*', l), netto)
    def scrivi(s, nome, quadri, metri):
        P, UV, F = N.unisci(s.pz); M = np.concatenate(s.Q); _, primo, capo = np.unique(np.round(np.c_[P * 20000, M * 200]), axis=0, return_index=True, return_inverse=True); capo = capo.ravel(); P, M = P[primo], M[primo]; F = [[(int(capo[i]), j) for i, j in q] for q in F]
        a, uv, T = E.Z.triangoli(dict(UV=UV, F=F, R=np.zeros((len(P), 3), int), W=np.zeros((len(P), 3)), O=P, S={})); X = P[a]; T = T[np.linalg.norm(np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]), axis=1) > 1e-9]; q, w = E.quattro(M + 1e-9); k = np.round(np.c_[np.zeros((len(P), 3)), P] * 4000)
        E.scrivi(f'pezzi/{nome}.bin', dict(n=len(a), p=len(P), t=len(T), s=0, scala=[None] * 3, lato=1024), [np.zeros((len(P), 3), '<u2'), k.astype('<i2'), a.astype('<u2'), np.round(np.c_[uv[:, 0], 1 - uv[:, 1]].clip(0, 1) * 65535).astype('<u2'), T.astype('<u2'), np.zeros(0, '<u2'), q, w])
        E.scrivi(f'corpi/{nome}.bin', dict(v=1, nomi=s.nomi, ossa={n: [p, [round(float(x), 5) for x in v]] for n, (p, v) in s.ossa.items()}, gambe=1, metri=metri), [np.zeros(3, '<i2')])
        im = np.zeros((1024, 1024, 3), 'f4')
        for i, z in enumerate(quadri): im[(i // 2) * 512:(i // 2 + 1) * 512, (i % 2) * 512:(i % 2 + 1) * 512] = z
        I.salva(np.uint8(np.clip(im, 0, 255)), f'{E.FUORI}pelle/{nome}.webp', 87); print(nome, 'triangoli', len(T), 'punti', len(a), 'alto', P[:, 1].min().round(3), P[:, 1].max().round(3))


def macchie(base, seme, forte=.16, fine=.09, L=512): n = [rumore(L, c, seme + i, 4) for i, c in enumerate((6, 24, 90))]; return np.array(base, 'f4') * (1 + forte * n[0] + forte * .8 * n[1] + fine * n[2])[..., None], n
def osso(seme=5, base=(150, 134, 104)):
    c, n = macchie(base, seme); y = np.linspace(0, 1, 512)[None, :, None]; return c * (.55 + .55 * y)
def mescola(a, b, k): k = np.clip(k, 0, 1)[..., None]; return a * (1 - k) + np.array(b, 'f4') * k


def guscio(punti, rx, ry, a0, a1, q=1, n=11, passi=30, dorso=(0, 1, 0), alza=.012, spesso=.010, strappo=.12, seme=1, dentro=(0, 0, 1, 1)):
    """una crosta su una parte di un tubo: da a0 a a1 (0 = dorso, + = verso la sua sinistra), con gli orli strappati"""
    g = np.random.default_rng(seme); t = np.linspace(0, 1, len(punti)); s = np.linspace(0, 1, passi); C = Pc(t, np.array(punti, float))(s); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; X = Pc(t, np.broadcast_to(rx, len(punti)))(s); Y = Pc(t, np.broadcast_to(ry, len(punti)))(s); P = np.zeros((passi, n, 3)); e0, e1 = g.normal(size=passi) * strappo, g.normal(size=passi) * strappo
    for i in range(passi): d = np.array(dorso, float); su = uno(d - T[i] * (d @ T[i])); f = np.cross(su, T[i]); a = np.linspace(a0 + e0[i], a1 + e1[i], n); k = alza * (1 + .5 * np.sin(5 * a + 17 * s[i])) + .006 * g.normal(size=n); P[i] = C[i] + np.outer(np.sin(a) * (X[i] + k), f) + np.outer(np.cos(a) * (Y[i] + k), su)
    return piastra(P[::-1], spesso, q, dentro)


def corteccia(base, seme, L=512):
    """legno vecchio: solchi lunghi nel verso del ramo (x), larghi e pochi"""
    c, n = macchie(base, seme, .16, .06); y, x = np.mgrid[0:L, 0:L].astype('f4') / L; k = np.abs(np.sin((y * 9 + .35 * n[0] + .10 * n[1]) * np.pi)) ** .6; c = N.rilievo(cv2.GaussianBlur((.55 * k + .05 * n[2]).astype('f4'), (0, 0), 1.4), c * (.45 + .6 * k)[..., None], 1.1); return c, n


def corda(punti, r, q=1, passi=None, lati=7, giri=26, dentro=(0, 0, 1, 1), chiusa=False):
    """fune a tre trefoli: il giro si vede nella forma, non solo nel disegno"""
    p = np.array(punti, float); return tubo(p, r, n=lati, passi=passi or 6 * len(p), q=q, dorso=(.1, .2, 1), dentro=dentro, forma=lambda P, S, A, C: C + (P - C) * (1 + .20 * np.cos(3 * A + giri * S * 3))[..., None])


def ciuffi(c, punti, versi, lungo, largo, ossa, g, q=0, dentro=(0, 0, 1, 1), piega=.35, netto=6.):
    """pelo bagnato: lamelle a punta, a due facce. punti = attacchi, versi = dove cadono"""
    for p, v in zip(punti, versi):
        v = uno(v + g.normal(size=3) * .18); l = lungo * (.6 + .8 * g.random()); f = uno(np.cross(v, g.normal(size=3))) * largo * (.7 + .6 * g.random()); n = np.cross(v, uno(f)); P = np.array([[p + v * l * t + n * piega * l * t * t + f * (1 - t) ** .7 * e for e in (-1, 1)] for t in (0, .55, 1.)]); c.metti(foglio(P, q, dentro), ossa, netto); c.metti(foglio(P - n * .0015, q, dentro, True), ossa, netto)


def cristallo(base, verso, lungo, r, q=3, dentro=(0, 0, 1, 1), lati=6, storto=0.):
    """prisma a sei facce con la punta a scalpello; ogni faccia ha i suoi punti, cosi' gli spigoli restano vivi. nell'immagine x va dalla base alla punta e ogni faccia usa la sua fascia (vedi facce)"""
    x0, y0, x1, y1 = dentro; v = uno(verso); a = uno(np.cross(v, [.31, .2, 1.] if abs(v[2]) < .9 else [1, .1, 0])); b = np.cross(v, a); o = np.array(base, float); an = lambda i: G * i / lati + storto; e = lambda i: a * np.cos(an(i)) + b * np.sin(an(i)); cima = o + v * lungo + a * r * .25; pz = []
    for i in range(lati):
        h = lungo * (.68 + .10 * np.cos(an(i) * 2 + storto * 5)); k = lungo * (.68 + .10 * np.cos(an(i + 1) * 2 + storto * 5)); P = np.array([[o + e(i) * r * .86, o + e(i + 1) * r * .86], [o + e(i) * r + v * h, o + e(i + 1) * r + v * k], [cima, cima + b * 1e-4]]); n = np.cross(P[1, 0] - P[0, 0], P[0, 1] - P[0, 0]); pz.append(foglio(P, q, (x0, y0 + (y1 - y0) * i / lati, x1, y0 + (y1 - y0) * (i + 1) / lati), bool(n @ (e(i) + e(i + 1)) < 0)))
    return N.unisci(pz)


def facce(u, v, base, punta, vena, n, lati=6):
    """la pelle di un cristallo: ogni faccia un tono suo, spigoli chiari, luce che cresce verso la punta. u = 0 base, 1 punta; v = 0..1 sulle facce"""
    k = np.clip((v * lati).astype(int), 0, lati - 1); w = v * lati - k; t = np.array([1.12, .66, .92, .50, .80, .60])[k % 6]; c = np.array(base, 'f4') * (1 - u ** 1.3)[..., None] + np.array(punta, 'f4') * (u ** 1.3)[..., None]
    s = np.exp(-(np.minimum(w, 1 - w) / .07) ** 2); r = np.exp(-((u - .35 - .45 * w - .12 * n) / .035) ** 2); return c * (t * (1 + .05 * n))[..., None] + np.array(vena, 'f4') * (s * .40 + r * .45)[..., None]


def faccia(P, q, fuori, dentro=(0, 0, 1, 1)):
    """foglio girato da solo verso fuori (un verso, o un punto per ogni casella)"""
    n = np.cross(P[1:, :-1] - P[:-1, :-1], P[:-1, 1:] - P[:-1, :-1]); return foglio(P, q, dentro, bool((n * fuori).sum() < 0))


def tornio(profilo, q=0, lati=32, dentro=(0, 0, 1, 1), centro=(0, 0, 0)):
    """giro attorno a z: profilo = (raggio, z) percorso con il pieno a sinistra (da dietro in avanti per l'esterno)"""
    a = np.linspace(0, G, lati + 1); P = np.array([[(np.sin(t) * r, np.cos(t) * r, z) for t in a] for r, z in profilo]) + np.array(centro, float); return foglio(P, q, dentro)


def maglia(C, d, n, lungo, largo, r, q=1, passi=13, lati=5, dentro=(0, 0, 1, 1)):
    """un anello di catena: lungo d, largo n. Con lungo = largo e' un cerchio di ferro"""
    d = uno(d); n = np.array(n, float); n = uno(n - d * (n @ d)); a = np.linspace(0, G, 13); k = .78; f = lambda v: np.sign(v) * np.abs(v) ** (1 if lungo == largo else k)
    return tubo([np.array(C, float) + d * f(np.cos(x)) * (lungo / 2 - r) + n * f(np.sin(x)) * (largo / 2 - r) for x in a], r, n=lati, passi=passi, q=q, dorso=np.cross(d, n), dentro=dentro)


def catena(punti, lungo, largo, r, q=1, lato=(1, 0, 0), dentro=(0, 0, 1, 1), passi=13, lati=5):
    """anelli alternati lungo una curva: [(pezzo, quanto e' lontano dall'inizio 0..1)]"""
    punti = np.array(punti, float); C = Pc(np.linspace(0, 1, len(punti)), punti); s = np.linspace(0, 1, 300); L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C(s), axis=0), axis=1))]; m = max(1, round((L_[-1] - 2 * r) / (lungo - 2.3 * r))); out = []; n = np.array(lato, float)
    for i in range(m):
        t = float(np.interp((i + .5) / m * L_[-1], L_, s)); d = uno(C(min(1, t + .01)) - C(max(0, t - .01))); n = uno(n - d * (n @ d)); out.append((maglia(C(t), d, n if i % 2 else np.cross(d, n), lungo, largo, r, q, passi, lati, dentro), t))
    return out


def ferro(seme, base=(74, 62, 54), ruggine=(92, 54, 34), chiaro=(112, 106, 98)):
    """ferro vecchio: bruno, con la ruggine a chiazze larghe e pochi graffi chiari"""
    c, n = macchie(base, seme, .11, .05); c = mescola(c, ruggine, np.clip(n[0] * .9 + n[1] * .5 - .1, 0, 1) * .7); c = mescola(c, (40, 35, 33), np.clip(-n[0] * .8, 0, 1) * .5); return mescola(c, chiaro, np.clip(n[1] * .8 - .62, 0, 1) * .6)


def scritte(c, seme, righe=9, inchiostro=(26, 24, 30), forza=.85, tratto=(3, 6)):
    """righe di segni inventati: sembrano numeri, non se ne legge nessuno"""
    L = c.shape[0]; g = np.random.default_rng(seme); m = np.zeros((L, L), np.uint8); h = L / righe
    for r in range(righe):
        x = g.uniform(0, h); y = (r + .5) * h
        while x < L - h * .5:
            w = h * g.uniform(.25, .55); k = g.integers(3, 6); p = np.stack([x + w * g.uniform(0, 1, k), y + h * g.uniform(-.33, .33, k)], 1); t = np.linspace(0, 1, k); q = Pc(t, p)(np.linspace(0, 1, 14)) if g.random() < .6 else p
            cv2.polylines(m, [np.int32(q)], False, 255, int(g.integers(*tratto)), cv2.LINE_AA)
            if g.random() < .3: cv2.circle(m, (int(x + w / 2), int(y + h * .36)), 3, 255, -1, cv2.LINE_AA)
            x += w + h * (.12 if g.random() < .8 else .7)
    return mescola(c, inchiostro, m.astype('f4') / 255 * forza)


def teschio(C, r, avanti=(0, 0, 1), q=2, buio=(3, (0, 0, .4, .4))):
    """teschio piccolo, da pallina: [pezzi]. avanti = dove guarda"""
    f = uno(avanti); s = uno(np.cross([0, 1., 0], f)); u = np.cross(f, s); C = np.array(C, float); mm = lambda p, c, k: ((p[0] - c) @ np.array([s, u, f]) * 1 + c, *p[1:]) if k else p
    P = [mm(palla(C, (r * .92, r, r * 1.08), q, 9), C, 1), tubo([C + f * r * .55 - u * r * .35, C + f * r * .72 - u * r * .85, C + f * r * .62 - u * r * 1.25], [r * .55, r * .46, r * .30], n=6, passi=5, q=q, dorso=f, squadro=3)]
    for e in (-1, 1): c = C + f * r * .86 + s * e * r * .38 - u * r * .05; P.append(mm(palla(c, (r * .27, r * .30, r * .20), buio[0], 6, buio[1]), c, 1))
    return P


def penna(b, v, n, L_, W, q, dentro, curva=.12, colonne=3):
    """una penna: foglio a punta, due facce. b = attacco, v = verso, n = lato di fuori"""
    v = uno(v); n = np.array(n, float); n = uno(n - v * (n @ v)); t = np.cross(v, n); b = np.array(b, float)
    P = np.array([[b + v * L_ * u - n * curva * L_ * u * u + t * W * e * (.55 + 1.3 * u - 1.75 * u ** 3) + n * W * .25 * (1 - abs(e)) for e in np.linspace(-1, 1, colonne)] for u in (0, .35, .72, 1.)]); return [faccia(P, q, n, dentro), faccia(P - n * .0025, q, -n, dentro)]


def testa_morta(c, C_, k, testa='testa', mandibola='mandibola', q=2, osso=1, nero=(3, (0, 0, .4, .4)), brace=(3, (.6, .05, .95, .4)), fame=1., su_=(0, 1, 0), denti=9):
    """testa di cadavere che guarda +z: cranio, orbite fonde, naso caduto, guance vuote, bocca stretta e aperta. C_ = in mezzo agli occhi, k = scala (1 = alta .19)"""
    C_ = np.array(C_, float); X = lambda P: [C_ + np.array(p, float) * k for p in P]; r = lambda *v: [a * k for a in v]
    c.metti(palla(X([(0, .018, -.040)])[0], r(.060, .066, .074), q, 16), testa)
    c.metti(tubo(X([(0, .048, -.004), (0, .028, .001), (0, -.002, .004), (0, -.028, .007), (0, -.054, .010), (0, -.072, .010), (0, -.080, .008)]), r(.02, .048, .051, .050, .037, .029, .01), r(.012, .031, .032, .036, .034, .030, .01), n=24, passi=30, q=q, dorso=(0, 0, 1), forma=lambda P, S, A, D: D + (P - D) * (1 + .16 * np.exp(-((S - .25) / .06) ** 2) * np.exp(-(A / .9) ** 2) - .34 * fame * np.exp(-((np.abs(A) - .60) / .32) ** 2) * np.exp(-((S - .43) / .09) ** 2) + .14 * np.exp(-((np.abs(A) - .95) / .25) ** 2) * np.exp(-((S - .60) / .06) ** 2) - .30 * fame * np.exp(-((np.abs(A) - 1.2) / .40) ** 2) * np.exp(-((S - .82) / .10) ** 2))[..., None]), testa)
    for s in (-1, 1):
        c.metti(palla(X([(s * .0235, .000, .0185)])[0], r(.0195, .0185, .0105), nero[0], 10, nero[1]), testa); c.metti(palla(X([(s * .0225, -.002, .0275)])[0], r(.0030, .0030, .0030), brace[0], 6, brace[1]), testa); c.metti(palla(X([(s * .0058, -.034, .0400)])[0], r(.0058, .0125, .0060), nero[0], 7, nero[1]), testa)
        c.metti(tubo(X([(s * .048, -.022, -.030), (s * .047, -.072, -.020), (s * .037, -.118, .006), (s * .020, -.132, .032), (0, -.134, .039)]), r(.012, .015, .016, .016, .016), n=8, passi=14, q=q), mandibola)
        c.metti(tubo(X([(s * .042, -.030, .012), (s * .036, -.062, .016), (s * .034, -.095, .012), (s * .032, -.122, .012)]), r(.010, .0075, .0075, .010), n=6, passi=9, q=q), [testa, mandibola], 6) # le guance tirate chiudono la bocca ai lati
    c.metti(palla(X([(0, -.092, .006)])[0], r(.031, .034, .024), nero[0], 9, nero[1]), testa); c.metti(palla(X([(0, -.140, .030)])[0], r(.022, .016, .018), q, 9), mandibola)
    for i in range(denti):
        x = (i / (denti - 1) - .5) * .050; z = .042 - 16 * x * x
        c.metti(spina(X([(x, -.066, z - .004), (x, -.092 - .004 * (i % 3 == 1), z)]), r(.0044, .0026), q=osso, n=5, passi=3), testa); c.metti(spina(X([(x * .9, -.124, z - .008), (x * .9, -.104 + .003 * (i % 2), z - .004)]), r(.0040, .0024), q=osso, n=5, passi=3), mandibola)
