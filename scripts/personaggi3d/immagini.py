"""le immagini dei pezzi e delle pelli, portate verso i colori spenti e scuri del gioco"""
import os
import cv2
import numpy as np
from PIL import Image
import pezzi as Z
import umano as U
import volto

SISTEMA = Z.PACCHI + 'makehuman_system_assets/skins/'
LISCIO = 'young_caucasian_male2/young_lightskinned_male_diffuse2.png'
MEZZO = 'middleage_caucasian_male/middleage_lightskinned_male_diffuse.png'
DONNA = 'young_caucasian_female/young_lightskinned_female_diffuse.png'
DONNA_M = 'middleage_caucasian_female/middleage_lightskinned_female_diffuse.png'
# file, quanto colore tenere, colore verso cui tirare, quanto, luminosita'
PELLI = {
    'umano_m': (LISCIO, .86, (150, 112, 88), .18, .88), 'umano_f': (DONNA, .86, (165, 124, 100), .15, .92),
    'elfo_m': (LISCIO, .55, (190, 178, 166), .30, .88), 'elfo_f': (DONNA, .55, (196, 178, 164), .30, .90),
    'nano_m': (MEZZO, .85, (158, 112, 90), .30, .86), 'nano_f': (DONNA_M, .82, (168, 122, 98), .25, .90),
    'orco_m': (MEZZO, .30, (100, 108, 88), .55, .60), 'orco_f': (DONNA_M, .30, (108, 114, 94), .52, .64),
    'tiefling_m': (LISCIO, .55, (124, 74, 70), .45, .70), 'tiefling_f': (DONNA, .55, (132, 80, 78), .45, .74),
    'goliath_m': (MEZZO, .22, (128, 131, 138), .60, .54), 'goliath_f': (DONNA_M, .22, (134, 137, 143), .60, .57),
    'aasimar_m': (LISCIO, .34, (190, 184, 184), .45, .68), 'aasimar_f': (DONNA, .34, (194, 186, 186), .45, .70),
    'duergar_m': (MEZZO, .16, (96, 97, 110), .66, .44), 'duergar_f': (DONNA_M, .16, (102, 102, 114), .66, .47),
    'goblin_m': (MEZZO, .30, (108, 110, 78), .68, .60), 'goblin_f': (DONNA_M, .30, (116, 117, 84), .66, .63),
    'hobgoblin_m': (MEZZO, .40, (142, 76, 56), .64, .62), 'hobgoblin_f': (DONNA_M, .40, (148, 82, 62), .62, .66),
    'changeling_m': (LISCIO, .14, (182, 180, 184), .62, .66), 'changeling_f': (DONNA, .14, (186, 183, 188), .62, .68),
    'ferrato_m': (LISCIO, .0, (112, 109, 104), 1., .60), 'ferrato_f': (DONNA, .0, (118, 115, 110), 1., .63),
    'bugbear_m': (MEZZO, .34, (146, 110, 90), .60, .50), 'bugbear_f': (DONNA_M, .34, (150, 114, 94), .58, .54),
    'kenku_m': (MEZZO, .06, (80, 77, 76), .70, .34), 'kenku_f': (DONNA_M, .06, (82, 79, 78), .70, .36),
    'tabaxi_m': (MEZZO, .22, (136, 116, 96), .66, .62), 'tabaxi_f': (DONNA_M, .22, (140, 120, 100), .66, .64),
    'dragonide_m': (MEZZO, .20, (108, 94, 66), .70, .82), 'dragonide_f': (DONNA_M, .20, (108, 94, 66), .70, .84),
}


def salva(im, f, q=84):
    os.makedirs(os.path.dirname(f), exist_ok=True); (im if isinstance(im, Image.Image) else Image.fromarray(im)).save(f, quality=q, method=6)


def luce(a): return (a.astype('f4') @ np.array([.3, .59, .11], 'f4'))


def curva(a, contrasto=1.15, sfondo=70.): return np.clip((a.astype('f4') - sfondo) * contrasto + sfondo, 0, 255)


def tunica(a):
    """dove c'e' la maglia di ferro, via lo stemma"""
    a = a.copy(); a[490:715, 345:545] = a[560:785, 1250:1450]
    g = luce(a); v = np.sqrt(np.maximum(cv2.blur(g * g, (31, 31)) - cv2.blur(g, (31, 31)) ** 2, 0)); m = np.zeros(g.shape, 'f4')
    for x0, x1 in ((150, 730), (1110, 1730)): m[290:940, x0:x1] = v[290:940, x0:x1] > 17
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((41, 41))); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((41, 41)))
    return a, cv2.GaussianBlur(m, (0, 0), 3)[..., None]


