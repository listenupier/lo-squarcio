#!/usr/bin/env python3
"""Suoni di Il Baratro (i 21 del 24 dic 2026): registrazioni libere lavorate più parti create qui.

Uso: python3 scripts/suoni/genera.py <cartella sorgenti> [nome ...]
Servono: numpy, scipy, soundfile, mido, ffmpeg e fluidsynth.
La cartella sorgenti si riempie con scripts/suoni/sorgenti.sh. Fonti e licenze: CREDITS.md.

I cicli sono periodici: il file ha MARGINE secondi in più prima e dopo (presi dal giro stesso),
così il gioco li ripete da MARGINE a MARGINE+durata e l'attacco non si sente anche se il telefono
aggiunge silenzio in testa agli mp3. Le durate vanno in js/suoni.js (_giri).
"""
import glob
import os
import re
import subprocess
import sys
import tempfile
from multiprocessing import Pool

import mido
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

SR = 44100
MARGINE = 0.1
RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORG = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ''


# ---------- attrezzi ----------
def n(sec):
    return int(round(sec * SR))


def carica(nome, passo=1.0):
    """Registrazione in mono a 44,1 kHz; passo < 1 la rende più lenta e più grave."""
    trovati = glob.glob(os.path.join(SORG, '**', nome), recursive=True)
    if not trovati:
        raise SystemExit(f'manca la sorgente {nome}: lancia scripts/suoni/sorgenti.sh')
    x, r = sf.read(trovati[0], always_2d=True)
    x = x.mean(1)
    if r != SR:
        x = resample_poly(x, SR, r)
    x = x / (abs(x).max() + 1e-9)
    if passo != 1:
        x = np.interp(np.arange(0, len(x) - 1, passo), np.arange(len(x)), x)
    return x


def filtra(x, basso=None, alto=None, pend=4):
    """basso = taglia sotto, alto = taglia sopra. In frequenza, quindi circolare: non rompe i cicli."""
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    g = np.ones_like(f)
    if basso:
        g /= np.sqrt(1 + (basso / f) ** (2 * pend))
    if alto:
        g /= np.sqrt(1 + (f / alto) ** (2 * pend))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def rumore(rng, dur, basso=None, alto=None, pend=2):
    x = filtra(rng.standard_normal(n(dur)), basso, alto, pend)
    return x / (np.sqrt((x ** 2).mean()) + 1e-9)


def onda(dur, giri, fase=0.0, lo=0.0, hi=1.0):
    """Oscillazione lenta con un numero intero di giri nel ciclo."""
    t = np.arange(n(dur)) / n(dur)
    return lo + (hi - lo) * (0.5 - 0.5 * np.cos(2 * np.pi * (giri * t + fase)))


def busta(x, su=0.005, giu=0.05):
    x = x.copy()
    a, b = min(len(x), n(su)), min(len(x), n(giu))
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b) ** 2
    return x


def metti(dest, x, t, vol=1.0, giro=False):
    i = n(t)
    if giro:
        np.add.at(dest, (np.arange(len(x)) + i) % len(dest), x * vol)
    else:
        x = x[:max(0, len(dest) - i)]
        dest[i:i + len(x)] += x * vol


def riverbero(x, rng, coda, umido, alto=3000, giro=False, pre=0.02):
    m = n(coda * 1.3)
    ir = filtra(rng.standard_normal(m), 90, alto, 1) * np.exp(-6.9 * np.arange(m) / n(coda))
    ir = np.concatenate([np.zeros(n(pre)), ir])
    ir /= np.sqrt((ir ** 2).sum())
    if giro:
        k = np.zeros(len(x))
        np.add.at(k, np.arange(len(ir)) % len(x), ir)
        w = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(k), len(x))
    else:
        l = len(x) + len(ir)
        w = np.fft.irfft(np.fft.rfft(x, l) * np.fft.rfft(ir, l), l)[:len(x)]
    return x * (1 - umido * 0.5) + w * umido


