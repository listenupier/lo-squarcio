# Lavoro fermo: turni e capitolo 6 (29 dicembre 2026)
Fermato perché il gameplay passa a Codex (Pietro, 29 dic, 11:19 UTC). Sta SOLO su `claude/project-thread-fzjdmq`, non su `dnd5e-merge` (che resta a 3841958). Sul ramo 1921 prove passano e 10 no: non unirlo così com'è.

## Turni (chiesti da Pietro il 29 dic, 11:12 UTC)
Fatto, prove in `test/ordine-a-caso.test.js` (10 su 10):
- `S.regole.ordineTurni`: 'caso' (di partenza) o 'insieme'. A caso: a ogni round gli eroi si scambiano i posti a sorte, uno alla volta; i mostri restano al loro posto. Luoghi tranquilli: sempre insieme. `giroNuovo` e `primoGiro` in `js/dnd5e/combat5e.js`.
- `S.regole.tempoTurno`: 0, 30, 45, 60 (di partenza), 90, 120 secondi; da soli 0. `REGOLE`, `regola`, `cambiaRegola`, `limite` in `js/scontro5e-live.js`.
- Azione `{type:'regola',k,v}`, solo chi ospita: `js/campagna.js`, con `C.regola` e `C.REGOLE`. Il pannello lo fa il thread degli account in `js/impostazioni.js`.
- `ordine` e `prossimiEroi` in `js/scontro-v4.js` non indovinano il round dopo.

Manca:
- `js/ui.js`: `attesaTurno` e l'avviso dei 15 secondi non gestiscono `limite` infinito (senza tempo); nessun orologio visibile a chi gioca; l'ordine del round non si vede nelle stanze.
- 10 prove vecchie danno per scontato «tutti insieme» o 90 secondi: vanno aggiornate (`eroi-insieme`, `otto-giocatori`, `esplora5e`, `enigmi`).
- `?v=` dei file cambiati in `index.html`; prova con telefoni simulati; peso della difficoltà.

## Capitolo 6
Fatto: `c06_locanda` (calmo) e `c06_sogno` (notte) in `js/content/esplora_v2_atto1d.js`; disegno in `2026-12-29-capitolo-6-a-stanze-design.md`; prove in `test/capitolo6-stanze.test.js`.
REGOLA NUOVA: `sguardo` (ogni tre giri chi cammina perde 3 Eco e alza l'allarme, chi sta fermo recupera 3 Eco), in `js/dnd5e/esplora5e.js`, chiamata da `combat5e.js`.
Manca: in otto telefoni simulati perso tre volte di fila. Dopo, `vita` di Sarvik da .7 a .45: MAI riprovato. In tre vinto al primo tentativo (prima di quel cambio).
