"""Prove dell'importatore con immagini finte: python3 scripts/asset/prova.py (non tocca il gioco)"""
import io, os, sys, tempfile, unittest, zipfile
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importa, lavora


def omino(tela=(1200, 1200), x=600, alto=1000, base=1100, sfondo=None, luce=90):
    im = Image.new('RGBA', tela, sfondo or (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rectangle((x - 150, base - alto, x + 150, base), fill=(luce, luce, luce, 255)); return im


class Prove(unittest.TestCase):
    def setUp(s): s.t = tempfile.TemporaryDirectory(); s.n = 0
    def tearDown(s): s.t.cleanup()
    def f(s, im, est='png'): s.n += 1; p = f'{s.t.name}/{s.n}.{est}'; (open(p, 'w').write(im) if isinstance(im, str) else im.save(p)); return p

    def test_figura(s):
        d, er, av = lavora.figura(s.f(omino())); s.assertEqual((er, av), ([], [])); s.assertAlmostEqual(d['piede'], .5, 1); s.assertEqual(d['img'].height, 512)
        s.assertTrue(lavora.figura(s.f(omino(sfondo=(90, 90, 90, 255))))[1])                    # fondo pieno
        s.assertTrue(lavora.figura(s.f(omino().convert('RGB')))[1])
        s.assertTrue(any('tagliata' in e for e in lavora.figura(s.f(omino(x=100)))[1]))
        s.assertTrue(any('piccola' in e for e in lavora.figura(s.f(omino(alto=400)))[1]))
        s.assertTrue(any('scura' in a for a in lavora.figura(s.f(omino(luce=12)))[2]))
        d, er, av = lavora.figura(s.f(omino(x=900))); s.assertAlmostEqual(d['piede'], .5, 1); s.assertTrue(any('piedi' in a for a in av))
        d, er, av = lavora.figura(s.f(omino((1000, 1500), 400, 1300, 1450))); s.assertAlmostEqual(d['piede'], .5, 1); s.assertFalse(er)      # altra tela: il punto si misura

    def test_sciame(s):
        im = omino(alto=700); d = ImageDraw.Draw(im); [d.ellipse((150 + 60 * k, 200, 190 + 60 * k, 240), fill=(120, 120, 120, 255)) for k in range(14)]
        im.paste((120, 120, 120, 255), (900, 300, 1050, 500)); q, er, av = lavora.figura(s.f(im)); s.assertTrue(any('staccate' in a for a in av)); s.assertGreater(q['lati'], .9)

    def test_pietra(s):
        r = np.random.default_rng(1); liscia = Image.fromarray(r.integers(90, 130, (1024, 1024), 'uint8')); s.assertEqual(lavora.pietra(s.f(liscia), s.f(liscia))[1:], ([], []))
        rampa = Image.fromarray(np.tile(np.linspace(20, 220, 1024).astype('uint8'), (1024, 1))); av = ' '.join(lavora.pietra(s.f(rampa), s.f(liscia))[2]); s.assertIn('giuntura', av); s.assertIn('luci', av)
        s.assertTrue(lavora.pietra(s.f(liscia.crop((0, 0, 1024, 800))), s.f(liscia))[1])

    def test_immagini(s):
        s.assertFalse(lavora.immagine(s.f(Image.new('RGB', (1920, 1080))), 'scena_x')[1]); s.assertTrue(lavora.immagine(s.f(Image.new('RGB', (1080, 1920))), 'scena_x')[1])
        im, er, _ = lavora.immagine(s.f(omino()), 'o_x'); s.assertFalse(er); s.assertEqual(im.width, im.height); s.assertTrue(lavora.immagine(s.f(Image.new('RGB', (900, 900))), 'o_x')[1])

    def test_icona(s):
        c = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="x()"><script>x()</script><style>a{}</style><path style="a" fill="url(http://a)" d="M1 1h9"/></svg>'
        o, er, av = lavora.icona(s.f(c, 'svg')); s.assertFalse(er); [s.assertNotIn(k, o) for k in ('script', 'onload', 'style', 'http://a')]; s.assertIn('M1 1h9', o)
        s.assertTrue(lavora.icona(s.f('<!DOCTYPE x [<!ENTITY a "b">]>' + c, 'svg'))[1]); s.assertTrue(lavora.icona(s.f('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"/>', 'svg'))[1])

    def test_zip(s):
        for n in ('../fuori.png', '/etc/x.png', 'a/../../x.png', 'C:\\x.png'):
            p = f'{s.t.name}/z.zip'
            with zipfile.ZipFile(p, 'w') as z: z.writestr(n, 'x')
            with s.assertRaises(SystemExit): importa.raccogli(p, s.t.name)

    def test_razze_nuove(s):
        n = ['goliath-uomo-corazzato-fronte.png', 'goliath-uomo-corazzato-retro.png', 'umano-donna-runista-fronte.png', 'pg_goblin_f.png', 'em_runista.png', 'uomo-fronte.png', 'strato-01-oggetti-extra.blend']
        voci, l, _, ignoti, _ = importa.riconosci([(x, x) for x in n], dict(voci=[dict(id='strato-01', tipo='strato')]))
        s.assertEqual(set(l), {'generici/goliath-uomo-corazzato', 'generici/umano-donna-runista', 'pg_goblin_f', 'em_runista', 'strato-01'}); s.assertEqual(ignoti, ['uomo-fronte.png'])
        s.assertEqual(voci['generici/goliath-uomo-corazzato']['alto'], 1.42); s.assertEqual(set(l['strato-01']), {'oggetti-extra'})

    def test_unisci(s):
        import base64, json, unisci
        def kit(nomi, col):
            geo, mm = b'', []
            for k, n in enumerate(nomi):
                v, i = 3 + k, 3; geo += np.full(v * 3, k + 1, '<i2').tobytes() + np.full(v * 2, 65535, '<u2').tobytes() + bytes([k + 1]) * (v * 4); geo += b'\0' * (-len(geo) % 4); geo += np.arange(i, dtype='<u2').tobytes(); geo += b'\0' * (-len(geo) % 4); mm.append(dict(n=n, uso='blocco', v=v, i=i))
            b = io.BytesIO(); Image.new('RGB', (64, 64), col).save(b, 'WEBP'); p = f'{s.t.name}/{col}.js'
            open(p, 'w').write('(function(r){(r.X)["0v4"]=' + json.dumps(dict(nome='x', modelli=mm, geo=base64.b64encode(geo).decode(), atlante='data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode())) + '})(typeof globalThis!=="undefined"?globalThis:this);\n'); return p
        base, u = kit(['a', 'b'], 'red'), f'{s.t.name}/u.js'
        for extra, attesi in ((kit(['c', 'a'], 'blue'), ['a', 'b', 'c']), (kit(['d', 'e'], 'lime'), ['a', 'b', 'd', 'e'])):     # la seconda volta i nuovi sostituiscono i vecchi
            unisci.unisci(base, extra, u); base = u; d = unisci.leggi(u)[1]; p = unisci.pezzi(d); s.assertEqual([m['n'] for m, *_ in p], attesi); im = unisci.atlante(d); s.assertEqual(im.size, (128, 64))
            for m, uv, *_ in p: s.assertAlmostEqual(uv[0, 0], 65535 if m.get('x') else 32768, delta=2); s.assertEqual(uv[0, 1], 65535)
            s.assertGreater(im.getpixel((10, 10))[0], 200); s.assertLess(im.getpixel((100, 10))[0], 60)
        s.assertTrue(unisci.ha_extra(u))

    def test_riconosci(s):
        v = lambda i, t: dict(id=i, tipo=t); att = dict(voci=[v('strato-03', 'strato'), v('isvar', 'figura'), v('generici/elfo-uomo-leggero', 'figura'), v('scena_a', 'immagine'), v('o_x', 'oggetto'), v('incantesimi/luce', 'icona'), v('condizioni/privo_di_sensi', 'icona')])
        n = ['k/assets/strato-03-oggetti.blend', 'k/assets/texture/strato-03-pavimento.png', 'k/assets/texture/strato-03-parete.png', 'Isvar-Fronte.png', 'isvar-retro.png', 'isvar-fronte-ombra.png', 'elfo-uomo-leggero-fronte.png', 'scena_a.jpg',
             'O-X.png', 'luce.svg', 'i01-incantesimi/luce.svg', 'privo-di-sensi.svg', 'reference/pc.png', 'boh.png', 'due/isvar-retro.png']
        _, l, inutili, ignoti, doppi = importa.riconosci([(x, x) for x in n], att)
        s.assertEqual(set(l), {'strato-03', 'isvar', 'generici/elfo-uomo-leggero', 'scena_a', 'o_x', 'incantesimi/luce', 'condizioni/privo_di_sensi'}); s.assertEqual(set(l['isvar']), {'fronte', 'retro'})
        s.assertEqual(ignoti, ['luce.svg', 'boh.png']); s.assertEqual(doppi, ['due/isvar-retro.png']); s.assertEqual(len(inutili), 3)


if __name__ == '__main__': unittest.main()
