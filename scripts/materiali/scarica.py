#!/usr/bin/env python3
"""Materiali fotografici dello scontro: scarica le mappe CC0 da Poly Haven, le rimpicciolisce e le porta ai toni del gioco.
Uso: python3 scripts/materiali/scarica.py [nome ...]   (senza nomi: tutti; --tabella: solo ASSETS.md). Serve `pip install pillow numpy`.
Per ognuno scrive in art/materiali/:
  <nome>-c.webp  il colore, portato alla chiarezza e alla saturazione scritte qui sotto
  <nome>-r.webp  quattro riquadri grigi affiancati: pendenza x, pendenza y, ruvidezza, altezza
                 (in grigio perché il webp rovina i dettagli dei colori, non quelli della luce)
e aggiorna art/materiali/fonti.json: indirizzo, autore, licenza e impronta di ogni originale, e la tabella di ASSETS.md. Dopo, alzare VERSIONE in js/materiali4.js."""
import hashlib, io, json, re, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

LATO = 512
QUI = Path(__file__).resolve().parents[2] / 'art' / 'materiali'
# nome: (chiarezza media in lineare, saturazione, tinta[, chiarezza delle fughe: 1 = come nella foto])
MATERIALI = {
    'roof_slates_02': (.095, .35, (.92, 1, 1.03), .5), 'weathered_planks': (.075, .6, (1, 1, .98)),
    'moon_dusted_03': (.230, .3, (1, .99, .96)), 'rough_linen': (.170, .25, (1, .97, 1.02)),
    'dirty_carpet': (.120, .25, (1.05, .97, 1.02)), 'aerial_beach_01': (.050, .3, (.95, 1, 1.02), .6),
    'metal_grate_rusty': (.095, .4, (1, .97, .95), .35), 'bark_willow': (.085, .5, (1, .93, .9), .5),
    'rock_tile_floor': (.120, .4, (1, .98, .95), .5), 'monastery_stone_floor': (.115, .45, (1, .98, .95), .7),
    'mud_forest': (.070, .3, (1, .97, .92)), 'roots': (.090, .45, (1, .95, .88)),
    'rocky_trail': (.150, .45, (.97, 1, 1.02)), 'rock_ground': (.115, .5, (.98, 1, 1.03)), 'rock_04': (.110, .3, (.95, .98, 1.06)), 'marble_01': (.200, .4, (1, .98, .95)),
    'mud_cracked_dry_03': (.150, .4, (1, .98, .92)), 'shell_floor_01': (.170, .6, (1, .98, .93)), 'rock_face': (.075, .35, (1, .93, .92)),
    'broken_wall': (.120, .5, (1, .98, .95)),
    'rough_wood': (.125, 1, (1.25, .96, .72)), 'metal_plate_02': (.110, .8, (1, .98, .95)), 'hessian_230': (.260, .8, (1, .97, .92)),
}

def prendi(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'texture-fetch/1.0'})
    return urllib.request.urlopen(r, timeout=60).read()

def grigio(b):
    im = Image.open(io.BytesIO(b))
    a = np.asarray(im, dtype=np.float32)
    if a.ndim == 3: a = a[..., 0]
    a = a / (65535 if a.max() > 255 else 255)
    return np.asarray(Image.fromarray(a, 'F').resize((LATO, LATO), Image.BOX))

