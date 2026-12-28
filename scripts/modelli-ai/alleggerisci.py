"""Da un GLB grezzo fatto con l'IA (Tripo, TRELLIS.2) a uno per il telefono. Blender 4.5 o successivo:
    blender -b -P alleggerisci.py -- grezzo.glb leggero.glb [triangoli=20000] [lato=2048] [giro=0]
oppure `pip install bpy` e poi python3 alleggerisci.py grezzo.glb leggero.glb.
Che cosa fa: unisce i pezzi, toglie le briciole, piedi a terra e altezza 1, riduce i triangoli tenendone di più nel viso,
rifà la foto (UV nuove) e cuoce colore e rilievo dal modello pesante. giro: gradi attorno alla verticale, perché guardi in avanti."""
import sys, time
import bpy
import numpy as np
from mathutils import Matrix
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
grezzo, uscita = A[:2]
opz = dict(a.split('=') for a in A[2:])
TRI, LATO, GIRO = int(opz.get('triangoli', 20000)), int(opz.get('lato', 2048)), float(opz.get('giro', 0))
t0 = time.time()
passo = lambda s: print(f'[{time.time() - t0:5.0f}s] {s}', flush=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=grezzo)
pezzi = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in bpy.context.scene.objects: o.select_set(o in pezzi)
bpy.context.view_layer.objects.active = pezzi[0]
if len(pezzi) > 1: bpy.ops.object.join()
alto = bpy.context.object
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
v = np.empty(len(alto.data.vertices) * 3); alto.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
a, b = v.min(0), v.max(0); k = 1 / (b[2] - a[2])
alto.data.transform(Matrix.Rotation(np.radians(GIRO), 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, -a[2])))
passo(f'letto: {len(alto.data.polygons)} triangoli')

basso = alto.copy(); basso.data = alto.data.copy(); bpy.context.collection.objects.link(basso)
alto.select_set(False); basso.select_set(True); bpy.context.view_layer.objects.active = basso
bpy.ops.mesh.customdata_custom_splitnormals_clear() # le normali del modello pesante non valgono più su questo
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.delete_loose()
bpy.ops.object.mode_set(mode='OBJECT')
# il viso si alleggerisce molto meno: da lontano è la prima cosa che si guarda
g = basso.vertex_groups.new(name='resto')
z = np.empty(len(basso.data.vertices) * 3); basso.data.vertices.foreach_get('co', z); z = z.reshape(-1, 3)[:, 2]
g.add(np.nonzero(z < 0.86)[0].tolist(), 1.0, 'REPLACE'); g.add(np.nonzero(z >= 0.86)[0].tolist(), 0.8, 'REPLACE')
m = basso.modifiers.new('riduci', 'DECIMATE'); m.ratio = TRI / len(basso.data.polygons); m.vertex_group = 'resto'; m.vertex_group_factor = 1
bpy.ops.object.modifier_apply(modifier='riduci')
if len(basso.data.polygons) > TRI * 1.1:
    m = basso.modifiers.new('riduci', 'DECIMATE'); m.ratio = TRI / len(basso.data.polygons); bpy.ops.object.modifier_apply(modifier='riduci')
basso.vertex_groups.clear()
passo(f'ridotto: {len(basso.data.polygons)} triangoli, nella testa {sum(p.center.z > 0.86 for p in basso.data.polygons)}')

while basso.data.uv_layers: basso.data.uv_layers.remove(basso.data.uv_layers[0])
basso.data.uv_layers.new(name='uv')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=np.radians(66), island_margin=0.002)
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth()
passo('UV nuove')

mat = bpy.data.materials.new('pelle'); mat.use_nodes = True  # serve fino a Blender 4.5
N, C = mat.node_tree.nodes, mat.node_tree.links
bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = 0.8
def tela(nome, dati):
    i = bpy.data.images.new(nome, LATO, LATO); n = N.new('ShaderNodeTexImage'); n.image = i
    if dati: i.colorspace_settings.name = 'Non-Color'
    return n
col, nor = tela('colore', False), tela('rilievo', True)
basso.data.materials.clear(); basso.data.materials.append(mat)
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 1
S.render.bake.use_selected_to_active = True; S.render.bake.cage_extrusion = 0.006; S.render.bake.max_ray_distance = 0.02; S.render.bake.margin = 8
# il metallo non ha colore diffuso: per cuocere il colore si azzera nel modello pesante
for s in alto.material_slots:
    for n in s.material.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            for l in list(n.inputs['Metallic'].links): s.material.node_tree.links.remove(l)
            n.inputs['Metallic'].default_value = 0
alto.select_set(True); basso.select_set(True); bpy.context.view_layer.objects.active = basso
S.render.bake.use_pass_direct = S.render.bake.use_pass_indirect = False; S.render.bake.use_pass_color = True
N.active = col; bpy.ops.object.bake(type='DIFFUSE'); passo('colore cotto')
N.active = nor; bpy.ops.object.bake(type='NORMAL'); passo('rilievo cotto')
C.new(col.outputs['Color'], bsdf.inputs['Base Color'])
nm = N.new('ShaderNodeNormalMap'); C.new(nor.outputs['Color'], nm.inputs['Color']); C.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
bpy.data.objects.remove(alto)
bpy.ops.export_scene.gltf(filepath=uscita, export_format='GLB', export_image_format='WEBP', export_image_quality=82, use_selection=True)
passo('scritto ' + uscita)
