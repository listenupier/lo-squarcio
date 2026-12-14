# Il Baratro — il Master IA che recita (design)

*12 dicembre 2026 · supersedes nothing, completa `2026-12-12-master-ia-design.md` (che copriva
i tre canali e la validazione) con la parte mancante: **far recitare i personaggi dentro la scena**.*

## 1. Intento e perché

Il gioco è «Il Baratro»: GDR narrativo dark fantasy italiano, mobile + PC, multiplayer PeerJS con
host autorevole. Finora il Master IA è un pannello a schede che il tavolo apre quando vuole:
azione, dialogo, scena. La campagna scritta a mano copre i capitoli `c1..c12` in formato ridotto
(117 scene adattate), mentre il **vault Obsidian «Il Baratro»** contiene la sceneggiatura canonica
completa: 18 capitoli, 441 scene, 27 finali, 12 eventi per strato, 23 segni lunghi, 19 personaggi.

Il giocatore oggi sceglie tra carte di scelta precotte. Manca la cosa che il tavolo chiede da subito:
**parlare con un personaggio e sentirlo rispondere in tempo reale, nella sua voce**, e farlo senza
uscire dalla fiction e senza che l'IA inventi il mondo.

Il perché è Product, non tecnico: un GDR senza master umano regge la tensione solo se il gioco parla
con te. Le carte danno consequence; il dialogo dà *personaggio*. E il vault è l'unico posto dove
quel personaggio esiste per intero (DIALOGO, AMBIENTE, REGIA, LOG per scena).

## 2. Obiettivi, non-obiettivi, anti-obiettivi

**Obiettivi**
1. Dalla scena attiva si può **parlare con chi è presente**, e la risposta arriva in italiano, in
   carattere, usando il canone di quella scena.
2. Il corpus del vault è **usabile in gioco** come percorso alternativo per capitolo, e alimenta il
   contesto del Master IA (canone, non solo testo).
3. Le conseguenze restano **delimitate e validate dal motore**: relazione ±1, segni noti, oggetti
   del catalogo, stati PNG. Nessun effetto numerico deciso dall'IA.
4. **Il gioco non si blocca mai**: senza chiave, senza rete, con risposta malformata → fallback.

**Non-obiettivi**
- Sostituire la campagna scritta a mano: il vault è un percorso alternativo, non una riscrittura.
- Generare scene nuove dal nulla: l'IA improvvisa *dentro* il canone, non al posto del canone.
- Gestire provider self-hosted oltre il documentare l'opzione `openai-compat` già esistente.

**Anti-obiettivi (cosa sarebbe un fallimento)**
- L'IA che parla *fuori scena*: sa cose che la scena non le dà.
- L'IA che decide: HP, XP, oggetti, tesori, esiti dei tiri.
- Il pannello Master che si rompe o lascia il tavolo senza risposta.
- Il prompt che si riempie del corpus intero (latenza e costo impazziscono, mobile soffre).

## 3. Vincoli

- Nessuna dipendenza nuova nel browser: file statici, `index.html` con `<script>`.
- L'host possiede la chiave; i client non hanno chiave (il client manda `ai_richiesta`, l'host risponde).
- Mobile-first: risposte di 2-5 frasi, niente scroll enormi.
- `js/campagna.js` è CRLF: le patch textuali falliscono silenziosamente → script Node con split.
- Confini di contenuto: **due**, già codificati in `js/ai-policy.js` (nessun contenuto sessuale con
  minori; atto sessuale esplicito non descritto in scena). Nessun filtro nuovo: il gioco non filtra
  violenza, gore, torture, profanità, crimini, né i personaggi violenti o bugiardi.
- Moduli separati: `ai-policy` / `ai-schema` / `ai-provider` / `ai-gm` restano indipendenti; cambiare
  provider o regole non tocca il resto.

## 4. Approcci considerati

