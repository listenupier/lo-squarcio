#!/usr/bin/env python3
"""L'ascia da battaglia nei suoi quattro aspetti, per i personaggi 3D: art/armi3d/ascia_battaglia_<grado>.glb
Uso: python ascia_viva.py [grado ...]    (numpy, scipy, pillow: niente Blender)
La testa è una sagoma con uno spessore: rilievo, metallo, incisioni e lumite sono calcolati sullo stesso foglio, quindi stanno DENTRO il ferro e non appoggiati sopra.
Metri; origine nella presa della mano destra; +Y verso la testa dell'arma, +Z verso il filo. Un nodo `arma`, un materiale PBR con quattro immagini WebP da 1024 px:
colore, rilievo, occlusione+ruvidezza+metallo, luce della lumite (in grigio: la tinta la dà la tempra; la trasparenza dice dove c'è la pietra)."""
import io, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import Delaunay, cKDTree

FUORI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'armi3d')
L, SS = 1024, 2; N = L * SS; ALTA = .38; PX = N / ALTA; LT = 890 * SS; X0, Z1 = -.105, .165   # riquadro della testa sul foglio
OCCHIO, PRESA = .20, -.25                                  # altezza della testa sul manico, altezza della mano
MZ, MX = np.mgrid[0:N, 0:LT].astype(np.float32); MX = X0 + (MX + .5) / PX; MZ = Z1 - (MZ + .5) / PX
liscio = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mischia(a, b, k): return a + (b - a) * (k[..., None] if np.ndim(a) == 3 or (np.ndim(a) == 1 and np.ndim(k) == 2) else k)
def rumore(rng, forma, lati, ottave=4):
    """nuvole fra 0 e 1; lati = grandezza in pixel della macchia più larga (alta, larga)"""
    f = np.zeros(forma, np.float32); w = 1.
    for o in range(ottave):
        g = (max(2, int(forma[0] * 2 ** o / lati[0]) + 3), max(2, int(forma[1] * 2 ** o / lati[1]) + 3)); r = Image.fromarray(rng.random(g).astype(np.float32)).resize((forma[1], forma[0]), Image.BICUBIC); f += np.asarray(r) * w; w *= .5
    a, b = np.percentile(f[::8, ::8], (1, 99)); return np.clip((f - a) / (b - a), 0, 1)
def sfoca(a, s): return nd.gaussian_filter(a, s * SS)

def spezza(punti, n=26):
    """Catmull-Rom chiusa; un punto con terzo valore 1 è uno spigolo vivo"""
    P = [np.array(p[:2], float) for p in punti]; S = [len(p) > 2 for p in punti]; m = len(P); out = []; chi = []
    for i in range(m):
        a, b = P[i], P[(i + 1) % m]; ta = np.zeros(2) if S[i] else (b - P[i - 1]) / 2; tb = np.zeros(2) if S[(i + 1) % m] else (P[(i + 2) % m] - a) / 2
        if S[i]: ta = (b - a) * 1. + (0 if S[(i + 1) % m] else -(tb - (b - a)) * .5)
        if S[(i + 1) % m]: tb = (b - a) * 1. + (0 if S[i] else -(ta - (b - a)) * .5)
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; out.append((2 * t**3 - 3 * t**2 + 1) * a + (t**3 - 2 * t**2 + t) * ta + (-2 * t**3 + 3 * t**2) * b + (t**3 - t**2) * tb); chi += [i] * n
    return np.concatenate(out), np.array(chi)
def px(p): return [((x - X0) * PX, (Z1 - z) * PX) for x, z in p]
def riempi(p): im = Image.new('L', (LT, N)); ImageDraw.Draw(im).polygon(px(p), fill=255); return np.asarray(im) > 127
def lontano(linee, spessi=None):
    """distanza in metri da un insieme di linee; con spessi, la distanza parte dal bordo di un tratto che si assottiglia"""
    im = Image.new('L', (LT, N), 255); d = ImageDraw.Draw(im)
    for k, q in enumerate(linee):
        q = px(q)
        if spessi is None: d.line(q, fill=0, width=1)
        else:
            for i, (x, y) in enumerate(q): r = max(.5, spessi[k][i] * PX); d.ellipse((x - r, y - r, x + r, y + r), fill=0)
    return (nd.distance_transform_edt(np.asarray(im) > 127) / PX).astype(np.float32)

