"""Pelli prese dai disegni approvati: da ritagli piccoli di pelle, pelo o stoffa (cartella disegni/) si cuce una superficie grande senza ripetizioni visibili.
   Ogni toppa si appoggia sulla precedente e il taglio passa dove i due colori si somigliano di piu'."""
import os
import cv2
import numpy as np
from PIL import Image

QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'disegni', '')


def ritaglio(nome, zoom=1., gira=0, piatto=.75):
    """il ritaglio senza le ombre grandi del disegno, che sul modello sarebbero macchie"""
    a = np.array(Image.open(QUI + nome + '.webp').convert('RGB')).astype('f4'); s = max(a.shape[:2]) / 4; m = a.mean((0, 1)); a = np.clip(a - piatto * (cv2.GaussianBlur(a, (0, 0), s) - m), 0, 255)
    return np.rot90(cv2.resize(a, None, fx=zoom, fy=zoom, interpolation=cv2.INTER_CUBIC), gira).copy()


def _taglio(e):
    """strada piu' economica dall'alto in basso; torna la maschera di cio' che sta a destra"""
    c = e.copy(); h, w = c.shape
    for i in range(1, h): p = np.pad(c[i - 1], 1, constant_values=1e9); c[i] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    j = int(np.argmin(c[-1])); m = np.zeros((h, w), 'f4')
    for i in range(h - 1, -1, -1):
        m[i, j:] = 1
        if i: k = np.arange(max(0, j - 1), min(w, j + 2)); j = int(k[np.argmin(c[i - 1, k])])
    return m


def cuci(fonti, lato=512, toppa=64, bordo=20, seme=1, prove=40):
    """fonti = uno o piu' ritagli (righe x colonne x 3); torna lato x lato x 3"""
    fonti = fonti if isinstance(fonti, list) else [fonti]; g = np.random.default_rng(seme); toppa = min(toppa, *[min(f.shape[:2]) for f in fonti]); passo = toppa - bordo; n = int(np.ceil((lato - bordo) / passo)); G = n * passo + bordo; o = np.zeros((G, G, 3), 'f4')
    for r in range(n):
        for c in range(n):
            y, x = r * passo, c * passo; qui = o[y:y + toppa, x:x + toppa]; best = None
            for _ in range(prove):
                f = fonti[g.integers(len(fonti))]; a, b = g.integers(0, f.shape[0] - toppa + 1), g.integers(0, f.shape[1] - toppa + 1); t = f[a:a + toppa, b:b + toppa]
                e = (((t - qui)[:, :bordo] ** 2).sum() if c else 0) + (((t - qui)[:bordo] ** 2).sum() if r else 0)
                if best is None or e < best[0]: best = (e, t)
                if not r and not c: break
            t = best[1]; d = ((t - qui) ** 2).sum(2); m = np.ones((toppa, toppa), 'f4')
            if c: m[:, :bordo] = np.minimum(m[:, :bordo], _taglio(d[:, :bordo]))
            if r: m[:bordo] = np.minimum(m[:bordo], _taglio(d[:bordo].T).T)
            m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None] if r or c else m[..., None]; o[y:y + toppa, x:x + toppa] = qui * (1 - m) + t * m
    return o[:lato, :lato]
