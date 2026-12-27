#!/usr/bin/env python3
"""Musica di Il Baratro: sei brani originali, scritti qui nota per nota e suonati con FluidR3 (MIT).

Uso: python3 scripts/suoni/musica.py <cartella sorgenti> [nome ...]
Servono le stesse cose di genera.py; dalla cartella sorgenti usa solo FluidR3_GM.sf2.

Tutti i brani nascono da un motivo solo, «la corda»: re, il semitono sopra, di nuovo re, poi giù al la.
Lo stesso semitono è nei tamburi dello scontro (genera.py). Scendendo il motivo si spezza; nel finale si apre in maggiore.
Non sono cicli: il gioco li suona una volta e poi lascia lunghi silenzi (js/sfx.js, musica).
"""
import glob
import os
import subprocess
import sys
import tempfile

import mido
import numpy as np
import soundfile as sf

import genera as g
from genera import SR, busta, filtra, metti, n, riverbero, rumore

CELLO, VIOLA, CONTRABBASSO, TREMOLO = 42, 41, 43, 44
ARCHI, CORO, ORGANO, CAMPANE, ARPA, CHITARRA, CORNO = 49, 52, 19, 14, 46, 24, 69


def suona(rng, programma, note, dur, arco=False, forza=1.0):
    """note: (inizio, durata, altezza, forza 0-127). arco = ogni nota cresce e cala, come un respiro."""
    sf2 = glob.glob(os.path.join(g.SORG, '**', 'FluidR3_GM.sf2'), recursive=True)[0]
    ev = []
    for i, (t, d, h, v) in enumerate(note):
        # un canale a nota, a rotazione: il respiro di una non tocca la coda dell'altra
        c, t, v = i % 8, max(.02, t + rng.normal(0, .02)), int(np.clip(v + rng.normal(0, 4), 1, 127))
        for q in np.linspace(0, 1, 25):
            e = 58 + 66 * np.sin(np.pi * q ** .75) if arco and d > 1.4 else 100
            ev.append((t + d * q, 1, mido.Message('control_change', channel=c, control=11, value=int(np.clip(e, 1, 127)))))
        ev += [(t, 2, mido.Message('note_on', channel=c, note=h, velocity=v)), (t + d * (1.05 if arco else 1), 0, mido.Message('note_off', channel=c, note=h))]
    mid = mido.MidiFile(ticks_per_beat=1000)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=1_000_000))
    for c in range(8):
        tr.append(mido.Message('program_change', channel=c, program=programma))
    ora = 0
    for t, _, m in sorted(ev, key=lambda x: (x[0], x[1])):
        passo = max(0, int(round(t * 1000)) - ora)
        ora += passo
        tr.append(m.copy(time=passo))
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + '/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-F', d + '/a.wav', sf2, d + '/a.mid'],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(d + '/a.wav', always_2d=True)
    x = x.mean(1)[:n(dur)]
    x = np.pad(x, (0, n(dur) - len(x)))
    return forza * x / (abs(x).max() + 1e-9)


def accordi(battute, v=54):
    """battute: (inizio, durata, [altezze])"""
    return [(t, d, h, v) for t, d, hh in battute for h in hh]


def sposta(note, dt=0.0, tono=0, tempo=1.0, v=0):
    return [(t * tempo + dt, d * tempo, h + tono, f + v) for t, d, h, f in note]


# il motivo e le sue due risposte
CORDA = [(0, 3, 62, 70), (3, 1, 63, 78), (4, 4, 62, 66), (8, 2, 57, 62), (10, 2, 58, 70), (12, 5, 57, 60)]
RISPOSTA = [(0, 3, 65, 78), (3, 1, 63, 72), (4, 2, 62, 70), (6, 2, 60, 66), (8, 3, 58, 70), (11, 1, 60, 64), (12, 6, 57, 60)]
SALITA = [(0, 3, 62, 72), (3, 1, 63, 78), (4, 3, 65, 82), (7, 3, 67, 92), (10, 1, 65, 82), (11, 3, 63, 80), (14, 2, 60, 70), (16, 7, 62, 66)]


