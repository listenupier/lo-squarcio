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

# ---------- Argano: mezzo ingranaggio di sollevamento affilato sui denti, con il suo tamburo ----------
def ingranaggio(F, c, R, a0, a1, denti, g, spesso=.013, dentro=.45):
    """un pezzo di ruota dentata nel piano xz, centro c, da a0 a a1 (0 = verso +x, cresce verso +z)"""
    n = denti * 4 + 1; q = np.arange(n); a = np.linspace(a0, a1, n); r = R * np.where(np.isin(q % 4, (1, 2)), 1.0, .80); r[[0, -1]] = R * .80; d = np.stack([np.cos(a), np.sin(a)], 1); c = np.array(c); piega = .05 * (np.isin(q % 4, (1, 2)))[:, None] * np.stack([-np.sin(a), np.cos(a)], 1) * R
    grado, F.g = F.g, min(max(F.g, 1), 2); F.piastra(c + d * r[:, None] + piega, c + d * R * dentro, spesso, .8, 1.5); F.g = grado     # i denti ci sono già: niente tacche né scheggiature
    b = np.linspace(a0, a1, 15); F.tubo(np.stack([c[0] + R * dentro * np.cos(b), 0 * b, c[1] + R * dentro * np.sin(b)], 1), .0125, .0185, 'barra', 8)
    for k in np.linspace(a0 + .22, a1 - .22, 3): F.tubo([(c[0] + v * np.cos(k), 0, c[1] + v * np.sin(k)) for v in (.012, R * dentro)], .0115, .0125, 'ferro', 8)
def argano(F, g, sganciato):
    r = .0175; a, z = -.44, .60; F.asta(a, z + .06, r); F.presa(-.40, .10, r * 1.05); T.calcio(F, a, r); F.anello(.15, r * 1.6, .014); R = .185 + .010 * g
    # il tamburo sta sotto la testa, di traverso all'asta come una boccola, con due flange e la manovella
    F.tornito([(.255, r), (.262, .046), (.280, .046), (.284, .031), (.426, .031), (.430, .046), (.448, .046), (.455, r)], 'ferro', 14); giri = 4 if not sganciato else 1; q = np.linspace(0, 2 * np.pi * giri, giri * 9 + 1); F.catena(np.stack([.041 * np.cos(q), .041 * np.sin(q), .298 + (.118 if giri > 1 else .02) * q / q[-1]], 1), .0215, .0068)
    for s in (1,): F.tubo([(0, .046 * s, .272), (0, .075 * s, .272), (-.030, .080 * s, .272), (-.070, .080 * s, .272)], .0075, .0075, 'barra', 7); F.tubo([(-.070, .078 * s, .272), (-.070, .125 * s, .272)], .0115, .0115, 'presa', 8)
    F.tornito([(z - .10, r * 1.1), (z - .08, .034), (z + .075, .034), (z + .09, r * 1.2), (z + .10, 0)], 'ferro', 12); [F.tubo([(0, s * .026, z), (0, s * .046, z), (0, s * .050, z)], *[np.array([.026, .022, 0])] * 2, 'barra', 10) for s in (1, -1)]
    if not sganciato:   # la ruota è chiusa sull'asta, la molla compressa dietro
        ingranaggio(F, (.0, z - .01), R, -1.45, 1.45, 7, g)
        for i in range(5): F.tubo(np.stack([-.045 - .015 * i + 0 * (k := np.linspace(0, 2 * np.pi, 11)), .034 * np.cos(k), z + .034 * np.sin(k)], 1), .0052, .0052, 'barra', 6)
        F.tubo([(-.030, 0, z), (-.125, 0, z), (-.135, 0, z)], np.array([.012, .012, .03]), np.array([.012, .012, .03]), 'ferro', 9)
        for k in (.9, 0., -.9)[:1 + g] if g else (): F.cristallo((np.cos(k) * R * .40, 0, z + np.sin(k) * R * .40), (np.cos(k), .0, np.sin(k)), .070 + .012 * g, .0150, F.rng)
    else:   # la ruota è saltata in avanti sul braccio, dietro si è aperta la seconda metà, la catena vola
        ingranaggio(F, (.085, z + .035), R * 1.12, -1.30, 1.55, 7, g); ingranaggio(F, (-.026, z + .01), R * .84, np.pi - .95, np.pi + 1.05, 4, g, .011)
        for y in (1, -1): F.tubo([(-.03, y * .024, z - .02), (.09, y * .024, z + .035)], .012, .007, 'barra', 7)
        k = np.linspace(0, 1, 15); F.catena(np.stack([-.045 - .30 * k ** .8, .02 * np.sin(k * 6), .30 - .34 * k ** 1.5 + .16 * np.sin(k * np.pi)], 1), .0250, .0080); c = np.array([-.352, 0, -.055]); k = np.linspace(-.6, 3.6, 14); F.tubo(np.stack([c[0] - .010 + .046 * np.cos(k), 0 * k, c[2] - .030 - .050 * np.sin(k)], 1), np.linspace(.0125, .002, 14), np.linspace(.0125, .002, 14), 'ferro', 8)
        for k in ((.3,), (.9, -.5), (1.1, .3, -.6), (1.2, .55, -.1, -.75))[g]: F.cristallo((.085 + np.cos(k) * R * .46, 0, z + .035 + np.sin(k) * R * .46), (np.cos(k), 0, np.sin(k)), .085 + .016 * g, .0165, F.rng)
    F.punta(z + .085, (.070, .090, .110, .120)[g], .0145, .010, .8)
    if g == 3: F.ciuffo(z - .10, r * 1.6, .075, 5, -1.1, .010)

