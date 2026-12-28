"""Emmerac, «Elmo di ottone»: polpo colossale che vive dentro un antico elmo d'ottone; dal vetro rotto escono i tentacoli e solo buio. python3 emmerac.py"""
import cv2
import numpy as np
from creatura import *

O_, R = np.array([0, .105, 0]), .245
BRACCI, PEZZI = 8, 5
FILO = [(.085, -.155), (.190, -.200), (.310, -.330), (.420, -.440), (.530, -.462), (.625, -.466)] # quanto fuori, quanto alto


def braccio(k): a = G * (k + .5) / BRACCI; t = .16 * (-1) ** k; return [np.array([np.sin(a + t * i / 5) * r, y, np.cos(a + t * i / 5) * r]) for i, (r, y) in enumerate(FILO)]


GOLA = [[(0, .085, .150), (.010, .060, .285), (.030, -.040, .365), (.010, -.130, .400), (-.050, -.150, .465)], [(.055, .120, .150), (.120, .130, .280), (.215, .070, .345), (.265, -.030, .350), (.250, -.085, .420)], [(-.055, .130, .150), (-.115, .165, .275), (-.200, .200, .335), (-.270, .150, .375), (-.262, .070, .400)]]


def corpo():
    ossa = {'bacino': (None, (0, -.06, 0)), 'elmo': ('bacino', (0, -.02, 0))}; f = dict(bacino=(0, -.16, 0), elmo=(0, .25, 0))
    for k in range(BRACCI):
        q = braccio(k)
        for i in range(PEZZI): ossa[f't{k}{i}'] = (f't{k}{i - 1}' if i else 'bacino', q[i])
        f[f't{k}{PEZZI - 1}'] = q[-1]
    for k, q in enumerate(GOLA):
        for i in range(4): ossa[f'g{k}{i}'] = (f'g{k}{i - 1}' if i else 'elmo', q[i])
        f[f'g{k}3'] = q[-1]
    c = Creatura(ossa, f); g = np.random.default_rng(371); sfera = lambda t, r=R: (np.sin(t) * r, np.cos(t) * r)
    # elmo: sfera ammaccata con il foro davanti, cornice, bulloni, schegge di vetro
    amm = [(uno([g.normal(), g.normal() + .4, g.normal()]), .10 + .10 * g.random(), .010 + .014 * g.random()) for _ in range(9)]
    def ammacca(p):
        P = p[0] - O_; r = np.linalg.norm(P, axis=1); n = P / (r[:, None] + 1e-9)
        for v, w, h in amm: P = P - n * (h * np.exp(-(np.linalg.norm(n - v, axis=1) / (w * 2.2)) ** 2))[:, None]
        return (P + O_, *p[1:])
    c.metti(ammacca(tornio([sfera(t) for t in np.linspace(np.pi - .02, .62, 22)], 1, 40, (0, 0, 1, 1), O_)), 'elmo'); c.metti(tornio([sfera(t, R * .93) for t in np.linspace(.60, 1.5, 6)] + [(.20, -.03), (.02, -.05)], 3, 28, (0, 0, .4, .4), O_), 'elmo')
    z = np.cos(.62) * R; r = np.sin(.62) * R; c.metti(tornio([(r + .004, z - .020), (r + .030, z - .012), (r + .034, z + .012), (r + .020, z + .026), (r - .002, z + .024), (r - .010, z + .006), (r - .008, z - .020)], 1, 36, (0, 0, .4, 1), O_), 'elmo')
    for i in range(12): a = G * i / 12; c.metti(palla(O_ + [np.sin(a) * (r + .017), np.cos(a) * (r + .017), z + .024], (.0095, .0095, .007), 1, 7, (.4, .4, .7, .7)), 'elmo')
    for i in range(15): # vetro rotto: denti trasparenti e sporchi attorno al buio
        a = G * (i + .3 * g.random()) / 15; w = .15 + .10 * g.random(); L_ = r * (.16 + .38 * g.random()); q = lambda b, rr: O_ + [np.sin(b) * rr, np.cos(b) * rr, z + .004]; P = np.array([[q(a - w, r), q(a, r), q(a + w, r)], [q(a - w * .2, r - L_), q(a, r - L_), q(a + w * .1, r - L_ * .9)]]); c.metti(faccia(P, 3, np.array([0, 0, 1.]), (.55, .55, .95, .95)), 'elmo')
    def giro(p, a): m = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); return ((p[0] - O_) @ m.T + O_, *p[1:])
    for a in (np.pi / 2, -np.pi / 2): # oblo' ciechi con la grata
        c.metti(giro(tornio([(.112, R * .84), (.118, R * .96), (.110, R * 1.05), (.090, R * 1.06), (.084, R * .98)], 1, 26, (0, 0, .4, 1), O_), a), 'elmo'); c.metti(giro(tornio([(.088, R * .985), (.045, R * 1.0), (.003, R * 1.005)], 3, 20, (0, 0, .4, .4), O_), a), 'elmo')
        for u in (-.045, 0, .045): h = np.sqrt(.095 ** 2 - u * u); c.metti(giro(tubo([O_ + [u, -h, R * 1.02], O_ + [u, 0, R * 1.09], O_ + [u, h, R * 1.02]], .0075, n=6, passi=9, q=1), a), 'elmo'); c.metti(giro(tubo([O_ + [-h, u, R * 1.02], O_ + [0, u, R * 1.09], O_ + [h, u, R * 1.02]], .0065, n=6, passi=9, q=1), a), 'elmo')
    c.metti(tubo([O_ + [0, R * .92, -.02], O_ + [0, R * 1.10, -.02], O_ + [0, R * 1.12, -.02], O_ + [0, R * 1.24, -.02], O_ + [0, R * 1.26, -.02]], [.050, .046, .062, .058, .02], n=14, passi=12, q=1), 'elmo'); c.metti(tubo([(.09, .28, -.17), (.13, .33, -.24), (.12, .30, -.33), (.06, .18, -.38), (.05, .06, -.40), (.075, .0, -.40)], [.026, .024, .024, .024, .022, .012], n=9, passi=44, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .14 * np.sin(S * 150))[..., None]), 'elmo')
    # collare con le ali e i dadi
    c.metti(tubo([(0, -.055, 0), (0, -.085, 0), (0, -.105, 0), (0, -.150, 0), (0, -.185, 0), (0, -.195, 0)], [.170, .185, .215, .245, .262, .235], n=36, passi=16, q=1, dorso=(0, 0, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.abs(np.cos(2 * A)) * S)[..., None]), 'elmo')
    for i in range(8): a = G * i / 8; c.metti(tubo([(np.sin(a) * .222, -.112, np.cos(a) * .222), (np.sin(a) * .226, -.090, np.cos(a) * .226)], [.017, .015], n=6, passi=4, q=1), 'elmo')
    # corpo molle sotto il collare
    c.metti(tubo([(0, -.10, 0), (0, -.17, 0), (0, -.225, 0), (0, -.262, 0), (0, -.275, 0)], [.19, .205, .165, .09, .01], n=24, passi=14, q=0, dorso=(0, 0, 1)), 'bacino')
    pelle = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(5 * A + 26 * S) + .04 * np.sin(3 * A - 40 * S))[..., None]
    def ventose(c, C, R_, giu, ossa, n):
        for i in range(n):
            t = .12 + .82 * i / (n - 1); j = t * (len(C) - 1); a = int(j); p = C[a] * (1 - j + a) + C[min(a + 1, len(C) - 1)] * (j - a); d = uno(C[min(a + 1, len(C) - 1)] - C[a]); h = uno(giu(p) - d * (giu(p) @ d)); r_ = np.interp(t, np.linspace(0, 1, len(R_)), R_); w = np.cross(d, h) * r_ * .42 * (-1) ** i; q = p + h * r_ * .86 + w; c.metti(tubo([q - h * .006, q + h * r_ * .22, q + h * r_ * .10], [r_ * .40, r_ * .36, r_ * .14], n=7, passi=4, q=2, dorso=d), ossa, 7)
    for k in range(BRACCI):
        q = braccio(k); R_ = [.078, .070, .056, .042, .028, .006]; O = [f't{k}{i}' for i in range(PEZZI)]; c.metti(tubo([q[0] * [.5, 1, .5] + [0, .02, 0]] + q, [.08] + R_, n=12, passi=40, q=0, forma=pelle), ['bacino'] + O, 6); ventose(c, q, R_, lambda p: uno([-p[0], -.9 + 1.6 * (p[1] < -.40), -p[2]]) if p[1] > -.40 else uno([p[2], .1, -p[0]]), O, 11)
    for k, q in enumerate(GOLA):
        q = [np.array(v) for v in q]; R_ = [.050, .044, .034, .022, .004]; O = [f'g{k}{i}' for i in range(4)]; c.metti(tubo(q, R_, n=10, passi=32, q=0, forma=pelle), ['elmo'] + O, 6); ventose(c, q, R_, lambda p: uno([-p[0], -.6, -.3]), O, 9)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((76, 60, 62), 3701, .13, .05); c = mescola(c, (42, 35, 41), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .7); c = mescola(c, (112, 80, 78), np.clip(-n[0] * .6 + n[1] * .6 - .45, 0, 1) * .5)
    b, m = macchie((84, 69, 56), 3711, .11, .05); b = mescola(b, (62, 76, 68), np.clip(m[0] * .9 + m[1] * .6 - .15, 0, 1) * .55); b = mescola(b, (46, 36, 30), np.clip(-m[0] * .8 + .05, 0, 1) * .5); b = mescola(b, (116, 101, 80), np.clip(m[1] * .8 - .5, 0, 1) * .6)
    v, k = macchie((136, 108, 100), 3721, .09, .04); e = np.zeros((L, L, 3), 'f4') + (7, 7, 10); u = np.array([72, 92, 90]) * (1 + .22 * n[1] + .25 * np.sin((x + y) * 40) ** 8)[..., None]; e[:L // 2, L // 2:] = u[:L // 2, L // 2:]; return [c, b, v, e]


if __name__ == '__main__': corpo().scrivi('emmerac', quadri(), 2.2)