def tema(rng):
    D = 74
    basso = accordi([(0, 8, [38, 45]), (8, 4, [38, 41]), (12, 7, [38, 45]), (19, 4, [34, 41]), (23, 4, [36, 43]), (27, 4, [31, 38]), (31, 7, [33, 38]),
                     (40, 4, [38, 45]), (44, 3, [34, 41]), (47, 4, [39, 46]), (51, 5, [36, 43]), (56, 11, [38, 45])], 58)
    coro = accordi([(40, 4, [53, 57]), (44, 3, [53, 58]), (47, 4, [55, 58]), (51, 5, [55, 60]), (56, 10, [53, 57])], 50)
    y = suona(rng, CELLO, CORDA + sposta(RISPOSTA, 19) + sposta(SALITA, 40), D, True, .8)
    y += suona(rng, CONTRABBASSO, basso, D, True, .42) + suona(rng, CORO, coro, D, True, .3)
    y += suona(rng, CAMPANE, [(0, 6, 50, 50), (40, 6, 50, 56), (56, 8, 50, 46)], D, False, .16)
    return riverbero(y, rng, 3.6, .42, 3400)


def campo(rng):
    # l'unico brano caldo: una chitarra vicino al fuoco, il motivo senza il semitono che fa paura
    D, B = 78, 6.0
    giro = [[50, 57, 62, 65], [53, 60, 65, 69], [48, 55, 60, 64], [55, 58, 62, 67], [46, 53, 62, 65], [53, 57, 60, 65], [55, 58, 62, 67], [45, 57, 61, 64], [50, 57, 62, 65], [46, 53, 62, 65], [48, 55, 60, 64], [50, 57, 62, 66]]
    dita = [0, 1, 2, 3, 2, 1, 2, 1]
    corde = [(i * B + k * B / 8 + rng.normal(0, .02), 2.6, a[d], (74 if k == 0 else 52) - (6 if k > 4 else 0)) for i, a in enumerate(giro) for k, d in enumerate(dita) if not (i == 11 and k > 3)]
    canto = [(12, 3, 64, 58), (15, 3, 62, 56), (18, 5, 58, 54), (24, 3, 65, 64), (27, 1.5, 64, 60), (28.5, 1.5, 62, 58), (30, 5, 60, 58), (36, 3, 62, 60), (39, 3, 58, 56), (42, 5, 57, 54),
             (48, 3, 62, 62), (51, 1.5, 64, 62), (52.5, 1.5, 65, 66), (54, 4, 65, 66), (58, 2, 62, 60), (60, 3, 64, 62), (63, 3, 60, 56), (66, 8, 62, 54)]
    y = suona(rng, CHITARRA, corde, D, False, .7) + suona(rng, VIOLA, canto, D, True, .42)
    return riverbero(y, rng, 1.6, .26, 4200)


def alto(rng):
    # cerchi 1-4: un'arpa bassa che conta i passi, il violoncello prova il motivo e si ferma
    D, P = 72, 1.5
    passi = [50, 57, 62, 57, 50, 57, 63, 57]
    arpa = [(i * P, 4, passi[i % 8] - (12 if i % 8 == 0 else 0), 72 if i % 8 == 0 else 48) for i in range(43) if i % 8 != 5 and not 24 <= i < 27]
    canto = sposta(CORDA, 12) + [(41, 2, 65, 72), (43, 1, 63, 74), (44, 5, 62, 64), (51, 3, 55, 60), (54, 1, 57, 62), (55, 2, 58, 70), (57, 8, 57, 58)]
    letto = accordi([(24, 9, [38, 45]), (41, 8, [34, 41]), (51, 5, [31, 38]), (57, 10, [33, 38])], 46)
    y = suona(rng, ARPA, arpa, D, False, .55) + suona(rng, CELLO, canto, D, True, .6) + suona(rng, CONTRABBASSO, letto, D, True, .34)
    return riverbero(y, rng, 3.0, .38, 3000)


def mezzo(rng):
    # cerchi 5-8: campane lontane e un organo che tiene il fiato; il corno insegue sé stesso
    D = 76
    camp = [(0, 7, 50, 70), (7, 6, 57, 48), (13, 7, 51, 62), (26, 7, 50, 66), (33, 6, 58, 46), (39, 7, 57, 52), (52, 7, 50, 64), (59, 8, 51, 54), (65, 9, 50, 44)]
    organo = accordi([(4, 11, [38, 45, 50]), (15, 10, [39, 46, 51]), (27, 11, [34, 41, 50]), (38, 11, [36, 43, 51]), (51, 17, [38, 45, 50])], 44)
    corno = sposta(CORDA, 8, 0, 1.0, -4) + sposta(RISPOSTA, 29) + sposta(CORDA[:3], 52)
    eco = sposta(CORDA, 11, -12, 1.0, -16) + sposta(RISPOSTA, 32, -12, 1.0, -14)
    y = suona(rng, CAMPANE, camp, D, False, .34) + suona(rng, ORGANO, organo, D, False, .24) + suona(rng, CORNO, corno, D, True, .44) + suona(rng, CELLO, eco, D, True, .34)
    return riverbero(y, rng, 5.0, .55, 2600)


