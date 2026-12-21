#!/usr/bin/env python3
"""Genera i capitoli C01-C08 (atto I) del vault v2 nel formato di scripts/vault-import.js.
Uso: python3 gen_atto1.py   (scrive in '04 Capitoli/')."""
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


NOME_PERS = "Caldrith Venn"

# ---------------------------------------------------------------- C01
capitolo("c01", "La chiamata", "01 Haldrim", "I",
  "Aldrenn è una città ricca e ordinata che brucia lumite senza chiedersi cosa sia. Il mercante Caldrith Venn paga in anticipo la discesa a Haldrim per una cassa sigillata. Sulle scale c'è un uomo che non ha ombra, e in fondo la cassa canta.",
  "c01_sala", ("c01_scale", 2), ("c01_cassa", 4), "nessuno", "c01_risalita",
  ["Caldrith Venn"], ["c01_anticipo_preso", "c01_domanda_fatta", "c01_cassa_aperta", "c01_cassa_sigillata", "c01_uomo_senza_ombra"], [],
  [
   S("c01_sala", "La sala di legno scuro", "tazza_tavolo",
     "Caldrith Venn vi riceve in una sala di legno scuro, con un cappotto blu e guanti sottili. Il suo sorriso non cambia mai, nemmeno quando parla di cose tristi. Sul tavolo ci sono una borsa di monete nuove e un foglio con un solo indirizzo: Haldrim, la prima cantina sotto la città. Chiede una cassa sigillata. Paga adesso. «Nessuno qui fa domande», dice, «è per questo che le case sono pulite.»",
     [C("Accettate senza fare domande", "c01_anticipo", ok="Le monete sono fredde e perfette. Il mercante annuisce, come a un conto che torna.", eok="lumite 40, +segno: c01_anticipo_preso"),
      C("Chiedete cosa c'è nella cassa", "c01_anticipo", prova="MEN 12", ok="«Ciò che la città ha già dimenticato», dice, e per un attimo il sorriso resta fermo un battito di troppo.", eok="xp 15, +segno: c01_domanda_fatta", ko="«Le domande si pagano a parte.» Vi accorgete di non ricordare il colore dei suoi occhi.", eko="eco +1"),
      C("Rifiutate e uscite", "c01_anticipo", ok="Non vi ferma. «Come volete.» Fuori, sul tavolo che non vedete più, la borsa è già sparita e voi avete la tasca pesante.", eok="lumite 20")],
     dialogo=[("Caldrith Venn", "gentile, sempre uguale", "Una cantina, una cassa, una porta che si apre da sola. Vi aspetterò a casa.")],
     amb="Sul camino brucia un blocco di lumite grigia: nessuno nella sala lo guarda.",
     reg="Silenzio. Il tintinnio delle monete che cadono sul legno, una per una.",
     log=("Il mercante ingaggia il gruppo e paga in anticipo.", "Caldrith Venn", "+c01_anticipo_preso ?c01_domanda_fatta", "Cosa c'è nella cassa")),
   S("c01_anticipo", "Le monete nuove", "lumite",
     "Fuori, la città brilla. Ogni lampione ha una scheggia grigia nel vetro e ogni finestra è chiusa. Le monete in tasca sono nuove, senza usura, senza testa né croce: sopra c'è un nome diverso su ognuna, troppo piccolo da leggere. Una lampionaia sistema una scheggia e non alza gli occhi.",
     [C("Chiedete alla lampionaia da dove viene la lumite", "c01_lampade", ok="«Dalle cantine», dice. «Poi dal Concilio. Poi basta.»", eok="xp 10"),
      C("Controllate i nomi sulle monete", "c01_lampade", prova="MEN 14", ok="Su una moneta leggete: Ysolde. Qualcuno ha inciso un nome vero su una moneta.", eok="xp 15, +segno: c01_nome_moneta", ko="I segni si confondono. Vi ricordate di aver visto un nome, ma non quale.", eko="eco +1"),
      C("Tirate dritto verso le scale", "c01_lampade", ok="La città non vi trattiene. Questo è già il sospetto.")],
     amb="Le scalinate di Aldrenn sono pulite come un tavolo apparecchiato.",
     reg="Rumore di carrucole lontane, poi il passo della lampionaia che si allontana.",
     log=("Le monete portano nomi.", "una lampionaia", "?c01_nome_moneta", "Di chi sono i nomi")),
   S("c01_lampade", "I lampioni", "lanterna",
     "Il quartiere finisce in una piazzetta con una porta bassa, senza stemma. Dietro di voi i lampioni si accendono uno a uno e sembrano guardarvi. Una guardia del Concilio sorveglia la porta. Non vi saluta e non chiede carte: scosta un chiavistello, come se foste attesi. Dall'interno sale un fiato caldo che sa di cera e di ferro.",
     [C("Passate davanti alla guardia", "c01_scale", ok="Non vi guarda in faccia. Vi guarda i piedi."),
      C("Provate a parlare con la guardia", "c01_scale", prova="AGI 12", ok="Lei muove le labbra senza suono: «Scendete in fretta. Più tardi chiudono.»", eok="xp 10", ko="Si volta, offesa o spaventata. La porta si chiude un attimo dopo che l'avete passata.", eko="vita -1"),
      C("Aspettate che i lampioni si spengano", "c01_scale", ok="Non si spengono. Qualcosa nella luce non vuole che aspettiate.", eok="eco +1")],
     amb="Un cane scuro in fondo alla piazzetta non abbaia: osserva.",
     reg="Il crepitio della lumite nei vetri, regolare come un respiro.",
     log=("L'ingresso è sorvegliato dal Concilio ma lascia passare.", "una guardia", "nessuno", "Perché lasciano passare")),
   S("c01_scale", "Le scale", "scala_calda",
     "Le scale puzzano di cera e di sangue vecchio. A metà discesa un uomo vi aspetta contro il muro, in giacca da cantiniere. La lanterna lo illumina bene, eppure il muro dietro di lui resta pulito: non ha ombra. Nessuno dei vostri compagni sembra notarlo, tranne chi guarda a lungo. L'uomo vi saluta con un cenno e riprende a contare i gradini.",
     [C("Chiedete come si chiama", "c01_cantine", prova="MEN 13", ok="«Non c'è un nome per quello che faccio», dice, e sul muro una crepa si allunga di un dito.", eok="xp 15, +segno: c01_uomo_senza_ombra", ko="Vi risponde con il vostro nome. Non l'avete detto.", eko="eco +1"),
      C("Guardate per terra dietro di lui", "c01_cantine", prova="AGI 12", ok="Nessuna ombra, e nessun sangue sul gradino: lo hanno già lavato.", eok="xp 10, +segno: c01_uomo_senza_ombra"),
      C("Scendete fingendo di non vederlo", "c01_cantine", ok="Lui conta fino a nove, poi smette. Al decimo gradino ripete da capo.")],
     dialogo=[("L'uomo senza ombra", "piano, pacifico", "Il primo strato non è mai vuoto, signori. Solo ben tenuto.")],
     amb="Le candele alle pareti sono tutte spente da poco: il fumo sale ancora.",
     reg="Il conteggio dei gradini, sempre a mezza voce, sfasato rispetto ai vostri passi.",
     log=("Un uomo senza ombra sorveglia le scale.", "l'uomo senza ombra", "+c01_uomo_senza_ombra", "Chi lo ha messo lì")),
   S("c01_cantine", "Le cantine", "ossa",
     "A Haldrim le volte sono basse e i ganci pendono dalle travi, in file, vuoti. Qualcuno ha lavato il pavimento con l'acqua, ma il sangue è rimasto nella calce. In fondo, su un tavolo, c'è una cassa di legno scuro, sigillata in cera nera. Canta, appena: una nota sola, bassa, come un bicchiere di vetro sfiorato.",
     [C("Avvicinatevi alla cassa", "c01_cassa", ok="Il canto scende di mezzo tono, quasi a farsi ascoltare."),
      C("Esaminate prima i ganci", "c01_cassa", prova="AGI 13", ok="Su ogni gancio, in ordine, c'è un'incisione: una data. L'ultima è di tre giorni fa.", eok="xp 15", ko="Un gancio vi sfila di mano la lanterna. Ha preso peso, o voi forza.", eko="vita -2"),
      C("Chiamate ad alta voce", "c01_cassa", ok="L'eco torna con una sillaba in più. Nessuno risponde, ma qualcosa muove un passo sopra le travi.", eok="eco +1")],
     amb="L'aria è più calda al centro della stanza che alle pareti.",
     reg="La nota della cassa, e sotto una seconda nota, quasi inudibile, che non è la sua.",
     log=("Haldrim è un'antica cantina di macello con date sui ganci.", "nessuno", "nessuno", "Chi macellava qui")),
   S("c01_cassa", "La cassa", "lumite",
     "La cera nera si stacca in scaglie sottili. Dentro il legno c'è un vuoto grande quanto una mano, e nel vuoto una scheggia di lumite bianca con un foro al centro. Il canto è uno solo, adesso, e conta: un nome per ogni battuta. Non conoscete nessuno dei nomi.",
     [C("Aprite la cassa fino in fondo", "c01_risalita", prova="MEN 13", ok="La scheggia smette di cantare. Uno dei nomi è il vostro, ma al passato.", eok="xp 20, +segno: c01_cassa_aperta", ko="Un nome entra nella testa di uno di voi e non esce: non è il suo.", eko="eco +2, +segno: c01_cassa_aperta"),
      C("Richiudete la cassa così com'è", "c01_risalita", ok="La cera non si ricompone. Basta il legno a tenere il canto basso.", eok="+segno: c01_cassa_sigillata"),
      C("Spaccate la scheggia", "c01_risalita", ok="La scheggia si apre senza rumore. Un respiro scende per le scale, come se qualcosa fosse stato liberato.", eok="xp 15, eco +1, +segno: c01_cassa_aperta")],
     amb="La cera nera, a terra, forma da sola una piccola croce.",
     reg="Il canto smette in mezzo a un nome. Silenzio piatto, poi un respiro lontano.",
     log=("La cassa contiene una scheggia di lumite che canta nomi.", "nessuno", "+c01_cassa_aperta +c01_cassa_sigillata", "Perché Venn la vuole")),
   S("c01_risalita", "La risalita", "porta",
     "Risalite con la cassa. All'ultimo gradino Caldrith Venn è già lì, a un passo dalla porta, con la mano guantata aperta come per una stretta. Il suo sorriso è uguale a prima. Prende la cassa senza guardarla e vi dice di tornare più tardi: ci sarà un altro incarico, più giù. La porta si chiude da sola.",
     [C("Chiedete cosa farà della cassa", "fine_capitolo", prova="MEN 13", ok="«La custodirò», dice. Un lampione fuori si spegne e non si riaccende.", eok="xp 15", ko="«La città se ne occupa.» Vi sembra di non aver chiesto niente.", eko="eco +1"),
      C("Prendete il compenso e andate", "fine_capitolo", ok="La borsa è più pesante di come l'avete lasciata.", eok="lumite 60"),
      C("Guardate l'ombra del mercante sul muro", "fine_capitolo", prova="AGI 14", ok="C'è, ma è più alta di lui e non ha la sua stessa forma.", eok="xp 20, +segno: c01_uomo_senza_ombra")],
     dialogo=[("Caldrith Venn", "caldo, definitivo", "Un lavoro fatto bene non si ringrazia. Si ricorda.")],
     amb="Il pavimento della sala è tiepido, come se la cantina respirasse sotto.",
     reg="La porta si chiude con un solo scatto, senza maniglia.",
     log=("Il mercante riprende la cassa e promette un altro incarico.", "Caldrith Venn", "?c01_cassa_aperta ?c01_cassa_sigillata", "Cosa c'è sotto Haldrim")),
  ],
  "- Viene da: niente. È l'inizio della campagna.\n- Porta a: `c01_cassa_aperta` e `c01_cassa_sigillata` pesano in C08 (il Lutto); `c01_uomo_senza_ombra` torna in C16, quando Caldrith Venn si rivela.")

