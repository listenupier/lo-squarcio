#!/usr/bin/env python3
"""Porta le figure di cuoci_oggetti.py in art/: 512 px, toni più scuri e meno saturi come i dipinti del gioco. Uso: comprimi.py <cartella png>"""
import sys, glob, os
import numpy as np
from PIL import Image
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art'); tot = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'o_*.png'))):
    im = Image.open(f).convert('RGBA'); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox()   # si taglia attorno all'oggetto
    l = int(max(x1 - x0, y1 - y0) * 1.06); q = Image.new('RGBA', (l, l)); q.paste(im.crop((x0, y0, x1, y1)), ((l - x1 + x0) // 2, (l - y1 + y0) // 2))
    a = np.asarray(q.resize((512, 512), Image.LANCZOS), dtype=np.float32) / 255
    c, al = a[..., :3], a[..., 3:]; g = (c @ np.float32([.3, .59, .11]))[..., None]
    c = g + (c - g) * .86; c = np.clip(c, 0, 1); c = c * (.80 + .20 * c)          # ombre più fonde, luci intatte
    c = c * np.float32([1.0, .975, .93]); y = np.linspace(1.04, .84, 512, dtype=np.float32)[:, None, None]; c = np.clip(c * y, 0, 1)
    d = os.path.join(QUI, os.path.basename(f)[:-4] + '.webp'); Image.fromarray((np.concatenate([c, al], -1) * 255 + .5).astype(np.uint8)).save(d, quality=82, method=6, alpha_quality=90); tot += os.path.getsize(d)
print('peso totale KB', tot // 1024)
