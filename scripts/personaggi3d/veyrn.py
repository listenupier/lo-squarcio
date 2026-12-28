"""Veyrn, «Stretta di fune»: serpente a squame rosa e crema ritto come un cobra, avvolto dalle funi; al posto della testa un fiore di quattro petali carnosi.
   Forma, pelle e scheletro (una catena di ossa dalla coda alla testa, piu' quattro per i petali) nascono qui, dal disegno approvato. Lo muove js/serpe3d.js.
   A riposo e' dritto lungo +z, dorso verso +y; misure in altezze del modello. Uso: python3 veyrn.py -> art/persona3d/{corpi/veyrn.bin, pezzi/veyrn.bin, pelle/veyrn.webp}"""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
import immagini as I, nostri as N, drago as D, esporta as E
from immagini import rumore
from creatura import corda, maglia, ferro
from tessuto import ritaglio, cuci

LUNGO, CATENA, LEMBI = 3.7, 28, 4            # le stesse di js/serpe3d.js
PASSO, G = LUNGO / (CATENA - 1), 2 * np.pi
ANELLO = (2.33, -1.25)                        # dove pende l'anello di ferro: lunghezza e angolo
L, ALTO = 1024, 232                           # immagine; ogni fila del corpo e' alta 232
SCAGLIE, LUNGA = 10, .054                      # quante a giro (per diagonale) e quanto lunghe
raggio = Pc([0, .10, .5, 1.1, 1.9, 2.6, 3.0, 3.35, 3.55, 3.7], [.010, .022, .058, .088, .100, .094, .086, .082, .076, .082])
uno = lambda v: np.array(v, float) / np.linalg.norm(v)


def pelle_corpo(s, th, su=0.):
    """la superficie: un tubo di muscolo appena schiacciato, la pancia piatta. su = quanto ci si stacca (funi, stracci)"""
    a = raggio(s) * (1 + .035 * np.sin(s * 9 + 2 * np.sin(th)) + .02 * np.sin(3 * th + 4 * s)) + su; return np.stack([np.sin(th) * a, np.cos(th) * a * (1 - .10 * (np.cos(th) < -.2)), s + 0 * a], -1)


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


ZONA = dict(fuori=(.01, .51, .49, .24), dentro=(.51, .51, .99, .24), fune=(.01, .22, .24, .02), stoffa=(.26, .22, .49, .02), ferro=(.51, .22, .74, .02), rosso=(.76, .22, .99, .02))   # x0, v alto, x1, v basso
def zona(p, n): P, uv, F = p; uv = np.array(uv, float); a, b = uv.min(0), uv.max(0); uv = (uv - a) / np.maximum(b - a, 1e-6); x0, y1, x1, y0 = ZONA[n]; return P, np.c_[x0 + (x1 - x0) * uv[:, 0], y0 + (y1 - y0) * uv[:, 1]], F


