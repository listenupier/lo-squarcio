"""meno triangoli senza spostare un punto: si toglie sempre lo spigolo che cambia meno la forma, facendolo cadere su uno dei suoi due punti.
   I punti rimasti sono quelli di prima, quindi legami col corpo, immagine e ossa restano validi. I bordi e i tagli dell'immagine non si toccano."""
import heapq
import numpy as np


def snellisci(P, di, T, meta, conto=None, intatti=None):
    """P punti dell'abito, di = punto dell'abito di ogni punto diviso, T triangoli sui punti divisi; conto = quanto pesa l'errore in ogni punto, intatti = punti da lasciare (il viso: tagliato, veniva storto). Torna i triangoli rimasti"""
    n = len(di); X = P[di]; conto = np.ones(len(P)) if conto is None else conto
    copie = np.bincount(di, minlength=len(P)); fermo = copie[di] > 1
    if intatti is not None: fermo |= intatti[di] # qui non si tocca niente
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, q = np.unique(e, axis=0, return_counts=True); fermo[u[q != 2].ravel()] = True
    N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); area = np.linalg.norm(N, axis=1); N = N / (area[:, None] + 1e-12); d = -(N * X[T[:, 0]]).sum(1); pl = np.c_[N, d]; K = np.einsum('ni,nj->nij', pl, pl) * area[:, None, None]
    Q = np.zeros((n, 4, 4))
    for k in range(3): np.add.at(Q, T[:, k], K)
    F = [set() for _ in range(n)]; tri = [list(map(int, t)) for t in T]; vivo = [True] * len(tri)
    for i, t in enumerate(tri):
        for v in t: F[v].add(i)
    XH = np.c_[X, np.ones(n)]; ver = [0] * n; H = []; peso = conto[di]

    def costo(a, b): # a cade su b
        x = XH[b]; return float(x @ (Q[a] + Q[b]) @ x) * peso[a] + 1e-7 * float(((X[a] - X[b]) ** 2).sum()) * peso[a]

    def metti(a, b):
        if not fermo[a]: heapq.heappush(H, (costo(a, b), a, b, ver[a], ver[b]))
    for a, b in u: metti(int(a), int(b)); metti(int(b), int(a))
    m = len(tri)
    while m > meta and H:
        c, a, b, va, vb = heapq.heappop(H)
        if ver[a] != va or ver[b] != vb or ver[a] < 0: continue
        fa = F[a]; via = [i for i in fa if b in tri[i]]
        if len(via) != 2: continue
        va_ = {v for i in fa for v in tri[i]}; vb_ = {v for i in F[b] for v in tri[i]}
        if len(va_ & vb_ - {a, b}) != 2: continue
        ok = True
        for i in fa:
            if i in via: continue
            t = tri[i]; o = [X[v] for v in t]; w = [X[b] if v == a else X[v] for v in t]; n0 = np.cross(o[1] - o[0], o[2] - o[0]); n1 = np.cross(w[1] - w[0], w[2] - w[0]); l0, l1 = np.sqrt(n0 @ n0), np.sqrt(n1 @ n1)
            if l1 < 1e-9 or n0 @ n1 < .35 * l0 * l1: ok = False; break
        if not ok: continue
        for i in via:
            vivo[i] = False; m -= 1
            for v in tri[i]:
                if v != a: F[v].discard(i)
        for i in fa:
            if vivo[i]: tri[i] = [b if v == a else v for v in tri[i]]; F[b].add(i)
        F[a] = set(); ver[a] = -1; Q[b] += Q[a]; ver[b] += 1
        for v in {v for i in F[b] for v in tri[i]} - {b}: metti(v, b); metti(b, v)
    return np.array([t for t, k in zip(tri, vivo) if k])
