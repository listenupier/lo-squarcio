"""le teste prese dai volti dipinti (metodo in ritratto.py): dati di ognuna e montaggio del pezzo. Prova veloce: python3 teste.py umano_m"""
import json, os, sys
import cv2
import numpy as np
import ritratto as T
import umano as U
import corpi
import nostri as N
import pezzi as Z
from PIL import Image
from scipy.spatial import cKDTree

QUADRI = os.path.join(T.QUI, '../../art/persona3d/'); OX, OY, OR = 860, 820, 120 # l'occhio nel quadro

DIPINTI = os.path.join(T.QUI, 'volti/'); FOTO = Z.PACCHI + 'makehuman_system_assets/skins/'
TESTE = {
    'umano_m': dict(razza='umano', donna=False, file='umano-uomo-leggero.webp', ritaglio=(290, 180, 480), verso=(-55, -18), foto='old_caucasian_male/old_lightskinned_male_diffuse.png', forma=.62, corti=True, spiana=.30, iride=(70, 56, 42),
        coppie=[((330, 380), (262, 572), 0), ((288, 440), (208, 650), 0), ((372, 543), (392, 800), 0), ((372, 470), (392, 712), 0), ((628, 392), (562, 515), 0), ((702, 408), (775, 452), 0), ((668, 360), (655, 408), 0), ((670, 402), (672, 512), 0), ((822, 515), (955, 535), 1), ((718, 522), (812, 600), 0), ((690, 618), (792, 782), 0), ((793, 622), (962, 745), 1), ((768, 742), (985, 852), 1), ((735, 770), (890, 905), 1), ((470, 690), (470, 835), 0), ((808, 350), (875, 345), 1), ((790, 560), (925, 640), 1), ((560, 700), (620, 890), 0), ((780, 665), (968, 790), 1), ((790, 262), (822, 262), 1), ((742, 180), (752, 178), 1)],
        schiarisci=[(610, 625, 130, 40, 8, .28)],
        capelli=[(795, 150), (752, 180), (600, 203), (480, 215), (432, 245), (428, 330), (455, 430), (445, 520), (428, 600), (415, 700), (230, 810), (60, 850), (-450, 850), (-450, -400), (1100, -400)]),
    'elfo_f': dict(razza='elfo', donna=True, file='elfo-donna-leggero.webp', ritaglio=(150, 100, 680), verso=(-48, -25), foto='middleage_caucasian_female/middleage_lightskinned_female_diffuse.png', forma=.20, luce=1.0, corti=False, spiana=.62, stretta=.10, caldo=(1.05, .985, .92), toni=((46, 37, 31), (118, 100, 83)), iride=(66, 70, 60), tinta=(.886, .824, .776),
        coppie=[((190, 292), (115, 592), 0), ((335, 533), (490, 714), 0), ((300, 350), (432, 532), 0), ((320, 450), (515, 650), 0), ((565, 382), (605, 445), 0), ((630, 408), (790, 405), 0), ((597, 362), (690, 362), 0), ((597, 398), (715, 478), 0), ((746, 470), (967, 462), 1), ((665, 510), (850, 538), 0), ((625, 577), (825, 665), 0), ((727, 585), (972, 618), 1), ((718, 690), (990, 722), 1), ((680, 742), (958, 782), 1), ((445, 605), (600, 730), 0), ((762, 395), (915, 262), 1), ((743, 505), (962, 540), 1), ((560, 672), (770, 785), 0), ((722, 640), (965, 680), 1), ((738, 290), (878, 200), 1), ((690, 205), (770, 112), 1)],
        schiarisci=[(620, 580, 120, 55, 12, .42), (700, 640, 60, 50, 0, .15)],
        capelli=[(1100, 60), (860, 78), (770, 88), (720, 104), (640, 135), (600, 190), (560, 330), (528, 430), (520, 520), (515, 640), (500, 725), (300, 840), (-450, 880), (-450, -400), (1100, -400)]),
}