def forma():
    C = Mucchio(); th = np.linspace(-np.pi, np.pi, 27)
    for r, (a, b, n) in enumerate(((0, LUNGO / 2, 62), (LUNGO / 2, LUNGO, 74))): # due file: la coda, poi il collo
        s = np.linspace(a, b, n); S_, T_ = np.meshgrid(s, th, indexing='ij'); y0 = 1 - (r * ALTO + 3) / L; y1 = 1 - ((r + 1) * ALTO - 3) / L; C.metti(lamina(pelle_corpo(S_, T_), (.004, y0), (.996, y1)), np.repeat(pesi(s), 27, 0))
    # funi che la stringono: girano attorno al collo e alle spire, con gli stracci annodati e un anello di ferro
    segue = lambda p: pesi(p[0][:, 2]); g = np.random.default_rng(12)
    for a, b, giri, f in ((2.62, 3.52, 1.9, .4), (2.20, 2.95, -1.1, 2.0), (1.15, 1.75, 1.3, 1.0), (.55, .80, 1.05, 3.0)):
        q = [pelle_corpo(np.array(a + (b - a) * u), np.array(f + giri * G * u), .010) for u in np.linspace(0, 1, 5 + int(abs(giri) * 7))]; p = corda(q, .0165, 0, int(18 + 26 * abs(giri)), 6, 60 * abs(giri)); C.metti(zona(p, 'fune'), segue(p))
    for a in (ANELLO[0], ANELLO[0] + .035, 3.50): p = corda([pelle_corpo(np.array(a), np.array(x), .010) for x in np.linspace(0, G, 14)], .0175, 0, 40, 6, 60); C.metti(zona(p, 'fune'), segue(p))
    s, t = ANELLO; b = pelle_corpo(np.array(s + .017), np.array(t), .026); n = np.array([np.sin(t), np.cos(t), 0]); w = np.cross([0, 0, 1.], n); C.metti(zona(maglia(b, w, n, .062, .062, .010, 0, 12, 6), 'ferro'), pesi(s)[0]); C.metti(zona(maglia(b + n * .028 - w * .058, w, [0, 0, 1.], .135, .135, .014, 0, 22, 7), 'ferro'), pesi(s)[0])
    for k, (s, t, lu, la) in enumerate(((3.42, 1.7, .20, .07), (3.30, -1.9, .24, .06), (2.98, 2.2, .20, .06), (2.72, -1.3, .22, .07), (2.38, 1.5, .20, .09), (2.26, -1.0, .24, .08), (1.72, 1.2, .18, .10), (1.62, -1.5, .20, .09), (1.10, 1.4, .16, .08), (.75, -1.2, .14, .08))):
        for r in range(2): # stoffa posata sul dorso, che scende di lato e si sfilaccia
            v = np.sign(t); s0 = s + .05 * r; m = 5; punte = 1 - .35 * g.random(m); U = np.linspace(0, 1, 6); P = np.array([[pelle_corpo(np.array(s0 + la * (j / 4 - .5) * (1 - .4 * u) + .03 * np.sin(4 * u + k)), np.array(t * .35 + v * 1.7 * u * (punte[j] if u == 1 else 1)), .012 + .006 * r + .03 * u * u + .005 * np.sin(j * 2.2)) for j in range(m)] for u in U]); fu = P - np.array([0, 0, 1.]) * P[..., 2:]
            n = np.cross(P[1:, :-1] - P[:-1, :-1], P[:-1, 1:] - P[:-1, :-1]); o = bool((n * fu[:-1, :-1]).sum() < 0); q = 'rosso' if (k + r) % 4 == 1 else 'stoffa'
            for z, gi in ((P, o), (P - fu * .03, not o)): p = lamina(z, (0, 0), (1, 1), gi); C.metti(zona(p, q), segue(p))
    # gola: imbuto buio chiuso in fondo
    z = np.array([.012, -.03, -.10, -.16]); R = np.array([.074, .060, .036, .002]); T = np.linspace(0, G, 21); P = np.array([[[np.sin(x) * a, np.cos(x) * a, LUNGO + h] for x in T] for h, a in zip(z, R)]); p = zona(lamina(P, (0, 0), (1, 1), True), 'dentro'); p[1][:, 0] = .515 + (.99 - p[1][:, 0]) * .18; C.metti(p, pesi(LUNGO)[0])
    # quattro petali: larghi alla base, poi a punta, arricciati in fuori come quelli di un giglio; ognuno ha il suo osso
    gr = Pc([0, .2, .45, .7, .88, 1], [.074, .104, .140, .205, .275, .312]); zz = Pc([0, .2, .45, .7, .88, 1], [-.02, .070, .180, .270, .270, .205]); la = Pc([0, .15, .4, .65, .85, 1], [.064, .092, .098, .066, .030, .002]); fermo = pesi(LUNGO)[0]
    for k in range(4):
        a0 = np.pi / 4 + k * np.pi / 2; er, et = np.array([np.sin(a0), np.cos(a0), 0]), np.array([np.cos(a0), -np.sin(a0), 0]); q = np.zeros(CATENA + LEMBI); q[CATENA + k] = 1; t = np.linspace(0, 1, 18); x = np.linspace(-1, 1, 9)
        def punto(t, x, d=0.):
            h = 1e-3; tg = np.stack([gr(np.minimum(t + h, 1)) - gr(np.maximum(t - h, 0)), zz(np.minimum(t + h, 1)) - zz(np.maximum(t - h, 0))], -1); tg /= np.linalg.norm(tg, axis=-1)[..., None]; dentro = -er * tg[..., 1:] + np.array([0, 0, 1.]) * tg[..., :1] # verso il cuore del fiore
            conca = la(t) * (.62 * x * x * (1 - .5 * t) - .16 * np.exp(-(x / .22) ** 2)) + .006 * np.sin(t * 40) * np.abs(x) ** 3 * (1 - t) - d * (1 - .7 * t) * (1 - .7 * x * x)
            return er * gr(t)[..., None] + et * (x * la(t) * (1 + .05 * np.sin(t * 55)))[..., None] + np.array([0, 0, 1.]) * (LUNGO + zz(t))[..., None] + dentro * conca[..., None]
        TT, XX = np.meshgrid(t, x, indexing='ij'); m = lambda t: np.clip(np.ravel(t) / .22, 0, 1)[:, None]; Q = lambda t: q * m(t) + fermo * (1 - m(t))
        C.metti(zona(lamina(punto(TT, XX), (0, 0), (1, 1), True), 'dentro'), Q(TT)); C.metti(zona(lamina(punto(TT, XX, .030), (0, 0), (1, 1)), 'fuori'), Q(TT))
        for x in (-1, 1): e = np.stack([punto(t, np.full_like(t, x)), punto(t, np.full_like(t, x), .030)], 1); C.metti(zona(lamina(e, (0, 0), (1, .1), x < 0), 'fuori'), Q(np.repeat(t, 2)))
        for x in (-1, 1): # spine piccole lungo l'orlo
            for tt in np.linspace(.22, .84, 9): b = punto(np.array(tt), np.array(float(x))); d = uno(et * x + [0, 0, .5]); C.metti(zona(D.corno([b - d * .006, b + d * .010, b + d * .024 + [0, 0, .006]], [.0065, .0050, .0008], 4, 4), 'stoffa'), Q(np.array([tt]))[0])
    # carne rossa a pieghe fra un petalo e l'altro
    T = np.linspace(0, G, 49); P = np.array([[[np.sin(x) * r * (1 + w * np.cos(4 * (x - np.pi / 4)) + .05 * np.sin(24 * x)), np.cos(x) * r * (1 + w * np.cos(4 * (x - np.pi / 4)) + .05 * np.sin(24 * x)), LUNGO + z] for x in T] for r, z, w in ((.078, -.04, 0), (.092, .02, .02), (.108, .075, .08), (.106, .082, .08), (.086, .03, .02), (.060, -.03, 0))]); C.metti(zona(lamina(P, (0, 0), (.45, 1)), 'fuori'), fermo)
    P, UV, F = N.unisci(C.pz); return P, UV, F, np.concatenate(C.Q)


