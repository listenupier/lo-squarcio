# Lo Squarcio v3 — Design: campagna narrativa con master automatico

Data: 2026-12-08 · Stato: approvato 2026-12-08 (con richiesta di grande varietà) · Sostituisce in parte la v2 (motore di regole, rete e contenuti restano la base).

## Intento e perché
Il gruppo vuole giocare tutto insieme, senza che nessuno debba fare il master. L'app deve essere narratore e regista: racconta, propone scelte, muove i mostri, applica le regole. I giocatori devono sentire di vivere una **storia lunga e scritta bene**, da portare avanti in molte serate, mentre i personaggi crescono. L'aspetto attuale sembra "fatto da un'IA": va rifatto con un'identità visiva vera, animazioni e suoni.

## Obiettivi
- Master automatico: nessun ruolo di master; tutti giocano un personaggio.
- Lobby unica: un telefono apre la partita, gli altri entrano con codice o QR.
- **Campagna di circa 12 serate da 2–3 ore**, divisa in 6 atti (uno per strato) e 12 capitoli.
- Scene di storia scritte, con **scelte di gruppo votate** dai telefoni (vince la maggioranza, in caso di parità decide il capo-cordata).
- Le scelte lasciano segni: alleati, nemici, oggetti, finali diversi (almeno 3).
- Tra le scene: stanze casuali, combattimenti, livelli (il motore della v2).
- Ogni giocatore ha momenti suoi: scene personali legate a razza e gilda.
- Grafica rifatta da zero con un'identità precisa, animazioni e suoni curati.

## Non-obiettivi
- Narrazione improvvisata da un'IA dal vivo (servirebbe una chiave a pagamento esposta nel sito).
- Gioco a distanza garantito via internet.
- Editor di storie.

## Anti-obiettivi
- Testi generici da IA: frasi vuote, aggettivi a raffica, "un'antica oscurità si risveglia".
- Scene lunghe da leggere da soli: ogni scena si legge ad alta voce in meno di un minuto.
- Un giocatore che aspetta senza fare nulla per più di un paio di minuti.
- Grafica da template: gradienti viola, pillole ovunque, icone emoji, card tutte uguali.

## Vincoli
- Sito statico su GitHub Pages (`listenupier/lo-squarcio`).
- Rete peer-to-peer come v2: il telefono che apre la lobby tiene la partita e va tenuto acceso.
- Salvataggio automatico sul telefono che ospita, più "copia salvataggio" per spostare la campagna.

## Approcci considerati
- A) Storia solo a capitoli (molto narrativa, poco rigiocabile).
- B) Run casuali con la storia sullo sfondo (rigiocabile, trama debole).
- **C) Misto: scelto.** Scene scritte e votate aprono e chiudono ogni capitolo; in mezzo stanze casuali del motore v2.

## La storia (proposta, da sviluppare nella sceneggiatura)
**Premessa.** La corda maestra di Orlo si spezza e un'intera spedizione sparisce. Tre giorni dopo dal fondo risale un frammento di lumite inciso a mano con i nomi dei personaggi. Il Consiglio delle Gilde unisce i giocatori in una cordata mista per capire chi li conosce, laggiù.
**Atto I — La Gola Verde (cap. 1–2).** La corda non si è spezzata: è stata tagliata dal basso. Primo incontro con Nessa, figlia del Cordaio scomparso.
**Atto II — La Foresta Capovolta (cap. 3–4).** Il diario di Maren la Cieca. Una gilda rivale segue la cordata. Prima scelta pesante: aiutare i rivali o lasciarli alla Madre delle Radici.
**Atto III — La Cattedrale delle Ossa (cap. 5–6).** Il Tessitore indossa i volti della spedizione scomparsa: uno di quei volti è ancora vivo, più in basso. La Porta senza Cardini.
**Atto IV — Il Mare di Nebbia (cap. 7–8).** Tradimento: un membro del Consiglio vuole il Fondo per sé. Il Leviatano.
**Atto V — La Città del Primo Popolo (cap. 9–10).** La verità: il Primo Popolo scese di sua volontà e divenne l'Eco. Le campane tengono l'Eco quaggiù. Scelta morale: zittirle o no.
**Atto VI — Il Fondo (cap. 11–12).** Ciò che chiama conosce i vostri nomi perché siete voi a essere stati chiamati. Finali (almeno 3) decisi dai segni lasciati dalle scelte.

## Varietà (richiesta dell'utente all'approvazione)
"Molto vario, random e intenso, da non incontrare sempre le stesse cose": un database grande e combinabile.
- **PNG**: almeno 40 personaggi non giocanti con nome, voce, desiderio, segreto e battute, che compaiono a caso negli strati giusti e ricordano come li avete trattati.
- **Eventi casuali**: almeno 80, con condizioni (strato, segni lasciati, PNG incontrati), molti costruiti attorno ai PNG.
- **Stanze**: almeno 8 descrizioni diverse per strato, più modificatori (buio, allagata, crollata…).
- **Mostri**: varianti con modificatori (affamato, antico, corrotto dall'Eco…) che cambiano numeri e comportamento.
- **Scene personali**: una per razza e una per gilda, una volta per campagna.
- Nessuna ripetizione dello stesso evento finché non sono esauriti quelli possibili.

## Il master automatico
- **Regista**: per ogni capitolo segue un copione (scene, scelte, stanze casuali in mezzo, boss), applica le regole v2 e decide i mostri.
- **Voto**: ogni scelta appare su tutti i telefoni con un tempo morbido; si vede chi ha votato; maggioranza, parità al capo-cordata.
- **Turni sempre vivi**: chi è a terra o assente viene saltato dopo un tempo; nessuno resta bloccato.
- **Lettore**: a ogni scena un giocatore a turno è il "lettore" e la legge ad alta voce; gli altri la vedono sul telefono.

## Design (da approvare con mockup prima di costruire)
- Mockup delle schermate principali in **Claude Design**: lobby, scena di storia con voto, tabellone, combattimento, scheda personaggio.
- Costruzione con le skill **frontend-design** e **impeccable**, passata finale anti-"aspetto IA".
- Animazioni: carta che si gira, dado che rotola, transizioni di scena, danni e Eco visibili. Suoni sintetizzati più ricchi, con musica d'atmosfera leggera.

## Processo
1. Bibbia della storia (personaggi, luoghi, segreti, segni) e sceneggiatura dei 12 capitoli, con il metodo di brainstorming.
2. Mockup in Claude Design → approvazione.
3. Piano di lavoro (superpowers writing-plans) → costruzione → collaudo con agenti più economici → pubblicazione.

## Lasciato al costruttore
Testi esatti, nomi minori, numeri di bilanciamento, durata dei timer di voto, layout preciso dentro i mockup approvati.
