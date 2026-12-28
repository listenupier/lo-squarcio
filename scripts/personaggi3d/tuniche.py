"""quello che si porta sopra la tunica: stole ricamate, collo alto, catene, talismani, campanelle. Tutto segue la superficie della tunica e si muove con lei."""
import cv2
import numpy as np
from scipy.spatial import cKDTree
import nostri as N
import pezzi as Z
from immagini import rumore

J, O16 = N.J, N.O16


def _tunica():
    P, M, X = [], [], N.U.pesi16()
    for n in ('saio', 'cappuccio_giu'):
        p = Z.leggi(Z.PEZZI[n][0]); s = [abs(N.RIF[p['S'][a][0]][i] - N.RIF[p['S'][a][1]][i]) / p['S'][a][2] if a in p['S'] else 1 for i, a in enumerate('xyz')]; Q = (N.RIF[p['R']] * p['W'][:, :, None]).sum(1) + p['O'] * s; W = (X[p['R']] * p['W'][:, :, None]).sum(1).clip(0); a, _, T = Z.triangoli(p); T = a[T]
        if n == 'cappuccio_giu': T = T[(Q[T][:, :, 2] > 0).all(1)] # del cappuccio serve solo la mantellina davanti
        r = np.random.default_rng(1).dirichlet([1, 1, 1], (len(T), 22))
        for k in range(22): P.append((Q[T] * r[:, k][:, :, None]).sum(1)); M.append((W[T] * r[:, k][:, :, None]).sum(1))
    P, M = np.concatenate(P), np.concatenate(M); braccia = M[:, [O16[n] for n in ('braccioD', 'braccioS', 'avambD', 'avambS', 'manoD', 'manoS')]].sum(1) < .35; return P[braccia], M[braccia] / M[braccia].sum(1, keepdims=True)


STOFFA, PESI = _tunica(); ALB2 = cKDTree(STOFFA[STOFFA[:, 2] > .1][:, :2]); DAV = STOFFA[STOFFA[:, 2] > .1]; ALB = cKDTree(STOFFA)


def finisci(P, UV, F, im, giu=None):
    """pesi copiati dalla tunica sotto; quello che pende puo' avere i pesi di un punto piu' alto"""
    d, i = ALB.query(P if giu is None else giu, k=6); w = 1 / (d + .05); w /= w.sum(1, keepdims=True); q = (PESI[i] * w[:, :, None]).sum(1)
    return N.lega(P, UV, F, N.U.pesi16()[:13380][:, [O16[n] for n in ('busto', 'bacino', 'cosciaD', 'cosciaS', 'gambaD', 'gambaS')]].sum(1) > .8, q, im)


def davanti(x, y, aria=.08, r=.17):
    k = ALB2.query_ball_point([x, y], r); return DAV[k][:, 2].max() + aria if k else None


def runa(im, cx, cy, s, g, col):
    """segni inventati: stanghette, archi e punti"""
    c = lambda x, y: (int(cx + x * s), int(cy + y * s)); cv2.line(im, c(0, -1), c(0, 1), col, 3, cv2.LINE_AA)
    for _ in range(g.integers(2, 4)):
        y, l, d = g.uniform(-.8, .5), g.uniform(.4, .8) * g.choice([-1, 1]), g.uniform(-.1, .5)
        if g.random() < .6: cv2.line(im, c(0, y), c(l, y + d), col, 3, cv2.LINE_AA)
        else: cv2.ellipse(im, c(l * .5, y + .2), (int(s * .38), int(s * .38)), 0, int(g.integers(0, 180)), int(g.integers(200, 340)), col, 3, cv2.LINE_AA)
    if g.random() < .5: cv2.circle(im, c(g.choice([-.6, .6]), .85), 3, col, -1, cv2.LINE_AA)