# ---------------------------------------------------------------- C02
capitolo("c02", "La Maestra", "01 Haldrim", "I",
  "Sotto la cantina c'è una cella. Il Concilio Ornath ha legato Ysolde Marrenth a una sedia di ferro per averle chiesto dove vanno i nomi bruciati. Le hanno spezzato le dita una dopo l'altra. Quando entrate, respira ancora.",
  "c02_cella", ("c02_ferri", 2), ("c02_diario", 4), "nessuno", "c02_uscita",
  ["Ysolde Marrenth", "I Ceneri"], ["c02_maestra_ascoltata", "c02_maestra_pietosa", "c02_diario_preso", "c02_diario_lasciato"], ["c01_cassa_aperta", "c01_cassa_sigillata"],
  [
   S("c02_cella", "La cella", "ossa",
     "Dietro una porta che nessuno ha chiuso a chiave c'è una cella piccola. Al centro una sedia di ferro, e legata alla sedia una donna anziana con la tunica nera dell'archivio. Ha le mani sul bracciolo, spezzate dito per dito: ogni nocca ha un colore diverso. Alza la testa. Respira. Dice di sapere chi siete.",
     [C("Avvicinatevi alla Maestra", "c02_ferri", ok="Gli occhi sono lucidi ma attenti. «Piano. Non toccatemi le mani.»"),
      C("Controllate che non ci siano guardie", "c02_ferri", prova="AGI 12", ok="La cella è vuota: i Ceneri sono usciti da poco. Sul tavolo c'è ancora una penna intinta.", eok="xp 10", ko="Un'asse cede sotto il piede. La donna sorride: «Sono andati via. Non vi sentono.»", eko="eco +1"),
      C("Slegatela subito", "c02_ferri", ok="Le funi sono state sciolte e riannodate più volte: la sedia l'hanno ripulita per tempo.", eok="xp 10")],
     dialogo=[("Ysolde Marrenth", "voce rotta, controllata", "Ho chiesto dove andavano i nomi. Questo è quello che costa.")],
     amb="Sul pavimento, ordinate come in un archivio, ci sono sette dita di cera: segnano le ore dell'interrogatorio.",
     reg="Il respiro della donna è l'unico rumore. Ogni tanto qualcosa gocciola nel pozzetto.",
     log=("La Maestra è stata torturata dai Ceneri per aver chiesto dei nomi.", "Ysolde Marrenth", "nessuno", "Perché il Concilio la teneva viva")),
   S("c02_ferri", "I ferri", "lama",
     "Sul tavolo ci sono gli strumenti: un martelletto da calzolaio, tenaglie lunghe, un registro con una colonna di domande scritta fitta e una colonna di risposte quasi vuota. Ysolde parla piano, perché ogni respiro le pesa. «Non è il dolore. Il dolore è semplice. È che scrivevano ogni risposta, e ogni volta mi sembrava giusto rispondere.»",
     [C("Chiedetele cosa vuole che facciate", "c02_diario", ok="«Che non mi lasciate qui.» Poi: «Anzi. Lasciatemi. Prendete questo.»", eok="+segno: c02_maestra_ascoltata"),
      C("Leggete il registro dell'interrogatorio", "c02_diario", prova="MEN 12", ok="Le domande sono sempre le stesse: dove vanno i nomi, chi li brucia, chi li compra. Le risposte sono sempre: non lo so.", eok="xp 15", ko="Le righe si accavallano. Leggete troppo e capite poco.", eko="eco +1"),
      C("Fate cessare la sua pena con una lama", "c02_diario", ok="Lei vi guarda un istante, poi socchiude gli occhi. «No. Non ancora. Prima il libro.»", eok="+segno: c02_maestra_pietosa")],
     amb="Sulle tenaglie c'è un po' di cera, come per non lasciare segni.",
     reg="La voce della Maestra scende a ogni frase: sembra consumarsi a ogni parola.",
     log=("Il Concilio ha interrogato la Maestra per giorni.", "Ysolde Marrenth", "?c02_maestra_ascoltata ?c02_maestra_pietosa", "Cosa ha detto di troppo")),
   S("c02_diario", "Il diario", "lettera",
     "La Maestra indica con il mento la tasca della veste. «Un diario cifrato. Un solo libro, mille nomi dentro, e un'unica pagina che conta: il Lutto di Aldrenn.» Ha il fiato corto. «Chi lo legge finisce come me. Chi non lo legge finisce come tutti.» Con le mani spezzate non può darvelo: dovete prenderlo voi.",
     [C("Prendete il diario", "c02_ultime", ok="Il cuoio è caldo, come se qualcuno lo avesse tenuto stretto fino a un momento prima.", eok="xp 20, +segno: c02_diario_preso"),
      C("Lasciate il diario dov'è", "c02_ultime", ok="La Maestra lo guarda e non dice niente. Il silenzio è un giudizio.", eok="+segno: c02_diario_lasciato"),
      C("Chiedete cosa dice la pagina del Lutto", "c02_ultime", prova="MEN 13", ok="«Che il corpo si è mosso, una volta. Non vi dico di più: lo scoprirete a vostre spese.»", eok="xp 15", ko="Tace. «Non ora.»", eko="eco +1")],
     dialogo=[("Ysolde Marrenth", "sussurrata", "Il Concilio ha un nome per ogni cosa. Per questo non ne ha uno per lui.")],
     amb="Nel cuoio del diario c'è un buco bruciato, a forma di scheggia.",
     reg="Un colpo di tosse. Una goccia nel pozzetto. Poi più niente.",
     log=("Il diario cifrato contiene la pagina del Lutto di Aldrenn.", "Ysolde Marrenth", "?c02_diario_preso ?c02_diario_lasciato", "Cos'è il Lutto")),
   S("c02_ultime", "Le ultime parole", "volto",
     "Ysolde chiude gli occhi. «Cercate il Lutto», dice. Poi ripete, quasi a sé stessa: «Cercate il Lutto». La testa le cade lentamente, come quella di chi si addormenta in carrozza. Il respiro rallenta, si inceppa, si ferma. Non c'è nessuna scena. Ci sono le sue mani sul bracciolo, e la sedia.",
     [C("Chiudetele gli occhi", "c02_uscita", ok="Le palpebre sono tiepide. Fuori, sulle scale, qualcuno tossisce."),
      C("Dite il suo nome ad alta voce", "c02_uscita", ok="«Ysolde Marrenth.» Il nome resta nella stanza un attimo più del normale, poi si allontana, come attirato altrove.", eok="xp 10, eco +1"),
      C("Uscite senza guardare indietro", "c02_uscita", ok="La porta si richiude da sola dietro di voi.")],
     amb="La sedia è calda ancora per il corpo che l'ha tenuta.",
     reg="Il silenzio dura quanto serve a capire che non si rompe.",
     log=("La Maestra è morta dopo aver consegnato il diario.", "Ysolde Marrenth", "nessuno", "Chi ha ordinato la tortura")),
   S("c02_uscita", "Il Concilio vi vede", "consiglio",
     "Risalite dalla cella e due Ceneri vi aspettano alla svolta delle scale: maschere di ceramica, mantelli grigi di cenere, una lanterna di lumite. Non estraggono armi. Uno tiene un registro aperto e scrive i vostri nomi. L'altro si fa da parte e vi lascia passare, con la gentilezza di chi sa dove state andando.",
     [C("Chiedete cosa scrivono", "fine_capitolo", prova="MEN 13", ok="«Chi esce da Haldrim», dice. Poi, quasi cortese: «E chi vi ha lasciato uscire.»", eok="xp 20", ko="Il Cenere chiude il registro prima che possiate leggere un'altra riga.", eko="eco +1"),
      C("Passate a testa alta", "fine_capitolo", ok="Nessuno vi ferma. Alle vostre spalle sentite la penna riprendere a scrivere."),
      C("Provate a fuggire dalle scale laterali", "fine_capitolo", prova="AGI 14", ok="Una porta di servizio dà sul porto. Sembrava troppo facile, e lo è.", eok="xp 15", ko="La porta è murata. Indietro i Ceneri non vi hanno seguiti: non c'è bisogno.", eko="vita -2")],
     amb="Il registro dei Ceneri ha già una colonna per ognuno dei vostri nomi.",
     reg="Il fruscio della penna. Una lanterna che si abbassa quando passate.",
     log=("I Ceneri hanno annotato chi è sceso a Haldrim.", "I Ceneri", "nessuno", "Perché non vi fermano")),
  ],
  "- Viene da: [[C01 La chiamata]]. Legge `c01_cassa_aperta` e `c01_cassa_sigillata`.\n- Porta a: `c02_diario_preso` e `c02_diario_lasciato` pesano in C08 (il Lutto di Aldrenn).")