def dentro_a(poligono, px): # 1 dentro il contorno disegnato sul ritaglio
    m = cv2.fillPoly(np.zeros((1600, 1600), 'u1'), [np.array(poligono, int) + 400], 1); q = np.clip((px + 400).astype(int), 0, 1599); return m[q[:, 1], q[:, 0]].astype('f4')


def fa(nome):
    q = TESTE[nome]; P = T.corpo(q['razza'], q['donna']); _, VT, F, G = U.base(); top = P[:T.CORPO_N, 1].max()
    tutto = T.tri([[c[0] for c in f] for f, g in zip(F, G) if g == 'body' and min(P[c[0], 1] for c in f) > top - 3.1])
    isola = [f for f, g in zip(F, G) if g == 'body' and P[f[0][0], 1] > top - 3.1 and all(VT[c[1]][0] > T.UX and .172 < 1 - VT[c[1]][1] < .862 for c in f)]
    # punti divisi dove l'immagine si taglia
    d, vv, Q = {}, [], []
    for f in isola: Q.append([d.setdefault(tuple(c), len(d)) for c in f])
    vv = np.array(list(d)); chi = vv[:, 0]; uv = np.c_[(1 - VT[vv[:, 1]][:, 1] - T.UY) * T.UK, (VT[vv[:, 1]][:, 0] - T.UX) * T.UK]
    v = T.Vista(P, tutto, DIPINTI + q['file'], q['ritaglio'], q['verso'], q['coppie'])
    fuori = {c[0] for f, g in zip(F, G) if g == 'body' and not all(VT[c[1]][0] > T.UX and .172 < 1 - VT[c[1]][1] < .862 for c in f) for c in f}; orlo = np.array([i for i in set(chi.tolist()) & fuori if P[i, 1] < top - 2.3 or P[i, 2] < U.giunto(P, 'eye.L')[2] - .5])
    for cx, cy, a, b, g, k in q.get('schiarisci', []): # ombre dipinte che, viste di fronte, sembrano sporco
        y, x = np.mgrid[0:1000, 0:1000].astype('f4'); g = np.radians(g); u, w = (x - cx) * np.cos(g) + (y - cy) * np.sin(g), -(x - cx) * np.sin(g) + (y - cy) * np.cos(g); v.foto *= (1 + k * np.exp(-((u / a) ** 2 + (w / b) ** 2)))[..., None]
    fermo = np.clip(cKDTree(P[orlo]).query(P)[0] / .55, 0, 1)[:, None]; fermo = fermo * fermo * (3 - 2 * fermo) # l'orlo del collo resta dov'e'
    D = T.tira(v.S, v.V, P) * fermo
    mira, forma = P + D, P + D * q['forma'] # dove sta ogni punto sul dipinto; e quanto la forma lo segue davvero
    giu = np.clip((top - .95 - P[:, 1]) / 1.0, 0, 1) * np.clip((P[:, 2] - .2) / .5, 0, 1) * fermo[:, 0]; forma[:, 0] *= 1 - q.get('stretta', 0) * giu # viso piu' affusolato verso il mento
    return dict(nome=nome, orlo=orlo, q=q, P=P, mira=mira, forma=forma, T=tutto, Q=np.array(Q), chi=chi, uv=uv, v=v, top=top)


def ciocche(t, Y):
    """chiaro e scuro dei capelli, punto per punto nello spazio: ricci corti, o fili lunghi tirati verso la nuca"""
    if t['q']['corti']: return np.clip(.5 + .24 * T.rumore3(Y * [1, 1, .55], .16, 9, 3) + .12 * T.rumore3(Y * [1, 1, .4], .035, 4, 2), 0, 1.2)
    d = Y - np.array([0, t['top'] - 1.35, -1.05]); an = np.arctan2(d[:, 0], d[:, 1]); R = np.c_[np.sin(an) * 3, np.cos(an) * 3, np.linalg.norm(d, axis=1) * .18]
    return np.clip(.46 + .13 * T.rumore3(R, .16, 3, 2) + .17 * T.rumore3(R, .028, 8, 2), 0, 1.2)