def scricchiolio(rng, dur, da, a, risonanze, irregolare=0.25):
    """Legno o fibra che cede: tanti piccoli scatti, sempre più fitti o più radi, dentro un corpo che risuona."""
    imp = np.zeros(n(dur))
    t = 0.0
    while t < dur - 0.001:
        q = t / dur
        imp[n(t)] += rng.uniform(0.35, 1)
        t += max(0.002, (1 / (da * (a / da) ** q)) * (1 + rng.normal(0, irregolare)))
    m = n(0.06)
    tt = np.arange(m) / SR
    ir = sum(v * np.sin(2 * np.pi * f * tt) * np.exp(-tt * s) for f, v, s in risonanze)
    l = len(imp) + m
    x = np.fft.irfft(np.fft.rfft(imp, l) * np.fft.rfft(ir, l), l)[:len(imp)]
    return x / (abs(x).max() + 1e-9)


LEGNO = [(310, 1, 70), (720, .7, 110), (1340, .5, 160), (2300, .25, 240)]
FIBRA = [(900, .8, 200), (1900, 1, 260), (3300, .5, 340)]
OSSO = [(1150, 1, 130), (2150, .7, 190), (3600, .4, 300)]


def scatto(rng, risonanze, dur=0.09):
    t = np.arange(n(dur)) / SR
    x = sum(v * np.sin(2 * np.pi * f * rng.uniform(.93, 1.07) * t) * np.exp(-t * s * .55) for f, v, s in risonanze)
    x += rng.standard_normal(len(t)) * np.exp(-t * 900) * .8
    return x / abs(x).max()


def fiato(rng, dur, su, formanti=(420, 1100, 2300), alto=3200):
    """Un respiro senza voce. su = parte del tempo in cui cresce."""
    x = sum(rumore(rng, dur, f * .8, f * 1.25, 3) * v for f, v in zip(formanti, (1, .55, .22)))
    q = np.arange(n(dur)) / n(dur)
    e = np.where(q < su, np.sin(np.pi / 2 * q / su) ** 2, np.cos(np.pi / 2 * (q - su) / (1 - su)) ** 2)
    x = filtra(x * e, 120, alto)
    return x / abs(x).max()


def strumento(programma, note, dur):
    """note: (inizio, durata, altezza, forza). Suonate con FluidR3 GM. Senza riverbero: lo mette riverbero()."""
    sf2 = glob.glob(os.path.join(SORG, '**', 'FluidR3_GM.sf2'), recursive=True)[0]
    mid = mido.MidiFile(ticks_per_beat=1000)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=1_000_000))
    tr.append(mido.Message('program_change', program=programma))
    ev = []
    for t, d, h, v in note:
        ev += [(t, 1, h, v), (t + d, 0, h, 0)]
    ora = 0
    for t, acceso, h, v in sorted(ev):
        tr.append(mido.Message('note_on' if acceso else 'note_off', note=h, velocity=v, time=int(round((t - ora) * 1000))))
        ora += int(round((t - ora) * 1000)) / 1000
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + '/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-F', d + '/a.wav', sf2, d + '/a.mid'],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(d + '/a.wav', always_2d=True)
    x = x.mean(1)[:n(dur)]
    return x / (abs(x).max() + 1e-9)


def somma(dur, *parti):
    """Mette in un ciclo parti più lunghe del ciclo: la coda rientra dall'inizio."""
    y = np.zeros(n(dur))
    for x, vol in parti:
        metti(y, x, 0, vol, giro=True)
    return y


def corpo(y, alto):
    """Le casse dei telefoni non fanno i bassi: gli armonici della saturazione ne portano il peso fra 200 e 600 Hz."""
    y = y / abs(y).max()
    arm = filtra(np.tanh(y * 6) + .5 * np.abs(np.tanh(y * 4)), 210, alto, 2)
    return filtra(y * .55 + arm * .55, 40, alto, 2)