# ---------- le quattro sagome: x verso il filo, z verso l'alto, origine nell'occhio; i punti da FILO[0] a FILO[1] sono il taglio ----------
SAGOME = {
 0: dict(p=[(.020, .040), (.075, .044), (.130, .076), (.160, .112, 1), (.196, .058), (.206, -.010), (.188, -.082), (.140, -.142, 1), (.112, -.092), (.074, -.056), (.020, -.040), (-.020, -.038), (-.046, -.030, 1), (-.050, .0), (-.046, .032, 1), (-.020, .038)], filo=(3, 7)),
 1: dict(p=[(.020, .042), (.070, .042), (.122, .070), (.158, .126, 1), (.200, .062), (.212, -.010), (.194, -.088), (.138, -.160, 1), (.120, -.108), (.094, -.074, 1), (.066, -.058), (.020, -.042), (-.020, -.040), (-.044, -.022), (-.092, -.012, 1), (-.052, .010), (-.040, .034), (-.020, .040)], filo=(3, 7)),
 2: dict(p=[(.020, .046), (.052, .044), (.074, .064, 1), (.096, .060), (.130, .088), (.152, .144, 1), (.202, .074), (.217, -.008), (.200, -.094), (.126, -.184, 1), (.122, -.128), (.104, -.092), (.080, -.092, 1), (.056, -.058), (.020, -.046), (-.020, -.042), (-.040, -.030), (-.066, -.046, 1), (-.060, -.016), (-.098, .012, 1), (-.056, .020), (-.040, .042), (-.020, .044)], filo=(5, 9)),
 3: dict(p=[(.020, .046), (.050, .046), (.070, .072, 1), (.094, .066), (.126, .094), (.140, .156, 1), (.172, .122), (.181, .128, 1), (.196, .082), (.210, .078, 1), (.212, .030), (.222, .012, 1), (.214, -.040), (.220, -.062, 1), (.196, -.106), (.196, -.128, 1), (.166, -.150), (.118, -.202, 1), (.120, -.136), (.104, -.096), (.078, -.098, 1), (.056, -.060), (.020, -.046), (-.020, -.042), (-.040, -.030), (-.064, -.036, 1), (-.058, .0), (-.064, .036, 1), (-.040, .042), (-.020, .044)], filo=(5, 17)),
}
ACCIAIO, FERRO, BRONZO, RUGGINE = (np.float32(c) for c in ((.56, .55, .53), (.23, .22, .215), (.60, .36, .15), (.13, .062, .03)))

def riccio(x, z, r0, giro, verso, giri=1.35, n=90):
    """voluta che si chiude: parte da (x, z) in direzione `giro` e si arrotola"""
    t = np.linspace(0, 1, n); a = np.radians(giro) + verso * t**1.35 * giri * 2 * np.pi; passo = r0 * (1 - t) ** .75 * 7.5 / n + .00012; return np.stack([x + np.cumsum(np.cos(a) * passo), z + np.cumsum(np.sin(a) * passo)], 1)
def ornamento():
    """tralcio inciso: due rami che partono dall'occhio e seguono la lama, con volute"""
    S = []
    def ramo(P, w): p, _ = spezza(P + P[::-1][1:-1], 30); p = p[:30 * (len(P) - 1)]; S.append((p, np.linspace(w, w * .35, len(p))))
    ramo([(.030, .006), (.070, .012), (.110, .036), (.146, .082), (.150, .112)], .0030); ramo([(.030, -.006), (.070, -.018), (.112, -.048), (.140, -.098), (.136, -.146)], .0030)
    for a in ((.078, .015, .012, 12, -1), (.112, .038, .0135, 20, -1), (.092, .024, .008, 80, 1), (.128, .058, .008, 100, 1), (.078, -.022, .012, -14, 1), (.112, -.048, .0145, -22, 1), (.094, -.034, .008, -84, -1), (.129, -.072, .0085, -112, -1)):
        r = riccio(*a); S.append((r, np.linspace(.0022, .0010, len(r))))
    return S

