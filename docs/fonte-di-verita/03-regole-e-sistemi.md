# 03 · Regole e sistemi
Base: **SRD 5.2** di D&D 5e, solo regole e numeri (14 dicembre). Le formule complete sono in `../superpowers/specs/2026-12-10-baratro-dnd5e-tables.md`, i dati in `04-catalogo.md`.

## Modifiche volute al D&D 5e, approvate da Pietro
| Regola | Data | Stato |
|---|---|---|
| Solo d20 per le prove, niente manciate di dadi | 28 dic | nel gioco |
| Nessun master umano: decide il motore; il Master IA è facoltativo | 15 e 22 dic | nel gioco, IA mai provata con chiave vera |
| Turno a fasi: prima tutti gli eroi, poi i mostri | 28 dic | nel gioco |
| Nei luoghi a stanze: due azioni, muoversi è un'azione, si può schivare | 29 dic | nel gioco |
| Ordine degli eroi a caso a ogni giro e tempo per turno a scelta | 29 dic | bozza su un ramo |
| Chi non gioca entro 90 secondi si difende | 14 dic | nel gioco |
| Griglia, diagonale uguale a 1, nebbia e ambiente dove servono alla storia | 14 dic | nel gioco |
| Due tocchi: il primo mostra, il secondo conferma | 14 dic | nel gioco |
| Livelli fino al 20, +1 a una caratteristica per livello | 14 e 15 dic | nel gioco |
| Più classi insieme, da 13 nella caratteristica giusta; si possono cambiare al campo | 14 e 27 dic | nel gioco |
| Due strade per classe, poi l'Ecomante | 23 dic | nel gioco, oggi tre strade per tutte |
| Ogni eroe è creato dal giocatore e ha un'abilità speciale | 28 dic | nel gioco; quali sei e con che numeri è PROPOSTA |
| Difficoltà «Teso ma giusto», capi persi 5-10% | 23 dic | misurata col simulatore, non con persone |
| Stanze coperte all'inizio, si aprono con le azioni | 2 gen | nel gioco |
| Nessun traditore fra i giocatori | 28 dic | nel gioco |

## Sanità, Eco, Stigmi
| Regola | Stato |
|---|---|
| I danni tolgono Vita, l'orrore toglie Sanità | APPROVATO, nel gioco |
| La Sanità parte da Saggezza × 5. Sullo schermo si chiama **Eco** (14 dic). La vecchia risorsa Eco non torna | APPROVATO, nel gioco |
| Perdere 10 o più in un colpo: follia di 1d10 giri. Sotto 20: follia permanente. A 0 ci si dissolve | nel gioco |
| La Sanità di un compagno non si vede: si vedono i sintomi | APPROVATO, nel gioco |
| Sotto il 30% le visioni possono mentire, ma con un segno | APPROVATO 23 dic, nel gioco |
| Chi impazzisce ha uno scopo segreto ma non tradisce | APPROVATO 28 dic |
| Quattro Stigmi: branchie, occhio, arto, laringe. Il primo arriva sotto metà Sanità | nel gioco, **solo descrittivi** |
| Effetti numerici degli Stigmi | PROPOSTA nella vecchia bibbia lovecraftiana, non nel gioco: non inventarli |
| Le crudeltà danno Stigmi | APPROVATO 14 dic, **MANCA** |

## Campo, medaglioni, espansioni
Codex e Claude li hanno costruiti fra il 30 dicembre e il 2 gennaio. **Pietro ha chiesto di completarli ma non ne ha mai approvato contenuti e valori.** Restano nel gioco come PROPOSTA e non si allargano per conto loro.

| Sistema | Com'è oggi | File |
|---|---|---|
| Notte al campo | una scelta per eroe; Alambicco, Banco delle rune, Forgia, Cucina | `js/campo5e.js` |
| Ricette | 12 reperti di lavorazione, 4 strumenti, scorte a 1 scaglia più lumite; 8 ricette legate a una scelta fatta | `js/campo5e.js` |
| Patti | guardiano, fame, nome bruciato, Ritmo di Ilwen; contatore **Debito** 0-100; purificare −8 per scaglia | `js/campo5e.js` |
| Medaglioni | otto, uno al collo, metà prezzo con la scelta giusta. Valori in attesa della scheda del 2 gennaio | `js/medaglioni5e.js` |
| Compagni | dieci personaggi, tre animali, tre evocazioni; arrivarci dalla storia non è mai stato provato | `js/campo5e.js` |
| Codice | 47 pagine fra una campagna e l'altra, nessun bonus | `js/codice5e.js` |
| Spedizioni | tre luoghi a testo, tredici carte, quattro classi, salvataggio a parte | `js/dnd5e/spedizione.js` |
| Regole di strato | sei strati su dodici | `js/dnd5e/strati5e.js` |
| Tratti delle armi, armi uniche, albero | richiesti da Pietro; effetti e numeri PROPOSTA | `armi-speciali5e.js`, `nodi5e.js` |

## Classi e razze
Obiettivo di Pietro (24 dicembre): 21 razze e 15 classi. Le razze ci sono tutte. Mancano **Artefice** e **Cacciatore di Sangue**. La Bibbia v0.1 chiama lo stesso numero «proposta»: prima di costruire le due classi si guarda la Bibbia aggiornata. Oracolo, Inquisitore e Cerusico: forse strade, non classi; non deciso.

## Oggetti ed economia
Tutte le armi e armature sono in vendita, le frena il prezzo (26 dicembre, approvato). La lumite si vede sempre. Dal 29 dicembre Pietro chiede oggetti casuali da dividersi all'inizio: stato da verificare. Prezzi del Santuario e divisione della lumite: PROPOSTA.

## Sfida tra amici
Modalità a parte, ispirata ai giochi di carte a tradimenti, con regole e testi propri. Approvati: mano iniziale a caso, tempo per intervenire prima della mossa, personaggio solo estetico. Specifiche: `../superpowers/specs/` con «versus» nel nome.