# ---------- i due fondi degli scontri ----------
def tamburi(rng, colpi, dur, passo):
    y = np.zeros(n(dur))
    grande = strumento(116, [(0, 2.5, 41, 110)], 3)
    piccolo = strumento(116, [(0, 1.5, 48, 80)], 2)
    tom = carica('drum_tom_lo_soft.flac', .62)
    for t, v in colpi:
        x = grande if v > .5 else piccolo
        metti(y, x, t, v * rng.uniform(.9, 1.05), giro=True)
        metti(y, tom, t + rng.uniform(0, .012), v * passo, giro=True)
    return y


def scontro(rng):
    # 10 battute da 4,8 s. Le note finiscono prima che la stessa altezza riparta, sennò si spegne la seconda. Nessuna battuta uguale alla vicina, nessuna melodia: solo re e il semitono sopra.
    D, B = 48.0, 1.2
    disegni = ['x..o', 'x.o.', 'x...', 'x..oo', 'x.oo', 'x...', 'xo..', 'x..o', 'x.o', 'x.....oo']
    colpi = [(i * 4 * B + k * (4 * B / len(d if len(d) != 3 else 'xxxx')), 1 if c == 'x' else .38)
             for i, d in enumerate(disegni) for k, c in enumerate(d) if c != '.']
    t = tamburi(rng, colpi, D, .25)
    corde = strumento(43, [(i * 9.6, 9.5, h, v) for i, c in enumerate([(38, 45), (38, 39), (38, 45), (38, 44), (38, 45)])
                           for h, v in zip(c, (82, 58))], D + 1.5)
    trem = strumento(44, [(14.4, 9.0, 50, 48), (33.6, 9.4, 51, 44)], D + 1.5)
    s = somma(D, (corde, .5), (trem, .2)) * onda(D, 5, lo=.45, hi=1)
    # le corde stanno sotto i 1500 Hz: lo spazio sopra è dei dadi
    y = corpo(filtra(t, 45, 2600, 2) * 1.3 + filtra(s, 60, 1500, 2) * .8, 2600)
    return riverbero(y, rng, 1.8, .4, 1800, giro=True)


def scontro_capo(rng):
    D, B = 72.0, .9
    disegni = ['x.ox..o.', 'x..x.o..', 'x.oxo...', 'x..x..oo', 'x...x.o.'] * 4
    colpi = [(i * 4 * B + k * B / 2, 1 if c == 'x' else .42) for i, d in enumerate(disegni) for k, c in enumerate(d) if c != '.']
    colpi += [(t + .02, .6) for t in (0, 28.8, 57.6)]
    t = tamburi(rng, colpi, D, .5)
    corde = strumento(43, [(i * 7.2, 7.1, h, v) for i, c in enumerate([(38, 45), (38, 39), (36, 43), (38, 44), (38, 45)] * 2)
                           for h, v in zip(c, (92, 66))], D + 1.5)
    accordi = [(50, 57), (50, 51), (48, 55), (50, 56), (50, 57, 63), (51, 57), (48, 54), (50, 57)]
    coro = strumento(52, [(4 + i * 8.6, 7.6, h, 70) for i, c in enumerate(accordi) for h in c], D + 6)
    voci = strumento(53, [(4 + i * 8.6, 7.6, c[0] - 12, 74) for i, c in enumerate(accordi)], D + 6)
    c = somma(D, (coro, .42), (voci, .38)) * onda(D, 4, .5, .35, 1)
    s = somma(D, (corde, .45)) * onda(D, 10, lo=.6, hi=1)
    y = corpo(filtra(t, 45, 3400, 2) * 1.2 + filtra(s, 60, 1500, 2) * .8 + filtra(c, 150, 2000, 2) * 1.3, 2600)
    return riverbero(y, rng, 1.4, .3, 2200, giro=True)


