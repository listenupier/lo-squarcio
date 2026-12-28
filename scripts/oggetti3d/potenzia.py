#!/usr/bin/env python3
"""Come cambia un'arma quando si potenzia: legge art/o_<id>.webp e scrive o_<id>_1, _2 e _3.webp.
+1 Rifinita: metallo pulito e filo lucido, impugnatura rifasciata di rosso. +2 Incisa: segni di lumite accesi. +3 Viva: la lumite cresce fuori dall'arma, la sagoma cambia.
Parte dal disegno che c'è, provvisorio o dipinto: quando arriva un disegno nuovo di un'arma basta rilanciarlo su quell'arma.
Uso: potenzia.py [id ...]    (serve pillow, numpy, scipy)"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')
L = 512
LUMITE = np.float32([1., .93, .76])
# dove sta la parte che ferisce (segni e cristalli) e dove si impugna: cerchi in frazioni del disegno (x, y, raggio)
LAMA = [(.62, .38, .30), (.86, .14, .22)]; PRESA = [(.17, .83, .15)]
TESTA = [(.78, .22, .27)]
ARMI = {
 'pugnale': (LAMA, [(.21, .79, .17)]), 'spada_corta': (LAMA, PRESA), 'spada_lunga': (LAMA, PRESA), 'spadone': (LAMA, PRESA), 'stocco': (LAMA, PRESA), 'scimitarra': (LAMA, [(.13, .84, .12)]),
 'falcetto': ([(.62, .30, .42)], [(.17, .72, .17)]), 'bastone': ([(.80, .17, .20), (.20, .83, .20)], [(.5, .5, .14)]), 'scettro': (TESTA, [(.30, .70, .13)]), 'mazza': (TESTA, [(.2, .8, .22)]), 'randello': ([(.78, .22, .28)], [(.2, .8, .2)]),
 'lancia': (TESTA, [(.44, .56, .14)]), 'giavellotto': (TESTA, [(.40, .60, .12)]), 'ascia_lancio': ([(.70, .28, .34)], [(.20, .80, .20)]), 'guanti_ferrati': ([(.24, .30, .24), (.72, .24, .24)], []), 'fionda': ([(.5, .86, .2)], [(.66, .1, .12)]),
 'arco_corto': ([(.62, .14, .26), (.45, .90, .26)], [(.70, .57, .11)]), 'arco_lungo': ([(.62, .18, .30), (.36, .82, .30)], [(.60, .53, .09)]), 'arco_composito': ([(.60, .20, .28), (.40, .84, .28)], [(.55, .56, .12)]),
 'balestra_leggera': ([(.72, .30, .40)], [(.13, .86, .16)]), 'balestra_pesante': ([(.72, .30, .40)], [(.13, .86, .16)]), 'balestra_mano': ([(.76, .28, .40)], [(.10, .88, .15)]),
 'frusta': ([(.62, .36, .42)], [(.17, .80, .17)]), 'ascia_battaglia': ([(.66, .26, .32)], [(.2, .8, .2)]), 'martello_guerra': ([(.64, .24, .34)], [(.2, .8, .2)]), 'mazzafrusto': ([(.70, .40, .22)], [(.22, .76, .2)]),
 'tridente': (TESTA, [(.36, .64, .14)]), 'ascia_bipenne': ([(.58, .24, .34)], [(.2, .8, .2)]), 'maglio': ([(.62, .16, .34)], [(.2, .8, .2)]), 'alabarda': ([(.62, .30, .36)], [(.30, .72, .14)]), 'falce_guerra': ([(.72, .22, .34)], [(.32, .70, .14)]), 'picca': (TESTA, [(.38, .62, .14)])
}
# segni inventati per il gioco: tratti in un riquadro 1 x 1.7
SEGNI = [[((.5, 0), (.5, 1.7)), ((.5, .3), (1, .8)), ((.5, 1.0), (0, .6))], [((.2, 0), (.2, 1.7)), ((.2, .2), (.9, .85)), ((.9, .85), (.2, 1.3))], [((0, 0), (1, 1.7)), ((1, .3), (.35, .95))],
         [((.5, 0), (0, .85)), ((0, .85), (.5, 1.7)), ((.5, 1.7), (1, .85)), ((.5, .5), (.5, 1.2))], [((.1, .1), (.9, .1)), ((.5, .1), (.5, 1.7)), ((.15, 1.1), (.85, .8))], [((0, .2), (.5, .9)), ((1, .2), (.5, .9)), ((.5, .9), (.5, 1.7))], [((.15, 0), (.85, .6)), ((.85, .6), (.15, 1.1)), ((.15, 1.1), (.85, 1.7))]]

yy, xx = np.mgrid[0:L, 0:L].astype(np.float32) / L
def zona(cerchi, sfuma=.05):
    m = np.zeros((L, L), np.float32)
    for x, y, r in cerchi: m = np.maximum(m, np.clip((r - np.hypot(xx - x, yy - y)) / sfuma, 0, 1))
    return m
def sfoca(a, s): return nd.gaussian_filter(a, s)

def lucida(c, al, presa):
    lum = c @ np.float32([.3, .59, .11]); sat = (c.max(-1) - c.min(-1)) / (c.max(-1) + .02)
    metallo = np.clip((.34 - sat) / .12, 0, 1) * np.clip((lum - .035) / .05, 0, 1); metallo = sfoca(metallo, 1.1)
    # via la ruggine: la luce resta, le macchie si spianano
    liscia = sfoca(lum * al, 2.2) / (sfoca(al, 2.2) + 1e-3); v = liscia + (lum - liscia) * .55; v = np.clip(v * 1.42 + .015, 0, 1) ** 1.02
    pulito = v[..., None] * np.float32([1.0, .985, .95]); c = c * (1 - metallo[..., None]) + pulito * metallo[..., None]
    dentro = nd.distance_transform_edt(al > .5); filo = np.clip(1 - np.abs(dentro - 1.6) / 1.5, 0, 1) * metallo; alto = np.clip(.75 + (.5 - yy) * .8, .35, 1)
    c = c + (filo * alto * .30)[..., None] * np.float32([1, .97, .9])
    k = zona(presa) * (1 - metallo * .6) if presa else 0 * lum
    rosso = np.clip(lum * 1.9 + .035, 0, 1)[..., None] * np.float32([.70, .115, .085]); return np.clip(c * (1 - .85 * k[..., None]) + rosso * .85 * k[..., None], 0, 1), metallo

def segni(al, z, seme):
    """segni lungo la parte più larga della zona: (accesi, cavo) come maschere"""
    d = nd.distance_transform_edt(al > .5); S = 4; acceso = Image.new('L', (L * S, L * S)); p = ImageDraw.Draw(acceso); libero = (z > .55) & (d >= 3.2); posti = []; rng = np.random.default_rng(seme)
    liscia = sfoca(d, 1.5)
    cresta = (liscia >= nd.maximum_filter(liscia, 7) - .35) & libero
    while cresta.any() and len(posti) < 16:
        v = np.where(cresta, liscia, 0); y, x = np.unravel_index(np.argmax(v), v.shape); r = d[y, x]; posti.append((x, y, r)); cresta &= np.hypot(xx * L - x, yy * L - y) > max(17, r * 1.75)
    for i, (x, y, r) in enumerate(posti):
        w = max(10, r * 1.6); m = (np.abs(xx * L - x) < w) & (np.abs(yy * L - y) < w) & (al > .5); q = np.stack([xx[m] * L - x, yy[m] * L - y]); e, u = np.linalg.eigh(q @ q.T); a = u[:, 1]; a = a if a[1] < 0 else -a; b = np.array([-a[1], a[0]])
        if r < 5: g = [((.5, 0), (.5, 1.7))]; alto = 5.5; largo = 4
        else: g = SEGNI[int(rng.integers(len(SEGNI)))]; largo = min(17, r * .92); alto = largo * .95
        for s0, s1 in g:
            P = [((x + b[0] * (u0 - .5) * largo - a[0] * (v0 - .85) * alto) * S, (y + b[1] * (u0 - .5) * largo - a[1] * (v0 - .85) * alto) * S) for u0, v0 in (s0, s1)]
            p.line(P, fill=255, width=int(S * (1.7 if r < 9 else 2.3)), joint='curve')
    return np.asarray(acceso.resize((L, L), Image.LANCZOS), np.float32) / 255 * (al > .4)

def cristallo(h, r, giro, luce):
    """un cristallo a sei facce visto di lato, base in basso al centro: (rgb, alfa) già girato"""
    S = 4; q = int(h * 2.6); im = Image.new('RGBA', (q * S, q * S)); p = ImageDraw.Draw(im); cx, b = q / 2, q / 2; f = [-1, -.42, .38, 1]; toni = [.92, .62, .30] if luce > 0 else [.30, .62, .92]
    P = lambda u, k, w: ((cx + u * r * w) * S, (b - h * k) * S)
    for i in range(3):
        t = tuple(int(255 * min(1, v * toni[i])) for v in (.93, .87, .74)); p.polygon([P(f[i], -.12, .62), P(f[i + 1], -.12, .62), P(f[i + 1], .60, 1), P(f[i], .60, 1)], fill=t + (255,))
        t = tuple(int(255 * min(1, v * (toni[i] * .85 + .15))) for v in (1., .95, .80)); p.polygon([P(f[i], .60, 1), P(f[i + 1], .60, 1), P(.10, 1, 1)], fill=t + (255,))
    for i in (1, 2): p.line([P(f[i], -.1, .62), P(f[i], .60, 1), P(.10, 1, 1)], fill=(255, 250, 236, 150), width=S // 2)
    return im.resize((q, q), Image.LANCZOS).rotate(giro, Image.BICUBIC)

def cresce(al, z, seme):
    """grappoli di cristalli che escono dal bordo dell'arma, nella parte che ferisce"""
    m = al > .5; d = nd.distance_transform_edt(m); fuori = nd.distance_transform_edt(~m); s = sfoca(np.where(m, d, -fuori), 3); gy, gx = np.gradient(s); rng = np.random.default_rng(seme + 5)
    bordo = m & (d < 1.6) & (z > .5) & (xx > .06) & (xx < .94) & (yy > .06) & (yy < .94); im = Image.new('RGBA', (L, L)); posti = np.argwhere(bordo); presi = []
    if not len(posti): return im
    # prima i punti più rientrati: lì la lumite attecchisce, e non copre il filo
    corpo = nd.uniform_filter(m.astype(np.float32), 41)[bordo]; ordine = np.argsort(-corpo + rng.random(len(corpo)) * .10)
    for k in ordine:
        y, x = posti[k]
        if any(np.hypot(x - a, y - b) < 88 for a, b in presi): continue
        presi.append((x, y))
        if len(presi) >= 3: break
    # tre ciuffi, il primo grande: schegge quasi parallele, piegate verso la punta dell'arma come spinte dal colpo
    GRUPPI = [((50, 13, -7), (38, -12, 7), (84, 2, 0), (28, 24, -14)), ((36, 12, -5), (56, -2, 1)), ((28, 14, -4), (42, 0, 1))]
    for (x, y), gruppo in zip(presi, GRUPPI):
        n = np.array([-gx[y, x], -gy[y, x]]); n /= np.hypot(*n) + 1e-6; v = n * .85 + np.array([.7, -.7]) * .75; v /= np.hypot(*v) + 1e-6; t = np.array([-v[1], v[0]])
        for h, giu, sx in gruppo:
            h = h * rng.uniform(.92, 1.1); a = math.degrees(math.atan2(-v[0], -v[1])) + giu; q = cristallo(h, h * .105 + 1.2, a, -1 if v[0] > 0 else 1); im.alpha_composite(q, (max(0, int(x + t[0] * sx - n[0] * 5 - q.width / 2)), max(0, int(y + t[1] * sx - n[1] * 5 - q.height / 2))))
    return im