def immagine(t):
    """i colori della testa: dipinto dove si vede, il resto continuato con i suoi toni e la grana di una foto; capelli a ciocche."""
    L, q, v, chi = T.L, t['q'], t['v'], t['chi']; Ti = T.tri(t['Q']); I, B, _ = T.raster(t['uv'] * L, Ti, L, L, oltre=.35); ok = I >= 0
    dentro = lambda a: (a[chi[Ti[I[ok]]]] * B[ok][..., None]).sum(1)
    M, nn = t['mira'], T.normali(t['mira'], t['T']); X, n = dentro(M), dentro(nn); lato = X[:, 0] > 0; n[lato, 0] *= -1; X[:, 0] = -np.sqrt(X[:, 0] ** 2 + .055 ** 2) # una vista sola: l'altro lato e' lo specchio; la mezzeria si prende un filo di lato, dove il dipinto non e' ancora il profilo
    xy, z = v.pixel(M); _, _, Zb = T.raster(xy, t['T'], 1000, 1000, z); c, fid = v.colore(X, n, Zb); px, _ = v.pixel(X); Yv = t['top'] - X[:, 1]; alto = np.clip((1.62 - Yv) / .15, 0, 1) * np.clip((Yv - .35) / .1, 0, 1); fid = fid * (1 - alto * (1 - np.clip((np.abs(X[:, 0]) - .085) / .07, 0, 1))); fid = fid * np.clip((np.abs(X[:, 0]) - .075) / .05, 0, 1) # sopra la punta del naso la mezzeria del dipinto e' gia' l'altro sopracciglio: si continua dai lati
    orec = dentro(t['orecchio'][:, None].astype('f4'))[:, 0]; pelo = dentro_a(q['capelli'], px + T.rumore3(X, .12, 5, 2)[:, None] * 5)
    def im(a): o = np.zeros((L, L) + a.shape[1:], 'f4'); o[ok] = a; return o
    C, W, H, E = im(c), im(fid), im(pelo), im(orec); H = cv2.GaussianBlur(H, (0, 0), 2.2) * np.clip(1.2 - E * 1.6, 0, 1)
    def continua(peso): # i toni vicini, da fini a larghi
        o, w = C * peso[..., None], peso.copy()
        for s in (4, 12, 30, 70, 160): b = cv2.GaussianBlur(w, (0, 0), s); a = cv2.GaussianBlur(o, (0, 0), s) / (b[..., None] + 1e-5); k = np.clip(1 - w, 0, 1) * np.clip(b * 6, 0, 1); o += a * k[..., None]; w += k
        return o / (w[..., None] + 1e-5)
    pelle = continua(W * (H < .1)); W = cv2.GaussianBlur(W, (0, 0), 3)
    f = cv2.imread(FOTO + q['foto'])[..., ::-1].astype('f4'); S = f.shape[0]; y0, x0 = int(T.UY * S), int(T.UX * S); f = f[y0:y0 + int(S / T.UK), x0:]; f = cv2.resize(np.transpose(f, (1, 0, 2)), (L, int(f.shape[1] * L / f.shape[0])), interpolation=cv2.INTER_AREA); foto = np.full((L, L, 3), 160, 'f4'); h = min(L, f.shape[0]); foto[:h] = f[:h]
    g = foto @ np.array([.3, .59, .11], 'f4'); grana = np.clip(g / (cv2.GaussianBlur(g, (0, 0), 9) + 1), .6, 1.35); grana = 1 + (grana - 1) * 1.15
    g = pelle @ np.array([.3, .59, .11], 'f4'); largo = cv2.GaussianBlur(g, (0, 0), 14); pelle = pelle * (np.clip(np.median(g[ok & (H < .1)]) * 1.12 / (largo + 20), 1, 2.2) ** q['spiana'])[..., None] # le ombre larghe del dipinto le rifa' la luce del gioco
    pelle = pelle * grana[..., None] * np.array(q.get('caldo', (1, 1, 1)), 'f4')
    segno = ciocche(t, dentro(t['forma']))
    scuro, chiaro = np.array(q.get('toni', ((38, 33, 29), (138, 126, 112))), 'f4'); ciocca = im(scuro + (chiaro - scuro) * segno[:, None]); toni = C * W[..., None] + ciocca * (1 - W[..., None]); k = (.62 if q['corti'] else .55) * W[..., None]; peli = ciocca * (1 - k) + toni * k
    o = pelle * q.get('luce', 1); g = (o @ np.array([.3, .59, .11], 'f4'))[..., None]; o = o * np.where(g > 150, 150 + (g - 150) * .45, g) / (g + 1e-3); o = o * (1 - np.clip((g - 150) / 90, 0, 1) * np.array([-.02, .05, .14], 'f4'))
    g = (o @ np.array([.3, .59, .11], 'f4'))[..., None]; k = np.clip((85 - g) / 55, 0, 1) * .7; o = o * (1 - k) + g * np.array([1.12, .97, .86], 'f4') * k # gli scuri del dipinto, ingranditi, diventavano rossi
    # verso il collo si torna alla pelle del corpo, o si vede la riga
    c = cv2.resize(np.array(Image.open(f'{QUADRI}pelle/{t["nome"]}.webp').convert('RGB')), (2048, 2048)).astype('f4') * np.array(q.get('tinta', (1, 1, 1)), 'f4'); y0, x0 = int(T.UY * 2048), int(T.UX * 2048); c = np.transpose(c[y0:y0 + int(2048 / T.UK), x0:], (1, 0, 2)); c = cv2.resize(c, (L, int(c.shape[0] * L / c.shape[1]))); corpo = np.zeros_like(o); corpo[:len(c)] = c[:L]
    k = cv2.GaussianBlur(im(np.clip(1.15 - cKDTree(t['forma'][t['orlo']]).query(dentro(t['forma']))[0] / .5, 0, 1).astype('f4')), (0, 0), 4)[..., None]; o = o * (1 - k) + corpo * k; H = H * np.clip(1 - 1.6 * k[..., 0], 0, 1)
    o = o * (1 - H[..., None]) + peli * H[..., None]
    # iride e bianco degli occhi, e il quadro delle ciocche lunghe
    Yy, Xx = np.mgrid[0:L, 0:L].astype('f4'); r = np.hypot(Xx - OX, Yy - OY) / OR; a = np.arctan2(Yy - OY, Xx - OX); oc = np.repeat((196 - 70 * np.clip(r - .3, 0, 1))[..., None], 3, 2) * np.array([1, .95, .89], 'f4'); ir = np.array(q['iride'], 'f4') * (.75 + .35 * np.sin(a * 23 + 3 * np.sin(a * 7)) * np.clip(r / .3, 0, 1) + .5 * np.clip(r / .38, 0, 1))[..., None]
    k = np.clip((.44 - r) / .03, 0, 1)[..., None]; oc = oc * (1 - k) + ir * k; k = np.exp(-((r - .43) / .035) ** 2)[..., None]; oc *= 1 - .65 * k; k = np.clip((.17 - r) / .03, 0, 1)[..., None]; oc = oc * (1 - k) + 8 * k; oc *= np.clip(.62 + (Yy - OY + OR * .55) / OR * .7, .3, 1)[..., None]; k = np.clip((.075 - np.hypot(Xx - OX + 9, Yy - OY + 14) / OR) / .03, 0, 1)[..., None]; oc = oc * (1 - k) + 225 * k
    m = (np.abs(Xx - OX) < OR + 14) & (np.abs(Yy - OY) < OR + 14); o[m] = oc[m]
    if not q['corti']:
        X_ = np.c_[np.sin(np.arange(700) / 700 * 6.2832) * 1.2, np.cos(np.arange(700) / 700 * 6.2832) * 1.2]; y_ = np.arange(400); R = np.c_[np.repeat(X_[None], 400, 0).reshape(-1, 2), np.repeat(y_ * .0011, 700)]; sg = np.clip(.42 + .20 * T.rumore3(R, .15, 3, 2) + .16 * T.rumore3(R, .03, 8, 2), 0, 1.2).reshape(400, 700); o[620:1020, 0:700] = (scuro + (chiaro - scuro) * sg[..., None]) * np.linspace(1, .62, 400)[:, None, None]
    return np.clip(o, 0, 255), ok, dict(H=H, W=W, C=C)


