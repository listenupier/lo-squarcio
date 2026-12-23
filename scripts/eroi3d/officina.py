"""Officina dei personaggi 3D dello scontro v4. Ogni personaggio è un file (maren.py, lyra.py...) che usa queste forme.
Le due viste dipinte sono trattate come due fotografie prese da telecamere note: così un punto del disegno diventa un punto del corpo,
la veste prende la sagoma dal disegno e la pelle torna esattamente dov'era dipinta.
Uso: python <personaggio>.py <cartella dei disegni> [--prova cartella] [--uscita file.js] [--blend file.blend]
Unità: 1 = 980 pixel, piedi a z=0, guarda verso -y, la sua destra è -x. Serve `pip install bpy pillow` (Python 3.13)."""
import sys, os, math, json, base64, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
QUI = os.path.dirname(os.path.abspath(__file__)); A = sys.argv
opz = lambda n, d=None: A[A.index(n) + 1] if n in A else d
PROVA = opz('--prova'); pi = math.pi; H = 980; ALZO = math.radians(20)
rnd = np.random.default_rng(4)

def _vista(giro):
    g = math.radians(giro); dx = np.array([math.cos(g), -math.sin(g), 0]); v = np.array([math.sin(g), math.cos(g), 0])
    return dx, np.array([v[0] * math.sin(ALZO), v[1] * math.sin(ALZO), math.cos(ALZO)]), -v * math.cos(ALZO) + np.array([0, 0, math.sin(ALZO)])
VISTE = {'fronte': _vista(40), 'retro': _vista(140)}

