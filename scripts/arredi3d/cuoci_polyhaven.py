"""Pezzi Poly Haven (CC0) -> arredi di Corvenne. Rifa' tutto da zero a ogni lancio, serve solo Blender:
  blender -b --factory-startup -P scripts/arredi3d/cuoci_polyhaven.py -- <cartella con i pezzi scaricati> <uscita>
Cartella: <pezzo>/<pezzo>_1k.gltf e <pezzo>/textures/. Uscita: strato_03.js e strato_03b.js (telefoni lenti: meno triangoli, atlante a meta').
Poi: node scripts/arredi3d/comprimi.mjs. Le texture hanno normale e ruvidezza loro: le legge js/megascans.js."""
import bpy, sys, json, base64, math, os, glob, tempfile
import numpy as np
from mathutils import Matrix
SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
TMP = tempfile.mkdtemp(); os.makedirs(OUT, exist_ok=True)
LATO, Q, ORLO = 2048, 512, 6          # atlante, riquadro, margine attorno a ogni riquadro per i mipmap
# tono: (chiarezza media in lineare, saturazione, tinta)
LEGNO = (.105, .55, (1, .97, .90)); SASSO = (.100, .42, (1, 1, .92)); FELCE = (.075, .50, (1, .97, .82))
# pezzo: riquadro (colonna, riga dal basso, lato in pixel), tono
FONTI = {
  'rock_moss_set_01': ((0, 0, 1024), SASSO), 'dead_tree_trunk': ((2, 0, 1024), LEGNO), 'dead_tree_trunk_02': ((0, 2, 1024), LEGNO),
  'dry_branches_medium_01': ((2, 2, 512), LEGNO), 'fern_02': ((3, 2, 512), FELCE),
}

def pixel(p):
    i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'; w, h = i.size
    a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i)
    return a.reshape(h, w, 4)          # riga 0 = basso, come le UV
def riduci(a, n):
    k = a.shape[0] // n
    return a[:n * k, :n * k].reshape(n, k, n, k, -1).mean((1, 3))
def tono(c, t):
    chiaro, sat, tinta = t; lin = np.clip(c[..., :3], 0, 1) ** 2.2; l = lin @ np.float32([.2126, .7152, .0722])
    lin = (l[..., None] + (lin - l[..., None]) * sat) * np.float32(tinta)
    return np.clip(np.clip(lin * (chiaro / l[l > .002].mean()), 0, 1) ** (1 / 2.2), 0, 1)
colore = np.ones((LATO, LATO, 4), np.float32); rilievo = np.zeros((LATO, LATO, 4), np.float32); rilievo[...] = (.5, .5, .9, 1)
def incolla(box, c, r):
    x, y, n = box[0] * Q, box[1] * Q, box[2]; d = n - ORLO * 2
    for dove, a in ((colore, c), (rilievo, r)):
        k = a.shape[0]; s = np.linspace(0, k, d + 1).astype(int)
        z = np.add.reduceat(np.add.reduceat(a, s[:-1], 0), s[:-1], 1) / (np.diff(s)[:, None, None] * np.diff(s)[None, :, None])
        dove[y:y + n, x:x + n] = np.pad(z, ((ORLO, ORLO), (ORLO, ORLO), (0, 0)), mode='edge')
def portaUV(uv, box):
    return np.stack([(box[k] * Q + ORLO + np.clip(uv[:, k], 0, 1) * (box[2] - 2 * ORLO)) / LATO for k in (0, 1)], 1)

def seleziona(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
basi = {}
def importa(pezzo):
    box, t = FONTI[pezzo]; prima = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glob.glob(f'{SRC}/{pezzo}/*.gltf')[0])
    f = f'{SRC}/{pezzo}/textures/{pezzo}_%s_1k.jpg'; c, n = pixel(f % 'diff'), pixel(f % 'nor_gl')
    if os.path.exists(f % 'arm'): a = pixel(f % 'arm'); ombra, ruvido = a[..., 0], a[..., 1]
    else: ruvido = pixel(f % 'rough')[..., 0]; ombra = ruvido * 0 + 1
    cc = np.ones_like(c); cc[..., :3] = tono(c, t); vuoti = c[..., :3].max(-1) < .012
    if vuoti.any(): cc[vuoti, :3] = cc[~vuoti][:, :3].mean(0)          # il nero fra le isole sporcherebbe i bordi
    incolla(box, cc, np.stack([n[..., 0], n[..., 1], ruvido, ombra], -1))
    for o in [x for x in bpy.data.objects if x not in prima and x.type == 'MESH']:
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); o.data.materials.clear(); seleziona(o)
        if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode='OBJECT')
        for p in o.data.polygons: p.use_smooth = True
        u = np.array([x.uv[:] for x in o.data.uv_layers[0].data]); nome = o.name.replace('rock_moss_set_01_', '').replace('dry_branches_medium_01', 'ramo').replace('fern_02', 'fern')
        basi[nome] = (o, box); print('IMPORTA', nome, len(o.data.polygons), 'uv fuori %.3f' % ((u < -.001) | (u > 1.001)).any(1).mean())