# ---------------------------------------------------------------- C03
capitolo("c03", "La Compagnia Grigia", "02 Vessarak", "I",
  "Vessarak è un porto di nebbia. Il capitano Aldric Vael e La Compagnia Grigia offrono protezione in cambio della cassa. Nella taverna Ilwen Marr cuce una ferita senza chiedere nulla, e suo padre Aldous, la guida che tagliò la corda, si offre di unirsi.",
  "c03_porto", ("c03_taverna", 2), ("c03_lumite", 4), "nessuno", "c03_notte",
  ["Aldric Vael", "Ilwen Marr", "Aldous Marr"], ["c03_aldric_debito", "c03_aldric_rifiutato", "c03_ilwen_con_voi", "c03_aldous_con_voi", "c03_lumite_bruciata", "c03_lumite_intatta"], ["c01_cassa_aperta", "c02_diario_preso"],
  [
   S("c03_porto", "Il porto di nebbia", "corda",
     "Vessarak ha un porto che non guarda il mare: guarda una parete d'acqua nera, a picco, e le navi sono appese a catene che scendono nel vuoto. Il capitano Aldric Vael vi aspetta a una banchina, con le ali pallide piegate come un mantello e un cappello con una piuma bruciata. Sorride come chi ha già pagato il conto. «Gloria», dice a tutti.",
     [C("Stringete la mano ad Aldric", "c03_taverna", ok="La mano è asciutta e calda. «Amici ne servono, e a Vessarak costano meno degli alleati.»"),
      C("Chiedete cosa vuole in cambio", "c03_taverna", prova="MEN 12", ok="«La cassa. Non adesso. Più tardi.» Il sorriso non cambia.", eok="xp 10", ko="Ride, ma è una risata studiata. «Un amico non fa conti.»", eko="eco +1"),
      C("Rifiutate la sua protezione", "c03_taverna", ok="«Come volete. A Vessarak le cose cambiano in fretta.»", eok="+segno: c03_aldric_rifiutato")],
     dialogo=[("Aldric Vael", "caldo, un po' stanco", "Mezza luce, mezza fama. La Compagnia ha un motto, ma io lo dico per primo.")],
     amb="Le catene delle navi si muovono insieme, quasi a ritmo.",
     reg="Il cigolio dei ganci, un colpo lontano di campana sommersa.",
     log=("La Compagnia Grigia controlla i traffici del porto.", "Aldric Vael", "?c03_aldric_rifiutato", "Cosa vuole davvero Aldric")),
   S("c03_taverna", "La taverna del porto", "lanterna",
     "Nella taverna c'è odore di zuppa e di sale. Una donna con le mani rosse di nodi siede a un tavolo con una borsa medica aperta. Ha ventiquattro anni e conta sottovoce: nodi, passi, gradini. Quando vede la ferita di uno di voi, la cuce senza chiedere niente, e finisce a mezza conta. È Ilwen Marr, cordaia e medica da campo.",
     [C("Ringraziatela e chiedete il prezzo", "c03_aldous", ok="«Niente. Ho finito di contare i punti. Ne avevo bisogno per smettere.»", eok="vita +4, +segno: c03_ilwen_con_voi"),
      C("Chiedete come mai conta", "c03_aldous", prova="MEN 12", ok="«Perché quando ho smesso, ho perso qualcuno.» Poi riprende: «Quattro. Cinque.»", eok="xp 15, +segno: c03_ilwen_con_voi", ko="Lei smette, vi guarda, e riprende da capo senza rispondere.", eko="eco +1"),
      C("Lasciatela lavorare in silenzio", "c03_aldous", ok="Finisce e vi lascia un'ultima benda. «Sette», dice, a nessuno.", eok="+segno: c03_ilwen_con_voi")],
     amb="Sul tavolo c'è un rotolo di cima annodato con nodi diversi, uno per ogni persona che ha curato.",
     reg="Il fruscio del filo, il conteggio a mezza voce, il rumore di una tazza posata.",
     log=("Ilwen Marr è la medica e cordaia della taverna.", "Ilwen Marr", "+c03_ilwen_con_voi", "Chi ha perso")),
   S("c03_aldous", "La guida che tagliò la corda", "volto",
     "Un uomo anziano entra nella taverna con la schiena dritta. Metà del suo viso è di un cristallo pallido, lattiginoso, e un braccio finisce in un solo pezzo di lumite. È Aldous Marr, cinquantadue anni. Dieci anni fa, con sedici in cordata, tagliò la corda maestra a metà discesa: undici sotto, cinque sopra. Guarda Ilwen e non dice niente per un lungo momento.",
     [C("Chiedete cosa è successo con la corda", "c03_lumite", prova="MEN 13", ok="«La corda tirava. Reggeva il peso di più persone di quante ce ne fossero. Ho tagliato per quelli sopra.» Non si giustifica.", eok="xp 20", ko="Sposta lo sguardo. «Non qui.»", eko="eco +1"),
      C("Offritegli di unirsi al gruppo", "c03_lumite", ok="Annuisce. «Scendo con voi. Non per voi.»", eok="+segno: c03_aldous_con_voi"),
      C("Evitate di parlargli", "c03_lumite", ok="Si siede a un tavolo lontano da Ilwen, e resta a guardare la schiena della figlia.")],
     dialogo=[("Aldous Marr", "piano, senza difendersi", "Ho fatto il conto più grande che si possa fare. Non ne sono uscito in pari.")],
     amb="Il braccio di cristallo si illumina appena quando qualcuno dice un nome.",
     reg="Una sedia che scricchiola. Nessuno si muove per un attimo.",
     log=("Aldous Marr è la guida che tagliò la corda e padre di Ilwen.", "Aldous Marr", "?c03_aldous_con_voi", "Cosa vuole da Ilwen")),
   S("c03_lumite", "La prima scelta sulla lumite", "lumite",
     "La notte è fredda e la taverna ha un solo braciere. Aldric mette sul tavolo un frammento di lumite grigia, grande quanto una prugna. «Si scalda anche una cena con questa», dice. «Si accende e dura giorni.» Nessuno parla. Sapete cosa c'è dentro, o iniziate a sospettarlo. Basterebbe poco per averlo, o per rifiutarlo.",
     [C("Bruciate il frammento", "c03_notte", ok="La stanza si riempie di una luce pulita, quasi gentile. Qualcuno, lontano, si addormenta senza saperlo.", eok="xp 15, eco +1, +segno: c03_lumite_bruciata"),
      C("Rifiutate di accenderlo", "c03_notte", ok="Il freddo entra dalle fessure. Ilwen vi guarda a lungo, poi si avvicina al braciere con le mani vuote.", eok="+segno: c03_lumite_intatta"),
      C("Chiedete cos'è davvero", "c03_notte", prova="MEN 14", ok="Aldric abbassa gli occhi. «Non lo so, gloria. So che brucia bene.»", eok="xp 20", ko="«È lumite.» Non aggiunge altro.", eko="eco +1")],
     amb="Il frammento è tiepido anche prima di accenderlo.",
     reg="Un respiro collettivo, poi lo scatto di un acciarino se qualcuno decide.",
     log=("La lumite si offre per scaldarsi.", "Aldric Vael", "+c03_lumite_bruciata +c03_lumite_intatta", "Cos'è la lumite")),
   S("c03_notte", "La notte a Vessarak", "occhio",
     "Nella taverna ci si sistema per dormire. Aldric parla piano con i suoi falenidi, poi viene da voi con il cappello in mano: la protezione costa, e il conto arriverà più tardi. Ilwen e suo padre dormono in angoli opposti. Fuori, la nebbia sale lungo i vetri e sembra contare insieme a loro.",
     [C("Accettate il debito con Aldric", "fine_capitolo", ok="Annuisce senza vantarsene. «Non lo dimenticherò.»", eok="xp 15, +segno: c03_aldric_debito"),
      C("Rinviate ogni accordo", "fine_capitolo", ok="Fa spallucce. «A domani, allora. A Vessarak non c'è fretta di morire.»"),
      C("Spiate Ilwen e Aldous mentre dormono", "fine_capitolo", prova="AGI 12", ok="Ilwen si sveglia e smette di fingere: guarda il padre. Lui è sveglio già da un'ora.", eok="xp 10", ko="Una tavola scricchiola. Ilwen vi osserva senza dire niente.", eko="eco +1")],
     amb="Fuori, in acqua, una catena si tende da sola.",
     reg="Silenzio di taverna, rotto dal conto di Ilwen, che dorme e conta lo stesso.",
     log=("Aldric offre protezione a un prezzo da definire.", "Aldric Vael, Ilwen Marr, Aldous Marr", "?c03_aldric_debito", "Quando chiederà il conto")),
  ],
  "- Viene da: [[C02 La Maestra]].\n- Porta a: `c03_aldric_debito` pesa in C09-C12; `c03_ilwen_con_voi` e `c03_aldous_con_voi` pesano in C21 (la morte di Ilwen); `c03_lumite_bruciata` pesa in C07.")

