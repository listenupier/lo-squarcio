"""I mostri: corpo umano deformato fino a non esserlo piu', con teste, arti e pelli fatti in codice. Le descrizioni stanno in
   stile-v4/Prompt ChatGPT 3 v3. Uso: python3 mostri.py [nome] -> art/persona3d/{corpi/<nome>_m.bin, pelle/<nome>.webp, pezzi/<nome>_*}"""
import sys
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from scipy.spatial import cKDTree
import umano as U, corpi as C, immagini as I, nostri as N, drago as D, esporta as E, sodd, gruvar
from immagini import rumore

J, O16, V = N.J, N.O16, N.PELLE
ly = lambda z, k: Pc(*zip(*k))(z)
MOSTRI = {
    'harkul': dict(metri=2.05, massa=.06, muscoli=1., vecchio=.25, statura=1.32, pugni=.22,
                   det={'armslegs/x-hand-fingers-length-incr': 1., 'armslegs/x-hand-fingers-diameter-incr': .5, 'neck/neck-scale-vert-incr': .8, 'torso/torso-vshape-incr': .7},
                   lungo=dict(braccio=1.78, avamb=1.92, mano=1.55, testa=1.55, busto=1.22, coscia=1.02, gamba=1.16, piede=1.45), grosso=dict(braccio=1.0, avamb=1.12, coscia=.84, gamba=.72, bacino=.74, busto=1.16)),
    'sodd': dict(metri=2.4, massa=.95, muscoli=1., vecchio=.2, statura=1.62, pugni=1., det={'neck/neck-scale-horiz-incr': 1., 'torso/torso-vshape-incr': 1.},
                 lungo=dict(braccio=1.44, avamb=1.50, mano=1.45, testa=1.18, busto=1.0, coscia=.72, gamba=.70, piede=1.2), grosso=dict(braccio=1.42, avamb=1.62, coscia=1.10, gamba=1.10, bacino=1.10, busto=1.22)),
    'gruvar': dict(metri=3.0, massa=.80, muscoli=1., vecchio=.3, statura=2.0, pugni=.55, det={'neck/neck-scale-horiz-incr': 1., 'torso/torso-vshape-incr': 1.},
                   lungo=dict(braccioD=1.34, avambD=1.36, manoD=2.7, braccioS=1.12, avambS=1.12, manoS=1.25, testa=1.22, busto=1.06, coscia=.66, gamba=.64, piede=1.3), grosso=dict(braccioD=1.62, avambD=2.05, braccioS=1.22, avambS=1.25, coscia=1.16, gamba=1.18, bacino=1.12, busto=1.50)),
}


def carne(nome, lato=1024):
    """pelle livida con chiazze rosse, vene, e la schiena coperta di catrame che cola"""
    a = np.array(I.Image.open(I.SISTEMA + I.MEZZO).convert('RGB').resize((lato, lato), I.Image.LANCZOS)).astype('f4'); g = I.luce(a)[..., None]; d = (g - cv2.GaussianBlur(g[..., 0], (0, 0), 18)[..., None]); pos = I.posizioni(lato); ok = ~np.isnan(pos[..., 0]); p = np.nan_to_num(pos)
    n1, n2, n3 = rumore(lato, 9, 21), rumore(lato, 34, 22), rumore(lato, 110, 23, 3); col = np.array([132, 116, 108], 'f4') * (1 + .10 * n2[..., None] + .05 * n3[..., None]) + d * 2.8
    rosso = np.clip(n1 * .8 + n2 * .35 - .25, 0, 1)[..., None] * .62; col = col * (1 - rosso) + rosso * np.array([112, 52, 44]) * (1 + .14 * n3[..., None])
    ven = np.exp(-(rumore(lato, 13, 31, 3) / .055) ** 2)[..., None] * .30; col = col * (1 - ven) + ven * np.array([84, 82, 96])
    est = np.clip((np.abs(p[..., 0]) - 5.2) / 2.4, 0, 1)[..., None] * .55; col = col * (1 - est) + est * np.array([86, 56, 50]); pie = np.clip((-6.2 - p[..., 1]) / 1.6, 0, 1)[..., None] * .5; col = col * (1 - pie) + pie * np.array([70, 52, 46])
    # catrame: dove la pelle guarda indietro, dal collo ai lombi, con colature
    t, i = cKDTree(V).query(p[ok], k=1); nz = np.zeros((lato, lato), 'f4'); nz[ok] = N.N_PELLE[i][:, 2]; nz = cv2.GaussianBlur(nz, (0, 0), 5); alto = np.clip((p[..., 1] + 2.2) / 1.2, 0, 1) * np.clip((4.4 - np.abs(p[..., 0])) / 1.2, 0, 1); cola = .22 * np.sin(p[..., 0] * 5 + 1.5 * n1) * np.clip((3. - p[..., 1]) / 3, .2, 1) + .16 * n2; inguine = np.clip(1.4 - np.hypot(p[..., 0] / 1.5, (p[..., 1] + .55) / 1.25), 0, 1) * 1.6
    c = np.clip((-nz * 1.5 - .12 + inguine + cola) * 4, 0, 1) * np.clip(alto * 1.6 + inguine, 0, 1) * ok; c = cv2.GaussianBlur(c.astype('f4'), (0, 0), 1.6)[..., None]; h = cv2.GaussianBlur((c[..., 0] * (1 + .35 * n3)).astype('f4'), (0, 0), 2.); luc = N.rilievo(h, np.full((lato, lato, 3), 30, 'f4') * np.array([1., .92, .86]), 1.6) + np.clip(n2 - 1.1, 0, 1)[..., None] * 34
    return np.uint8(np.clip((col * (1 - c) + luc * c) * 1.02, 0, 255))


