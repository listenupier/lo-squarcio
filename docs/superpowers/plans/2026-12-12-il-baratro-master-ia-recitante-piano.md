# Il Baratro — piano di esecuzione: il Master IA che recita

*12 dicembre 2026 · complementare a `2026-12-12-master-ia-plan.md` (fasi 0-4 fatte, 5-7 da fare).*
*Stato: da fare → fatto, aggiornato a mano durante l'esecuzione.*

## Baseline

- `node --test` → 97 test, 0 falliti (prima delle modifiche).
- `node --check` su `js/*.js js/content/*.js js/dnd5e/*.js` → tutto OK.
- Corpus del vault già generato: `js/content/vault_storia.js` (18 capitoli, 441 scene, 27 finali),
  rapporto in `docs/storia/baratro-import.md`: **0 problemi di coerenza**.

## Fase 5 — Il vault entra nel gioco

**5.1** `test/vault.test.js` — test sul corpus generato:
- id scena univoci in tutto il corpus;
- ogni `vai` punta a una scena esistente o a `continua`/`fine_capitolo`/`fine_campagna`;
- ogni scena ha ≥2 scelte, salvo scene conclusive a scelta unica verso destinazione speciale;
- `prova.stat` ∈ {FOR,AGI,MEN}, CD 5..40;
- `req` con chiavi ammesse;
- ogni scena ha testo e titolo;
- capitoli con apertura e chiusura esistenti;
- finali con scene esistenti;
- segni del registro presenti nel corpus.

**5.2** `js/campagna.js` — spazio separato:
```js
C.VAULT = { capitoli:[], scene:{}, finali:[], eventi:[], segni:[], personaggi:[], strati:[] };
```
caricato in `C.carica` da `src.SQ_VAULT`, **fuori** da `C.CAP`/`C.SCENE` classici.

**5.3** Helper:
- `C.vaultApre(idCap)` → capitolo con `apertura/chiave/boss/chiusura`, scene, `segniCreati`;
- `C.vaultContesto(idCap, scenaId)` → canone per l'IA (scena attiva + ≤6 scene del capitolo),
  con traccia di cosa è stato tagliato;
- `C.vaultPersona(nome, scena)` → identità del personaggio (SQ_PNG → nota vault → carta mostro →
  righe di DIALOGO della scena);
- `C.personaggiInScena(S)` → chi è in scena, classico e vault.

**5.4** `index.html` → `<script src="js/content/vault_storia.js">` prima di `campagna.js`.

**5.5** `js/ui.js` → selettore «Vault: capitolo» nel pannello Master IA: imposta il capitolo
canonico attivo e mostra il contesto (titolo, strato, personaggi, segni).

**Verifica**: `node --test` (baseline + test vault) · `node --check` sui file toccati.
**Criterio**: il capitolo scelto entra nel contesto dell'IA ed è visibile nel log di contesto.

## Fase 6 — L'IA che recita

**6.1** `js/campagna.js` — `C.aiScenaCanone(S)` → testo DIALOGO/AMBIENTE/REGIA/LOG/varianti della
scena attiva (vault o classica), e `C.aiPersona(nome)`.

**6.2** `js/ai-gm.js`:
- `costruisciContesto` accoglie `canoneScena` e `personaggio` arricchito (voce, righe di dialogo);
- il canale Dialogo chiede una battuta, ≤30 parole, e il divieto di dire ciò che la scena non dà;
- `fallbackDialogo` usa la voce del personaggio (battute SQ_PNG o righe di DIALOGO della scena).

**6.3** `js/ui.js` — «Parla con X»:
- nella scena, chip con chi è in scena (tap → canale Dialogo, personaggio selezionato, input focalizzato);
- il pannello mostra il canone usato (capitolo/scenes incluse) e gli scarti dal canone;
- il client non ha chiave: la richiesta va all'host che risponde e diffonde.

**6.4** Validazione: forma (`ai-schema.validaDialogo`) + sostanza (`validaControCanone`) già esistenti;
verifico che la degradazione con nota sia visibile e che gli effetti scartati non arrivino al motore.

**Verifica**: `node --test` (test del flusso: persona composta, contesto con canone, risposta
degradata, fallback senza chiave) · `node --check`.
**Criterio**: un NPC del vault risponde in carattere con il canone della scena; una risposta fuori
canone viene degradata con nota; senza chiave il flusso non si blocca.

## Fase 7 — Provider e documentazione

**7.1** `find_service` → 2-3 provider con output JSON strutturato; tabella comparativa (prezzo,
latenza, struttura output, policy dichiarate, dove finisce la chiave) consegnata **prima** di ogni
configurazione. Nessuna chiave impostata.

**7.2** Documentazione dei limiti reali di moderazione del provider scelto + opzione self-hosted
`openai-compat`; aggiornamento di `docs/storia/bibbia.md` e di questo piano.

**Verifica finale**: `node --test` · `node --check` su tutti i file · report con evidenze.