# ---------- gli ambienti degli ultimi sei strati ----------
def amb_6(rng):  # Noruun: pietra, cera che cola, un gong lontano
    D = 28.0
    aria = rumore(rng, D, 90, 320) * .035 * onda(D, 2, lo=.6, hi=1)
    gocce = np.zeros(n(D))
    for t in (2.1, 5.6, 6.0, 9.8, 13.2, 16.9, 17.5, 20.4, 23.7, 26.3):
        d = np.arange(n(.09)) / SR
        f = rng.uniform(300, 460)
        g = np.sin(2 * np.pi * (f * d + f * 1.6 * d ** 2)) * np.exp(-d * 60)
        metti(gocce, busta(g, .003, .02), t, rng.uniform(.25, .5), giro=True)
    gong = np.zeros(n(D))
    metti(gong, busta(carica('perc_bell2.flac', .22), .02, 4), 10.5, .1, giro=True)
    metti(gong, busta(carica('perc_bell.flac', .16), .4, 6), 10.5, .06, giro=True)
    hum = np.zeros(n(D))
    for k in range(4):
        h = carica('ambi_haunted_hum.flac', .8)
        metti(hum, busta(h, 4, 4), k * 7, .12, giro=True)
    return aria + riverbero(gocce, rng, 3.2, .9, 2600, True) + riverbero(filtra(gong, 70, 900, 2), rng, 5, .8, 900, True) + filtra(hum, 80, 500, 2)


def amb_7(rng):  # Thessalor: marea sotto un soffitto, ossa che si toccano
    D = 28.0
    acqua = np.zeros(n(D))
    for k in range(4):
        w = carica(f'env_sounds_water.{k + 1}.ogg', .55)
        metti(acqua, busta(w, 2, 3.5), k * 7, .55, giro=True)
    acqua = filtra(acqua, 120, 1700, 2) * onda(D, 4, lo=.35, hi=1)
    marea = rumore(rng, D, 110, 420) * .1 * onda(D, 4, .06, .1, 1) ** 1.5
    ossa = np.zeros(n(D))
    for t0 in (3.2, 8.9, 10.3, 17.1, 22.6):
        t = t0
        for _ in range(rng.integers(2, 6)):
            metti(ossa, scatto(rng, [(f * .62, v, s) for f, v, s in OSSO]), t, rng.uniform(.4, 1), giro=True)
            t += rng.uniform(.07, .3)
    return riverbero(acqua + marea, rng, 2.6, .5, 1500, True) + riverbero(ossa, rng, 2, .5, 3000, True)


def amb_8(rng):  # Xhorneth: vento, catene grosse, chiavi contate
    D = 30.0
    v = rumore(rng, D, 130, 380) * onda(D, 3, lo=.25, hi=1) * .12
    v += rumore(rng, D, 480, 760, 4) * onda(D, 3, .04, .0, 1) ** 2 * .05
    ferro = [carica(f'default_metal_footstep.{k}.ogg', .42) for k in (1, 2, 3)] + [carica(f'default_dug_metal.{k}.ogg', .33) for k in (1, 2)]
    cat = np.zeros(n(D))
    for t0, m in ((1.5, 9), (9.2, 14), (15.8, 6), (21.0, 12)):
        t = t0
        for k in range(m):
            metti(cat, ferro[rng.integers(len(ferro))], t, rng.uniform(.5, 1.7) * np.sin(np.pi * (k + 1) / (m + 1)), giro=True)
            t += rng.uniform(.06, .34)
    chiavi = np.zeros(n(D))
    ch = carica('default_dug_metal.1.ogg', 1.9)
    for k in range(5):  # una alla volta, a tempo: qualcuno le conta
        metti(chiavi, ch, 25.2 + k * .72, .4, giro=True)
        metti(chiavi, ch, 25.27 + k * .72, .22, giro=True)
    return v + riverbero(filtra(cat, 90, 2600, 2), rng, 2.4, .55, 2200, True) + riverbero(filtra(chiavi, 500, 5000, 2), rng, 2.8, .7, 3500, True)