def pelle_im(L=1024):
    """immagine della testa: carne in alto (0,40-1), sotto osso, denti, occhio, buio, ferro. Stessa pianta di drago.zona"""
    im = np.array(I.Image.fromarray(np.zeros((L, L, 3), 'u1'))).astype('f4'); H = int(.6 * L); y, x = np.mgrid[0:H, 0:L].astype('f4'); s = np.abs(x / L - .5) * 2; n1, n2, n3 = (rumore(L, k, q, 4)[:H] for k, q in ((7, 41), (30, 42), (110, 43)))
    col = np.array([132, 114, 104], 'f4') * (1 + .10 * n2 + .05 * n3)[..., None]; r = np.clip(n1 * .8 + n2 * .4 - .1, 0, 1)[..., None] * .65; col = col * (1 - r) + r * np.array([108, 48, 40]); ru = np.abs(np.sin(y / H * 60 + 2.2 * n1)) ** 6 * .5
    im[:H] = N.rilievo(cv2.GaussianBlur((.5 - .5 * ru + .10 * n3).astype('f4'), (0, 0), 1.2), col, .8); c = np.clip((.34 - s + .12 * n2 + .10 * n1) * 5, 0, 1)[..., None] * np.clip((y / H - .32) * 4, 0, 1)[..., None]; im[:H] = im[:H] * (1 - c) + c * np.array([30, 27, 25]) * (1 + .5 * np.clip(n3, 0, 2)[..., None]) # catrame sulla nuca (y in basso = nuca)
    q = D.immagine().astype('f4'); im[H:] = q[H:]; k = slice(int(.62 * L), int(.80 * L)); im[k, :512] *= np.array([.92, .86, .80]); im[k, 512:int(.63 * L)] *= np.array([.88, .82, .66])
    Y, X = np.mgrid[0:L, 0:L].astype('f4'); o = (X > .64 * L) & (X < .84 * L) & (Y > .61 * L) & (Y < .81 * L); e = np.hypot(X - .74 * L, Y - .71 * L) / (.09 * L); oc = np.array([206, 196, 168], 'f4') * (1.05 - .5 * np.clip(e, 0, 1))[..., None]; oc[e < .20] = [16, 12, 10]; oc[(e > .20) & (e < .30)] = [150, 84, 40]; im[o] = oc[o]
    f = I.ferro_nudo(512).astype('f4'); ru = np.clip(rumore(512, 8, 77) * .7 + .45, 0, 1)[..., None]; f = f * (1 - ru) + ru * np.array([108, 62, 36]) * (.7 + .3 * rumore(512, 60, 78, 2)[..., None] * .5 + .3); im[int(.82 * L):] = np.concatenate([f, f], 1)[:L - int(.82 * L)]
    return np.uint8(np.clip(im, 0, 255))


