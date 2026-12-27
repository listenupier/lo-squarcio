"""Figure delle carte della Sfida che non sono né mostri né oggetti: ritagli dai dipinti già presenti in art/.
Uso, dalla radice del repo: python3 scripts/asset/carte_versus.py   (scrive art/carte/<id>.webp, 360x480)
Un dipinto nuovo fatto apposta può sostituire il file con lo stesso nome: basta togliere la riga da CARTE."""
import os
import numpy as np
from PIL import Image, ImageOps

W, H = 360, 480
# id: (dipinto, centro x, centro y, larghezza del ritaglio in frazione della larghezza, a specchio)
CARTE = {
    'eco_dei_morti': ('m_il_gettato', .42, .82, .62), 'voce_nel_pozzo': ('lobby/scena', .74, .62, .36),
    'corda_spezzata': ('m_impiccato_gassa', .5, .36, .72), 'ruggine_lumite': ('m_battaglio_vivo', .42, .27, .5),
    'mani_vuote': ('m_scimmia_radice', .36, .72, .55), 'segno_sul_collo': ('m_matricolato', .62, .4, .55),
    'ombra_lunga': ('m_l_appello', .5, .86, .5), 'debito_venn': ('storia/caldrith', .5, .2, .95),
    'fiato_corto': ('m_annegato_ribasso', .5, .24, .5), 'mani_di_vetro': ('m_sordinato', .8, .62, .42),
    'tasche_bucate': ('crea/figure/halfling-uomo-leggero', .5, .52, .6), 'sete_di_lumite': ('m_carrello_senza_guida', .52, .24, .55),
    'catena_spezzata': ('m_ergastolano', .56, .34, .8),
    'furia_del_pozzo': ('m_mulo_cava', .62, .55, .55), 'antico_ridesto': ('m_caigo_che_cammina', .5, .33, .7),
    'nebbia_complice': ('scontro/strato-02-fondale', .4, .45, .4), 'carne_debole': ('m_il_muto', .52, .42, .5),
    'cieca_di_rabbia': ('m_sigillo_vivo', .45, .36, .55), 'incoronata': ('png_orsola_dal_brolo', .5, .32, .62),
    'mezza_addormentata': ('m_guardiano_ceppi', .55, .24, .5), 'richiamo_dal_buio': ('m_l_appello', .5, .5, .95),
    'voltafaccia': ('home/vesper', .5, .4, .9), 'cappio_reciso': ('lobby/corde', .5, .5, 1), 'lusinga': ('home/lyra', .5, .42, .9),
    'mano_lesta': ('png_bortolo_ferrante', .3, .5, .42),
    'voc_archivista': ('png_zeno_bando', .5, .5, .85), 'voc_cacciatore': ('crea/figure/mezzorco-uomo-leggero', .5, .2, .8),
    'voc_chirurgo': ('crea/figure/umano-donna-incantatore', .5, .2, .8), 'voc_esule': ('crea/figure/elfo-uomo-leggero', .5, .3, .8),
    'voc_sangue': ('crea/figure/tiefling-uomo-incantatore', .5, .2, .8), 'voc_predone': ('crea/figure/dragonide-uomo-corazzato', .5, .3, .8),
    'fiera_dei_morti': ('m_ossario_strisciante', .62, .72, .55), 'notte_lunga': ('m_barcaiolo_cieco', .3, .28, .5),
    'canto_lontano': ('home/voragine', .78, .45, .36), 'frana': ('home/fondo-v4', .6, .5, .42), 'corda_lanciata': ('home/verticale', .5, .3, .9),
    'mani_scambiate': ('m_matricolato', .52, .7, .55), 'gabella': ('m_pesatore_falso', .5, .38, .8),
    'nomi_confusi': ('m_scrivano_matricola', .4, .62, .62), 'schianto': ('home/ponte', .3, .55, .42), 'conto_aperto': ('scena_c01_sala', .42, .55, .36),
}


def apri(nome):
    im = Image.open(f'art/{nome}.webp').convert('RGBA')
    fondo = Image.new('RGBA', im.size, (14, 11, 10, 255))
    return Image.alpha_composite(fondo, im).convert('RGB')


def ritaglia(im, cx, cy, l):
    w = l * im.width
    h = w * H / W
    if h > im.height:
        h = im.height
        w = h * W / H
    x = min(max(cx * im.width - w / 2, 0), im.width - w)
    y = min(max(cy * im.height - h / 2, 0), im.height - h)
    return im.resize((W, H), Image.LANCZOS, box=(x, y, x + w, y + h))


def finitura(im):
    """Stessa luce per tutte: meno colore, neri caldi, bordi che cadono nel buio e un'ombra rossa ai piedi."""
    grigio = ImageOps.grayscale(im)
    im = Image.blend(im, Image.merge('RGB', (grigio,) * 3), .3)
    im = ImageOps.autocontrast(im, cutoff=(1, .4))
    a = np.asarray(im, dtype=np.float32) / 255
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    bordo = np.clip(1.25 - .75 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H * .42) / (H * .62)) ** 2), .12, 1)[..., None]
    piedi = np.clip((y / H - .55) / .45, 0, 1)[..., None]
    a = a * bordo * (1 - .55 * piedi) + np.array([.2, .035, .03], dtype=np.float32) * (.25 + .75 * piedi) * .55
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def salva(nome, im):
    finitura(im).save(f'art/carte/{nome}.webp', quality=82, method=6)


os.makedirs('art/carte', exist_ok=True)
for nome, (src, cx, cy, l) in CARTE.items():
    salva(nome, ritaglia(apri(src), cx, cy, l))
# due composte: il volto diviso in due e la creatura allo specchio
a, b = ritaglia(apri('home/maren'), .5, .4, .8), ritaglia(apri('home/vesper'), .5, .4, .8)
m = Image.linear_gradient('L').rotate(90).resize((W, H)).point(lambda v: max(0, min(255, (v - 118) * 13)))
salva('volto_sbagliato', Image.composite(a, b, m))
r = ritaglia(apri('m_topo_sentina'), .66, .45, .5)
m = Image.linear_gradient('L').rotate(90).resize((W, H)).point(lambda v: max(0, min(255, (v - 118) * 13)))
salva('gemella', Image.composite(ImageOps.mirror(r), r, m))