def amb_9(rng):  # Aumeril: strade vuote, porte che si muovono appena
    D = 28.0
    aria = rumore(rng, D, 170, 620) * onda(D, 2, lo=.3, hi=1) * .055
    vicolo = rumore(rng, D, 330, 430, 5) * onda(D, 3, .3) ** 3 * .035
    porte = np.zeros(n(D))
    for t, d, a, b, v in ((2.4, 1.9, 16, 34, .3), (9.7, 1.2, 30, 15, .2), (15.2, 2.4, 13, 26, .26), (23.1, 1.4, 24, 12, .18)):
        metti(porte, busta(scricchiolio(rng, d, a, b, LEGNO), .2, .4), t, v * 1.6, giro=True)
    metti(porte, carica('perc_door.flac', .6), 18.2, .22, giro=True)
    metti(porte, carica('drum_tom_lo_soft.flac', .5), 11.0, .14, giro=True)
    return aria + vicolo + riverbero(filtra(porte, 110, 2400, 2), rng, 3, .75, 1700, True)


def amb_10(rng):  # Dhurgaal: cenere che cade, un respiro ogni cinque secondi
    D = 30.0
    fondo = rumore(rng, D, 90, 260) * .05 * onda(D, 2, lo=.7, hi=1)
    cenere = rumore(rng, D, 2200, 6500) * .008 * onda(D, 3, .2, .5, 1)
    grani = np.zeros(n(D))
    for t in rng.uniform(0, D, 420):
        g = rng.standard_normal(n(.006)) * np.exp(-np.arange(n(.006)) / SR * 700)
        metti(grani, g, t, rng.uniform(.004, .03), giro=True)
    resp = np.zeros(n(D))
    for k in range(6):
        metti(resp, fiato(rng, 1.7, .55, (380, 950, 1900), 2200), k * 5 + .3, .16, giro=True)
        metti(resp, fiato(rng, 2.1, .2, (300, 760, 1600), 1700), k * 5 + 2.1, .24, giro=True)
    return fondo + cenere + filtra(grani, 1200, 7000, 2) + riverbero(resp, rng, 2.2, .5, 1500, True)


def amb_11(rng):  # il fondo: un corpo enorme che dorme
    D = 30.0
    lava = np.zeros(n(D))
    for k in range(6):
        metti(lava, busta(carica(f'env_sounds_lava.{k % 2 + 1}.ogg', .7), 2.5, 2.5), k * 5, .3, giro=True)
    petto = np.zeros(n(D))
    for k in range(3):
        metti(petto, fiato(rng, 4.6, .6, (105, 190, 330), 520), k * 10 + .2, .55, giro=True)
        metti(petto, fiato(rng, 5.0, .25, (85, 160, 280), 420), k * 10 + 4.8, .75, giro=True)
    cuore = np.zeros(n(D))
    b = busta(carica('bd_boom.flac', .7), .01, 1)
    for k in range(6):
        metti(cuore, b, k * 5 + 1.1, .45, giro=True)
        metti(cuore, b, k * 5 + 1.62, .28, giro=True)
    drone = np.zeros(n(D))
    for k in range(6):
        metti(drone, busta(carica('ambi_drone.flac', .5), 3, 3), k * 5, .16, giro=True)
    y = filtra(lava, 40, 420, 2) + petto + cuore + filtra(drone, 50, 480, 2)
    return riverbero(corpo(y, 700), rng, 4, .4, 600, True)


# ---------- i momenti ----------
def annuncio(rng):
    y = np.zeros(n(1.4))
    metti(y, busta(scricchiolio(rng, 1.15, 22, 95, LEGNO, .18), .03, .06), 0, .75)
    q = np.arange(n(1.2)) / n(1.2)
    corda = carica('ambi_glass_rub.flac', .5)[:n(1.2)]
    metti(y, busta(filtra(corda, 180, 3500, 2) * q ** 1.6, .05, .04), 0, .8)
    metti(y, carica('default_dug_metal.2.ogg', .5), 1.0, .45)
    metti(y, busta(rumore(rng, 1.15, 90, 240) * q[:n(1.15)] ** 2 * .3, .05, .05), 0, 1)
    return riverbero(y, rng, .6, .22, 3000)