def quadro():
    """in alto due file di squame (coda, collo); sotto, petali fuori e dentro; in fondo fune, stoffa, ferro e stoffa rossa"""
    im = np.zeros((L, L, 3), 'f4'); crema, rosa, rosso, buio = (np.array(c, 'f4') for c in ((160, 134, 114), (142, 98, 94), (116, 62, 59), (44, 26, 26))); caso = np.random.default_rng(31).random((400, 64)); n1, n2 = rumore(L, 7, 301), rumore(L, 40, 302)
    for r in range(2):
        y, x = np.mgrid[0:ALTO, 0:L].astype('f4'); s = (r + (x / L - .004) / .992) * LUNGO / 2; th = -np.pi + ((y - 3) / (ALTO - 6)) * G; a, b = n1[r * ALTO:(r + 1) * ALTO], n2[r * ALTO:(r + 1) * ALTO]
        u, v = th / G * SCAGLIE, s / LUNGA / 1.; i, j = np.floor(v + u), np.floor(v - u); p, q = v + u - i, v - u - j; ca = caso[(i + j).astype(int) % 400, ((i - j) % (2 * SCAGLIE)).astype(int)] # rombi: p e q = 0 verso la coda, dove la scaglia sporge
        tono = np.clip(.46 + .34 * a + (ca - .5) * .75, 0, 1); c = rosso + (rosa - rosso) * np.clip(tono * 2, 0, 1)[..., None]; c = c + (crema - c) * np.clip(tono * 2 - 1.05, 0, 1)[..., None] * .8
        l = np.minimum(p, q); f = np.minimum(1 - p, 1 - q); c = c * (.70 + .55 * (1 - (p + q) / 2))[..., None]; c = c + 46 * (np.exp(-((l - .12) / .06) ** 2) * .7)[..., None]; c = c * (1 - .60 * np.exp(-(l / .055) ** 2) - .45 * np.exp(-(f / .10) ** 2))[..., None]
        pa = np.clip((np.abs(th) - 2.25) * 5, 0, 1)[..., None]; w = (s / (LUNGA * .8)) % 1; d = crema * (.96 + .10 * a)[..., None] * (.62 + .45 * np.sin(np.pi * np.clip(w, 0, 1)) ** .5)[..., None]; d = d * (1 - .5 * np.exp(-(w / .10) ** 2))[..., None]; c = c * (1 - pa) + d * pa # pancia a fasce larghe
        im[r * ALTO:(r + 1) * ALTO] = c * (1 + .10 * b)[..., None]
    H0 = int((1 - .515) * L); H1 = int((1 - .235) * L); y, x = np.mgrid[0:H1 - H0, 0:512].astype('f4'); t = x / 512; v = y / (H1 - H0); a, b = n1[H0:H1, :512], n2[H0:H1, :512]; ve = np.abs(np.sin((v - .5) * (22 - 9 * t) + .5 * a + .15 * b)) ** .5
    c = rosso * .98 * (.62 + .50 * ve)[..., None]; k = np.clip(t * 1.1 - .45 + .3 * a, 0, 1)[..., None]; c = c * (1 - k) + k * rosa * (.75 + .30 * ve)[..., None]; im[H0:H1, :512] = c * (1 + .10 * b)[..., None] # fuori: rosso a coste
    k = np.clip((t - .10 + .10 * a) * 4.5, 0, 1)[..., None]; bo = np.clip((np.abs(v - .5) * 2 - .72 + .12 * b) * 4, 0, 1)[..., None]; c = crema * 1.10 * (.84 + .18 * ve)[..., None]; c = c * (1 - bo * .7) + bo * .7 * rosso; g = np.array([112, 48, 34], 'f4') * np.clip(.15 + t * 5, 0, 1)[..., None]; c = g * (1 - k) + c * k; fi = np.clip((t - .84) * 6, 0, 1)[..., None]; im[H0:H1, 512:] = (c * (1 - fi) + fi * np.array([104, 50, 44])) * (1 + .08 * b)[..., None] # dentro: crema con l'orlo rosso, gola bruna
    q = L - H1; Y, X = np.mgrid[0:q, 0:256].astype('f4'); im[H1:, :256] = np.array([124, 106, 82]) * (.80 + .22 * np.sin((X / 256 * 16 + Y / q * 3) * G) + .10 * n2[H1:, :256])[..., None]
    im[H1:, 256:512] = cuci(ritaglio('veyrn_stoffa', 1.8), 320, 72, 24, 6)[:q, :256] * .92; im[H1:, 512:768] = ferro(41, (74, 66, 62), (112, 62, 38))[:q, :256]; im[H1:, 768:] = cuci(ritaglio('sodd_rosso', 1.8), 320, 64, 22, 7)[:q, :256] * .92
    g = im.mean(2, keepdims=True); im = (g + (im - g) * .74) * .90; return np.uint8(np.clip(im, 0, 255)) # la lanterna accende il rosa


