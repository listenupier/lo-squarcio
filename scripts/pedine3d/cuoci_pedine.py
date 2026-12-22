"""Cuoce le pedine 3D: geometria leggera + un atlante a inchiostro per gruppo.
Uso: python cuoci_pedine.py eroi | <strato 1..12> | boss | alleati  [--prova cartella] [--lato 1024] [--solo a,b]
Uscita: art/pedine/<gruppo>.js (con --solo: soltanto la prova)"""
import os, sys, json, base64, math
QUI = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True
sys.path[:0] = [QUI, os.path.join(QUI, '..', 'arredi3d')]
import bpy
import numpy as np
from mathutils import Vector
import cuoci, eroi
try: import nemici
except ImportError: nemici = None

ARG = sys.argv[1:]; G = ARG[0]
opz = lambda n, d=None: ARG[ARG.index(n) + 1] if n in ARG else d
PROVA, SOLO = opz('--prova'), opz('--solo'); LATO = int(opz('--lato', 2048 if G == 'eroi' else 1024)); USCITA = os.path.join(QUI, '..', '..', 'art', 'pedine')


def foglio(sc, o, modelli, f, teste):
    """le figure in fila, di tre quarti dall'alto come nel gioco; le teste vanno sui corpi"""
    me = o.data; off = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', off); off = off.reshape(-1, 3); k0 = 0; corpi = [M for M in modelli if M.uso != 'testa']; tt = [M for M in modelli if M.uso == 'testa']
    posti = {}
    N = 6; n = max(len(corpi), 1)
    for i, M in enumerate(corpi): posti[M.nome] = np.array([(i % N) * 1.05, 0, -(i // N) * 1.25])
    for i, M in enumerate(tt):
        if i < len(corpi): c = corpi[i]; posti[M.nome] = posti[c.nome] + np.array(c.extra['collo'])
        else: posti[M.nome] = np.array([(i % N) * 1.05, 0, -(max(0, len(corpi) - 1) // N + 1 + (i - len(corpi)) // N) * 1.25 + .3])
    for k, M in enumerate(modelli):
        nv = len(M.v); off[k0:k0 + nv, 0] -= 12 * k; off[k0:k0 + nv] += posti[M.nome]; k0 += nv
    me.vertices.foreach_set('co', off.ravel()); me.update()
    lo, hi = off.min(0), off.max(0); cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
    e = math.radians(68); c = Vector((lo + hi) / 2); cam.rotation_euler = (e, 0, 0); cam.location = c + Vector((0, -math.sin(e), math.cos(e))) * 20
    W, H = hi[0] - lo[0] + .15, (hi[2] - lo[2]) + .35; cam.data.ortho_scale = max(W, H); sc.render.resolution_x = int(1500 * min(1, W / H)); sc.render.resolution_y = int(1500 * min(1, H / W))
    w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.07, .07, .07, 1)
    sc.cycles.samples = 12; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = f; bpy.ops.render.render(write_still=True)


def main():
    sc = cuoci.scena(); solo = SOLO.split(',') if SOLO else None
    modelli = eroi.modelli(solo) if G == 'eroi' else nemici.modelli(G, solo)
    testa, corpo, atl, o, terra = cuoci.cuoci_modelli(sc, modelli, LATO, 80, 52, f'{PROVA}/atl_{G}.jpg' if PROVA else None)
    for t, M in zip(testa, modelli):
        t.update(getattr(M, 'extra', {}))
        for k in ('peso', 'base', 'luce'): t.pop(k, None)
    print('PEDINE', G, 'modelli', len(testa), 'tri', sum(t['i'] for t in testa) // 3, 'geo KB', len(corpo) // 1024, 'atlante KB', len(atl) // 1024)
    for t in testa: print('  ', t['uso'], t['n'], t['i'] // 3, 'alt', t['alt'])
    if not solo:
        os.makedirs(USCITA, exist_ok=True); nome = G if not G.isdigit() else f'strato_{int(G):02d}'; chiave = G if not G.isdigit() else str(int(G) - 1); d64 = lambda x: base64.b64encode(x).decode()
        with open(f'{USCITA}/{nome}.js', 'w') as h:
            h.write('/* Pedine 3D originali de Il Baratro, generate da scripts/pedine3d (non modificare a mano) */\n(function(r){(r.SQ_PEDINE_DATI=r.SQ_PEDINE_DATI||{})[' + json.dumps(chiave) + ']=' + json.dumps(dict(modelli=testa, geo=d64(corpo), atlante='data:image/webp;base64,' + d64(atl)), separators=(',', ':')) + '})(typeof globalThis!=="undefined"?globalThis:this);\n')
    if PROVA: terra.hide_render = True; foglio(sc, o, modelli, f'{PROVA}/pedine_{G}.jpg', None)


if __name__ == '__main__': main()
