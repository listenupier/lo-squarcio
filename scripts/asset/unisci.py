"""Aggiunge a uno strato già cotto gli oggetti in più: un file solo, un atlante solo con i due disegni affiancati, così il gioco
continua a disegnare tutti gli arredi in un colpo. Rifarlo con altri extra sostituisce quelli di prima (segnati «x» nel file)."""
import base64, io, json, os, subprocess
import numpy as np
from PIL import Image


STRINGI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arredi3d', 'comprimi.mjs')


def leggi(f):
    s = open(f, encoding='utf8').read(); i = s.index('v4"]=') + 5; j = s.rindex('})(typeof'); d = json.loads(s[i:j])
    if d.get('forma'): d = json.loads(subprocess.run(['node', STRINGI, '--dati', f], capture_output=True, text=True, check=True).stdout)  # geometria stretta
    return s[:i], d, s[j:]


def pezzi(d):
    """(testa, coordinate dell'atlante, byte prima, byte dopo) per ogni modello; l'ordine è quello di sciogli() in js/arredi3d.js"""
    b, o, out = base64.b64decode(d['geo']), 0, []
    for m in d['modelli']:
        v, a = m['v'], o; o += v * 14; o += -o % 4; o += m['i'] * 2; o += -o % 4
        out.append((m, np.frombuffer(b, '<u2', v * 2, a + v * 6).reshape(-1, 2).astype('f8'), b[a:a + v * 6], b[a + v * 10:o]))
    return out


def atlante(d): return Image.open(io.BytesIO(base64.b64decode(d['atlante'].split(',', 1)[1]))).convert('RGB')


def unisci(base, extra, uscita):
    testa, B, coda = leggi(base); X = leggi(extra)[1]; ab, ax = atlante(B), atlante(X); pb, px = pezzi(B), pezzi(X)
    if any(m.get('x') for m, *_ in pb):         # c'erano già degli extra: si torna alla metà sinistra
        ab = ab.crop((0, 0, ab.width // 2, ab.height)); pb = [(m, uv * [2, 1], p, q) for m, uv, p, q in pb if not m.get('x')]
    nomi = {m['n'] for m, *_ in pb}; doppi = sorted(m['n'] for m, *_ in px if m['n'] in nomi)
    im = Image.new('RGB', (ab.width * 2, ab.height)); im.paste(ab, (0, 0)); im.paste(ax.resize(ab.size) if ax.size != ab.size else ax, (ab.width, 0))
    tutti = [(m, uv * [.5, 1], p, q) for m, uv, p, q in pb] + [({**m, 'x': 1}, uv * [.5, 1] + [32767.5, 0], p, q) for m, uv, p, q in px if m['n'] not in nomi]
    geo = b''.join(p + np.round(uv).clip(0, 65535).astype('<u2').tobytes() + q for _, uv, p, q in tutti); f = io.BytesIO(); im.save(f, 'WEBP', quality=76, method=6)
    B.update(modelli=[m for m, *_ in tutti], geo=base64.b64encode(geo).decode(), atlante='data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode())
    open(uscita, 'w', encoding='utf8').write(testa + json.dumps(B, separators=(',', ':'), ensure_ascii=False) + coda); subprocess.run(['node', STRINGI, uscita], check=True, stdout=subprocess.DEVNULL); return len(tutti) - len(pb), doppi


def ha_extra(f): return any(m.get('x') for m in leggi(f)[1]['modelli'])
