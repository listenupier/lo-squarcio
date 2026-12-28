"""Veyrn, «Stretta di fune»: serpente di muscoli scoperti ritto come un cobra. Non ha niente di umano, quindi non usa il corpo di MakeHuman:
   forma, pelle e scheletro (una catena di ossa dalla coda alla testa, piu' quattro per i lembi della bocca) nascono qui. Lo muove js/serpe3d.js.
   A riposo e' dritto lungo +z, dorso verso +y; misure in altezze del modello. Uso: python3 veyrn.py -> art/persona3d/{corpi/veyrn.bin, pezzi/veyrn.bin, pelle/veyrn.webp}"""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from scipy.spatial import cKDTree
import immagini as I, nostri as N, drago as D, esporta as E
from immagini import rumore

LUNGO, CATENA, LEMBI = 3.7, 28, 4            # le stesse di js/serpe3d.js
PASSO, G = LUNGO / (CATENA - 1), 2 * np.pi
FUNI, GIRO = 5, 1.05                          # quanti fasci, e quanti giri fanno per unita' di lunghezza
CARRUCOLA = (2.33, -1.25)                     # dove sta incarnita: lunghezza e angolo
L, ALTO = 1024, 232                           # immagine; ogni fila del corpo e' alta 232
raggio = Pc([0, .10, .5, 1.1, 1.9, 2.6, 3.0, 3.25, 3.5, 3.7], [.012, .024, .062, .092, .104, .094, .080, .080, .076, .082])
cresta = Pc([0, 2.85, 3.05, 3.27, 3.5, 3.7], [1, 1, 1.45, 1.75, 1.22, 1.0])   # il collo si allarga come quello di un cobra
uno = lambda v: np.array(v, float) / np.linalg.norm(v)
rng = np.random.default_rng(12); FASE, GROSSO = rng.uniform(0, G, FUNI), rng.uniform(.82, 1.18, FUNI)


def fasci(s, th):
    """per ogni punto: quale fascio, dove nel fascio (0..1), quanto sporge (0..1) e quanto il fascio e' gonfio in quel tratto"""
    c = (FUNI * th / G + FUNI * GIRO * s * .72 + .20 * np.sin(s * 5.1) + .16 * np.sin(2 * th + s * 3.3)) % FUNI; k = np.floor(c).astype(int) % FUNI; f = c - np.floor(c)
    pancia = .5 + .5 * np.sin(s * (6.2 + .5 * k) + FASE[k]); return k, f, np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1)), pancia


def pelle_corpo(s, th):
    """la superficie: fasci che si gonfiano e si assottigliano, il labbro di carne attorno alla carrucola"""
    k, f, h, p = fasci(s, th); r = raggio(s); a = r * (.70 + (.22 + .22 * p) * h * GROSSO[k]); d = np.hypot(s - CARRUCOLA[0], (((th - CARRUCOLA[1] + np.pi) % G) - np.pi) * r)
    a = a + .034 * np.exp(-((d - .085) / .028) ** 2) - .030 * np.exp(-(d / .06) ** 4); w = cresta(s); piatto = 1 - (w - 1) * .42
    return np.stack([np.sin(th) * a * w, np.cos(th) * a * piatto, s], -1)


def pesi(s):
    """quattro ossa per punto, sfumate come una curva morbida"""
    x = np.clip(np.atleast_1d(s) / PASSO, 0, CATENA - 1); i = np.floor(x).astype(int); u = x - i; w = np.stack([(1 - u) ** 3, 3 * u ** 3 - 6 * u ** 2 + 4, -3 * u ** 3 + 3 * u ** 2 + 3 * u + 1, u ** 3], 1) / 6
    M = np.zeros((len(x), CATENA + LEMBI))
    for k in range(4): np.add.at(M, (np.arange(len(x)), np.clip(i + k - 1, 0, CATENA - 1)), w[:, k])
    return M


