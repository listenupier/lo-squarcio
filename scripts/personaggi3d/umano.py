"""Il corpo unico da cui nascono tutti i personaggi creati: maglia e forme di MakeHuman (dati CC0), letti qui da capo.
   Misure in decimetri come nei dati, +y in alto, guarda verso +z, la sua sinistra e' +x."""
import json, os, functools
import numpy as np

DATI = os.environ.get('MH_DATI', '/tmp/mh/mk/makehuman/data/')
OSSA16 = ['bacino', 'busto', 'testa', 'manto', 'braccioD', 'avambD', 'manoD', 'braccioS', 'avambS', 'manoS', 'cosciaD', 'gambaD', 'piedeD', 'cosciaS', 'gambaS', 'piedeS']
PADRE = dict(bacino=None, busto='bacino', testa='busto', manto='busto', **{f'{a}{L}': f'{b}{L}' if b not in ('busto', 'bacino') else b for L in 'DS' for a, b in [('braccio', 'busto'), ('avamb', 'braccio'), ('mano', 'avamb'), ('coscia', 'bacino'), ('gamba', 'coscia'), ('piede', 'gamba')]})
TESTA_OSSO = dict(bacino='root', busto='spine04', testa='neck02', manto='spine01', braccio='upperarm01', avamb='lowerarm01', mano='wrist', coscia='upperleg01', gamba='lowerleg01', piede='foot')


@functools.lru_cache(None)
def base():
    V, VT, F, G, g = [], [], [], [], ''
    for r in open(DATI + '3dobjs/base.obj'):
        t = r.split()
        if not t: continue
        if t[0] == 'v': V.append([float(x) for x in t[1:4]])
        elif t[0] == 'vt': VT.append([float(x) for x in t[1:3]])
        elif t[0] == 'g': g = t[1]
        elif t[0] == 'f': F.append([[int(x) - 1 for x in p.split('/')[:2]] for p in t[1:]]); G.append(g)
    return np.array(V), np.array(VT), F, G


@functools.lru_cache(None)
def forma(nome):
    """una forma: quali punti si spostano e di quanto"""
    i, d = [], []
    for r in open(DATI + 'targets/' + nome + '.target'):
        if r[0] == '#' or not r.strip(): continue
        t = r.split(); i.append(int(t[0])); d.append([float(x) for x in t[1:4]])
    return np.array(i, int), np.array(d).reshape(-1, 3)


@functools.lru_cache(None)
def ossatura():
    J = json.load(open(DATI + 'rigs/default.mhskel')); W = json.load(open(DATI + 'rigs/default_weights.mhw'))['weights']
    return J, W


def giunto(P, osso, dove='head'):
    J, _ = ossatura(); return P[J['joints'][J['bones'][osso][dove]]].mean(0)


def tre(v, a='min', b='average', c='max'):
    """0..1 -> pesi dei tre campioni"""
    return {a: max(0, 1 - 2 * v), b: 1 - abs(2 * v - 1), c: max(0, 2 * v - 1)}


def corpo(donna, muscoli=.5, massa=.5, alto=.5, vecchio=0., popoli=None, dettagli=None):
    """massa e muscoli 0..1; popoli = {'caucasian':1,...}; dettagli = {'ears/l-ear-shape-pointed':1,...} (una 'x' al posto di l/r vale per i due lati)"""
    P = base()[0].copy(); S = 'female' if donna else 'male'

    def metti(nome, k):
        if k < 1e-4 and k > -1e-4: return
        i, d = forma(nome); P[i] += d * k
    eta = {'young': 1 - vecchio, 'old': vecchio}
    for e, ke in eta.items():
        for p, kp in (popoli or {'caucasian': 1}).items(): metti(f'macrodetails/{p}-{S}-{e}', ke * kp)
        for m, km in tre(muscoli).items():
            for w, kw in tre(massa).items():
                k = ke * km * kw
                metti(f'macrodetails/universal-{S}-{e}-{m}muscle-{w}weight', k)
                for h, kh in (('min', max(0, 1 - 2 * alto)), ('max', max(0, 2 * alto - 1))):
                    if k * kh: metti(f'macrodetails/height/{S}-{e}-{m}muscle-{w}weight-{h}height', k * kh)
    for n, k in (dettagli or {}).items():
        for q in ([n.replace('/x-', '/l-'), n.replace('/x-', '/r-')] if '/x-' in n else [n]): metti(q, k)
    return P


def punte(P, fuori, su, dietro):
    """orecchie a punta che sporgono di lato, piu' di quanto arrivino le forme di MakeHuman: la meta' alta dell'orecchio si allunga verso (fuori, su, dietro)"""
    P = P.copy()
    for l, v in (('l', 1), ('r', -1)):
        i, d = forma(f'ears/{l}-ear-shape-pointed'); t = np.clip(np.linalg.norm(d, axis=1) / np.linalg.norm(d, axis=1).max(), 0, 1) # quanto ogni punto segue la punta: la pelle della testa resta ferma
        P[i] += (t ** .8)[:, None] * np.array([v * fuori, su, -dietro])
    return P


