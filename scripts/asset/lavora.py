"""Controlli e conversioni di un singolo asset. Ogni funzione torna (dati o None, errori, avvisi).
Un errore ferma quel pezzo; un avviso lo lascia passare ma finisce nel rapporto."""
import io, os, re
import numpy as np
from PIL import Image, ImageFilter
from xml.etree import ElementTree as ET
Image.MAX_IMAGE_PIXELS = 80_000_000
ALTO, LUCE = 512, 74            # figure: altezza in pixel e chiarezza media voluta (0-255)
GRIGIO = np.array([.3, .59, .11], 'f4')


def apri(f, modo):
    im = Image.open(f); im.load(); return im.convert(modo)


def macchia_grande(m):
    """solo il corpo della figura: riempie dal punto pieno più vicino al centro, a un quarto della grandezza"""
    b = np.asarray(Image.fromarray((m * 255).astype('u1')).resize((m.shape[1] // 4, m.shape[0] // 4), Image.BOX)) > 60
    if not b.any(): return m
    p = np.argwhere(b); y, x = p[((p - np.array(b.shape) / 2) ** 2).sum(1).argmin()]
    v = np.zeros_like(b); v[y, x] = True
    while True:                 # si allarga di una casella per volta restando dentro la sagoma
        n = v.copy(); n[1:] |= v[:-1]; n[:-1] |= v[1:]; n[:, 1:] |= v[:, :-1]; n[:, :-1] |= v[:, 1:]; n &= b
        if n.sum() == v.sum(): break
        v = n
    g = Image.fromarray((v * 255).astype('u1')).filter(ImageFilter.MaxFilter(5)).resize((m.shape[1], m.shape[0]), Image.BILINEAR)
    return np.asarray(g) > 100


def figura(f):
    er, av = [], []
    im = Image.open(f); im.load(); w, h = im.size
    if im.mode not in ('RGBA', 'LA', 'PA') and 'transparency' not in im.info: return None, ['lo sfondo non è trasparente'], av
    a = np.asarray(im.convert('RGBA')).astype('f4'); A = a[..., 3]
    if max(A[0, 0], A[0, -1], A[-1, 0], A[-1, -1]) > 20 or (A < 10).mean() < .2: return None, ['lo sfondo non è davvero trasparente'], av
    al = np.clip((A - 70) / 150, 0, 1); intero = al.sum(); corpo = al * macchia_grande(al > .5)
    if not corpo.any(): return None, ['il file è vuoto'], av
    if corpo.sum() < .95 * intero: av.append(f'ci sono parti staccate dal corpo ({100 * (1 - corpo.sum() / intero):.0f}%): le ho tenute, guardare che non siano macchie')
    else: al = corpo
    velo = ((A > 12) & (A < 70)).sum() / max(1, (A >= 70).sum())
    if velo > .12: av.append('alone semitrasparente attorno alla figura: l\'ho tolto')
    ys, xs = np.where(al > .3); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; fw, fh = x1 - x0, y1 - y0
    if y0 <= 1 or x0 <= 1 or x1 >= w - 1 or y1 >= h - 1: er.append('la figura è tagliata dal bordo dell\'immagine')
    if fh < 600: er.append(f'figura troppo piccola: {fh} px di altezza, ne servono almeno 900')
    elif fh < 880: av.append(f'figura un po\' piccola: {fh} px di altezza invece di 1000')
    if fw / fh > .95: av.append(f'figura molto larga ({fw / fh:.2f} volte l\'altezza): può coprire le caselle vicine')
    sotto = np.where(al[y1 - max(4, fh // 14):y1].max(0) > .3)[0]; appoggio = (sotto.min() + sotto.max()) / 2
    if (w, h) == (1200, 1200) and abs(appoggio - 600) < .2 * fw and abs(y1 - 1100) < 60: piede = 600      # tela concordata: il punto è quello del documento
    else:
        piede = appoggio
        if (w, h) == (1200, 1200): av.append(f'piedi fuori posto: circa ({appoggio:.0f},{y1}) invece di (600,1100); ho usato quelli veri')
    pieno = al > .9; L = a[..., :3] @ GRIGIO; m = float(np.median(L[pieno]))
    if m < 22: av.append(f'figura molto scura (chiarezza {m:.0f}, meglio sopra 40): schiarita, ma si perde dettaglio')
    g = float(np.clip(np.log(LUCE / 255) / np.log(max(m, 6) / 255), .55, 1))      # alza le ombre senza bruciare i chiari
    rgb = 255 * (a[y0:y1, x0:x1, :3] / 255) ** g
    out = Image.fromarray(np.dstack([rgb, al[y0:y1, x0:x1] * 255]).clip(0, 255).astype('u1')).resize((round(fw * ALTO / fh), ALTO), Image.LANCZOS)
    return dict(img=out, lati=round(fw / fh, 3), piede=round(float((piede - x0) / fw), 3), alta=int(fh), chiarezza=m), er, av


def coppia(fr, re_):
    """fronte e retro devono essere la stessa persona"""
    av = []
    if abs(fr['alta'] / re_['alta'] - 1) > .08: av.append(f"fronte e retro hanno altezze diverse ({fr['alta']} e {re_['alta']} px): girandosi cambierebbe statura")
    if max(fr['chiarezza'], re_['chiarezza']) > 1.8 * min(fr['chiarezza'], re_['chiarezza']) + 5: av.append('fronte e retro hanno luce molto diversa')
    return av


def giunture(v):
    """quanto si vede il salto ai bordi quando la texture si ripete: 1 = come dentro l'immagine"""
    dentro = max(np.abs(np.diff(v, axis=0)).mean(), np.abs(np.diff(v, axis=1)).mean(), .5)
    return max(np.abs(v[0] - v[-1]).mean(), np.abs(v[:, 0] - v[:, -1]).mean()) / dentro


def pietra(col, ril):
    er, av = [], []; a = Image.open(col); b = Image.open(ril)
    for n, i in (('colore', a), ('rilievo', b)):
        if i.width != i.height: er.append(f'{n}: non è quadrata ({i.width}x{i.height})')
        elif i.width < 1024: er.append(f'{n}: troppo piccola ({i.width} px, ne servono 2048)')
    if er: return None, er, av
    c, r = (np.asarray(i.convert('L').resize((1024, 1024), Image.LANCZOS)).astype('f4') for i in (a, b))
    if giunture(c) > 3: av.append('si vede la giuntura quando si ripete')
    if r.std() < 3: av.append('il rilievo è quasi piatto')
    q = c.reshape(4, 256, 4, 256).mean((1, 3))
    if q.std() / max(q.mean(), 1) > .16: av.append('ha luci o macchie grandi dipinte dentro: ripetendosi si noteranno')
    luce = sum(r - np.roll(r, (k, -k), (0, 1)) for k in (1, 2, 3)) / 3              # in salita verso destra e verso il fondo = in luce
    v = c / max(c.mean(), 1) * 118 * (.55 + .45 * r / max(r.mean(), 1)) + luce * 1.5
    return Image.fromarray(v.clip(0, 255).astype('u1')).convert('RGB'), er, av


def fondale(f):
    im = apri(f, 'RGB'); er, av = [], []
    if im.width < 1280: er.append(f'fondale troppo piccolo ({im.width}x{im.height}, serve 1920x1080)')
    if not 1.6 < im.width / im.height < 2.4: av.append(f'fondale non in 16:9 ({im.width}x{im.height})')
    return im.resize((round(720 * im.width / im.height), 720), Image.LANCZOS), er, av


# prefisso: (rapporto larghezza/altezza voluto, tolleranza, larghezza minima, larghezza finale)
FORME = {'scena': (16 / 9, .06, 1280, 1344), 'finale': (16 / 9, .06, 1280, 1344), 'cap': (16 / 9, .06, 1280, 1344), 'sfondo': (16 / 9, .06, 1280, 1280),
         'nemico': (.75, .05, 560, 768), 'm': (.75, .05, 560, 768), 'pg': (.75, .34, 700, 1024), 'png': (.75, .34, 560, 768), 'em': (1, .03, 512, 256), 'o': (None, 0, 400, 384)}


def immagine(f, nome):
    er, av = [], []; im = Image.open(f); im.load(); pre = nome.split('_')[0]; giusto, tol, minimo, largo = FORME[pre]; q = im.width / im.height
    if giusto and abs(q / giusto - 1) > tol: er.append(f'proporzioni sbagliate: {im.width}x{im.height}, serve {"16:9" if giusto > 1.5 else "3:4" if giusto < 1 else "1:1"}')
    if im.width < minimo: (er if im.width < minimo * .6 else av).append(f'immagine piccola: {im.width} px di larghezza, meglio almeno {minimo}')
    if pre in ('o', 'em'):
        im = im.convert('RGBA'); A = np.asarray(im)[..., 3]
        if (A < 10).mean() < .05: er.append('lo sfondo non è trasparente')
        elif pre == 'o':          # oggetto intero, centrato in un quadrato con un po' di margine
            bb = im.getchannel('A').point(lambda v: 255 * (v > 25)).getbbox()
            if bb is None: return None, ['il file è vuoto'], av
            im = im.crop(bb); l = round(max(im.size) * 1.08); t = Image.new('RGBA', (l, l)); t.paste(im, ((l - im.width) // 2, (l - im.height) // 2)); im = t
    else: im = im.convert('RGB')
    if im.width > largo: im = im.resize((largo, round(largo * im.height / im.width)), Image.LANCZOS)
    return im, er, av


NS = '{http://www.w3.org/2000/svg}'
TAG = {'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon'}
ATT = {'viewBox', 'd', 'fill', 'fill-rule', 'clip-rule', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'opacity', 'transform',
       'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'width', 'height', 'points'}


def icona(f):
    """tiene solo le forme: via metadati, script, stili e collegamenti"""
    testo = open(f, encoding='utf8').read(); er, av = [], []
    if len(testo) > 400_000 or '<!ENTITY' in testo or '<!DOCTYPE' in testo: return None, ['svg non accettato: troppo grande o con definizioni esterne'], av
    try: r = ET.fromstring(testo)
    except ET.ParseError as x: return None, [f'svg illeggibile: {x}'], av
    if r.tag != NS + 'svg' or 'viewBox' not in r.attrib: return None, ['manca il viewBox'], av
    if r.attrib['viewBox'].split() != ['0', '0', '24', '24']: av.append(f"viewBox {r.attrib['viewBox']} invece di 0 0 24 24")
    via = set()

    def pulisci(e):
        for k in list(e.attrib):
            if k not in ATT or re.search(r'url\(|script|:', e.attrib[k]): del e.attrib[k]
        for c in list(e):
            t = c.tag.replace(NS, '') if isinstance(c.tag, str) else ''
            if t not in TAG or t == 'svg': via.add(t); e.remove(c)
            else: pulisci(c)
        e.text = e.tail = None
    pulisci(r)
    if via - {'metadata', 'title', 'desc', ''}: av.append('ho tolto parti non ammesse: ' + ', '.join(sorted(via - {'metadata', 'title', 'desc', ''})))
    if not any(e.tag != NS + 'svg' and e.tag != NS + 'g' for e in r.iter()): return None, ['nessuna forma dentro'], av
    r.set('width', '24'); r.set('height', '24'); ET.register_namespace('', NS[1:-1])
    return ET.tostring(r, encoding='unicode') + '\n', er, av
