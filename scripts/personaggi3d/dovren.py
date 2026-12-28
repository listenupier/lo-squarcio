"""Dovren, «Piatto della bilancia»: capo di dogana senza volto. Un giogo d'ottone gli attraversa le spalle come un osso; alle estremita' due piatti che sono mani a coppa, una piena di denti e una di monete; in mezzo al petto un occhio che giudica. python3 dovren.py"""
import cv2
import numpy as np
from creatura import *


def corpo():
    ossa = {'bacino': (None, (0, -.10, -.02)), 'busto': ('bacino', (.0, .0, -.02)), 'giogo': ('busto', (-.01, .27, -.01)), 'palpebraSu': ('busto', (.015, .115, .125)), 'palpebraGiu': ('busto', (.015, .115, .125)), 'occhio': ('busto', (.015, .115, .125)),
        'spallaD': ('giogo', (-.40, .315, .0)), 'gomitoD': ('spallaD', (-.43, .06, -.03)), 'manoD': ('gomitoD', (-.40, -.20, .09)), 'spallaS': ('giogo', (.33, .235, .0)), 'gomitoS': ('spallaS', (.37, -.03, -.03)), 'manoS': ('gomitoS', (.34, -.27, .09))}
    for l, s, w in (('D', -1, .135), ('S', 1, .125)): ossa.update({'anca' + l: ('bacino', (s * w, -.12, -.02)), 'ginocchio' + l: ('anca' + l, (s * (w + .035), -.29, .055)), 'piede' + l: ('ginocchio' + l, (s * (w + .025), -.455, -.02))})
    c = Creatura(ossa, dict(giogo=(-.01, .36, -.01), occhio=(.015, .115, .2), manoD=(-.40, -.28, .10), manoS=(.34, -.35, .10))); g = np.random.default_rng(44)

    def carne(P, S, A, C): return C + (P - C) * (1 + .05 * np.sin(5 * A + 7 * S) + .04 * np.sin(11 * A - 13 * S) + .10 * np.exp(-((A - 1.0) / .5) ** 2 - ((S - .78) / .12) ** 2))[..., None]
    c.metti(tubo([(0, -.20, -.015), (0, -.17, -.015), (0, -.10, -.02), (0, .02, -.02), (0, .12, -.02), (-.015, .21, -.03), (-.035, .29, -.045), (-.055, .345, -.05), (-.06, .375, -.045)], [.05, .13, .185, .170, .205, .225, .175, .10, .02], [.05, .11, .150, .135, .150, .155, .130, .08, .02], n=34, passi=44, q=0, dorso=(0, 0, 1), forma=carne), ['bacino', 'busto'], 5)
    # giogo: un osso d'ottone storto, coi capi nodosi, che entra nella carne
    X = np.linspace(-.44, .37, 11); Y = linea([-.44, -.38, -.2, 0, .2, .32, .37], [.325, .33, .335, .295, .275, .25, .24]); Zg = linea([-.44, -.2, 0, .2, .37], [.0, .02, .045, .02, 0])
    c.metti(tubo([(x, Y(x), Zg(x)) for x in X], [.020, .052, .036, .031, .036, .042, .036, .030, .034, .046, .016], n=16, passi=54, q=1, forma=lambda P, S, A, C: C + (P - C) * (1 + .07 * np.sin(60 * S) * (np.abs(S - .5) < .32) + .05 * np.sin(3 * A + 8 * S))[..., None]), 'giogo')
    for x in (-.40, -.36, .29, .33): c.metti(palla((x, Y(x) + .012, Zg(x) + .028 * np.sign(.5 - (abs(x) * 100 % 2))), (.036, .034, .036), q=1, n=12), 'giogo')
    for x in (-.17, -.09, .08, .16): T = np.linspace(-np.pi, np.pi, 12, endpoint=False); c.metti(tubo([(x + .012 * np.sin(2 * a), Y(x) + .050 * np.cos(a), Zg(x) + .046 * np.sin(a)) for a in np.linspace(-np.pi, np.pi, 14)], .012, n=7, passi=26, q=0), 'giogo') # tendini che lo legano
    # l'ago della bilancia al posto della testa, e le tacche di ottone attorno
    c.metti(tubo([(-.02, .30, .03), (-.025, .37, .025), (-.03, .45, .015), (-.045, .545, .0), (-.05, .60, -.01)], [.050, .030, .017, .011, .001], n=8, passi=22, q=1, forma=lambda P, S, A, C: C + (P - C) * (1 + .5 * np.exp(-((S - .55) / .05) ** 2))[..., None]), 'giogo')
    for k, a in enumerate(np.linspace(-1.05, 1.05, 7)): b = np.array([-.03 + .155 * np.sin(a), .285 + .085 * np.cos(a), -.10]); d = uno([np.sin(a), np.cos(a), -.35]); l = (.06, .13, .08, .15, .05, .12, .07)[k]; c.metti(spina([b - d * .02, b + d * l * .5, b + d * l], [.024, .016, .002], q=1, n=7), 'busto')
    # occhio nella fessura: bulbo, iride, e due palpebre di carne che girano sull'asse x
    o = np.array([.015, .115, .125]); r = .080; T = np.linspace(-np.pi, np.pi, 25)
    def calotta(e0, e1, k, q, dentro, n=9, gira=False, schiaccia=1.): # gusci di sfera: e = elevazione, a = giro attorno a x
        A_ = np.linspace(-1.45, 1.45, 21); return foglio(np.array([[o + r * k * np.array([np.sin(a) * 1.28, np.cos(a) * np.sin(e), np.cos(a) * np.cos(e)]) for a in A_] for e in np.linspace(e0, e1, n)]), q, dentro, gira)
    c.metti(foglio(np.array([[o + r * np.array([np.sin(h) * np.sin(t), np.sin(h) * np.cos(t), np.cos(h)]) for t in T] for h in np.linspace(.001, 1.75, 14)]), 3, (0, 0, .5, 1)), 'occhio')
    for k_, e0, e1, os_ in ((1.10, .62, 2.3, 'palpebraSu'), (1.075, -2.3, -.62, 'palpebraGiu')): c.metti(calotta(e0, e1, k_, 0, (0, 0, 1, 1), 11, False), os_); c.metti(calotta(e0, e1, k_ - .045, 0, (0, 0, 1, 1), 11, True), os_)
    for k in range(9): a = -1.1 + 2.2 * k / 8; e = .62; b = o + r * 1.10 * np.array([np.sin(a) * 1.28, np.cos(a) * np.sin(e), np.cos(a) * np.cos(e)]); c.metti(spina([b, b + [.008 * a, -.008, .022], b + [.016 * a, .004, .040]], [.0068, .005, .0006], q=1, n=5, passi=5), 'palpebraSu') # ciglia d'ottone
    c.metti(tubo([o + [1.42 * r * np.sin(a), 1.12 * r * np.cos(a), .004 - .035 * np.sin(a) ** 2] for a in np.linspace(-np.pi, np.pi, 25)], .021, .024, n=9, passi=44, q=0, dorso=(0, 0, 1)), 'busto')
    # braccia: tendini neri attorno a una catena d'ottone; quello destro e' piu' lungo
    for l, S_, gm, mn, w in (('D', (-.40, .315, 0), (-.43, .06, -.03), (-.40, -.20, .09), 1.12), ('S', (.33, .235, 0), (.37, -.03, -.03), (.34, -.27, .09), 1.)):
        S_, gm, mn = (np.array(v) for v in (S_, gm, mn)); os_ = ['spalla' + l, 'gomito' + l, 'mano' + l]
        c.metti(tubo([S_ + [0, .02, 0], S_ - [0, .04, 0], S_ * .5 + gm * .5, gm, gm * .5 + mn * .5, mn], np.array([.045, .056, .043, .048, .052, .042]) * w, n=16, passi=36, q=0, dorso=(0, 0, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .13 * np.cos(4 * A + 15 * S))[..., None]), os_, 6)
        for k in range(9): # maglie d'ottone affioranti
            t = (k + .5) / 9; p = S_ + (gm - S_) * min(1, 2 * t) + (mn - gm) * max(0, 2 * t - 1); f = 1 if k % 2 else 0; e = np.array([.034 * f, 0, .034 * (1 - f)]) * w + [0, 0, .012]; c.metti(tubo([p + [0, 0, .03 * w] + e * np.cos(a) + np.array([0, .026, 0]) * np.sin(a) for a in np.linspace(-np.pi, np.pi, 11)], .0085 * w, n=6, passi=18, q=1), os_, 6)
        # la mano a coppa: un piatto d'ottone che finisce in sei dita nere
        R = .115 * w; q_ = mn - [0, .02, -.01]; pr = np.array([(.10, .012), (.45, .002), (.80, .030), (1.0, .075), (1.03, .080), (.98, .078), (.78, .042), (.42, .018), (.02, .016)]); pr[:, 1] = pr[:, 1] - .085; T = np.linspace(-np.pi, np.pi, 27); c.metti(foglio(np.array([[q_ + [np.sin(a) * R * x, y * w, np.cos(a) * R * x] for a in T] for x, y in pr]), 1, gira=True), 'mano' + l)
        c.metti(tubo([mn + [0, .02, -.02], mn + [0, -.03, -.075 * w], mn + [0, -.10 * w, -.055 * w]], [.040 * w, .046 * w, .03], n=12, passi=10, q=0), 'mano' + l)
        for k in range(6): a = G * k / 6 + .52; d = np.array([np.sin(a), 0, np.cos(a)]); c.metti(tubo([q_ + d * R * .35 + [0, -.092 * w, 0], q_ + d * R * .95 + [0, -.075 * w, 0], q_ + d * R * 1.26 + [0, .0, 0], q_ + d * R * 1.12 + [0, .065 * w, 0], q_ + d * R * .82 + [0, .098 * w, 0]], np.array([.022, .024, .019, .014, .001]) * w, n=8, passi=16, q=0, dorso=(0, 1, .01)), 'mano' + l)
        for k in range(46 if l == 'D' else 34): # denti a destra, monete a sinistra, a mucchio
            a = G * g.random(); u = R * .80 * np.sqrt(g.random()); h = -.045 + .055 * (1 - (u / R) ** 2) * g.random() ** .6; b = q_ + [np.sin(a) * u, h * w, np.cos(a) * u]
            if l == 'D': d = uno(g.normal(size=3)) * .030; c.metti(spina([b - d * .5, b, b + d], [.0085, .010, .001], q=2, n=5, passi=4), 'mano' + l)
            else:
                nn = uno(g.normal(size=3) * [.6, .3, .6] + [0, 1, 0]); e = uno(np.cross(nn, [1, 0, .1])); f = np.cross(nn, e); T8 = np.linspace(-np.pi, np.pi, 10); c.metti(foglio(np.array([[b + nn * y + (e * np.sin(a_) + f * np.cos(a_)) * x for a_ in T8] for x, y in ((.001, -.003), (.021, -.003), (.021, .003), (.001, .003))]), 3, (.55, 0, 1, 1)), 'mano' + l)
    # gambe: pilastri; la destra e' piu' grossa e fasciata d'ottone
    for l, s, w, k in (('D', -1, .135, 1.18), ('S', 1, .125, 1.)):
        os_ = [f'{n}{l}' for n in ('anca', 'ginocchio', 'piede')]; c.metti(tubo([(s * .06, -.10, -.02), (s * w, -.13, -.02), (s * (w + .02), -.22, .025), (s * (w + .035), -.29, .055), (s * (w + .03), -.38, .01), (s * (w + .025), -.455, -.01), (s * (w + .025), -.485, .015)], np.array([.10, .105, .085, .080, .066, .078, .070]) * k, n=18, passi=30, q=0, dorso=(0, 0, 1), forma=carne), ['bacino'] + os_, 6)
        for j in range(4): a = -.9 + .6 * j; b = np.array([s * (w + .025), -.47, .0]); d = np.array([np.sin(a), 0, np.cos(a)]); c.metti(tubo([b + d * .03, b + d * .085 * k, b + d * .125 * k + [0, -.018, 0]], [.034, .028, .008], n=8, passi=8, q=0), 'piede' + l)
        for y in ((-.36, -.40, -.435) if l == 'D' else (-.41,)): z = float(linea([-.455, -.38, -.29], [-.01, .01, .055])(y)); c.metti(tubo([(s * (w + .028) + .092 * k * np.sin(a), y + .006 * np.sin(3 * a), z + .092 * k * np.cos(a)) for a in np.linspace(-np.pi, np.pi, 17)], .012, .016, n=7, passi=26, q=1), 'ginocchio' + l)
    # sigilli e pesi d'ottone che pendono dai fianchi
    for a, l in ((-1.0, .10), (-.55, .16), (-.1, .12), (.4, .17), (.9, .11), (2.2, .13), (3.1, .17), (4.0, .12)): b = np.array([.188 * np.sin(a), -.09, -.02 + .155 * np.cos(a)]); c.metti(tubo([b, b * [1.05, 1, 1.05] - [0, l * .6, 0], b * [1.05, 1, 1.05] - [0, l, 0]], [.006, .005, .006], n=5, passi=6, q=1), 'bacino'); c.metti(tubo([b * [1.05, 1, 1.05] - [0, l - .004, 0], b * [1.05, 1, 1.05] - [0, l + .006, 0], b * [1.05, 1, 1.05] - [0, l + .045, 0], b * [1.05, 1, 1.05] - [0, l + .050, 0]], [.006, .017, .023, .003], n=9, passi=8, q=1), 'bacino')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((36, 35, 41), 701, .26, .06); g = np.random.default_rng(3); from scipy.spatial import cKDTree; s = g.uniform(0, 1, (260, 2)) * [1, 1]; s = np.r_[s, s + [1, 0], s - [1, 0], s + [0, 1], s - [0, 1]]; d, i = cKDTree(s).query(np.c_[(x + .010 * n[1]).ravel(), (y + .010 * n[2]).ravel()], k=2); k = np.clip((d[:, 1] - d[:, 0]) * 70, 0, 1).reshape(L, L); c = N.rilievo(cv2.GaussianBlur((.35 * k + .22 * n[1]).astype('f4'), (0, 0), 3), c * (.86 + .14 * k)[..., None], 1.5); c = mescola(c, (62, 78, 68), np.clip(n[0] * .7 + n[1] * .6 - .55, 0, 1) * .75); c = mescola(c, (86, 60, 44), np.clip(-n[0] * .6 + n[2] * .5 - .6, 0, 1) * .6) # inchiostro, verderame che cola
    f = I.ferro_nudo(L).astype('f4').mean(2, keepdims=True) * np.array([.66, .53, .30]); m, q = macchie((1, 1, 1), 711, .16, .10); f = N.rilievo(cv2.GaussianBlur((.5 + .10 * q[1] + .08 * q[2]).astype('f4'), (0, 0), 1), f * m, 1.5); f = mescola(f, (58, 92, 78), np.clip(q[0] * .7 + q[1] * .6 - .15, 0, 1) * .85); f = mescola(f, (30, 24, 18), np.clip(-q[0] * .6 + q[1] * .5 - .3, 0, 1) * .8) # ottone ossidato
    e = np.zeros((L, L, 3), 'f4'); b, w = macchie((104, 92, 70), 721, .16, .06); h = x[:, :] # x = dal centro dell'iride verso dietro; y = attorno
    a = (y / .999) * G - np.pi; ox = x * 1.75 # apertura in radianti
    e[:] = b; vene = np.clip(np.sin(a * 13 + 3 * w[1]) * .5 + w[2] * .3 - .15, 0, 1) * np.clip(ox - .62, 0, 1); e = mescola(e, (86, 24, 22), vene * 1.7); ir = np.clip((.60 - ox) * 14, 0, 1); rag = .5 + .5 * np.sin(a * 34 + 2 * w[1]); e = mescola(e, (112, 70, 24), ir); e = e * (1 - .45 * ir * rag)[..., None]; e = mescola(e, (26, 18, 12), np.exp(-((ox - .60) / .05) ** 2)); px, py = ox * np.sin(a), ox * np.cos(a); e = mescola(e, (5, 4, 4), np.clip((1 - (px / .12) ** 2 - (py / .50) ** 2) * 4, 0, 1)) # pupilla a fessura
    mo, z = macchie((112, 92, 52), 731, .22, .14); quadro3 = np.zeros((L, L, 3), 'f4'); me = L // 2; quadro3[:, :me] = cv2.resize(e, (me, L), interpolation=cv2.INTER_AREA); quadro3[:, me:] = mo[:, me:]; return [c, f, osso(741, (162, 144, 108)), quadro3]


if __name__ == '__main__': corpo().scrivi('dovren', quadri(), 2.6)
