#!/usr/bin/env python3
"""Controllo di coerenza del vault «Il Baratro».
Uso: dalla cartella del vault, `python3 verifica.py`. Scrive «99 Log/Rapporto di coerenza.md»."""
import os, re, sys, datetime
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
SPECIALI = {'continua', 'fine_capitolo', 'fine_campagna'}

def note():
    out = {}
    for d, _, fs in os.walk(ROOT):
        if '/.' in d.replace(ROOT, ''):
            continue
        for f in fs:
            if f.endswith('.md'):
                p = os.path.join(d, f)
                out[f[:-3]] = p
    return out

def frontmatter(testo):
    m = re.match(r'^---\n(.*?)\n---\n', testo, re.S)
    fm = {}
    if not m:
        return fm
    for riga in m.group(1).split('\n'):
        k, _, v = riga.partition(':')
        v = v.strip()
        if v.startswith('[') and v.endswith(']'):
            v = [x.strip().strip('"\'') for x in v[1:-1].split(',') if x.strip()]
        fm[k.strip()] = v
    return fm

def main():
    N = note()
    nomi = {k.lower(): k for k in N}
    problemi = defaultdict(list)
    scene = {}             # id -> nota
    dest = []              # (da_scena, verso, nota)
    creati = defaultdict(set); letti = defaultdict(set); esclusi = defaultdict(set)
    capitoli = {}
    morti = {}             # personaggio -> capitolo dopo cui non può comparire
    comparse = defaultdict(set)
    finali = []

    # registro dei segni
    reg = set()
    preg = N.get('Registro dei segni')
    if preg:
        for m in re.finditer(r'^\|\s*`([a-z0-9_]+)`(?:,\s*`([a-z0-9_]+)`)*(?:,\s*`([a-z0-9_]+)`)?', open(preg, encoding='utf8').read(), re.M):
            reg.update(x for x in m.groups() if x)
        for m in re.finditer(r'`(disfatta_\d)`', open(preg, encoding='utf8').read()):
            reg.add(m.group(1))

    for nome, p in N.items():
        t = open(p, encoding='utf8').read()
        rel = os.path.relpath(p, ROOT)
        fm = frontmatter(t)
        if fm.get('tipo') in ('guida', 'rapporto'):
            continue
        t = re.sub(r'```.*?```', '', t, flags=re.S)  # gli esempi nei blocchi di codice non contano
        # link
        for m in re.finditer(r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]', t):
            tgt = m.group(1).strip()
            if tgt.lower() not in nomi:
                problemi['Link a note che non esistono'].append(f'{rel} → [[{tgt}]]')
        # scene
        corrente = None
        for riga in t.split('\n'):
            ms = re.match(r'^###\s+SCENA\s+([a-z0-9_]+)', riga)
            if ms:
                corrente = ms.group(1)
                if corrente in scene:
                    problemi['ID di scena duplicati'].append(f'{corrente}: {scene[corrente]} e {rel}')
                scene[corrente] = rel
                continue
            for md in re.finditer(r'→\s*([a-z0-9_]+)', riga):
                dest.append((corrente, md.group(1), rel))
            for mc in re.finditer(r'\+segno:\s*([a-z0-9_]+)', riga):
                creati[mc.group(1)].add(rel)
            for ml in re.finditer(r'\?segno:\s*([a-z0-9_]+)', riga):
                letti[ml.group(1)].add(rel)
            for me in re.finditer(r'!segno:\s*([a-z0-9_]+)', riga):
                letti[me.group(1)].add(rel); esclusi[me.group(1)].add(rel)
        for k in ('segni_creati',):
            for s in fm.get(k, []) if isinstance(fm.get(k), list) else []:
                creati[s].add(rel + ' (proprietà)')
        if fm.get('tipo') == 'capitolo':
            capitoli[fm.get('id', nome)] = (rel, t)
            for pg in fm.get('personaggi', []) if isinstance(fm.get('personaggi'), list) else []:
                comparse[pg.strip('[]')].add(fm.get('id', ''))
        if fm.get('tipo') == 'personaggio' and fm.get('muore_sempre_dopo'):
            morti[nome] = fm['muore_sempre_dopo']
        if fm.get('tipo') == 'finale':
            finali.append((rel, fm.get('richiede', []) if isinstance(fm.get('richiede'), list) else []))

    for da, verso, rel in dest:
        if verso not in SPECIALI and verso not in scene:
            problemi['Scelte che portano a scene inesistenti'].append(f'{rel}: {da} → {verso}')

    tutti = set(creati) | set(letti)
    for s in sorted(tutti):
        canonico = s in reg
        if s in letti and s not in creati and not canonico:
            problemi['Segni letti ma mai creati'].append(f'`{s}` letto in {", ".join(sorted(letti[s]))}')
        if s in creati and s not in letti and not s.startswith('disfatta_'):
            problemi['Segni creati e mai letti (pesano zero)'].append(f'`{s}` creato in {", ".join(sorted(creati[s]))}')
        if s not in reg and not re.match(r'^c\d\d_', s):
            problemi['Segni senza prefisso e fuori dal Registro'].append(f'`{s}`')
    for s in sorted(reg):
        if s not in creati and not s.startswith('disfatta_'):
            problemi['Segni del Registro che nessuna scena crea ancora'].append(f'`{s}`')

    for cid, (rel, t) in sorted(capitoli.items()):
        for parte in ('APERTURA', 'CHIAVE 1', 'CHIAVE 2', 'BOSS', 'CHIUSURA'):
            if not re.search(rf'\*\*{parte}\*\*|^-\s*{parte}', t, re.M | re.I):
                problemi['Capitoli senza struttura completa'].append(f'{rel}: manca {parte}')

    for pg, cap in morti.items():
        dopo = [c for c in comparse.get(pg, []) if c and c > cap]
        if dopo:
            problemi['Personaggi che compaiono dopo la morte certa'].append(f'[[{pg}]] morto dopo {cap}, compare in {", ".join(sorted(dopo))}')

    for rel, req in finali:
        manca = [s for s in req if s not in creati and s not in reg]
        if manca:
            problemi['Finali irraggiungibili'].append(f'{rel}: richiede {", ".join(manca)}')

    # rapporto
    righe = ['---', 'tipo: rapporto', '---', '# Rapporto di coerenza', '',
             f'Generato da `verifica.py` il {datetime.datetime.now():%Y-%m-%d %H:%M}.', '',
             f'Note: {len(N)} · capitoli: {len(capitoli)} · scene: {len(scene)} · segni in uso: {len(tutti)} · finali: {len(finali)}.', '']
    tot = sum(len(v) for v in problemi.values())
    righe.append('**Nessun problema: la storia torna.**' if not tot else f'**{tot} problemi da sistemare.**')
    for titolo, lista in problemi.items():
        righe += ['', f'## {titolo} ({len(lista)})', ''] + [f'- {x}' for x in lista[:200]]
        if len(lista) > 200:
            righe.append(f'- … e altri {len(lista) - 200}')
    righe += ['', '## Registro automatico dei segni', '', '| Segno | Creato in | Letto in |', '| --- | --- | --- |']
    for s in sorted(tutti):
        righe.append(f'| `{s}` | {", ".join(sorted(creati.get(s, []))) or "—"} | {", ".join(sorted(letti.get(s, []))) or "—"} |')
    os.makedirs(os.path.join(ROOT, '99 Log'), exist_ok=True)
    open(os.path.join(ROOT, '99 Log', 'Rapporto di coerenza.md'), 'w', encoding='utf8').write('\n'.join(righe) + '\n')
    print(f'{tot} problemi. Rapporto in 99 Log/Rapporto di coerenza.md')
    return 1 if tot else 0

if __name__ == '__main__':
    sys.exit(main())
