"""Monta nel gioco un pacchetto di ChatGPT: riconosce i file dal nome, li controlla, li converte e li accende.
  python scripts/asset/importa.py <zip o cartella> [altri...]           solo controllo: non tocca il gioco
  python scripts/asset/importa.py <zip o cartella> --monta              controlla e monta quello che va bene
Opzioni: --rapporto <cartella> (dove scrivere rapporto.md e foglio.jpg, di norma /tmp/asset), --senza-blender (salta gli oggetti 3D).
Serve Node, pillow e numpy; per gli oggetti 3D anche bpy: vedi LEGGIMI.md qui accanto."""
import argparse, json, os, re, shutil, stat, subprocess, sys, tempfile, time, zipfile
from concurrent.futures import ThreadPoolExecutor
import importlib.util
from PIL import Image, ImageDraw
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
import lavora, unisci
RADICE = os.path.normpath(os.path.join(QUI, '..', '..'))
IGNORA = re.compile(r'(-ombra|-parete|-bordo|-pericolo|-parete-rilievo|-bordo-rilievo|-fondale-verticale)$')      # il gioco li fa da sé
CARTELLE_ICONE = {'incantesimi': 'incantesimi', 'poteri': 'poteri', 'condizioni': 'condizioni'}
AMBIGUE = {'luce', 'scudo'}       # nomi usati anche per altri disegni: valgono solo dentro la cartella giusta
# razze e classi non ancora nel gioco: i disegni si montano, ma non si vedono finché qualcuno non aggiunge la razza o la classe
NUOVA = re.compile(r'([a-z]{3,})-(uomo|donna)-([a-z]{3,})')
STATURE = {'goliath': 1.55, 'aasimar': 1.28, 'duergar': 1.04, 'coboldo': .88, 'goblin': .96, 'kenku': 1.17, 'changeling': 1.24, 'hobgoblin': 1.28, 'lucertola': 1.3, 'tabaxi': 1.29, 'ferrato': 1.4, 'bugbear': 1.5}      # altezza sullo schermo in caselle; le altre 1,24
MASSIMO = 1_500_000_000           # byte, una volta aperto lo zip


def raccogli(origine, tmp):
    """file del pacchetto; negli zip niente percorsi che escono dalla cartella, niente collegamenti, niente zip bomba"""
    if os.path.isdir(origine): base = origine
    else:
        base = tempfile.mkdtemp(dir=tmp); tot = 0
        with zipfile.ZipFile(origine) as z:
            for i in z.infolist():
                n = i.filename.replace('\\', '/'); tot += i.file_size
                if tot > MASSIMO: raise SystemExit('zip troppo grande una volta aperto')
                if i.is_dir() or n.startswith('__MACOSX/'): continue
                if n.startswith('/') or ':' in n or '..' in n.split('/') or stat.S_ISLNK(i.external_attr >> 16): raise SystemExit('percorso non accettato nello zip: ' + n)
                f = os.path.join(base, n); os.makedirs(os.path.dirname(f), exist_ok=True)
                with z.open(i) as a, open(f, 'wb') as b: shutil.copyfileobj(a, b)
    out = []
    for d, _, ff in os.walk(base):
        for f in ff:
            p = os.path.join(d, f)
            if not f.startswith('.') and not os.path.islink(p): out.append((os.path.relpath(p, base).replace(os.sep, '/'), p))
    return sorted(out)