def dimezza(Q, *A):
    """ogni quadretto in quattro; A = valori per punto, si portano dietro la media"""
    A = [list(a) for a in A]; di = {}
    def mezzo(*i):
        k = tuple(sorted(i))
        if k not in di: di[k] = len(A[0]); [a.append(np.mean([a[j] for j in i], 0)) for a in A]
        return di[k]
    F = []
    for a, b, c, d in Q: ab, bc, cd, da, m = mezzo(a, b), mezzo(b, c), mezzo(c, d), mezzo(d, a), mezzo(a, b, c, d); F += [[a, ab, m, da], [ab, b, bc, m], [m, bc, c, cd], [da, m, cd, d]]
    return np.array(F), *[np.array(a) for a in A]


def monta(nome):
    t = fa(nome); q = t['q']; P = t['P']; chi = t['chi']; top = t['top']; o = np.zeros(len(P))
    for l in 'lr': i, d = U.forma(f'ears/{l}-ear-scale-incr'); o[i] = np.maximum(o[i], np.clip(np.linalg.norm(d, axis=1) / .03, 0, 1)) # orecchie: i punti che le loro forme spostano
    t['orecchio'] = o; quadro, ok, x = immagine(t); H = x['H']; X = t['forma'][chi]; n = T.normali(t['forma'], t['T'])[chi]; W = U.pesi16()[chi]; uv = t['uv']; B = P[chi]
    h = T.campiona(cv2.GaussianBlur(H, (0, 0), 7), uv * T.L); h = np.clip((h - .5) / .45, 0, 1) * (o[chi] < .3)
    # la calotta dei capelli: la stessa pelle, piu' fitta e alzata; al bordo rientra nella testa, quindi l'attaccatura e' quella dipinta
    C = [f for f in t['Q'] if h[f].max() > .02]; resto = [f for f in t['Q'] if h[f].min() < .9]
    Cq, Xc, nc, Wc, uc, hc = dimezza(C, X, n, W, uv, h); u = np.unique(Cq); m = np.full(len(Xc), -1); m[u] = np.arange(len(u)); Cq = m[Cq]; Xc, nc, Wc, uc, hc = Xc[u], nc[u], Wc[u], uc[u], hc[u]
    nc /= np.linalg.norm(nc, axis=1)[:, None]; sg = ciocche(t, Xc); alto = np.clip((Xc[:, 1] - top + 1.5) / 1.1, 0, 1)
    if q['corti']: s_ = (.030 + .085 * alto) * hc * (.70 + .60 * sg) - .018
    else: s_ = (.055 + .085 * alto) * hc * (.80 + .45 * sg) - .018
    Xc = Xc + nc * s_[:, None]
    pz = [(X, W, uv, [list(f) for f in resto]), (Xc, Wc, uc, [list(f) for f in Cq])]
    # occhi: la mezza sfera davanti
    D = T.tira(t['v'].S, t['v'].V, np.array([U.giunto(P, 'eye.L'), U.giunto(P, 'eye.R')])) * q['forma']; te = np.eye(16)[N.O16['testa']]
    for l, d in zip('LR', D):
        c = U.giunto(P, 'eye.' + l) + d; e, g = np.meshgrid(np.linspace(0, 1.45, 8), np.linspace(0, 2 * np.pi, 17), indexing='ij'); v = np.c_[(np.sin(e) * np.cos(g)).ravel(), (np.sin(e) * np.sin(g)).ravel(), np.cos(e).ravel()]
        pz.append((c + v * .171, np.tile(te, (len(v), 1)), np.c_[(OX + v[:, 0] * OR) / T.L, (OY - v[:, 1] * OR) / T.L], [[i * 17 + j, (i + 1) * 17 + j, (i + 1) * 17 + j + 1, i * 17 + j + 1] for i in range(7) for j in range(16)]))
    if not q['corti']: # la chioma dietro: una massa sola che scende dalla nuca
        yy = np.linspace(0, 1, 15); an = np.linspace(0, 2 * np.pi, 41); y = top - .95 - 2.75 * yy; dietro = np.array([P[:T.CORPO_N][(np.abs(P[:T.CORPO_N, 1] - v) < .12) & (np.abs(P[:T.CORPO_N, 0]) < .25), 2].min() for v in y]); dietro = np.convolve(np.pad(dietro, 2, 'edge'), np.ones(5) / 5, 'valid')
        lar = np.interp(yy, [0, .2, .5, .8, 1], [.34, .68, .60, .42, .10]); sp = np.interp(yy, [0, .2, .5, .8, 1], [.16, .27, .25, .17, .05]); c, s = np.cos(an), np.sin(an); R = T.rumore3(np.c_[c * 1.2, s * 1.2, an * 0], .15, 3, 2); R[-1] = R[0]; r = 1 + .10 * R
        X_ = np.array([[(l * si * k + .05 * np.sin(j * 5), v, z + .16 * (1 - j) ** 3 - .05 + sz * co * k - sz * .45) for co, si, k in zip(c, s, r)] for l, sz, v, z, j in zip(lar, sp, y, dietro, yy)]).reshape(-1, 3); b = np.repeat(np.clip((yy - .45) / .5, 0, .85), 41)[:, None]
        pz.append((X_, te * (1 - b) + np.eye(16)[N.O16['busto']] * b, np.c_[np.tile(np.linspace(1, 699, 41), 15), np.repeat(622 + 396 * yy, 41)] / T.L, [[i * 41 + j, i * 41 + j + 1, (i + 1) * 41 + j + 1, (i + 1) * 41 + j] for i in range(14) for j in range(40)]))
    k = np.cumsum([0] + [len(p[0]) for p in pz]); t.update(X=np.concatenate([p[0] for p in pz]), W=np.concatenate([p[1] for p in pz]), uv=np.concatenate([p[2] for p in pz]), F=[[v + a for v in f] for p, a in zip(pz, k) for f in p[3]], quadro=quadro); return t