# ---------------------------------------------------------------- C04
capitolo("c04", "I Ceneri", "02 Vessarak", "I",
  "I Ceneri cercano chi ha visto la Maestra. In piazza, un prigioniero viene punito davanti alla folla: l'atto è breve nel racconto, il silenzio no. Ysmera Tolle, cartografa cieca, offre la strada per Corvenne in cambio di un nome da bruciare.",
  "c04_piazza", ("c04_portico", 2), ("c04_nome", 4), "nessuno", "c04_partenza",
  ["I Ceneri", "Ysmera Tolle"], ["c04_piazza_taciuta", "c04_piazza_parlato", "c04_nome_dato", "c04_nome_negato"], ["c02_diario_preso"],
  [
   S("c04_piazza", "La piazza", "consiglio",
     "Una mattina la piazza di Vessarak è piena, in silenzio. Al centro c'è un palo di legno scuro con lacci appesi, e a terra una macchia fresca. I Ceneri, tutti in fila, leggono un'accusa senza voce: chi ha frequentato la Maestra. Un prigioniero viene legato e per un'ora, con calma, la pelle gli viene tolta a strisce. Non lo vedete: sentite la piazza, e il rumore di un coltello che lavora.",
     [C("Intervenite per fermare la punizione", "c04_portico", prova="FOR 14", ok="Un Cenere vi guarda con calma. «Sì. Se volete prendere il suo posto.» Nessuno interviene dopo di voi.", eok="xp 20, eco +2, +segno: c04_piazza_parlato", ko="Siete bloccati prima di muovervi: due Ceneri vi posano le mani sulle spalle.", eko="vita -3, +segno: c04_piazza_parlato"),
      C("Restate in silenzio come gli altri", "c04_portico", ok="La piazza vi avvolge come un consenso. Qualcuno singhiozza, poi smette.", eok="eco +1, +segno: c04_piazza_taciuta"),
      C("Cercate dove sono i Ceneri sul palco", "c04_portico", prova="AGI 13", ok="Contate sette maschere di ceramica. Una ha il bordo spezzato: lo ricorderete.", eok="xp 15", ko="Un Cenere si volta di scatto: avete incrociato il suo sguardo vuoto.", eko="eco +1")],
     amb="Nessun grido: la piazza ha imparato a non rispondere.",
     reg="Il rumore del coltello è l'unica cosa che si sente. Quando finisce, nessuno applaude, nessuno parla.",
     log=("I Ceneri puniscono in pubblico chi ha frequentato la Maestra.", "I Ceneri", "?c04_piazza_taciuta ?c04_piazza_parlato", "Chi era il prigioniero")),
   S("c04_portico", "Il portico", "mappa",
     "A fine mattina vi avvicina una donna anziana con gli occhi lattiginosi, seduta all'ombra di un portico, con una cartella di cuoio sulle ginocchia. Chiede se siete quelli che sono scesi a Haldrim. Dice di chiamarsi Ysmera Tolle e di conoscere la strada per Corvenne. «Gli occhi non servono per questo», aggiunge. «Servono i nomi.»",
     [C("Chiedetele cosa vuole in cambio", "c04_mappa", ok="«Un nome da bruciare. Non adesso. Quando sarete a Corvenne.» Lo dice come si ordina una tazza."),
      C("Chiedetele di dimostrare la sua strada", "c04_mappa", prova="MEN 12", ok="Descrive la cantina di Haldrim, passo per passo, e le scale, e persino l'uomo senza ombra.", eok="xp 15", ko="Tace. «Le mappe non si leggono in fretta.»", eko="eco +1"),
      C("Allontanatevi senza ascoltarla", "c04_mappa", ok="Dice dietro di voi, a voce normale: «A Corvenne nessuno vi dirà la stessa cosa due volte.»")],
     dialogo=[("Ysmera Tolle", "calma, un po' ironica", "La città dà mappe a chi non guarda. Io le do a chi non può.")],
     amb="Nella cartella ci sono fogli senza linee: solo punti, sparsi.",
     reg="La voce della cartografa arriva da un punto leggermente diverso da quello in cui è seduta.",
     log=("Ysmera Tolle offre la via per Corvenne.", "Ysmera Tolle", "nessuno", "Cosa farà con il nome")),
   S("c04_mappa", "La mappa senza linee", "mappa",
     "Ysmera stende sul gradino un foglio coperto di punti. «Questo è Corvenne. Questo è Dolmor. Ogni punto è un nome, e ogni nome è una casa.» Muove un dito su una piccola catena di punti. «Qui qualcuno vi aspetta. Là qualcuno vi cerca. E qui, in mezzo, qualcuno ha già scritto il vostro nome in lumite.»",
     [C("Seguite i punti con il dito", "c04_nome", prova="MEN 13", ok="I punti sono luci minuscole: ognuna ha un nome, e vi riconoscete in tre di loro.", eok="xp 20", ko="Il foglio si rovescia da solo: avete letto un nome che non era vostro.", eko="eco +1"),
      C("Chiedete chi ha scritto il vostro nome", "c04_nome", ok="«Il Concilio. E un mercante.» Smette. «Non dico altro.»", eok="xp 10"),
      C("Copiate la mappa", "c04_nome", prova="AGI 12", ok="Le dita ricordano più degli occhi. Avrete una copia sbiadita ma giusta.", eok="xp 15", ko="La mano scivola e il foglio si macchia di cenere.", eko="vita -1")],
     amb="Il foglio ha un odore di vecchio inchiostro e di candela spenta.",
     reg="Il fruscio della cartella, un respiro corto di Ysmera quando tocca un punto.",
     log=("La mappa di Ysmera è fatta di nomi.", "Ysmera Tolle", "nessuno", "Chi ha scritto i vostri nomi")),
   S("c04_nome", "Il nome da bruciare", "lumite",
     "Ysmera ripiega il foglio. «Per il passaggio, un nome. Non il mio, non il vostro: un nome che avete già.» Vi lascia pensare. Il prezzo è un piccolo ricordo di qualcuno, che nessuno più userà. Lei non sa quale scegliate: lo saprà quando sarà bruciato.",
     [C("Date un nome che vi pesa", "c04_partenza", ok="Lei lo prende senza guardarvi, lo piega nel palmo, e vi tocca la mano. Il vuoto che resta è pulito.", eok="xp 15, eco +1, +segno: c04_nome_dato"),
      C("Rifiutate il baratto", "c04_partenza", ok="«Come volete.» Ripiega la mappa. «Corvenne è senza di me, allora.»", eok="+segno: c04_nome_negato"),
      C("Date il nome di un nemico", "c04_partenza", prova="MEN 12", ok="Un nome che avevate dimenticato di odiare. Brucia più facilmente.", eok="xp 20, +segno: c04_nome_dato", ko="Il nome non vi esce. Resta in gola come una scheggia.", eko="eco +1")],
     dialogo=[("Ysmera Tolle", "tranquilla", "Un nome è la cosa che si perde meno quando si dà via.")],
     amb="Nella mano della cartografa il palmo è liscio come cera.",
     reg="Un respiro, un fruscio di cuoio, poi il silenzio di chi ha già dimenticato.",
     log=("Il prezzo della mappa è un nome.", "Ysmera Tolle", "?c04_nome_dato ?c04_nome_negato", "Cosa succede ai nomi bruciati")),
   S("c04_partenza", "Verso Corvenne", "porta",
     "Dal portico partono due scale: una verso il porto, dove Aldric Vael vi ha già fatto un cenno, l'altra verso una porta bassa, senza insegna, che Ysmera indica con il mento. Nella piazza, qualcuno ha già lavato la macchia. Il palo è ancora lì.",
     [C("Prendete la porta di Ysmera", "fine_capitolo", ok="Scendete. Dietro di voi la cartografa ricomincia a mormorare numeri."),
      C("Chiedete aiuto a Aldric", "fine_capitolo", ok="Aldric annuisce: la scorta sarà pronta all'alba. Il debito aumenta.", eok="+segno: c03_aldric_debito"),
      C("Guardate ancora il palo", "fine_capitolo", prova="MEN 12", ok="Sul legno, incisi con un'unghia, ci sono tre nomi. Non sono del prigioniero.", eok="xp 15", ko="Il palo ha già un'ombra più lunga della vostra.", eko="eco +1")],
     amb="Il palo è asciutto: qualcuno lo ha ripulito troppo in fretta.",
     reg="Il vociare di una piazza che si ricompone, come dopo una funzione.",
     log=("Si parte per Corvenne.", "Ysmera Tolle", "?c03_aldric_debito", "Chi ha inciso i nomi sul palo")),
  ],
  "- Viene da: [[C03 La Compagnia Grigia]].\n- Porta a: `c04_piazza_taciuta` e `c04_piazza_parlato` pesano in C08 e C21; `c04_nome_dato` pesa in C06.")