def componi(c, al, luci, forza, alone):
    """accende le maschere di luce e spande un alone anche fuori dalla sagoma"""
    vicino = sfoca(luci, 2.6) * 1.5; largo = sfoca(luci, 13) * alone; c = np.clip(c + (luci * forza)[..., None] * LUMITE + (vicino * .75)[..., None] * LUMITE * np.float32([1, .82, .5]), 0, 1)
    g = np.clip(largo, 0, .55); out = g + al * (1 - g); tinta = np.float32([1, .84, .55]); rgb = (c * al[..., None] + tinta * (g * (1 - al))[..., None]) / np.maximum(al + g * (1 - al), 1e-3)[..., None]
    return np.clip(rgb + (largo * .30)[..., None] * tinta * al[..., None], 0, 1), np.clip(al + g * (1 - al), 0, 1)

def salva(rgb, al, f): Image.fromarray((np.concatenate([rgb, al[..., None]], -1) * 255 + .5).astype(np.uint8)).save(f, quality=82, method=6, alpha_quality=88)

def fai(id_):
    a = np.asarray(Image.open(os.path.join(ART, f'o_{id_}.webp')).convert('RGBA').resize((L, L), Image.LANCZOS), np.float32) / 255; c, al = a[..., :3], a[..., 3]; lama, presa = ARMI[id_]; z = zona(lama); seme = sum(map(ord, id_)); via = lambda g: os.path.join(ART, f'o_{id_}_{g}.webp')
    c1, _ = lucida(c, al, presa); salva(c1, al, via(1))
    s = segni(al, z, seme); cavo = np.clip(sfoca(s, 1.6) * 1.6, 0, 1)[..., None]; c2 = c1 * (1 - .72 * cavo); r2, a2 = componi(c2, al, s, 1.0, 1.7); salva(r2, a2, via(2))
    q = np.asarray(cresce(al, z, seme), np.float32) / 255; ka = q[..., 3]; ombra = np.clip(sfoca(ka, 3) * .8, 0, 1)[..., None]; c3 = c2 * (1 - .55 * ombra); al3 = ka + al * (1 - ka); c3 = (q[..., :3] * ka[..., None] + c3 * (al * (1 - ka))[..., None]) / np.maximum(al3, 1e-3)[..., None]
    luci = np.clip(s * (1 - ka) + ka * .035, 0, 1); r3, a3 = componi(c3, al3, luci, .95, 2.3); salva(r3, a3, via(3))

