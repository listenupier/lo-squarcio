#!/usr/bin/env python3
"""Le lame (pugnale, spada corta, scimitarra, stocco, spada lunga, spadone) nei quattro aspetti: art/armi3d/<id>_<grado>.glb
Uso: python spade_vive.py [id[:grado] ...]    (numpy, scipy, pillow: niente Blender). Stesso formato e stessi aspetti dell'ascia (ascia_viva.py).
0 usata: ferro a macchie, tacche, cuoio stanco. 1 rifinita: acciaio a strati, bronzo, tralcio inciso. 2 incisa: ferro scuro, il tralcio è pieno di lumite. 3 viva: la lumite ha preso il posto del filo.
La lama è un foglio (lungo, largo): rilievo, metallo, incisioni e luce si calcolano lì; sull'immagine sta in due strisce, la metà alta e la metà bassa.
x verso il filo, y lo spessore, z verso la punta; z = 0 dove la lama esce dalla guardia."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
import ascia_viva as A
from ascia_viva import L, SS, liscio, mischia, rumore, riccio, srgb, giu, ACCIAIO, FERRO, BRONZO, RUGGINE

BRACE = np.float32([.34, .13, .03])   # la lumite dentro un'incisione
# ---------- le sei lame. lama: metà larghezza lungo la lama (0 guardia, 1 punta) verso il filo e verso il dorso; curva: quanto piega; sguscio: (metà larghezza, inizio, fine)
# guardia: (metà larga, spessa, quanto sale, quanto si allargano le punte); impugna: lunga; pomo: (largo, spesso, alto); presa: dove sta la mano
TIPI = {
 'pugnale': dict(lungo=.31, lama=[(0, .0225), (.12, .0215), (.45, .0230), (.72, .0185), (.90, .0095), (1, .0004)], sguscio=(.0050, .0, .58), spesso=.0060, guardia=(.062, .0085, .010, 1.5), impugna=.108, grosso=.0135, pomo=(.021, .016, .030), presa=-.060),
 'spada_corta': dict(lungo=.54, lama=[(0, .0310), (.08, .0290), (.30, .0265), (.62, .0330), (.80, .0275), (.93, .0130), (1, .0004)], sguscio=(.0066, .0, .66), spesso=.0074, guardia=(.082, .0115, .006, 1.55), impugna=.112, grosso=.0150, pomo=(.028, .021, .038), presa=-.062),
 'scimitarra': dict(lungo=.76, lama=[(0, .0215), (.20, .0205), (.45, .0225), (.68, .0285), (.80, .0270), (.92, .0150), (1, .0004)], dorso=[(0, .0215), (.20, .0195), (.45, .0185), (.655, .0190), (.67, .0245), (.80, .0170), (.92, .0090), (1, .0004)], curva=.155, sguscio=(.0055, .02, .60), spesso=.0068, guardia=(.074, .0100, -.012, 1.45), impugna=.118, grosso=.0150, pomo=(.023, .018, .036), presa=-.064, arco=True, unfilo=True),
 'stocco': dict(lungo=.96, lama=[(0, .0165), (.06, .0140), (.40, .0118), (.80, .0088), (.96, .0048), (1, .0004)], sguscio=(.0032, .03, .45), spesso=.0066, guardia=(.105, .0078, .012, 1.5), impugna=.110, grosso=.0130, pomo=(.021, .021, .044), presa=-.060, arco=True, gabbia=True),
 'spada_lunga': dict(lungo=.86, lama=[(0, .0320), (.05, .0305), (.40, .0275), (.75, .0225), (.90, .0165), (1, .0004)], sguscio=(.0070, .0, .66), spesso=.0072, guardia=(.118, .0110, .016, 1.6), impugna=.170, grosso=.0150, pomo=(.030, .019, .046), presa=-.075),
 'spadone': dict(lungo=1.12, lama=[(0, .0270), (.115, .0270), (.135, .0300), (.150, .0640, 1), (.168, .0420), (.20, .0405), (.60, .0360), (.86, .0290), (.94, .0190), (1, .0004)], sguscio=(.0085, .165, .70), spesso=.0088, guardia=(.158, .0130, .026, 1.6), impugna=.385, grosso=.0165, pomo=(.034, .024, .052), presa=-.085, presa2=-.32),
}
# ---------- foglio 1024: due strisce di lama a sinistra, a destra le parti dell'impugnatura (x, y, larga, alta)
MEZZA, BORDO, LARGA = 1008, 8, 304
FOGLI = {'presa': (644, 4, 176, 636), 'pomo': (832, 4, 184, 290), 'guardia': (832, 304, 184, 712), 'barra': (644, 652, 176, 150), 'pietra': (644, 814, 176, 202)}

# sulla mappa un eroe è alto un pollice: lame più larghe e più spesse del vero, altrimenti spariscono
for _d, _k in zip(TIPI.values(), (1.25, 1.18, 1.35, 1.55, 1.30, 1.25)):
    for _n in ('lama', 'dorso'):
        if _n in _d: _d[_n] = [(p[0], p[1] * _k if p[1] > .001 else p[1], *p[2:]) for p in _d[_n]]
    _d['sguscio'] = (_d['sguscio'][0] * _k, *_d['sguscio'][1:]); _d['spesso'] *= 1.35; a, b, c, e = _d['guardia']; _d['guardia'] = (a * 1.06, b * 1.18, c, e); _d['grosso'] *= 1.10; _d['pomo'] = tuple(q * 1.14 for q in _d['pomo'])

def profilo(punti):
    """curva dolce fra i punti; un punto con terzo valore 1 è uno spigolo vivo"""
    t = np.array([p[0] for p in punti]); w = np.array([p[1] for p in punti]); tagli = [0] + [i for i, p in enumerate(punti) if len(p) > 2] + [len(punti) - 1]; pezzi = [(t[a], t[b], PchipInterpolator(t[a:b + 1], w[a:b + 1])) for a, b in zip(tagli, tagli[1:])]
    def f(x):
        x = np.clip(np.asarray(x, float), 0, 1); y = np.zeros_like(x)
        for a, b, k in pezzi: y = np.where((x >= a) & (x <= b), k(np.clip(x, a, b)), y)
        return y
    return f

def bordi(d, g, rng):
    """le due linee della lama, campionate fitte: (t, verso il filo, verso il dorso) e i t dove servono vertici"""
    t = np.linspace(0, 1, 2001); un = d.get('unfilo'); f = profilo(d['lama'])(t); r = profilo(d.get('dorso', d['lama']))(t); vert = [p[0] for p in d['lama'] + d.get('dorso', [])]; lungo = d['lungo']; largo = max(p[1] for p in d['lama'] if len(p) < 3)
    if g == 1: f = f * 1.03; r = r * 1.03
    if g >= 2: f = f * (1.07 + .05 * np.sin(np.clip((t - .55) / .4, 0, 1) * np.pi)); r = r * (1.07 + (.0 if un else .05) * np.sin(np.clip((t - .55) / .4, 0, 1) * np.pi))
    lati = [f] if un else [f, r]
    for lato in lati:
        if g == 0:   # tacche: ha lavorato
            for c in rng.uniform(.25, .9, 5): a = rng.uniform(.06, .13) * largo; k = rng.uniform(.0022, .0045) / lungo; lato -= a * np.clip(1 - np.abs(t - c) / k, 0, 1); vert += [c - k, c, c + k]
        if g == 3:   # denti di pietra che guardano la punta
            c = (.24 if largo > .018 else .48) + rng.uniform(0, .03)
            while c < .90:
                p = rng.uniform(.034, .068) * (.62 / lungo) ** .5; alto = rng.uniform(.10, .38) * largo * np.interp(c, [.24, .42, .75, .92], [.45, 1, 1, .5]); su = (t >= c) & (t <= c + p * .80); giu_ = (t > c + p * .80) & (t < c + p)
                lato += su * alto * np.clip((t - c) / (p * .80), 0, 1) ** 1.4 + giu_ * alto * (c + p - t) / (p * .20); vert += [c, c + p * .4, c + p * .80, c + p]; c += p * rng.uniform(1., 1.35)
    f = np.maximum(f, .0004); r = np.maximum(r, .0004); return t, f, r, vert

def tralcio(d, g, x0, x1):
    """un ramo che sale ondeggiando nel mezzo della lama, con volute da un lato e dall'altro"""
    lungo, S = d['lungo'], []; largo = lambda z: float(np.interp(z / lungo, [p[0] for p in d['lama']], [p[1] for p in d['lama']])); z = np.linspace(x0 * lungo, x1 * lungo, 700); w = np.array([largo(q) for q in z]); passo = max(.045, 3.1 * w.mean()); fine = np.clip((z[-1] - z) / (z[-1] - z[0]) * 5, 0, 1); a = np.sin((z - z[0]) / passo * np.pi)
    S.append((np.stack([a * w * .17 * fine, z], 1), np.interp(z, [z[0], z[-1]], [w.mean() * .075, w.mean() * .028])))
    k, q = 0, z[0] + passo * .5
    if w.mean() > .0135:
        while q < z[-1] - passo * .7:
            s = 1 if k % 2 == 0 else -1; x = float(np.interp(q, z, a * w * .17 * fine)); r0 = largo(q) * .36
            S.append((riccio(x, q, r0, 90 - s * 34, -s, 1.25), np.linspace(largo(q) * .058, largo(q) * .024, 90))); S.append((riccio(x, q + passo * .22, r0 * .55, 90 + s * 40, s, 1.1), np.linspace(largo(q) * .044, largo(q) * .020, 90))); q += passo; k += 1
    return S