# ---------- Lunga Attesa: un arco da guardia con la fune da discesa e le frecce sempre pronte ----------
def freccia(F, a, d, lungo, g):
    a = np.array(a, float); d = np.array(d, float) / np.linalg.norm(d); F.tubo([a, a + d * lungo], .0052, .0052, 'legno', 6); b = len(F.P); grado, F.g = F.g, max(1, min(F.g, 2)); F.punta(0, .085, .0185, .0085, .5); F.g = grado; F.gira(b, np.arctan2(d[0], d[2]), 1); F.P[b:] = (np.array(F.P[b:]) + a + d * (lungo - .006)).tolist()
    e = np.cross(d, [0, 1., 0])
    for v in (e, -e): b = len(F.P); F.rombo([a + d * .012 + v * .004, a + d * .030 + v * .014, a + d * .085 + v * .013, a + d * .105 + v * .003], np.array([.002, .010, .009, .001]), .0016, 'presa')
def attesa(F, g, pronta):
    h, fondo, r = .80, .20, .0160; T.arco(F, g, h, fondo); t = np.linspace(-1, 1, 81); a = np.abs(t); x = .012 - fondo * a ** 2.1; z = h * t * (1 - .06 * a); via = lambda q: np.array([np.interp(q, t, x), 0, np.interp(q, t, z)])
    for s in (1, -1):   # la fune gira attorno ai flettenti
        k = np.linspace(.13, .34, 46); c = np.stack([via(s * v) for v in k]); w = (k - .13) * 2 * np.pi * 30; F.tubo(c + np.stack([.0165 * np.cos(w), .0235 * np.sin(w), 0 * w], 1), .0052, .0052, 'corda', 5)
        F.tubo([via(s * v) for v in (.70, .705, .74, .775, .78)], r * np.array([.7, 1.05, 1.1, 1.0, .6]), r * np.array([1.1, 1.6, 1.65, 1.5, .9]), 'ferro', 10)
    if not pronta:   # le ali chiuse contro il legno, tre frecce legate al flettente di sotto
        for s in (1, -1): k = np.linspace(.36, .68, 9); c = np.stack([via(s * v) for v in k]) + [.024, 0, 0]; F.rombo(c, np.array([.004, .014, .018, .020, .019, .017, .013, .008, .0006]) * (1 + .08 * g), .006)
        for y in (-.024, .024): freccia(F, (.034, y, .30), (-.04, 0, -1), .52, g)
        F.tubo([(.026, 0, z_) for z_ in (.10, .102, .118, .12)], .021, .040 * np.array([.8, 1, 1, .8]), 'presa', 10); F.tubo([(.018, 0, z_) for z_ in (-.12, -.118, -.102, -.10)], .021, .040 * np.array([.8, 1, 1, .8]), 'presa', 10); return
    for s in (1, -1):   # le ali si aprono in avanti come una tagliola
        k = np.linspace(0, 1, 13); p = via(s * .40); c = np.stack([p[0] + .015 + .26 * k ** .9, 0 * k, p[2] + s * (.075 * np.sin(k * np.pi * .80) - .055 * k)], 1); w = np.interp(k, [0, .12, .5, .85, 1], [.010, .026, .030, .020, .0006]) * (1 + .10 * g); F.rombo(c, w, .0085 * (1 - .7 * k)); F.tubo([via(s * v) for v in (.375, .38, .40, .42, .425)], r * np.array([.8, 1.3, 1.4, 1.3, .8]), r * np.array([1.2, 1.9, 2.0, 1.9, 1.2]), 'ferro', 10)
        for i in (4, 7, 10): F.cristallo(c[i] - [0, 0, s * w[i] * .4], (.45, 0, -s), .040 + .014 * g, .0095 + .001 * g, F.rng)
    freccia(F, (-.10, 0, .012), (1, 0, 0), .50, g); [freccia(F, (-.03, .010 * s, .020 + s * .035), (1, 0, s * .30), .40, g) for s in (1, -1)]
    if g: [F.cristallo((.020, y, 0), (.8, y * 30, 0), .035 + .012 * g, .012, F.rng) for y in (.020, -.020)]

