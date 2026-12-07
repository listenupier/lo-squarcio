# Lo Squarcio v2 — Design

Data: 2026-12-07 · Stato: in attesa di approvazione

## Intento e perché
Un gruppo di amici vuole giocare a voce a un gioco di ruolo originale, ispirato a una voragine piena di orrori (atmosfera alla Made in Abyss) con gilde di esploratori. Il gioco non esiste fisicamente: non hanno tabellone, carte, tessere, segnalini, dadi o schede. **L'app deve essere l'intera scatola del gioco**, giocabile subito, ognuno dal proprio telefono, con un aspetto da gioco vero e non da modulo.

## Obiettivi
- Tutti i pezzi fisici dentro l'app: tabellone, tessere/stanze, pedina della compagnia, mazzi di carte (mostri, reperti, eventi, trappole), segnalini (vita, Eco, lumite, XP, fama, turno), dadi visibili a tutti, schede personaggio con ritratto, zaino a carte, schermo del master.
- Giocabile senza conoscere le regole: le applica l'app.
- Campagna a **run multiple da 2–3 ore**, con progressi salvati tra una serata e l'altra.
- Nessun account per nessun giocatore; un link e un codice/QR.
- Grafica bella su telefono: illustrazioni dipinte nei punti chiave, resto disegnato in codice con lo stesso stile.

## Non-obiettivi (v2)
- Grafica 3D, griglia tattica con movimento a caselle.
- Gioco a distanza via internet garantito (si gioca nella stessa stanza; via internet "se va, va").
- Musica di sottofondo. Editor di contenuti per il master.

## Anti-obiettivi (sarebbe un fallimento anche se funziona)
- Il master deve consultare regole o fare conti a mano.
- Più di 5 minuti per imparare a fare il proprio turno.
- Schermate fitte di testo, zoom continui sul telefono.
- Una disconnessione fa perdere la partita.

## Vincoli
- Sito statico su GitHub Pages (`listenupier/lo-squarcio`), un `index.html` più cartella `img/`.
- Rete: PeerJS (WebRTC) con il telefono del master come server autorevole; si riusa il motore v1 (codice tavolo, QR, riconnessione automatica, salvataggio su `localStorage` + "Copia salvataggio").
- Telefoni: da 360 px di larghezza in su; il telefono del master tiene lo schermo acceso (Wake Lock).
- Immagini totali sotto ~4 MB, WebP/JPEG compressi.