def rigido(pz, dove, tre, pesi, quadro, via=()):
    P, UV, F = N.unisci(pz); idx = np.where(dove)[0]; t = idx[cKDTree(V[idx]).query(tre)[1]]; q = np.zeros((len(P), 16))
    for n, w in pesi.items(): q[:, O16[n]] = w
    return dict(R=np.tile(t, (len(P), 1)), W=np.tile([1 / 3] * 3, (len(P), 1)), O=P - V[t].mean(0), S=N.S, togli=set(via), UV=UV, F=F, foto=None, pesi=q, quadro=quadro)


def testa_harkul():
    """cranio basso e lungo, occhi piccoli e infossati, niente naso, la mandibola spaccata in due meta' che si aprono di lato"""
    pz = []; z = np.r_[np.linspace(-.85, .3, 10), np.linspace(.40, 2.0, 18)]
    largo = ly(z, [(-.85, .22), (-.6, .60), (-.1, .84), (.45, .86), (.95, .74), (1.4, .54), (1.8, .40), (2.0, .20)]); su = ly(z, [(-.85, 8.55), (-.55, 8.98), (0, 9.10), (.5, 8.98), (.95, 8.80), (1.4, 8.46), (1.8, 8.26), (2.0, 8.12)]); giu = ly(z, [(-.85, 8.25), (-.4, 7.95), (.3, 7.98), (1.0, 8.02), (1.6, 7.98), (2.0, 7.98)])

    def rilievo(P, T):
        a = np.abs(((T + np.pi) % (2 * np.pi)) - np.pi); Z = P[:, :, 2]; g = lambda c, s, q, w: np.exp(-((Z - c) / s) ** 2 - ((a[None] - q) / w) ** 2); C_ = P.mean(1, keepdims=True); d = P - C_; d[..., 2] = 0; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9
        h = .15 * g(.98, .20, .62, .30) - .30 * g(1.20, .19, 1.02, .30) + .20 * g(.75, .32, 1.62, .30) - .16 * g(.10, .35, 1.35, .30) + .07 * g(1.55, .3, 1.75, .2) - .10 * g(1.72, .12, .42, .16) + .05 * np.sin(Z * 13) * np.exp(-((a[None] - .0) / .5) ** 2) * (Z < .6)
        return P + d * h[..., None]
    pz.append(D.anelli(D.loft(z, largo, su, giu, 36, 2.2, rilievo), 'pelle'))
    z = np.linspace(-.1, 1.6, 7); pz.append(D.anelli(D.loft(z, ly(z, [(-.1, .55), (.6, .62), (1.6, .30)]), z * 0 + 8.06, ly(z, [(-.1, 7.7), (.6, 7.55), (1.6, 7.8)]), 14), 'buio'))
    y = np.linspace(6.55, 8.6, 11); T = np.linspace(0, 2 * np.pi, 26, endpoint=False) + np.pi; r = ly(y, [(6.55, .95), (7.1, .66), (7.8, .62), (8.6, .55)]); cz = ly(y, [(6.55, .0), (7.2, .05), (7.8, .02), (8.6, -.05)]); P = np.array([[[np.sin(t) * r[i], y[i], cz[i] - np.cos(t) * r[i]] for t in T] for i in range(11)]); p, uv, F = D.anelli(P, 'pelle'); uv[:, 1] = .40 + (uv[:, 1] - .40) * .45; pz.append((p, uv, F))
    g = np.random.default_rng(8)
    for s in (1, -1):
        m = lambda *q: [(x * s, a, b) for x, a, b in q]; A = m((.74, 8.02, .10), (1.02, 7.72, .55), (1.05, 7.45, 1.10), (.80, 7.32, 1.70), (.42, 7.38, 2.12)); f = Pc(np.linspace(0, 1, 5), np.array(A)); pz.append(D.corno(A, [.26, .30, .24, .19, .10], 12, 14, 'pelle')) # mezza mandibola
        for t in np.linspace(.34, .97, 9): # denti irregolari, verso l'interno e in su
            o = f(t); l = g.uniform(.16, .42) * (1.25 if t > .9 else 1); d = np.array([-s * .62, .62, .20]) + g.normal(0, .16, 3); d /= np.linalg.norm(d); pz.append(D.corno([o + d * .10, o + d * (.14 + l * .5), o + d * (.16 + l) + [0, .03, .04]], [.062, .046, .004], 6, 4, 'denti'))
        for zz in np.linspace(.75, 1.9, 7): # denti di sopra
            x = float(ly(np.array([zz]), [(.75, .70), (1.4, .50), (1.9, .30)])[0]) * s; l = g.uniform(.14, .34); pz.append(D.corno([[x, 8.04, zz], [x * 1.03, 8.04 - l * .6, zz + .03], [x * .95, 8.02 - l, zz + .05]], [.058, .042, .004], 6, 4, 'denti'))
        c = np.array([s * .50, 8.47, 1.17]); q = np.linspace(0, np.pi / 2, 4); T2 = np.linspace(0, 2 * np.pi, 12, endpoint=False); n = np.array([s * .62, .18, .76]); n /= np.linalg.norm(n); av = np.array([0, 1., 0]) - n * n[1]; av /= np.linalg.norm(av); la = np.cross(av, n); G = np.array([[c + n * .10 * np.cos(e) + (la * np.cos(t) + av * np.sin(t)) * .11 * np.sin(e) for t in T2] for e in q[::-1]]); W = np.array([[[.74 + .085 * np.sin(e) * np.cos(t), .29 + .085 * np.sin(e) * np.sin(t)] for t in T2] for e in q[::-1]]); p, w, F = N.griglia(G, W, True); w = np.array([W.reshape(-1, 2)[(k // 13) * 12 + (k % 13) % 12] for k in range(len(w))]); pz.append((p, w, F))
        for a, b, l in ((8.9, -.25, .42), (8.62, -.55, .50), (8.30, -.62, .40)): pz.append(D.corno(m((.50, a, b), (.68, a + .10, b - l * .5), (.74, a + .24, b - l)), [.12, .08, .006], 7, 6)) # spuntoni d'osso sulla nuca
    M = U.pesi16()[:13380]; te = M[:, O16['testa']]; z = rigido(pz, te > .95, [[-.75, 8.5, .3], [.75, 8.5, .3], [0, 9.3, .4]], dict(testa=1), pelle_im(), np.where((V[:, 1] > 6.98) & (np.abs(V[:, 0]) < 1.2) & (te > .02))[0].tolist())
    P = N.unisci(pz)[0]; b = np.clip((7.75 - P[:, 1]) / .8, 0, 1); b[P[:, 2] > .85] = 0; z['pesi'][:, O16['testa']] = 1 - b; z['pesi'][:, O16['busto']] = b; return z


def gancio():
    """al posto della mano destra: l'osso dell'avambraccio finisce in un gancio da carico arrugginito"""
    a, m = J['avambD'], J['manoD']; u = (m - a) / np.linalg.norm(m - a); av = np.array([0, 0, 1.]); av = av - u * (av @ u); av /= np.linalg.norm(av); o = m - u * .35; q = lambda x, y: o + u * x + av * y; pz = []
    pz.append(D.corno([q(0, 0), q(.5, .02), q(1.05, .0), q(1.7, -.18), q(2.45, .10), q(2.72, .72), q(2.38, 1.28), q(1.80, 1.36), q(1.42, 1.18)], [.20, .19, .17, .17, .185, .175, .14, .085, .006], 10, 30, 'piastre'))
    for x, r in ((.25, .36), (.52, .33)): pz.append(D.corno([q(x - .10, 0), q(x, 0), q(x + .10, 0)], [r * .9, r, r * .9], 12, 4, 'piastre'))
    g = np.random.default_rng(3)
    for k in range(7): t = k / 7 * 2 * np.pi; b = np.cross(u, av); d = av * np.cos(t) + b * np.sin(t); pz.append(D.corno([o - u * .55 + d * .24, o - u * .05 + d * .34, o + u * g.uniform(.15, .55) + d * .25], [.12, .10, .01], 6, 5, 'corno')) # schegge d'osso che tengono il ferro
    M = U.pesi16()[:13380]; ma = M[:, O16['manoD']]; b = np.cross(u, av); via = np.where((ma > .55) & ((V - m) @ u > .10))[0].tolist()
    return rigido(pz, M[:, O16['avambD']] > .5, [m + av * .3 - u * .4, m - av * .3 - u * .4, m + b * .3 - u * .5], dict(manoD=1), pelle_im(), via)


def artigli():
    """unghie nere sulle dita della sinistra e dei piedi, e la fila di vertebre che buca la schiena"""
    pz, R, W, O, Q = [], [], [], [], []; M = U.pesi16()[:13380]

    def metti(p, osso, base):
        P = p[0]; idx = np.where(M[:, [O16[o] for o in np.atleast_1d(osso)]].sum(1) > .7)[0]; t = idx[cKDTree(V[idx]).query(base, k=3)[1]]; pz.append(p); R.append(np.tile(t, (len(P), 1))); W.append(np.tile([1 / 3] * 3, (len(P), 1))); O.append(P - V[t].mean(0)); q = (M[t].mean(0)); Q.append(np.tile(q, (len(P), 1)))
    for f in range(1, 6): b = U.giunto(N.RIF, f'finger{f}-3.L', 'tail'); a = U.giunto(N.RIF, f'finger{f}-3.L'); d = (b - a) / np.linalg.norm(b - a); metti(D.corno([b - d * .22, b + d * .16, b + d * .50 + [0, -.10, 0], b + d * .74 + [0, -.30, 0]], [.075, .10, .062, .005], 7, 7), 'manoS', b - d * .1)
    for L, l in (('S', '.L'), ('D', '.R')):
        for f in range(1, 6):
            n = f'toe{f}-{2 if f == 1 else 3}{l}'; b = U.giunto(N.RIF, n, 'tail'); a = U.giunto(N.RIF, n); d = (b - a) / np.linalg.norm(b - a); k = 1.25 if f == 1 else 1; metti(D.corno([b - d * .12, b + d * .12 + [0, .05, 0], b + d * .40, b + d * .55 + [0, -.16, 0]], [.075 * k, .09 * k, .05, .005], 7, 6), 'piede' + L, b)
    for y in np.linspace(2.4, 6.9, 12): v = V[(np.abs(V[:, 0]) < .3) & (np.abs(V[:, 1] - y) < .25) & (N.N_PELLE[:, 2] < -.3)]; o = np.array([0, y, v[:, 2].min()]); h = .55 + 1.15 * np.sin((y - 2.4) / 4.5 * np.pi); metti(D.corno([o + [0, 0, .18], o + [0, .06, -h * .5], o + [0, .22, -h]], [.22, .15, .006], 6, 7, piatto=1.5), ('busto', 'bacino'), o)
    P, UV, F = N.unisci(pz); im = pelle_im(); L = 1024; k = slice(int(.62 * L), int(.80 * L)); im[k, :512] = np.uint8(im[k, :512] * .62); return dict(R=np.concatenate(R), W=np.concatenate(W), O=np.concatenate(O), S=N.S, togli=set(), UV=UV, F=F, foto=None, pesi=np.concatenate(Q), quadro=im)


PEZZI = {'harkul': {'testa': (testa_harkul, 1024), 'gancio': (gancio, 256), 'artigli': (artigli, 256)}, 'sodd': {'testa': (lambda: sodd.testa(rigido), 512), 'sacche': (sodd.sacche, 1024)},
         'gruvar': {'testa': (lambda: gruvar.testa(rigido), 512), 'catene': (gruvar.catene, 512), 'cinta': (gruvar.cinta, 256)}}
PELLE = {'harkul': lambda: carne('harkul'), 'sodd': sodd.carne, 'gruvar': gruvar.carne}
if __name__ == '__main__':
    for nome in sys.argv[1:] or MOSTRI:
        r = MOSTRI[nome]; B, info = C.fai(nome, 'm', r); info['alto_casella'] = r['statura']; E.scrivi(f'corpi/{nome}_m.bin', dict(v=len(E.usati), **info), [np.round(B[E.usati] * 30000).astype('<i2')]); I.salva(PELLE[nome](), f'{E.FUORI}pelle/{nome}.webp', 86)
        E.PZ = {'corpo': E.Z.corpo()}
        for k, (f, lato) in PEZZI[nome].items(): n = f'{nome}_{k}'; N.NOSTRI[n] = (f, lato); E.PZ[n] = f(); print(E.un_pezzo(n))