**A. «Parlare con X» dentro la scena, il personaggio è chi è in scena.**
La scena mostra una fila di chip con chi c'è; un tocco apre il canale Dialogo con quella persona già
selezionata, il campo di testo focalizzato.
*Pro*: un gesto, il tavolo non deve cercare un menu; la fiction resta intatta.
*Contro*: richiede di sapere chi è in scena — risolto con DIALOGO del vault + `sc.png` + PNG citati
dagli esiti delle scelte.

**B. Dialogo libero in una finestra separata, con lista di personaggi sempre visibile.**
*Pro*: meno codice nella scena.
*Contro*: stacca il dialogo dalla scena; su mobile aggiunge un passaggio; il personaggio cliccato
non è necessariamente in scena. Scartato: peggiora l'esperienza che l'utente ha descritto.

**C. Il Vault come campagna completa sostitutiva, i capitoli classici diventano «gusci».**
*Pro*: una sola campagna.
*Contro*: i due racconti hanno id diversi (`c1` vs `c01`), meccaniche diverse (gilde del gioco vs
gilde 5e del vault) e storie diverse per i primi capitoli: si romperebbe la campagna in mano.
Scartato: **il vault entra come spazio separato** (`C.VAULT`) con attivazione per capitolo.

**Scelta**: A + C. Il dialogo è *dentro* la scena (A) e il corpus del vault è uno spazio separato
attivabile per capitolo, che diventa anche la sorgente del canone per l'IA (C).

## 5. Il come: le parti

### 5.1 Il corpus del vault (`js/content/vault_storia.js`, generato)

`scripts/vault-import.js` legge il vault (cartella o ZIP, zip letto a mano con `zlib`) e produce due
livelli per ogni scena:
- **giocabile** — `testo`, `scelte[{t, req, prova, ok, ko}]`, `vai`; gli effetti nella lingua del
  vault (`xp`, `vita`, `eco`, `lumite`, `+segno:`, `oggetto:`, `rapporto:`) tradotti nel formato del
  motore;
- **canonico** — `dialogo[{nome, tono, battuta}]`, `ambiente[]`, `regia[]`, `log{scoperto,personaggi,
  segni,aperto}`, `varianti[]`: è ciò che l'IA deve conoscere.

Traduzioni: `classe X` → gilda 5e (`Cordaio`, `Lumitaro`, `Cerusico`, `Cavatore`, `Scorticatore`),
`razza Y` → razza del repo (`js/razze.js`, le 24 del Baratro), `oggetto:` → catalogo del repo se il
«capo» dell'oggetto corrisponde univocamente, altrimenti per grado (`caso`/`raro`), `rapporto:` →
PNG del repo con lo stesso nome (i cinque protagonisti) e scarto annotato per il resto.

### 5.2 Lo spazio `C.VAULT` (`js/campagna.js`)

```
C.VAULT = { capitoli:[], scene:{id:scena}, finali:[], eventi:[], segni:[], personaggi:[], strati:[] }
C.vaultApre(idCap)   → capitolo con aperture/chiave/boss/chiusura, scene del capitolo, segni iniziali
C.vaultContesto(cap) → blocco di canone per l'IA: scena attiva + ≤6 scene del capitolo + log
C.vaultPersona(nome, scena) → identità del personaggio: SQ_PNG, o nota del vault, o mostro
```

I capitoli del vault **non** entrano in `C.CAP`: gli id (`c01..c18`) si intreccherebbero con quelli
classici (`c1..c12`) e l'ordinamento per atto andrebbe a pezzi.

### 5.3 L'IA che recita (`js/ai-gm.js` + `js/ui.js`)

**Chi è in scena.** `C.personaggiInScena(S)`:
- scena classica → `sc.png`, PNG citati dagli `ok`/`ko` delle scelte;
- scena del vault → i nomi del blocco `DIALOGO`, risolti in PNG del repo (Nessa, Orsola, Bruno,
  Maren, Ivo) o lasciati come personaggi del vault.

