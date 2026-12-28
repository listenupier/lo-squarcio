"""scrive art/persona3d: corpi/<razza>_<m|f>.bin, pezzi/<nome>.bin e .webp, pelle/<nome>.webp"""
import json, os, struct, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import umano as U, corpi as C, pezzi as Z
import immagini as I
import nostri as X
import drago
import tuniche
import teste
import armature
import corazze
import bestie
X.NOSTRI.update(tuniche.PEZZI, **teste.PEZZI, **armature.PEZZI, **corazze.PEZZI, **bestie.PEZZI, testa_drago=(drago.testa, 1024))
from snellisci import snellisci

FUORI = os.environ.get('FUORI', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/persona3d/'))


def scrivi(nome, testa, parti):
    """4 byte lunghezza, json, poi i numeri uno dietro l'altro (prima quelli a 16 bit)"""
    t = json.dumps(testa, separators=(',', ':')).encode(); t += b' ' * (-(len(t) + 4) % 4)
    os.makedirs(os.path.dirname(FUORI + nome), exist_ok=True)
    open(FUORI + nome, 'wb').write(struct.pack('<I', len(t)) + t + b''.join(p.tobytes() for p in parti))


def quattro(M):
    q = np.argsort(-M, 1)[:, :4]; w = np.take_along_axis(M, q, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1); return q.astype('u1'), w.astype('u1')


def punti(p, B):
    s = [abs(B[p['S'][a][0]][i] - B[p['S'][a][1]][i]) / p['S'][a][2] if a in p['S'] else 1 for i, a in enumerate('xyz')]
    return (B[p['R']] * p['W'][:, :, None]).sum(1) + p['O'] * s


def coperti(p, B, F):
    """punti del corpo nascosti sotto l'abito: ci sta sopra stoffa vicina, e non sono sul bordo"""
    P = punti(p, B); a, _, T = Z.triangoli(p); T = a[T]; g = np.random.default_rng(1); A = P[T]
    r = g.dirichlet([1, 1, 1], (len(T), 6)); S = np.concatenate([(A * r[:, k][:, :, None]).sum(1) for k in range(6)] + [P])
    n = np.zeros_like(B[:13380]); f = np.array([[c[0] for c in q] for q in F]); m = np.cross(B[f[:, 2]] - B[f[:, 0]], B[f[:, 3]] - B[f[:, 1]])
    for k in range(4): np.add.at(n, f[:, k], m)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    d, i = cKDTree(S).query(B[:13380], k=6); v = S[i] - B[:13380][:, None]; alto = (v * n[:, None]).sum(2); lato = np.linalg.norm(v - alto[..., None] * n[:, None], axis=2)
    c = ((alto > -.12) & (alto < .9) & (lato < .13)).any(1)
    for _ in range(2): # via il bordo, due giri
        ok = c[f].all(1); fuori = np.zeros(len(c), bool); fuori[f[~ok].ravel()] = True; c &= ~fuori
    return c


def lega(p, B):
    """i legami quasi allineati (numeri enormi) si rompono appena il corpo cambia misura: quei punti si legano ai tre punti di pelle piu' vicini"""
    male = (np.abs(p['W']).max(1) > 1.6) | ~np.isin(p['R'], usati).all(1)
    if male.any():
        P = punti(p, B)[male]; d, i = cKDTree(B[:13380]).query(P, k=3); w = 1 / (d + .02); w /= w.sum(1, keepdims=True); s = [abs(B[p['S'][a][0]][k] - B[p['S'][a][1]][k]) / p['S'][a][2] if a in p['S'] else 1 for k, a in enumerate('xyz')]
        p['R'][male] = i; p['W'][male] = w; p['O'][male] = (P - (B[i] * w[:, :, None]).sum(1)) / s
    return int(male.sum())


# quanti triangoli tenere: sulla mappa un personaggio e' alto poche dita
SNELLI = dict(corpo=10550, saio=6500, cappuccio=3000, cappuccio_giu=2600, stivali=2600, guanti=2200, maglia=3400, camicia=2600, calzoni=1100, scarpe=900, capelli_caschetto=5000, corna_toro=700, pettorale=1700, piastre_busto=3200, cuoio_busto=3200, piastre_cosce=900, cuoio_bracci=700, **dict.fromkeys(('conciato', 'giaco', 'scaglie', 'petto', 'cotta', 'strisce'), 3400))
COPRONO = ('maglia', 'calzoni', 'stivali', 'stivali_risvolto', 'scarpe', 'saio', 'guanti', 'camicia', 'corpetto')


def taglia(p, fuori, B):
    """toglie la stoffa che sta sotto un altro pezzo sempre portato insieme (calzoni negli stivali, maniche nei guanti): se restasse, bucherebbe"""
    P, S = punti(p, B), punti(fuori, B); a = Z.triangoli(fuori); T = a[0][a[2]]; g = np.random.default_rng(2); r = g.dirichlet([1, 1, 1], (len(T), 3)); S = np.concatenate([S] + [(S[T] * r[:, k][:, :, None]).sum(1) for k in range(3)])
    c = cKDTree(S).query(P)[0] < .38
    for _ in range(2): # resta un orlo che entra nell'altro pezzo
        orlo = {q[0] for f in p['F'] if not all(c[q[0]] for q in f) for q in f}; c[list(orlo)] = False
    p['F'] = [f for f in p['F'] if not all(c[q[0]] for q in f)]


def corna(p, B, quanto):
    """corna piu' corte: si accorciano verso la radice e si legano rigide a tre punti della testa (a grandezza naturale erano larghe tre teste)"""
    P = punti(p, B); s = np.array([abs(B[p['S'][a][0]][k] - B[p['S'][a][1]][k]) / p['S'][a][2] if a in p['S'] else 1 for k, a in enumerate('xyz')]); d, i = cKDTree(B[:13380]).query(P)
    for q in (P[:, 0] > 0, P[:, 0] <= 0):
        r = P[q][d[q] < np.quantile(d[q], .12)].mean(0); t = cKDTree(B[:13380]).query(r, k=3)[1]; p['R'][q] = t; p['W'][q] = 1 / 3; p['O'][q] = (r + (P[q] - r) * quanto - B[t].mean(0)) / s


SOTTO = dict(calzoni='stivali', maglia='guanti')


def un_pezzo(n):
    p = PZ[n]; r = U.corpo(False, .7, .5); rilegati = lega(p, r) if n != 'corpo' and n not in X.NOSTRI else 0
    if n == 'corna_toro': corna(p, r, (.50, .58, .58))
    if SOTTO.get(n): f = Z.leggi(Z.PEZZI[SOTTO[n]][0]); lega(f, r); taglia(p, f, r)
    a, uv, T = Z.triangoli(p); prima = len(T)
    if p.get('pesi') is not None: q, w = quattro(p['pesi'] + 1e-9)
    if n in SNELLI:
        P = punti(p, r) if n != 'corpo' else r[:13380]; conto = None
        if n == 'corpo': conto = 1 + 7 * U.pesi16()[:13380, 2] * (P[:, 2] > U.giunto(r, 'head')[2]) + 3 * U.pesi16()[:13380, 2] + 1.5 * U.pesi16()[:13380][:, [6, 9]].sum(1) # viso, orecchie e mani si guardano da vicino
        intatti = None
        if n == 'corpo': # il viso resta com'e': tolti dei triangoli, un lato veniva diverso dall'altro.
            intatti = (P[:, 1] > 7.15) & (P[:, 1] < 8.75) & (P[:, 2] > 1.02) & (np.abs(P[:, 0]) < .62)
        T = snellisci(P, a, T, SNELLI[n], conto, intatti); tenuti = np.unique(T); m = np.full(len(a), -1); m[tenuti] = np.arange(len(tenuti)); a, uv, T = a[tenuti], uv[tenuti], m[T]
        if n != 'corpo': # via anche i punti rimasti senza triangoli
            pt = np.unique(a); m = np.full(len(p['R']), -1); m[pt] = np.arange(len(pt)); a = m[a]; tutto = {k: p[k] for k in 'RWO'}; coperto = coperti(p, r, PZ['corpo']['F']) if n in COPRONO else None; p.update({k: v[pt] for k, v in tutto.items()})
    if p.get('pesi') is None: q, w = quattro((U.pesi16()[p['R']] * p['W'][:, :, None]).sum(1).clip(0) + 1e-9); sotto = np.zeros(0, int)
    if n != 'corpo':
        c = np.zeros(13380, bool)
        if n in COPRONO: c = coperto if n in SNELLI else coperti(p, r, PZ['corpo']['F']); c[[i for i in p['togli'] if i < 13380]] = True
        if n == 'testa_drago' or p.get('pesi') is not None and p['togli']: c[list(p['togli'])] = True
        if n == 'saio': L = [U.OSSA16.index(x) for x in ('cosciaD', 'cosciaS', 'gambaD', 'gambaS', 'bacino')]; c |= (U.pesi16()[:13380][:, L].sum(1) > .7) & (r[:13380, 1] > U.giunto(r, 'foot.L')[1] + 1.1) # la veste arriva alle caviglie
        if n == 'camicia': W_ = U.pesi16()[:13380]; o = U.OSSA16.index; c |= (W_[:, [o('braccioD'), o('braccioS')]].sum(1) > .35) | (W_[:, o('busto')] > .6) & (r[:13380, 1] < U.giunto(r, 'neck01')[1] - .45) # ascelle e spalle non bucano la tela
        if n in ('calzoni', 'stivali'): # fra calzoni e stivali non deve affacciarsi la pelle
            L = [U.OSSA16.index(x) for x in (('cosciaD', 'cosciaS', 'gambaD', 'gambaS') if n == 'calzoni' else ('piedeD', 'piedeS', 'gambaD', 'gambaS'))]; y = r[:13380, 1]; c |= (U.pesi16()[:13380][:, L].sum(1) > .6) & ((y > U.giunto(r, 'lowerleg01.L')[1] - 2.2) & (y < U.giunto(r, 'upperleg01.L')[1] - .4) if n == 'calzoni' else y < U.giunto(r, 'lowerleg01.L')[1] - 1.6)
        sotto = np.where(c)[0]; I.pezzo(n, p['foto'], Z.PEZZI[n][1], FUORI) if p.get('quadro') is None else I.salva(I.Image.fromarray(p['quadro']).resize((X.NOSTRI[n][1],) * 2, I.Image.LANCZOS), f'{FUORI}pezzi/{n}.webp')
    k = np.round(np.c_[p['W'], p['O']] * 4000); assert np.abs(k).max() < 32767, (n, np.abs(k).max())
    scala = [[int(nuovo[p['S'][x][0]]), int(nuovo[p['S'][x][1]]), p['S'][x][2]] if x in p['S'] else None for x in 'xyz']
    scrivi(f'pezzi/{n}.bin', dict(n=len(a), p=len(p['R']), t=len(T), s=len(sotto), scala=scala, lato=(Z.PEZZI.get(n) or X.NOSTRI.get(n) or (0, 1024))[1]),
           [nuovo[p['R']].astype('<u2'), k.astype('<i2'), a.astype('<u2'), np.round(np.c_[uv[:, 0], 1 - uv[:, 1]].clip(0, 1) * 65535).astype('<u2'), T.astype('<u2'), np.array(sotto, '<u2'), q, w])
    return f"{n:18} triangoli {prima} -> {len(T)} rilegati {rilegati:4} copre {len(sotto):5} {os.path.getsize(FUORI + f'pezzi/{n}.bin') // 1024} KB"


def un_corpo(zs):
    B, info = C.fai(*zs); scrivi('corpi/%s_%s.bin' % zs, dict(v=len(usati), **info), [np.round(B[usati] * 30000).astype('<i2')])


# tutti i punti del corpo (0..13379) piu' quelli d'aiuto: l'elenco non cambia se si aggiunge un pezzo, cosi' i file vecchi restano buoni
usati = np.r_[np.arange(13380), np.arange(14598, 14742), np.arange(15328, 19150)]; nuovo = np.full(19158, 65535); nuovo[usati] = np.arange(len(usati))
if __name__ == '__main__': # python3 esporta.py [pezzi e corpi da rifare; niente = tutto]
    solo = sys.argv[1:]; PZ = {'corpo': Z.corpo(), **{n: Z.leggi(f) for n, (f, _) in Z.PEZZI.items() if not solo or n in solo}, **{n: f() for n, (f, _) in X.NOSTRI.items() if not solo or n in solo}}
    from multiprocessing import get_context
    with get_context('fork').Pool(4) as pool:
        for r in pool.imap_unordered(un_pezzo, sorted([n for n in PZ if not solo or n in solo], key=lambda n: -SNELLI.get(n, 0))): print(r)
        if not solo or 'pelli' in solo: pool.starmap(I.pelle, [(n, FUORI) for n in I.PELLI])
        pool.map(un_corpo, [(z, s) for z in C.RAZZE for s in 'mf' if not solo or 'corpi' in solo])
