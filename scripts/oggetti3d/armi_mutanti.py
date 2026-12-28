#!/usr/bin/env python3
"""Le armi che cambiano forma (js/dnd5e/armi-speciali5e.js, PRONTE): due modelli ciascuna, uno per forma, nei quattro gradi.
art/armi3d/<id>_<grado>.glb è la prima forma, <id>_b_<grado>.glb la seconda.
Uso: python armi_mutanti.py [nome[:grado] ...]   (nome: ultima_consegna, ultima_consegna_b, ...). Attrezzi e materiali di aste_vive.py: x dove si colpisce, y lo spessore, z verso la testa, la mano destra nell'origine.
Sono pezzi unici: già comprate hanno l'acciaio scuro con la lumite dentro, e potenziandole la pietra cresce."""
import sys
import numpy as np
import aste_vive as T

# ---------- Ultima Consegna: una spada in cinque pezzi, uniti da una catena ----------
def elsa(F, g):
    r = .0165; F.presa(-.105, .095, r); F.asta(-.12, .11, r * .8); q = np.linspace(0, 2 * np.pi, 15)
    F.tubo(np.stack([.030 * np.cos(q), 0 * q, -.150 + .030 * np.sin(q)], 1), .0075, .0075, 'barra', 7)          # il pomo è un anello, da cui pende l'ultimo pezzo di catena
    F.catena([(0, 0, -.172), (.004, 0, -.202), (.014, 0, -.230), (.030, 0, -.252)], .0125, .0040)
    F.tubo([(-.118, 0, .098), (-.112, 0, .100), (-.060, 0, .112), (0, 0, .116), (.060, 0, .112), (.112, 0, .100), (.118, 0, .098)], .0135 * np.array([.4, 1.25, .95, 1.5, .95, 1.25, .4]), .0125 * np.array([.4, 1.3, .9, 1.7, .9, 1.3, .4]), 'ferro', 12)
    for s in (1, -1): F.tubo(np.stack([s * .112 + .021 * np.cos(q), 0 * q, .100 + .021 * np.sin(q)], 1), .0058, .0058, 'barra', 6); F.cristallo((0, s * .012, .116), (0, s, 0), .016 + .004 * g, .016, F.rng)
def pezzo(F, g, c, d, lungo, largo, ultimo):
    """un quinto di lama: rotto di sbieco ai due capi, con un occhiello dove passa la catena. c = dove comincia, d = dove guarda (piano xz)"""
    b = len(F.P); t = np.linspace(0, 1, 7); k = 1 - .10 * t
    if ultimo: a_, d_ = largo * np.array([.80, 1.05, 1.02, .90, .70, .40, .02]), largo * np.array([1.0, 1.05, .98, .82, .60, .32, .02])
    else: a_, d_ = largo * k * np.array([.52, 1.14, 1.0, .97, 1.0, 1.10, .30]), largo * k * np.array([.95, 1.10, .98, .95, 1.0, .72, .10])
    F.rombo(np.stack([0 * t, 0 * t, lungo * t], 1), (a_, d_), .0125 * (1 - .35 * t) if ultimo else np.full(7, .0125) * np.array([.7, 1, 1, 1, 1, 1, .6]))
    if g:   # la pietra spunta dal dorso: una scheggia, poi due, poi una cresta
        for q in ((.45,), (.30, .62), (.16, .40, .66))[g - 1]: F.cristallo((-largo * .80, 0, lungo * q), (-1, 0, .9), (.042, .048, .072)[g - 1], (.0105, .0105, .0135)[g - 1], F.rng)
    ang = np.arctan2(d[0], d[1]); F.gira(b, ang, 1); F.P[b:] = (np.array(F.P[b:]) + [c[0], 0, c[1]]).tolist()
def consegna(F, g, distesa):
    elsa(F, g); n = 5; largo = .044 + .003 * g; lunghi = np.array([.165, .160, .155, .150, .215])
    if not distesa:
        z = .140; p = []
        for i, l in enumerate(lunghi): pezzo(F, g, (.004 * (-1) ** i, z), (.035 * (-1) ** i, 1), l, largo * (1 - .05 * i), i == n - 1); p.append(z); z += l + .012
        for i in range(1, n):   # fra un pezzo e l'altro la catena serrata, che gira attorno alla lama
            q = np.linspace(0, 2 * np.pi, 9); F.catena(np.stack([(largo * 1.02) * np.cos(q), .021 * np.sin(q), p[i] - .006 + .012 * np.sin(q)], 1)[:8], .0115, .0036); F.cristallo((0, 0, p[i] - .016), (0, 0, 1), .034, .010, F.rng)
        return
    # la strada della lama: sale, si apre in avanti e ricade come una frusta
    t = np.linspace(0, 1, 400); x = .02 + .74 * t ** 1.5 + .10 * np.sin(t * 7.0) * t; z = .14 + 1.02 * np.sin(t * 2.25) - .10 * t; q = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))]); via = lambda s: np.array([np.interp(s, q, x), np.interp(s, q, z)])
    vuoto = (q[-1] - lunghi.sum()) / n; s0 = 0.
    for i, l in enumerate(lunghi):
        k = np.arange(0, vuoto + .04, .0330); F.catena([(*(v := via(s0 - .012 + a)), 0)[:1] + (0, v[1]) for a in k], .0215, .0064); s0 += vuoto
        a, b = via(s0), via(s0 + l); d = (b - a) / np.linalg.norm(b - a); pezzo(F, g, a, d, l * 1.06, largo * 1.45, i == n - 1); s0 += l

