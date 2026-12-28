"""Ymrik, «Sedia di pietra»: tartaruga di pietra e osso. Il guscio e' un trono vuoto; il collo, lungo, e' quello di un cadavere. python3 ymrik.py"""
import numpy as np
from creatura import *

PZ = {'aD': (-.165, .195), 'aS': (.165, .195), 'pD': (-.160, -.215), 'pS': (.160, -.215)}
COLLO = np.array([(0, -.190, .200), (0, -.185, .285), (0, -.110, .370), (0, .025, .410), (0, .150, .420), (0, .185, .440)])


def blocco(C, r, q=0, g=None, storto=.0, dentro=(0, 0, 1, 1), smusso=.12, su=(0, 1, 0), avanti=(0, 0, 1)):
    """una lastra di pietra: sei facce appena gonfie, spigoli consumati"""
    f = uno(avanti); s = uno(np.cross(su, f)); u = np.cross(f, s); r = np.array(r, float); pz = []; v = np.linspace(-1, 1, 5); j = (lambda: g.normal() * storto) if g is not None else (lambda: 0)
    an = {(a, b, c): np.array([j(), j(), j()]) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)}
    def P(x, y, z):
        p = np.array([x, y, z]); m = np.sort(np.abs(p)); k = 1 - smusso * max(0, m[1] - .55) / .45 * (.5 + .5 * m[0]); w = sum(an[t] * np.prod([(1 + t[i] * p[i]) / 2 for i in range(3)]) for t in an); q_ = p * k * r + w; return np.array(C, float) + s * q_[0] + u * q_[1] + f * q_[2]
    for ax in range(3):
        for e in (-1, 1):
            G_ = np.array([[P(*np.insert([a, b], ax, e)) for b in v] for a in v]); pz.append(faccia(G_, q, (s, u, f)[ax] * e, dentro))
    return N.unisci(pz)


