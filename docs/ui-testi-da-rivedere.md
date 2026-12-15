# Testi del motore da rivedere (glossario D&D)

Testi visibili al giocatore che usano sigle o gergo di D&D ma stanno nel motore delle regole
(`js/dnd5e/*`, cronaca `v.log`, nomi delle azioni). Non li ho toccati: il motore è fuori dal mio
perimetro. Qui la riga e la riscrittura proposta. Sigle spiegate in `js/glossario5e.js`.

## Cronaca dello scontro (`v.log`)

| File:riga | Testo attuale | Proposta |
|---|---|---|
| js/dnd5e/combat5e.js:102 | `X manca Y (14 contro CA 15).` | `X manca Y (14, serviva 15: la sua Classe Armatura).` |
| js/dnd5e/combat5e.js:295 | `… ma resiste (TS Forza 12 contro CD 13)` | `… ma resiste (tiro di Forza 12, serviva 13)` |
| js/dnd5e/combat5e.js:499 | `X si libera (14 contro CD 12).` / `non riesce a liberarsi (…)` | `X si libera (14, serviva 12).` / `non riesce a liberarsi (9, serviva 12).` |
| js/dnd5e/sanita5e.js:118 | `X vede Y e regge (TS Saggezza 21 contro CD 11).` | `X vede Y e regge (Saggezza 21, serviva 11).` |
| js/dnd5e/sanita5e.js:119 | `X vede Y: perde 1 Eco (TS 5 contro CD 11), ne restano 64.` | `X vede Y: perde 1 Eco (Saggezza 5, serviva 11), ne restano 64.` |
| js/dnd5e/combat5e.js (colpo) | `X colpisce Y: 1 danni.` | `1 danno` al singolare. |
| js/dnd5e/magia5e.js:215 | `Y: TS DES 11 contro CD 13, fallisce.` | `Y prova a schivare (Destrezza): 11, serviva 13, fallisce.` (verbo per caratteristica: Forza resiste, Destrezza schiva, Costituzione regge, Saggezza/Intelligenza/Carisma resiste con la mente) |

## Anteprima azioni e mosse (`js/scontro5e-demo.js`)

| File:riga | Testo attuale | Proposta |
|---|---|---|
| js/scontro5e-demo.js:252 | `attacco +5, CD 13, ~7 danni` | `per colpire +5, Difficoltà 13, circa 7 danni` |
| js/scontro5e-demo.js:307 | ` CD 13: Y resiste con Forza.` | ` Serve 13: Y resiste con la Forza.` |
| js/scontro5e-demo.js:354 | `4 quadretti. Attenzione: ti attaccheranno …` | `4 caselle. Attenzione: ti attaccheranno di passaggio …` (attacco di opportunità) |

## Descrizioni di tratti, privilegi, condizioni, incantesimi (`js/dnd5e/data5e.js`)

29 righe usano `TS`, `TS DES`, `TS COS CD 10`, `+mod(CAR)`, `PF`, `d20`, `d6`. Esempi:

| File:riga | Testo attuale | Proposta |
|---|---|---|
| js/dnd5e/data5e.js:18 | `+1 PF massimo per livello … (Vantaggio ai TS contro avvelenamento)` | `+1 vita massima per livello … (tiri due dadi e tieni il migliore per resistere ai veleni)` |
| js/dnd5e/data5e.js:35 | `Quando ottieni 1 naturale su un d20 (attacco, prova o TS), ritiri il dado.` | `Se il dado da 20 fa 1 (attacco, prova o tiro per resistere), lo ritiri.` |
| js/dnd5e/data5e.js:68 | `(2d6 danni, TS DES dimezza)` | `(2 dadi da 6 di danni; chi lo schiva con la Destrezza ne prende metà)` |
| js/dnd5e/data5e.js:115 | `TS COS CD 10 per restare a 1 PF mentre sei in Ira.` | `Tiro di Costituzione (serve 10) per restare a 1 di vita mentre sei in Ira.` |
| js/dnd5e/data5e.js:181 | `aggiungete +mod(CAR) a tutti i TS` | `aggiungete il vostro bonus di Carisma a tutti i tiri per resistere` |
| js/dnd5e/data5e.js:315-321 | `fallisce TS FOR/DES` | `fallisce sempre i tiri di Forza e Destrezza per resistere` |
| js/dnd5e/data5e.js:463 | `devi superare TS SAG CD 13` | `devi fare almeno 13 con un tiro di Saggezza` |

Regola generale proposta: `TS X` → `tiro di X per resistere`; `CD n` → `serve n` o `Difficoltà n`;
`PF` → `vita`; `NdM` → `N dadi da M`; `mod(X)` → `bonus di X`.

## Altro

| File:riga | Testo | Nota |
|---|---|---|
| js/ui.js:359 | `Tiro richiesto: … (CD 13)` | Memoria dell'IA Master, non visibile: può restare. |
| js/ui.js:95, 481 | `FOR/AGI/MEN` | Motore classico (non 5e): nomi già estesi sullo schermo (Forza, Agilità, Mente). |
| js/dnd5e/data5e.js (azioni) | `Scatto`, `Disimpegno`, `Schivata`, `Azione Bonus` | Nomi ok; spiegati dai «?» del glossario nello scontro. |