# ---------- Ceppo Spezzato: quattro paia di ceppi fusi attorno a un palo ----------
def ceppo_anello(F, c, d, R, g, aperto=0., K=18, grosso=1.):
    """un ceppo: anello piatto e pesante con la cerniera e la linguetta; d = asse del foro; aperto = quanto manca (radianti)"""
    b = len(F.P); a = np.linspace(aperto / 2, 2 * np.pi - aperto / 2, K); w = np.full(K, .0105 * grosso)
    if aperto: w[[0, -1]] *= .45
    F.tubo(np.stack([R * np.cos(a), 0 * a, R * np.sin(a)], 1), w, w * 2.0, 'ferro', 8)
    for q in (np.pi * .5, np.pi * 1.5): p = np.array([R * np.cos(q), 0, R * np.sin(q)]); v = p / R; F.tubo([p - v * .012, p - v * .010, p + v * .020, p + v * .024], .017 * grosso * np.array([.5, 1, 1, .6]), .024 * grosso * np.array([.5, 1, 1, .6]), 'barra', 8)
    if g >= 1: F.cristallo((-R - .006, 0, 0), (-1, 0, .1), .030 + .016 * g, .0125, F.rng)
    e3 = np.array(d, float) / np.linalg.norm(d); su = np.array([0, 0, 1.]) if abs(e3[2]) < .9 else np.array([1., 0, 0]); e1 = np.cross(e3, su); e1 /= np.linalg.norm(e1); e2 = np.cross(e1, e3); M = np.stack([e1, e3, e2], 1)   # x, y, z -> e1, d, e2
    if np.linalg.det(M) < 0: M[:, 0] *= -1
    F.P[b:] = (np.array(F.P[b:]) @ M.T + c).tolist(); F.N[b:] = (np.array(F.N[b:]) @ M.T).tolist()
def ceppo(F, g, sciolta):
    r = .0165; F.asta(-.20, .42, r); F.presa(-.12, .10, r * 1.08); F.tornito([(-.255, 0), (-.25, .013), (-.235, .027), (-.205, .025), (-.19, r)]); F.anello(.16, r * 1.5, .014)
    F.tornito([(.20, r), (.215, r * 1.7), (.25, r * 1.9), (.44, r * 1.9), (.475, r * 1.6), (.49, 0)], 'ferro', 12); R = .066
    if not sciolta:   # la testa: ceppi incastrati, attorno e di traverso, e la catena avvolta
        for i, (z, a) in enumerate(((.265, .15), (.335, 1.75), (.405, .95), (.465, 2.5))): ceppo_anello(F, (np.cos(a) * .046, np.sin(a) * .026, z), (np.sin(a), -np.cos(a) * .8, .35 * (-1) ** i), R * (1.0 + .06 * (i % 2)), g, .9 if i in (1, 3) else 0.)
        q = np.linspace(0, 2 * np.pi * 2.6, 26); F.catena(np.stack([.044 * np.cos(q), .044 * np.sin(q), .215 + .235 * q / q[-1]], 1), .0215, .0066)
        for i in range(5 + g): a = i * 2.4; F.cristallo((np.cos(a) * .030, np.sin(a) * .022, .27 + .20 * i / (4 + g)), (np.cos(a), np.sin(a), .25), .060 + .014 * g, .0125, F.rng)
        F.cristallo((0, 0, .475), (.02, 0, 1), .07 + .02 * g, .018, F.rng); return
    for i, (z, a) in enumerate(((.265, .15), (.440, 1.75))): ceppo_anello(F, (np.cos(a) * .046, np.sin(a) * .026, z), (np.sin(a), -np.cos(a) * .8, .35 * (-1) ** i), R, g)
    F.cristallo((0, 0, .475), (.02, 0, 1), .07 + .02 * g, .018, F.rng)
    def pende(x, z, lungo, apre, sx):   # una catena che esce dalla testa e finisce in un ceppo spalancato
        t = np.linspace(0, 1, 300); X = sx * (.03 + x * np.sin(t * np.pi * .62)); Z = z + apre * np.sin(t * np.pi * .85) - lungo * t ** 2; q = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Z)))]); k = np.arange(0, q[-1], .043); P = [(np.interp(s, q, X), 0, np.interp(s, q, Z)) for s in k]
        F.catena(P, .0275, .0088); d = np.array(P[-1]) - np.array(P[-3]); d /= np.linalg.norm(d); c = np.array(P[-1]) + d * R * 1.95; b = len(F.P); ceppo_anello(F, (0, 0, 0), (0, 1, 0), R * 1.85, g, 1.5, K=18, grosso=1.7)
        for s in (.75, -.75): F.cristallo((R * 1.85 * np.cos(s), 0, R * 1.85 * np.sin(s)), (.35, 0, -np.sign(s)), .072 + .014 * g, .018, F.rng)   # i denti che chiudono il ceppo
        F.gira(b, -np.arctan2(d[2], d[0]), 1); F.P[b:] = (np.array(F.P[b:]) + c).tolist()
    pende(.52, .43, .42, .34, 1); pende(.30, .30, .50, .10, -1)

