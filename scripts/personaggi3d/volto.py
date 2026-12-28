"""il viso dipinto sulla pelle: ombre che si leggono anche da lontano, sopracciglia, barba rasata, ombra dei capelli sulla testa.
   Sopracciglia e attaccatura stanno nell'immagine e non su lamine trasparenti: il bordo seghettato spariva solo da lontanissimo."""
import functools
import cv2
import numpy as np
import umano as U


def stendi(P, valori, lato):
    """valori per punto del corpo -> immagine della pelle (nan fuori); si allarga un poco oltre i tagli"""
    _, VT, F, G = U.base(); im = np.full((lato, lato, valori.shape[1]), np.nan, 'f4')
    for f, g in zip(F, G):
        if g != 'body': continue
        for t in ((0, 1, 2), (0, 2, 3)):
            uv = np.array([[VT[f[k][1]][0] * lato, (1 - VT[f[k][1]][1]) * lato] for k in t]); p = valori[[f[k][0] for k in t]]
            x0, y0 = np.maximum(np.floor(uv.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(uv.max(0)).astype(int) + 1, lato)
            if x1 <= x0 or y1 <= y0: continue
            X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); a, b, c = uv; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9: continue
            v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; ok = (v > -.15) & (w > -.15) & (v + w < 1.15)
            im[y0:y1, x0:x1][ok] = (p[0] + v[..., None] * (p[1] - p[0]) + w[..., None] * (p[2] - p[0]))[ok]
    return im


@functools.lru_cache(None)
def mappa(donna, lato):
    """per ogni punto dell'immagine: x, y, z sul corpo e quanto e' incavato (piccole e grandi pieghe)"""
    P = U.corpo(donna, .7, .5)[:13380]; F = np.array([[c[0] for c in f] for f, g in zip(U.base()[2], U.base()[3]) if g == 'body']); n = np.zeros_like(P); m = np.cross(P[F[:, 2]] - P[F[:, 0]], P[F[:, 3]] - P[F[:, 1]])
    for k in range(4): np.add.at(n, F[:, k], m)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; S = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]; S = np.r_[S, S[:, ::-1]]; conta = np.bincount(S[:, 0], minlength=len(P))[:, None].clip(1)
    Q, inc = P.copy(), []
    for giri in (3, 14):
        for _ in range(giri): s = np.zeros_like(Q); np.add.at(s, S[:, 0], Q[S[:, 1]]); Q = .5 * Q + .5 * s / conta
        inc.append(((Q - P) * n).sum(1))
    return stendi(P, np.c_[P, inc[0], inc[1]].astype('f4'), lato)