def fai(nome):
    chiaro, satura, tinta, fughe = (*MATERIALI[nome], 1)[:4]
    file, info = (json.loads(prendi('https://api.polyhaven.com/%s/%s' % (k, nome))) for k in ('files', 'info'))
    mappe = {k: file[k]['1k']['jpg'] for k in ('Diffuse', 'nor_gl', 'Rough', 'Displacement')}
    dati = {}
    for k, m in mappe.items():
        dati[k] = prendi(m['url'])
        assert hashlib.md5(dati[k]).hexdigest() == m['md5'], 'impronta diversa: ' + m['url']
    lin = (np.asarray(Image.open(io.BytesIO(dati['Diffuse'])).convert('RGB').resize((LATO, LATO), Image.BOX), dtype=np.float32) / 255) ** 2.2
    lin = lin * np.float32(tinta)
    alto = grigio(dati['Displacement']); a, b = np.percentile(alto, [1, 99]); alto = np.clip((alto - a) / max(b - a, 1e-4), 0, 1)
    lin = lin * (fughe + (1 - fughe) * np.clip(alto / .6, 0, 1))[..., None]
    lume = lin @ np.float32([.2126, .7152, .0722])
    lin = np.clip(lume[..., None] + (lin - lume[..., None]) * satura, 0, None) * (chiaro / lume.mean())
    Image.fromarray((np.clip(lin, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)).save(QUI / (nome + '-c.webp'), quality=82, method=6)
    n = np.asarray(Image.open(io.BytesIO(dati['nor_gl'])).convert('RGB').resize((LATO, LATO), Image.BOX), dtype=np.float32) / 255
    r = np.concatenate([n[..., 0], n[..., 1], grigio(dati['Rough']), alto], axis=1)
    Image.fromarray((np.clip(r, 0, 1) * 255 + .5).astype(np.uint8)).save(QUI / (nome + '-r.webp'), quality=78, method=6)
    kb = sum((QUI / (nome + s)).stat().st_size for s in ('-c.webp', '-r.webp')) // 1024
    print(nome, kb, 'KB', flush=True)
    return nome, {'titolo': info['name'], 'pagina': 'https://polyhaven.com/a/' + nome, 'autori': sorted(info['authors']), 'licenza': 'CC0 1.0',
                  'originali': {k: {'url': m['url'], 'md5': m['md5']} for k, m in mappe.items()}}

def tabella(fonti):
    """la parte di ASSETS.md sulle foto: chi le ha fatte e dove si vedono (i nomi dei luoghi li sa js/materiali4.js)"""
    luoghi = 'Haldrim,Vessarak,Corvenne,Dolmor,Ymrath,Selvane,Noruun,Thessalor,Xhorneth,Aumeril,Dhurgaal,Il Baratro'.split(',')
    r = QUI.parents[1]
    suoli, comuni = json.loads(subprocess.run(['node', '-p', "const M=require('./js/materiali4.js');JSON.stringify([M.SUOLI,M.COMUNI])"], cwd=r, capture_output=True, text=True, check=True).stdout)
    usi = [(m, 'suolo di ' + n) for n, s in zip(luoghi, suoli) for m in s['suolo']] + list(zip(comuni, ['muri e oggetti di pietra', 'legno', 'ferro', 'corda e tela']))
    righe = [f"| [{f['titolo']}]({f['pagina']}) | {', '.join(f['autori'])} | {f['licenza']} | `{n}-c.webp`, `{n}-r.webp` | {'; '.join(u for m, u in usi if m == n) or 'NON USATA'} |" for n, f in sorted(fonti.items())]
    testo = '\n'.join(['| Foto | Autore | Licenza | File | Dove si vede |', '|---|---|---|---|---|'] + righe)
    a = r / 'ASSETS.md'
    a.write_text(re.sub(r'(<!-- foto:.*?-->\n).*?(<!-- /foto -->)', lambda m: m[1] + testo + '\n' + m[2], a.read_text('utf8'), flags=re.S), 'utf8')

if __name__ == '__main__':
    QUI.mkdir(parents=True, exist_ok=True)
    f = QUI / 'fonti.json'
    fonti = json.loads(f.read_text('utf8')) if f.exists() else {}
    with ThreadPoolExecutor(4) as p: fonti.update(p.map(fai, [n for n in sys.argv[1:] if n != '--tabella'] or ([] if '--tabella' in sys.argv else MATERIALI)))
    f.write_text(json.dumps(dict(sorted(fonti.items())), indent=1, ensure_ascii=False) + '\n', 'utf8')
    tabella(fonti)