def critico(rng):
    y = np.zeros(n(.8))
    metti(y, carica('perc_impact2.flac', .8), 0, .8)
    metti(y, carica('drum_bass_hard.flac', .75), 0, .9)
    metti(y, scatto(rng, OSSO, .12), .012, .5)
    # taglio netto a 0,26 s: il resto è vuoto, e il gioco abbassa anche il fondo
    y[n(.2):n(.27)] *= np.linspace(1, 0, n(.27) - n(.2)) ** 2
    y[n(.27):] = 0
    return y


def a_terra(rng):
    y = np.zeros(n(1.5))
    metti(y, carica('drum_bass_soft.flac', .6), 0, .75)
    metti(y, carica('default_dug_metal.1.ogg', .55), .03, .22)
    metti(y, carica('default_gravel_dig.1.ogg', .55), .05, .4)
    metti(y, carica('drum_bass_hard.flac', .5), .27, .8)
    metti(y, carica('default_dug_metal.2.ogg', .5), .3, .2)
    metti(y, carica('default_gravel_dig.2.ogg', .5), .36, .28)
    metti(y, busta(filtra(carica('ambi_dark_woosh.flac', .8)[n(.5):n(1.6)], 60, 500, 2), .2, .7), .38, .45)
    return riverbero(filtra(y, 45, 3200, 2), rng, 1, .3, 1500)


def ts_morte(rng):
    # un battito: due colpi sordi, il secondo più leggero, poi niente
    y = np.zeros(n(1.0))
    t = np.arange(n(.3)) / SR
    pelle = filtra(carica('drum_tom_lo_soft.flac', .55), 70, 700, 2)[:len(t)]
    for t0, v, f in ((0, 1, 62), (.28, .6, 74)):
        sordo = np.sin(2 * np.pi * (f * t + 35 * (1 - np.exp(-t * 40)) / 40)) * np.exp(-t * 17)
        metti(y, busta(sordo, .006, .05), t0, v)
        metti(y, busta(pelle * np.exp(-t * 12), .003, .05), t0, v * .9)
    return corpo(y, 900)


def punto_debole(rng):
    y = np.zeros(n(.6))
    metti(y, carica('perc_snap.flac', .7), 0, .6)
    for t, v in ((0, 1), (.045, .5), (.07, .65), (.13, .35), (.21, .4), (.24, .2), (.33, .14)):
        metti(y, scatto(rng, OSSO, .1), t, v)
    metti(y, busta(scricchiolio(rng, .3, 60, 190, OSSO), .01, .15), .04, .3)
    return riverbero(y, rng, .4, .2, 4000)


def obiettivo(rng):
    y = np.zeros(n(1.25))
    metti(y, busta(scricchiolio(rng, .42, 120, 16, FIBRA), .005, .1), 0, .55)
    metti(y, busta(filtra(carica('guit_e_slide.flac', .5)[:n(.6)], 80, 900, 2), .005, .45), 0, .5)
    metti(y, fiato(rng, .8, .22, (460, 1250, 2500), 3000), .42, .55)
    return riverbero(y, rng, .7, .25, 2500)


def visione(rng):
    # sillabe di solo fiato, senza parole, girate al contrario
    y = np.zeros(n(1.5))
    t = .1
    for f in ((320, 1900, 2700), (620, 1100, 2400), (420, 900, 2300), (300, 2100, 2900), (560, 1300, 2500), (380, 800, 2200)):
        d = rng.uniform(.13, .24)
        metti(y, fiato(rng, d, .2, f, 3000), t, rng.uniform(.6, 1))
        metti(y, busta(rumore(rng, .04, 1800, 3400) * .1, .004, .03), t, rng.uniform(.4, 1))
        t += d * rng.uniform(.8, 1.05)
    y = riverbero(y, rng, .9, .7, 2400)[::-1]
    coro = filtra(carica('ambi_choir.flac', .5)[:n(1.4)], 100, 900, 2)[::-1]
    metti(y, busta(coro, .5, .1), .05, .3)
    return busta(filtra(y, 130, 2600, 2), .12, .06)