def osso16(n):
    L = {'.L': 'S', '.R': 'D'}.get(n[-2:], ''); b = n[:-2] if L else n
    if b in ('root', 'pelvis', 'spine05'): return 'bacino'
    if b.startswith('spine') or b in ('neck01', 'clavicle', 'shoulder01', 'breast'): return 'busto'
    if b.startswith('upperarm'): return 'braccio' + L
    if b.startswith('lowerarm'): return 'avamb' + L
    if b.startswith(('wrist', 'metacarpal', 'finger')): return 'mano' + L
    if b.startswith('upperleg'): return 'coscia' + L
    if b.startswith('lowerleg'): return 'gamba' + L
    if b.startswith(('foot', 'toe')): return 'piede' + L
    return 'testa'


@functools.lru_cache(None)
def pesi16():
    _, W = ossatura(); M = np.zeros((len(base()[0]), 16))
    for b, l in W.items():
        a = np.array(l); np.add.at(M[:, OSSA16.index(osso16(b))], a[:, 0].astype(int), a[:, 1])
    return M / M.sum(1, keepdims=True)


def giunti16(P):
    return {n: giunto(P, TESTA_OSSO[n] if n in TESTA_OSSO else TESTA_OSSO[n[:-1]] + ('.L' if n[-1] == 'S' else '.R')) for n in OSSA16}


def rot(a, g):
    x, y, z = a / np.linalg.norm(a); c, s = np.cos(g), np.sin(g); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + s * K + (1 - c) * K @ K


def proporzioni(P, lungo=None, grosso=None):
    """allunga o accorcia le ossa (lungo) e le ingrossa di traverso (grosso) senza strappi; la testa e i piedi crescono in tutte le direzioni"""
    lungo, grosso = lungo or {}, grosso or {}; J = giunti16(P); N = {}; M = pesi16(); Q = np.zeros_like(P)
    fine = {'bacino': 'busto', 'busto': 'testa', 'braccio': 'avamb', 'avamb': 'mano', 'coscia': 'gamba', 'gamba': 'piede'}
    S = {}
    for n in OSSA16:
        b = n if n in ('bacino', 'busto', 'testa', 'manto') else n[:-1]; L = '' if b == n else n[-1]; l, g = lungo.get(n, lungo.get(b, 1)), grosso.get(n, grosso.get(b, 1)) # 'manoD' vale per la sola destra
        if b in fine:
            u = np.array([0, 1., 0]) if b in ('bacino', 'busto') else J[fine[b] + L] - J[n]; u = u / np.linalg.norm(u); S[n] = g * np.eye(3) + (l - g) * np.outer(u, u)
        else: S[n] = np.eye(3) * l
        p = PADRE[n]; N[n] = J[n] if p is None else N[p] + S[p] @ (J[n] - J[p])
    for k, n in enumerate(OSSA16): Q += M[:, k:k + 1] * ((P - J[n]) @ S[n].T + N[n])
    return Q


def pugno(P, chiuso=1.):
    """chiude le dita attorno a un manico. Restituisce i punti nuovi, il centro della presa e la direzione del manico per mano"""
    J, W = ossatura(); Q = P.copy(); presa = {}
    for L, l in (('S', '.L'), ('D', '.R')):
        polso, no2, no5 = giunto(P, 'wrist' + l), giunto(P, 'finger2-1' + l), giunto(P, 'finger5-1' + l)
        man = no2 - no5; man /= np.linalg.norm(man); avanti = (no2 + no5) / 2 - polso; avanti -= man * (avanti @ man); avanti /= np.linalg.norm(avanti)
        palmo = np.cross(avanti, man) * (1 if L == 'D' else -1)
        if palmo @ np.array([0, -1, 0]) < 0: palmo = -palmo
        asse = np.cross(avanti, palmo)
        T = {}
        for f in range(1, 6):
            A = np.eye(4)
            if f == 1: # il pollice si chiude sopra le dita: per ogni falange, dove deve puntare
                q = giunto(P, f'finger1-1{l}')
                for j, v in enumerate([palmo * .62 + man * .45 + avanti * .55, palmo * .55 + avanti * .75 - man * .15, avanti * .25 - man * .75 + palmo * .15], 1):
                    b = f'finger1-{j}{l}'; c = giunto(P, b); d = giunto(P, b, 'tail') - c; u, v = d / np.linalg.norm(d), v / np.linalg.norm(v)
                    R = np.eye(4); R[:3, :3] = rot(np.cross(u, v), np.arccos(np.clip(u @ v, -1, 1)) * chiuso); R[:3, 3] = q - R[:3, :3] @ c; T[b] = R; q = q + R[:3, :3] @ d
                continue
            for j in range(1, 4):
                b = f'finger{f}-{j}{l}'; c = giunto(P, b); g = [70, 95, 60][j - 1]
                R = np.eye(4); R[:3, :3] = rot(asse, np.radians(g * chiuso)); R[:3, 3] = c - R[:3, :3] @ c; A = A @ R; T[b] = A.copy()
        D = np.zeros_like(P)
        for b, A in T.items():
            w = np.array(W[b]); i = w[:, 0].astype(int); D[i] += w[:, 1:2] * (P[i] @ A[:3, :3].T + A[:3, 3] - P[i])
        Q += D
        nocche = np.mean([giunto(P, f'finger{f}-1{l}') for f in range(2, 6)], 0); lung = np.mean([np.linalg.norm(giunto(P, f'finger{f}-1{l}', 'tail') - giunto(P, f'finger{f}-1{l}')) for f in range(2, 6)])
        presa[L] = (nocche + palmo * lung * .62 - avanti * lung * .10, man, avanti)
    return Q, presa