def riconosci(files, attesi):
    """divide i file: lavori = {id: {parte: percorso}}, inutili, ignoti, doppi"""
    voci = {v['id']: v for v in attesi['voci']}; nomi_ic = {}
    for i in voci:
        if voci[i]['tipo'] == 'icona': nomi_ic.setdefault(i.split('/')[1], []).append(i)
    lavori, inutili, ignoti, doppi = {}, [], [], []

    def metti(i, parte, rel, p):
        q = lavori.setdefault(i, {})
        if parte in q: doppi.append(rel)
        else: q[parte] = p
    for rel, p in files:
        nome, est = os.path.splitext(os.path.basename(rel)); nome = nome.lower().strip().replace(' ', '-'); est = est.lower(); cart = rel.lower().split('/')[:-1]
        if est in ('.txt', '.md', '.json', '.csv', '.html') or 'reference' in cart or 'tavole' in cart or 'source' in cart or IGNORA.search(nome) or (cart and cart[-1] == 'oggetti'): inutili.append(rel); continue
        m = re.fullmatch(r'(strato-\d\d)-(oggetti|oggetti-extra|fondale|pavimento|pavimento-rilievo|pavimento-rotto|pavimento-rotto-rilievo)', nome)
        if m and m[1] in voci and est == ('.blend' if m[2].startswith('oggetti') else '.png'): metti(m[1], m[2], rel, p); continue
        if est in ('.png', '.webp'):
            m = re.fullmatch(r'(.+)-(fronte|retro)', nome)
            if m:
                i = next((c for c in (m[1], 'generici/' + m[1]) if c in voci and voci[c]['tipo'] == 'figura'), None)
                if not i and (q := NUOVA.fullmatch(m[1])):
                    i = 'generici/' + m[1]; voci[i] = dict(id=i, tipo='figura', alto=round(STATURE.get(q[1], 1.24) * (.97 if q[2] == 'donna' else 1), 2), nuova=True)
                if i: metti(i, m[2], rel, p); continue
        if est in ('.png', '.webp', '.jpg', '.jpeg'):
            i = nome.replace('-', '_')
            if i not in voci and re.fullmatch(r'(em_[a-z]{3,}|pg_[a-z]{3,}(_[a-z]+)?(_f)?)', i): voci[i] = dict(id=i, tipo='immagine', nuova=True)
            if i in voci and voci[i]['tipo'] in ('immagine', 'oggetto'): metti(i, 'file', rel, p); continue
        if est == '.svg':
            suggerita = next((v for c in cart for k, v in CARTELLE_ICONE.items() if k in c), None); trovate = nomi_ic.get(nome.replace('_', '-'), []) + (nomi_ic.get(nome.replace('-', '_'), []) if '-' in nome or '_' in nome else [])
            trovate = sorted(set(trovate))
            if suggerita: trovate = [t for t in trovate if t.startswith(suggerita + '/')]
            elif nome in AMBIGUE: trovate = []
            if len(trovate) == 1: metti(trovate[0], 'file', rel, p); continue
        ignoti.append(rel)
    return voci, lavori, inutili, ignoti, doppi


def lavora_voce(v, parti):
    """torna (uscite {percorso nel repo: immagine o testo}, dati per asset4, errori, avvisi)"""
    er, av, out, dati = [], [], {}, {}; t = v['tipo']
    try:
        if t == 'figura':
            manca = [l for l in ('fronte', 'retro') if l not in parti]
            if manca: return {}, {}, ['manca ' + v['id'].split('/')[-1] + '-' + manca[0] + '.png'], []
            q = {}
            for l in ('fronte', 'retro'):
                q[l], e, a = lavora.figura(parti[l]); er += [f'{l}: {x}' for x in e]; av += [f'{l}: {x}' for x in a]
            if not er:
                av += lavora.coppia(q['fronte'], q['retro'])
                for l in q: out[f"art/scontro/{v['id']}-{l}.webp"] = (q[l]['img'], 86)
                dati = dict(file=v['id'], alto=v['alto'], guarda=1, **{l: dict(lati=q[l]['lati'], piede=q[l]['piede']) for l in q})
        elif t in ('immagine', 'oggetto'):
            im, er, av = lavora.immagine(parti['file'], v['id']); out[f"art/{v['id']}.webp"] = (im, 82)
        elif t == 'icona':
            s, er, av = lavora.icona(parti['file']); out[f"art/icone/{v['id']}.svg"] = s
        elif t == 'strato':
            for n in ('pavimento', 'pavimento-rotto'):
                if n in parti and n + '-rilievo' in parti:
                    im, e, a = lavora.pietra(parti[n], parti[n + '-rilievo']); er += [f'{n}: {x}' for x in e]; av += [f'{n}: {x}' for x in a]; out[f"art/scontro/{v['id']}-{n}.webp"] = (im, 74)
                elif n in parti or n + '-rilievo' in parti: er.append(f"{n}: serve anche {'il rilievo' if n in parti else 'il colore'}")
            if 'fondale' in parti:
                im, e, a = lavora.fondale(parti['fondale']); er += e; av += a; out[f"art/scontro/{v['id']}-fondale.webp"] = (im, 78)
    except (OSError, ValueError, SyntaxError) as x: er = [f'file illeggibile: {x}']
    return ({} if er else out), dati, er, av


def leggi_asset():
    s = open(os.path.join(RADICE, 'js/asset4.js'), encoding='utf8').read(); a, b = s.index('const D =\n') + 10, s.index('\n;\n')
    return s[:a], json.loads(s[a:b]), s[b:]


