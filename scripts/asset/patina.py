"""Porta i disegni a china di dicembre nella tavolozza v4: via i margini di carta, tratto ammorbidito, colori spenti, nero caldo.
Provvisorio: quando arriva il disegno nuovo di ChatGPT si toglie il nome da NOMI e si monta il file nuovo.
Parte sempre dagli originali nella storia di git (ORIGINE), quindi si può rilanciare senza scurire due volte.
Uso: python3 scripts/asset/patina.py [nome ...]   (serve opencv-python-headless)"""
import io, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image

ORIGINE = '309dbe9'
PREFISSI = ('sfondo_', 'cap_', 'scena_', 'nemico_', 'storia/', 'm_l_appello', 'm_caigo_che_cammina')
MARGINE = .07
DIPINTI = {'storia/caldrith', 'storia/ysolde', 'storia/aldous', 'storia/ilwen', 'storia/aldric', 'storia/lampionaia', 'scena_c01_anticipo', 'scena_c01_cantine', 'scena_c01_sala', 'scena_c03_porto', 'nemico_01_harkul', 'nemico_01_sodd', 'nemico_01_veyrn',
           'nemico_01_gruvar', 'nemico_02_sivane', 'nemico_02_ombrell', 'nemico_02_dovren', 'nemico_02_marchak', 'nemico_03_pellun', 'nemico_03_sarvik'}  # già sostituiti: non tornare indietro

def git(*a): return subprocess.run(('git', *a), check=True, capture_output=True).stdout

def nomi():
    tutti = [r[4:-5] for r in git('ls-tree', '-r', '--name-only', ORIGINE, 'art/').decode().split() if r.endswith('.webp')]
    return [n for n in tutti if n.startswith(PREFISSI) and n not in DIPINTI]

def margini(rgb):
    """quanta carta chiara c'è attorno al disegno: sopra, sotto, sinistra, destra; 0 se il disegno arriva al bordo"""
    g = rgb.mean(2); h, w = g.shape; lim = int(MARGINE * h); m = []
    for riga in (lambda i: g[i], lambda i: g[h-1-i], lambda i: g[:, i], lambda i: g[:, w-1-i]):
        n = 0
        while n < lim and np.percentile(riga(n), 60) > 150: n += 1
        m.append(0 if n in (0, lim) else n + int(.012 * h))
    return m

def patina(rgb, vignetta=True, colore=.34):
    k = cv2.edgePreservingFilter(rgb, flags=1, sigma_s=9, sigma_r=.42)
    f = cv2.addWeighted(k, .82, rgb, .18, 0).astype(np.float32) / 255
    l = (f @ np.array([.3, .59, .11], np.float32))[..., None]
    s = np.clip((l + (f - l) * colore) * np.array([1.05, .99, .90], np.float32), 0, 1) ** 1.12
    s = np.where(s > .55, .55 + (s - .55) * .6, s)          # la carta non abbaglia
    h, w = l.shape[:2]
    if vignetta:
        yy, xx = np.mgrid[0:h, 0:w]
        d = ((xx / w - .5) / .62) ** 2 + ((yy / h - .5) / .66) ** 2
        s = s * (1 - .42 * np.clip(d - .35, 0, 1))[..., None]
    s = s + np.random.default_rng(3).normal(0, .008, (h, w, 1)).astype(np.float32)
    return (np.clip(s, 0, 1) * 255).astype(np.uint8)

def uno(n):
    im = Image.open(io.BytesIO(git('show', f'{ORIGINE}:art/{n}.webp')))
    alfa = im.convert('RGBA').getchannel('A') if 'A' in im.getbands() else None
    a = np.array(im.convert('RGB'))
    if alfa is None:
        t, b, s, d = margini(a); h, w = a.shape[:2]
        a = a[t:h-b, s:w-d].copy()
    o = Image.fromarray(patina(a, alfa is None, .34 if alfa is None else .62))  # le figure tengono un po' di colore: il cappotto di Caldrith è blu nel testo
    if alfa is not None: o.putalpha(alfa)
    o.save(f'art/{n}.webp', quality=80, method=5)
    return n

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as e: print(len(list(e.map(uno, sys.argv[1:] or nomi()))), 'immagini')