class Mucchio:
    def __init__(s): s.pz, s.Q = [], []
    def metti(s, p, q): s.pz.append(p); s.Q.append(np.tile(q, (len(p[0]), 1)) if np.ndim(q) == 1 else q)


def lamina(P, uv0, uv1, gira=False):
    """griglia di punti (righe, colonne) con la sua zona dell'immagine"""
    n, m = P.shape[:2]; a, b = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij'); uv = np.stack([uv0[0] + (uv1[0] - uv0[0]) * a, uv0[1] + (uv1[1] - uv0[1]) * b], -1); q = lambda i, j: i * m + j
    F = [[(q(*c),) * 2 for c in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))][::-1 if gira else 1] for i in range(n - 1) for j in range(m - 1)]; return P.reshape(-1, 3), uv.reshape(-1, 2), F


ZONA = dict(fuori=(.01, .51, .49, .24), dentro=(.51, .51, .99, .24), osso=(.01, .22, .49, .02), ferro=(.51, .22, .99, .02))   # x0, v alto, x1, v basso
def zona(p, n): P, uv, F = p; uv = np.array(uv, float); a, b = uv.min(0), uv.max(0); uv = (uv - a) / np.maximum(b - a, 1e-6); x0, y1, x1, y0 = ZONA[n]; return P, np.c_[x0 + (x1 - x0) * uv[:, 0], y0 + (y1 - y0) * uv[:, 1]], F