def pezzo(nome):
    """il pezzo da esportare: ogni punto legato al punto di corpo piu' vicino di quella razza"""
    t = monta(nome); q = t['q']; B, _ = corpi.fai(q['razza'], 'f' if q['donna'] else 'm'); P = t['P'][:T.CORPO_N]; P0 = U.proporzioni(U.corpo(q['donna']), None); su, giu = P[:, 1].max(), P[:, 1].min(); k = 1 / (su - giu)
    i = np.where(U.pesi16()[:T.CORPO_N, N.O16['testa']] > .3)[0]; i = i[cKDTree(P[i]).query(t['X'])[1]]; s = np.array([abs(B[N.S[a][0]][j] - B[N.S[a][1]][j]) / N.S[a][2] for j, a in enumerate('xyz')])
    # triangoli del collo che sparirebbero con la testa del corpo pur stando sotto il suo orlo: li ridisegna il pezzo, col colore dell'orlo
    via = set(t['chi'].tolist()); b = open(QUADRI + 'pezzi/corpo.bin', 'rb').read(); n = int.from_bytes(b[:4], 'little'); h = json.loads(b[4:4 + n]); o = 4 + n + h['p'] * 18; di = np.frombuffer(b, '<u2', h['n'], o); uu = np.frombuffer(b, '<u2', h['n'] * 2, o + h['n'] * 2).reshape(-1, 2) / 65535; Tc = np.frombuffer(b, '<u2', h['t'] * 3, o + h['n'] * 6).reshape(-1, 3); primo = {}
    for k_, c in enumerate(t['chi']): primo.setdefault(int(c), k_)
    X, uv, Q = t['X'], t['uv'], list(t['F']); W_ = t['W']
    for f in Tc:
        if all(int(di[v]) in via for v in f) and not (uu[f, 0] > T.UX).all():
            k_ = [primo[int(di[v])] for v in f]; Q.append([len(X), len(X) + 1, len(X) + 2]); X = np.r_[X, X[k_]]; W_ = np.r_[W_, W_[k_]]; uv = np.r_[uv, np.repeat(uv[k_[:1]], 3, 0)]
    i = np.where(U.pesi16()[:T.CORPO_N, N.O16['testa']] > .3)[0]; i = i[cKDTree(P[i]).query(X)[1]]
    # i punti divisi solo per l'immagine tornano uno: la luce non deve vedere la cucitura
    _, uno, a = np.unique(np.round(X, 5), axis=0, return_index=True, return_inverse=True); a = a.ravel()
    return dict(R=np.repeat(i[uno][:, None], 3, 1), W=np.tile([1., 0, 0], (len(uno), 1)), O=(X[uno] - P[i[uno]]) * k / s, S=N.S, togli=(set(t['chi'].tolist()) | set(np.where((P[:, 1] > t['top'] - 2.25) & (U.pesi16()[:T.CORPO_N, N.O16['testa']] > .9))[0].tolist())), UV=np.c_[uv[:, 0], 1 - uv[:, 1]], F=[[(int(a[v]), v) for v in f] for f in Q], foto=None, pesi=W_[uno], quadro=np.uint8(t['quadro']))