# ---------- Voce di Ilvane: una campana senza campanile in cima a una mazza ----------
def campana(F, g, slegata):
    r = .0155; F.asta(-.17, .04, r); F.presa(-.12, .09, r * 1.08); F.tornito([(-.225, 0), (-.22, .012), (-.20, .027), (-.18, .025), (-.165, .016)]); F.tornito([(.08, .015), (.10, .0170), (.27, .0170), (.285, .026), (.305, .030), (.32, .022), (.33, .018)], K=12); F.anello(.10, .024, .013); F.anello(.20, .021, .010)
    k = (1., 1.05, 1.10, 1.15)[g]; z = .33; prof = np.array([(0, .020), (.004, .046), (.018, .060), (.050, .067), (.105, .073), (.150, .086), (.180, .106), (.192, .112), (.200, .110)]) * [1, k]; F.tornito(prof + [z, 0], 'barra', 20)
    for q, w in ((.030, .0665), (.122, .0800), (.178, .1080)): F.anello(z + q, w * k, .013, 'ferro')
    for i in range(3): b = len(F.P); q = np.linspace(-.3, np.pi + .3, 9); F.tubo(np.stack([.030 + .021 * np.sin(q), 0 * q, z - .014 + .022 * np.cos(q)], 1), .0065, .0065, 'barra', 6); F.gira(b, i / 3 * 2 * np.pi)       # le orecchie da cui pendeva
    bordo = z + .200
    if not slegata:   # una fascia le chiude la bocca, due le girano attorno
        F.tornito([(bordo - .012, .1135 * k), (bordo + .004, .1140 * k), (bordo + .020, .098 * k), (bordo + .030, .060 * k), (bordo + .033, 0)], 'presa', 20)
        for i in range(2): b = len(F.P); c = np.array([(.070, .02), (.080, .10), (.092, .14), (.116, .178), (.119, .205), (.095, .224), (.0, .238), (-.095, .224), (-.119, .205), (-.116, .178), (-.092, .14), (-.080, .10), (-.070, .02)]) * [k, 1]; F.tubo(np.stack([c[:, 0], 0 * c[:, 0], z + c[:, 1]], 1), .0050, .0165, 'presa', 8); F.gira(b, i * np.pi / 2 + .4)
        F.tubo([(0, 0, bordo + .036), (0, 0, bordo + .038), (0, 0, bordo + .052), (0, 0, bordo + .058)], *[np.array([.012, .026, .022, 0])] * 2, 'presa', 9)
        for i in range(2 + 2 * g if g else 0): a = i * 2.4; F.cristallo((np.cos(a) * .070 * k, np.sin(a) * .070 * k, z + .05 + .02 * (i % 4)), (np.cos(a), np.sin(a), .6), .035 + .014 * g, .0105 + .001 * g, F.rng)
        return
    # la bocca è aperta: il battaglio ne esce sulla catena, le fasce pendono sciolte
    b, ni = len(F.P), len(F.I); q = np.array([(bordo, .108), (bordo - .010, .098), (bordo - .035, .078), (bordo - .045, 0)]); F.tornito(q * [1, k], 'ferro', 20); F.N[b:] = (-np.array(F.N[b:])).tolist(); F.I[ni:] = [i for i in F.I[ni:][::-1]]   # si guarda da dentro
    F.catena([(0, 0, bordo - .05), (.012, 0, bordo - .015), (.028, 0, bordo + .020), (.046, 0, bordo + .052)], .0150, .0050); c = np.array([.075, 0, bordo + .100]); F.sfera(c, .044 * k); [F.cristallo(c + np.array(d) * .030, d, .055 + .012 * g, .013 + .001 * g, F.rng) for d in ((1, 0, .2), (.5, 0, 1), (-.3, 0, 1), (.9, 0, -.7), (.3, 1, .4), (.3, -1, .4))[:3 + g]]
    for i, (s, l) in enumerate(((1, .30), (-1, .36))): t = np.linspace(0, 1, 11); F.tubo(np.stack([s * (.085 * k + .10 * t ** .7), .02 * np.sin(t * 7 + i), z + .12 - l * t ** 1.4], 1), .0130 * (1 - .4 * t), .0040, 'presa', 7)
    for i in range(5 + g * 2): a = i * 2 * np.pi / (5 + g * 2) + .2; F.cristallo((np.cos(a) * .104 * k, np.sin(a) * .104 * k, bordo - .012), (np.cos(a), np.sin(a), 1.1), .045 + .015 * g, .0115 + .001 * g, F.rng)

# ---------- Debito Breve: un ago con trentuno tacche sul manico ----------
def debito(F, g, riscosso):
    r = .0145; F.asta(-.085, .055, r); F.presa(-.075, .045, r * 1.06); F.tornito([(-.128, 0), (-.124, .011), (-.108, .023), (-.092, .021), (-.082, r)]); z = .066
    for i in range(5): F.anello(-.060 + i * .022, r * 1.26, .0045)      # le tacche contate a cinque a cinque
    F.tubo([(-.074, 0, z + .012), (-.070, 0, z + .010), (-.030, 0, z), (0, 0, z), (.030, 0, z), (.070, 0, z + .010), (.074, 0, z + .012)], .0100 * np.array([.4, 1.2, .9, 1.3, .9, 1.2, .4]), .0110 * np.array([.4, 1.2, .9, 1.4, .9, 1.2, .4]), 'ferro', 10)
    def ago(ang, lungo, largo, x0=0.): b = len(F.P); F.punta(0, lungo, largo, .0085, .55); F.gira(b, ang, 1); F.P[b:] = (np.array(F.P[b:]) + [x0, 0, z + .006]).tolist()
    ago(0, .40, .0290 if not riscosso else .0250)
    if not riscosso:   # i due aghi di lato stanno chiusi contro la lama
        for s in (1, -1): F.rombo([(s * .020, 0, z + .01), (s * .030, 0, z + .05), (s * .027, 0, z + .13), (s * .016, 0, z + .19)], np.array([.004, .008, .006, .0005]), .0055, 'ferro')
        for s in (1, -1): F.cristallo((0, s * .012, z), (0, s, 0), .014 + .004 * g, .013, F.rng)
    else:   # si aprono a ventaglio; dal pomo pende la catena con le monete dei debitori
        for s in (1, -1): ago(s * .52, .290, .0205, s * .020); ago(s * 1.02, .185, .0165, s * .032)
        for s, a in ((1, .26), (-1, .26), (1, .78), (-1, .78)): F.cristallo((s * .020, 0, z + .020), (s * np.sin(a), 0, np.cos(a)), .070 + .022 * g, .0115 + .001 * g, F.rng)
        t = np.linspace(0, 1, 9); P = np.stack([-.012 - .20 * t, .012 * np.sin(t * 7), -.130 - .055 * np.sin(t * np.pi * .8) - .03 * t], 1); F.catena(P, .0160, .0052)
        for i in (3, 5, 8): c = P[i] + [0, 0, -.034]; q = np.linspace(0, 2 * np.pi, 13); F.tubo(np.stack([c[0] + .017 * np.cos(q), 0 * q + c[1], c[2] + .017 * np.sin(q)], 1), .0095, .0040, 'barra', 7)
    if g == 3: F.ciuffo(z + .012, .020, .045, 4, 1.2, .0085)