def pezzo(n, foto, lato, FUORI):
    a = np.array(Image.open(foto).convert('RGBA')); rgb, al = a[..., :3], a[..., 3]
    if n == 'maglia':
        rgb, m = tunica(rgb); g = luce(rgb)[..., None]; ferro = np.clip((g - 25) * 1.35 + 40, 0, 255) * np.array([1.0, .98, .95], 'f4')
        cuoio = cv2.resize(np.array(Image.open(Z.leggi(Z.PEZZI['calzoni'][0])['foto']).convert('RGB')), (2048, 2048))
        # il farsetto di cuoio: stessa forma, trapuntato a rombi al posto della maglia
        y, x = np.mgrid[0:2048, 0:2048].astype('f4'); u, v = (x + y) / 44, (x - y) / 44; r = np.minimum(np.abs(u - np.round(u)), np.abs(v - np.round(v))); romb = np.clip(r * 5.5, .28, 1) * (.82 + .5 * r)
        c = cuoio.astype('f4'); c = luce(c)[..., None] * .55 + c * .45; c = c * 1.75 * (.55 + .45 * romb[..., None]); resto = rgb.astype('f4') * 1.25 + 8
        salva(Image.fromarray(np.uint8(np.clip(resto * (1 - m) + c * m, 0, 255))).resize((lato, lato), Image.LANCZOS), f'{FUORI}pezzi/farsetto.webp')
        rgb = np.uint8(np.clip(rgb * (1 - m) * 1.15 + ferro * m, 0, 255))
    elif n.startswith('ciglia'):
        rgb = np.full_like(rgb, 0) + np.array([62, 46, 36], 'u1'); al = np.uint8(np.clip(al * .95, 0, 255))
    elif n == 'camicia': # senza colore: lo mette la tinta della classe
        g = luce(rgb); pieno = (g > 6).astype('f4'); g = cv2.blur(g * pieno, (41, 41)) / (cv2.blur(pieno, (41, 41)) + 1e-3); g = np.clip(g / 48 * 140 + 9 * rumore(g.shape[0], 160, 4, 2) + 7 * rumore(g.shape[0], 9, 5), 0, 255); # via le coste da maglione: tela grezza
        rgb = np.uint8(np.repeat(g[..., None], 3, 2)); al = np.full_like(al, 255)
    elif n in ('saio', 'cappuccio', 'cappuccio_giu'): # lana quasi grigia, chiara quanto basta per prendere la tinta
        g = luce(rgb)[..., None]; s = rgb.astype('f4') - g; corda = np.clip((g - 95) / 30, 0, 1); lana = np.clip((g - 41) * 2.6 + 128, 20, 235) * np.array([1.02, 1, .96], 'f4'); rgb = np.uint8(np.clip(lana * (1 - corda) + rgb * corda * .9, 0, 255))
    elif n.startswith(('capelli', 'barba', 'baffi')): # grigi: il colore lo sceglie il personaggio
        ok = al > 60; g = luce(rgb); b, h = np.percentile(g[ok], (3, 97)); rgb = np.uint8(np.repeat(np.clip((g - b) / (h - b + 1) * 165 + 50, 25, 245)[..., None], 3, 2))
        if 'barba' in n or n == 'baffi': al = np.uint8(np.clip(cv2.GaussianBlur(al, (0, 0), 1.6).astype('f4') * 2.2, 0, 255))
    elif n == 'corpetto': g = luce(rgb); g = cv2.medianBlur(np.uint8(g), 5).astype('f4'); s_ = np.abs(rgb.astype('f4') - g[..., None]).max(2) > 22; s_ = cv2.dilate(s_.astype('u1'), np.ones((25, 25), 'u1')); g = cv2.inpaint(np.uint8(g), s_, 9, cv2.INPAINT_TELEA).astype('f4'); rgb = np.uint8(np.repeat(np.clip(g * 1.9 + 45 + 8 * rumore(g.shape[0], 60, 6, 3), 0, 255)[..., None], 3, 2))
    elif n == 'occhi': g = luce(rgb)[..., None]; rgb = np.uint8(np.clip(g + (rgb - g) * .45, 0, 255) * .92)
    elif n == 'elmo': rgb = ferro_nudo(1024); al = np.full((1024, 1024), 255, 'u1')
    elif n.startswith('corna'): rgb = np.uint8(np.clip(curva(rgb, 1.2, 90) * np.array([.62, .56, .5]), 0, 255))
    im = Image.fromarray(np.dstack([rgb, al])).resize((lato, lato), Image.LANCZOS)
    salva(im if (al < 250).any() and n not in ('guanti',) else im.convert('RGB'), f'{FUORI}pezzi/{n}.webp')