## Approcci considerati
**Tabellone** — A) tessere esagonali con movimento (stile Descent): molto da tavolo, lento da imparare. **B) mappa a nodi (stile Slay the Spire/Darkest Dungeon): scelto.** C) nodi + griglia di combattimento: doppio lavoro.
**Ruolo del master** — **1) regista: l'app gestisce regole e mostri, il master racconta e può intervenire: scelto.** 2) arbitro: tutto a mano, serve un master esperto.
**Morte** — a) permanente sempre; b) sempre recuperabile; **c) morte vera solo con Eco 10, altrimenti recupero con penalità: scelto.**
**Grafica** — A) tutto in codice; B) tutto IA; **C) misto: ~30 illustrazioni IA (Figma, crediti dell'utente) + tutto il resto in codice: scelto.**

## Design deciso

### Struttura di una run (2–3 ore)
1. **Città di Orlo** (hub): negozio (equipaggiamento e consumabili con lumite), tempio (togliere Eco a pagamento, mai sotto la "cicatrice" permanente), bacheca missioni, gestione personaggi.
2. **Discesa**: 1–2 strati a sera. Ogni strato = mappa di **8–12 stanze** generata a ogni discesa (seme casuale), circa 45–60 min.
3. **Fine sessione**: risalita con il bottino, oppure **accampamento** (si riparte dallo stesso punto la volta dopo, +1 Eco a tutti).
Tutto si salva automaticamente sul telefono del master.

### Tabellone (mappa a nodi)
- Rete di stanze dall'ingresso (in alto) alla stanza della **missione/discesa** (in basso), 2–3 sentieri che si incrociano.
- Una **pedina della compagnia**; si sceglie la prossima stanza tra quelle collegate (decide il gruppo a voce, conferma il master o il capo-cordata).
- Stanze coperte finché non si entra; tipi: Mostro, Élite, Reperto, Evento, Trappola, Riposo, Mercante errante, Missione.
- Entrando, l'app **gira la carta** della stanza con animazione, visibile su tutti i telefoni.

### Mazzi di carte (per strato, contenuti nella v2)
- **Mostri**: ~15 (2–3 per strato + 1 élite per strato). Carta: illustrazione, vita, attacco, difesa, abilità speciale, Eco inflitta.
- **Reperti/Oggetti**: ~30 tra armi, armature, consumabili (pozioni, bende, corde, lanterne), reliquie con effetti.
- **Eventi**: ~18 scene con scelta (2 opzioni, ognuna con prova di caratteristica e conseguenze).
- **Trappole**: ~8, ognuna con prova per evitarla.

### Combattimento a carte (5–10 minuti)
- Ordine: giocatori nell'ordine della compagnia, poi tutti i mostri.
- Mosse del giocatore: **Attacca** (d20 + caratteristica vs difesa del mostro, danno da arma), **Abilità di gilda** (costa Eco), **Usa oggetto**, **Difendi** (+difesa fino al prossimo turno, protegge un alleato), **Fuggi** (prova di gruppo).
- I mostri agiscono da soli: bersaglio scelto dall'app (regole semplici: il più ferito, oppure chi ha attaccato), d20 + attacco vs difesa del personaggio.
- Il master può: cambiare la carta pescata, aggiungere un mostro, togliere/dare danni o Eco, saltare il turno di un mostro, scrivere eventi nel diario.

### Personaggi e progressione
- Creazione: nome, razza (4), gilda (5), ritratto della razza; caratteristiche FOR/AGI/MEN, vita, difesa.
- Livelli 1–10 con XP; a ogni livello pari un'abilità nuova della gilda.
- Persistono tra run: livello, equipaggiamento, lumite, cicatrice di Eco.
- **Fama della compagnia**: sale con missioni e élite, sblocca oggetti in negozio e missioni.

### Morte (opzione c)
- Vita a 0: **a terra**. Un alleato può rialzarlo (Cura o oggetto). Se lo scontro finisce con lui a terra, l'Ordine della Corda lo **recupera**: torna in città, perde lo zaino (non l'equipaggiamento indossato), +1 cicatrice di Eco permanente.
- **Eco a 10: morte vera.** Il personaggio è perso e torna come **carta mostro "Smarrito: <nome>"** nel mazzo di quello strato.

### Eco
- 0–3 Lucido · 4–6 Sussurri (−1 Mente) · 7–9 Visioni (−2 Mente, eventi speciali) · 10 morte vera.
- Si prende: scendendo, da abilità, da mostri, da disastri (1 naturale), accampandosi.

### Schermate
- **Giocatore**: Mappa (tabellone + pedina) · Combattimento (carte mostri in alto, compagnia in basso, mosse) · Scheda (ritratto, segnalini, abilità) · Zaino (carte oggetto) · Diario.
- **Master**: tutto quello del giocatore + schermo del master (mostri attivi, mazzi, comandi da regista, dadi liberi, codice/QR, salvataggio).
- Telefoni: barra in basso con 4 schede; le carte girate e i dadi appaiono a tutto schermo per un attimo su tutti i telefoni.

### Grafica
- Illustrazioni IA (~30, Figma): 6 ambienti di strato, ~15 mostri, 8 ritratti (4 razze × 2 varianti). Stile unico: pittura dark fantasy, luce di lumite verde‑acqua, contorni morbidi.
- In codice (SVG/CSS): tabellone, stanze, sentieri, pedina, cornici delle carte, dorso dei mazzi, segnalini, dadi animati, emblemi delle 5 gilde, icone oggetti.
- Effetti sonori sintetizzati nel browser (dado, carta girata, colpo, Eco) — leggeri, disattivabili.

## Scelte lasciate al costruttore (segnate come mie)
- Numeri di bilanciamento (vita, danni, CD, prezzi), da tarare con una partita simulata.
- Nomi e testi di carte, eventi e abilità, coerenti con l'ambientazione v1.
- Layout esatto delle schermate e animazioni.
- Algoritmo di generazione della mappa.
- Effetti sonori sintetizzati (proposta mia: si possono togliere).
