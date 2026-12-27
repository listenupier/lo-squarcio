"""Ritaglia un mostro da un dipinto con lo sfondo (art/m_*.webp) e ne fa la figura per la mappa dello scontro.
   Uso: python3 scripts/asset/ritaglia.py biref.onnx dipinto.webp nome [--specchia] [--soglia .5] [--strato 01]
   Il modello è BiRefNet lite (licenza MIT), da huggingface.co/onnx-community/BiRefNet_lite-ONNX: serve solo qui, il gioco non lo usa.
   Scrive art/scontro/<nome>-fronte.webp e -retro.webp (finché non c'è un disegno di spalle, il retro è la stessa figura), art/nemico_<strato>_<nome>.webp per la carta, e stampa le misure per js/scena4.js."""
import argparse
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from scipy import ndimage

a = argparse.ArgumentParser(); a.add_argument('modello'); a.add_argument('dipinto'); a.add_argument('nome'); a.add_argument('--specchia', action='store_true'); a.add_argument('--soglia', type=float, default=.5); a.add_argument('--strato', default='01'); a.add_argument('--chiaro', type=float, default=1.5); a.add_argument('--colore', type=float, default=.55); a = a.parse_args()
im = Image.open(a.dipinto).convert('RGB')
if a.specchia: im = ImageOps.mirror(im)
s = ort.InferenceSession(a.modello, providers=['CPUExecutionProvider'])
x = (np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
m = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[-1].squeeze()
m = 1 / (1 + np.exp(-m)) if m.min() < 0 or m.max() > 1 else m
m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(im.size, Image.LANCZOS), np.float32) / 255
m = np.clip((m - a.soglia + .25) / .5, 0, 1)
# via i pezzetti di sfondo staccati dalla figura
z, n = ndimage.label(m > .3); peso = ndimage.sum(m > .3, z, range(1, n + 1)); buoni = np.isin(z, 1 + np.where(peso > .02 * peso.max())[0]); m = m * ndimage.binary_dilation(buoni, iterations=3)
# stessa pietra delle altre figure: meno colore, più luce, perché la mappa è scura
rgb = np.asarray(im, np.float32); g = rgb.mean(2, keepdims=True); rgb = np.clip(255 * ((g + (rgb - g) * a.colore) / 255) ** (1 / a.chiaro), 0, 255)
f = Image.fromarray(np.dstack([rgb, m * 255]).astype('uint8'), 'RGBA')
q = Image.fromarray(((m > .4) * 255).astype('uint8')).getbbox(); f = f.crop(q)
f = f.resize((round(f.width * 512 / f.height), 512), Image.LANCZOS)
al = np.asarray(f)[..., 3] > 100; piedi = np.where(al[-60:].any(0))[0]
for lato in ('fronte', 'retro'): f.save(f'art/scontro/{a.nome}-{lato}.webp', quality=86, method=6)
im.resize((570, 713), Image.LANCZOS).crop((12, 0, 558, 713)).save(f'art/nemico_{a.strato}_{a.nome}.webp', quality=82, method=6)
print(a.nome, 'lati', round(f.width / f.height, 3), 'piede', round((piedi.min() + piedi.max()) / 2 / f.width, 3))