# ---------------------------------------------------------------- C05
capitolo("c05", "Il patto", "03 Corvenne", "I",
  "Maelis Ornavane, consigliera del Concilio Ornath, offre la verità sul Lutto in cambio di un prigioniero dei Ceneri da consegnare entro l'alba. Il patto ha un prezzo in sangue: una persona che il gruppo dovrà vendere.",
  "c05_biblioteca", ("c05_tazza", 2), ("c05_alba", 4), "nessuno", "c05_dopo",
  ["Maelis Ornavane"], ["c05_patto_accettato", "c05_patto_rifiutato", "c05_prigioniero_ceduto", "c05_prigioniero_salvato"], ["c04_piazza_taciuta", "c04_nome_dato"],
  [
   S("c05_biblioteca", "La biblioteca", "tazza_tavolo",
     "Corvenne è un frutteto murato in fondo alla terra, con alberi innestati e gabbie di ferro vuote sui rami. In mezzo c'è un padiglione di legno chiaro: una biblioteca piena di polvere. Una donna di sessantun anni versa tè in tazze sottili e aspetta che vi sediate. Ha i capelli bianchi raccolti, un abito nero e un anello da vedova. Maelis Ornavane vi parla come a figli attesi.",
     [C("Bevete il tè", "c05_tazza", ok="È dolce, e caldo oltre il dovuto. Maelis annuisce, soddisfatta come per un conto.", eok="xp 10"),
      C("Rifiutate il tè", "c05_tazza", ok="Ritira la tazza senza fretta. «Come volete, cari. Il tè si fredda, la verità no.»", eok="+segno: c05_patto_rifiutato"),
      C("Chiedete perché vi aspettava", "c05_tazza", prova="MEN 13", ok="«Perché a Haldrim ho lasciato una porta aperta. E voi siete passati.»", eok="xp 15", ko="«Alla mia età si aspettano tutti.» Il tè ha un sapore di ferro.", eko="eco +1")],
     dialogo=[("Maelis Ornavane", "affabile, esatta", "Ho una verità e un conto. Il conto lo pagate voi.")],
     amb="Sugli scaffali ci sono libri tutti uguali, senza titolo.",
     reg="Il tintinnio sottile delle tazze. Fuori, un albero cigola come una corda.",
     log=("Maelis Ornavane riceve il gruppo in una biblioteca di Corvenne.", "Maelis Ornavane", "?c05_patto_rifiutato", "Che verità ha")),
   S("c05_tazza", "Il libro dei conti", "lettera",
     "Maelis apre un libro mastro e ne gira una pagina verso di voi. Ogni riga ha un nome, una data, un importo. «Il Concilio tiene i conti», dice. «Il Lutto di Aldrenn è una voce di bilancio, cari. Ve la mostro, se mi consegnate un uomo.» Indica un nome: un prigioniero che i Ceneri tengono a Corvenne, uno che sa troppo.",
     [C("Chiedete chi è il prigioniero", "c05_prigione", ok="«Un cantiniere che ha visto il corpo muoversi. Non è un uomo cattivo. Non è un uomo utile.»", eok="xp 10"),
      C("Studiate la pagina del libro", "c05_prigione", prova="MEN 14", ok="Molti nomi hanno una crocetta. Accanto a Ysolde Marrenth c'è una crocetta e la data di ieri.", eok="xp 20", ko="I numeri si confondono: ricordate solo la cifra totale, che è enorme.", eko="eco +1"),
      C("Rifiutate di parlare di prigionieri", "c05_prigione", ok="Maelis chiude il libro. «È un peccato. Ne riparleremo.»", eok="+segno: c05_patto_rifiutato")],
     amb="Le pagine sono macchiate di tè, qui e là.",
     reg="Un fruscio di carta, poi il rumore netto di una tazza sul piattino.",
     log=("Il Lutto è una voce di bilancio del Concilio.", "Maelis Ornavane", "nessuno", "Chi è il prigioniero")),
   S("c05_prigione", "Il prigioniero", "ossa",
     "Il prigioniero è in una gabbia di ferro appesa a un albero, a due passi dal padiglione. È un uomo di mezz'età con una camicia strappata e le mani legate davanti. Non si lamenta. Ha un occhio gonfio e uno sguardo chiaro. «Sono il cantiniere di Haldrim», dice. «Ho visto il corpo. Non ho detto a nessuno.» Maelis non lo guarda.",
     [C("Accettate di consegnarlo ai Ceneri", "c05_alba", ok="La gabbia si apre. L'uomo vi guarda senza accusa, come chi ha già pagato per tutti.", eok="xp 10, eco +2, +segno: c05_patto_accettato, +segno: c05_prigioniero_ceduto"),
      C("Promettete di consegnarlo e preparate la fuga", "c05_alba", prova="AGI 14", ok="Tagliate un laccio mentre Maelis versa il tè. L'uomo non dice niente. Aspetta.", eok="xp 20, +segno: c05_patto_accettato", ko="Un nodo fa rumore. Maelis alza lo sguardo: «Intelligente, cari. Ma non quanto me.»", eko="vita -2, +segno: c05_patto_accettato"),
      C("Rifiutate di vendere un uomo", "c05_alba", ok="«Allora la verità la leggerete da soli», dice Maelis, quasi dispiaciuta.", eok="+segno: c05_patto_rifiutato, +segno: c05_prigioniero_salvato")],
     dialogo=[("Il cantiniere", "calmo, rassegnato", "Non cambierebbe niente se lo dicessi. Ma qualcuno deve restare con i nomi, dopo.")],
     amb="Il tronco dell'albero ha un'incisione recente: una croce.",
     reg="Lo scricchiolio di una gabbia che oscilla piano. Il tè si fredda.",
     log=("Il prezzo del patto è un cantiniere.", "il cantiniere", "?c05_patto_accettato ?c05_prigioniero_ceduto ?c05_prigioniero_salvato", "Cosa farà il Concilio con lui")),
   S("c05_alba", "All'alba", "occhio",
     "L'alba sale a Corvenne come una cosa lenta e grigia. Nel padiglione la teiera è vuota, la gabbia è aperta o chiusa secondo quello che avete fatto. Maelis vi stringe la mano con le due sue, calde, sottili. «Il corpo si è mosso, cari. Anni fa. Il Concilio ha bruciato chi lo aveva visto. Ve lo dico perché lo avete pagato.»",
     [C("Chiedete come si è mosso", "c05_dopo", prova="MEN 13", ok="«Una notte tutte le candele si sono girate insieme.» Poi, con voce quasi tenera: «Dopo non c'erano più candele, né chi le teneva.»", eok="xp 25", ko="Maelis tace e vi lascia il resto da immaginare.", eko="eco +1"),
      C("Chiedete perché lo dice proprio a voi", "c05_dopo", ok="«Perché sono vecchia e devo pur dirlo a qualcuno. E voi, a differenza degli altri, scenderete.»", eok="xp 15"),
      C("Uscite senza risposta", "c05_dopo", ok="La biblioteca si chiude dietro di voi come un libro.")],
     dialogo=[("Maelis Ornavane", "quasi materna", "Un patto è un dono. Si restituisce sempre.")],
     amb="Tra gli alberi un ramo innestato si muove contro il vento.",
     reg="Il fruscio delle foglie, e in lontananza qualcosa che gocciola da una gabbia.",
     log=("Il Concilio ha bruciato i testimoni del Lutto.", "Maelis Ornavane", "nessuno", "Cosa vuole davvero Maelis")),
   S("c05_dopo", "Dopo il patto", "porta",
     "Lasciate il padiglione. Nel frutteto, tra gli alberi innestati, la luce è pallida e tutto sembra posato con cura. Nessuno parla per un po'. Chi ha venduto l'uomo ha le mani pulite e non riesce a sentire le dita. Chi ha rifiutato ha un'aria di dignità che non scalda.",
     [C("Parlate di quello che avete fatto", "fine_capitolo", ok="Parlare non cambia niente, ma lo fa stare nelle parole invece che nelle mani.", eok="xp 10"),
      C("Camminate in silenzio", "fine_capitolo", ok="Il silenzio dura fino al ponte di legno. Poi qualcuno dice un nome."),
      C("Tornate a guardare la gabbia", "fine_capitolo", prova="MEN 12", ok="La gabbia è vuota. Sul tronco, adesso, c'è una seconda croce.", eok="xp 15", ko="La gabbia c'è ancora, o vi sembra.", eko="eco +1")],
     amb="Nell'aria c'è un odore dolce di fiori guasti.",
     reg="I passi sul sentiero, le foglie. Nessun canto di uccelli.",
     log=("Il gruppo ha concluso o rifiutato il patto.", "nessuno", "nessuno", "Cosa ne sarà del cantiniere")),
  ],
  "- Viene da: [[C04 I Ceneri]]. Legge `c04_piazza_taciuta` e `c04_nome_dato`.\n- Porta a: `c05_patto_accettato`, `c05_prigioniero_ceduto`, `c05_prigioniero_salvato` pesano in C08, C16 e C20.")