# ---------- Giuramento di Brond: un martello la cui testa si apre a scudo ----------
def piastra_scudo(F, c, r0, r1, a, mezzo, g, spesso=.014):
    k = np.linspace(-1, 1, 11); an = a + k * mezzo; R = r1 * np.cos(mezzo) / np.cos(k * mezzo) * (1 + .13 * np.maximum(0, 1 - np.abs(k) / .30)); d = np.stack([np.cos(an), np.sin(an)], 1); c = np.array(c); grado, F.g = F.g, min(max(F.g, 1), 2)
    F.piastra(c + d * R[:, None], c + d * r0, spesso, .9, 1.3); F.g = grado; F.tubo([(c[0] + v * np.cos(a), 0, c[1] + v * np.sin(a)) for v in (r0 * .6, r0, r1 * .82, r1 * .90)], .011 * np.array([.8, 1, .8, .3]), .021 * np.array([.8, 1, .8, .3]), 'barra', 8)
def brond(F, g, scudo):
    r = .0170; z = .44; F.asta(-.20, z - .06, r); F.presa(-.15, .11, r * 1.05); T.calcio(F, -.20, r); F.anello(.20, r * 1.5, .013); F.anello(.30, r * 1.5, .013)
    F.tornito([(z - .115, r), (z - .10, r * 1.6), (z - .075, r * 1.7), (z - .06, r * 1.4)])
    if not scudo:   # blocchi di piastre serrate una sull'altra, più larghi verso la bocca
        xs = np.array([-.1255, -.125, -.118, -.085, -.080, .055, .062, .100, .108, .150, .158, .1585]); h = np.array([0, .048, .056, .056, .044, .044, .054, .060, .074, .078, .070, 0]) * (1 + .05 * g); F.tubo(np.stack([xs, 0 * xs, z + 0 * xs], 1), h, h * .88, 'testa', 16, quadro=.34)
        for a in np.arange(4) * np.pi / 2 + np.pi / 4:   # le piastre dello scudo, piegate lungo la testa
            u, v = np.cos(a), np.sin(a); F.tubo([(-.095, v * .050, z + u * .056), (-.020, v * .046, z + u * .052), (.050, v * .048, z + u * .054), (.125, v * .066, z + u * .076)], .0130, .0100, 'barra', 7)
        F.tubo([(x, 0, z) for x in (-.034, -.033, .010, .011)], np.array([.045, .053, .053, .045]) * (1 + .05 * g), np.array([.040, .047, .047, .040]) * (1 + .05 * g), 'ferro', 16, quadro=.38)
        for s in (1, -1): F.cristallo((.0, s * .042, z), (0, s, 0), .020 + .010 * g, .020 + .002 * g, F.rng)
        for a in np.arange(3 + 2 * g) * 2.4 if g else (): F.cristallo((.150, np.cos(a) * .040, z + np.sin(a) * .045), (1, np.cos(a) * .4, np.sin(a) * .4), .034 + .012 * g, .0135, F.rng)
        F.punta(z + .055, (.05, .07, .09, .10)[g], .0145, .011, .9); return
    c = (0, z + .03); n = 6
    for i in range(n): piastra_scudo(F, c, .062, .285 + .010 * g, np.pi / 2 + (i + .0) * 2 * np.pi / n, .505, g)
    b = len(F.P); F.tornito([(-.030, 0), (-.028, .040), (-.018, .070), (0, .078), (.018, .070), (.036, .046), (.050, .022), (.056, 0)], 'ferro', 18); F.gira(b, -np.pi / 2, 0); F.P[b:] = (np.array(F.P[b:]) + [0, 0, c[1]]).tolist()
    q = np.linspace(0, 2 * np.pi, 31); F.tubo(np.stack([.150 * np.cos(q), 0 * q, c[1] + .150 * np.sin(q)], 1), .0085, .0215, 'barra', 7)
    for i in range(n): a = np.pi / 2 + (i + .5) * 2 * np.pi / n; F.cristallo((.115 * np.cos(a), 0, c[1] + .115 * np.sin(a)), (np.cos(a), 0, np.sin(a)), .095 + .024 * g, .0155 + .001 * g, F.rng)
    for s in (1, -1): F.cristallo((0, s * .040, c[1]), (0, s, .001), .026 + .008 * g, .022, F.rng)