class Personaggio:
    def __init__(s, nome, asse, terra):
        """asse, terra = {vista: pixel}: dove cadono nel disegno l'asse del corpo e il punto a terra sotto di esso"""
        s.nome, s.asse, s.terra = nome, asse, terra; s.pezzi = []; s.ossa = {}; s.dis = {}
        for v in VISTE:
            im = Image.open(os.path.join(A[1], f'{nome}-{v}.png')).convert('RGBA'); a = np.array(im)[:, :, 3] > 60; y, x = np.where(a)
            im = im.crop((x.min(), y.min(), x.max() + 1, y.max() + 1)); s.dis[v] = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        s.pulito = {v: s.dis[v].copy() for v in VISTE}; s.vuoto = {v: np.zeros((H, s.dis[v].width), bool) for v in VISTE}
    # ---------- dal disegno al corpo e ritorno ----------
    def pixel(s, p, v):
        dx, su, d = VISTE[v]; p = np.asarray(p, float); return s.asse[v] + p @ dx * H, s.terra[v] - p @ su * H, p @ d
    def punto(s, px, py, lato, v='fronte'):
        """punto del corpo che nel disegno cade in (px, py) e sta a `lato` (sua sinistra +)"""
        dx, su, _ = VISTE[v]; a = (px - s.asse[v]) / H; b = (s.terra[v] - py) / H; y = (a - lato * dx[0]) / dx[1]; return np.array([lato, y, (b - lato * su[0] - y * su[1]) / su[2]])
    def quota(s, py, v='fronte'): return (s.terra[v] - py) / H / math.cos(ALZO)
    def _poli(s, v, pol):
        m = Image.new('L', s.dis[v].size); ImageDraw.Draw(m).polygon(pol, fill=255); return m
    def copri(s, v, pol, dx, dy, sfuma=5):
        """toglie dal disegno della veste ciò che ci passa davanti (braccia, bastone), clonando la stoffa a (dx, dy)"""
        m = s._poli(v, pol).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(sfuma)); im = s.pulito[v]; q = Image.new('RGBA', im.size); q.paste(im, (-dx, -dy)); s.pulito[v] = Image.composite(q, im, Image.composite(m, Image.new('L', im.size), q.getchannel('A')))
    def togli(s, v, *pol):
        """parti che non contano per la sagoma della veste"""
        for q in pol: s.vuoto[v] |= np.array(s._poli(v, q)) > 0
    def sagoma(s, quote, piatto=.72, stringi=1.0, limiti={}):
        """sezioni [(cx, cy, z, rx, ry)] della veste alle quote date, dai bordi dei due disegni"""
        M = {}
        for v in VISTE: a = (np.array(s.dis[v])[:, :, 3] > 110) & ~s.vuoto[v]; M[v] = a
        out = []
        for z in quote:
            c, w = {}, {}
            for v in VISTE:
                y = int(np.clip(s.terra[v] - z * math.cos(ALZO) * H, 2, H - 3)); L = []
                for r in range(max(0, y - 6), min(H, y + 7), 3):
                    x = np.where(M[v][r])[0]
                    if len(x): L.append((x.min(), x.max()))
                x0, x1 = np.median(np.array(L), 0) if L else (s.asse[v] - 5, s.asse[v] + 5)
                if (v, 'min') in limiti: x0 = max(x0, limiti[v, 'min'](y))
                if (v, 'max') in limiti: x1 = min(x1, limiti[v, 'max'](y))
                c[v] = ((x0 + x1) / 2 - s.asse[v]) / H; w[v] = (x1 - x0) / 2 / H
            a, b = VISTE['fronte'][0][0], -VISTE['fronte'][0][1]; cy = -(c['fronte'] + c['retro']) / (2 * b); cx = (c['fronte'] - c['retro']) / (2 * a); m = (w['fronte'] + w['retro']) / 2 * stringi
            rx = m / math.hypot(a, b * piatto); out.append((cx, cy, z, rx, rx * piatto))
        k = np.array(out); g = k.copy() # liscia un poco: la sagoma dipinta è frastagliata
        for i in range(1, len(k) - 1): g[i, [0, 1, 3, 4]] = (k[i - 1] + 2 * k[i] + k[i + 1])[[0, 1, 3, 4]] / 4
        return [tuple(q) for q in g]
    # ---------- forme ----------
    def _metti(s, nome, P, F, pesi, uv=None, vista=None): s.pezzi.append(dict(nome=nome, P=np.array(P, float), F=F, pesi=pesi, uv=uv, vista=vista, viso=False))
    def viso(s, mezzo=None, raggio=65, volta=50):
        """l'ultimo pezzo porta il volto: davanti vale solo il disegno com'è, mai il suo specchio (verrebbe una faccia doppia).
        mezzo = [(px, py)]: linea di mezzo del volto dipinto (fronte, naso, bocca, mento), raggio in pixel e gradi di cui il volto è girato
        rispetto a chi guarda: la metà dipinta si stende dal naso all'orecchio e la stessa, allo specchio, fa l'altra"""
        s.pezzi[-1]['viso'] = True; s.pezzi[-1]['mezzo'] = mezzo and (np.array(mezzo, float), raggio, math.radians(volta))
    def veste(s, nome, sez, n, pesi, orlo=0, tappi=(True, True), vista=None, forma=None, apri=None):
        """giri attorno al corpo; la pelle si proietta dai disegni. apri(z) = mezza apertura davanti, in radianti"""
        P, F = [], []; m = n + 1 if apri else n
        for i, (cx, cy, z, rx, ry) in enumerate(sez):
            for j in range(m):
                a = 2 * pi * j / n
                if apri: q = apri(z); a = q + (2 * pi - 2 * q) * j / n
                w = forma(a, z) if forma else 1; P.append((cx + rx * w * math.sin(a), cy - ry * w * math.cos(a), z - (orlo * rnd.random() * (1 + j % 2) if i == 0 else 0)))
        for i in range(len(sez) - 1):
            for j in range(n if apri else n): a, b = i * m + j, i * m + (j + 1) % m; F.append((a, b, b + m, a + m))
        if not apri:
            for t, i in ((0, 0), (1, len(sez) - 1)):
                if tappi[t]:
                    c = len(P); P.append(sez[i][:3])
                    for j in range(n): F.append((c, i * m + j, i * m + (j + 1) % m)[::1 if t else -1])
        s._metti(nome, P, F, pesi, vista=vista)
    def palla(s, nome, c, r, pesi, giri=9, n=14, forma=None, vista=None, giro=None):
        P, F = [], []
        for i in range(giri + 1):
            b = pi * i / giri
            for j in range(n):
                a = 2 * pi * j / n; u = np.array([math.sin(b) * math.sin(a), -math.sin(b) * math.cos(a), math.cos(b)]); q = u * np.array(r) * (forma(u) if forma else 1); P.append(np.array(c) + (giro @ q if giro is not None else q))
        for i in range(giri):
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; F.append((a, a + n, b + n, b))
        s._metti(nome, P, F, pesi, vista=vista)
    def tubo(s, nome, punti, raggi, n, pesi, vista='fronte', pitt=None, schiaccia=1, punta=False):
        """arto o attrezzo: la pelle è la sua striscia nel disegno, stesa sulla metà che si vede e ripetuta allo specchio dietro.
        pitt = [(px, py, mezza larghezza)]: striscia presa da un altro punto del disegno"""
        V = np.array(punti, float); n1 = len(V); raggi = list(raggi) if hasattr(raggi, '__len__') else [raggi] * n1; cam = VISTE[vista][2]; P, F, U = [], [], []
        lung = np.r_[0, np.cumsum(np.linalg.norm(np.diff(V, axis=0), axis=1))]
        if pitt is None: X, Y, _ = s.pixel(V, vista); pitt = [(x, y, r * H) for x, y, r in zip(X, Y, raggi)]; tp = lung / lung[-1]
        else: q = np.array(pitt, float); tp = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; tp = tp / tp[-1]
        for i in range(n1):
            t = V[min(i + 1, n1 - 1)] - V[max(i - 1, 0)]; t /= np.linalg.norm(t); c = cam - t * (cam @ t); c /= np.linalg.norm(c) + 1e-9; l = np.cross(c, t)
            for j in range(n):
                a = 2 * pi * j / n; P.append(V[i] + raggi[i] * (math.cos(a) * c * schiaccia + math.sin(a) * l)); g = (a + pi) % (2 * pi) - pi; u = .5 + g / pi if abs(g) <= pi / 2 else .5 + (pi - abs(g)) * (1 if g > 0 else -1) / pi; U.append((.06 + .88 * u, lung[i] / lung[-1]))
        for i in range(n1 - 1):
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; F.append((a, b, b + n, a + n))
        for i, g in ((0, -1), (n1 - 1, 1)):
            c = len(P); P.append(V[i]); U.append((.5, lung[i] / lung[-1]))
            for j in range(n): F.append((c, i * n + j, i * n + (j + 1) % n)[::g])
        s._metti(nome, P, F, pesi, uv=dict(U=U, vista=vista, pitt=np.array(pitt, float), t=tp, lung=max(8, lung[-1] * H)))
    def lastra(s, nome, orlo, spesso, pesi, vista, lato=None, normale=None):
        """pezzo piatto (lama, falce) dal suo contorno in pixel; orlo = [(px, py)], punti sul piano dato da lato (3D)"""
        n = len(orlo); P = [lato(x, y) for x, y in orlo]; q = np.array(normale) * spesso; P3 = [p + q for p in P] + [p - q for p in P]
        import bpy; import mathutils.geometry as mg; from mathutils import Vector
        tri = mg.tessellate_polygon([[Vector((x, y, 0)) for x, y in orlo]]); F = [tuple(t) for t in tri] + [tuple(k + n for k in t[::-1]) for t in tri] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        X = np.array(orlo, float); s._metti(nome, P3, F, pesi, uv=dict(diretti=np.vstack([X, X]), vista=vista))
    def diretto(s, vista, tinta=1):
        """l'ultimo pezzo prende la pelle dal disegno intero (non ripulito), guardato sempre da quella vista"""
        p = s.pezzi[-1]; x, y, _ = s.pixel(p['P'], vista); p['uv'] = dict(diretti=np.c_[x, y], vista=vista, tinta=tinta)
    def osso(s, nome, padre, a, b): s.ossa[nome] = (padre, tuple(map(float, a)), tuple(map(float, b)))

    # ---------- pelle, scheletro, movimenti, uscita ----------
    def finisci(s, moti, toppa, uscita=None):
        import bpy
        from mathutils import Matrix, Vector, Euler
        USCITA = opz('--uscita', os.path.join(QUI, '..', '..', 'art', 'scontro', f'{s.nome}3d.js')); NOMI = list(s.ossa)
        V, F, K, W = [], [], [], []
        for k, p in enumerate(s.pezzi):
            o = len(V); V += list(p['P'])
            for f in p['F']:
                for j in range(1, len(f) - 1): F.append((o + f[0], o + f[j], o + f[j + 1])); K.append(k)
            W += [p['pesi'](q) for q in p['P']]
        P, T, K = np.array(V), np.array(F), np.array(K); base = np.cumsum([0] + [len(p['P']) for p in s.pezzi])
        N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(N, axis=1); buoni = ar > 1e-10; T, K, N = T[buoni], K[buoni], N[buoni] / ar[buoni][:, None]
        # chi sta davanti in ogni disegno, tra i pezzi che prendono la pelle per proiezione
        dentro = {v: np.asarray(s.dis[v].getchannel('A').filter(ImageFilter.MaxFilter(9))) > 110 for v in VISTE}
        proi = np.array([p['uv'] is None for p in s.pezzi]); ZB = {}
        for v in VISTE:
            w = s.dis[v].width + 2; Z = np.full((H + 2, w), -9., 'f4'); X, Y, D = s.pixel(P, v)
            for t in np.where(proi[K])[0]:
                x, y, d = X[T[t]], Y[T[t]], D[T[t]]; x0, x1, y0, y1 = int(max(0, x.min())), int(min(w - 1, x.max() + 1)), int(max(0, y.min())), int(min(H + 1, y.max() + 1)); q = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
                if abs(q) < 1e-6 or x1 < x0 or y1 < y0: continue
                gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); u = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / q; r = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / q
                ok = (u >= -.001) & (r >= -.001) & (u + r <= 1.001); z = d[0] + u * (d[1] - d[0]) + r * (d[2] - d[0]); q = Z[y0:y1 + 1, x0:x1 + 1]; m = ok & (z > q); q[m] = z[m]
            ZB[v] = Z
        if PROVA:
            from colorsys import hsv_to_rgb
            out = Image.new('RGB', (1500, H + 10), (90, 90, 90))
            for i, v in enumerate(VISTE):
                im = Image.new('RGB', s.dis[v].size, (120, 120, 120)); im.paste(s.pulito[v], (0, 0), s.pulito[v]); im = im.convert('RGBA'); lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay); X, Y, D = s.pixel(P, v)
                for t in np.argsort(D[T].mean(1)):
                    if N[t] @ VISTE[v][2] > 0: c = hsv_to_rgb(K[t] * .37 % 1, .7, .55 + .45 * abs(N[t] @ VISTE[v][2])); d.polygon([(X[q], Y[q]) for q in T[t]], fill=tuple(int(255 * e) for e in c) + (255,))
                out.paste(Image.blend(im, lay, .45).convert('RGB'), (i * 750, 5))
            out.save(f'{PROVA}/{s.nome}_combacia.jpg')
        # atlante: disegno davanti, disegno dietro, strisce degli arti
        LF, LR = s.dis['fronte'].width, s.dis['retro'].width; strisce = []; sx, sy, colw = 0, 0, 0
        def piena(im):
            a = np.asarray(im.convert('RGBA'), 'f4') / 255; al = (a[..., 3:] > .85).astype('f4'); c = a[..., :3] * al
            def allarga(c, m):
                if min(c.shape[:2]) < 4: return c / np.maximum(m, 1e-4)
                h, w = c.shape[0] // 2 * 2, c.shape[1] // 2 * 2; g = lambda z: z[:h, :w].reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3)); sotto = allarga(g(c), g(m)); su = np.repeat(np.repeat(sotto, 2, 0), 2, 1); su = np.pad(su, ((0, c.shape[0] - h), (0, c.shape[1] - w), (0, 0)), 'edge'); return np.where(m > .99, c, c + su * (1 - m))
            return (np.clip(allarga(c, al), 0, 1) * 255).astype('u1')
        def spiana(im, v):
            """la luce la fa il gioco: qui si schiariscono i bui dipinti e si spengono i riflessi del bordo"""
            a = im.astype('f4') / 255; l = a @ np.array([.3, .59, .11], 'f4'); m = (np.asarray(s.dis[v])[:, :, 3] > 200).astype('f4'); sf = lambda q: np.asarray(Image.fromarray((np.clip(q, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(s.luce[0])), 'f4') / 255
            basso = sf(l * m) / np.maximum(sf(m), .02); k = np.clip((s.luce[1] / np.maximum(basso, .02)) ** s.luce[2], .55, 2.1); a = a * k[..., None]; l = a @ np.array([.3, .59, .11], 'f4'); a *= np.where(l > .42, (.42 + (l - .42) * .14) / np.maximum(l, .01), 1)[..., None]
            return (np.clip(a, 0, 1) * 255).astype('u1')
        pieno = {v: spiana(piena(s.dis[v]), v) for v in VISTE}; pul = {v: spiana(piena(s.pulito[v]), v) for v in VISTE}; X0 = LF + LR + 16
        for p in s.pezzi:
            u = p['uv']
            if not u: continue
            if 'diretti' in u:
                q = u['diretti']; m = q.min(0).astype(int) - 3; M = q.max(0).astype(int) + 4; r = np.asarray(Image.fromarray(pieno[u['vista']]).crop((m[0], m[1], M[0], M[1]))); r = (r * u.get('tinta', 1)).astype('u1'); uv = q - m
            else:
                pt, t = u['pitt'], u['t']; w = int(np.clip(2 * pt[:, 2].max(), 8, 150)); h = int(min(H - 4, max(8, np.hypot(*np.diff(pt[:, :2], axis=0).T).sum()))); r = np.zeros((h, w, 3), 'u1'); im = pieno[u['vista']]
                for i in range(h):
                    k = i / (h - 1); c = np.array([np.interp(k, t, pt[:, j]) for j in range(3)]); e = np.array([np.interp(min(1, k + .03), t, pt[:, j]) - np.interp(max(0, k - .03), t, pt[:, j]) for j in range(2)]); e /= np.linalg.norm(e) + 1e-9; lato = np.array([-e[1], e[0]])
                    # verso della striscia: come la vede la telecamera
                    g = (np.arange(w) + .5) / w * 2 - 1; x = np.clip(c[0] - lato[0] * g * c[2], 0, im.shape[1] - 1).astype(int); y = np.clip(c[1] - lato[1] * g * c[2], 0, H - 1).astype(int); r[i] = im[y, x]
                q = np.array(u['U']); uv = np.c_[q[:, 0] * w, q[:, 1] * (h - 1)]
            if sy + r.shape[0] + 4 > H: sx += colw + 6; sy = 0; colw = 0
            strisce.append((X0 + sx, sy, r)); p['at'] = uv + np.array([X0 + sx, sy]); sy += r.shape[0] + 4; colw = max(colw, r.shape[1])
        TW, TH = X0 + sx + colw + 4, H; at = np.zeros((TH, TW, 3), 'u1'); at[:, :LF] = pul['fronte']; at[:, LF + 8:LF + 8 + LR] = pul['retro']
        for x, y, r in strisce: at[y:y + r.shape[0], x:x + r.shape[1]] = r
        im = Image.fromarray(at).resize((TW * 700 // TH, 700), Image.LANCZOS); buf = io.BytesIO(); im.save(buf, 'WEBP', quality=84); atl = buf.getvalue()
        if PROVA: im.save(f'{PROVA}/{s.nome}_atlante.jpg')
        UV = np.zeros((len(T), 3, 2)); SP = np.array([-1, 1, 1]); conto = {}
        for t in range(len(T)):
            p = s.pezzi[K[t]]
            if p['uv']: UV[t] = p['at'][T[t] - base[K[t]]]; continue
            Q = P[T[t]]; best = (.05, None); cima = p['viso'] and N[t][2] > .7
            if p.get('mezzo') and not cima:
                me, rg, vo = p['mezzo']; q = Q - p['P'].mean(0) * [1, 1, 0]; fi = np.arctan2(np.abs(q[:, 0]), -q[:, 1]) * 1.35
                if fi.mean() < 1.75:
                    _, y, _ = s.pixel(np.c_[-np.abs(q[:, 0]), q[:, 1:]] + p['P'].mean(0) * [1, 1, 0], 'fronte'); x = np.interp(y, me[:, 1], me[:, 0]) - rg * (math.sin(vo) - np.sin(vo - fi)); UV[t] = np.c_[x, y]; continue
            for v in () if cima else VISTE:
                for sp in (False, True):
                    if p['vista'] and (v, sp) not in p['vista']: continue
                    q, n = (Q * SP, N[t] * SP) if sp else (Q, N[t]); c = float(n @ VISTE[v][2]) * (.55 if sp else 1) * (1.1 if v == 'fronte' else 1)
                    if p['vista']: c = max(c, .06)
                    if p['viso'] and v == 'fronte' and not sp and c > .13: c = 3 + c
                    if c < best[0]: continue
                    x, y, d = s.pixel(np.vstack([q, q.mean(0)]), v); vis = 0
                    for a, b, e in zip(x, y, d):
                        if 0 <= a < s.dis[v].width and 0 <= b < H and ZB[v][int(b), int(a)] - e < .035 and dentro[v][int(b), int(a)]: vis += 1
                    c *= (vis / 4) ** 2
                    if c > best[0]: best = (c, (v, sp, x[:3], y[:3]))
            conto[best[1][:2] if best[1] else 'toppa'] = conto.get(best[1][:2] if best[1] else 'toppa', 0) + 1
            if best[1]: v, sp, x, y = best[1]
            else:
                v, cx, cy, mx, my = toppa.get(p['nome'], toppa['*']); w = lambda q, m: np.abs((q / (2 * m)) % 2 - 1) * 2 * m - m; an = np.unwrap(np.arctan2(Q[:, 0], Q[:, 1])); x, y = (cx + w(Q[:, 0] * 800, mx), cy + w(Q[:, 1] * 800, my)) if cima else (cx + w(an * 120, mx), cy + w(-Q[:, 2] * 800, my))
            UV[t] = np.c_[np.clip(x, 1, s.dis[v].width - 2) + (LF + 8 if v == 'retro' else 0), np.clip(y, 1, H - 2)]
        print(s.nome, 'pelle:', conto)
        # scheletro
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ad = bpy.data.armatures.new('ossa'); arm = bpy.data.objects.new('ossa', ad); sc.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
        for n, (su, a, b) in s.ossa.items():
            e = ad.edit_bones.new(n); e.head, e.tail = a, b
            if su: e.parent = ad.edit_bones[su]
        bpy.ops.object.mode_set(mode='POSE'); RIP = {n: ad.bones[n].matrix_local.copy() for n in NOMI}
        def posa(f, q):
            """q: osso -> gradi attorno agli assi del corpo (x: + = si china in avanti, un arto + = va indietro; z: + = la destra viene avanti); 'alza' = spostamento del bacino; 'osso*' = grandezza"""
            q = dict(q); q['testa'] = tuple(a + b for a, b in zip(q.get('testa', (0, 0, 0)), s.capo))
            for L in 'DS': # mano portata in un punto: spalla e gomito si piegano da soli
                if 'presa' + L not in q: continue
                dove, arma, gomito = (list(q['presa' + L]) + [None, None])[:3]; S, G, M = (Vector(s.ossa[o + L][1]) for o in ('braccio', 'avamb', 'mano')); a, b = (G - S).length, (M - G).length
                t = Vector(dove) * (a + b); t = t * min(1, .985 * (a + b) / t.length); t = t * max(1, 1.02 * abs(a - b) / t.length); u = t.normalized(); d = t.length; k = (a * a + d * d - b * b) / (2 * d)
                g = Vector(gomito or ((-1 if L == 'D' else 1) * .7, .45, -.6)); g = (g - u * g.dot(u)).normalized(); G2 = u * k + g * math.sqrt(max(0, a * a - k * k))
                R1 = (G - S).rotation_difference(G2); R2 = (R1 @ (M - G)).rotation_difference(t - G2) @ R1; R3 = R2
                if arma: R3 = (R2 @ Vector(s.arma[L])).rotation_difference(Vector(arma)) @ R2
                for n, w in (('braccio', R1), ('avamb', R1.inverted() @ R2), ('mano', R2.inverted() @ R3)): q[n + L] = w
            for n in NOMI:
                pb = arm.pose.bones[n]; pb.rotation_mode = 'QUATERNION'; r = RIP[n].to_3x3(); w = q.get(n, (0, 0, 0)); w = Euler([math.radians(c) for c in w]).to_matrix() if isinstance(w, tuple) else w.to_matrix(); nuova = (r.inverted() @ w @ r).to_quaternion(); nuova.make_compatible(pb.rotation_quaternion); pb.rotation_quaternion = nuova; pb.keyframe_insert('rotation_quaternion', frame=f)
                if n == NOMI[0]: pb.location = r.inverted() @ Vector(q.get('alza', (0, 0, 0))); pb.keyframe_insert('location', frame=f)
                if n in s.grandezze: k = q.get(n + '*', s.grandezze[n]); pb.scale = (k, k, k); pb.keyframe_insert('scale', frame=f)
        C4 = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1))); arm.animation_data_create(); mo, dati, o = {}, [], 0 # Blender (z in alto) -> gioco (y in alto)
        for nome, (lungo, campioni, gira, chiavi) in moti.items():
            act = bpy.data.actions.new(nome); act.use_fake_user = True; arm.animation_data.action = act
            for n in NOMI: arm.pose.bones[n].rotation_quaternion = (1, 0, 0, 0)
            for f, q in chiavi.items(): posa(f, q)
            m = campioni if gira else campioni + 1; mo[nome] = dict(da=o, n=m, gira=gira); o += m
            for i in range(m):
                x = lungo * i / campioni; sc.frame_set(int(x), subframe=x % 1); bpy.context.view_layer.update()
                for n in NOMI: D = C4 @ arm.pose.bones[n].matrix @ RIP[n].inverted() @ C4.inverted(); dati += [D[r][c] for r in range(3) for c in range(4)]
        mat = np.array(dati, 'f4')
        NV = np.zeros_like(P); g = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
        for i in range(3): np.add.at(NV, T[:, i], g)
        NV /= np.linalg.norm(NV, axis=1)[:, None] + 1e-12; vis, ind = {}, []
        for t in range(len(T)):
            for j in range(3): ch = (int(T[t, j]), round(UV[t, j, 0]), round(UV[t, j, 1])); ind.append(vis.setdefault(ch, len(vis)))
        ch = list(vis); iv = np.array([c[0] for c in ch]); uv = np.array([[c[1] / TW, 1 - c[2] / TH] for c in ch]); gioco = lambda q: np.c_[q[:, 0], q[:, 2], -q[:, 1]]; pesi, quali = np.zeros((len(ch), 3), 'u1'), np.zeros((len(ch), 3), 'u1')
        for i, v0 in enumerate(iv):
            w = sorted(W[v0].items(), key=lambda q: -q[1])[:3]; tot = sum(q[1] for q in w) or 1
            for j, (n, q) in enumerate(w): quali[i, j] = NOMI.index(n); pesi[i, j] = round(255 * max(0, q) / tot)
            pesi[i, 0] = 255 - int(pesi[i, 1]) - int(pesi[i, 2])
        b64 = lambda q: base64.b64encode(q.tobytes() if hasattr(q, 'tobytes') else q).decode()
        esce = dict(v=len(ch), i=len(ind), ossa=len(NOMI), alto=float(P[:, 2].max()), moti=mo, pos=b64((gioco(P[iv]) * 20000).round().astype('<i2')), nor=b64((gioco(NV[iv]) * 127).round().astype('i1')), uv=b64((uv * 65535).round().astype('<u2')), quali=b64(quali), pesi=b64(pesi), ind=b64(np.array(ind, '<u2')), mat=b64((mat * 8000).round().clip(-32767, 32767).astype('<i2')), pelle='data:image/webp;base64,' + base64.b64encode(atl).decode())
        with open(USCITA, 'w') as h: h.write(f'/* {s.nome} in 3D, generato da scripts/eroi3d/{s.nome}.py (non modificare a mano) */\n(function(r){{(r.SQ_EROI3D_DATI=r.SQ_EROI3D_DATI||{{}}).{s.nome}=' + json.dumps(esce, separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
        print('vertici', len(ch), 'triangoli', len(ind) // 3, 'fotogrammi', o, 'KB', os.path.getsize(USCITA) // 1024)
        if '--blend' in A: bpy.ops.wm.save_as_mainfile(filepath=opz('--blend'))
    grandezze = {}   # ossa che cambiano grandezza (un'arma che esce dal fodero): nome -> grandezza a riposo
    luce = (38, .27, .6) # sfocatura, chiarezza media voluta, quanto si spiana
    capo = (0, 0, 0) # raddrizza la testa dipinta voltata o all'insù, in ogni posa
    arma = {}        # verso dell'arma impugnata a riposo, per mano

# ---------- pesi e pose comuni ----------
fisso = lambda o: (lambda p: {o: 1})
def morbido(k): k = min(1, max(0, k)); return k * k * (3 - 2 * k)
def sfuma(sotto, sopra, z0, z1): return lambda p: (lambda k: {sotto: 1 - k, sopra: k})(morbido((p[2] - z0) / (z1 - z0)))
def pesi_veste(vita, anca, orlo, spalla, manto=.0, braccia=.25, gambe=.75):
    """veste lunga: in alto segue il busto (e un poco le braccia), in basso si apre con le cosce, dietro sventola col manto"""
    def f(p):
        su = morbido((p[2] - anca) / (vita - anca)); giu = morbido((anca - p[2]) / (anca - orlo)) * gambe; d = morbido(.5 - p[0] / .14); w = {'busto': su, 'bacino': (1 - su) * (1 - giu), 'cosciaD': giu * d, 'cosciaS': giu * (1 - d)}
        if manto and p[1] > 0: m = manto * morbido(p[1] / .1) * morbido((spalla - p[2]) / (spalla - orlo)); w = {k: q * (1 - m) for k, q in w.items()}; w['manto'] = m
        b = braccia * morbido((abs(p[0]) - .08) / .1) * morbido((p[2] - vita) / .1) * morbido((spalla + .05 - p[2]) / .06)
        if b: w = {k: q * (1 - b) for k, q in w.items()}; w['braccio' + ('D' if p[0] < 0 else 'S')] = b
        return w
    return f
gemello = lambda n: n[:-1] + ('S' if n[-1] == 'D' else 'D') if n[-1] in 'DS' else n
specchio = lambda q: {gemello(n): ((v[0], -v[1], -v[2]) if n != 'alza' else (-v[0], v[1], v[2])) for n, v in q.items()}
def corpo(p, anca, collo, testa, spalle, gomiti, polsi, dita, ginocchio, vita=None, bacino_y=0.0, gambe_x=.055, manto=None):
    """ossa di un corpo umano: tuple (destra, sinistra) per spalle, gomiti, polsi, dita"""
    vita = vita or anca + .10; y = bacino_y; p.osso('bacino', None, (0, y, anca), (0, y, vita)); p.osso('busto', 'bacino', (0, y, vita), collo); p.osso('testa', 'busto', collo, testa)
    p.osso('manto', 'busto', manto or (0, .07, collo[2] - .05), ((manto or (0, .07, 0))[0], .12, anca - .1))
    for i, L in enumerate('DS'):
        s = -1 if L == 'D' else 1; p.osso('braccio' + L, 'busto', spalle[i], gomiti[i]); p.osso('avamb' + L, 'braccio' + L, gomiti[i], polsi[i]); p.osso('mano' + L, 'avamb' + L, polsi[i], dita[i])
        p.osso('coscia' + L, 'bacino', (s * gambe_x, y, anca - .02), (s * gambe_x, y - .012, ginocchio)); p.osso('gamba' + L, 'coscia' + L, (s * gambe_x, y - .012, ginocchio), (s * gambe_x, y + .01, .03))
def camminata(lungo=1., braccia=1., china=4, testa=-10):
    passo = dict(alza=(0, 0, -.012 * lungo), bacino=(china, 0, -6), busto=(2, 2, 10), testa=(testa, 0, -4), cosciaD=(24 * lungo, 0, 0), gambaD=(20, 0, 0), cosciaS=(-30 * lungo, 0, 0), gambaS=(6, 0, 0), braccioD=(-24 * braccia, 2, 0), avambD=(-14 * braccia, 0, 0), braccioS=(24 * braccia, -2, 0), avambS=(-6 * braccia, 0, 0), manto=(9, 0, 0))
    mezzo = dict(alza=(0, 0, .012), bacino=(china, 2, 0), busto=(3, -3, 0), testa=(testa, 1, 0), cosciaD=(-14, 0, 0), gambaD=(46 * lungo, 0, 0), cosciaS=(-2, 0, 0), gambaS=(3, 0, 0), braccioD=(0, 2, 0), avambD=(-10 * braccia, 0, 0), braccioS=(0, -2, 0), avambS=(-8 * braccia, 0, 0), manto=(4, 0, 0))
    return passo, mezzo, specchio(passo), specchio(mezzo)

def moti_umano(stile='fendente', mano='D', lungo=1., testa=-6, impugna=False, guardia=None, china=1.):
    """riposo, camminata, attacco, colpo subito e potere per un corpo umano. Le mani si danno in lunghezze di braccio dalla spalla.
    stile: fendente (arma dall'alto), stoccata (affondo di punta), bastone (spazza e spinge). impugna: le mani restano dove sono dipinte"""
    s = -1 if mano == 'D' else 1; altra = gemello('x' + mano)[-1]; P, Q = 'presa' + mano, 'presa' + altra
    F = dict(testa=(testa, 0, 0)); piu = lambda **k: {**F, **k}; fermi = lambda a: {k: v for k, v in a.items() if not (impugna and k.startswith(('braccio', 'avamb')) and (impugna is True or k[-1] == impugna))}
    v = lambda x, y, z: (-s * x, y, z)   # x + = verso il centro del corpo
    passi = [fermi(q) for q in camminata(lungo, testa=testa)]; z = lambda *a: (a[0], s * -a[1], s * -a[2])
    if stile == 'fendente': su, giu, fine = (v(-.30, .12, .72), v(-.15, .45, .85)), (v(.30, -.86, .05), v(.1, -.85, -.35)), (v(.45, -.72, -.45), v(.25, -.6, -.75))
    elif stile == 'stoccata': su, giu, fine = (v(-.35, .30, -.10), v(0, -1, .1)), (v(.30, -.93, .06), v(.1, -1, .02)), (v(.28, -.92, .04), v(.1, -1, 0))
    else: su, giu, fine = (v(-.15, -.05, .62), v(-.45, .35, .85)), (v(.2, -.88, .25), v(.25, -.62, .72)), (v(.28, -.88, .12), v(.45, -.68, .5))
    alza = (v(-.12, -.42, .80), v(0, -.15, 1)); w = dict(cosciaD=(18, 0, 0), cosciaS=(-18, 0, 0)) if mano == 'D' else dict(cosciaD=(-18, 0, 0), cosciaS=(18, 0, 0)); av, die = 'coscia' + mano, 'coscia' + altra
    return {'riposo': (96, 20, True, {0: F, 24: piu(alza=(0, 0, .003), busto=(-3, 0, 1), testa=(testa + 2, 0, -5), manto=(3, 0, 0)), 48: piu(alza=(.005, 0, -.003), busto=(0, 1.2, 0), testa=(testa, 0, -8)), 72: piu(alza=(.003, 0, .003), busto=(-3, .6, -1), testa=(testa + 2, 0, 6), manto=(3, 0, 0)), 96: F}),
        'cammina': (24, 16, True, {0: passi[0], 6: passi[1], 12: passi[2], 18: passi[3], 24: passi[0]}),
        'attacca': (30, 30, False, {0: F, 8: piu(alza=(0, .03, -.01), bacino=z(-3, 0, -8), busto=z(-9, 0, -20), testa=z(-2, 0, 22), manto=(-6, 0, 0), **{P: su, Q: ((s * -.15, -.72, -.2),), av: (14, 0, 0), die: (-16, 0, 0)}),
            12: piu(alza=(0, -.05, -.02), bacino=z(5, 0, 9), busto=z(13 * china, 0, 20), testa=z(-14, 0, -20), manto=(22, 0, 0), **{P: giu, Q: ((s * .45, .30, -.62),), av: (-24, 0, 0), 'gamba' + mano: (20, 0, 0), die: (13, 0, 0)}),
            16: piu(alza=(0, -.048, -.022), bacino=z(6, 0, 11), busto=z(16 * china, 0, 25), testa=z(-16, 0, -24), manto=(8, 0, 0), **{P: fine, Q: ((s * .48, .34, -.58),), av: (-25, 0, 0), 'gamba' + mano: (21, 0, 0), die: (13, 0, 0)}), 30: F}),
        'colpito': (24, 20, False, {0: F, 4: piu(alza=(0, .045, -.015), bacino=(-6, 0, 8), busto=(-15, 5, 12), testa=(-4, 6, 10), braccioD=(-20, 24, 0), braccioS=(-26, -28, 0), cosciaD=(12, 0, 0), cosciaS=(-16, 0, 0), manto=(-10, 0, 0)), 10: piu(alza=(0, .025, -.03), busto=(14, 2, 5), testa=(8, 0, 4), braccioD=(-8, 6, 0), braccioS=(-10, -6, 0), cosciaD=(-6, 0, 0), gambaD=(14, 0, 0), cosciaS=(-10, 0, 0), gambaS=(16, 0, 0), manto=(12, 0, 0)), 24: F}),
        'potere': (36, 24, False, {0: F, 8: piu(alza=(0, 0, -.03), busto=(13, 0, 0), testa=(6, 0, 0), **{P: (v(.25, -.55, -.25), v(0, -.3, 1)), Q: (( s * -.25, -.55, -.35),)}), 16: piu(alza=(0, .01, .008), busto=(-9, 0, 0), testa=(testa - 10, 0, 0), manto=(-8, 0, 0), **{P: alza, Q: ((s * .55, -.45, .45),)}), 25: piu(alza=(0, .01, .006), busto=(-8, 0, 0), testa=(testa - 8, 0, 0), manto=(-3, 0, 0), **{P: alza, Q: ((s * .55, -.47, .42),)}), 36: F})}