# ---------------------------------------------------------------- C06
capitolo("c06", "Hypnos", "03 Corvenne", "I",
  "Nei sogni, per la prima volta, arriva Hypnos, Dio della Terra del sonno. Non chiede nulla: mostra i nomi dei morti come una tela sotto l'acqua. Chi dorme troppo si sveglia con un nome in meno.",
  "c06_sonno", ("c06_tela", 2), ("c06_risveglio", 3), "nessuno", "c06_giorno",
  ["Hypnos"], ["c06_sogno_lungo", "c06_sogno_breve", "c06_nome_perso", "c06_nome_tenuto"], ["c04_nome_dato"],
  [
   S("c06_sonno", "La stanza con l'acqua alta", "letto_lumite",
     "A Corvenne il gruppo prende una stanza con letti di legno chiaro. Appena chiudete gli occhi, ognuno di voi sogna qualcosa di diverso: una stanza con l'acqua alta fino al petto, una voce che conta nomi, una mano che tiene un libro chiuso. Nessuno sa quanto dorma. Nessuno ha paura. Questo è il segno.",
     [C("Lasciate che il sogno continui", "c06_tela", ok="L'acqua sale piano, tiepida, e il libro si apre senza sfogliare.", eok="eco +1, +segno: c06_sogno_lungo"),
      C("Tentate di svegliarvi", "c06_tela", prova="MEN 13", ok="Aprite gli occhi sul soffitto della stanza. Il sogno resta indietro, come un panno bagnato.", eok="xp 15, +segno: c06_sogno_breve", ko="Aprite gli occhi, ma sono ancora nell'acqua: è solo più bassa.", eko="eco +1"),
      C("Contate i nomi nel sogno", "c06_tela", prova="MEN 14", ok="La voce conta fino a mille e uno. Il milleunesimo è il vostro.", eok="xp 20", ko="Perdete il conto a tre. La voce ricomincia da capo, paziente.", eko="eco +1")],
     amb="Un velo d'acqua sottile si forma sulle assi del pavimento, e scompare al risveglio.",
     reg="Il respiro di tutti a ritmo uguale, troppo. Un'onda lontana che non c'è.",
     log=("Hypnos manda sogni di acqua e di nomi.", "Hypnos", "?c06_sogno_lungo ?c06_sogno_breve", "Chi è la voce che conta")),
   S("c06_tela", "La tela sotto l'acqua", "muro_nomi",
     "Sul fondo della stanza allagata, a pochi palmi dai vostri piedi, c'è una tela stesa come per asciugare, immensa, fatta di fili bianchi. Ogni filo è un nome, ogni nome è una vita. Qualcuno, enorme e paziente, non appare ma si sente: una presenza che ride piano e non chiede niente. Hypnos non vi ordina di fare nulla. Vi mostra.",
     [C("Toccate la tela", "c06_risveglio", ok="Il filo è tiepido e vibra. Sentite un nome che conoscete, forse il vostro, forse quello di un amico.", eok="xp 20, eco +1"),
      C("Cercate un nome tra i fili", "c06_risveglio", prova="MEN 14", ok="Trovate Ysolde Marrenth, l'ultimo filo cucito.", eok="xp 25", ko="I fili si somigliano tutti. Ne scegliete uno a caso: è sbagliato.", eko="eco +1"),
      C("Voltate le spalle alla tela", "c06_risveglio", ok="La tela resta lì, alle vostre spalle, e vi aspetta senza fretta.")],
     dialogo=[("Hypnos", "una risata appena", "Non chiedo niente. Ma chi ha dormito dà sempre qualcosa.")],
     amb="L'acqua è calda e non bagna: vi lascia asciutti.",
     reg="Silenzio di fondo marino. Un ritmo lento, come di un cuore enorme.",
     log=("Hypnos custodisce una tela di nomi di morti.", "Hypnos", "nessuno", "Cosa vuole in cambio")),
   S("c06_risveglio", "Il risveglio", "occhio",
     "Vi svegliate a Corvenne, di giorno, con la luce che entra dalle persiane. Qualcuno ha dormito troppo: sbadiglia senza fretta, e quando prova a dire il nome di un fratello, di una madre, di un compagno, la bocca non lo trova. Il nome non è dimenticato: è assente, come un dente tolto, e la lingua gira nella lacuna.",
     [C("Provate a dirlo ancora", "c06_giorno", prova="MEN 13", ok="Il nome torna, ma sembra di un altro. Lo tenete stretto.", eok="xp 15, +segno: c06_nome_tenuto", ko="La bocca resta vuota. Il nome non c'è più.", eko="eco +1, +segno: c06_nome_perso"),
      C("Scrivete il nome su un foglio", "c06_giorno", prova="MEN 12", ok="Scrivere aiuta. Il nome c'è, nero su carta, e sembra lo stesso.", eok="xp 10, +segno: c06_nome_tenuto", ko="La penna non obbedisce. La mano scrive un altro nome.", eko="eco +1, +segno: c06_nome_perso"),
      C("Lasciate perdere", "c06_giorno", ok="Il vuoto si fa spazio, e a poco a poco vi sembra normale.", eok="+segno: c06_nome_perso")],
     amb="Sul comodino un bicchiere d'acqua è pieno fino all'orlo e non trabocca.",
     reg="Passi in corridoio. Una porta che si apre, si chiude.",
     log=("Chi ha dormito troppo perde un nome.", "nessuno", "?c06_nome_perso ?c06_nome_tenuto", "Dove va il nome perso")),
   S("c06_giorno", "Il giorno dopo", "lanterna",
     "La giornata a Corvenne passa come niente. Il frutteto è sereno, le gabbie sono vuote, qualcuno canticchia. Nessuno parla del sogno. Ilwen conta più piano. Aldous guarda sempre la stessa pianta. Ysmera, lontano, sposta un dito su un foglio di punti.",
     [C("Parlate del sogno con gli altri", "fine_capitolo", prova="MEN 12", ok="Quasi tutti hanno sognato l'acqua, ognuno a modo suo. Il sogno non è privato.", eok="xp 15", ko="Nessuno vuole parlarne. Il silenzio è più pesante dell'acqua.", eko="eco +1"),
      C("Scendete subito a Dolmor", "fine_capitolo", ok="Meno si resta a Corvenne, meno si dorme. Il prezzo è non sapere."),
      C("Restate un altro giorno a riposare", "fine_capitolo", ok="Il sonno torna, più dolce. Qualcuno, svegliandosi, ha un sorriso che non era suo.", eok="eco +1")],
     amb="In una gabbia vuota qualcuno ha appeso un nastro bianco.",
     reg="Il vento tra le fronde innestate. Un tintinnio di catene molto lontano.",
     log=("Hypnos ha toccato il gruppo.", "Ilwen Marr, Aldous Marr", "nessuno", "Perché Hypnos non chiede nulla")),
  ],
  "- Viene da: [[C05 Il patto]].\n- Porta a: `c06_nome_perso` pesa in C07, C12 e C24.")