def corpo():
    ossa = {'bacino': (None, (0, -.170, -.01)), 'collo0': ('bacino', COLLO[0]), 'collo1': ('collo0', COLLO[2]), 'collo2': ('collo1', COLLO[3]), 'testa': ('collo2', COLLO[4]), 'mandibola': ('testa', (0, .150, .462)), 'coda': ('bacino', (0, -.250, -.340))}
    for k, (x, z) in PZ.items(): s = np.sign(x); a = 1 if k[0] == 'a' else -1; ossa.update({'s' + k: ('bacino', (x, -.215, z)), 'g' + k: ('s' + k, (x + s * .110, -.285, z + a * .060)), 'z' + k: ('g' + k, (x + s * .100, -.440, z + a * .075))})
    c = Creatura(ossa, dict(testa=(0, .20, .56), mandibola=(0, .03, .54), coda=(0, -.36, -.48), **{'z' + k: (x + np.sign(x) * .10, -.48, z + (.16 if k[0] == 'a' else -.02)) for k, (x, z) in PZ.items()})); g = np.random.default_rng(1201)
    # la cassa sotto: pancia d'osso e pietra
    c.metti(tubo([(0, -.250, -.345), (0, -.250, -.310), (0, -.250, -.180), (0, -.250, .0), (0, -.250, .170), (0, -.250, .245), (0, -.250, .270)], [.02, .150, .215, .235, .205, .140, .02], [.02, .050, .070, .075, .065, .050, .02], n=22, passi=22, q=1, forma=lambda P, S, A, C: C + (P - C) * (1 + .04 * np.sin(5 * A + 13 * S))[..., None]), 'bacino')
    # il guscio: scaglie di pietra, a giri; in cima niente gobba ma il sedile
    for giro, (el, n, r) in enumerate(((.16, 11, .070), (.60, 9, .072), (1.02, 7, .066))):
        for i in range(n):
            a = G * (i + .5 * (giro % 2)) / n + .10; d = np.array([np.sin(a) * np.cos(el) * .275, np.sin(el) * .185, np.cos(a) * np.cos(el) * .335]); C = np.array([0, -.215, -.030]) + d; nn = uno(d / np.array([.275, .185, .335]) ** 2 * [1, 1, 1]); t = uno(np.cross(nn, [0, 1, 0])) if abs(nn[1]) < .95 else np.array([1., 0, 0]); w = 1.02 * G * np.cos(el) * .30 / n / 2
            c.metti(blocco(C, (w * 1.08, r * .98, .034 + .012 * g.random()), 0, g, .010, (.5 * (i % 2), .5 * (giro % 2), .5 * (i % 2) + .5, .5 * (giro % 2) + .5), .20, su=uno(np.cross(nn, t)), avanti=nn), 'bacino')
    # il trono: basamento, sedile consumato, schienale alto spezzato, braccioli
    b_ = lambda C, r, st=.004, **k: c.metti(blocco(C, r, 0, g, st, (0, 0, .5, .5), .10, **k), 'bacino')
    b_((0, -.030, -.040), (.165, .030, .175)); b_((0, .015, -.035), (.135, .022, .140)); b_((0, .038, .090), (.128, .010, .020)); b_((0, .160, -.185), (.125, .165, .028), avanti=(0, .16, 1)); b_((0, .335, -.218), (.090, .050, .024), .010, avanti=(0, .16, 1)); b_((-.055, .392, -.226), (.026, .040, .020), .008, avanti=(0, .16, 1)); b_((.050, .380, -.225), (.022, .026, .018), .008, avanti=(0, .16, 1))
    for s in (-1, 1): b_((s * .140, .060, -.050), (.022, .075, .120), .005); b_((s * .140, .143, -.040), (.032, .014, .140), .004); b_((s * .150, .175, -.205), (.026, .235, .032), .006, avanti=(0, .16, 1)); c.metti(palla((s * .152, .425, -.248), (.034, .040, .034), 0, 10, (0, 0, .5, .5)), 'bacino')
    for s in (-1, 1): # sui braccioli restano le mani di chi non si e' alzato
        for j in range(4): b = np.array([s * (.122 + .012 * j), .160, .070]); c.metti(tubo([b, b + [0, .012, .030], b + [0, .000, .052], b + [0, -.030, .058]], [.0068, .0072, .006, .003], n=6, passi=8, q=1), 'bacino')
        c.metti(palla((s * .140, .162, .055), (.030, .014, .030), 1, 9), 'bacino'); c.metti(tubo([(s * .140, .165, .045), (s * .140, .170, -.020), (s * .138, .165, -.080), (s * .136, .158, -.090)], [.014, .010, .013, .006], n=7, passi=10, q=1), 'bacino')
    for k in range(6): x = -.075 + .030 * k; c.metti(tubo([(x, .300, -.178), (x * 1.05, .200, -.158), (x * 1.02, .100, -.142), (x, .045, -.120)], [.004, .008, .007, .003], n=6, passi=12, q=1), 'bacino') # costole murate nello schienale
    # il collo: pelle secca sulle vertebre
    rn = [.052, .046, .038, .034, .033, .036]; anel = lambda P, S, A, C: C + (P - C) * (1 + .15 * np.clip(np.cos(A), 0, 1) ** 2 * np.abs(np.sin(S * 13 * np.pi)) + .05 * np.sin(3 * A + 20 * S))[..., None]
    c.metti(tubo([(0, -.200, .130), *COLLO], [.060, *rn], n=16, passi=66, q=2, dorso=(0, .5, -1), forma=anel), ['bacino', 'collo0', 'collo1', 'collo2', 'testa'], 5)
    for s in (-1, 1): c.metti(tubo([(s * .030, -.190, .215), (s * .036, -.165, .300), (s * .028, -.095, .375), (s * .022, .035, .432), (s * .018, .125, .438)], [.004, .009, .008, .007, .003], n=6, passi=22, q=2, dorso=(0, .5, 1)), ['collo0', 'collo1', 'collo2'], 5)
    testa_morta(c, (0, .190, .505), 1.18)
    p = [np.array([np.sin(a) * .058, .205 + .035 * g.random(), .455 - .050 * np.cos(a)]) for a in g.uniform(-1.7, 1.7, 46)]; ciuffi(c, p, [np.array([q_[0] * 5, -1.6, -.45]) for q_ in p], .20, .0085, 'testa', g, q=3, dentro=(0, .55, .45, .95), piega=.10)
    # le zampe: colonne tozze di pietra, artigli d'osso
    for k, (x, z) in PZ.items():
        S_, E_, W = (np.array(ossa[n + k][1]) for n in 'sgz'); a = 1 if k[0] == 'a' else -1; roccia = lambda P, S, A, C: C + (P - C) * (1 + .07 * np.sin(3 * A + 9 * S) + .06 * np.sign(np.sin(5 * A + 2)) * .5)[..., None]
        c.metti(tubo([S_ * [.6, 1, .9], S_, S_ * .4 + E_ * .6, E_], [.070, .080, .074, .060], n=12, passi=12, q=0, dorso=(0, 0, 1), forma=roccia, dentro=(.5, 0, 1, .5)), ['bacino', 's' + k, 'g' + k], 6); c.metti(blocco((E_ + W) / 2 + [0, .010, 0], (.064, .075, .066), 0, g, .008, (.5, .5, 1, 1), .22), 'g' + k); c.metti(palla(E_, (.070, .050, .070), 0, 10, (0, .5, .5, 1)), 'g' + k); c.metti(blocco(W + [0, -.012, .016], (.074, .030, .086), 0, g, .006, (0, .5, .5, 1), .22), 'z' + k)
        for j in range(4): u = (j - 1.5) / 1.5; b = W + [u * .050, -.018, .088]; c.metti(spina([b, b + [u * .012, .006, .034], b + [u * .020, -.026, .066]], [.0175, .013, .001], q=1, n=7, passi=8), 'z' + k)
    c.metti(tubo([(0, -.250, -.320), (0, -.285, -.390), (0, -.350, -.450), (0, -.400, -.500)], [.045, .034, .022, .003], n=9, passi=18, q=1, forma=lambda P, S, A, C: C + (P - C) * (1 + .2 * np.abs(np.sin(S * 20)))[..., None]), ['bacino', 'coda'], 5)
    # muschio secco e polvere: ciuffi negli incastri
    p = [np.array([np.sin(a) * .235, -.09 + .02 * g.normal(), -.03 + np.cos(a) * .29]) for a in g.uniform(0, G, 40)]; ciuffi(c, p, [np.array([q_[0], -2.2, q_[2]]) for q_ in p], .06, .010, 'bacino', g, q=3, dentro=(.55, .55, .95, .95), piega=.2); return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((104, 102, 98), 1211, .13, .06); p = mescola(p, (66, 64, 62), np.clip(n[0] * .8 + n[1] * .5, 0, 1) * .6); p = mescola(p, (134, 130, 120), np.clip(n[1] * .8 - .5, 0, 1) * .6); cr = np.abs(np.sin((x * 3.1 + .35 * n[0] + .18 * n[1]) * np.pi)); p = mescola(p, (36, 34, 34), np.clip(1 - cr * 14, 0, 1) * .8); p = mescola(p, (82, 84, 62), np.clip(-n[0] * .9 - .35, 0, 1) * .5)
    o, m = macchie((146, 134, 112), 1221, .11, .04); o = mescola(o, (80, 66, 50), np.clip(m[0] * .8 + m[1] * .4, 0, 1) * .6)
    s, k = macchie((112, 102, 92), 1231, .12, .05); s = mescola(s, (74, 58, 58), np.clip(k[0] * .8 + k[1] * .4, 0, 1) * .6); s = mescola(s, (66, 72, 78), np.clip(1 - np.abs(np.sin((y * 5 + .8 * k[1]) * np.pi)) * 8, 0, 1) * .35)
    e = np.zeros((L, L, 3), 'f4') + (12, 11, 12); f = N.rumore(L, 60, 5, 2) if hasattr(N, 'rumore') else rumore(L, 60, 5, 2); e[:H, :H] = (np.array([60, 56, 52]) * (1 + .2 * f)[..., None])[:H, :H]; e[:H, H:] = (np.array([70, 72, 52]) * (1 + .2 * f)[..., None])[:H, H:]; e[H:, H:] = (206, 200, 168); return [p, o, s, e]


if __name__ == '__main__': corpo().scrivi('ymrik', quadri(), 1.7)