for p in FONTI: importa(p)

pronti = {}
def prendi(nome, n):
    """il pezzo con circa n triangoli -> [posizione, uv nell'atlante, normale] per angolo, assi del gioco: x, y in alto, z verso chi guarda"""
    if (nome, n) in pronti: return pronti[nome, n]
    o, box = basi[nome]; c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); c.data.calc_loop_triangles(); quanti = len(c.data.loop_triangles)
    if quanti > n:
        m = c.modifiers.new('d', 'DECIMATE'); m.ratio = n / quanti; m.use_collapse_triangulate = True; seleziona(c); bpy.ops.object.modifier_apply(modifier='d')
    me = c.data; me.calc_loop_triangles(); tl = np.array([t.loops[:] for t in me.loop_triangles]).ravel()
    vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi)
    P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', P); N = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', N)
    U = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U)
    g = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
    pronti[nome, n] = [g(P.reshape(-1, 3)[vi[tl]]), portaUV(U.reshape(-1, 2)[tl], box), g(N.reshape(-1, 3)[tl])]
    bpy.data.objects.remove(c); return pronti[nome, n]
norma = lambda n: n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)
def gira(a, rad, scala=(1, 1, 1), via=(0, 0, 0), asse='y'):
    c, s = math.cos(rad), math.sin(rad)
    R = np.array({'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]], 'x': [[1, 0, 0], [0, c, -s], [0, s, c]]}[asse]); S = np.array(scala, float)
    return [a[0] @ R.T * S + np.array(via), a[1], norma(a[2] @ R.T / S)]
def centra(a, largo, alto=None, prof=None, affonda=.03):
    """base al centro, larga `largo` caselle in x; altezza e profondita' per conto loro se date"""
    mn, mx = a[0].min(0), a[0].max(0); d = mx - mn; k = largo / d[0]; S = np.array([k, k if alto is None else alto / d[1], k if prof is None else prof / d[2]])
    q = (a[0] - [(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2]) * S; q[:, 1] -= affonda
    return [q, a[1], norma(a[2] / S)]
unisci = lambda *l: [np.concatenate([x[k] for x in l]) for k in range(3)]
G = math.pi

def modelli(L):
    t = lambda nome, n: prendi(nome, max(60, int(n * L))); out = []
    def metti(n, uso, peso, base, a): out.append((n, uso, peso, base, a))
    sasso = lambda k, n: t(f'rock0{k}', n)
    ritto = lambda n, largo, alto, g=0: gira(centra(gira(t('dead_tree_trunk_02', n), G / 2, asse='z'), largo, alto, largo, .05), g)
    def rami(n, h, s, r0):                                    # tre rami secchi aperti in cima
        l = []
        for k, (nome, a) in enumerate((('a', .9), ('b', .7), ('c', 1.0))):
            q = gira(t('ramo_' + nome, n), -a, asse='x'); piede = q[0][q[0][:, 1] < np.percentile(q[0][:, 1], 3)].mean(0)
            l.append(gira([q[0] - piede, q[1], q[2]], r0 + k * 2.1, (s, s, s), (0, h, 0)))
        return unisci(*l)
    def radici(n, quante, raggio, alto, spesso, r0):          # tronchi piegati a radice: alti al fusto, stesi e sottili in punta
        l = []
        for k in range(quante):
            caso = lambda q: math.sin((k + 1) * 12.9898 + q * 78.233 + r0 * 37.7) * 43758.5453 % 1
            p, u, no = centra(gira(t('dead_tree_trunk', n), caso(1) * 6, asse='x'), 1, 1, 1, .5); x = p[:, 0] + .5; fine = 1.25 - .95 * x; r = raggio * (.75 + .35 * caso(2)); h = alto * (.7 + .5 * caso(3))
            pend = np.arctan(-h * 2.4 * (1 - x) ** 1.4 / r); c, q = np.cos(pend), np.sin(pend); onda = np.sin(x * 5 + caso(4) * 6) * .09 * r * x
            y = p[:, 1] * spesso * fine
            pos = np.stack([r * x - q * y, h * (1 - x) ** 2.4 + c * y - .02, p[:, 2] * spesso * fine + onda], 1)
            l.append(gira([pos, u, norma(np.stack([c * no[:, 0] - q * no[:, 1], q * no[:, 0] + c * no[:, 1], no[:, 2]], 1))], r0 + (k + .5 * caso(5)) * 2 * G / quante))
        return unisci(*l)
    felce = lambda v, n, largo: centra(t('fern_' + v, n), largo, affonda=.01)
    # caselle piene, 1x1: ben sopra il ginocchio, altrimenti non si legge «qui non si passa»
    metti('ceppo_radici', 'blocco', 4, 1, unisci(ritto(1100, .52, .86, .4), radici(190, 7, .56, .5, .17, .3)))
    metti('nano_secco', 'blocco', 5, 1, unisci(ritto(900, .34, 1.15, 2.2), radici(170, 6, .56, .42, .13, 1.1), rami(330, .80, .62, .3)))
    metti('masso_muschio', 'blocco', 2, 1, unisci(centra(sasso(4, 1100), .98, .88, .96), gira(felce('a', 260, .42), 1, via=(.34, 0, .36))))
    metti('masso_felce', 'blocco', 2, 1, unisci(centra(gira(sasso(1, 1100), .3), .96, .84, 1.0), gira(felce('d', 260, .45), 2, via=(-.32, 0, .36))))
    # caselle piene, 2x1. tronco_caduto: e' il nome dell'oggetto che si usa (js/dnd5e/stanza5e.js)
    metti('tronco_caduto', 'blocco2', 2, 1, unisci(centra(t('dead_tree_trunk_02', 2400), 2.06, .90, .86), gira(centra(t('dead_tree_trunk', 700), 1.9, .34, .34), .09, via=(0, 0, .30)), gira(centra(t('dead_tree_trunk', 500), 1.6, .28, .28), G - .12, via=(.1, 0, -.32)), gira(felce('a', 300, .45), .6, via=(-.55, 0, .33))))
    metti('muretto_muschio', 'blocco2', 3, 1, unisci(gira(centra(gira(sasso(2, 800), G / 2), 1.0, .72, .82), 0, via=(-.5, 0, 0)), gira(centra(gira(sasso(6, 800), G / 2), 1.04, .80, .84), 0, via=(.48, 0, .02)), gira(centra(sasso(3, 420), .62, .40, .56), .5, via=(-.05, .52, 0))))
    # a terra: bassi e piccoli
    metti('sassi_muschio', 'minuto', 1, 1, unisci(centra(sasso(3, 130), .17, affonda=.01), gira(centra(sasso(5, 110), .10, affonda=.01), 1, via=(.15, 0, .06))))
    metti('felce_bassa', 'minuto', 2, 1, felce('d', 380, .46))
    metti('rametti', 'minuto', 2, 1, unisci(centra(t('ramo_c', 220), .07, affonda=.0), gira(centra(t('ramo_b', 220), .06, affonda=.0), 1.1, via=(.1, 0, .06))))
    # ai fianchi
    metti('felci', 'bordo', 3, 1.2, unisci(felce('b', 900, 1.05), gira(felce('c', 700, .85), 2, via=(.55, 0, .35)), gira(felce('a', 350, .6), 1, via=(-.5, 0, .4))))
    metti('ceppo_bordo', 'bordo', 2, 1.8, unisci(ritto(900, .60, .75, 1.2), radici(260, 8, 1.0, .55, .22, 4.1)))
    metti('tronco_a_terra', 'bordo', 2, 2.0, unisci(centra(t('dead_tree_trunk', 900), 2.5, .34, .34, .05), gira(felce('c', 500, .7), 1, via=(.5, 0, .3))))
    metti('massi_bordo', 'bordo', 2, 1.4, unisci(centra(sasso(5, 600), .9, affonda=.1), gira(centra(sasso(3, 300), .6, affonda=.05), 1, via=(.75, 0, .3)), gira(felce('c', 500, .7), 1, via=(.1, 0, .75))))
    # sfondo: alberi morti enormi e un muro di massi
    metti('albero_grande0', 'fondo', 3, 2.6, unisci(ritto(1900, 1.15, 4.0, .5), radici(420, 9, 1.7, 1.5, .46, .2), rami(420, 2.6, 1.7, .6)))
    metti('albero_grande1', 'fondo', 3, 2.4, unisci(ritto(1900, 1.0, 3.7, 2.6), radici(420, 8, 1.55, 1.2, .40, 2.3), rami(420, 2.2, 1.6, 2.0)))
    m = lambda k, n, l, a, g, x, y, z: gira(centra(sasso(k, n), l, a, affonda=.1), g, via=(x, y, z))
    metti('muro_massi', 'fondo', 2, 3.2, unisci(m(1, 600, 1.15, .85, .2, -1.1, 0, 0), m(2, 600, 1.2, .8, 1.7, 0, 0, .05), m(6, 600, 1.15, .9, .4, 1.1, 0, -.05), m(4, 500, .9, .7, 1, -.55, .68, -.1), m(5, 500, .9, .65, 2, .55, .7, -.1), m(3, 300, .7, .5, .3, 0, 1.2, -.15)))
    metti('felci_alte', 'fondo', 1, 1.6, unisci(felce('b', 900, 1.5), gira(felce('c', 700, 1.2), 2, via=(.6, 0, .3))))
    return out

def scrivi_img(a, qualita, grigia=False):
    h, w = a.shape[:2]; i = bpy.data.images.new('x', w, h, alpha=False); i.colorspace_settings.name = 'Non-Color' if grigia else 'sRGB'
    b = np.ones((h, w, 4), np.float32); b[..., :3] = a[..., None] if grigia else a[..., :3]
    i.pixels.foreach_set(np.clip(b, 0, 1).ravel()); p = os.path.join(TMP, 'x.webp'); i.file_format = 'WEBP'; i.save(filepath=p, quality=qualita); bpy.data.images.remove(i)
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def esporta(basso):
    geo, voci, s = b'', [], 'b' if basso else ''
    for n, uso, peso, base, (p, u, no) in modelli(.45 if basso else 1):
        riga = np.concatenate([np.round(p * 2000), np.round(np.clip(u, 0, 1) * 65535), np.round(no * 127)], 1).astype(np.int64); assert abs(riga[:, :3]).max() < 32768, n
        un, inv = np.unique(riga, axis=0, return_inverse=True); v = len(un); assert v < 65536, n
        t = inv.ravel().reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        b = un[:, :3].astype('<i2').tobytes() + un[:, 3:5].astype('<u2').tobytes() + un[:, 5:].astype('i1').tobytes() + bytes(v)
        b += bytes(-(v * 14) % 4) + t.astype('<u2').tobytes(); geo += b + bytes(-(t.size * 2) % 4)
        voci.append({'n': n, 'uso': uso, 'peso': peso, 'base': base, 'alt': round(float(p[:, 1].max()), 2), 'v': v, 'i': int(t.size), 'luce': None})
        print('MODELLO', s or 'a', n, uso, 'v', v, 'tri', len(t), 'misura', (p.max(0) - p.min(0)).round(2))
    k = 2 if basso else 1; r = riduci(rilievo, LATO // 2 // k)
    quattro = np.concatenate([np.concatenate([r[..., 2], r[..., 3]], 1), np.concatenate([r[..., 0], r[..., 1]], 1)], 0)  # sopra: normale x e y; sotto: ruvidezza, ombra
    d = {'nome': 'Corvenne Poly Haven', 'modelli': voci, 'geo': base64.b64encode(geo).decode(), 'atlante': scrivi_img(riduci(colore, LATO // k), 82), 'rilievo': scrivi_img(quattro, 80, True)}
    f = os.path.join(OUT, f'strato_03{s}.js')
    open(f, 'w', encoding='utf8', newline='\n').write('/* Pezzi Poly Haven, CC0 1.0: vedi ASSETS.md */\n(function(r){(r.SQ_ARREDI_DATI=r.SQ_ARREDI_DATI||{})["2mega%s"]=' % s + json.dumps(d, separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
    print('SCRITTO', f, os.path.getsize(f) // 1024, 'KB')
esporta(False); esporta(True)