PEZZI = {'testa_' + n: (lambda n=n: pezzo(n), T.L) for n in TESTE}

if __name__ == '__main__':
    for nome in sys.argv[1:]:
        t = monta(nome); print(nome, len(T.tri(t['F'])), 'triangoli'); cv2.imwrite(f'/tmp/v/{nome}_q.png', np.uint8(t['quadro'])[..., ::-1]); X, uv, Ti = t['X'], t['uv'], T.tri(t['F']); n_ = T.normali(X, Ti); _, a = np.unique(np.round(X, 5), axis=0, return_inverse=True); a = a.ravel(); s = np.zeros((a.max() + 1, 3)); np.add.at(s, a, n_); n_ = s[a]; n_ /= np.linalg.norm(n_, axis=1)[:, None] + 1e-9; fr = []
        for az, el in ((0, 0), (-38, 5), (38, 15), (-90, 0), (-150, 10)):
            r = T.camera(az, el); g = (X - t['v'].C) @ r.T; s = 230; I, B, _ = T.raster(np.c_[350 + g[:, 0] * s, 350 - g[:, 1] * s], Ti, 700, 700, g[:, 2]); k = Ti[I]; u = (uv[k] * B[..., None]).sum(2) * T.L; c = cv2.remap(np.float32(t['quadro']), np.float32(u[..., 0]), np.float32(u[..., 1]), cv2.INTER_LINEAR); nn = (n_[k] * B[..., None]).sum(2); l = .55 + .6 * np.clip(nn @ np.array([.25, .6, .75]), 0, 1); c = c * l[..., None]; c[I < 0] = 50; fr.append(c)
        cv2.imwrite(f'/tmp/v/{nome}_v.png', np.uint8(np.clip(np.hstack(fr), 0, 255))[..., ::-1])