**Identità del personaggio.** `C.vaultPersona(nome, scena)` compone, in quest'ordine:
1. scheda `SQ_PNG` (nome, ruolo, `voce`, `vuole`, `segreto`, `limite`, `predatore`, `battute`);
2. nota del vault sul personaggio (ruolo, descrizione, destini);
3. carta mostro del repo (`MOSTRI[id].t`) per i capi (Cordoio, Tessitore, Campanaro…);
4. **le sue righe di DIALOGO nella scena attiva**: è la voce, il tic, il modo di parlare.

**Il prompt.** `costruisciContesto` riceve `canoneScena` (testo, DIALOGO, AMBIENTE, REGIA, LOG,
varianti della scena attiva + le altre scene del capitolo) e `personaggio` arricchito. Il canale
Dialogo chiede **una sola battuta, massimo 30 parole**, e il divieto esplicito di dire ciò che la
scena non dà: «se non lo sai, rispondi di mondo».

**Validazione.** Due passi, come già impostati:
- forma → `ai-schema.validaDialogo` (battuta presente, ≤240 caratteri, conseguenze normalizzate);
- sostanza → `ai-schema.validaControCanone` contro il canone vivo (PNG esistenti, segni noti,
  oggetti del catalogo, mostri del gioco e dello strato).

Una risposta non conforme **non viene accettata**: si conserva il testo utile, si scartano gli
effetti non validi e la scarto è **visibile** nel pannello («Scartato dal canone: …»).

**Il gioco decide.** `C.applicaIA` resta il punto unico in cui gli effetti diventano realtà:
relazione ±1 su PNG esistenti, segni già dichiarati nel canone, oggetti del catalogo, stati PNG.
Il dado, la vita, l'XP li calcola il motore. `richiesta_tiro` → il motore tira e l'IA riporta l'esito.

**Memoria.** Scopertos: gli ultimi 8 scambi nel prompt, 16 conservati, riassunto prodotto dal gioco.
Cambio scena → scambi azzerati, chat conservata (40 voci).

### 5.4 Multiplayer

L'host chiama il provider e sola l'host ha la chiave. Il client manda `ai_richiesta` e riceve
`ai_out`; la risposta è applicata dall'host e diffusa nello stato, così tutti vedono la stessa
battuta. Il client non ha bisogno di chiave né di corpus.

### 5.5 Budget di contesto

Per richiesta: scena attiva (testo + DIALOGO + AMBIENTE + REGIA + LOG) + ≤6 scene del capitolo
(solo titolo + LOG + prime battute) + identità del personaggio + segni vivi + ultimi 8 scambi.
Il corpus (441 scene) **non** sale mai per intero. Ciò che è stato tagliato viene tracciato nel log
(`S.c.ai.logTaglio`) per poterlo verificare.

## 6. Criteri di accettazione

1. `node --test` verde, con i test nuovi del vault e del flusso «Parla con X».
2. Un NPC del vault (es. il Cordaio, capitolo `c02`) risponde in carattere quando interrogato dalla
   scena, usando DIALOGO/REGIA/LOG di quella scena, e la risposta passa da validazione forma+sostanza.
3. Una risposta che inventa un oggetto inesistente o un'uscita fuori canone viene **degradata** con
   nota visibile, non applicata.
4. Senza chiave API il flusto funziona comunque (fallback procedurale), nessun blocco.
5. Il capitolo del vault scelto entra nel contesto dell'IA, verificabile da un log.
6. Tabella comparativa dei provider consegnata **prima** di ogni configurazione; nessuna chiave
   nel repo.

## 7. Cosa resta al costruttore

- Implementare `C.VAULT` e i suoi helper; il corpus è già generato e validato (0 problemi).
- Implementare «Parla con X» nella scena e arricchire il contesto.
- Scrivere i test.
- Produrre la tabella dei provider e la documentazione dei limiti reali.

## 8. Note di versione

Il gioco si chiama **Il Baratro** (prima «Lo Squarcio»). I file esistenti non vengono rinominati:
il nome nuovo compare nei documenti nuovi, nei titoli dell'interfaccia e nei prompt del Master IA.