def distanza_tratti(S, forma, X, Z, px):
    """distanza in metri dal bordo dei tratti, su un foglio con pixel non quadrati"""
    alb = []; rag = []
    for p, w in S:
        n = max(2, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / .00025)); i = np.linspace(0, len(p) - 1, n); alb.append(np.stack([np.interp(i, np.arange(len(p)), p[:, k]) for k in (0, 1)], 1)); rag.append(np.interp(i, np.arange(len(p)), w))
    P, R = np.concatenate(alb), np.concatenate(rag); dd, ii = cKDTree(P).query(np.stack([X.ravel(), Z.ravel()], 1), distance_upper_bound=.006); ii = np.minimum(ii, len(P) - 1); return np.maximum(0, np.where(np.isfinite(dd), dd, .006) - R[ii]).reshape(forma).astype(np.float32)

def lama(d, g, rng):
    t, f, r, vert = bordi(d, g, rng); lungo = d['lungo']; W = max(f.max(), r.max()) * 1.04; H_, La = 2 * MEZZA * SS, LARGA * SS; forma = (H_, La); dz, dx = lungo / H_, 2 * W / La; un = d.get('unfilo')
    z = (1 - (np.arange(H_, dtype=np.float32) + .5) / H_) * lungo; x = (np.arange(La, dtype=np.float32) + .5) * dx - W; X = np.repeat(x[None], H_, 0); Z = np.repeat(z[:, None], La, 1); T_ = Z / lungo
    ef = np.interp(z / lungo, t, f)[:, None]; er = np.interp(z / lungo, t, r)[:, None]; m = (X < ef) & (X > -er); fuori = np.pad(m, ((1, 0), (1, 1))); fuori = np.pad(fuori, ((0, 1), (0, 0)), mode='edge'); dist = nd.distance_transform_edt(fuori, sampling=(dz, dx))[1:-1, 1:-1].astype(np.float32); df = dist if not un else np.where(X > -.3 * er, dist, .03 + dist)
    lat = lambda a, b: (a / dz, b / dx)   # grandezza delle macchie, da metri a pixel
    n1 = rumore(rng, forma, lat(.075, .055), 5); n2 = rumore(rng, forma, lat(.020, .017), 4); grana = rumore(rng, forma, lat(.0022, .0022), 2); mola = rumore(rng, forma, lat(.0011, .30), 2); D = np.zeros(forma, np.float32); luce = np.zeros(forma, np.float32)
    mezza = np.where(X > 0, ef, er).astype(np.float32); bw = np.clip(mezza * (.34 if g < 3 else .42), .0022, .0115); tallo = 1 - liscio(.0, .02, Z - (.005 if d.get('presa2') is None else .10)); bw = bw * (1 - .85 * tallo)
    spesso = d['spesso'] * np.interp(T_, [0, 1], [1, .55]).astype(np.float32); Tt = np.minimum(spesso * (1 - .10 * (np.abs(X) / np.maximum(mezza, 1e-4)) ** 2), .0003 + df / np.maximum(bw, 1e-4) * spesso * .80); Tt = np.minimum(Tt, .0009 + dist * 1.2)
    sw, s0, s1 = d['sguscio']; q = np.clip((T_ - s0) / max(s1 - s0, .01), 0, 1); largh = sw * np.sqrt(np.clip(1 - np.clip((q - .82) / .18, 0, 1) ** 2, 0, 1)) * (T_ >= s0); sx = X + (er * .30 if un else 0); sg = np.clip(1 - (np.abs(sx) / np.maximum(largh, 1e-5)) ** 2, 0, 1) * (largh > .0004); Tt = Tt - .42 * spesso * np.sqrt(sg) * (largh > .0004)
    smusso = (1 - liscio(bw - .0005, bw + .0005, df)); piatto = 1 - smusso; sf = lambda a, s: nd.gaussian_filter(a, (s * .0004 / dz, s * .0004 / dx)); Tt = sf(Tt, .7)
    spig = np.exp(-((df - bw) / .0007) ** 2); orlosg = np.exp(-((np.abs(sx) - largh) / .0007) ** 2) * (largh > .0004); met = np.ones(forma, np.float32)
    if g == 0:
        ruggine = liscio(.60, .90, n1 * .62 + n2 * .38 + .10 * (1 - T_) + .10 * sg - .32 * smusso); D += piatto * (n2 - .5) * .00030 - liscio(.66, .84, n2) * piatto * .00022
        col = mischia(mischia(np.broadcast_to(FERRO * 1.45, forma + (3,)), ACCIAIO * .75, .5 * n2), RUGGINE, ruggine * .8); met = 1 - .75 * ruggine; ruv = .44 + .2 * n2 + .28 * ruggine
        col = mischia(col, ACCIAIO * (.78 + .28 * mola[..., None]), smusso * (1 - .5 * ruggine)); ruv = mischia(ruv, .30 + .16 * mola + .1 * n1, smusso); col = col * (.86 + .28 * grana)[..., None]
        S = []
        for _ in range(16): a = rng.normal(np.pi / 2, .7); c = np.array([rng.uniform(-.6, .6) * W, rng.uniform(.05, .95) * lungo]); u = np.array([np.cos(a), np.sin(a)]) * rng.uniform(.006, .022); S.append((np.stack([c - u, c + u]), np.zeros(2)))
        k = np.exp(-(distanza_tratti(S, forma, X, Z, None) / .00028) ** 2); D -= k * .0003; col = mischia(col, ACCIAIO, k * .6); ruv = mischia(ruv, .3, k * .6)
    else:
        # acciaio a strati: le vene corrono lungo la lama e si aprono dove è stata piegata
        onda = Z * 60 + n1 * 11 + n2 * 3.5 + np.abs(X) * 520; vena = liscio(.22, .78, .5 + .5 * np.sin(onda * 2.1)); scuro, chiaro = {1: (.70, .90), 2: (.070, .22), 3: (.040, .125)}[g]; tinta = np.float32({1: (.94, .98, 1.04), 2: (.93, .97, 1.04), 3: (.96, .97, 1.02)}[g])
        col = ((scuro + (chiaro - scuro) * vena) * (.93 + .14 * grana))[..., None] * tinta; ruv = (.27 if g == 1 else .44) - (.08 if g == 1 else .17) * vena + .06 * n2; D += vena * .00004 * piatto
        specchio = np.float32([.93, .92, .90]) if g == 1 else np.float32([.60, .60, .61]); col = mischia(col, specchio * (.80 + .22 * mola[..., None]) * (.86 + .14 * vena[..., None]), smusso); ruv = mischia(ruv, .26 + .12 * mola, smusso)
        for k in (spig, orlosg * .8): col = mischia(col, specchio * 1.1, k * .7); ruv = mischia(ruv, .16, k * .7)
        # un filo di bronzo battuto ai due lati dello sguscio
        a = np.abs(np.abs(sx) - largh - .0019); fil = (1 - liscio(.00055, .00085, a)) * (largh > .0018) * piatto * (mezza - bw > sw + .0030); solco = (1 - liscio(.0009, .0017, a)) * (largh > .0018) * piatto * (mezza - bw > sw + .0030); D += -solco * .0004 + fil * .0006; col = mischia(col * (1 - .75 * solco * (1 - fil))[..., None], BRONZO * (.8 + .4 * n2[..., None]), fil); ruv = mischia(ruv, .27 + .15 * n2, fil)
        i0 = .16 if d.get('presa2') is not None else .015; S = tralcio(d, g, i0 + .02, .80 if g == 1 else .86); S = [(p, w * (.62 if g == 3 else 1)) for p, w in S]; S = [(p + ([[-.30 * float(np.interp(.3, t, r)), 0]] if un else 0), w) for p, w in S]; o = distanza_tratti(S, forma, X, Z, None); posto = liscio(bw, bw + .0012, dist)
        if g == 1: k = (1 - liscio(.0, .0006, o)) * posto; D -= k * .0005; col = col * (1 - .82 * k)[..., None]; ruv = mischia(ruv, .62, k)
        else:
            dentro = (1 - liscio(.0002, .0006, o)) * posto; parete = (1 - liscio(.0, .0014, o)) * posto; D -= parete * .0010; col = col * (1 - .85 * parete)[..., None]; ruv = mischia(ruv, .55, parete); cuore = nd.distance_transform_edt(dentro > .5, sampling=(dz, dx)).astype(np.float32)
            col = mischia(col, BRACE, dentro); met = mischia(met, 0., dentro); ruv = mischia(ruv, .18, dentro); luce = np.maximum(luce, dentro * (.28 + .72 * liscio(0, .0008, cuore)) * (.60 + .40 * n2))
    vivo = np.zeros(forma, np.float32)
    if g == 3:
        # la lumite ha mangiato il filo: schegge vere, un piano inclinato per ogni cella, allungate verso la punta
        nc = 110 if W < .022 else int(np.clip(230 * (lungo / .86) ** .7, 110, 260)); semi = np.stack([rng.uniform(-W, W, nc), rng.uniform(.0, 1.02 * lungo, nc)], 1); k0 = np.sqrt(2 * W * lungo / nc) ; pol = lambda p: np.stack([p[:, 0], (p[:, 1] - np.abs(p[:, 0]) * 1.3) * .36], 1); P = np.stack([X, Z], -1)[::2, ::2].reshape(-1, 2); di, qi = cKDTree(pol(semi)).query(pol(P), k=2); fm = (H_ // 2, La // 2)
        su = lambda a, modo=Image.BILINEAR: np.asarray(Image.fromarray(a.reshape(fm).astype(np.float32)).resize((La, H_), modo)); spacco = su(di[:, 1] - di[:, 0]); c = semi[qi[:, 0]]; cx = np.clip(((semi[:, 0] + W) / dx).astype(int), 0, La - 1); cz = np.clip(((1 - semi[:, 1] / lungo) * H_).astype(int), 0, H_ - 1); caso = rng.random(nc); ramp = np.interp(semi[:, 1] / lungo, [.16, .32, .78, .92] if W > .022 else [.42, .52, .80, .90], [-.2, .26, .42, 1.6])
        vc = (df[cz, cx] / np.maximum(mezza[cz, cx], 1e-4) < ramp * (.75 + .6 * caso)); vivo = np.asarray(Image.fromarray((vc[qi[:, 0]].reshape(fm) * 255).astype(np.uint8)).resize((La, H_), Image.NEAREST), np.float32) / 255; vivo = np.maximum(vivo, (1 - liscio(.0010, .0022, df)) * liscio(.25, .30, T_ - (0 if W > .022 else .24))); vivo = sf(vivo, .3)
        pend = rng.normal(0, .42, (nc, 2)); piano = su(((P - c) * pend[qi[:, 0]] * [1, .5]).sum(1)); tono = su(caso[qi[:, 0]], Image.NEAREST); costa = 1 - liscio(.0001, .0007, spacco); D = mischia(D, piano * .9 + tono * .0007 - costa * .0005, vivo); fondo = liscio(.9, .0, df / np.maximum(mezza, .001))
        col = mischia(col, np.float32([.20, .072, .014]) * (.25 + 1.25 * tono[..., None] ** 1.5) + np.float32([.16, .10, .04]) * (fondo * tono)[..., None], vivo); col = mischia(col, np.float32([.80, .52, .24]), vivo * costa * .45); met = met * (1 - vivo); ruv = mischia(ruv, .07 + .12 * tono, vivo)
        confine = nd.distance_transform_edt(vivo < .5, sampling=(dz, dx)).astype(np.float32); radice = np.exp(-(confine / .0014) ** 2) * (vivo < .5); dietro = nd.distance_transform_edt(vivo > .5, sampling=(dz, dx)).astype(np.float32)
        luce = luce * (1 - vivo); luce = np.maximum(luce, vivo * (.008 + .07 * tono ** 3 + .62 * np.exp(-dietro / .0017) * (.35 + .65 * tono) + .22 * costa * np.exp(-dietro / .005)))
        crepa = (1 - liscio(.0001, .0005, spacco)) * (1 - vivo) * piatto * liscio(.030, .004, confine) * (n1 * .6 + np.exp(-confine / .007) > .55); crepa = sf(crepa, .25); D -= crepa * .0005; col = mischia(col * (1 - .6 * radice[..., None]), BRACE, crepa); met *= 1 - crepa; luce = np.maximum(luce, crepa * (.35 + .65 * np.exp(-confine / .009)))
    H = Tt * 1.7 + D; cur = H - sf(H, 1.6); alto = np.clip(cur / .00022, 0, 1) * (1 - vivo) * met; basso = np.clip(-cur / .00026, 0, 1); spento = 1 - np.clip(luce * 2, 0, 1)
    col = mischia(col, np.maximum(col * 1.4, ACCIAIO * (.8 if g < 2 else .5)), alto * .45); occ = 1 - .70 * basso * spento; col = col * (1 - .35 * basso * spento * met)[..., None]; ombra = 1 - .55 * np.exp(-Z / .006); col = col * ombra[..., None]
    hz, hx = np.gradient(H); du, dv = 1 / dx, 1 / dz; kk = max(du, dv); nx, ny = -hx / dx * kk / du, hz / dz * kk / dv
    return dict(col=col, met=met, ruv=ruv, luce=luce, occ=occ, nx=nx, ny=ny, pietra=np.maximum(vivo, liscio(.05, .3, luce)), m=m), dict(t=t, f=f, r=r, vert=vert, W=W, Tt=Tt, bw=bw, dz=dz, dx=dx)

# ---------- impugnatura: fogli di materiale ----------
def foglio(nome, giro, lungo, dipingi, rng):
    """un foglio che si avvolge attorno a un tubo: u il giro, z la lunghezza (dal basso all'alto)"""
    _, _, w, h = FOGLI[nome]; forma = (h * SS, w * SS); mz, mt = lungo / forma[0], giro / forma[1]; Z = np.repeat(((1 - (np.arange(forma[0], dtype=np.float32) + .5) / forma[0]) * lungo)[:, None], forma[1], 1); U = np.repeat(((np.arange(forma[1], dtype=np.float32) + .5) / forma[1])[None], forma[0], 0)
    def nuvole(a, b, ott=4): r = rumore(rng, (forma[0], forma[1] * 2), (a / mz, b / mt), ott); k = np.linspace(0, 1, forma[1], dtype=np.float32); return r[:, :forma[1]] * k + r[:, forma[1]:] * (1 - k)   # senza giunta
    s = dict(col=np.zeros(forma + (3,), np.float32), met=np.ones(forma, np.float32), ruv=np.full(forma, .4, np.float32), luce=np.zeros(forma, np.float32), D=np.zeros(forma, np.float32)); dipingi(s, U, Z, nuvole)
    cur = s['D'] - nd.gaussian_filter(s['D'], (.0016 / mz, .0016 / mt), mode=('nearest', 'wrap')); basso = np.clip(-cur / .0003, 0, 1) * (s['luce'] < .1); alto = np.clip(cur / .0003, 0, 1); s['col'] = mischia(s['col'], s['col'] * 1.6 + .01, alto * .5) * (1 - .55 * basso)[..., None]
    D = np.concatenate([s['D'][:, -4:], s['D'], s['D'][:, :4]], 1); kk = max(1 / mz, 1 / mt); return dict(s, occ=1 - .75 * basso, pietra=liscio(.05, .3, s['luce']), nx=-np.gradient(D, axis=1)[:, 4:-4] / mt * kk * mt, ny=np.gradient(s['D'], axis=0) / mz * kk * mz)
FERRI = {0: FERRO * 1.2, 1: np.float32([.30, .295, .285]), 2: np.float32([.085, .088, .095]), 3: np.float32([.060, .060, .066])}
def ferro(g, orlo=False, segno=None):
    """metallo dell'impugnatura; segno(U, Z) = distanza da un'incisione"""
    def f(s, U, Z, nuvole):
        n, q, gr = nuvole(.02, .02), nuvole(.006, .006), nuvole(.0012, .0012, 2); base = (BRONZO * (.30 if g == 0 else .85)) if orlo else FERRI[g]; s['col'][:] = base * (.68 + .5 * n + .16 * gr)[..., None]; s['ruv'][:] = (.44 if g == 0 else .30) + .20 * q; s['D'] += (q - .5) * (.0004 if g == 0 else .00012)
        if g == 0: k = liscio(.55, .85, n * .6 + q * .4); s['col'][:] = mischia(s['col'], RUGGINE * (1.5 if orlo else 1), k * .8); s['met'][:] = 1 - .7 * k; s['ruv'] += .22 * k
        if segno and g:
            o = segno(U, Z); k = 1 - liscio(.0004, .0011, o); s['D'] -= k * .0007
            if g == 1: s['col'][:] = mischia(s['col'], BRONZO * (.7 + .5 * n[..., None]), 1 - liscio(.0002, .0007, o)); s['ruv'][:] = mischia(s['ruv'], .28, k)
            else: d = 1 - liscio(.0002, .0007, o); s['col'][:] = mischia(s['col'] * (1 - .8 * k)[..., None], BRACE, d); s['met'][:] = mischia(s['met'], 0., d); s['luce'][:] = np.maximum(s['luce'], d * (.55 + .4 * q))
    return f
def cuoio(g, lungo):
    pelle = np.float32({0: (.080, .045, .026), 1: (.085, .010, .008), 2: (.070, .013, .012), 3: (.030, .014, .012)}[g]); passo = .0125 if g else .0165
    def f(s, U, Z, nuvole):
        n = nuvole(.02, .02); u = (Z / passo + U) % 1; v = (Z / passo - U) % 1; gradino = liscio(0, .12, u) * (1 - .55 * u); s['met'][:] = 0; s['D'] += gradino * .0013 + (n - .5) * .0003
        s['col'][:] = pelle * (.62 + .55 * n + .45 * liscio(.10, .22, u) * (1 - liscio(.22, .5, u)))[..., None] * (.35 + .65 * liscio(0, .14, u))[..., None]; s['ruv'][:] = .52 + .16 * n
        if g:   # filo ritorto di bronzo nel solco; dal grado 2 si incrocia
            for i, w in enumerate((u, v)[:1 if g == 1 else 2]): k = liscio(.35, .6, np.exp(-(np.minimum(w, 1 - w) / .060) ** 2)); corda = .5 + .5 * np.sin(U * 150 + Z * 1500 * (1 - 2 * i)); s['D'] += k * (.0009 + .0004 * corda); s['col'][:] = mischia(s['col'], BRONZO * (.45 + .6 * corda[..., None]), k); s['met'][:] = np.maximum(s['met'], k); s['ruv'][:] = mischia(s['ruv'], .34, k)
    return f
def pietra_foglio(rng):
    _, _, w, h = FOGLI['pietra']; a, w = h * SS, w * SS; v = 1 - np.arange(a, dtype=np.float32)[:, None] / a; f = np.floor(np.arange(w) / w * 6); lato = np.abs(np.arange(w) / w * 6 - f - .5) * 2; q = rumore(rng, (a, w), (90, 60), 4); tono = np.array([.7, 1.05, .8, 1.15, .75, 1.])[f.astype(int)][None]; sp = liscio(.80, .98, lato)[None]; z = np.zeros((a, w), np.float32)
    return dict(col=np.float32([.24, .088, .018]) * ((.35 + .9 * v ** 1.5) * tono ** 2.2 * (.5 + q))[..., None] + np.float32([.42, .25, .10]) * (sp * np.ones_like(v) * .7)[..., None], met=z, ruv=.08 + .12 * q, luce=.80 * np.exp(-v / .16) + .012 + .10 * liscio(.55, .85, q) * tono ** 2 + .10 * sp * (1 - v), occ=z + 1, nx=z, ny=z, pietra=z + 1)

# ---------- forme ----------
class Forma:
    def __init__(s): s.P, s.N, s.UV, s.I = [], [], [], []
    def griglia(s, P, UV):
        """P (righe, colonne, 3): normali morbide; il verso lo decide dentro->fuori rispetto alla linea di mezzo"""
        n, k = P.shape[:2]; mezzo = P[:, :-1].mean(1, keepdims=True); a = np.gradient(P, axis=0); C = np.concatenate([P[:, -2:-1], P, P[:, 1:2]], 1); b = (C[:, 2:] - C[:, :-2]); N = np.cross(b, a); l = np.linalg.norm(N, axis=-1, keepdims=True); N = np.where(l > 1e-12, N / np.maximum(l, 1e-12), 0)
        if ((P - mezzo) * N).sum() < 0: N = -N
        for i in range(n):   # dove il tubo si chiude la normale segue l'asse
            if np.ptp(P[i], axis=0).max() < 1e-6: j = 1 if i == 0 else n - 2; v = P[i, 0] - mezzo[j, 0]; N[i] = v / np.linalg.norm(v)
        s.dato(P.reshape(-1, 3), N.reshape(-1, 3), UV.reshape(-1, 2), [t for i in range(n - 1) for j in range(k - 1) for t in ((i * k + j, (i + 1) * k + j, i * k + j + 1), (i * k + j + 1, (i + 1) * k + j, (i + 1) * k + j + 1))])
    def dato(s, P, N, UV, T):
        b = len(s.P); P = np.asarray(P, float); N = np.asarray(N, float); s.P += P.tolist(); s.N += N.tolist(); s.UV += np.asarray(UV).tolist()
        for a in T:
            v = np.cross(P[a[1]] - P[a[0]], P[a[2]] - P[a[0]])
            if np.linalg.norm(v) < 1e-12: continue
            m = N[list(a)]; a = a if v @ m.sum(0) > 0 else (a[0], a[2], a[1]); w = np.cross(P[a[1]] - P[a[0]], P[a[2]] - P[a[0]]); k = int(np.argmax(N[list(a)] @ w)); s.I += [b + a[k], b + a[(k + 1) % 3], b + a[(k + 2) % 3]]   # per primo il vertice che guarda più dritto
    def tubo(s, linea, ra, rb, nome, K=12, v=(0, 1), quadro=1., giri=1):
        """sezione a ellisse lungo una linea nel piano xz (o nello spazio): ra nel piano, rb lungo lo spessore"""
        c = np.asarray(linea, float); n = len(c); ra = np.broadcast_to(ra, n); rb = np.broadcast_to(rb, n); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); y = np.eye(3)[1 if np.abs(t[:, 1]).max() < .995 else 2 * int(np.abs(t[:, 0]).max() > np.abs(t[:, 2]).max())]; e2 = y - t * (t @ y)[:, None]; e2 /= np.linalg.norm(e2, axis=1, keepdims=True); e1 = np.cross(t, e2); a = np.linspace(0, 2 * np.pi, K + 1); ca, sa = (np.sign(k) * np.abs(k) ** quadro for k in (np.cos(a), np.sin(a)))
        P = c[:, None] + e1[:, None] * (ra[:, None] * ca)[..., None] + e2[:, None] * (rb[:, None] * sa)[..., None]; q = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); q = v[0] + (v[1] - v[0]) * q / q[-1]; x0, y0, w, h = FOGLI[nome]
        s.griglia(P, np.stack(np.broadcast_arrays((x0 + 2 + np.linspace(0, giri, K + 1)[None] * (w - 4)) / L, (y0 + 2 + (1 - q[:, None]) * (h - 4)) / L), -1))
    def cristallo(s, o, asse, l, r, rng, k=6):
        asse = np.array(asse, float); asse /= np.linalg.norm(asse); e1 = np.cross(asse, [1, 0, 0] if abs(asse[1]) > .95 else [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(asse, e1); o = np.array(o, float); x0, y0, w, h = FOGLI['pietra']; t = np.arange(k) / k * 2 * np.pi + rng.uniform(0, 1); m = rng.uniform(.75, 1.2, k); punta = o + asse * l + e1 * r * rng.uniform(-.5, .5); alt = rng.uniform(.55, .80, k)
        anel = lambda q, su: np.array([o + (e1 * np.cos(t[j]) + e2 * np.sin(t[j])) * r * q * m[j] + asse * l * (su[j] if np.ndim(su) else su) for j in range(k)]); B, C = anel(.72, -.10), anel(1., alt)
        for j in range(k):
            i = (j + 1) % k
            for F, V in (((B[j], B[i], C[i], C[j]), (0, 0, alt[i], alt[j])), ((C[j], C[i], punta), (alt[j], alt[i], 1))):
                n = np.cross(F[1] - F[0], F[2] - F[0]); n /= np.linalg.norm(n); n = n if n @ (np.mean(F, 0) - (o + asse * l * .5)) > 0 else -n; u0, u1 = (j + .08) / k, (j + .92) / k; U = (u0, u1, u1, u0) if len(F) == 4 else (u0, u1, (u0 + u1) / 2)
                s.dato(F, [n] * len(F), [((x0 + u * w) / L, (y0 + h * (1 - np.clip(q, .02, .98))) / L) for u, q in zip(U, V)], [(0, 1, 2)] + ([(0, 2, 3)] if len(F) == 4 else []))

def curva(d, s):
    """linea di mezzo della lama: (x, z) e verso del filo; la scimitarra piega all'indietro"""
    k = d.get('curva', 0); t = s / d['lungo']
    if not k: return np.stack([0 * s, s], 1), np.stack([1 + 0 * s, 0 * s], 1)
    a = 2.2 * k * np.clip(t - .12, 0, None) ** 1.25 / d['lungo'] * 1.0; q = np.linspace(0, 1, 400); an = -2.2 * k * np.clip(q - .12, 0, None) ** 1.25 / .76; cx = np.concatenate([[0], np.cumsum(np.sin((an[1:] + an[:-1]) / 2))]) * d['lungo'] / 399 + .0; cz = np.concatenate([[0], np.cumsum(np.cos((an[1:] + an[:-1]) / 2))]) * d['lungo'] / 399; A_ = np.interp(t, q, an)
    return np.stack([np.interp(t, q, cx), np.interp(t, q, cz)], 1), np.stack([np.cos(A_), -np.sin(A_)], 1)

def pezzo_lama(F, d, b):
    lungo = d['lungo']; t = np.unique(np.clip(np.concatenate([np.linspace(0, 1, 24 if not d.get('curva') else 34), [.5, .97], b['vert']]), 0, 1).round(5)); t = t[np.concatenate([[True], np.diff(t) > .0012])]; meta = int(np.argmin(np.abs(t - .5))); t[meta] = .5
    f, r = np.interp(t, b['t'], b['f']), np.interp(t, b['t'], b['r']); C, n = curva(d, t * lungo); R, c0 = b['Tt'].shape; col = np.array([-1, -.80, -.55, -.25, 0, .25, .55, .80, 1.])
    X = np.where(col[None] < 0, col[None] * r[:, None], col[None] * f[:, None]); Y = nd.map_coordinates(b['Tt'], [((1 - t)[:, None] * R - .5) * np.ones_like(X), (X + b['W']) / b['dx'] - .5], order=1, mode='nearest'); Y[:, [0, -1]] = .00025; Y[-1] = .00025
    for lato in (1, -1):
        for striscia, righe in ((0, range(meta, len(t))), (1, range(0, meta + 1))):
            i = np.array(list(righe)); p = np.stack([C[i, 0, None] + n[i, 0, None] * X[i], lato * Y[i], C[i, 1, None] + n[i, 1, None] * X[i]], -1); riga = (1 - t[i]) * 2 * MEZZA - striscia * MEZZA + BORDO
            uv = np.stack(np.broadcast_arrays((striscia * 320 + 6 + (X[i] / b['W'] * .5 + .5) * LARGA) / L, riga[:, None] / L), -1); k = len(col)
            F.dato(p.reshape(-1, 3), np.tile([0, lato, 0], (len(i) * k, 1)), uv.reshape(-1, 2), [q for a in range(len(i) - 1) for j in range(k - 1) for q in ((a * k + j, a * k + j + 1, (a + 1) * k + j), (a * k + j + 1, (a + 1) * k + j + 1, (a + 1) * k + j))])

def forme(d, g, b, rng):
    F = Forma(); pezzo_lama(F, d, b); G, gs, sale, punte = d['guardia']; Li, gr = d['impugna'], d['grosso']; pw, ps, ph = d['pomo']; G *= (1, 1.04, 1.12, 1.12)[g]; sale *= (1, 1.2, 1.9, 2.1)[g]
    # guardia: una sbarra che si allarga alle punte e si ingrossa dove passa la lama
    x = np.array([-1.03, -1.02, -.97, -.90, -.80, -.62, -.40, -.24, -.15, 0, .15, .24, .40, .62, .80, .90, .97, 1.02, 1.03]); a = np.abs(x); z = sale * a ** 2.2 - gs * .55; cen = np.exp(-(a / .20) ** 4)
    ra = gs * (np.interp(a, [0, .24, .62, .80, .92, 1.0, 1.02, 1.03], [1.35, .86, .62, .74, punte * .80, punte * .60, punte * .3, 0])); rb = gs * (np.interp(a, [0, .15, .24, .62, .86, .95, 1.02, 1.03], [1.30, 1.25, .86, .60, .70, .72, .3, 0]))
    if g == 0: ra = gs * np.interp(a, [0, .24, .80, .95, 1.02, 1.03], [1.15, .80, .70, .85, .5, 0]); rb = gs * np.interp(a, [0, .24, .80, .95, 1.02, 1.03], [1.2, .80, .66, .72, .4, 0])
    F.tubo(np.stack([x * G, 0 * x, z], 1), ra, np.maximum(rb, (d['spesso'] * 1.7) * cen * (a < .3)), 'guardia', 14, quadro=.75)
    # ghiera, impugnatura, ghiera, pomo
    giu_ = -gs * 1.0; h = lambda q: giu_ - q * Li; v = np.array([0, .04, .30, .52, .75, .96, 1.]); F.tubo(np.stack([0 * v, 0 * v, h(1 - v)], 1), gr * np.array([.86, .88, 1.0, 1.10, 1.0, .92, .90]), gr * .82 * np.array([.88, .90, 1.0, 1.06, 1.0, .92, .90]), 'presa', 14)
    def anello(z0, r, alto, sch=.86): F.tubo([(0, 0, z0 + k * alto) for k in (-.5, -.46, -.22, .22, .46, .5)], r * np.array([.6, .92, 1.08, 1.08, .92, .6]), r * sch * np.array([.6, .92, 1.08, 1.08, .92, .6]), 'barra', 14)
    anello(h(.015), gr * 1.10, .010); anello(h(.985), gr * 1.08, .010)
    if d.get('presa2') is not None: anello(h(.46), gr * 1.22, .012)
    if g >= 2: anello(h(.075), gr * 1.02, .004)
    z1 = h(1.) - ph * .5 + .002; k = np.array([-.5, -.485, -.40, -.22, 0, .22, .38, .46, .5]); tondo = np.array([0, .30, .62, .92, 1., .88, .62, .50, .48]); F.tubo(np.stack([0 * k, 0 * k, z1 + k * ph], 1), pw * tondo, ps * np.array([0, .34, .66, .92, 1., .92, .74, .66, .64]), 'pomo', 16)
    if g: F.tubo([(0, 0, z1 - ph * .5 + q) for q in (-.009, -.0085, -.004, .001, .003)], np.array([0, .4, .62, .5, .4]) * ps * .5, np.array([0, .4, .62, .5, .4]) * ps * .5, 'barra', 10)
    if g:   # al centro della guardia: borchia di bronzo, poi pietra
        for s in (1, -1):
            if g == 1: q = np.array([0, .5, .85, 1.]); F.tubo([(0, s * (gs * 1.22 + .0045 * e), -gs * .55) for e in q] if False else np.stack([0 * q + np.array([0, 0, 0, 0]), s * (gs * 1.22 + .0045 * q), 0 * q - gs * .55 + q * 1e-6], 1), gs * .62 * np.sqrt(np.clip(1.0 - q ** 2, 0, 1)), gs * .62 * np.sqrt(np.clip(1.0 - q ** 2, 0, 1)), 'barra', 10)
            else: F.cristallo((0, s * gs * 1.05, -gs * .55), (0, s, .0001), gs * (1.05 if g == 2 else 1.4), gs * (.62 if g == 2 else .72), rng, 6)
    if d.get('arco'):   # guardamano: dalla guardia al pomo, davanti alle dita
        q = np.linspace(0, 1, 13); fx = G * .62; cx = fx * np.sin(np.pi * (.5 + .5 * q)) ** .55 * 1. + 0; cz = -gs * .55 + (z1 + gs * .55) * (1 - np.cos(np.pi * q * .5) ** 1.0); w = gs * (.42 + .22 * np.sin(np.pi * q)); F.tubo(np.stack([np.maximum(cx, pw * .5), 0 * q, cz], 1), w * .8, w * 1.15, 'barra', 8, giri=1)
    if d.get('gabbia'):  # stocco: anelli che abbracciano la lama, uno per lato
        q = np.linspace(0, np.pi, 13)
        for s in (1, -1):
            for ampio, alto, w in ((.044, .030, .0036), (.034, -.022, .0030)): F.tubo(np.stack([np.cos(q) * G * (.42 if alto > 0 else .34), s * np.sin(q) * ampio, -gs * .5 + np.sin(q) * alto], 1), w, w, 'barra', 7)
    if g >= 2:   # artigli che salgono dalla guardia a stringere la lama
        W0 = float(np.interp(.03, b['t'], b['f']))
        for s in (1, -1):
            q = np.linspace(0, 1, 7); al = min(.075, d['lungo'] * .13); F.tubo(np.stack([s * (W0 * (1.10 + .55 * np.sin(q * np.pi * .8)) + gs * .35 * (1 - q)), 0 * q, -gs * .4 + q * al], 1), gs * .80 * (1 - q) ** .7 + .0002, gs * .85 * (1 - q) ** .7 + .0002, 'pomo', 8)
    if g == 3:   # cristalli veri: crescono dalla guardia, dalle punte e dal pomo
        W0 = float(np.interp(.05, b['t'], b['f'])); e = (d['lungo'] / .86) ** .5
        for x, y, a, l, r in ((W0 * 1.25, .004, 22, .078, .0088), (W0 * 1.75, -.004, 40, .052, .0074), (-W0 * 1.25, -.004, -20, .092, .0094), (-W0 * 1.8, .004, -44, .048, .0070), (W0 * 1.0, -.007, 10, .050, .0066), (-W0 * 1.0, .007, -8, .056, .0068)): F.cristallo((x, y, -gs * .2), (np.sin(np.radians(a)), y * 12, np.cos(np.radians(a))), l * e, r * e, rng)
        F.cristallo((0, 0, z1 - ph * .34), (.05, 0, -1), ph * 1.15, ps * .62, rng)
        for s in (1, -1): F.cristallo((s * G * .97, 0, sale - gs * .5), (s * 1, 0, .9), .030 * e, gs * .62, rng)
    return tuple(np.float32(v) for v in (F.P, F.N, F.UV)) + (np.array(F.I),)

def fai(nome, g):
    d = TIPI[nome]; rng = np.random.default_rng(sum(map(ord, nome))); la, b = lama(d, g, rng); G, gs, _, _ = d['guardia']; N = L * SS; vicino = nd.distance_transform_edt(~la['m'], return_distances=False, return_indices=True); S = {k: np.zeros((N, N) + ((3,) if k == 'col' else ()), np.float32) for k in ('col', 'met', 'ruv', 'luce', 'occ', 'nx', 'ny', 'pietra')}; S['occ'] += 1; S['ruv'] += .5
    H_ = 2 * MEZZA * SS
    for k in S:
        a = la[k][vicino[0], vicino[1]]
        for s in (0, 1): righe = np.clip(np.arange(N) - BORDO * SS + s * MEZZA * SS, 0, H_ - 1); cx = np.clip(np.arange(318 * SS) - 6 * SS, 0, LARGA * SS - 1); S[k][:, s * 320 * SS:s * 320 * SS + 318 * SS] = a[righe][:, cx]
    lg = 2.06 * G; onda = lambda U, Z: np.minimum(np.abs(np.abs(U - .25 - .5 * (U > .5)) * .06 - .0065 - .0025 * np.sin(Z * 260)), 9.) + (np.abs(Z / lg - .5) < .10) * 1. + (np.abs(Z / lg - .5) > .42) * 1.
    cerchi = lambda U, Z: np.abs(np.hypot((U - .25 - .5 * (U > .5)) * d['pomo'][0] * 5.0, Z - d['pomo'][2] * .5) - d['pomo'][0] * .56)
    fogli = {'presa': foglio('presa', .085, d['impugna'], cuoio(g, d['impugna']), rng), 'pomo': foglio('pomo', d['pomo'][0] * 5.4, d['pomo'][2], ferro(g, segno=cerchi), rng), 'guardia': foglio('guardia', gs * 5.4, lg, ferro(g, segno=onda), rng), 'barra': foglio('barra', .05, .05, ferro(g, orlo=True), rng), 'pietra': pietra_foglio(rng)}
    for n, p in fogli.items():
        x, y, w, h = (q * SS for q in FOGLI[n]); o = 4 * SS   # il colore sborda di 4 pixel, così da lontano non entrano altri fogli
        for k in S: S[k][y - o:y + h + o, x - o:x + w + o] = np.pad(p[k], ((o, o), (o, o)) + ((0, 0),) * (p[k].ndim - 2), mode='edge')
    nn = np.stack([S['nx'], S['ny'], np.ones_like(S['nx'])], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); nn = giu(nn); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    foto = {'colore': srgb(giu(S['col'])), 'rilievo': nn * .5 + .5, 'orm': np.concatenate([giu(S['occ']), np.clip(giu(S['ruv']), .05, 1), np.clip(giu(S['met']), 0, 1)], -1)}
    if g >= 2: foto['luce'] = np.concatenate([np.repeat(srgb(giu(S['luce'])), 3, -1), giu(np.clip(S['pietra'], 0, 1))], -1)
    A.scrivi(g, forme(d, g, b, np.random.default_rng(7)), A.comprimi(foto, {'colore': 82, 'rilievo': 72, 'orm': 68, 'luce': 74}), nome, d['presa'], d.get('presa2'), 'spade_vive.py')

if __name__ == '__main__':
    for q in sys.argv[1:] or TIPI:
        n, _, g = q.partition(':')
        for k in ([int(g)] if g else range(4)): fai(n, k)