def forma():
    C = Mucchio(); th = np.linspace(-np.pi, np.pi, 27)
    for r, (a, b, n) in enumerate(((0, LUNGO / 2, 62), (LUNGO / 2, LUNGO, 74))): # due file: la coda, poi il collo
        s = np.linspace(a, b, n); S_, T_ = np.meshgrid(s, th, indexing='ij'); y0 = 1 - (r * ALTO + 3) / L; y1 = 1 - ((r + 1) * ALTO - 3) / L; C.metti(lamina(pelle_corpo(S_, T_), (.004, y0), (.996, y1)), np.repeat(pesi(s), 27, 0))
    # coste che spingono la carne del collo, da tutti e due i lati, e qualche spina sul dorso
    for lato in (-1, 1):
        for k, s in enumerate(np.linspace(2.98, 3.52, 6)):
            t = lato * (np.pi / 2 - .12); b = pelle_corpo(np.array(s), np.array(t)); lu = .075 + .05 * np.sin(k / 5 * np.pi); C.metti(zona(D.corno([b - [lato * .03, 0, 0], b + [lato * .012, 0, -.004], b + [lato * lu * .7, -.02, -.035], b + [lato * lu, -.045, -.085]], [.015, .017, .010, .001], 6, 6), 'osso'), pesi(s)[0])
    for k, s in enumerate(np.linspace(1.75, 3.55, 13)): b = pelle_corpo(np.array(s), np.array(.12 * (-1) ** k)); C.metti(zona(D.corno([b - [0, .02, 0], b + [0, .015, -.004], b + [0, .050, -.035]], [.013, .012, .001], 5, 4), 'osso'), pesi(s)[0])
    # la carrucola: ruota con la gola, mozzo e perno, inclinata dentro la carne
    s, t = CARRUCOLA; r = float(raggio(s)); u = np.array([np.sin(t), np.cos(t), 0]); v = np.array([0, 0, 1.]); u = uno(u + .28 * v); v = uno(v - u * (v @ u)); w = np.cross(u, v); c = u * (r + .004) + [0, 0, s]; q = pesi(s)[0]; T = np.linspace(0, G, 19)
    prof = np.array([[-.030, .012], [-.030, .024], [-.018, .026], [-.018, .062], [-.022, .080], [-.012, .083], [0, .064], [.012, .083], [.022, .080], [.018, .062], [.018, .026], [.034, .024], [.034, .001]]); P = np.array([[c + u * h + (v * np.cos(x) + w * np.sin(x)) * g for x in T] for h, g in prof]); C.metti(zona(lamina(P, (0, 0), (1, 1)), 'ferro'), q)
    # gola: imbuto buio chiuso in fondo
    z = np.array([.012, -.03, -.10, -.16]); R = np.array([.074, .060, .036, .002]); T = np.linspace(0, G, 21); P = np.array([[[np.sin(x) * a, np.cos(x) * a, LUNGO + h] for x in T] for h, a in zip(z, R)]); p = zona(lamina(P, (0, 0), (1, 1), True), 'dentro'); p[1][:, 0] = .515 + (.99 - p[1][:, 0]) * .18; C.metti(p, pesi(LUNGO)[0])
    # quattro lembi: chiusi fanno un bocciolo; ognuno ha il suo osso, e uncini lungo l'orlo che guardano dentro
    pr = Pc([0, .25, .55, .8, 1], [.083, .112, .092, .050, .012]); la = Pc([0, .15, .5, .8, 1], [.80, .80, .78, .62, .15]); H = .30
    for k in range(4):
        a0 = np.pi / 4 + k * np.pi / 2; q = np.zeros(CATENA + LEMBI); q[CATENA + k] = 1; t = np.linspace(0, 1, 13); x = np.linspace(-1, 1, 11)
        def punto(t, x, d=0.): a = a0 + x * la(t); g = pr(t) * (1 + .06 * np.cos(x * 7) * (1 - t)) - d * (1 - .5 * t) * (1 - .55 * x * x); return np.stack([np.sin(a) * g, np.cos(a) * g, LUNGO - .008 + H * t], -1)
        TT, XX = np.meshgrid(t, x, indexing='ij'); molle = np.clip(TT.ravel() / .16, 0, 1)[:, None]; Q = q * molle + pesi(LUNGO)[0] * (1 - molle)
        C.metti(zona(lamina(punto(TT, XX), (0, 0), (1, 1)), 'fuori'), Q); C.metti(zona(lamina(punto(TT, XX, .024), (0, 0), (1, 1), True), 'dentro'), Q)
        for x in (-1, 1): e = np.stack([punto(t, np.full_like(t, x)), punto(t, np.full_like(t, x), .024)], 1); C.metti(zona(lamina(e, (.0, .0), (1, .1), x > 0), 'dentro'), q * np.repeat(np.clip(t / .16, 0, 1), 2)[:, None] + pesi(LUNGO)[0] * (1 - np.repeat(np.clip(t / .16, 0, 1), 2))[:, None])
        asse = lambda p: uno(np.array([p[0], p[1], 0]))
        for x, ts, g in ((-1, (.34, .52, .70, .86), 1), (1, (.30, .47, .65, .82), 1), (0, (1.,), 1.9), (-.35, (.45, .72), .7), (.35, (.58,), .7)):
            for tt in ts:
                b = punto(np.array(tt), np.array(float(x)), .012); i = -asse(b); f = np.array([0, 0, 1.]); h = .050 * g * (1.15 - .3 * tt)
                pt = [b - f * .012 * g, b + f * .3 * h, b + f * .75 * h + i * .30 * h, b + f * .80 * h + i * .95 * h] if x == 0 else [b - i * .012, b + i * .30 * h + f * .16 * h, b + i * .75 * h + f * .05 * h, b + i * 1.05 * h - f * .32 * h]
                C.metti(zona(D.corno(pt, [.011 * g, .012 * g, .008 * g, .001], 6, 6), 'osso'), q)
    P, UV, F = N.unisci(C.pz); return P, UV, F, np.concatenate(C.Q)