def dipingi(a, nome, rumore):
    """a = pelle (0..255, float), nome = 'umano_m'…"""
    lato = a.shape[0]; razza, s = nome.split('_'); donna = s == 'f'; M = np.nan_to_num(mappa(donna, lato), nan=-99.); X, Y, Z, c1, c2 = [M[..., k] for k in range(5)]; dentro = X > -90; x = np.abs(X)
    E = U.giunto(U.corpo(donna, .7, .5), 'eye.L'); dy = E[1] - 8.22; y = Y - dy; davanti = np.clip((Z - .75) / .35, 0, 1) * dentro * np.clip((y - 6.9) / .2, 0, 1); testa = dentro * np.clip((y - 6.9) / .25, 0, 1)
    g = lambda cx, cy, sx, sy, gr=0.: np.exp(-.5 * ((((x - cx) * np.cos(np.radians(gr)) + (y - cy) * np.sin(np.radians(gr))) / sx) ** 2 + ((-(x - cx) * np.sin(np.radians(gr)) + (y - cy) * np.cos(np.radians(gr))) / sy) ** 2)) * davanti
    def scurisci(q, forza, tinta=(.64, .50, .45)): nonlocal a; q = np.clip(q * forza, 0, 1)[..., None]; a = a * (1 - q + q * np.array(tinta, 'f4'))
    def schiara(q, forza, tinta=(1.24, 1.20, 1.16)): scurisci(q, forza, tinta)
    duro = .72 if donna else 1.
    # pieghe e rilievi veri della forma
    k = np.where(dentro, np.clip(c1 * 16, -.5, 1) * .55 + np.clip(c2 * 5, -.6, 1) * .5, 0); k = cv2.GaussianBlur(k.astype('f4'), (0, 0), 1.2); scurisci(np.clip(k, 0, 1), .75 * duro); schiara(np.clip(-k, 0, 1), .5)
    # orbite, zigomi, guance scavate, naso
    scurisci(g(.30, 8.27, .19, .10), .42 * duro, (.50, .37, .33)); scurisci(g(.27, 8.06, .13, .035, -10), .30 * duro); scurisci(g(.62, 7.72, .10, .30, 22), .55 * duro); scurisci(g(.70, 8.35, .10, .22), .35 * duro); scurisci(g(.13, 7.86, .035, .05), .35); scurisci(g(0, 7.40, .16, .035), .45 * duro)
    schiara(g(.47, 7.98, .13, .075, 15), .55); schiara(g(0, 8.08, .035, .20), .5); schiara(g(0, 8.62, .30, .12), .3); schiara(g(0, 7.24, .10, .07), .3)
    schiara(g(.02, 7.88, .09, .07), .20, (1.05, .84, .80)) # sangue sotto la pelle
    # labbra spente
    L = np.clip((g(0, 7.565, .17, .075) - .45) * 3, 0, 1); gr = (a @ np.array([.3, .59, .11], 'f4'))[..., None]; a = a * (1 - .6 * L[..., None]) + .6 * L[..., None] * (gr * np.array([1.16, .80, .74] if donna else [1.04, .82, .74], 'f4')); scurisci(np.exp(-.5 * ((y - (7.585 + .02 * np.cos(x * 9))) / .012) ** 2) * np.clip((.17 - x) / .05, 0, 1) * davanti, .7, (.35, .2, .2))
    f = rumore(lato, 400, 21, 1); macchie = rumore(lato, 14, 33, 4)
    # barba rasata
    if not donna and razza not in ('dragonide', 'ferrato'):
        b = np.clip((7.80 - .22 * np.clip(.35 - x, 0, .35) / .35 + .55 * np.clip(x - .45, 0, .5) - y) / .12, 0, 1) * np.clip((y - 6.95) / .22, 0, 1) * np.clip((Z - .45) / .25, 0, 1) * (1 - np.clip(g(0, 7.565, .19, .085) * 1.5, 0, 1)); b = cv2.GaussianBlur(b.astype('f4'), (0, 0), 3); scurisci(b * (.86 + .14 * np.clip(f, -1, 1)), .60 if razza not in ('elfo', 'goliath', 'goblin', 'changeling') else .20 if razza == 'goliath' else .08, (.60, .55, .54))
    # sopracciglia: peli in fila, piu' fitte verso il naso
    t = np.clip((x - .085) / (.50 if donna else .53), 0, 1); riga = (8.375 if donna else 8.335) + (.105 if donna else .11) * np.sin(t * 1.9) - .055 * t ** 2; sp = (.030 if donna else .044) * (1 - .72 * t ** 1.5) * (1.35 if razza in ('nano', 'orco', 'duergar', 'hobgoblin', 'bugbear') else .8 if razza == 'changeling' else 1); peli = .86 + .14 * np.clip(f, -1, 1)
    c = np.clip(1.6 - np.abs(y - riga) / sp, 0, 1) * np.clip((x - .075) / .035, 0, 1) * np.clip((.64 - x) / .06, 0, 1) * davanti * peli
    if razza not in ('dragonide', 'ferrato'): c = c[..., None] * .80; a = a * (1 - c) + c * np.array([96, 88, 82] if razza in ('aasimar', 'changeling') else [38, 28, 23], 'f4')
    # riga delle ciglia: scura attorno all'occhio
    r = np.hypot((x - .305) / .185, (y - 8.205) / .085); scurisci(np.exp(-.5 * ((r - 1.0) / .13) ** 2) * davanti * np.clip((y - 8.14) / .06, .25, 1), .70, (.34, .25, .23))
    # ombra dei capelli, sfumata sull'attaccatura
    alto = 8.93 - .10 * np.clip(x / .4, 0, 1) ** 2 - 1.5 * np.clip(x - .50, 0, .45); capo = np.clip((np.where(Z > .55, y - alto, y - 8.05) + .02 * f) / .30, 0, 1) * dentro * (y > 7.5); capo = np.where((Z < .3) & (y > 7.75), np.maximum(capo, np.clip((y - 7.75) / .2, 0, 1)), capo)
    if razza != 'ferrato': scurisci(capo * (.85 + .15 * np.clip(f, -1, 1)), .80 if razza not in ('orco', 'goliath', 'duergar', 'aasimar', 'goblin', 'changeling') else .35 if razza != 'goliath' else .16, (.34, .28, .26))
    # vita vissuta: sporco e macchie, cicatrici per chi le porta
    scurisci(np.clip(macchie * .5 - .15, 0, 1) * dentro, .22, (.66, .56, .50))
    for (x0, y0, x1, y1) in {'orco_m': [(.12, 8.62, .46, 7.72), (-.55, 7.70, -.22, 7.45)], 'nano_m': [(.20, 8.75, .42, 8.30)], 'goliath_m': [(-.42, 8.70, -.20, 7.95)], 'duergar_m': [(-.10, 8.95, -.38, 8.45), (.50, 8.05, .28, 7.70)], 'hobgoblin_m': [(-.50, 8.20, -.24, 7.55)], 'hobgoblin_f': [(.34, 7.98, .56, 7.62)], 'tiefling_f': [(-.30, 7.95, -.52, 7.72)]}.get(nome, []):
        d = np.array([x1 - x0, y1 - y0]); q = np.clip(((X - x0) * d[0] + (y - y0) * d[1]) / (d @ d), 0, 1); l = np.hypot(X - x0 - q * d[0], y - y0 - q * d[1]) + .006 * f + .02 * (2 * q - 1) ** 4; schiara(np.exp(-.5 * (l / .014) ** 2) * davanti, .8, (1.12, .98, .95)); scurisci(np.exp(-.5 * ((l - .032) / .011) ** 2) * davanti, .55)
    return a