# ---------------------------------------------------------------- C07
capitolo("c07", "La roccia calda", "04 Dolmor", "I",
  "A Dolmor la roccia è calda. Il gruppo trova un archivio scavato: file di lumite, nomi cristallizzati e una scritta: «non svegliarlo». Il sonno di Hypnos si fa più forte; un personaggio perde il primo punto di Sanità in modo permanente.",
  "c07_roccia", ("c07_archivio", 2), ("c07_arco", 4), "nessuno", "c07_vigilia",
  ["Ilwen Marr", "Aldous Marr"], ["c07_nomi_letti", "c07_nomi_ignorati", "c07_sanita_persa", "c07_arco_inciso"], ["c03_lumite_bruciata", "c06_nome_perso"],
  [
   S("c07_roccia", "La roccia calda", "scala_calda",
     "A Dolmor la roccia è calda al tatto, come una fronte con la febbre. Una nebbia fitta copre le gallerie e ci sono persone legate a una corda per non perdersi. Ogni passo risuona, ma la voce no. Ogni tanto, da qualche parte, la pietra sospira.",
     [C("Toccate la parete", "c07_archivio", ok="Il calore sale lungo il braccio. Sotto il polpastrello c'è un ritmo lento.", eok="eco +1"),
      C("Cercate un passaggio nella nebbia", "c07_archivio", prova="AGI 13", ok="Trovate una galleria scavata dall'uomo: ha un'ombra regolare, di tagli netti.", eok="xp 15", ko="Vi staccate dalla corda per un attimo. Il silenzio vi mangia due passi.", eko="vita -2"),
      C("Ascoltate il respiro della roccia", "c07_archivio", prova="MEN 12", ok="Non è un respiro. È un conto.", eok="xp 15", ko="Ascoltate troppo. Una voce che non è di nessuno ripete un nome che avevate perso.", eko="eco +1")],
     amb="La nebbia ha un sapore di ferro tiepido.",
     reg="Una corda tesa tra voi e qualcuno che non vedete. Un respiro che non è vostro.",
     log=("Dolmor è calda e scavata dall'uomo.", "nessuno", "nessuno", "Chi ha scavato qui")),
   S("c07_archivio", "L'archivio scavato", "muro_nomi",
     "La galleria si apre su un archivio scavato nel masso. Alle pareti ci sono ripiani di lumite grigia, ognuno con un nome inciso a mano sul bordo: migliaia, in file fitte. Le schegge luccicano appena, e la luce segue chi legge. Qualcuno ha lavorato qui per anni, in silenzio, senza lasciare nemmeno un'impronta.",
     [C("Leggete i nomi ad alta voce", "c07_arco", ok="La roccia assorbe ogni sillaba, come se avesse fame. Ilwen smette di contare.", eok="xp 20, eco +1, +segno: c07_nomi_letti"),
      C("Cercate il nome della Maestra", "c07_arco", prova="MEN 13", ok="Ysolde Marrenth è l'ultimo scalino di un ripiano. Il nome è fresco, ancora caldo.", eok="xp 25, +segno: c07_nomi_letti", ko="Leggete troppi nomi. Quando alzate gli occhi non sapete più chi cercavate.", eko="eco +2"),
      C("Non toccate niente", "c07_arco", ok="Il silenzio dell'archivio è più vasto di prima. Sentite i nomi guardarvi.", eok="+segno: c07_nomi_ignorati")],
     amb="Ogni ripiano ha una scheggia più chiara in fondo, come un posto lasciato per qualcuno.",
     reg="Il fruscio delle schegge che si illuminano al passaggio, a una a una.",
     log=("L'archivio di Dolmor contiene nomi cristallizzati.", "nessuno", "?c07_nomi_letti ?c07_nomi_ignorati", "Chi li ha messi qui")),
   S("c07_arco", "L'arco inciso", "porta",
     "In fondo all'archivio c'è un arco di pietra grezza, con una scritta incisa di recente, con un'unghia, a ripetizione: non svegliarlo. Tutta la parete ne è piena. Alcune righe sono storte, altre ripetute dieci volte. L'ultima è appena cominciata: «non sve». Qualcuno si è fermato lì.",
     [C("Toccate la scritta incompiuta", "c07_sanita", ok="La pietra è tiepida. Un fremito cammina nella galleria, come di qualcosa che gira nel sonno.", eok="xp 20, eco +1"),
      C("Chiedete ad Aldous cosa ne pensa", "c07_sanita", prova="MEN 12", ok="«Ho già sentito scrivere così. Lo faceva chi non aveva più nessuno da avvisare.»", eok="xp 15", ko="Aldous non risponde. Guarda l'arco come se potesse sentirlo.", eko="eco +1"),
      C("Finite la scritta", "c07_sanita", ok="La pietra si lascia graffiare. «Non svegliarlo», e per un attimo il battito rallenta.", eok="xp 25, +segno: c07_arco_inciso")],
     dialogo=[("Aldous Marr", "piano", "Ho tagliato una corda perché non reggeva. Ma questo non è un taglio.")],
     amb="Sulle pareti, le unghie hanno lasciato polvere di pietra, ancora fresca.",
     reg="Un silenzio che pulsa. Ogni sessanta battiti, una pausa lunghissima.",
     log=("Qualcuno ha inciso un avvertimento all'ingresso dell'archivio.", "Aldous Marr", "?c07_arco_inciso", "Chi o cosa non va svegliato")),
   S("c07_sanita", "Il primo vuoto", "occhio",
     "Quando uscite dall'arco, uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere una cosa che prima era ovvia: il suono del proprio nome pronunciato da altri. Ha un'espressione serena e piena di un vuoto nuovo. Il sonno di Hypnos è arrivato fin qui, e qualcosa non tornerà come prima.",
     [C("Aiutate il compagno a ricordare", "c07_vigilia", prova="MEN 13", ok="Con pazienza ritrova il proprio nome, ma lo dice come fosse una frase imparata.", eok="xp 20, +segno: c07_sanita_persa", ko="Il nome resta lontano. Il compagno sorride con calma.", eko="eco +2, +segno: c07_sanita_persa"),
      C("Lasciate che il compagno riposi", "c07_vigilia", ok="Dorme tre ore senza sognare. Quando si sveglia chiede quanto manca, e non quanto è passato.", eok="+segno: c07_sanita_persa"),
      C("Fate un passo indietro per evitare il vuoto", "c07_vigilia", ok="La galleria sembra restringersi. Nessuno vi segue, ma vi sentite osservati.", eok="eco +1")],
     amb="Il compagno ha lo sguardo sereno di chi ha appena smesso di avere paura.",
     reg="Il respiro del compagno, regolare, troppo. Fuori dall'arco la nebbia sale.",
     log=("Un personaggio perde un punto di Sanità in modo permanente.", "il compagno", "+c07_sanita_persa", "Cosa è stato portato via")),
   S("c07_vigilia", "La veglia", "lanterna",
     "Fate un campo in una nicchia, lontano dall'arco. Ilwen conta i vostri respiri finché nessuno la sente più. Aldous si siede con la schiena contro la roccia calda e dice che resterà sveglio. Fuori, la nebbia ha un battito, e dentro di voi qualcosa risponde, in ritardo, per cortesia.",
     [C("Fate i turni di guardia", "fine_capitolo", ok="Il turno passa in silenzio, e qualcuno nota che la nebbia segue il vostro ritmo.", eok="xp 10"),
      C("Dormite tutti insieme", "fine_capitolo", ok="Il sonno è leggero, ma c'è una voce sotto, a mezza altezza.", eok="eco +1"),
      C("Ascoltate Ilwen mentre conta", "fine_capitolo", prova="MEN 12", ok="Conta all'indietro. Arriva a zero e ricomincia a dieci. Sta aspettando un nome.", eok="xp 15", ko="Il conto vi culla e vi addormentate senza volerlo.", eko="eco +1")],
     amb="Nella nicchia c'è un odore dolce di cera consumata.",
     reg="La corda tesa tra i dormienti vibra una volta ogni tanto.",
     log=("Il gruppo veglia a Dolmor.", "Ilwen Marr, Aldous Marr", "nessuno", "Cosa conta Ilwen")),
  ],
  "- Viene da: [[C06 Hypnos]]. Legge `c03_lumite_bruciata` e `c06_nome_perso`.\n- Porta a: `c07_sanita_persa` pesa in C13 e C21.")

