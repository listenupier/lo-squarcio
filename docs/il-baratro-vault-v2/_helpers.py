#!/usr/bin/env python3
"""Funzioni comuni dei generatori dei capitoli del vault v2."""
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "04 Capitoli")
os.makedirs(OUT, exist_ok=True)


def C(t, dest, prova=None, req=None, ok="", ko=None, eok="", eko=""):
    return dict(t=t, d=dest, prova=prova, req=req, ok=ok, ko=ko, eok=eok, eko=eko)


def S(id, tit, img, testo, scelte, dialogo=(), amb="", reg="", log=("", "", "", ""), cond=None):
    return dict(id=id, tit=tit, img=img, testo=testo, scelte=scelte, dialogo=dialogo, amb=amb, reg=reg, log=log, cond=cond)


def scena(s):
    r = [f"### SCENA {s['id']} — {s['tit']}", f"Immagine: {s['img']}"]
    if s["cond"]:
        r.append(f"Condizione: {s['cond']}")
    r.append("Testo: " + s["testo"])
    r.append("")
    if s["dialogo"]:
        r.append("DIALOGO")
        for chi, tono, frase in s["dialogo"]:
            r.append(f"- {chi} ({tono}): «{frase}»")
        r.append("")
    r.append("SCELTE")
    for i, c in enumerate(s["scelte"], 1):
        r.append(f"{i}. {c['t']} → {c['d']}")
        if c["req"]:
            r.append(f"   Requisito: {c['req']}")
        if c["prova"]:
            r.append(f"   Prova: {c['prova']}")
        if c["ok"]:
            e = f" Effetti: {c['eok']}" if c["eok"] else ""
            r.append(f"   Riuscita: {c['ok']}{e}")
        if c["ko"]:
            e = f" Effetti: {c['eko']}" if c["eko"] else ""
            r.append(f"   Fallimento: {c['ko']}{e}")
    r.append("")
    r.append("AMBIENTE")
    r.append(f"- {s['amb'] or 'Un dettaglio della stanza, fermo.'}")
    r.append("")
    r.append("REGIA")
    r.append(f"- {s['reg'] or 'Pausa prima di girare la carta.'}")
    r.append("")
    r.append("LOG")
    sc, pe, se, ap = s["log"]
    r.append(f"- Scoperto: {sc or 'nulla di nuovo'}")
    r.append(f"- Personaggi: {pe or 'nessuno'}")
    r.append(f"- Segni: {se or 'nessuno'}")
    r.append(f"- Aperto: {ap or 'nulla'}")
    r.append("")
    return "\n".join(r)


def capitolo(id, titolo, strato, atto, sinossi, apertura, k1, k2, boss, chiusura, personaggi, creati, letti, scene, collegamenti):
    fm = ["---", "tipo: capitolo", f"id: {id}", f"titolo: {titolo}", f'strato: "[[{strato}]]"', "movimento: I", f"atto: {atto}",
          "versioni: [A]", "personaggi: [" + ", ".join(personaggi) + "]", "segni_creati: [" + ", ".join(creati) + "]",
          "segni_letti: [" + ", ".join(letti) + "]", "stato: bozza v2", "---"]
    r = ["\n".join(fm), f"# {id.upper()} {titolo}", "", f"**Sinossi.** {sinossi}", "", "## Struttura",
         f"- **APERTURA**: {apertura}", f"- **CHIAVE 1**: {k1[0]} (dopo la {k1[1]}ª stanza)", f"- **CHIAVE 2**: {k2[0]} (dopo la {k2[1]}ª stanza)",
         f"- **BOSS**: {boss}", f"- **CHIUSURA**: {chiusura}", "", "Scene di raccordo e di bivio: " + ", ".join(s["id"] for s in scene if s["id"] not in (apertura, k1[0], k2[0], chiusura)) + ".", "",
         "## Collegamenti", collegamenti, "", "## Versione A (completa)", ""]
    for s in scene:
        r.append(scena(s))
    path = os.path.join(OUT, f"{id.upper()} {titolo}.md")
    open(path, "w", encoding="utf-8").write("\n".join(r) + "\n")
    return path


