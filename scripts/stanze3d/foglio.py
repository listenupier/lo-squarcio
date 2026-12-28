"""Il foglio dei colori degli arredi: uso python3 foglio.py <repo>, dopo alleggerisci.mjs"""
import json, sys, os
from PIL import Image, ImageEnhance
SPENTI = {'tavolo', 'botte', 'cassa', 'cassetta', 'sgabello', 'secchio', 'tinozza', 'pentola'}  # tinte troppo calde accanto ai nostri dipinti
repo = sys.argv[1]; d = json.load(open('/tmp/stanze-slot.json')); B = 3
im = Image.new('RGB', (d['lato'],) * 2, (40, 34, 28))
for s in d['slot']:
    f = s['foto']
    if f.startswith('materiale:'): f = f"{repo}/art/materiali/{f[10:]}-c.webp"
    p = Image.open(f).convert('RGB'); l = s['lato'] - 2 * B
    p = p.resize((l, l), Image.LANCZOS)
    if s['nome'] == 'specchio':  # il vetro è grigio chiaro: qui riflette il buio, resta freddo e scuro
        p.putdata([(q[0] // 9 + 10, q[1] // 8 + 14, q[2] // 7 + 18) if max(q) - min(q) < 14 else tuple(v * 3 // 4 for v in q) for q in p.getdata()])
    if s['nome'] == 'sacco': p = Image.merge('RGB', [c.point(lambda v, k=k: int(v * k)) for c, k in zip(p.split(), (.66, .58, .46))])  # iuta sporca
    if s['nome'] == 'libri': p = p.point(lambda v: v if v < 90 else 90 + (v - 90) // 3)  # pagine ingiallite: bianche sembrerebbero denti
    if s['nome'] == 'scaffale': p = Image.merge('RGB', [c.point(lambda v, k=k: int(v * k)) for c, k in zip(p.split(), (.62, .48, .36))])  # legno scuro: da nuovo è quasi bianco
    if s['nome'] in SPENTI: p = ImageEnhance.Brightness(ImageEnhance.Color(p).enhance(0.55)).enhance(0.8)
    im.paste(p.resize((s['lato'],) * 2), (s['x'], s['y'])); im.paste(p, (s['x'] + B, s['y'] + B))
im.save(f'{repo}/art/stanze/arredi.webp', quality=80, method=6)
print(os.path.getsize(f'{repo}/art/stanze/arredi.webp') // 1024, 'KB')