def quadro():
    """in alto due file di muscolo (coda, collo); sotto, lembi fuori e dentro; in fondo osso e ferro"""
    im = np.zeros((L, L, 3), 'f4'); avorio, rosa, rosso, ruggine, buio = (np.array(c, 'f4') for c in ((166, 154, 136), (122, 74, 64), (80, 32, 30), (72, 48, 40), (12, 5, 8)))
    n1, n2 = rumore(L, 7, 301), rumore(L, 26, 302)
    for r in range(2):
        y, x = np.mgrid[0:ALTO, 0:L].astype('f4'); s = (r + (x / L - .004) / .992) * LUNGO / 2; th = -np.pi + ((y - 3) / (ALTO - 6)) * G; k, f, h, p = fasci(s, th); a, b = n1[r * ALTO:(r + 1) * ALTO], n2[r * ALTO:(r + 1) * ALTO]
        fibra = sum(w * cv2.remap(rumore(512, 40, 310 + i, 3), ((s * 60 * z) % 511).astype('f4'), (((k * 1.7 + f * q) * 97) % 511).astype('f4'), cv2.INTER_LINEAR) for i, (w, z, q) in enumerate(((.6, 1., 1.), (.4, 1.9, 2.3)))) # sottili, lungo il fascio
        tono = np.array([.55, .15, .85, .35, .05])[k]; te = np.clip((.34 - p) * 2.6 + .7 * b + .3 * a, 0, 1) * np.clip(h * 1.5 - .2, 0, 1); c = rosso + (rosa - rosso) * np.clip(tono + .30 * a + .25 * p, 0, 1)[..., None]; c = c + (avorio - c) * (te * .72)[..., None]
        fa = np.exp(-(rumore(L, 20, 303 + r, 3)[:ALTO] / .07) ** 2) * .55 * h; c = c + (avorio - c) * fa[..., None]; c *= (1 + .20 * fibra + .08 * b)[..., None]
        ru = np.clip(a * .7 + b * .5 - .55, 0, 1) * .6; d = np.hypot(s - CARRUCOLA[0], (((th - CARRUCOLA[1] + np.pi) % G) - np.pi) * raggio(s)); ru = np.maximum(ru, np.exp(-(d / .15) ** 2) * .85); c = c + (ruggine * (1 + .2 * b)[..., None] - c) * ru[..., None]
        so = np.clip(1 - h * 1.25, 0, 1)[..., None] ** 1.3; c = c * (1 - so) + buio * so; lu = np.clip(fibra * .5 + h - .9, 0, 1) * h; spo = np.clip(-a * .8 + b * .5 - .5, 0, 1)[..., None] * .55; c = c * (1 - spo) + spo * np.array([38, 24, 24]); c = c + lu[..., None] * np.array([64, 52, 46]); im[r * ALTO:(r + 1) * ALTO] = c
    H0 = int((1 - .515) * L); H1 = int((1 - .235) * L); y, x = np.mgrid[0:H1 - H0, 0:512].astype('f4'); t = x / 512; v = y / (H1 - H0); a, b = n1[H0:H1, :512], n2[H0:H1, :512]; st = cv2.GaussianBlur(cv2.resize(np.random.default_rng(5).normal(size=(90, 14)).astype('f4'), (512, H1 - H0), interpolation=cv2.INTER_CUBIC), (0, 0), 1)
    c = (rosso + (rosa - rosso) * np.clip(.35 + .3 * a, 0, 1)[..., None]); av = np.clip(t * 1.5 - .75 + .3 * a, 0, 1)[..., None]; c = c + (avorio * .8 - c) * av; c *= (1 + .20 * st + .08 * b)[..., None]; bo = np.clip((np.abs(v - .5) * 2 - .80) * 5, 0, 1)[..., None]; im[H0:H1, :512] = c * (1 - bo * .55) # fuori: dal rosso alla cartilagine in punta
    c = np.array([96, 22, 28], 'f4') * (1 + .16 * a + .12 * b)[..., None]; pl = np.abs(np.sin(t * 30 + a * .8 + 3 * (v - .5) ** 2 * 6)) ** 3; c *= (.62 + .50 * pl)[..., None]; c = c + (np.array([186, 104, 96]) - c) * (np.clip(t - .45, 0, 1) * .8)[..., None]; c = c * np.clip(.12 + t * 2.4, 0, 1)[..., None]; lu = np.clip(b * .6 + pl - 1.1, 0, 1); im[H0:H1, 512:] = c + lu[..., None] * 90 # dentro: bagnato, buio verso la gola
    q = L - H1; os = np.array([158, 140, 106], 'f4') * (1 + .10 * n1[H1:, :512] + .10 * n2[H1:, :512])[..., None]; y = np.mgrid[0:q, 0:512][0] / q; ra = np.clip(np.abs(y - .08) * 1.6, 0, 1)[..., None]; im[H1:, :512] = os * (.45 + .55 * np.clip(ra * 1.6, 0, 1))
    fe = I.ferro_nudo(512).astype('f4')[:q]; ru = np.clip(n1[H1:, 512:] * .5 + n2[H1:, 512:] * .4 + .35, 0, 1)[..., None]; im[H1:, 512:] = fe * .55 * (1 - ru) + ru * np.array([84, 48, 32]) * (1 + .2 * n2[H1:, 512:, None])
    Y, X = np.mgrid[H1:L, 512:L].astype('f4') / L; pr = (X - .51) / .48 * 12; gi = (1 - Y - .02) / .20; raz = np.abs((gi * 5) % 1 - .5) < .33; im[H1:, 512:][(pr > 9.12) & (pr < 9.86) & raz] = [12, 8, 8]; im[H1:, 512:][(np.abs(pr - 9) < .10) | (np.abs(pr - 10) < .08) | (np.abs(pr - 6) < .7)] *= .45 # razze della ruota, gola in ombra
    return np.uint8(np.clip(im, 0, 255))