def stola_im(modo):
    H, L = 1024, 256; im = np.uint8(cv2.resize(N.stoffa(1024, 0, 2, 40), (L, H), interpolation=cv2.INTER_AREA)); im = np.uint8(np.clip(im * (1.15 if modo == 'rune' else .32), 0, 255)); oro = (206, 164, 82) if modo == 'rune' else (255, 128, 34); g = np.random.default_rng(6 if modo == 'rune' else 9)
    if modo == 'rune':
        for x in (14, L - 14): cv2.line(im, (x, 0), (x, H), oro, 5, cv2.LINE_AA)
        for x in (26, L - 26): cv2.line(im, (x, 0), (x, H), oro, 2, cv2.LINE_AA)
        for y in range(70, 850, 118): runa(im, L // 2, y, 38, g, oro)
        for y in (890, 990): cv2.line(im, (0, y), (L, y), oro, 5, cv2.LINE_AA)
        for x in range(20, L, 36): cv2.polylines(im, [np.array([[x, 940 - 26], [x + 16, 940], [x, 940 + 26], [x - 16, 940]])], True, oro, 3, cv2.LINE_AA)
    else: # crepe accese: rami che salgono
        lu = np.zeros((H, L), 'u1')
        def ramo(x, y, a, l, sp):
            while l > 0 and 0 < y < H: x2, y2 = x + np.sin(a) * 22, y - np.cos(a) * 22; cv2.line(lu, (int(x), int(y)), (int(x2), int(y2)), 255, max(1, int(sp)), cv2.LINE_AA); x, y, l = x2, y2, l - 22; a = a * .8 + g.normal(0, .38) - (x - L / 2) / L * .5; sp *= .97; (g.random() < .16 and sp > 1.6) and ramo(x, y, a + g.choice([-.9, .9]), l * .35, sp * .6)
        for x in (70, 180): ramo(x, H - 4, 0, 980, 7)
        al = cv2.GaussianBlur(lu, (0, 0), 9)[..., None] / 255.; n = lu[..., None] / 255.; im = np.uint8(np.clip(im * (1 - n) + al * 2.0 * np.array([150, 46, 10]) + n * np.array([255, 176, 84]), 0, 255)); im = np.dstack([im, np.uint8(np.clip(cv2.dilate(lu, np.ones((9, 9))).astype('f4') + al[..., 0] * 160, 0, 255))])
    return cv2.resize(im, (512, 512), interpolation=cv2.INTER_AREA)


def stola(modo):
    """due strisce che scendono dal collo sul davanti, fin sotto il ginocchio"""
    pz = []; su, giu = J['testa'][1] - .50, J['gambaS'][1] - .55; R, C = 34, 5
    for s in (1, -1):
        G = np.zeros((R, C, 3)); W = np.zeros((R, C, 2))
        for i in range(R):
            r = i / (R - 1); y = su + (giu - su) * r; dentro = np.interp(r, [0, .12, .3, 1], [.62, .34, .20, .26]); largo = np.interp(r, [0, .3, 1], [.42, .50, .62])
            for j in range(C): x = s * (dentro + largo * j / (C - 1)); z = davanti(x, y, .15, .24); G[i, j] = [x, y, np.nan if z is None else z]; W[i, j] = [j / (C - 1), 1 - r]
        for j in range(C): z = G[:, j, 2]; b = np.isnan(z); z[b] = np.interp(np.where(b)[0], np.where(~b)[0], z[~b])
        for _ in range(3): Q = np.pad(G[..., 2], 1, mode='edge'); G[..., 2] = np.maximum(G[..., 2], (Q[:-2, 1:-1] + Q[2:, 1:-1] + Q[1:-1, :-2] + Q[1:-1, 2:]) / 4)
        p, uv, F = N.griglia(G, W); pz.append((p, uv, F if s > 0 else [f[::-1] for f in F]))
    P, UV, F = N.unisci(pz); z = finisci(P, UV, F, stola_im(modo)); M = N.U.pesi16()[:13380][:, [O16[n] for n in ('busto', 'bacino', 'cosciaD', 'cosciaS', 'gambaD', 'gambaS')]].sum(1) > .8
    for s in (1, -1): # ogni striscia si lega alla sua gamba, mai all'altra
        q = np.where(P[:, 0] * s > 0)[0]; k = N.lega(P[q], UV, F, M & (N.PELLE[:, 0] * s > .25) & (N.N_PELLE[:, 2] > .35)); m = STOFFA[:, 0] * s > .15; d, i = cKDTree(STOFFA[m]).query(P[q], k=12); w = 1 / (d + .1); w /= w.sum(1, keepdims=True)
        for c in 'RWO': z[c][q] = k[c]
        z['pesi'][q] = (PESI[m][i] * w[:, :, None]).sum(1)
    return z


def collo_alto():
    """colletto rigido, alto dietro la nuca e aperto davanti"""
    n, R = 30, 5; G = np.zeros((R, n, 3)); W = np.zeros((R, n, 2)); y0 = J['testa'][1] - .72
    for j in range(n):
        a = np.interp(j, [0, n - 1], [.42, 2 * np.pi - .42]); alto = 1.45 * (.40 + .60 * np.sin(a / 2) ** 1.6)
        for i in range(R): r = i / (R - 1); rag = .86 + .10 * r + .30 * r * r; G[i, j] = [np.sin(a) * rag, y0 + alto * r + .10 * np.sin(j * 1.05) ** 8 * r, .10 + np.cos(a) * rag * .92 - .12 * r]; W[i, j] = [j / (n - 1), r]
    fuori = N.griglia(G, W * [1, .5]); D = G.copy(); D[..., [0, 2]] *= .965; dentro = N.griglia(D, W * [1, .5] + [0, .5]); im = N.stoffa(512, 0, 9, 52).astype('f4'); im[:256] *= np.array([1.25, .62, .45]); im[256:] *= .62; im[256:272] = [190, 120, 52]; im[:14] = [190, 120, 52]
    P, UV, F = N.unisci([fuori, (dentro[0], dentro[1], [f[::-1] for f in dentro[2]])]); q = np.zeros((len(P), 16)); q[:, O16['busto']] = 1; return N.lega(P, UV, F, N.U.pesi16()[:13380][:, O16['busto']] > .6, q, np.uint8(np.clip(im, 0, 255)))


def catena_im():
    H, L = 64, 512; h = np.zeros((H, L), 'f4'); al = np.zeros((H, L), 'u1')
    for k in range(17): # maglie di fronte e di taglio, alternate
        x = int((k + .5) * L / 16)
        if k % 2: cv2.line(h, (x - 24, 32), (x + 24, 32), 1., 11, cv2.LINE_AA); cv2.line(al, (x - 24, 32), (x + 24, 32), 255, 13)
        else: cv2.ellipse(h, (x, 32), (24, 17), 0, 0, 360, .8, 9, cv2.LINE_AA); cv2.ellipse(al, (x, 32), (24, 17), 0, 0, 360, 255, 11)
    im = N.rilievo(cv2.GaussianBlur(h, (0, 0), 1.5), np.full((H, L, 3), 118, 'f4') * np.array([1, .96, .90]), 1.7); return np.dstack([np.uint8(np.clip(im, 0, 255)), al])


def catene():
    """due catene incrociate sul petto, un giro in vita e un pendente"""
    pz = []; c = np.array([0, J['busto'][1] + 1.0, .1]); tr = STOFFA[(STOFFA[:, 1] > J['bacino'][1] - .8)]; n = 44; T = np.linspace(0, 2 * np.pi, n, endpoint=False); vita = np.array([0, J['bacino'][1] + .42, .1])
    for cen, asse, f in ((c, [.62, .78, 0], [.78, -.62, 0]), (c, [-.62, .78, 0], [-.78, -.62, 0]), (vita, [0.10, .99, 0], [.99, -.10, 0])):
        asse, f = np.array(asse) / np.linalg.norm(asse), np.array(f) / np.linalg.norm(f); G = np.zeros((2, n, 3)); d3 = np.array([0, 0, 1.]); v = tr - cen; pd = np.abs(v @ asse) < .22; v = v[pd]; a = np.arctan2(v @ d3, v @ f)
        rag = np.array([np.linalg.norm(v[np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .14] - np.outer(v[np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .14] @ asse, asse), axis=1).max(initial=0) for t in T]); rag[rag == 0] = rag[rag > 0].mean()
        for _ in range(2): rag = np.maximum(rag, (np.roll(rag, 1) + np.roll(rag, -1)) / 2)
        for j, t in enumerate(T):
            for i in (0, 1): G[i, j] = cen + (f * np.cos(t) + d3 * np.sin(t)) * (rag[j] + .16) + asse * (i - .5) * .26
        p, uv, F = N.griglia(G, np.array([[[j / n * 1., i * .124 + .002] for j in range(n)] for i in (0, 1)]), True); uv[:, 0] = np.clip(uv[:, 0], 0, 1); pz.append((p, uv, F))
    z = davanti(0, J['busto'][1] + .55) or 1.2; o = np.array([0, J['busto'][1] + .55, z + .08]); T = np.linspace(0, 2 * np.pi, 14, endpoint=False); G = np.array([[o + [np.cos(t) * r, np.sin(t) * r, b] for t in T] for r, b in ((.26, 0), (.24, .06), (.13, .07), (.0, .10))]); W = np.array([[[.5 + np.cos(t) * r * 1.7, .6 + np.sin(t) * r * 1.35] for t in T] for r in (.26, .24, .13, 0)]); p, w, F = N.griglia(G, W, True); w = np.array([W.reshape(-1, 2)[(k // 15) * 14 + (k % 15) % 14] for k in range(len(w))]); pz.append((p, w, [f[::-1] for f in F]))
    im = np.zeros((512, 512, 4), 'u1'); im[448:] = catena_im(); Y, X = np.mgrid[0:512, 0:512]; q = np.hypot((X - 256) / 1.7, (Y - 205) / 1.35) / 512; o = q < .30; r = N.rilievo(np.where((q > .125) & (q < .25), 1., .3).astype('f4'), np.full((512, 512, 3), 112, 'f4') * np.array([1, .95, .86]), 1.4); r[q < .125] = np.array([96, 34, 118]) * (1.5 - 6 * q[q < .125])[:, None]; im[o] = np.dstack([np.uint8(np.clip(r, 0, 255)), np.full((512, 512), 255, 'u1')])[o]
    return finisci(*N.unisci(pz), im)


def cordone(y0, raggio=.085, dietro=0.):
    """una corda attorno alla vita, sopra la tunica: torna i pezzi e il raggio per ogni angolo"""
    v = STOFFA[np.abs(STOFFA[:, 1] - y0) < .16]; c = np.array([0, y0, (v[:, 2].max() + v[:, 2].min()) / 2]); a = np.arctan2(v[:, 0], v[:, 2] - c[2]); n = 40; T = np.linspace(0, 2 * np.pi, n, endpoint=False); r = np.array([np.linalg.norm((v - c)[np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .16][:, [0, 2]], axis=1).max(initial=.9) for t in T])
    for _ in range(2): r = np.maximum(r, (np.roll(r, 1) + np.roll(r, -1)) / 2)
    r = r - dietro * np.clip(-np.cos(T) * 2 - .2, 0, 1) # sotto un mantello la corda dietro sparisce
    d = np.c_[np.sin(T), 0 * T, np.cos(T)]; m = 6; A = np.linspace(0, 2 * np.pi, m, endpoint=False); G = np.array([[c + d[j] * (r[j] + .05 + np.cos(b) * raggio) + [0, np.sin(b) * raggio, 0] for j in range(n)] for b in np.r_[A, 0]]); W = np.array([[[j / n, .02 + i / m * .2] for j in range(n)] for i in range(m + 1)])
    return N.griglia(G, W, True), lambda t: c + np.array([np.sin(t), 0, np.cos(t)]) * (np.interp(t % (2 * np.pi), np.r_[T, 2 * np.pi], np.r_[r, r[0]]) + .10)


def appesi(modo):
    y0 = J['bacino'][1] + .50; fune, su = cordone(y0, dietro=.30 if modo == 'campane' else 0); pz = [fune]; alto = [fune[0]]; g = np.random.default_rng(12 if modo == 'ossa' else 5)
    for t in (-1.25, -.85, -.42, .12, .5, .95, 1.4) + ((2.4, 3.6) if modo == 'ossa' else ()):
        a = su(t); l = g.uniform(.35, .95); b = a - [0, l, 0]; z = davanti(b[0], b[1], .12) if b[2] > .3 else None; b[2] = max(b[2], z or b[2]); r = [N.tubo(a, b, .02, .02, 4, (.3, .05, .5, .2))]
        if modo == 'ossa':
            k = g.integers(0, 3)
            if k == 0: r.append(N.tubo(b + [0, .05, 0], b - [0, .52, 0], .06, .085, 7, (.02, .30, .30, .62))); r.append(N.tubo(b - [0, .50, 0], b - [0, .62, 0], .12, .05, 7, (.02, .30, .30, .62)))
            elif k == 1: r.append(N.tubo(b + [0, .02, 0], b - [.05, .60, 0], .085, .008, 7, (.34, .30, .62, .62))) # zanna
            else: r += [N.scatola(b - [0, .2, 0], (.30, .40, .10), (.66, .30, .98, .62), t)]
        else: r += [N.tubo(b + [0, .05, 0], b - [0, .04, 0], .05, .11, 9, (.02, .66, .30, .98)), N.tubo(b - [0, .04, 0], b - [0, .27, 0], .11, .19, 9, (.02, .66, .30, .98)), N.tubo(b - [0, .25, 0], b - [0, .36, 0], .045, .04, 5, (.66, .66, .98, .98))]
        for q in r: pz.append(q); alto.append(np.minimum(q[0], np.inf) * [1, 0, 1] + [0, y0 - .25, 0])
    im = np.zeros((256, 256, 3), 'u1') + 60; y, x = np.mgrid[0:256, 0:256]; im[:] = np.uint8(np.array([112, 86, 56]) * (.75 + .35 * np.sin((x + y * 1.2) / 3.2))[..., None]); R = lambda x0, y0, x1, y1: (slice(int((1 - y1) * 256), int((1 - y0) * 256)), slice(int(x0 * 256), int(x1 * 256))); n = rumore(256, 20, 3)[..., None]
    im[R(.0, .28, .64, .64)] = np.uint8(np.clip((168 + 16 * n) * np.array([1, .92, .76]), 0, 255))[R(.0, .28, .64, .64)]; im[R(.64, .28, 1, .64)] = np.uint8(np.clip((96 + 14 * n) * np.array([1, .72, .48]), 0, 255))[R(.64, .28, 1, .64)]; q = R(.66, .30, .98, .62); cv2.circle(im, ((q[1].start + q[1].stop) // 2, (q[0].start + q[0].stop) // 2), 24, (176, 160, 118), 4, cv2.LINE_AA)
    im[R(.0, .65, 1, 1)] = np.uint8(np.clip((150 + 26 * np.sin(x / 9.)[..., None] + 14 * n) * np.array([1, .80, .46]), 0, 255))[R(.0, .65, 1, 1)]; P, UV, F = N.unisci(pz); return finisci(P, UV, F, im, np.concatenate(alto))


PEZZI = {'stola_rune': (lambda: stola('rune'), 512), 'stola_brace': (lambda: stola('brace'), 512), 'collo_alto': (collo_alto, 256), 'catene': (catene, 512), 'talismani': (lambda: appesi('ossa'), 256), 'campanelle': (lambda: appesi('campane'), 256)}
