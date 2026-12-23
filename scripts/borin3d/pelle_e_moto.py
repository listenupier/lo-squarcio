"""Seconda metà di fai_borin.py (che la esegue): pelle dai disegni, scheletro, animazioni, uscita per il gioco."""
# spostamenti in pixel, dove un pezzo del modello non cade esattamente sul suo disegno
SPOSTA = {('nodo', 'fronte'): (-34, 36), ('manoD', 'fronte'): (-20, -20), ('manico', 'fronte'): (-22, -18), ('stivaleD', 'fronte'): (12, 6), ('stivaleS', 'fronte'): (-22, 22), ('stivaleD', 'retro'): (-22, -6)}
# toppe per ciò che nessun disegno vede: (vista, centro x, y, mezza larghezza, mezza altezza)
TOPPE = {'ferro': ('retro', 215, 645, 90, 22), 'pelo': ('retro', 250, 330, 120, 70), 'panno': ('retro', 270, 745, 70, 22), 'cuoio': ('fronte', 300, 940, 30, 14), 'pelle': ('fronte', 508, 606, 12, 18),
         'capelli': ('retro', 290, 75, 40, 30), 'barba': ('fronte', 392, 270, 26, 50), 'legno': ('fronte', 205, 722, 14, 8), 'acciaio': ('fronte', 205, 850, 14, 14)}
nomi = [p[0] for p in PEZZI]; materie = [p[3] for p in PEZZI]
base = np.cumsum([0] + [len(p[1]) for p in PEZZI])
gemello = lambda n: n[:-1] + ('S' if n[-1] == 'D' else 'D') if n[-1] in 'DS' else n
SP = np.array([-1, 1, 1]); G3 = P[T].mean(1)
# l'ascia dipinta copre gonna e gambe: chi non è l'ascia non prende pittura da lì
ASCIA = {'fronte': [(0, 560), (60, 560), (185, 655), (305, 735), (305, 790), (245, 912), (128, 850), (172, 800), (60, 660)], 'retro': [(350, 600), (400, 600), (595, 700), (595, 895), (448, 840), (500, 770), (360, 655)]}
def dentro(x, y, pol):
    r = False
    for (a, b), (c, d) in zip(pol, pol[1:] + pol[:1]):
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: r = not r
    return r
# la pelliccia si prende intera: ogni punto cade nella zona di pelo del disegno, e chi ne esce viene riportato dentro
PELO = {'fronte': [(18, 470), (22, 330), (60, 215), (110, 160), (190, 165), (240, 215), (295, 300), (215, 365), (110, 395), (40, 450)], 'retro': [(14, 370), (30, 270), (75, 190), (160, 185), (250, 212), (360, 205), (425, 200), (470, 260), (468, 365), (380, 385), (330, 440), (255, 495), (170, 485), (90, 425)]}
CENTRO = {'fronte': (135, 280), 'retro': (250, 320)}
def nel_pelo(x, y, v):
    cx, cy = CENTRO[v]; X, Y = [], []
    for a, b in zip(x, y):
        k = 1.
        while k > .05 and not dentro(cx + (a - cx) * k, cy + (b - cy) * k, PELO[v]): k -= .02
        X.append(cx + (a - cx) * k); Y.append(cy + (b - cy) * k)
    return np.array(X), np.array(Y)
def guarda(k, Q, n, v):
    """quanto bene la vista v vede il triangolo Q del pezzo k: 0 = per niente"""
    s = float(n @ VISTE[v][2])
    if s < .12: return 0
    p = np.vstack([Q, Q.mean(0)]); x, y, d = pixel(p, v); Z, I = ZB[v]; buoni = 0
    for a, b, c in zip(x, y, d):
        i, j = int(b), int(a)
        if not (0 <= i < H and 0 <= j < DIS[v].width): continue
        if dentro(a, b, ASCIA[v]) and nomi[k] not in ('manico', 'lama', 'manoD', 'manicaD'): return 0
        t = I[i, j]
        if t >= 0 and (Z[i, j] - c < .03 or nomi[K[t]] == nomi[k]): buoni += 1
    return s * (buoni / 4) ** 2 if buoni >= 2 else 0
