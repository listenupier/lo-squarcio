#!/usr/bin/env python3
"""Rende installabile una cartella pubblicabile del gioco (la chiama scripts/demo-pages.sh).
Uso: app-installabile.py <cartella> [versione]
- mette in index.html e versus.html l'impronta di ogni css e js al posto di ?v=, e la versione (window.SQ_VERSIONE);
- scrive in sw.js l'elenco di tutti i file con la loro impronta.
Va chiamato per ultimo: un file cambiato dopo non corrisponde più all'elenco e l'aggiornamento viene rifiutato.
Con --controlla dice soltanto se la cartella corrisponde al suo elenco."""
import hashlib, json, re, sys, time
from pathlib import Path

PAGINE = ('index.html', 'spedizione.html', 'versus.html', 'enigmi.html')
# indispensabili: si scaricano tutti insieme prima di passare alla versione nuova; il resto quando serve
BASE = re.compile(r'^([^/]+\.(html|webmanifest)|(css|js|lib(?!/firebase-conto)|fonts|data)/.+|art/(home|logo|app)/.+|art/crea/figure/(elfo-donna-incantatore|umano-uomo-corazzato|nano-donna-leggero)\.webp)$')
SEGNO = re.compile(r'const ELENCO = .*;/\*ELENCO\*/')

impronta = lambda b: hashlib.sha256(b).hexdigest()[:10]

def impronte(radice):
    return {p.relative_to(radice).as_posix(): impronta(p.read_bytes())
            for p in sorted(radice.rglob('*')) if p.is_file() and p.relative_to(radice).as_posix() != 'sw.js' and '.git' not in p.parts}

def costruisci(radice, v):
    file = impronte(radice)
    codice = impronta(json.dumps({f: h for f, h in file.items() if f.split('/')[0] in ('js', 'lib', 'data')}, sort_keys=True).encode())
    versione = '<script>window.SQ_VERSIONE=%s;</script>\n' % json.dumps({'v': v, 'codice': codice}, separators=(',', ':'))
    for nome in PAGINE:
        p = radice / nome
        if not p.exists(): continue
        s = p.read_text('utf8')
        s = re.sub(r'((?:href|src)=")((?:css|js|lib)/[^"?]+)(?:\?v=[^"]*)?"', lambda m: '%s%s?v=%s"' % (m[1], m[2], file[m[2]]), s)
        i = s.index('<script')
        p.write_text(s[:i] + versione + s[i:], 'utf8')
        file[nome] = impronta(p.read_bytes())
    elenco = {'v': v, 'codice': codice, 'base': [f for f in file if BASE.match(f)], 'file': file}
    sw = radice / 'sw.js'
    testo, n = SEGNO.subn(lambda _: 'const ELENCO = %s;/*ELENCO*/' % json.dumps(elenco, separators=(',', ':')), sw.read_text('utf8'))
    if n != 1: sys.exit('sw.js: manca la riga ELENCO')
    sw.write_text(testo, 'utf8')
    return elenco

def controlla(radice):
    m = SEGNO.search((radice / 'sw.js').read_text('utf8'))
    atteso = json.loads(m[0][len('const ELENCO = '):-len(';/*ELENCO*/')])
    if not atteso: return ['sw.js non ha un elenco']
    vero = impronte(radice)
    return sorted(f for f in {**vero, **atteso['file']} if vero.get(f) != atteso['file'].get(f))

if __name__ == '__main__':
    if sys.argv[1] == '--controlla':
        diversi = controlla(Path(sys.argv[2]))
        if diversi: sys.exit('Non corrispondono all\'elenco (%d): %s' % (len(diversi), ', '.join(diversi[:10])))
        print('cartella intera: ogni file corrisponde all\'elenco')
    else:
        e = costruisci(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else time.strftime('%Y%m%d%H%M%S', time.gmtime()))
        print('installabile: versione %s, codice %s, %d file, %d indispensabili' % (e['v'], e['codice'], len(e['file']), len(e['base'])))
