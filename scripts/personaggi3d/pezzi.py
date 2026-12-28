"""i pezzi che si mettono addosso: ogni punto di un abito e' legato a tre punti del corpo, quindi un solo file veste tutti i corpi.
   Formato: js/persona3d.js. Sorgenti: pacchetti CC0 della comunita' MakeHuman (vedi LEGGIMI.md)."""
import glob, os
import numpy as np
import umano as U

PACCHI = os.environ.get('MH_PACCHI', '/tmp/mh/p/')
# nome nostro -> (file .mhclo senza estensione, lato dell'immagine)
PEZZI = {
    'occhi': ('low-poly', 128), 'ciglia': ('eyebrow001', 256), 'ciglia_folte': ('eyebrow012', 256),
    'capelli_corti': ('short02', 512), 'capelli_lisci': ('short04', 512), 'capelli_indietro': ('short01', 512), 'capelli_lunghi': ('long01', 512), 'capelli_treccia': ('braid01', 512), 'capelli_coda': ('ponytail01', 512), 'capelli_caschetto': ('bob01', 512), 'capelli_ricci': ('afro01', 512),
    'barba_lunga': ('rehmanpolanski_beard_viking', 512), 'barba_corta': ('grinsegold_beard_sigmund', 512), 'baffi': ('rehmanpolanski_moustache_viking', 512),
    'corna_toro': ('culturalibre_minotaur_horns', 256), 'corna_curve': ('freezychan_lucoa_quetzalcoatl_horns', 256),
    'maglia': ('rehmanpolanski_viking_tunic', 1024), 'calzoni': ('rehmanpolanski_viking_pants', 512), 'stivali': ('rehmanpolanski_viking_boots', 512), 
    'scarpe': ('toigo_ankle_boots_male', 256),
    'saio': ('donitz_monk_robe', 1024), 'cappuccio': ('donitz_monk_robe_hood', 512), 'cappuccio_giu': ('donitz_monk_robe_hood_off', 512),
    'elmo': ('javherre_casco_caballero_templario', 512), 'guanti': ('toigo_gloves_medium', 256), 'camicia': ('toigo_fisherman_sweater', 512), 'corpetto': ('toigo_bodice-style_top', 512),
}


def trova(nome):
    f = glob.glob(f'{PACCHI}**/{nome}.mhclo', recursive=True)
    if not f:
        f = [x for x in glob.glob(f'{PACCHI}**/*.mhclo', recursive=True) if nome in x]
    if not f: raise FileNotFoundError(nome)
    return f[0]


def leggi(nome):
    f = trova(nome); D = os.path.dirname(f); R, W, O, S, togli, mat, obj, modo = [], [], [], {}, set(), None, None, ''
    for r in open(f, errors='replace'):
        t = r.split()
        if not t or t[0].startswith('#'): continue
        if t[0] in ('x_scale', 'y_scale', 'z_scale'): S[t[0][0]] = (int(t[1]), int(t[2]), float(t[3]))
        elif t[0] == 'material': mat = os.path.join(D, t[1])
        elif t[0] == 'obj_file': obj = os.path.join(D, t[1])
        elif t[0] == 'verts': modo = 'v'
        elif t[0] == 'delete_verts': modo = 'd'
        elif modo == 'v' and t[0].isdigit():
            if len(t) == 1: R.append([int(t[0])] * 3); W.append([1, 0, 0]); O.append([0, 0, 0])
            else: R.append([int(x) for x in t[:3]]); W.append([float(x) for x in t[3:6]]); O.append([float(x) for x in t[6:9]] if len(t) > 8 else [0, 0, 0])
        elif modo == 'd':
            q = r.replace('-', ' - ').split(); i = 0
            while i < len(q):
                if i + 2 < len(q) and q[i + 1] == '-': togli |= set(range(int(q[i]), int(q[i + 2]) + 1)); i += 3
                else: togli.add(int(q[i])); i += 1
        elif not t[0].lstrip('-').isdigit(): modo = ''
    VT, F, nv = [], [], 0
    for r in open(obj, errors='replace'):
        t = r.split()
        if not t: continue
        if t[0] == 'v': nv += 1
        elif t[0] == 'vt': VT.append([float(x) for x in t[1:3]])
        elif t[0] == 'f': F.append([tuple(int(x) - 1 for x in p.split('/')[:2]) for p in t[1:]])
    assert nv == len(R), (nome, nv, len(R))
    foto = None
    if mat and os.path.exists(mat):
        for r in open(mat, errors='replace'):
            t = r.split(None, 1)
            if len(t) == 2 and t[0] == 'diffuseTexture': foto = os.path.join(os.path.dirname(mat), t[1].strip())
    return dict(R=np.array(R), W=np.array(W), O=np.array(O), S=S, togli=togli, UV=np.array(VT), F=F, foto=foto)


def corpo():
    _, VT, F, G = U.base(); n = 13380
    return dict(R=np.repeat(np.arange(n)[:, None], 3, 1), W=np.tile([1., 0, 0], (n, 1)), O=np.zeros((n, 3)), S={}, togli=set(), UV=VT, F=[[tuple(c) for c in f] for f, g in zip(F, G) if g == 'body'], foto=None)


def triangoli(p):
    """punti divisi dove l'immagine si taglia: per ognuno, a quale punto dell'abito appartiene"""
    d, vv, T = {}, [], []
    for f in p['F']:
        q = []
        for c in f:
            if c not in d: d[c] = len(vv); vv.append(c)
            q.append(d[c])
        T += [[q[0], q[i], q[i + 1]] for i in range(1, len(q) - 1)]
    vv = np.array(vv); return vv[:, 0], p['UV'][vv[:, 1]], np.array(T)


if __name__ == '__main__':
    for n, (f, _) in PEZZI.items():
        p = leggi(f); a, uv, T = triangoli(p); print(f"{n:18} punti {len(p['R']):6} divisi {len(a):6} triangoli {len(T):6} copre {len(p['togli']):6} uv {uv.min():.2f}..{uv.max():.2f} scala {sorted(p['S'])} {os.path.basename(p['foto'] or '-')}")