UV = np.zeros((len(T), 3, 2)); conto = {}
LARG = DIS['fronte'].width + 8; TW, TH = LARG + DIS['retro'].width, H
def scrivi(t, x, y, v, k, spec=False):
    dx, dy = SPOSTA.get((gemello(nomi[k]) if spec else nomi[k], v), (0, 0)); w = DIS[v].width
    UV[t] = np.c_[np.clip(x + dx, 2, w - 3) + (LARG if v == 'retro' else 0), np.clip(y + dy, 2, H - 3)]
for t in range(len(T)):
    k = K[t]; Q = P[T[t]]; n = N[t]
    if nomi[k] == 'lama': # la lama è piatta: si stende il suo disegno sopra tutte e due le facce
        o = np.array((-.246, -.270, .247)); a = (Q - o) @ np.array((0, -.906, -.42)) ; b = (Q - o) @ (np.array((0, .42, -.906)) / np.hypot(.42, .906))
        M3 = np.linalg.solve(np.array([[-.098, .150, 1], [.050, .152, 1], [0, -.024, 1]]), np.array([[146, 838], [234, 893], [283, 752]])); q = np.c_[a, b, np.ones(3)] @ M3
        scrivi(t, q[:, 0], q[:, 1], 'fronte', k); continue
    if materie[k] == 'pelo':
        g = G3[t]; dietro = g[1] > -.03 - .25 * max(0, -g[0]); v = 'retro' if dietro else 'fronte'; spec = not dietro and g[0] > 0
        x, y, _ = pixel(Q * SP if spec else Q, v); x, y = nel_pelo(x, y, v); UV[t] = np.c_[x + (LARG if v == 'retro' else 0), y]; conto['pelo'] = conto.get('pelo', 0) + 1; continue
    meglio = (0.02, None)
    for v in VISTE:
        for spec in (False, True):
            q, m = (Q * SP, n * SP) if spec else (Q, n); s = guarda(nomi.index(gemello(nomi[k])) if spec else k, q, m, v) * (.8 if spec else 1) * (1.15 if v == 'fronte' else 1)
            if s > meglio[0]: meglio = (s, (v, spec, q))
    conto[meglio[1][:2] if meglio[1] else 'toppa'] = conto.get(meglio[1][:2] if meglio[1] else 'toppa', 0) + 1
    if meglio[1]:
        v, spec, q = meglio[1]; x, y, _ = pixel(q, v); scrivi(t, x, y, v, k, spec)
    else:
        # toppa continua: si srotola attorno al corpo e rimbalza ai bordi della toppa
        v, cx, cy, mx, my = TOPPE[materie[k]]; c = P[base[k]:base[k + 1]].mean(0); an = np.unwrap(np.arctan2(Q[:, 0] - c[0], Q[:, 1] - c[1])); piega = lambda w, m: np.abs((w / (2 * m)) % 2 - 1) * 2 * m - m
        raggio = np.hypot(Q[:, 0] - c[0], Q[:, 1] - c[1]).mean(); scrivi(t, cx + piega(an * raggio * 800, mx), cy + piega(-Q[:, 2] * 800, my), v, k)
print('pelle:', conto)

# ---------- atlante: i due disegni affiancati, col colore allargato oltre il bordo ----------
at = Image.new('RGBA', (TW, TH)); at.paste(DIS['fronte'], (0, 0)); at.paste(DIS['retro'], (LARG, 0))
a = np.asarray(at, 'f4') / 255; al = (a[..., 3:] > .85).astype('f4'); col = a[..., :3] * al
def allarga(c, m):
    if min(c.shape[:2]) < 4: return c / np.maximum(m, 1e-4)
    h, w = c.shape[0] // 2 * 2, c.shape[1] // 2 * 2; g = lambda z: z[:h, :w].reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3)); sotto = allarga(g(c), g(m))
    su = np.repeat(np.repeat(sotto, 2, 0), 2, 1); su = np.pad(su, ((0, c.shape[0] - h), (0, c.shape[1] - w), (0, 0)), 'edge'); return np.where(m > .99, c, c + su * (1 - m))