def rumore(lato, celle, seme, giri=5):
    g = np.random.default_rng(seme); o = np.zeros((lato, lato), 'f4'); k = 1.
    for i in range(giri): c = celle * 2 ** i; q = g.random((c, c)).astype('f4'); q = np.pad(q, 1, mode='wrap'); o += k * cv2.resize(q, (lato + 2 * lato // c, lato + 2 * lato // c), interpolation=cv2.INTER_CUBIC)[lato // c:lato // c + lato, lato // c:lato // c + lato]; k *= .55
    return (o - o.mean()) / o.std()


def ferro_nudo(lato, seme=3):
    """ferro battuto e usato: macchie scure, graffi chiari, un'ombra di ruggine"""
    a = 104 + 13 * rumore(lato, 6, seme) + 6 * rumore(lato, 90, seme + 1, 2); g = np.random.default_rng(seme); graffi = np.zeros((lato, lato), 'u1')
    for _ in range(lato // 3): p = g.integers(0, lato, 2); d = g.normal(0, lato / 34, 2); cv2.line(graffi, tuple(int(v) for v in p), tuple(int(v) for v in p + d), int(g.integers(40, 150)), 1, cv2.LINE_AA)
    a = a + graffi * .32; r = np.clip(rumore(lato, 5, seme + 7) - .9, 0, 1)[..., None]
    return np.uint8(np.clip(a[..., None] * np.array([1., .985, .96]) * (1 - .55 * r) + r * .55 * np.array([92, 58, 36]), 0, 255))


def posizioni(lato):
    """per ogni punto dell'immagine della pelle, dove sta sul corpo (decimetri); nan fuori"""
    P = U.corpo(False, .7, .5); _, VT, F, G = U.base(); im = np.full((lato, lato, 3), np.nan, 'f4')
    for f, g in zip(F, G):
        if g != 'body': continue
        for t in ((0, 1, 2), (0, 2, 3)):
            uv = np.array([[VT[f[k][1]][0] * lato, (1 - VT[f[k][1]][1]) * lato] for k in t]); p = P[[f[k][0] for k in t]]
            x0, y0 = np.floor(uv.min(0)).astype(int) - 1; x1, y1 = np.ceil(uv.max(0)).astype(int) + 1; x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, lato), min(y1, lato)
            if x1 <= x0 or y1 <= y0: continue
            X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); a, b, c = uv; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9: continue
            v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; ok = (v > -.15) & (w > -.15) & (v + w < 1.15)
            im[y0:y1, x0:x1][ok] = (p[0] + v[..., None] * (p[1] - p[0]) + w[..., None] * (p[2] - p[0]))[ok]
    return im


def scaglie(a, lato):
    """squame: celle sparse sul corpo, piu' piccole sul viso e sulle mani, chiare al centro e scure nei solchi"""
    from scipy.spatial import cKDTree
    pos = posizioni(lato); ok = ~np.isnan(pos[..., 0]); Q = pos[ok]; g = np.random.default_rng(5); semi = Q[g.choice(len(Q), 26000, False)]; fitti = (semi[:, 1] > 5.6) | (np.abs(semi[:, 0]) > 4.6); tieni = fitti | (g.random(len(semi)) < .34); semi = semi[tieni]
    d, i = cKDTree(semi).query(Q, k=2); solco = np.clip((d[:, 1] - d[:, 0]) / (d[:, 1] + d[:, 0] + 1e-6) * 2.6, 0, 1); tono = .82 + .34 * g.random(len(semi))[i[:, 0]]
    k = np.ones((lato, lato), 'f4'); k[ok] = (.62 + .46 * solco) * tono; k = cv2.GaussianBlur(k, (0, 0), .6)
    return np.clip(a * k[..., None], 0, 255)


def lamiera(a, lato):
    """corpo di ferro: metallo battuto, le giunture fra una lastra e l'altra, i chiodi in fila"""
    X, Y, Z = [np.nan_to_num(q, nan=99.) for q in np.moveaxis(posizioni(lato), 2, 0)]; x = np.abs(X); g = luce(a)[..., None]; f = ferro_nudo(lato, 5).astype('f4'); a = f * (.45 + .55 * np.clip(g / 88, .4, 1.5))
    viso, linee = (Y > 6.9) & (Y < 20), np.full((lato, lato), 9., 'f4')
    def riga(d, dove=True): nonlocal linee; linee = np.where(dove, np.minimum(linee, np.abs(d)), linee)
    riga(X, viso & ((Y > 8.62) | (Z < .4))); riga(Y - 8.62 - .10 * np.cos(x * 3), viso); riga(x - .60 + .10 * (Y - 8), viso & (Y < 8.62) & (Z > .5)); riga(Y - 7.95 + (x - .2) * .55, viso & (x > .22) & (x < .60) & (Z > .9)); riga(x - .24 - (7.6 - Y) * .06, viso & (Y < 7.52) & (Z > .8)); riga(Y - 7.02, viso)
    riga(Y - 6.55, ~viso); riga(X, ~viso & (x < 1.2)); riga(Y - 4.2, ~viso & (x < 2)); riga(np.sin(x * 2.6) * .4, ~viso & (x > 2.6) & (Y > 2.))
    solco = np.exp(-(linee / .016) ** 2); orlo = np.exp(-((linee - .042) / .018) ** 2); chiodi = np.exp(-((linee - .085) / .02) ** 2) * (np.sin((X + Y * 1.3 + Z) * 38) > .72)
    return np.clip(a * (1 - .82 * solco + .32 * orlo + .55 * chiodi)[..., None], 0, 255)


def pelo(a, lato):
    """pelo corto e ispido dappertutto, tranne che al centro del viso e sul palmo"""
    P = np.nan_to_num(posizioni(lato), nan=99.); X, Y, Z = np.moveaxis(P, 2, 0); f = rumore(lato, 256, 11, 2); f = cv2.blur(f, (2, 9)); f = f / f.std(); viso = np.exp(-((np.abs(X) / .56) ** 4) - ((Y - 8.0) / .62) ** 4) * (Z > .7); k = cv2.GaussianBlur((1 - viso).astype('f4'), (0, 0), 6)[..., None]
    return np.clip(a * (1 - k) * 1.12 + k * a * (.60 + .11 * f[..., None]) * np.array([.92, .88, .86], 'f4'), 0, 255)


def tigrato(a, lato):
    """pelo raso con le righe scure di traverso su braccia, gambe e schiena; petto piu' chiaro"""
    P = np.nan_to_num(posizioni(lato), nan=99.); X, Y, Z = np.moveaxis(P, 2, 0); f = cv2.blur(rumore(lato, 256, 11, 2), (2, 7)); f = f / f.std(); o = rumore(lato, 14, 5, 3)
    lungo = np.where(np.abs(X) > 2.2, np.abs(X) * 1.1, Y); r = np.sin(lungo * 7.2 + o * 1.5 + np.abs(X) * 1.2); r = np.clip((r - .35) / .4, 0, 1) * np.clip(.75 - Z * .55, .15, 1); chiaro = np.clip(Z - .3, 0, 1) * (np.abs(X) < 1.3) * (Y > 1)
    return np.clip(a * (.92 + .10 * f)[..., None] * (1 - .52 * r)[..., None] * (1 + .22 * chiaro)[..., None], 0, 255)


def piumaggio(a, lato):
    """penne corte a scaglie, piu' fitte in alto; mani e avambracci restano pelle scura e rugosa"""
    P = np.nan_to_num(posizioni(lato), nan=99.); X, Y, Z = np.moveaxis(P, 2, 0); g = np.arctan2(Z, X + 1e-6); riga = Y * 3.4; n = np.floor(riga); q = riga - n; s = np.abs(((g * 3.2 + X * 1.4 + (n % 2) * .5) % 1) - .5) * 2
    orlo = np.clip(1 - np.abs(q - .18 - .55 * s ** 2) / .16, 0, 1); dentro = np.abs(X) < 3.4; f = rumore(lato, 200, 4, 3)
    return np.clip(a * (.95 + .08 * f - dentro * (.42 * orlo - .10 * q))[..., None], 0, 255)


def pelle(n, FUORI, lato=1024):
    f, sat, verso, quanto, lum = PELLI[n]; a = np.array(Image.open(SISTEMA + f).convert('RGB').resize((lato, lato), Image.LANCZOS)).astype('f4')
    g = luce(a)[..., None]; a = g + (a - g) * sat; v = np.array(verso, 'f4'); a = a * (1 - quanto) + quanto * v * (g / g.mean()); a *= lum
    if n.startswith('ferrato'): a = lamiera(a, lato)
    if not n.startswith(('dragonide', 'kenku', 'tabaxi')): a = volto.dipingi(a * 1.14, n, rumore) # la mappa e' buia: il viso deve staccare
    if n[:3] in ('orc', 'tie', 'dra', 'gol', 'due', 'gob', 'hob', 'bug'): a *= (1 + .07 * rumore(lato, 12, 9))[..., None]
    if n.startswith('dragonide'): a = scaglie(a * 1.35, lato)
    if n.startswith('bugbear'): a = pelo(a, lato)
    if n.startswith('tabaxi'): a = tigrato(a, lato)
    if n.startswith('kenku'): a = piumaggio(a, lato)
    salva(np.uint8(np.clip(curva(a, 1.12, 110), 0, 255)), f'{FUORI}pelle/{n}.webp', 86)