# ---------- Vena Aperta: un bastone spaccato per il lungo, con la lumite che scorre nella crepa ----------
def vena(F, g, aperta):
    r = .0195; F.asta(-.66, .16, r, lambda t: 1 + .10 * np.sin(t * 11)); F.presa(-.11, .11, r * 1.08); F.tornito([(-.735, 0), (-.73, .009), (-.70, .019), (-.655, .0245), (-.648, .020)]); F.anello(.155, .029, .016)
    alto = .74 if not aperta else .70; t = np.linspace(0, 1, 26); apri = (.020 + .024 * np.sin(np.pi * t)) if not aperta else (.018 + .175 * np.sin(np.pi * np.clip(t, 0, 1) ** 1.5 * .74) ** 1.6); giro = t * (2.1 if not aperta else 1.0); n = 2 if not aperta else 3
    for i in range(n):   # le metà del legno: si avvolgono, e aperte si spalancano come dita
        a = giro + i * 2 * np.pi / n + (0 if n == 2 else np.pi); w = r * np.interp(t, [0, .2, .7, 1], [1.05, 1.05, .95, .18]); F.tubo(np.stack([apri * np.cos(a), apri * np.sin(a) * (.75 if n == 3 else 1), .16 + alto * t], 1), w, w, 'legno', 9)
        for j in (7, 14, 20) if g else (12,): p = np.array([apri[j] * np.cos(a[j]), apri[j] * np.sin(a[j]) * .8, .16 + alto * t[j]]); F.cristallo(p, (np.cos(a[j]), np.sin(a[j]), .9), .045 + .016 * g, .0100 + .001 * g, F.rng)
    if not aperta:
        for j, z in enumerate(np.linspace(.20, .80, 9)): F.cristallo((.004 * np.sin(j * 2), .004 * np.cos(j * 2), z), (.10 * np.sin(j * 3), .10 * np.cos(j * 3), 1), .115, .0165 + .0025 * g, F.rng)
        for z in (.32, .56, .76): F.anello(z, .058 if z < .7 else .046, .014)   # tre fasce la tengono chiusa
        F.cristallo((0, 0, .86), (0, 0, 1), .10 + .02 * g, .016 + .002 * g, F.rng); return
    F.tubo(np.stack([.010 * np.sin(t * 9), .010 * np.cos(t * 9), .15 + .40 * t], 1), .0150 * (1 - .35 * t), .0150 * (1 - .35 * t), 'pietra', 7)
    F.cristallo((0, 0, .50), (.02, 0, 1), .30 + .05 * g, .050 + .006 * g, F.rng); F.cristallo((0, 0, .56), (-.02, .02, -1), .15, .040, F.rng)
    for i in range(6 + 2 * g): a = i * 2.4; z = .50 + .055 * (i % 5); F.cristallo((.020 * np.cos(a), .020 * np.sin(a), z), (np.cos(a), np.sin(a), .75), .085 + .014 * g, .0155, F.rng)
    for i in range(4 + g): a = i * 2 * np.pi / (4 + g) + .3; F.cristallo((.135 * np.cos(a), .100 * np.sin(a), .90 + .035 * (i % 2)), (np.cos(a) * .3, np.sin(a) * .3, 1), .060 + .01 * g, .0130, F.rng)   # le schegge che si staccano

FORME = {'ultima_consegna': (consegna, dict(asta=.23, lama=(.047, .17))), 'mazza_di_ceppi': (ceppo, dict(asta=.62)), 'vena_aperta': (vena, dict(asta=.82))}
for n, (f, d) in FORME.items():
    for i, coda in enumerate(('', '_b')): T.ARMI[n + coda] = dict(d, fa=(lambda f, i: lambda F, g: f(F, g, bool(i)))(f, i))

if __name__ == '__main__':
    for q in sys.argv[1:] or [n + c for n in FORME for c in ('', '_b')]:
        n, _, g = q.partition(':')
        for k in ([int(g)] if g else range(4)): T.fai(n, k, (2, 2, 3, 3)[k])