def scrivi(rel, cosa):
    f = os.path.join(RADICE, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
    if isinstance(cosa, str): open(f, 'w', encoding='utf8').write(cosa)
    else: cosa[0].save(f, quality=cosa[1])


def strato_completo(v):
    d = os.path.join(RADICE, 'art')
    f = [f"{d}/scontro/{v['id']}-{n}.webp" for n in ('pavimento', 'pavimento-rotto', 'fondale')] + [f"{d}/arredi/{v['id'].replace('-', '_')}v4.js"]
    return [os.path.basename(x) for x in f if not os.path.exists(x)]


def foglio(fatti, dest):
    """tavola per il controllo a occhio: figure anche alla grandezza vera del telefono, su fondo scuro"""
    celle = []
    for i, out in fatti:
        for rel, c in out.items():
            if isinstance(c, str): continue
            im = c[0].convert('RGBA'); g = im.copy(); g.thumbnail((190, 190)); t = Image.new('RGBA', (270, 225), (38, 36, 33, 255)); t.alpha_composite(g, (4, 4))
            if '/scontro/' in rel and im.height == lavora.ALTO: p = im.copy(); p.thumbnail((70, 60)); t.alpha_composite(p, (200, 130))
            ImageDraw.Draw(t).text((4, 205), os.path.basename(rel)[:42], fill='#ddd6c8'); celle.append(t)
    if not celle: return False
    n = 5; o = Image.new('RGB', (270 * min(n, len(celle)), 225 * ((len(celle) + n - 1) // n)))
    for k, t in enumerate(celle): o.paste(t.convert('RGB'), (270 * (k % n), 225 * (k // n)))
    o.save(dest, quality=85); return True


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('pacchetti', nargs='+'); ap.add_argument('--monta', action='store_true'); ap.add_argument('--rapporto', default='/tmp/asset'); ap.add_argument('--senza-blender', action='store_true')
    a = ap.parse_args(); os.makedirs(a.rapporto, exist_ok=True); tmp = tempfile.mkdtemp(prefix='asset-')
    try:
        attesi = json.loads(subprocess.run(['node', os.path.join(QUI, 'elenco.js'), '--json'], capture_output=True, text=True, check=True).stdout)
        files = [x for p in a.pacchetti for x in raccogli(p, tmp)]; voci, lavori, inutili, ignoti, doppi = riconosci(files, attesi)
        with ThreadPoolExecutor(4) as ex: esiti = dict(zip(lavori, ex.map(lambda i: lavora_voce(voci[i], lavori[i]), lavori)))
        blender = bool(importlib.util.find_spec('bpy')) and not a.senza_blender; cotti = {}
        for i, parti in lavori.items():         # oggetti 3D: cotti in una cartella a parte, si copiano solo se si monta
            if 'oggetti' not in parti and 'oggetti-extra' not in parti: continue
            if not blender: esiti[i][3].append('oggetti 3D non lavorati: serve Blender (vedi LEGGIMI)'); continue
            f = os.path.join(tmp, i.replace('-', '_') + 'v4.js'); casa = os.path.join(RADICE, 'art/arredi', os.path.basename(f)); era = 'oggetti' in parti and os.path.exists(casa) and unisci.ha_extra(casa)
            for parte in ('oggetti', 'oggetti-extra'):
                if parte not in parti: continue
                e = parte == 'oggetti-extra'; g = f[:-3] + '-extra.js' if e else f; che = 'oggetti in più' if e else 'oggetti 3D'
                r = subprocess.run([sys.executable, '-B', os.path.join(QUI, '../arredi3d/cuoci_v4.py'), parti[parte], str(voci[i]['strato'] + 1), '--uscita', g] + ['--extra'] * e, capture_output=True, text=True)
                if r.returncode or not os.path.exists(g): esiti[i][2].append(f'{che}: ' + (r.stderr.strip().splitlines() or ['errore di Blender'])[-1]); continue
                esiti[i][3].extend(f'{che}: ' + l[8:] for l in r.stdout.splitlines() if l.startswith('AVVISO: '))
                if not e: cotti[i] = f; continue
                base = cotti.get(i) or (casa if os.path.exists(casa) else None)
                if not base: esiti[i][2].append(f"{che}: prima serve {i}-oggetti.blend"); continue
                n, doppi_e = unisci.unisci(base, g, f); cotti[i] = f; esiti[i][3].append(f'{n} oggetti in più uniti a quelli che c\'erano' + (f" (saltati, nome già usato: {', '.join(doppi_e)})" if doppi_e else ''))
            if era and 'oggetti-extra' not in parti: esiti[i][3].append('attenzione: gli oggetti in più montati prima si perdono, rimontare anche quel pacchetto')
        prima, D, dopo = leggi_asset(); montati = [i for i, e in esiti.items() if (e[0] or i in cotti) and not e[2]]; note = []
        if a.monta and montati:
            for i in montati:
                for rel, c in esiti[i][0].items(): scrivi(rel, c)
                t = voci[i]['tipo']
                if t == 'figura': D['figure'][i] = esiti[i][1]
                elif t == 'icona': D['icone'] = sorted({*D['icone'], i})
                elif t == 'strato':
                    if i in cotti: shutil.copy(cotti[i], os.path.join(RADICE, 'art/arredi', os.path.basename(cotti[i])))
                    m = strato_completo(voci[i])
                    if m: note.append(f"{voci[i]['nome']}: resta provvisorio, mancano {', '.join(m)}")
                    elif voci[i]['strato'] > 1: D['strati'][str(voci[i]['strato'])] = {'lastre': 3.6}; note.append(f"{voci[i]['nome']}: strato completo, via i pezzi provvisori")
                else: D['immagini'] = sorted({*D['immagini'], i})
            nuove = [i for i in montati if voci[i].get('nuova')]
            if nuove: note.append(f"pronti ma non si vedono ancora ({len(nuove)}): la loro razza o classe non è nel gioco, si aggiunge solo quando Pietro dice sì")
            D['armiComplete'] = all(v['id'] in D['immagini'] for v in voci.values() if v['tipo'] == 'oggetto')
            if D['armiComplete']: note.append('tutte le armi speciali hanno il disegno: accese nel gioco')
            D['versione'] = time.strftime('%Y%m%d%H%M%S'); scrivi('js/asset4.js', prima + json.dumps(D, ensure_ascii=False, indent=1) + dopo)
            h = open(os.path.join(RADICE, 'index.html'), encoding='utf8').read(); scrivi('index.html', re.sub(r'js/asset4\.js(\?v=\w+)?', 'js/asset4.js?v=' + D['versione'], h))
        R = [f"# Rapporto del pacchetto\n\n{'Montati' if a.monta else 'Pronti da montare'}: {len(montati)}. Da rifare: {sum(bool(e[2]) for e in esiti.values())}. Non riconosciuti: {len(ignoti)}. Non servono al gioco: {len(inutili)}.\n"]
        R += ['## Montati' if a.monta else '## Pronti'] + [f'- {i}' + (': ' + '; '.join(esiti[i][3]) if esiti[i][3] else '') for i in montati] + [f'- {n}' for n in note]
        rotti = [i for i, e in esiti.items() if e[2]]
        if rotti: R += ['\n## Da rifare'] + [f"- {i}: {'; '.join(esiti[i][2])}" for i in rotti]
        if ignoti:
            per = {}
            for x in ignoti: per.setdefault(os.path.dirname(x), []).append(os.path.basename(x))
            R += ['\n## Non riconosciuti (nome fuori elenco: da montare a mano o da rinominare)'] + [f"- {d or '.'}: {', '.join(n[:12])}{f' e altri {len(n) - 12}' if len(n) > 12 else ''}" for d, n in per.items()]
            if len(ignoti) > 25: R.append('Sono tanti: di solito è un pacchetto di interfaccia, che si monta a mano.')
        if doppi: R += ['\n## Doppi (ho tenuto il primo)'] + [f'- {x}' for x in doppi]
        chiedi = ignoti if len(ignoti) <= 25 else []
        if rotti or chiedi:
            R += ['\n## Testo pronto per ChatGPT\n', '```', 'Ho controllato il pacchetto.'] + (['Rifai SOLO questi file, stessi nomi, e consegnali in uno zip:'] if rotti else []) + [f"- {i}: {'; '.join(esiti[i][2])}." for i in rotti]
            if chiedi: R += ['Questi file hanno un nome che il gioco non conosce, dimmi cosa sono o rinominali come nel documento:'] + [f'- {x}' for x in chiedi]
            R += ['```']
        open(os.path.join(a.rapporto, 'rapporto.md'), 'w', encoding='utf8').write('\n'.join(R) + '\n'); foglio([(i, e[0]) for i, e in esiti.items()], os.path.join(a.rapporto, 'foglio.jpg'))
        print('\n'.join(R)); print('\nTavola per il controllo a occhio:', os.path.join(a.rapporto, 'foglio.jpg'))
    finally: shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__': main()