piena = np.clip(allarga(col, al), 0, 1); lume = np.array([.3, .59, .11], 'f4')
# la luce la fa il gioco: si schiariscono i bui dipinti e si spengono i riflessi del bordo (come in eroi3d/officina.py)
def sfoca(q): return np.asarray(Image.fromarray((np.clip(q, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(38 * TH // 980)), 'f4') / 255
basso = sfoca((piena @ lume) * al[..., 0]) / np.maximum(sfoca(al[..., 0]), .02); piena = piena * np.clip((.29 / np.maximum(basso, .02)) ** .6, .55, 2.1)[..., None]
l = piena @ lume; piena = piena * np.where(l > .42, (.42 + (l - .42) * .3) / np.maximum(l, .01), 1)[..., None]
at = Image.fromarray((np.clip(piena, 0, 1) * 255).astype('u1')).resize((TW * 720 // TH, 720), Image.LANCZOS); buf = io.BytesIO(); at.save(buf, 'WEBP', quality=84); atl = buf.getvalue()

# ---------- scheletro ----------
ad = bpy.data.armatures.new('ossa'); arm = bpy.data.objects.new('ossa', ad); sc.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (su, a, b) in OSSA.items():
    e = ad.edit_bones.new(n); e.head, e.tail = a, b
    if su: e.parent = ad.edit_bones[su]
bpy.ops.object.mode_set(mode='POSE'); ob.parent = arm; ob.modifiers.new('ossa', 'ARMATURE').object = arm
RIP = {n: ad.bones[n].matrix_local.copy() for n in NOMI}
def posa(f, q):
    """q: osso -> gradi attorno agli assi del corpo (x: + = si china in avanti, un arto + = va indietro; z: + = la destra viene avanti); 'alza' = spostamento del bacino"""
    for n in NOMI:
        pb = arm.pose.bones[n]; pb.rotation_mode = 'QUATERNION'; r = RIP[n].to_3x3(); w = Euler([math.radians(c) for c in q.get(n, (0, 0, 0))]).to_matrix(); m = r.inverted() @ w @ r; nuova = m.to_quaternion()
        nuova.make_compatible(pb.rotation_quaternion); pb.rotation_quaternion = nuova; pb.keyframe_insert('rotation_quaternion', frame=f)
        if n == 'bacino': pb.location = r.inverted() @ Vector(q.get('alza', (0, 0, 0))); pb.keyframe_insert('location', frame=f)
specchio = lambda q: {(gemello(n) if n[-1] in 'DS' else n): ((v[0], -v[1], -v[2]) if n != 'alza' else (-v[0], v[1], v[2])) for n, v in q.items()}
FERMO = dict(busto=(-2, 0, 0), testa=(-15, 0, 0), braccioD=(-4, 4, 0), braccioS=(-4, -4, 0), avambD=(-10, 0, 0), avambS=(-14, 0, 0), cosciaD=(-3, 3, 0), cosciaS=(3, -3, 0), manoD=(0, 0, 0))
piu = lambda **k: {**FERMO, **k}
passo = dict(alza=(0, 0, -.016), bacino=(4, 0, -7), busto=(3, 3, 12), testa=(-17, 0, -5), cosciaD=(26, 0, 0), gambaD=(22, 0, 0), cosciaS=(-34, 0, 0), gambaS=(6, 0, 0), braccioD=(-30, 6, 0), avambD=(-22, 0, 0), braccioS=(28, -6, 0), avambS=(-10, 0, 0), manto=(8, 0, 0), barba=(-4, 0, 4))
mezzo = dict(alza=(0, 0, .014), bacino=(4, 3, 0), busto=(4, -4, 0), testa=(-17, 1, 0), cosciaD=(-16, 0, 0), gambaD=(52, 0, 0), cosciaS=(-2, 0, 0), gambaS=(3, 0, 0), braccioD=(0, 6, 0), avambD=(-18, 0, 0), braccioS=(0, -6, 0), avambS=(-14, 0, 0), manto=(3, 0, 0), barba=(3, 0, 0))
ap, am = specchio(passo), specchio(mezzo)
MOTI = {
    'riposo': (96, 24, True, {0: FERMO, 26: piu(alza=(0, 0, .004), busto=(-5, 0, 1), testa=(-13, 0, -5), braccioD=(-3, 8, 0), braccioS=(-3, -8, 0), manto=(3, 0, 0), barba=(2, 0, 0)), 48: piu(alza=(.006, 0, -.004), busto=(-1.5, 1.5, 0), testa=(-15, 0, -9), barba=(-1, 0, 0)), 74: piu(alza=(.004, 0, .004), busto=(-5, 1, -1), testa=(-13, 0, 7), braccioD=(-3, 8, 0), braccioS=(-3, -8, 0), manto=(3, 0, 0), barba=(2, 0, 0)), 96: FERMO}),
    'cammina': (24, 16, True, {0: passo, 6: mezzo, 12: ap, 18: am, 24: passo}),
    'attacca': (30, 30, False, {0: FERMO, 8: piu(alza=(0, .035, -.012), bacino=(-5, 0, -14), busto=(-13, 0, -26), testa=(-6, 0, 30), braccioD=(-158, 18, 0), avambD=(-52, 0, 0), manoD=(-20, 0, 0), braccioS=(-46, -16, 0), avambS=(-44, 0, 0), cosciaD=(18, 5, 0), gambaD=(8, 0, 0), cosciaS=(-20, -4, 0), gambaS=(12, 0, 0), manto=(-6, 0, 0), barba=(-6, 0, 0)),
        12: piu(alza=(0, -.055, -.034), bacino=(5, 0, 14), busto=(15, 0, 24), testa=(-20, 0, -26), braccioD=(-74, -6, 0), avambD=(-6, 0, 0), manoD=(38, 0, 0), braccioS=(34, -14, 0), avambS=(-26, 0, 0), cosciaD=(-40, 4, 0), gambaD=(34, 0, 0), cosciaS=(20, -4, 0), gambaS=(14, 0, 0), manto=(26, 0, 0), barba=(-12, 0, 0)),
        16: piu(alza=(0, -.05, -.038), bacino=(6, 0, 16), busto=(18, 0, 30), testa=(-22, 0, -30), braccioD=(-48, -10, 0), avambD=(-4, 0, 0), manoD=(30, 0, 0), braccioS=(38, -14, 0), avambS=(-26, 0, 0), cosciaD=(-42, 4, 0), gambaD=(38, 0, 0), cosciaS=(20, -4, 0), gambaS=(16, 0, 0), manto=(6, 0, 0), barba=(10, 0, 0)), 30: FERMO}),
    'colpito': (24, 24, False, {0: FERMO, 4: piu(alza=(0, .05, -.022), bacino=(-8, 0, 10), busto=(-19, 6, 16), testa=(-3, 8, 14), braccioD=(-34, 34, 0), avambD=(-30, 0, 0), braccioS=(-44, -38, 0), avambS=(-40, 0, 0), cosciaD=(16, 4, 0), gambaD=(16, 0, 0), cosciaS=(-22, -6, 0), gambaS=(26, 0, 0), manto=(-10, 0, 0), barba=(-9, 0, 0)),
        10: piu(alza=(0, .03, -.05), bacino=(6, 0, 4), busto=(16, 2, 6), testa=(12, 0, 4), braccioD=(-20, 14, 0), avambD=(-40, 0, 0), braccioS=(-36, -14, 0), avambS=(-60, 0, 0), cosciaD=(-14, 4, 0), gambaD=(40, 0, 0), cosciaS=(-30, -6, 0), gambaS=(36, 0, 0), manto=(12, 0, 0), barba=(12, 0, 0)), 24: FERMO}),
    'potere': (36, 24, False, {0: FERMO, 8: piu(alza=(0, 0, -.05), busto=(20, 0, 0), testa=(8, 0, 0), braccioD=(-30, 0, 0), avambD=(-50, 0, 0), braccioS=(-30, 0, 0), avambS=(-60, 0, 0), cosciaD=(-24, 6, 0), gambaD=(44, 0, 0), cosciaS=(-24, -6, 0), gambaS=(44, 0, 0)),
        16: piu(alza=(0, .01, .01), busto=(-15, 0, 0), testa=(-14, 0, 0), braccioD=(-168, 22, 0), avambD=(-8, 0, 0), manoD=(62, 0, 0), braccioS=(-30, -52, 0), avambS=(-34, 0, 0), cosciaD=(4, 10, 0), cosciaS=(4, -10, 0), manto=(-10, 0, 0), barba=(-14, 0, 0)),
        25: piu(alza=(0, .01, .008), busto=(-13, 0, 0), testa=(-12, 0, 0), braccioD=(-164, 22, 0), avambD=(-10, 0, 0), manoD=(58, 0, 0), braccioS=(-28, -50, 0), avambS=(-34, 0, 0), cosciaD=(4, 10, 0), cosciaS=(4, -10, 0), manto=(-4, 0, 0), barba=(-8, 0, 0)), 36: FERMO})}
C4 = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))  # Blender (z in alto) -> gioco (y in alto)
arm.animation_data_create(); moti, dati = {}, []; o = 0
for nome, (lungo, campioni, gira, chiavi) in MOTI.items():
    act = bpy.data.actions.new(nome); act.use_fake_user = True; arm.animation_data.action = act
    for n in NOMI: arm.pose.bones[n].rotation_quaternion = (1, 0, 0, 0)
    for f, q in chiavi.items(): posa(f, q)
    m = campioni if gira else campioni + 1; moti[nome] = dict(da=o, n=m, gira=gira); o += m
    for i in range(m):
        x = lungo * i / campioni; sc.frame_set(int(x), subframe=x % 1); bpy.context.view_layer.update()
        for n in NOMI: D = C4 @ arm.pose.bones[n].matrix @ RIP[n].inverted() @ C4.inverted(); dati += [D[r][c] for r in range(3) for c in range(4)]
mat = np.array(dati, 'f4')

# ---------- vertici per il gioco: posizione, normale, pelle, ossa ----------
NV = np.zeros_like(P); 
for i in range(3): np.add.at(NV, T[:, i], np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
NV /= np.linalg.norm(NV, axis=1)[:, None] + 1e-12
vis, ind = {}, []
for t in range(len(T)):
    for j in range(3): ch = (int(T[t, j]), round(UV[t, j, 0]), round(UV[t, j, 1])); ind.append(vis.setdefault(ch, len(vis)))
ch = list(vis); iv = np.array([c[0] for c in ch]); uv = np.array([[c[1] / TW, 1 - c[2] / TH] for c in ch])
gioco = lambda q: np.c_[q[:, 0], q[:, 2], -q[:, 1]]
pesi, quali = np.zeros((len(ch), 3), 'u1'), np.zeros((len(ch), 3), 'u1')
for i, v0 in enumerate(iv):
    w = sorted(W[v0].items(), key=lambda q: -q[1])[:3]; tot = sum(q[1] for q in w) or 1
    for j, (n, q) in enumerate(w): quali[i, j] = NOMI.index(n); pesi[i, j] = round(255 * q / tot)
    pesi[i, 0] = 255 - int(pesi[i, 1]) - int(pesi[i, 2])
b64 = lambda q: base64.b64encode(q.tobytes() if hasattr(q, 'tobytes') else q).decode()
esce = dict(v=len(ch), i=len(ind), ossa=len(NOMI), alto=float(P[:, 2].max()), moti=moti, pos=b64((gioco(P[iv]) * 20000).round().astype('<i2')), nor=b64((gioco(NV[iv]) * 127).round().astype('i1')), uv=b64((uv * 65535).round().astype('<u2')), quali=b64(quali), pesi=b64(pesi),
            ind=b64(np.array(ind, '<u2')), mat=b64((mat * 8000).round().clip(-32767, 32767).astype('<i2')), pelle='data:image/webp;base64,' + base64.b64encode(atl).decode())
with open(USCITA, 'w') as h: h.write('/* Borin in 3D, generato da scripts/borin3d/fai_borin.py (non modificare a mano) */\n(function(r){(r.SQ_EROI3D_DATI=r.SQ_EROI3D_DATI||{}).borin=' + json.dumps(esce, separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
print('per il gioco: vertici', len(ch), 'triangoli', len(ind) // 3, 'fotogrammi', o, 'KB', os.path.getsize(USCITA) // 1024)
if '--blend' in A: bpy.ops.wm.save_as_mainfile(filepath=opz('--blend'))