def fondo(rng):
    # cerchi 9-12: il motivo rovesciato e lentissimo, voci a distanza di semitono, nessun passo da contare
    D = 80
    rovescio = [(4, 7, 50, 56), (11, 2.5, 49, 64), (13.5, 8, 50, 54), (24, 5, 55, 60), (29, 4, 54, 62), (33, 9, 55, 54), (46, 6, 50, 58), (52, 3, 51, 68), (55, 15, 49, 52)]
    coro = accordi([(12, 11, [62, 63]), (30, 12, [55, 56, 67]), (50, 12, [61, 62]), (63, 13, [49, 56, 61])], 42)
    trem = accordi([(0, 12, [26 + 12, 39]), (22, 10, [36, 37]), (44, 9, [38, 44]), (58, 16, [37, 38])], 40)
    y = suona(rng, CONTRABBASSO, sposta(rovescio, 0, -12), D, True, .5) + suona(rng, CELLO, rovescio, D, True, .26) + suona(rng, CORO, coro, D, True, .42) + suona(rng, TREMOLO, trem, D, True, .26)
    y += .012 * rumore(rng, D, 180, 700) * g.onda(D, 9)
    return riverbero(y, rng, 6.0, .6, 2200)


def fine(rng):
    # la corda si scioglie: il motivo intero, tutti insieme, e l'ultima volta il semitono scende sul re maggiore
    D = 92
    canto = sposta(CORDA, 2) + sposta(SALITA, 21) + sposta(SALITA, 46, 12, 1.0, 6)[:-3] + [(57, 3, 75, 88), (60, 3, 72, 80), (63, 3, 74, 84), (66, 3, 69, 74), (69, 1, 70, 76), (70, 4, 69, 72), (74, 12, 66, 62)]
    seconda = [(46, 4, 65, 60), (50, 3, 70, 64), (53, 4, 70, 68), (57, 3, 67, 66), (60, 3, 63, 62), (63, 7, 65, 60), (70, 4, 61, 58), (74, 12, 62, 56)]
    basi = [(2, 8, [38, 45]), (10, 9, [38, 41]), (21, 4, [38, 45]), (25, 3, [34, 41]), (28, 4, [39, 46]), (32, 5, [36, 43]), (37, 8, [38, 45]),
            (46, 4, [38, 45]), (50, 3, [34, 46]), (53, 4, [39, 46]), (57, 6, [36, 48]), (63, 3, [38, 45]), (66, 4, [34, 41]), (70, 4, [33, 45]), (74, 13, [38, 45])]
    coro = accordi([(46, 4, [57, 62]), (50, 3, [58, 62]), (53, 4, [58, 63]), (57, 6, [55, 60]), (63, 3, [57, 62]), (66, 4, [58, 62]), (70, 4, [57, 64]), (74, 12, [57, 62])], 56)
    y = suona(rng, CELLO, sposta(canto[:14], 0) , D, True, .6) + suona(rng, VIOLA, canto[14:] + seconda, D, True, .5)
    y += suona(rng, ARCHI, accordi(basi, 56) + canto[14:], D, True, .44) + suona(rng, CONTRABBASSO, accordi(basi, 56), D, True, .32) + suona(rng, CORO, coro, D, True, .36)
    y += suona(rng, CAMPANE, [(2, 6, 50, 46), (46, 6, 50, 60), (74, 9, 50, 54), (78, 9, 57, 40)], D, False, .18)
    return riverbero(y, rng, 4.0, .44, 3800)


BRANI = {'mus_tema': tema, 'mus_campo': campo, 'mus_alto': alto, 'mus_mezzo': mezzo, 'mus_fondo': fondo, 'mus_fine': fine}


def fai(nome):
    rng = np.random.default_rng(sum(map(ord, nome)))
    y = busta(filtra(BRANI[nome](rng), 45, 9000, 2), .05, 3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', .8 * y / abs(y).max(), SR)
        # stesso volume percepito per tutti; le casse dei telefoni non reggono i picchi
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-af', 'loudnorm=I=-20:TP=-2:LRA=11', '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '72k',
                        os.path.join(g.RADICE, 'sfx', nome + '.mp3')], check=True)
    return f'{nome} {len(y) / SR:.0f}s'


if __name__ == '__main__':
    for nome in sys.argv[2:] or BRANI:
        print(fai(nome), flush=True)
