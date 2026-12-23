"""Prepara le immagini della mappa v4 dal pacchetto delle tavole.
Uso: python prepara.py <cartella p0-haldrim>     Uscita: art/scontro/ (serve pillow e numpy)
- figure: via gli aloni semitrasparenti, luce portata allo stesso livello per tutte, ritaglio sui piedi;
- pietra: colore e rilievo fusi in una texture sola, con la luce del gioco (da destra e dal fondo)."""
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter
P = sys.argv[1]; QUI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(QUI, '..', '..', 'art', 'scontro'); os.makedirs(OUT, exist_ok=True)
ALTO = 512; LUCE = 74      # altezza in pixel, chiarezza media voluta (0-255)


def macchia_grande(m):
    """tiene solo il corpo della figura: riempie dal centro (a un quarto della grandezza, basta e avanza)"""
    from collections import deque
    b = np.asarray(Image.fromarray((m * 255).astype('u1')).resize((m.shape[1] // 4, m.shape[0] // 4), Image.BOX)) > 60
    visto = np.zeros_like(b); y, x = np.argwhere(b)[np.argmin(((np.argwhere(b) - np.array(b.shape) / 2) ** 2).sum(1))]; q = deque([(y, x)]); visto[y, x] = 1
    while q:
        y, x = q.popleft()
        for a, c in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= a < b.shape[0] and 0 <= c < b.shape[1] and b[a, c] and not visto[a, c]: visto[a, c] = 1; q.append((a, c))
    g = Image.fromarray((visto * 255).astype('u1')).filter(ImageFilter.MaxFilter(5)).resize((m.shape[1], m.shape[0]), Image.BILINEAR)
    return np.asarray(g) > 100


misure = {}
for nome in ('borin', 'maren', 'pip', 'lyra', 'harkul', 'veyrn', 'sodd'):
    for lato in ('fronte', 'retro'):
        a = np.asarray(Image.open(f'{P}/assets/personaggi/{nome}-{lato}.png').convert('RGBA')).astype('f4')
        al = np.clip((a[..., 3] - 70) / 150, 0, 1); al *= macchia_grande(al > .5)
        pieno = al > .9; L = a[..., :3] @ [.3, .59, .11]; m = np.median(L[pieno])
        g = np.log(LUCE / 255) / np.log(max(m, 6) / 255); g = np.clip(g, .55, 1)       # gamma: alza le ombre senza bruciare i chiari
        rgb = 255 * (a[..., :3] / 255) ** g
        ys, xs = np.where(al > .3); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        im = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('u1')).crop((x0, y0, x1, y1))
        w, h = im.size; im = im.resize((round(w * ALTO / h), ALTO), Image.LANCZOS); im.save(f'{OUT}/{nome}-{lato}.webp', quality=86)
        misure[f'{nome}-{lato}'] = dict(lati=round(w / h, 3), piede=round((600 - x0) / w, 3), alto=h, gamma=round(float(g), 2), mediana=int(m))
print(json.dumps(misure, indent=0))

for nome in ('pavimento', 'pavimento-rotto'):
    c = np.asarray(Image.open(f'{P}/assets/texture/strato-01-{nome}.png').convert('L').resize((1024, 1024), Image.LANCZOS)).astype('f4')
    r = np.asarray(Image.open(f'{P}/assets/texture/strato-01-{nome}-rilievo.png').convert('L').resize((1024, 1024), Image.LANCZOS)).astype('f4')
    luce = sum(r - np.roll(r, (k, -k), (0, 1)) for k in (1, 2, 3)) / 3        # in salita verso destra e verso il fondo = in luce
    v = c / c.mean() * 118 * (.55 + .45 * r / r.mean()) + luce * 1.5
    Image.fromarray(v.clip(0, 255).astype('u1')).convert('RGB').save(f'{OUT}/{nome}.webp', quality=74)
f = Image.open(f'{P}/assets/strato-01-fondale.png').convert('RGB'); f.resize((1280, 720), Image.LANCZOS).save(f'{OUT}/fondale.webp', quality=78)