def testa(g, rng):
    s = SAGOME[g]; q, chi = spezza(s['p']); f0, f1 = s['filo']; taglio = (chi >= f0) & (chi < f1); fc = q[np.append(np.flatnonzero(taglio), np.flatnonzero(taglio)[-1] + 1)]
    if g == 0:  # tacche: ha lavorato
        n = np.gradient(fc, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); k = np.zeros(len(fc))
        for c, w, a in ((23, 1.1, .0042), (47, .8, .0026), (61, 1.4, .0034), (82, .8, .002)): k += a * np.exp(-((np.arange(len(fc)) - c) / w) ** 2)
        fc = fc + n * k[:, None] * np.sign(((fc.mean(0) - [.25, 0]) @ n.mean(0))); q[np.flatnonzero(taglio)] = fc[:-1]
    m = riempi(q); d = (nd.distance_transform_edt(m) / PX).astype(np.float32); df = lontano([fc]); forma = m.shape
    # spessore: occhio grosso attorno al manico, guance che si assottigliano, smusso affilato
    bw = {0: .019, 1: .021, 2: .023, 3: .030}[g]; r = np.hypot(MX, MZ * .30)
    guancia = np.interp(np.abs(MX), [0, .020, .032, .060, .20], [.0262, .0255, .0165, .0112, .0060]).astype(np.float32); guancia = sfoca(guancia, 5)
    T = np.minimum(guancia, .0016 + np.maximum(0, d) * 1.05); T = np.minimum(T, np.where(MX > .05, .0003 + df * .30, 9)); T = sfoca(T, .8)
    n1 = rumore(rng, forma, (260, 260), 5); n2 = rumore(rng, forma, (60, 60), 4); grana = rumore(rng, forma, (9, 9), 2); D = np.zeros(forma, np.float32); luce = np.zeros(forma, np.float32)
    smusso = 1 - liscio(bw - .0008, bw + .0008, df); smusso[MX < .05] = 0; collo = 1 - liscio(.0290, .0305, np.abs(MX)); bordo = np.minimum(d, np.maximum(0, df - bw)); piatto = (1 - smusso) * (1 - collo)
    col = np.broadcast_to(FERRO, forma + (3,)).copy(); met = np.ones(forma, np.float32); ruv = np.full(forma, .5, np.float32)
    # verso della mola: righe sottili perpendicolari al filo
    gy, gx = np.gradient(sfoca(df, 3)); lungo = MX * 0; ang = np.arctan2(MZ + .01, MX + .10); mola = rumore(rng, (N, 64), (3, 9000), 2)[np.clip(((ang + 1.6) / 3.2 * N * 1.0).astype(int), 0, N - 1), 20]
    if g == 0:
        C = rng.random((900, 2)) * [LT, N]; dd, _ = cKDTree(C).query(np.stack([np.arange(LT * N) % LT, np.arange(LT * N) // LT], 1)[:, :].reshape(N, LT, 2)[::4, ::4].reshape(-1, 2)); colpi = np.asarray(Image.fromarray(dd.reshape(N // 4, -1).astype(np.float32)).resize((LT, N), Image.BICUBIC))
        D += piatto * np.clip(colpi / 34, 0, 1) ** 2 * .00034 - piatto * liscio(.62, .8, n2) * .00010
        ruggine = liscio(.58, .90, n1 * .65 + n2 * .35 + .25 * (1 - liscio(0, .012, d)) * 0 + .10 * (1 - liscio(.0305, .040, np.abs(MX))) - .35 * smusso)
        col = mischia(mischia(np.broadcast_to(FERRO * 1.45, forma + (3,)), ACCIAIO * .75, .5 * n2), RUGGINE, ruggine * .75); met = 1 - .75 * ruggine; ruv = .46 + .2 * n2 + .28 * ruggine
        col = mischia(col, ACCIAIO * (.80 + .25 * mola[..., None]), smusso * (1 - .5 * ruggine)); ruv = mischia(ruv, .30 + .16 * mola + .1 * n1, smusso)
        col *= (.86 + .28 * grana)[..., None]
        for _ in range(46):  # graffi
            a = rng.normal(.5, .5); x, z = rng.uniform(.04, .19), rng.uniform(-.13, .11); l = rng.uniform(.01, .045); w = lontano([[(x, z), (x + l * np.cos(a), z + l * np.sin(a))]]) if _ < 14 else None
            if w is not None: k = np.exp(-(w / .00022) ** 2); D -= k * .00022; col = mischia(col, ACCIAIO, k * .55); ruv = mischia(ruv, .3, k * .6)
    else:
        # acciaio a strati (damasco): le vene vengono da un disegno piegato più volte, come nella forgiatura vera
        w1, w2 = rumore(rng, forma, (420, 420), 3), rumore(rng, forma, (150, 150), 3); onda = MZ * 230 + w1 * 15 + w2 * 5.5 + MX * 40; vena = .5 + .5 * np.sin(onda * 2.1); vena = liscio(.22, .78, vena)
        scuro, chiaro = {1: (.17, .60), 2: (.075, .27), 3: (.045, .15)}[g]; tinta = np.float32({1: (1, .985, .955), 2: (.93, .97, 1.04), 3: (.96, .97, 1.02)}[g])
        col = ((scuro + (chiaro - scuro) * vena) * (.93 + .14 * grana))[..., None] * tinta; ruv = .44 - .17 * vena + .06 * n2; D += vena * .00005 * piatto
        specchio = np.float32([.80, .79, .77]) if g == 1 else np.float32([.60, .60, .61]); col = mischia(col, specchio * (.80 + .22 * mola[..., None]) * (.72 + .28 * vena[..., None]), smusso); ruv = mischia(ruv, .26 + .12 * mola, smusso)
        spig = np.exp(-((df - bw) / .0011) ** 2) * (MX > .05); col = mischia(col, specchio * 1.1, spig * .7); ruv = mischia(ruv, .16, spig * .7)
        # filetto di bronzo battuto in un solco, tutto attorno alla guancia
        a = np.abs(bordo - .0062); fil = (1 - liscio(.0010, .0014, a)) * (MX > .034) * (1 - smusso); solco = (1 - liscio(.0014, .0024, a)) * (MX > .034) * (1 - smusso); D += -solco * .0007 + fil * .0008 * np.sqrt(np.clip(1 - (a / .0014) ** 2, 0, 1))
        col = mischia(col * (1 - .75 * solco * (1 - fil))[..., None], BRONZO * (.8 + .4 * n2[..., None]), fil); ruv = mischia(ruv + .3 * solco * (1 - fil), .27 + .15 * n2, fil)
        if g == 1:  # inciso a bulino, senza luce: la promessa del grado dopo
            O = ornamento(); o = lontano([k for k, _ in O], [np.array(w) * .62 for _, w in O]); k = (1 - liscio(.0, .0007, o)) * (1 - smusso) * (bordo > .009); D -= k * .0006; col *= (1 - .80 * k)[..., None]; ruv = mischia(ruv, .62, k)
        if g >= 2:
            O = ornamento(); o = lontano([k for k, _ in O], [np.array(w) * (.70 if g == 2 else .55) for _, w in O]); dentro = (1 - liscio(.0, .0005, o)) * (1 - smusso) * (bordo > .0085); parete = (1 - liscio(.0, .0016, o)) * (1 - smusso) * (bordo > .0085)
            D -= parete * .0014; col *= (1 - .85 * parete)[..., None]; ruv = mischia(ruv, .55, parete)
            cuore = np.asarray(nd.distance_transform_edt(dentro > .5) / PX, np.float32); pieno = liscio(0, .0014, cuore); v = .55 + .45 * n2
            col = mischia(col, np.float32([.34, .13, .03]), dentro); met = mischia(met, 0., dentro); ruv = mischia(ruv, .18, dentro); D += dentro * .0005 * pieno; luce = np.maximum(luce, dentro * (.22 + .78 * liscio(0, .0010, cuore)) * v)
    vivo = np.zeros(forma, np.float32)
    if g == 3:
        # la lumite ha mangiato il filo: schegge vere, un piano inclinato per ogni cella, allungate verso fuori
        P = np.stack([MX, MZ], -1)[::2, ::2].reshape(-1, 2); cen = np.array([.03, -.01]); pol = lambda p: np.stack([np.arctan2(p[:, 1] - cen[1], p[:, 0] - cen[0]) * .155, np.hypot(*(p - cen).T) * .40], 1); semi = np.stack([rng.uniform(-.05, .215, 420), rng.uniform(-.21, .17, 420)], 1)
        di, qi = cKDTree(pol(semi)).query(pol(P), k=2); su = lambda a: np.asarray(Image.fromarray(a.reshape(N // 2, LT // 2).astype(np.float32)).resize((LT, N), Image.BILINEAR)); spacco = su(di[:, 1] - di[:, 0]); c = semi[qi[:, 0]]
        dfs = su(lontano([fc])[::2, ::2].reshape(-1)[0:0].reshape(0) if False else df[::2, ::2].reshape(-1)); livello = df[np.clip(((Z1 - c[:, 1]) * PX).astype(int), 0, N - 1), np.clip(((c[:, 0] - X0) * PX).astype(int), 0, LT - 1)]
        vivo_c = (livello < .036 + .016 * rng.random(420)[qi[:, 0]]) & (c[:, 0] > .07); vivo = np.asarray(Image.fromarray((vivo_c.reshape(N // 2, LT // 2) * 255).astype(np.uint8)).resize((LT, N), Image.NEAREST), np.float32) / 255; vivo = sfoca(vivo, .5)
        pend = rng.normal(0, .42, (420, 2)); piano = su(((P - c) * pend[qi[:, 0]]).sum(1)); tono = np.asarray(Image.fromarray(rng.random(420)[qi[:, 0]].reshape(N // 2, LT // 2).astype(np.float32)).resize((LT, N), Image.NEAREST))
        costa = 1 - liscio(.0002, .0011, spacco); D = mischia(D, piano * .85 + tono * .0009 - costa * .0007, vivo); fondo = liscio(.055, .0, df)
        col = mischia(col, np.float32([.20, .072, .014]) * (.25 + 1.25 * tono[..., None] ** 1.5) + np.float32([.16, .10, .04]) * (fondo * tono)[..., None], vivo); col = mischia(col, np.float32([.80, .52, .24]), vivo * costa * .6); met = met * (1 - vivo); ruv = mischia(ruv, .07 + .12 * tono, vivo)
        confine = np.asarray(nd.distance_transform_edt(vivo < .5) / PX, np.float32); radice = np.exp(-(confine / .0022) ** 2) * (vivo < .5); dietro = np.asarray(nd.distance_transform_edt(vivo > .5) / PX, np.float32)
        luce = luce * (1 - vivo); luce = np.maximum(luce, vivo * (.012 + .10 * tono ** 3 + .75 * np.exp(-dietro / .0045) * (.5 + .5 * tono) + .45 * costa * np.exp(-dietro / .016)))
        # crepe accese: dal cristallo entrano nel ferro e si spengono verso l'occhio
        crepa = (1 - liscio(.00012, .0007, spacco)) * (1 - vivo) * piatto * liscio(.055, .006, confine) * liscio(.030, .06, MX) * (n1 * .6 + np.exp(-confine / .012) > .52); crepa = sfoca(crepa, .4); D -= crepa * .0008; col = mischia(col * (1 - .6 * radice[..., None]), np.float32([.34, .13, .03]), crepa); met *= 1 - crepa; luce = np.maximum(luce, crepa * (.35 + .65 * np.exp(-confine / .016)))
    # collare attorno all'occhio, con ribattini
    if g:
        for x0 in (-.0298, .0298): a = np.abs(MX - x0); k = (1 - liscio(.0024, .0030, a)) * (d > .001); D += k * .0010 * np.sqrt(np.clip(1 - (a / .003) ** 2, 0, 1)); col = mischia(col, BRONZO * (.75 + .5 * n2[..., None]), k); ruv = mischia(ruv, .30, k); met = mischia(met, 1., k); luce *= 1 - k
    for z in (-.026, .026): a = np.hypot(MX, MZ - z); k = 1 - liscio(.0052, .0058, a); D += k * .0022 * np.sqrt(np.clip(1 - (a / .0058) ** 2, 0, 1)); col = mischia(col * (1 - .5 * np.exp(-((a - .0062) / .0009) ** 2))[..., None], (BRONZO if g else FERRO * 1.5), k); ruv = mischia(ruv, .33, k)
    # consumo: gli spigoli in rilievo si lucidano, le fessure tengono lo sporco
    H = T + D; cur = H - sfoca(H, 2.2); alto = np.clip(cur / .00035, 0, 1) * (1 - vivo) * met; basso = np.clip(-cur / .0004, 0, 1); col = mischia(col, np.maximum(col * 1.5, ACCIAIO * .8 if g < 2 else ACCIAIO * .55), alto * .5); occ = 1 - .72 * basso * (1 - np.clip(luce * 2, 0, 1)); col = col * (1 - .35 * basso * (1 - np.clip(luce * 2, 0, 1)) * met)[..., None]
    pietra = np.maximum(vivo, liscio(.05, .3, luce)); return dict(pietra=pietra, H=H, T=T, col=col, met=met, ruv=ruv, luce=luce, occ=occ, m=m, q=q, fc=fc, bw=bw, d=d, df=df)

# ---------- manico: foglio (altezza, giro) ----------
W0, W1 = 896 * SS, N; WM = W1 - W0; Z_A, Z_B = -.452, .262
def raggio(z, g):
    r = np.interp(z, [Z_A, -.449, -.440, -.425, -.412, -.405, -.392, -.386, -.30, -.20, -.125, -.118, -.10, .0, .10, .136, .140, .148, .25, .257, Z_B], [.0, .012, .0205, .0225, .0195, .0165, .0165, .0200, .0186, .0190, .0196, .0160, .0152, .0150, .0156, .0164, .0196, .0200, .0200, .017, .0])
    return r * (1.0 if g < 2 else 1.03)
def manico(g, rng):
    forma = (N, WM); z = Z_B - (np.arange(N, dtype=np.float32) + .5) / N * (Z_B - Z_A); Zm = np.repeat(z[:, None], WM, 1); th = np.repeat((np.arange(WM, dtype=np.float32)[None] + .5) / WM, N, 0); giro = .105; mz = (Z_B - Z_A) / N; mt = giro / WM
    def anello_(a, lati, ott=4):  # senza giunta visibile
        r = rumore(rng, (N, WM * 2), lati, ott); k = np.linspace(0, 1, WM, dtype=np.float32); return r[:, :WM] * k + r[:, WM:] * (1 - k)
    n = anello_(0, (60, 30)); fibra = anello_(0, (900, 9), 3); vene = anello_(0, (700, 40), 3); D = np.zeros(forma, np.float32); luce = np.zeros(forma, np.float32)
    legno = np.float32({0: (.115, .062, .032), 1: (.095, .045, .022), 2: (.035, .024, .019), 3: (.022, .017, .015)}[g]); anelli = .5 + .5 * np.sin(vene * 34)
    col = legno * (.55 + .75 * fibra * (.6 + .4 * anelli))[..., None]; ruv = .62 - .14 * fibra; met = np.zeros(forma, np.float32); D += (fibra - .5) * .00035
    # fascia di cuoio: una striscia sola che gira, ogni giro copre il precedente
    cu = liscio(-.387, -.385, Zm) * (1 - liscio(-.126, -.124, Zm)); passo = .0165 if g else .021; u = (Zm / passo + th * 1.0) % 1; gradino = liscio(0, .10, u) * (1 - .55 * u)
    pelle = np.float32({0: (.080, .045, .026), 1: (.115, .018, .013), 2: (.060, .012, .011), 3: (.030, .014, .012)}[g]); D = mischia(D, gradino * .0016 + (n - .5) * .0003, cu)
    cc = pelle * (.62 + .55 * n + .45 * liscio(.10, .22, u) * (1 - liscio(.22, .5, u)))[..., None] * (.35 + .65 * liscio(.0, .13, u))[..., None]; col = mischia(col, cc, cu); ruv = mischia(ruv, .52 + .16 * n, cu)
    if g:  # filo ritorto di bronzo nel solco della fascia
        k = cu * np.exp(-((np.minimum(u, 1 - u)) / .055) ** 2); k = liscio(.35, .6, k); corda = .5 + .5 * np.sin(th * 260 + Zm * 900); D += k * (.0010 + .0004 * corda); col = mischia(col, BRONZO * (.45 + .6 * corda[..., None]), k); met = np.maximum(met, k); ruv = mischia(ruv, .36, k)
    def fascia(a, b, c, r, rilievo=0.):
        nonlocal col, ruv, met, D, luce
        k = liscio(a - .0005, a + .0005, Zm) * (1 - liscio(b - .0005, b + .0005, Zm)); col = mischia(col, c * (.72 + .5 * n[..., None]), k); met = mischia(met, 1., k); ruv = mischia(ruv, r + .16 * n, k); D = mischia(D, rilievo * np.sin(np.clip((Zm - a) / (b - a), 0, 1) * np.pi), k); luce *= 1 - k
    ferro = FERRO * 1.2 if g == 0 else np.float32([.20, .195, .19]) if g == 1 else np.float32([.085, .088, .095]); orlo = ferro if g == 0 else BRONZO
    # lingue di ferro che scendono dalla testa sul legno, ribattute
    for c in (0., .5):
        a = np.abs((th - c + .5) % 1 - .5) * giro; lar = .0085 * np.sqrt(np.clip((Zm - .030) / .03, 0, 1)); k = (1 - liscio(lar - .0005, lar + .0003, a)) * (Zm > .030) * (Zm < .142); D = mischia(D, .0016, k); col = mischia(col, ferro * (.75 + .5 * n[..., None]), k); met = mischia(met, 1., k); ruv = mischia(ruv, .42 + .14 * n, k)
        for zz in (.062, .100): b = np.hypot(a, Zm - zz); k = 1 - liscio(.0032, .0037, b); D += k * .0014 * np.sqrt(np.clip(1 - (b / .0037) ** 2, 0, 1)); col = mischia(col, orlo * 1.1, k); ruv = mischia(ruv, .3, k)
    fascia(.138, Z_B, ferro, .38); fascia(Z_A, -.409, ferro, .36); fascia(-.405, -.386, orlo, .30, .0014); fascia(-.125, -.115, orlo, .30, .0014); fascia(.137, .146, orlo, .28, .0016); fascia(.250, .257, orlo, .28, .001)
    if g == 3:  # la lumite scende dalla testa nelle venature del legno
        f = np.abs(vene - .5); k = (1 - liscio(.006, .026, f)) * liscio(-.10, .10, Zm) * (Zm < .136) * (1 - met) * (Zm > -.115); luce = np.maximum(luce, k * liscio(-.115, .12, Zm) * .9); col = mischia(col, np.float32([.34, .13, .03]), k * .8); D -= k * .0005
    if g >= 2:  # un anello acceso sotto la testa
        b = np.exp(-((Zm - .1275) / .0016) ** 2); luce = np.maximum(luce, b * .8 * (1 if g == 3 else .7)); k = liscio(.3, .6, b); col = mischia(col, np.float32([.34, .13, .03]), k); met *= 1 - k
    cur = D - nd.gaussian_filter(D, 5, mode=('nearest', 'wrap')); basso = np.clip(-cur / .0004, 0, 1); alto = np.clip(cur / .0004, 0, 1); col = mischia(col, col * 1.7 + .01, alto * .5); col = col * (1 - .55 * basso * (luce < .1))[..., None]; occ = 1 - .75 * basso
    ny = -np.gradient(D, axis=0) / mz * -1; nx = -np.gradient(np.concatenate([D[:, -4:], D, D[:, :4]], 1), axis=1)[:, 4:-4] / mt
    return dict(pietra=liscio(.05, .3, luce), col=col, met=met, ruv=ruv, luce=luce, occ=occ, nx=nx, ny=ny)

# ---------- cristalli veri dietro la testa (solo +3): crescono da dentro il collare ----------
CRI = (0, 1024 - 250, 100, 250)   # riquadro sul foglio, in un angolo vuoto della testa
SCHEGGE = [(-.030, .004, .098, .0170, 96, 0), (-.034, .020, .066, .0115, 66, .006), (-.036, -.016, .070, .0125, 121, -.005), (-.030, .034, .040, .0080, 44, -.007), (-.032, -.032, .044, .0085, 146, .006), (-.022, .010, .050, .0090, 84, .012), (-.022, -.004, .047, .0085, 106, -.013)]
def pezzo_cristalli(rng):
    P = []; NO = []; UV = []; I = []; x0, y0, w, h = CRI
    for x, z, l, r, ang, y in SCHEGGE:
        a = np.radians(ang); asse = np.array([-np.sin(a), y * 9, np.cos(a)]); asse /= np.linalg.norm(asse); e1 = np.cross(asse, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(asse, e1); o = np.array([x, y, z + OCCHIO]); k = 6; t = np.arange(k) / k * 2 * np.pi + rng.uniform(0, 1); s = rng.uniform(.75, 1.2, k); punta = o + asse * l + e1 * r * rng.uniform(-.5, .5) + e2 * r * rng.uniform(-.4, .4); alt = rng.uniform(.58, .80, k)
        anel = lambda q, m, su: np.array([o + (e1 * np.cos(t[j]) + e2 * np.sin(t[j])) * r * m * s[j] + asse * l * (su[j] if np.ndim(su) else su) for j in range(k)]); B, C = anel(0, .72, -.12), anel(1, 1., alt)
        for j in range(k):
            j2 = (j + 1) % k
            for F, V in (((B[j], B[j2], C[j2], C[j]), (0, 0, alt[j2], alt[j])), ((C[j], C[j2], punta), (alt[j], alt[j2], 1))):
                n = np.cross(F[1] - F[0], F[2] - F[0]); n /= np.linalg.norm(n); n = n if n @ (np.mean(F, 0) - (o + asse * l * .5)) > 0 else -n; b = len(P); u0 = (j + .08) / k; u1 = (j + .92) / k; U = (u0, u1, u1, u0) if len(F) == 4 else (u0, u1, (u0 + u1) / 2)
                for p, u, v in zip(F, U, V): P.append(p); NO.append(n); UV.append(((x0 + u * w) / L, (y0 + h * (1 - np.clip(v, .01, .99))) / L))
                T = [(b, b + 1, b + 2)] + ([(b, b + 2, b + 3)] if len(F) == 4 else [])
                for t3 in T: v = np.cross(P[t3[1]] - P[t3[0]], P[t3[2]] - P[t3[0]]); I += t3 if v @ n > 0 else (t3[0], t3[2], t3[1])
    return P, NO, UV, I

def forme(g, t):
    """testa: triangoli dentro la sagoma, due facce che si toccano sul bordo; normali piatte, il rilievo sta tutto nell'immagine"""
    q = t['q']; pas = np.linalg.norm(np.diff(np.concatenate([q, q[:1]]), axis=0), axis=1); s = np.concatenate([[0], np.cumsum(pas)]); spig = np.array([i for i, p in enumerate(SAGOME[g]['p']) if len(p) > 2]) * 26
    tieni = set(spig.tolist())
    for a, b in zip(spig, np.append(spig[1:], spig[0] + len(q))):
        lung = s[min(b, len(q))] - s[a] + (s[b - len(q)] if b > len(q) else 0); m = max(2, int(round(lung / .0068))); tieni |= {int(k) % len(q) for k in np.linspace(a, b, m + 1)[:-1]}
    B = q[sorted(tieni)]; dal = lambda p, M: nd.map_coordinates(M, [(Z1 - p[:, 1]) * PX - .5, (p[:, 0] - X0) * PX - .5], order=1, mode='nearest'); dentro = []
    for dist, passo in ((.0045, .008), (.012, .011)):   # anelli paralleli al bordo
        g_ = np.stack(np.meshgrid(np.arange(X0, X0 + .33, .0012), np.arange(Z1 - ALTA, Z1, .0012)), -1).reshape(-1, 2); v = dal(g_, t['d']); g_ = g_[np.abs(v - dist) < .0009]; rng = np.random.default_rng(1); scelti = []
        for p in g_[rng.permutation(len(g_))]:
            if all((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 > passo ** 2 for c in scelti): scelti.append(p)
        dentro += scelti
    g_ = np.stack(np.meshgrid(np.arange(X0, X0 + .33, .0012), np.arange(Z1 - ALTA, Z1, .0012)), -1).reshape(-1, 2); v = dal(g_, t['df']); k = (np.abs(v - t['bw']) < .0009) & (g_[:, 0] > .06) & (dal(g_, t['d']) > .008); dorso = []
    for p in g_[k]:
        if all(((p - c) ** 2).sum() > .009 ** 2 for c in dorso): dorso.append(p)
    griglia = np.stack(np.meshgrid(np.concatenate([[-.030, -.024, -.016, -.008, .0, .008, .016, .024, .030, .038], np.arange(.050, .22, .014)]), np.arange(-.20, .16, .014)), -1).reshape(-1, 2); dentro = np.array(dentro + dorso); griglia = griglia[dal(griglia, t['d']) > .014]; griglia = griglia[cKDTree(dentro).query(griglia)[0] > np.where(np.abs(griglia[:, 0]) < .04, .003, .008)]
    V = np.concatenate([B, dentro, griglia]); tri = Delaunay(V).simplices; c = V[tri].mean(1); tri = tri[dal(c, t['m'].astype(np.float32)) > .5]; Y = dal(V, t['T']); Y[:len(B)] = .0004; P = []; NO = []; UV = []; I = []
    for lato in (1, -1):
        b = len(P); P += [(x, lato * y, z + OCCHIO) for (x, z), y in zip(V, Y)]; NO += [(0, lato, 0)] * len(V); UV += [((x - X0) * PX / N, (Z1 - z) * PX / N) for x, z in V]
        for a in tri:
            p = V[a]; ant = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[1, 1] - p[0, 1]) * (p[2, 0] - p[0, 0]) > 0; I += [b + a[0], *((b + a[2], b + a[1]) if ant == (lato > 0) else (b + a[1], b + a[2]))]
    # manico
    Z = np.unique(np.concatenate([[Z_A, -.449, -.440, -.425, -.412, -.405, -.392, -.386, -.30, -.20, -.125, -.118, -.02, .06, .136, .140, .148, .25, .257, Z_B]])); K = 14; b = len(P); R = raggio(Z, g); dr = np.gradient(R, Z)
    for i, z in enumerate(Z):
        for j in range(K + 1):
            a = j / K * 2 * np.pi; n = np.array([np.sin(a), np.cos(a), -np.clip(dr[i], -3, 3)]); P.append((R[i] * np.sin(a) * 1.10, R[i] * np.cos(a) * .94, z)); NO.append(n / np.linalg.norm(n)); UV.append(((W0 + 3 + j / K * (WM - 6)) / N, (Z_B - z) / (Z_B - Z_A) * .998 + .001))
    for i in range(len(Z) - 1):
        for j in range(K): p = b + i * (K + 1) + j; I += [p, p + K + 1, p + 1, p + 1, p + K + 1, p + K + 2]
    if g == 3: cp, cn, cu, ci = pezzo_cristalli(np.random.default_rng(5)); b = len(P); P += cp; NO += cn; UV += cu; I += [i + b for i in ci]
    return np.float32(P), np.float32(NO), np.float32(UV), np.array(I)

def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def giu(a): return a.reshape(L, SS, L, SS, -1).mean((1, 3))
def fai(g):
    rng = np.random.default_rng(11); t = testa(g, rng); h = manico(g, rng); vuoto = ~nd.binary_dilation(t['m'], iterations=2); vicino = nd.distance_transform_edt(vuoto, return_distances=False, return_indices=True)
    hz, hx = np.gradient(t['H'] * PX); n = np.stack([-hx, hz, np.ones_like(hx)], -1)
    F = lambda a, b: np.concatenate([a[vicino[0], vicino[1]], np.zeros((N, W0 - LT) + a.shape[2:], np.float32) + (b[:, :1]), b], 1).astype(np.float32)
    col, met, ruv, luce, occ = (F(t[k], h[k]) for k in ('col', 'met', 'ruv', 'luce', 'occ')); nn = F(n, np.stack([h['nx'], h['ny'], np.ones_like(h['nx'])], -1))
    pietra = F(t['pietra'], h['pietra'])
    if g == 3:
        x0, y0, w, a = (k * SS for k in CRI); v = 1 - np.arange(a, dtype=np.float32)[:, None] / a; f = np.floor(np.arange(w) / w * 6); lato = np.abs(np.arange(w) / w * 6 - f - .5) * 2; q = rumore(rng, (a, w), (90, 60), 4); s = (slice(y0, y0 + a), slice(x0, x0 + w)); tono = np.array([.7, 1.05, .8, 1.15, .75, 1.])[f.astype(int)][None]; spigolo = liscio(.80, .98, lato)[None]
        col[s] = np.float32([.24, .088, .018]) * ((.35 + .9 * v ** 1.5) * tono ** 2.2 * (.5 + q))[..., None] + np.float32([.42, .25, .10]) * (spigolo * np.ones_like(v) * .7)[..., None]; met[s] = 0; ruv[s] = .08 + .12 * q; occ[s] = 1; luce[s] = .80 * np.exp(-v / .16) + .012 + .10 * liscio(.55, .85, q) * tono ** 2 + .10 * spigolo * (1 - v); nn[s] = (0, 0, 1); pietra[s] = 1
    nn /= np.linalg.norm(nn, axis=-1, keepdims=True); nn = giu(nn); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    foto = {'colore': srgb(giu(col)), 'rilievo': nn * .5 + .5, 'orm': np.concatenate([giu(occ), np.clip(giu(ruv), .05, 1), np.clip(giu(met), 0, 1)], -1), 'luce': np.concatenate([np.repeat(srgb(giu(luce)), 3, -1), giu(np.clip(pietra, 0, 1))], -1)}
    if g < 2: del foto['luce']
    scrivi(g, forme(g, t), comprimi(foto))

def comprimi(foto, q={'colore': 84, 'rilievo': 86, 'orm': 78, 'luce': 80}):
    byte = {}
    for k, a in foto.items(): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q[k], method=6, exact=True); byte[k] = b.getvalue()
    return byte

def scrivi(g, f, foto, nome='ascia_battaglia', presa=PRESA, presa2=None, da='ascia_viva.py'):
    P, NO, UV, I = f; gira = lambda v: v[:, [1, 2, 0]]; P = gira(P) - np.float32([0, presa, 0]); NO = gira(NO); B = bytearray(); V = []; A = []
    def vista(b, scopo=None):
        while len(B) % 4: B.append(0)
        V.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(b), **({'target': scopo} if scopo else {})}); B.extend(b); return len(V) - 1
    def acc(a, tipo, comp, scopo, **k): A.append({'bufferView': vista(a.tobytes(), scopo), 'componentType': comp, 'count': len(a), 'type': tipo, **k}); return len(A) - 1
    at = {'POSITION': acc(P.astype(np.float32), 'VEC3', 5126, 34962, min=P.min(0).tolist(), max=P.max(0).tolist()), 'NORMAL': acc(NO.astype(np.float32), 'VEC3', 5126, 34962), 'TEXCOORD_0': acc(UV.astype(np.float32), 'VEC2', 5126, 34962)}; ind = acc(I.astype(np.uint16), 'SCALAR', 5123, 34963)
    nomi = list(foto); tx = lambda k: {'index': nomi.index(k)}; m = {'name': 'arma', 'pbrMetallicRoughness': {'baseColorTexture': tx('colore'), 'metallicRoughnessTexture': tx('orm'), 'metallicFactor': 1, 'roughnessFactor': 1}, 'normalTexture': tx('rilievo'), 'occlusionTexture': tx('orm')}
    if 'luce' in foto: m.update(emissiveTexture=tx('luce'), emissiveFactor=[1, .40, .07])
    G = {'asset': {'version': '2.0', 'generator': da}, 'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'arma', 'mesh': 0}], 'meshes': [{'name': 'arma', 'primitives': [{'attributes': at, 'indices': ind, 'material': 0}]}], 'materials': [m],
         'images': [{'name': k, 'mimeType': 'image/webp', 'bufferView': vista(foto[k])} for k in nomi], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(len(nomi))], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'accessors': A, 'bufferViews': V}
    if presa2 is not None: G['nodes'][0]['children'] = [1]; G['nodes'].append({'name': 'presa2', 'translation': [0, round(presa2 - presa, 4), 0]})
    while len(B) % 4: B.append(0)
    G['buffers'] = [{'byteLength': len(B)}]; j = json.dumps(G, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); dati = struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(B)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(B), 0x004E4942) + bytes(B)
    os.makedirs(FUORI, exist_ok=True); open(os.path.join(FUORI, f'{nome}_{g}.glb'), 'wb').write(dati); print('FATTO', nome, g, len(I) // 3, 'triangoli', len(dati) // 1024, 'KB', {k: len(v) // 1024 for k, v in foto.items()})

if __name__ == '__main__':
    for g in map(int, sys.argv[1:] or (0, 1, 2, 3)): fai(g)