def segreto(rng):
    y = np.zeros(n(1.5))
    fiamma = rumore(rng, .5, 200, 900) * (1 + .6 * np.sin(2 * np.pi * 11 * np.arange(n(.5)) / SR)) * .05
    metti(y, busta(fiamma, .15, .02), 0, 1)
    metti(y, busta(filtra(carica('default_snow_footstep.1.ogg', .8), 150, 2500, 2), .002, .08), .46, .35)
    d = n(.42)
    metti(y, rumore(rng, .42, 2600, 7500) * np.exp(-np.arange(d) / SR * 11) * .13, .5, 1)
    metti(y, fiato(rng, .75, .15, (260, 600, 1500), 1400), .7, .12)
    return riverbero(y, rng, .8, .25, 3000)


# ---------- le regole degli strati ----------
def nebbia(rng):
    y = np.zeros(n(1.1))
    for k in range(4):
        p = filtra(carica(f'default_snow_footstep.{k + 1}.ogg', .82), 90, 3800 / 2.1 ** k, 2)
        metti(y, busta(p, .002, .05), k * .24, .95 * .56 ** k)
    metti(y, busta(rumore(rng, 1.05, 250, 900) * onda(1.05, 1) * .012, .1, .2), 0, 1)
    return riverbero(y, rng, .7, .1, 1500)


def rumore_(rng):
    y = np.zeros(n(1.1))
    p = carica('default_metal_footstep.1.ogg', .55)
    s = carica('default_gravel_dig.1.ogg', .7)
    for t, v, a in ((0, 1, 4500), (.2, .38, 1900), (.4, .17, 1100)):
        metti(y, filtra(p, 80, a, 2), t, v * .7)
        metti(y, filtra(s, 80, a, 2), t, v * .5)
    # la testa che si volta: stoffa e due vertebre
    metti(y, busta(filtra(carica('default_sand_footstep.1.ogg', .6), 300, 3000, 2), .03, .08), .68, .3)
    metti(y, scatto(rng, OSSO, .08), .76, .28)
    metti(y, scatto(rng, OSSO, .08), .84, .4)
    return riverbero(y, rng, .9, .1, 2200)


def corrente(rng):
    y = np.zeros(n(1.25))
    w = carica('env_sounds_water.1.ogg', .8)[:n(1.2)]
    q = np.arange(len(w)) / len(w)
    e = np.sin(np.pi * q ** .7) ** 1.5
    metti(y, w * e, 0, .5)
    metti(y, rumore(rng, 1.2, 180, 900)[:len(e)] * e * .1, 0, 1)
    metti(y, busta(scricchiolio(rng, .5, 26, 70, LEGNO), .05, .05), .3, .6)
    metti(y, carica('default_dig_choppy.1.ogg', .55), .78, .9)
    metti(y, carica('default_dig_choppy.2.ogg', .5), .9, .7)
    return riverbero(filtra(y, 60, 5000, 2), rng, .6, .2, 2500)


def lanterna(rng):
    y = np.zeros(n(.75))
    metti(y, busta(scricchiolio(rng, .16, 90, 150, [(1250, 1, 60), (2480, .6, 80), (3900, .3, 120)], .06), .01, .05), 0, .3)
    metti(y, carica('doors_glass_door_open.ogg', 1.15), .1, .6)
    metti(y, carica('default_metal_footstep.3.ogg', 1.3), .13, .35)
    t = np.arange(n(.5)) / SR
    metti(y, busta(rumore(rng, .5, 160, 1100) * (1 + .8 * np.sin(2 * np.pi * (9 * t + 9 * t ** 2))) * np.exp(-t * 4) * .13, .04, .1), .22, 1)
    return riverbero(y, rng, .4, .15, 4000)