# ---------- Registro Bruciato: un bastone con quello che resta di un libro ----------
def lastra(F, c, asse, largo, alto, spesso, nome):
    """una copertina o un mazzo di pagine: c = metà del dorso, asse = verso cui si allarga (piano xz... o xy), alta lungo z"""
    b = len(F.P); w = largo / 2; F.tubo([(w, 0, -alto / 2 - .001), (w, 0, -alto / 2), (w, 0, 0), (w, 0, alto / 2), (w, 0, alto / 2 + .001)], w * np.array([0, 1, 1, 1, 0]), spesso * np.array([0, 1, 1, 1, 0]), nome, 16, quadro=.30); F.gira(b, np.arctan2(asse[1], asse[0]), 2); F.P[b:] = (np.array(F.P[b:]) + c).tolist()
def registro(F, g, aperto):
    r = .0190; F.asta(-.66, .50, r, lambda t: 1 + .06 * np.sin(t * 12)); F.presa(-.11, .11, r * 1.08); F.tornito([(-.735, 0), (-.73, .009), (-.70, .019), (-.655, .0245), (-.648, .020)]); F.anello(.44, .029, .016); z = .72; A = .34
    for s in (1, -1): F.tubo([(0, 0, .46), (s * .030, 0, .49), (s * .046, 0, .535), (s * .040, 0, .56)], .0100, .0100, 'ferro', 8)      # la forcella che regge il dorso
    F.tubo([(0, 0, k) for k in (z - A / 2 - .03, z - A / 2 - .02, z, z + A / 2 + .02, z + A / 2 + .03)], .021 * np.array([.4, 1, 1, 1, .4]), .021 * np.array([.4, 1, 1, 1, .4]), 'ferro', 10)
    if not aperto:   # chiuso con le cinghie
        for y in (.036, -.036): lastra(F, (-.012, y, z), (1, 0), .255, A, .0100, 'ferro')
        lastra(F, (0, 0, z), (1, 0), .222, A - .03, .029, 'corda')
        for k in (-.085, .085): F.tubo([(-.030, 0, z + k - .012), (-.030, 0, z + k + .012)], .001, .001, 'barra', 4); b = len(F.P); q = np.array([(-.026, 0), (-.018, .049), (.10, .051), (.225, .047), (.238, 0), (.225, -.047), (.10, -.051), (-.018, -.049), (-.026, 0)]); F.tubo(np.stack([q[:, 0], q[:, 1], 0 * q[:, 0] + z + k], 1), .0050, .0135, 'presa', 7)
        F.tubo([(.232, 0, z - .030), (.246, 0, z - .028), (.250, 0, z), (.246, 0, z + .028), (.232, 0, z + .030)], .010, .018, 'barra', 8)
        for i in range(1 + 2 * g): a = (i - g) * .085; F.cristallo((.205, 0, z + a * .9), (1, .1 * (-1) ** i, .5), .045 + .014 * g, .0125, F.rng)
        return
    for s in (1, -1): lastra(F, (s * .012, 0, z), (s, -.30), .290, A, .0100, 'ferro')      # spalancato: si legge da davanti e da dietro
    for s in (1, -1):
        for i, a in enumerate((.42, .60, .84)): lastra(F, (s * .010, -.006, z + .010 * i - .01), (s * np.cos(a), -np.sin(a)), .250 - .035 * i, A - .05 - .03 * i, .0032, 'corda')
        for k in (-.105, .105): F.tubo([(s * .285, -.070, z + k), (s * .275, -.085, z + k - .05), (s * .300, -.080, z + k - .12)], .0085, .0035, 'presa', 6)      # le cinghie saltate
    for i in range(7 + 2 * g): x = (i / (6 + 2 * g) - .5) * 2; F.cristallo((x * .185, -.045 - .03 * abs(x), z + A / 2 - .075 - .02 * (i % 2)), (x * .45, -.05, 1), (.150 + .026 * g) * (1.25 - .55 * abs(x)) + .03 * (i % 2), .0190 + .0015 * g, F.rng)      # il fuoco che non smette
    for x, k, q in ((-.24, .5, .27), (.10, -.4, .36), (.30, .7, .24), (-.08, -.8, .42)):      # le pagine che volano via
        b = len(F.P); lastra(F, (-.030, 0, 0), (1, 0), .060, .085, .0016, 'corda'); F.gira(b, k, 1); F.P[b:] = (np.array(F.P[b:]) + [x, -.05, z + q]).tolist()