# le armi rifatte in 3D hanno figure fotografate dal modello (foto_armi.js): qui si toccano solo se chieste per nome
RIFATTE = {'ascia_battaglia', 'pugnale', 'spada_corta', 'scimitarra', 'stocco', 'spada_lunga', 'spadone', 'bastone', 'scettro', 'mazza', 'randello', 'martello_guerra', 'maglio', 'lancia', 'giavellotto', 'picca', 'tridente', 'arco_corto', 'arco_lungo', 'arco_composito', 'balestra_mano', 'balestra_leggera', 'balestra_pesante', 'ascia_bipenne', 'ascia_lancio', 'alabarda', 'falce_guerra', 'falcetto', 'mazzafrusto', 'frusta', 'guanti_ferrati', 'fionda'}; CHIESTE = sys.argv[1:] or [i for i in ARMI if i not in RIFATTE]
for i in CHIESTE: fai(i)
# da quale disegno vengono: test/negozio.test.js avvisa se un'arma ha un disegno nuovo e gli aspetti potenziati sono rimasti vecchi
REG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'potenziate.json'); reg = json.load(open(REG)) if os.path.exists(REG) else {}
reg.update({i: hashlib.sha1(open(os.path.join(ART, f'o_{i}.webp'), 'rb').read()).hexdigest() for i in CHIESTE}); json.dump(dict(sorted(reg.items())), open(REG, 'w'), indent=1)
print('peso KB', sum(os.path.getsize(os.path.join(ART, f'o_{i}_{g}.webp')) for i in (CHIESTE) for g in (1, 2, 3)) // 1024)
