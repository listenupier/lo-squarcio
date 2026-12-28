"""Monta le foto di carte.js: la carta (il mostro davanti allo sfondo dipinto del suo strato) e le due figure piatte.
   Uso: python3 scripts/personaggi3d/carte.py cartella [figure]
        python3 scripts/personaggi3d/carte.py cartella disegni     <nome>-fronte.png disegnati, sfondo trasparente: fa solo le carte e segna i nomi in carte-disegnate.txt,
        così le foto rifatte dopo non le coprono (Pietro, 28 dic: le carte usano i disegni di ChatGPT).
   Scrive art/nemico_<strato>_<nome>.webp e art/scontro/<nome>-fronte|retro.webp, e stampa le righe per DIPINTE in js/scena4.js."""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; L, H = 546, 713
def pieno(im): # ritaglia sul bordo vero della figura
    return im.crop(Image.fromarray(((np.asarray(im)[..., 3] > 40) * 255).astype('uint8')).getbbox())
def smorza(im): # accanto agli eroi dipinti, che sono quasi grigi, i colori del 3D stonano
    a = np.asarray(im, np.float32).copy(); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (g + (a[..., :3] - g) * .65) * .74; return Image.fromarray(a.astype('uint8'), 'RGBA')
def scuro(im): # la luce della foto sbianca le pelli: si scuriscono i toni di mezzo, le luci restano. chi e' gia' scuro resta com'e'
    a = np.asarray(im, np.float32).copy(); k = np.clip((np.median(a[a[..., 3] > 200][:, :3].mean(1)) - 45) / 60, 0, 1); a[..., :3] = (a[..., :3] / 255) ** (1 + .75 * k) * (255 - 20 * k); return Image.fromarray(a.astype('uint8'), 'RGBA')
def carta(nome, dove, disegno=False):
    s = dove.split('_')[1]; f = pieno(Image.open(f"{D}/{nome}-{'fronte' if disegno else 'carta'}.png").convert('RGBA')); f = f if disegno else scuro(f)
    b = Image.open(f'art/sfondo_{s}.webp').convert('RGB'); k = max(L / b.width, H / b.height) * 1.12; b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS)
    x, y = (b.width - L) // 2, (b.height - H) // 2; b = b.crop((x, y, x + L, y + H)).filter(ImageFilter.GaussianBlur(5))
    b = np.asarray(b, np.float32); g = b.mean(2, keepdims=True); b = (g + (b - g) * .7); b = b * min(1.0, 52 / max(1, b.mean()))
    yy, xx = np.mgrid[0:H, 0:L]; q = min(500 / f.width, 560 / f.height); w, h = round(f.width * q), round(f.height * q); f = f.resize((w, h), Image.LANCZOS)
    piede = H - 62 if h > 330 else H - 130; x, y = (L - w) // 2, piede - h
    alone = np.exp(-(((xx - L / 2) / 230) ** 2 + ((yy - (y + h * .42)) / 250) ** 2))[..., None]; b = b * (.55 + 1.05 * alone) # la figura si stacca dal fondo
    o = Image.new('L', (L, H)); ImageDraw.Draw(o).ellipse((L // 2 - w * .46, piede - 34, L // 2 + w * .46, piede + 22), fill=215); b = b * (1 - np.asarray(o.filter(ImageFilter.GaussianBlur(16)), np.float32)[..., None] / 255)
    im = Image.fromarray(np.clip(b, 0, 255).astype('uint8')).convert('RGBA'); im.alpha_composite(f, (x, y)); a = np.asarray(im.convert('RGB'), np.float32)
    nebbia = np.clip((yy - (piede - 70)) / 190, 0, 1)[..., None] * .55; tinta = b[H - 160:].mean((0, 1)) * .8; a = a * (1 - nebbia) + tinta * nebbia
    v = 1 - .55 * np.clip((((xx - L / 2) / (L * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2) - .35, 0, 1)[..., None]
    a = a * v + np.random.default_rng(1).normal(0, 2.2, (H, L, 1)); Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(dove, quality=84, method=6)
SOLO = sys.argv[2:]; ELENCO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'carte-disegnate.txt')
FATTE = set(open(ELENCO).read().split()) if os.path.exists(ELENCO) else set()
if 'disegni' in SOLO:
    for x in sorted(glob.glob(f'{D}/*-fronte.png')):
        nome = os.path.basename(x)[:-11]; dove = glob.glob(f'art/nemico_*_{nome}.webp')
        if dove: carta(nome, dove[0], True); FATTE.add(nome); print('carta disegnata:', nome)
        else: print('manca la carta di', nome)
    open(ELENCO, 'w').write('\n'.join(sorted(FATTE)) + '\n'); sys.exit()
alti = json.load(open(f'{D}/misure.json'))
for nome, a in alti.items():
    dove = glob.glob(f'art/nemico_*_{nome}.webp')
    if not dove: print('manca la carta di', nome); continue
    if 'figure' not in SOLO and nome not in FATTE: carta(nome, dove[0])
    r = []
    for lato in ('fronte', 'retro'):
        f = pieno(Image.open(f'{D}/{nome}-{lato}.png').convert('RGBA')); f = f.resize((round(f.width * 512 / f.height), 512), Image.LANCZOS); f = smorza(f); f.save(f'art/scontro/{nome}-{lato}.webp', quality=86, method=6)
        r.append(f"{lato}: {{ lati: {round(f.width / 512, 3)}, piede: 0.5 }}")
    print(f"    {nome}: {{ file: '{nome}', alto: {round(sum(a) / 2, 2)}, guarda: 1, {', '.join(r)} }},")