def scala(rng):
    D = 3.0
    q = np.arange(n(D)) / n(D)
    corsa = rumore(rng, D, 700, 2600) * .1 * np.minimum(1, q * 12) * (1 - q) ** 1.1
    y = np.zeros(n(D))
    metti(y, corsa, 0, 1)
    metti(y, scricchiolio(rng, D, 38, 74, FIBRA, .12) * np.minimum(1, q * 14) * (1 - q) ** 1.2, 0, .5)
    metti(y, scricchiolio(rng, .3, 18, 50, LEGNO), 0, .5)
    # si allontana: più la corda scende, più si sente solo la caverna. Non arriva.
    m = len(y)
    lontano = filtra(y, 150, 900, 2)
    y = y * (1 - q) + lontano * q * 1.5
    return busta(riverbero(y, rng, 2.4, .5, 1800)[:m], .01, .5)


FONDI = {'scontro': scontro, 'scontro_capo': scontro_capo, 'amb_6': amb_6, 'amb_7': amb_7, 'amb_8': amb_8, 'amb_9': amb_9, 'amb_10': amb_10, 'amb_11': amb_11}
MOMENTI = {'annuncio': annuncio, 'critico': critico, 'a_terra': a_terra, 'ts_morte': ts_morte, 'punto_debole': punto_debole, 'obiettivo': obiettivo,
           'visione': visione, 'segreto': segreto, 'nebbia': nebbia, 'rumore': rumore_, 'corrente': corrente, 'lanterna': lanterna, 'scala': scala}


def misura(wav):
    """Volume percepito (LUFS). I suoni brevi si ripetono fino a 3 s: la misura vuole almeno 0,4 s."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])


def fai(nome):
    giro = nome in FONDI
    y = (FONDI.get(nome) or MOMENTI[nome])(np.random.default_rng(sum(map(ord, nome)) * 7919))
    y = y - y.mean()
    dur = len(y) / SR
    with tempfile.TemporaryDirectory() as d:
        y = y / abs(y).max() * .5
        sf.write(d + '/m.wav', y if giro else np.tile(y, int(3 / dur) + 1), SR, subtype='FLOAT')
        # come i file che c'erano già: fondi a -28,5 LUFS, momenti a -19; visione e segreto restano sotto voce
        scopo = -28.5 if giro else {'visione': -25, 'segreto': -23, 'nebbia': -21}.get(nome, -19)
        y = y * 10 ** ((scopo - misura(d + '/m.wav')) / 20)
        tetto = 10 ** (-2 / 20)
        if giro:
            m = n(MARGINE)
            y = np.concatenate([y[-m:], y, y[:m]])
        else:
            y = busta(y, .001, .03)
        picco = abs(y).max()
        if picco > tetto:  # limite morbido sopra i tre quarti, mai oltre il tetto
            s = tetto * .75
            sopra = abs(y) > s
            y[sopra] = np.sign(y[sopra]) * (s + (tetto - s) * np.tanh((abs(y[sopra]) - s) / (tetto - s)))
        sf.write(d + '/a.wav', y, SR, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '80k',
                        '-map_metadata', '-1', os.path.join(RADICE, 'sfx', nome + '.mp3')], check=True)
    return f'{nome:14s} {dur:6.2f} s  {os.path.getsize(os.path.join(RADICE, "sfx", nome + ".mp3")) // 1000:4d} KB  picco {20 * np.log10(picco):.1f} dB'


if __name__ == '__main__':
    scelti = sys.argv[2:] or [*FONDI, *MOMENTI]
    with Pool(min(4, os.cpu_count() or 1)) as p:
        for r in p.imap(fai, scelti):
            print(r, flush=True)