# ---------------------------------------------------------------- C08
capitolo("c08", "Il Lutto di Aldrenn", "04 Dolmor", "I",
  "Il diario della Maestra, letto a Dolmor con la sua voce, racconta il Lutto: anni fa il corpo sotto la roccia si è mosso. I testimoni sono stati bruciati e i loro nomi cancellati dal Concilio. La lumite che Aldrenn brucia è fatta di quei nomi.",
  "c08_lettura", ("c08_pagina", 2), ("c08_corpo", 4), "nessuno", "c08_fine_atto",
  ["Ysolde Marrenth", "Maelis Ornavane"], ["c08_lutto_noto", "c08_lutto_negato", "c08_bruciare_mai", "c08_bruciare_forse"], ["c02_diario_preso", "c02_diario_lasciato", "c05_patto_accettato", "c07_nomi_letti"],
  [
   S("c08_lettura", "Il diario letto", "lettera",
     "Nella nicchia di Dolmor aprite il diario cifrato. Con la cartografa e Ilwen riuscite a leggerlo: i caratteri si compongono come le mani di una donna che scrive piano. Sentite la voce della Maestra, non registrata ma presente, a mezza altezza. «Questo è il Lutto di Aldrenn», dice, «e io ero lì.»",
     [C("Ascoltate fino in fondo", "c08_pagina", ok="La voce non si ferma finché non avete ascoltato tutto.", eok="xp 20, +segno: c08_lutto_noto"),
      C("Interrompete per fare domande", "c08_pagina", prova="MEN 13", ok="La voce sembra rispondere, ma è già avanti. Capite lo stesso.", eok="xp 15, +segno: c08_lutto_noto", ko="La voce si ferma e ripete la frase di prima, da capo.", eko="eco +1"),
      C("Chiudete il diario", "c08_pagina", ok="Il libro si apre di nuovo da solo, alla stessa pagina.", eok="+segno: c08_lutto_negato")],
     dialogo=[("Ysolde Marrenth", "voce registrata, calma", "Se mi sentite, siete scesi abbastanza. Io non scendo più.")],
     amb="Il diario non ha l'odore del cuoio ma della cera consumata.",
     reg="La voce parla a bassa intensità. Nessuno si muove finché non finisce una frase.",
     log=("Il diario è letto con la voce della Maestra.", "Ysolde Marrenth", "?c08_lutto_noto ?c08_lutto_negato", "Cosa dice il Lutto")),
   S("c08_pagina", "La pagina del Lutto", "muro_nomi",
     "«Dieci anni fa», legge la voce, «una notte tutte le candele di Aldrenn si sono girate insieme. Il corpo sotto la roccia si è mosso. Per un respiro. Chi lo ha visto è stato arrestato: guardie, cantinieri, un sacerdote. Il Concilio li ha bruciati nel forno grande, di notte, uno a uno.» Una pausa. «E poi ha bruciato i loro nomi, perché non tornassero a dirlo.»",
     [C("Chiedete dove sono finiti i nomi", "c08_corpo", prova="MEN 13", ok="«Nella lumite», dice la voce. «Ogni scheggia grigia è un morto che non ha potuto dirlo.»", eok="xp 25", ko="La voce passa oltre. Resta solo la parola lumite.", eko="eco +1"),
      C("Chiedete chi ha dato l'ordine", "c08_corpo", ok="«Il Concilio. Ma uno solo ha scritto la lista: Caldrith Venn.» La voce esita su un nome.", eok="xp 20, +segno: c08_lutto_noto"),
      C("Non volete sentire altro", "c08_corpo", ok="Qualcuno vi prende il braccio. Ilwen. «Non si può smettere di sapere.»", eok="eco +1")],
     dialogo=[("Ysolde Marrenth", "voce registrata", "Aldrenn non brucia carbone. Brucia nomi.")],
     amb="La nebbia fuori si addensa, come per ascoltare.",
     reg="Una pausa lunga quanto un respiro: poi la voce riprende.",
     log=("Il Concilio ha bruciato i testimoni e i loro nomi.", "Ysolde Marrenth, Caldrith Venn", "?c08_lutto_noto", "Chi dà l'ordine")),
   S("c08_corpo", "Il corpo sotto la roccia", "soglia_vuoto",
     "L'ultima pagina è una pianta: la città, la roccia, e sotto la roccia una forma larga e vuota, disegnata con l'inchiostro più scuro. «Non è un mostro», dice la Maestra. «È un corpo. E dorme finché ha addosso un nome. Ogni nome bruciato ne leva un po'.» Sul foglio, in margine, un numero: un conteggio che scende.",
     [C("Chiedete quanti nomi mancano", "c08_decisione", prova="MEN 14", ok="La Maestra non lo sa. Ilwen sì: «Quattro anni. Forse meno.»", eok="xp 25", ko="Il numero è in un'altra scrittura. Non riuscite a leggerlo.", eko="eco +1"),
      C("Chiedete come si sveglia", "c08_decisione", ok="«Bruciando lumite, un po' per volta. E non c'è modo di sapere quanto sia troppo.»", eok="xp 15"),
      C("Guardate l'inchiostro scuro", "c08_decisione", prova="AGI 12", ok="L'inchiostro è vivo: si muove appena, lungo la forma.", eok="xp 20, eco +1", ko="Il foglio si stacca dalla pagina. Fate in tempo a prenderlo.", eko="vita -1")],
     amb="Sul margine c'è la macchia di una goccia, forse di tè.",
     reg="La voce della Maestra si abbassa. Poi tace per un lungo istante.",
     log=("Sotto Aldrenn dorme un corpo tenuto fermo dai nomi.", "Ysolde Marrenth", "nessuno", "Cosa succede se si sveglia")),
   S("c08_decisione", "La domanda", "volto",
     "Il diario finisce. La nebbia, fuori, si ritrae di un passo. Ilwen si alza per prima: «Se la lumite è fatta di nomi, ogni lampione di Aldrenn è un morto che brucia.» Aldous annuisce piano. Qualcuno deve dire cosa fare: continuare a scendere, tornare indietro, o decidere cosa significa saperlo.",
     [C("Giurate di non bruciare più lumite", "c08_fine_atto", ok="Ilwen annuisce. Aldous non dice niente: ha già deciso da tempo.", eok="xp 25, +segno: c08_bruciare_mai"),
      C("Dite che brucerete solo se serve", "c08_fine_atto", ok="Una promessa con un'uscita. Ilwen la guarda a lungo, poi distoglie gli occhi.", eok="xp 15, +segno: c08_bruciare_forse"),
      C("Non rispondete", "c08_fine_atto", ok="Il silenzio è una risposta. Anche se non la scegliete, la date.", eok="eco +1")],
     dialogo=[("Ilwen Marr", "ferma", "Io conto i nodi. Questo è il primo che non voglio sciogliere.")],
     amb="Sulla parete la luce delle schegge pulsa più lentamente.",
     reg="Silenzio compatto. Qualcuno respira in modo diverso dagli altri.",
     log=("Il gruppo sa cos'è la lumite.", "Ilwen Marr, Aldous Marr", "?c08_bruciare_mai ?c08_bruciare_forse", "Cosa farà il Concilio")),
   S("c08_fine_atto", "Fine dell'atto I", "pozzo",
     "Dolmor tace. Dietro di voi resta un archivio di nomi, davanti una discesa fatta di culti, ibridi e candele. Aldrenn, lontana, brucia ancora: lo sapete, perché la roccia ha un calore più preciso adesso, una temperatura che riconoscete. La città è ricca e ordinata e vive di morti. Chi vi ha mandato a scendere sapeva esattamente cosa avreste trovato.",
     [C("Scendete verso Ymrath", "fine_capitolo", ok="La galleria si apre. Il sonno di Hypnos vi lascia, o lo credete.", eok="xp 40"),
      C("Rileggete il diario prima di partire", "fine_capitolo", prova="MEN 13", ok="Ysolde ha un'ultima frase, sbiadita: «Non fidatevi di chi paga in anticipo.»", eok="xp 30", ko="Il diario si richiude da solo. Basta così.", eko="eco +1"),
      C("Lasciate un segno per chi verrà", "fine_capitolo", ok="Scrivete il nome della Maestra sulla roccia. Si scalda e si dissolve.", eok="xp 20")],
     amb="Il calore della roccia è lo stesso di una mano tiepida.",
     reg="Un respiro profondo. Poi i passi sul sentiero verso il basso.",
     log=("L'atto I è concluso: il gruppo conosce la natura della lumite.", "nessuno", "nessuno", "Chi ha mandato il gruppo")),
  ],
  "- Viene da: [[C07 La roccia calda]]. Legge `c02_diario_preso`, `c05_patto_accettato`, `c07_nomi_letti`.\n- Porta a: l'atto II (C09). `c08_bruciare_mai` e `c08_bruciare_forse` pesano nei finali morali (C24).")

print("scritti: C01..C08 in", OUT)
