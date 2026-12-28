"""gli scudi dei personaggi creati: due immagini dipinte in codice (davanti a sinistra, dietro a destra). La forma la fa js/scudo3d.js.
   uso: python3 scudi.py -> art/persona3d/scudi/{tondo,goccia}.webp"""
import os
import cv2
import numpy as np
from PIL import Image
from immagini import ferro_nudo, rumore
from nostri import rilievo

L = 512
FUORI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/persona3d/scudi/')
y, x = np.mgrid[0:L, 0:L].astype('f4') / L * 2 - 1


def bordo(forma, a):
    """raggio del contorno nella direzione a (0 = in alto): lo stesso conto sta in js/scudo3d.js"""
    if forma in ('tondo', 'brocchiero'): return np.ones_like(a) * (.97 if forma == 'tondo' else .66)
    c, s = np.cos(a), np.abs(np.sin(a))
    if forma == 'torre': return np.minimum(np.minimum(.97 / np.maximum(np.abs(c), 1e-3), .62 / np.maximum(s, 1e-3)), 1.06)
    su = np.minimum(.80 / np.maximum(c, 1e-3), .74 / np.maximum(s, 1e-3)); t = np.clip(-c, 0, 1)
    return np.where(c > 0, np.minimum(su, .92), .74 + (.97 - .74) * t ** 2.2)


def legno(assi, seme):
    k = np.floor((x + 1) / 2 * assi); f = (x + 1) / 2 * assi - k; vena = rumore(L, 160, seme, 2); g = cv2.resize(np.random.default_rng(seme).random((9, 120)).astype('f4'), (L, L), interpolation=cv2.INTER_CUBIC) - .5
    base = 92 + 26 * g + 8 * vena + 11 * np.sin(k * 2.7 + seme); h = .5 - .45 * np.exp(-np.minimum(f, 1 - f) ** 2 / .0011) + .10 * g
    return base[..., None] * np.array([1.10, .82, .58]), h


def scudo(forma, tinta, seme):
    r = np.hypot(x, y); a = np.arctan2(x, -y); q = r / bordo(forma, a); col, h = legno(7, seme)
    usura = cv2.GaussianBlur(rumore(L, 26, seme + 1, 2) + .8 * rumore(L, 90, seme + 2), (0, 0), 1.2); usura = usura / usura.std()
    vern = np.clip((1.35 - usura - 1.1 * np.clip(q - .62, 0, 1) * 2) * 2.2, 0, 1)
    campo = np.array(tinta, 'f4') * (.86 + .10 * rumore(L, 40, seme + 5)[..., None] / 1.); mezzo = (x * y > 0) if forma == 'tondo' else (np.abs(np.abs(x) * .9 + y * .8) % .56 < .28) if forma == 'torre' else np.ones_like(x, bool)
    vern = vern * np.where(mezzo, 1, .0); vern = cv2.GaussianBlur(vern.astype('f4'), (0, 0), .8); col = col * (1 - vern[..., None]) + campo * vern[..., None] * (.8 + .4 * h[..., None])
    ferro = np.zeros_like(x); orlo = q > .885; ferro[orlo] = 1
    if forma == 'tondo': ferro[r < .245] = 1; ferro[(np.abs(x) < .055) & (r > .2)] = 1
    elif forma == 'torre': ferro[r < .245] = 1; ferro[np.abs(np.abs(y) - .55) < .05] = 1
    elif forma == 'brocchiero': ferro[:] = 1; h = h * 0 + .5 - .30 * np.exp(-((r - .36) / .02) ** 2) - .30 * np.exp(-((r - .50) / .02) ** 2)
    else: ferro[np.abs(x) < .06] = 1; ferro[np.abs(y + .12) < .06] = 1; ferro[np.hypot(x, y + .12) < .17] = 1
    ferro = cv2.GaussianBlur(ferro, (0, 0), 1.); h = h * (1 - ferro) + ferro * .95
    if forma == 'brocchiero': h += .9 * np.sqrt(np.clip(1 - (r / .30) ** 2, 0, 1)) * .6
    elif forma in ('tondo', 'torre'): h += .75 * np.sqrt(np.clip(1 - (r / .20) ** 2, 0, 1)) * .6
    else: h += .5 * np.sqrt(np.clip(1 - (np.hypot(x, y + .12) / .13) ** 2, 0, 1))
    for t in np.linspace(0, 2 * np.pi, 20, endpoint=False):
        b = bordo(forma, np.array([t]))[0] * .94; h += .35 * np.clip(1 - (np.hypot(x - np.sin(t) * b, y + np.cos(t) * b) / .026) ** 2, 0, 1)
    acc = ferro_nudo(L).astype('f4') * 1.28; col = col * (1 - ferro[..., None]) + acc * ferro[..., None]; g = np.random.default_rng(seme + 9); tagli = np.zeros((L, L), 'f4')
    for _ in range(17): p = g.uniform(.15, .85, 2) * L; d = g.normal(0, 1, 2); d = d / np.linalg.norm(d) * g.uniform(14, 60); cv2.line(tagli, tuple(int(v) for v in p), tuple(int(v) for v in p + d), 1., 1 + int(g.random() > .7), cv2.LINE_AA)
    h -= .30 * tagli; col = col * (1 - .35 * tagli[..., None]); im = rilievo(cv2.GaussianBlur(h, (0, 0), 1.), col, .75)
    return np.uint8(np.clip(im * (1 - .30 * np.clip(q - .8, 0, .2) / .2)[..., None], 0, 255))


def dietro(seme):
    col, h = legno(7, seme); c = np.zeros_like(x)
    for yy in (-.34, .30): c[np.abs(y - yy) < .07] = 1
    c = cv2.GaussianBlur(c, (0, 0), 1.); h = h * (1 - c) + c * .9; col = col * .62 * (1 - c[..., None]) + np.array([62, 42, 28]) * c[..., None]; return np.uint8(np.clip(rilievo(cv2.GaussianBlur(h, (0, 0), 1), col, .7), 0, 255))


if __name__ == '__main__':
    os.makedirs(FUORI, exist_ok=True)
    for forma, tinta, seme in (('tondo', (112, 38, 32), 3), ('goccia', (52, 70, 98), 14), ('torre', (66, 74, 60), 23), ('brocchiero', (90, 90, 90), 31)): Image.fromarray(np.concatenate([scudo(forma, tinta, seme), dietro(seme)], 1)).save(f'{FUORI}{forma}.webp', quality=84, method=6)