if __name__ == '__main__':
    P, UV, F, M = forma(); _, primo, capo = np.unique(np.round(np.c_[P * 20000, M * 200]), axis=0, return_index=True, return_inverse=True); capo = capo.ravel(); P, M = P[primo], M[primo]; F = [[(int(capo[i]), j) for i, j in q] for q in F] # un punto solo dove i bordi si toccano: la luce non mostra cuciture
    p = dict(UV=UV, F=F, R=np.zeros((len(P), 3), int), W=np.zeros((len(P), 3)), O=P, S={}); a, uv, T = E.Z.triangoli(p); q, w = E.quattro(M + 1e-9)
    k = np.round(np.c_[p['W'], P] * 4000); assert np.abs(k).max() < 32767; E.scrivi('pezzi/veyrn.bin', dict(n=len(a), p=len(P), t=len(T), s=0, scala=[None] * 3, lato=L), [np.zeros((len(P), 3), '<u2'), k.astype('<i2'), a.astype('<u2'), np.round(np.c_[uv[:, 0], 1 - uv[:, 1]].clip(0, 1) * 65535).astype('<u2'), T.astype('<u2'), np.zeros(0, '<u2'), q, w])
    nomi = [f'v{i}' for i in range(CATENA)] + [f'lembo{i}' for i in range(LEMBI)]; r = float(raggio(LUNGO)) * .95; t = lambda v: [round(float(x), 5) for x in v]
    ossa = {f'v{i}': [f'v{i - 1}' if i else None, t([0, 0, i * PASSO])] for i in range(CATENA)}; ossa.update({f'lembo{i}': [f'v{CATENA - 1}', t([np.sin(np.pi / 4 + i * np.pi / 2) * r, np.cos(np.pi / 4 + i * np.pi / 2) * r, LUNGO])] for i in range(LEMBI)})
    E.scrivi('corpi/veyrn.bin', dict(v=1, nomi=nomi, ossa=ossa, gambe=1, metri=2.2), [np.zeros(3, '<i2')]); I.salva(quadro(), f'{E.FUORI}pelle/veyrn.webp', 88); print('triangoli', len(T), 'punti', len(a))
