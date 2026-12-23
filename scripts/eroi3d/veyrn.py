"""Veyrn: bozzello animato, legno, ferro e corde; salta e schianta. Si usa come dice officina.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from officina import *
m = Personaggio('veyrn', {'fronte': 240, 'retro': 245}, {'fronte': 950, 'retro': 950}); f = m.punto; su = m.quota
# la pelle viene tutta dal disegno davanti: ogni quarto del corpo è lo specchio di quello dipinto
def quarto(tinta=1): p = m.pezzi[-1]; q = p['P'] * 1.; q[:, :2] = -np.abs(q[:, :2]); x, y, _ = m.pixel(q, 'fronte'); p['uv'] = dict(diretti=np.c_[np.clip(x, 12, 505), np.clip(y, 5, 972)], vista='fronte', tinta=tinta)
base = fisso('base'); C = su(490)
def disco(nome, x0, x1, ry, rz, pesi, n=24):
    P, F = [], []
    for x, k in ((x0, .93), (x0 + .008 * (1 if x1 > x0 else -1), 1), (x1 - .008 * (1 if x1 > x0 else -1), 1), (x1, .93)): P += [(x, ry * k * math.sin(2 * pi * j / n), C + rz * k * math.cos(2 * pi * j / n)) for j in range(n)]
    for i in range(3): F += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    P += [(x0, 0, C), (x1, 0, C)]; F += [(4 * n, (j + 1) % n, j) for j in range(n)] + [(4 * n + 1, 3 * n + j, 3 * n + (j + 1) % n) for j in range(n)]
    if x1 < x0: F = [q[::-1] for q in F]
    m._metti(nome, P, F, pesi)
for s in (-1, 1): disco('guancia' + 'DxS'[s + 1], s * .140, s * .085, .225, .300, base); quarto(); m.palla('perno' + 'DxS'[s + 1], (s * .150, 0, C), (.030, .048, .048), base, 6, 10); q = m.pezzi[-1]['P']; m.pezzi[-1]['uv'] = dict(diretti=np.c_[232 + (q[:, 1]) * -900, 522 - (q[:, 2] - C) * 900], vista='fronte')
disco('ruota', -.055, .055, .180, .235, fisso('ruota')); quarto()
m.palla('ceppo', (0, 0, su(275)), (.10, .16, .05), base, 6, 12); quarto()
nodo = lambda k, n=3: lambda u: 1 + k * math.sin(n * math.atan2(u[0], -u[1]) + 5 * u[2])
m.palla('nodoalto', (0, 0, su(190)), (.135, .135, .066), base, 8, 18, nodo(.10)); quarto(); m.palla('nodomedio', (0, 0, su(740)), (.125, .125, .062), base, 7, 16, nodo(.12)); quarto(); m.palla('nodobasso', (0, 0, .088), (.108, .108, .092), base, 8, 16, nodo(.09)); quarto()
z0 = su(135); arco = [(0, .066 * math.sin(a), z0 + .02 + .072 * math.cos(a)) for a in np.linspace(-2.3, 2.3, 11)]; m.tubo('anello', arco, .032, 8, fisso('anello'), pitt=[(300, 140, 26), (290, 70, 28), (235, 30, 24), (175, 60, 26), (162, 130, 24)])
giu = [(20, 420, -.150), (70, 500, -.160), (150, 570, -.165), (240, 640, -.150), (345, 700, -.060), (440, 672, .060), (512, 600, .140)]; su_ = [(75, 440, -.150), (130, 350, -.155), (215, 275, -.150), (300, 195, -.100), (365, 165, -.02), (405, 200, .06)]; lato = [(60, 560, -.10), (45, 480, -.13), (30, 400, -.13), (70, 310, -.12), (120, 220, -.09)]
for nome, q, r in (('giu', giu, .022), ('su', su_, .022), ('lato', lato, .019)):
    V = np.array([f(x, y, l) for x, y, l in q]); tetto = np.interp(V[:, 2], [.1, .25, .5, .72, .80, .95], [.12, .18, .27, .24, .165, .12]); V *= np.c_[k := np.minimum(1, tetto / np.hypot(V[:, 0], V[:, 1])), k, k * 0 + 1]
    for s in (1, -1): m.tubo(nome + ('a' if s > 0 else 'b'), V * [s, s, 1], r, 7, base, pitt=[(x, y, 24) for x, y, _ in q])
m.luce = (38, .24, .12); m.osso('base', None, (0, 0, 0), (0, 0, C)); m.osso('anello', 'base', (0, 0, su(170)), (0, 0, 1.0)); m.osso('ruota', 'base', (0, 0, C), (0, 0, C + .2))
R = lambda k: (k, 0, 0); passo = lambda a, r: {0: dict(base=(5, a, 0), alza=(0, 0, 0), ruota=R(r)), 4: dict(base=(12, a * .4, 0), alza=(0, 0, .10), ruota=R(r + 45)), 8: dict(base=(2, -a * .6, 0), alza=(0, 0, .09), ruota=R(r + 80), anello=(-14, 0, 0))}
p1, p2 = passo(7, 0), passo(-7, 90); cam = {**p1, **{k + 12: v for k, v in p2.items()}}; cam[24] = {**p1[0], 'ruota': R(180)}
moti = {'riposo': (96, 20, True, {0: dict(base=(0, 0, 0)), 24: dict(base=(1.5, 3, 2), anello=(6, 0, 0), ruota=R(20)), 48: dict(base=(0, 0, 0), ruota=R(5)), 72: dict(base=(-1.5, -3, -2), anello=(-6, 0, 0), ruota=R(-15)), 96: dict(base=(0, 0, 0))}),
    'cammina': (24, 16, True, cam),
    'attacca': (30, 30, False, {0: {}, 8: dict(base=(-24, 0, 10), alza=(0, .10, .20), anello=(-24, 0, 0), ruota=R(-90)), 12: dict(base=(27, 0, 0), alza=(0, -.20, .0), anello=(30, 0, 0), ruota=R(40)), 16: dict(base=(31, 0, 0), alza=(0, -.21, -.01), anello=(14, 0, 0), ruota=R(90)), 23: dict(base=(12, 0, 0), alza=(0, -.04, .06), ruota=R(40)), 30: {}}),
    'colpito': (24, 20, False, {0: {}, 4: dict(base=(-20, 12, 30), alza=(0, .06, .04), anello=(-26, 0, 0)), 10: dict(base=(10, -8, 10), alza=(0, .03, 0), anello=(20, 0, 0)), 24: {}}),
    'potere': (36, 24, False, {0: {}, 8: dict(base=(0, 0, 0), alza=(0, 0, .05), ruota=R(-60)), 14: dict(base=(0, 0, 110), alza=(0, 0, .24), ruota=R(60), anello=(20, 0, 0)), 20: dict(base=(0, 0, 230), alza=(0, 0, .24), ruota=R(180), anello=(20, 0, 0)), 26: dict(base=(0, 0, 340), alza=(0, 0, 0), ruota=R(290)), 36: dict(base=(0, 0, 360), ruota=R(360))})}
m.finisci(moti, {'*': ('fronte', 220, 420, 60, 60)})