# ---------- Lingua di Bronzo: il battaglio di una campana, affilato ----------
def lingua(F, g, parla):
    r = .0150; F.asta(-.085, .055, r); F.presa(-.075, .045, r * 1.06); q = np.linspace(0, 2 * np.pi, 15); F.tubo(np.stack([.026 * np.cos(q), 0 * q, -.108 + .026 * np.sin(q)], 1), .0085, .0085, 'barra', 7)      # l'occhio da cui pendeva
    F.tornito([(.045, r), (.055, .030), (.068, .034), (.080, .024), (.088, .018)], 'barra', 14); z = .085
    if not parla:   # una lingua sola, larga e curva
        t = np.linspace(0, 1, 15); w = np.interp(t, [0, .10, .45, .72, .90, 1], [.016, .024, .036, .044, .026, .0005]) * (1 + .06 * g); F.rombo(np.stack([.055 * np.sin(t * np.pi * .9) * t, 0 * t, z + .36 * t], 1), w, .0125 * (1 - .7 * t), 'barra')
        for i in range(3 + g): k = (i + 1) / (5 + g); F.cristallo((.055 * np.sin(k * np.pi * .9) * k, 0, z + .36 * k), (0, 1 if i % 2 else -1, .3), .018 + .008 * g, .0105 + .001 * g, F.rng)
        return
    for s, l, c in ((1, .37, .19), (-1, .30, .15)):   # la lingua è biforcuta, e in mezzo risuona la pietra
        t = np.linspace(0, 1, 17); w = np.interp(t, [0, .15, .50, .85, 1], [.012, .021, .024, .016, .0005]) * (1 + .07 * g); F.rombo(np.stack([s * (.010 + c * np.sin(t * np.pi * .80) ** 1.4 * (1 - .25 * t)), 0 * t, z + l * t], 1), w, .0110 * (1 - .7 * t), 'barra')
    F.cristallo((0, 0, z + .02), (.02, 0, 1), .150 + .025 * g, .0230 + .002 * g, F.rng)
    for k, R in enumerate((.060, .092, .124)[:2 + (g > 0)]): a = np.linspace(.62, np.pi - .62, 13); F.tubo(np.stack([R * np.cos(a), 0 * a, z + .10 + R * np.sin(a)], 1), .0042 * np.sin(a) ** 2 + .001, .0060 * np.sin(a) ** 2 + .001, 'pietra', 6)      # la voce, in archi che si allargano
    for i in range(2 + 2 * g): s = 1 if i % 2 else -1; F.cristallo((s * (.10 + .02 * (i // 2)), 0, z + .09 + .045 * (i // 2)), (s, 0, .5), .040 + .012 * g, .0105, F.rng)

# ---------- Mano Tesa: un bastone con in cima una mano d'osso ----------
def mano(F, g, stretta):
    r = .0190; F.asta(-.66, .52, r, lambda t: 1 + .08 * np.sin(t * 15)); F.presa(-.11, .11, r * 1.08); F.tornito([(-.735, 0), (-.73, .009), (-.70, .019), (-.655, .0245), (-.648, .020)]); F.anello(.45, .030, .018, 'ferro'); z = .56
    osso = lambda a, b, w: F.tubo([np.array(a) + (np.array(b) - a) * k for k in (0, .06, .20, .5, .80, .94, 1)], w * np.array([.5, 1.25, 1.0, .78, .95, 1.2, .5]), w * np.array([.5, 1.2, .95, .75, .9, 1.15, .5]), 'corda', 8)
    for s in (1, -1): osso((s * .016, 0, .46), (s * .024, 0, z + .03), .0135)      # le due ossa del polso
    F.sfera((0, 0, z + .045), .034, 'corda', 10)
    for i in range(5):
        u = (i - 1.5) / 1.5 if i < 4 else 0; base = (u * .062, 0, z + .150) if i < 4 else (-.080, 0, z + .085); osso((u * .024, 0, z + .055) if i < 4 else (-.018, 0, z + .045), base, .0140); lungo = np.array([.105, .078, .056]) * (1.0 if i in (1, 2) else .90 if i < 4 else .80); p = np.array(base, float); F.sfera(p, .0165, 'corda', 8)
        for j, l in enumerate(lungo):
            if stretta: a = (.30 + j * 1.25) if i < 4 else (.4 + j * .9); d = np.array([u * .10 * (1 - j) if i < 4 else np.sin(1.0 + j * .5) * .7, -np.sin(a), np.cos(a)])
            else: a = .10 + j * .20; d = np.array([u * (.34 + .06 * j) if i < 4 else -.85 + .30 * j, np.sin(a) * .6, np.cos(a)])
            d /= np.linalg.norm(d); e = p + d * l
            if j < 2: osso(p, e, .0125 - .0015 * j)
            else: F.tubo([p, p + d * l * .25, p + d * l * .7, p + d * l * 1.45], np.array([.0095, .0120, .0080, .0004]), np.array([.0095, .0110, .0070, .0004]), 'ferro' if g == 0 else 'barra', 7)      # l'unghia
            p = e
    if stretta:   # tiene una pietra, e dal polso pende il laccio del patto
        F.cristallo((0, -.055, z + .165), (.05, -.1, 1), .150 + .03 * g, .046 + .005 * g, F.rng); F.cristallo((0, -.055, z + .185), (0, -.1, -1), .110, .036, F.rng)
        for s in (1, -1): t = np.linspace(0, 1, 9); F.catena(np.stack([s * (.030 + .17 * t ** .8), .015 * np.sin(t * 6), .47 - .30 * t ** 1.6 + .05 * np.sin(t * np.pi)], 1), .0180, .0058); F.cristallo((s * .200, 0, .170), (s * .2, 0, -1), .075 + .015 * g, .0165, F.rng)
    else:
        for i in range(3 + 2 * g): a = i * 2.4; F.cristallo((np.cos(a) * .018, -.012 + np.sin(a) * .010, z + .10 + .018 * (i % 3)), (np.cos(a) * .4, np.sin(a) * .4, 1), .055 + .016 * g, .0130 + .001 * g, F.rng)
    if g == 3: F.ciuffo(.47, .024, .065, 5, -1.1, .010)

# ---------- Innesto: un ramo vivo cresciuto attorno a una lama ----------
def innesto(F, g, radici):
    r = .0190; t = np.linspace(0, 1, 25); onda = lambda t, k=0: np.stack([.016 * np.sin(t * 9 + k), .012 * np.cos(t * 7 + k), -.70 + 1.26 * t], 1) * [1, 1, 1]; c = onda(t); fermo = np.exp(-((c[:, 2]) / .16) ** 2)[:, None]; c = c * (1 - fermo * [1, 1, 0]); F.tubo(c, r * (1 + .12 * np.sin(t * 23)), r * (1 + .12 * np.cos(t * 19)), 'legno', 10); F.presa(-.11, .11, r * 1.12)
    def ramo(p, d, l, w, piega=0., foglie=2):
        p = np.array(p, float); d = np.array(d, float) / np.linalg.norm(d); e = np.cross(d, [0, 1., 0]); k = np.linspace(0, 1, 9); q = p + d * l * k[:, None] + e * (piega * l * k ** 2)[:, None]; F.tubo(q, w * (1 - .82 * k), w * (1 - .82 * k), 'legno', 7)
        for i in range(foglie): j = 4 + i * 2; f = q[min(j, 8)]; v = d + e * (.9 if i % 2 else -.9); v /= np.linalg.norm(v); F.rombo([f + v * h for h in (0, .018, .045, .070, .088)], np.array([.002, .014, .021, .013, .0004]) * (1 + .10 * g), .0035, 'barra')      # foglie di bronzo
        return q[-1]
    b = len(F.P); F.punta(0, .34, .040, .0110, .5); F.P[b:] = (np.array(F.P[b:]) + [.012, 0, .52]).tolist()      # la lama del soldato
    for k in (0, np.pi):   # la corteccia che la fascia
        u = np.linspace(0, 1, 27); w = u * 2.6 * 2 * np.pi + k; F.tubo(np.stack([.012 + (.036 - .010 * u) * np.cos(w), .022 * np.sin(w), .46 + .20 * u], 1), .0095 * (1 - .6 * u), .0095 * (1 - .6 * u), 'legno', 7)
    if not radici:
        ramo((.014, 0, .44), (.75, 0, 1), .22, .012, -.3); ramo((-.012, 0, .36), (-.8, 0, 1), .19, .011, .3); ramo((0, 0, .54), (-.55, 0, 1), .20, .010, .25)
        for i in range(2 + 2 * g): F.cristallo((.018 * (-1) ** i, .008, .34 + .045 * i), ((-1) ** i, .1, .5), .038 + .012 * g, .0115 + .001 * g, F.rng)
        return
    for i, (x, l) in enumerate(((1, .30), (-1, .30), (.55, .26), (-.55, .25))): ramo((.010 * x, 0, .44 + .04 * (i // 2)), (x, 0, .75 + .35 * (i // 2)), l, .0145, -.55 * np.sign(x), 4)      # la chioma si apre
    for i in range(6): a = i * np.pi / 3 + .3; ramo((.010 * np.cos(a), .010 * np.sin(a), -.50), (np.cos(a), np.sin(a) * .6, -.72), .27, .0125, .5 * np.sign(np.cos(a)), 0)      # e in fondo le radici
    for i in range(7 + 2 * g): a = i * 2.4; F.cristallo((.10 * np.cos(a), .030 * np.sin(a), .60 + .055 * (i % 4)), (np.cos(a), np.sin(a) * .5, .7), .050 + .015 * g, .0145 + .001 * g, F.rng)

# ---------- Passo Fasciato: un bastone ferrato, avvolto nella stoffa dei gong ----------
def fasciato(F, g, sciolto):
    r = .0180; F.asta(-.72, .72, r); F.presa(-.13, .13, r * 1.06)
    for s in (1, -1):
        b = len(F.P); F.tornito([(.62, r), (.63, r * 1.5), (.66, r * 1.6), (.70, r * 1.5), (.71, r * 1.1), (.735, r * 1.35), (.775, r * 1.45), (.80, r * 1.0), (.812, 0)], 'ferro', 14); [F.anello(k, r * 1.72, .011) for k in (.645, .690)]
        if not sciolto:   # la stoffa copre il ferro
            F.tornito([(.44, r), (.45, r * 1.7), (.52, r * 1.95), (.60, r * 2.1), (.70, r * 2.25), (.79, r * 2.1), (.826, r * 1.2), (.832, 0)], 'presa', 14); [F.anello(k, r * 2.2, .009, 'legno') for k in (.50, .62, .74)]
        if s < 0: F.gira(b, np.pi, 1)
    if not sciolto:
        for i in range(2 + 2 * g): s = 1 if i % 2 else -1; F.cristallo((.034 * (-1) ** (i // 2), 0, s * (.56 + .07 * (i // 2))), ((-1) ** (i // 2), 0, s * .5), .036 + .012 * g, .0110 + .001 * g, F.rng)
        return
    for s in (1, -1):   # due gong scoperti ai capi, e le fasce al vento
        c = np.array([0, 0, s * .60]); b = len(F.P); F.tornito([(-.012, 0), (-.0115, .060), (-.010, .118 + .006 * g), (0, .128 + .006 * g), (.010, .118 + .006 * g), (.0115, .060), (.024, .044), (.030, .020), (.031, 0)], 'barra', 24); F.gira(b, -np.pi / 2, 0); F.P[b:] = (np.array(F.P[b:]) + c).tolist()
        for i in range(5 + g): a = i * 2 * np.pi / (5 + g) + .3; F.cristallo(c + np.array([np.cos(a), 0, np.sin(a)]) * .118, (np.cos(a), 0, np.sin(a)), .045 + .016 * g, .0120 + .001 * g, F.rng)
        for k in (0, 1): t = np.linspace(0, 1, 13); F.tubo(np.stack([(-1) ** k * (.020 + .24 * t ** .8), .02 * np.sin(t * 8 + k), s * (.44 - .10 * k) - .10 * t + .035 * np.sin(t * 9 + k * 2)], 1), .0170 * (1 - .45 * t), .0032, 'presa', 7)

# ---------- Corda Muta: uno stocco con quattro corde di liuto lungo la guardia ----------
def cordamuta(F, g, tesa):
    r = .0140; F.asta(-.095, .050, r); F.presa(-.085, .040, r * 1.06); F.tornito([(-.140, 0), (-.136, .010), (-.120, .022), (-.104, .021), (-.092, r)]); z = .060
    b = len(F.P); F.punta(0, .80, .0165, .0085, .75); F.P[b:] = (np.array(F.P[b:]) + [0, 0, z + .02]).tolist(); F.tornito([(z - .012, r), (z - .004, .026), (z + .012, .024), (z + .026, .014)], 'ferro', 12)
    if not tesa:   # la guardia è raccolta: un manico di liuto piegato sulla mano, con i piroli
        t = np.linspace(0, 1, 15); F.tubo(np.stack([.012 + .066 * np.sin(t * np.pi), 0 * t, z - .160 * t], 1), .0075, .0115, 'legno', 8); F.tubo([(-.075, 0, z + .014), (-.070, 0, z + .010), (0, 0, z), (.070, 0, z + .006), (.075, 0, z + .010)], .0085 * np.array([.4, 1.2, 1.3, 1.2, .4]), .0100 * np.array([.4, 1.2, 1.4, 1.2, .4]), 'legno', 9)
        for i in range(4): k = np.linspace(.12, .88, 9); F.tubo(np.stack([.014 + (.050 - .009 * i) * np.sin(k * np.pi), 0 * k + .004 * (i - 1.5), z - .160 * k], 1), .0016, .0016, 'corda', 4)
        F.tubo([(0, 0, z + k) for k in (.055, .06, .13, .135)], .0225, .0135, 'presa', 10)      # il panno che la smorza
        for i in range(1 + g): F.cristallo((-.062 + .040 * i, .010, z + .010), (0, 1, .4), .020 + .008 * g, .0100, F.rng)
        return
    for s in (1, -1):   # la guardia si apre in due bracci di lira, e le corde salgono lungo la lama
        t = np.linspace(0, 1, 19); P = np.stack([s * (.012 + .150 * np.sin(t * np.pi * .62) ** .9 - .045 * t ** 3), 0 * t, z + .34 * t ** 1.15], 1); w = np.interp(t, [0, .3, .85, 1], [.015, .012, .010, .003]); F.tubo(P, w, w * 1.25, 'legno', 9); q = np.linspace(-.6, 3.4, 11); e = P[-1]; F.tubo(np.stack([e[0] - s * .022 + s * .022 * np.cos(q), 0 * q, e[2] + .022 * np.sin(q)], 1), .0075 * np.linspace(1, .35, 11), .0085 * np.linspace(1, .35, 11), 'barra', 7)
        for i in range(2 + g): j = 5 + i * 3; F.cristallo(P[j], (s, 0, .4), .046 + .014 * g, .0110 + .001 * g, F.rng)
        for i in range(2): x = s * (.030 + .034 * i); F.tubo([(x * .55, 0, z + .012), (x, 0, z + .325 - .03 * i)], .0026, .0026, 'corda', 5)
    F.tubo([(-.115, 0, z + .300), (-.110, 0, z + .305), (0, 0, z + .318), (.110, 0, z + .305), (.115, 0, z + .300)], .0085 * np.array([.4, 1, 1.2, 1, .4]), .0105 * np.array([.4, 1, 1.2, 1, .4]), 'ferro', 9)
    for s in (1, -1): F.cristallo((0, s * .012, z + .318), (0, s, .001), .018 + .006 * g, .015, F.rng)

FORME = {'ultima_consegna': (consegna, dict(asta=.23, lama=(.047, .17))), 'mazza_di_ceppi': (ceppo, dict(asta=.62)), 'vena_aperta': (vena, dict(asta=.82)),
         'argano': (argano, dict(asta=1.1, lama=(.12, .50), presa2=-.30)), 'lunga_attesa': (attesa, dict(asta=1.65, lama=(.03, .26), presa2=0.)), 'voce_ilvane': (campana, dict(asta=.42)),
         'debito_breve': (debito, dict(asta=.16, lama=(.030, .40))), 'giuramento_brond': (brond, dict(asta=.62, lama=(.14, .30))), 'registro_bruciato': (registro, dict(asta=1.38)),
         'lingua_bronzo': (lingua, dict(asta=.16)), 'mano_tesa': (mano, dict(asta=1.2)), 'innesto': (innesto, dict(asta=1.26, lama=(.040, .34))), 'passo_fasciato': (fasciato, dict(asta=1.44)), 'corda_muta': (cordamuta, dict(asta=.16, lama=(.018, .80)))}
for n, (f, d) in FORME.items():
    for i, coda in enumerate(('', '_b')): T.ARMI[n + coda] = dict(d, fa=(lambda f, i: lambda F, g: f(F, g, bool(i)))(f, i))

if __name__ == '__main__':
    for q in sys.argv[1:] or [n + c for n in FORME for c in ('', '_b')]:
        n, _, g = q.partition(':')
        for k in ([int(g)] if g else range(4)): T.fai(n, k, (2, 2, 3, 3)[k])