if __name__ == '__main__':
    P, UV, F, M = forma(); _, primo, capo = np.unique(np.round(np.c_[P * 20000, M * 200]), axis=0, return_index=True, return_inverse=True); capo = capo.ravel(); P, M = P[primo], M[primo]; F = [[(int(capo[i]), j) for i, j in q] for q in F] # un punto solo dove i bordi si toccano: la luce non mostra cuciture
    p = dict(UV=UV, F=F, R=np.zeros((len(P), 3), int), W=np.zeros((len(P), 3)), O=P, S={}); a, uv, T = E.Z.triangoli(p); q, w = E.quattro(M + 1e-9)
    k = np.round(np.c_[p['W'], P] * 4000); assert np.abs(k).max() < 32767; E.scrivi('pezzi/veyrn.bin', dict(n=len(a), p=len(P), t=len(T), s=0, scala=[None] * 3, lato=L), [np.zeros((len(P), 3), '<u2'), k.astype('<i2'), a.astype('<u2'), np.round(np.c_[uv[:, 0], 1 - uv[:, 1]].clip(0, 1) * 65535).astype('<u2'), T.astype('<u2'), np.zeros(0, '<u2'), q, w])
    nomi = [f'v{i}' for i in range(CATENA)] + [f'lembo{i}' for i in range(LEMBI)]; r = float(raggio(LUNGO)) * .95; t = lambda v: [round(float(x), 5) for x in v]
    ossa = {f'v{i}': [f'v{i - 1}' if i else None, t([0, 0, i * PASSO])] for i in range(CATENA)}; ossa.update({f'lembo{i}': [f'v{CATENA - 1}', t([np.sin(np.pi / 4 + i * np.pi / 2) * r, np.cos(np.pi / 4 + i * np.pi / 2) * r, LUNGO])] for i in range(LEMBI)})
    E.scrivi('corpi/veyrn.bin', dict(v=1, nomi=nomi, ossa=ossa, gambe=1, metri=2.2), [np.zeros(3, '<i2')]); I.salva(quadro(), f'{E.FUORI}pelle/veyrn.webp', 88); print('triangoli', len(T), 'punti', len(a))
