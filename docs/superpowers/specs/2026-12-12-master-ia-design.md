# Master IA per «Lo Squarcio» — Design

Data: 2026-12-12 · Stato: bozza per approvazione · Repo: `lo-squarcio` (branch `dnd5e`, HEAD `22d4713`)

## 1. Intento

Lo Squarcio è un GDR narrativo digitale (tavolo condiviso via PeerJS, motore deterministico in
`js/rules.js` + `js/campagna.js`, storie già in `js/content/`). Oggi la storia è interamente
scriptata: le scene si risolvono votando fra scelte prefissate.

Con questo design il gioco mantiene **tutta** la struttura deterministica esistente e aggiunge un
**Master IA** che:

1. **racconta** — genera la descrizione di scena, l'esito di un'azione, i dialoghi;
2. **interpreta** — reagisce a ciò che i giocatori dicono e fanno, anche fuori copione;
3. **non decide** — non calcola mai HP, CA, tiri, XP, relazioni, disponibilità di oggetti o
   progressione. Propone; il gioco valida e applica.

Il Master IA è **un narratore con voce**, non un rimpiazzo del regista automatico. Il regista
automatico resta: è lui che garantisce che la partita vada avanti anche senza rete, senza chiave API
o con l'IA che rifiuta. L'IA *amplifica* il gioco, non lo sostituisce.

## 2. Requisiti dai colloqui (riassunti)

- «un mix di azioni preparate più comunque avere la possibilità di dialogare con i personaggi come
  se fossero veramente loro» → due canali distinti: **Dialogo** e **Azione libera**.
- «le conseguenze delle conversazioni saranno delimitate e convalidate dal gioco» → l'IA non scrive
  lo stato; il gioco lo scrive, e solo entro una whitelist.
- «non devi immaginarle, ecco» → le azioni *preparate* restano il cuore; il dialogo libero è
  arricchimento, non sostituto. Nessuna scena è affidata al solo testo generato.
- «funziona sia da mobile che da computer» → input brevi, risposte in genere < 3 secondi, niente
  pareti di testo, azioni che si eseguono con un tocco.
- «la stessa dinamica di un gioco alla D&D, un po' più semplificato» → il Master dice cosa succede,
  il motore 5e decide se funziona.
- «un master con le AI per magari determinate situazioni può essere integrato così» → l'IA copre le
  situazioni non scritte, il copione copre l'ossatura della campagna.

## 3. Architettura

```
                    ┌──────────────────────────────────────────────┐
  Giocatore ───────▶│  Host del tavolo (fonte di verità)           │
  (telecom/PC)     │                                              │
     │             │  1. UI: pannello Master (chat + azione)      │
     │  SQ_NET     │  2. ai-gm.js: costruisce contesto canonico    │
     ├────────────▶│  3. provider: chiamata LLM (formato JSON)     │
     │  {ai_chiedi}│  4. ai-schema.js: valida schema + clampa     │
     │             │  5. ai-policy.js: canone + contenuto         │
     │◀────────────┤  6. campagne.js: applica effetti ammessi     │
     │ {ai_risposta}│  7. SQ_NET.diffondi: mostra a tutti          │
     └────────────▶│                                              │
                    └──────────────────────────────────────────────┘
```

Regola d'oro: **due validazioni**.

- **Validazione di forma (client o host)** — lo schema JSON è rispettato: campi presenti, tipi
  giusti, numeri nei limiti. Se il modello sbaglia il formato, si ritenta una volta e poi si cade
  sul fallback procedurale.
- **Validazione di sostanza (host)** — l'host confronta la proposta con il *canone vivo* del
  gioco: questo id PNG esiste? questo oggetto esiste? questo mostro esiste ed è dello strato
  giusto? questi effetti sono applicabili? Se no, la proposta è **degradata** (effetti scartati,
  testo conservato) non accettata alla cieca.

Nessuna modifica dello stato arriva dai client senza passare dall'host: il client può *proporre*,
l'host *decide*. Questo è già il modello del gioco (`C.applica` con `ctx.dev`).

## 4. I tre canali del Master

### 4.1 Dialogo (con un PNG)

Un JSON input: `{png_id, testo}`. Output: `{battuta, emozione?, intonazione?, conseguenze?}`.

Il PNG è un personaggio con identità già scritta in `js/content/png.js`: `voce`, `vuole`, `segreto`,
`battute`, `ricorrente`. Il prompt gli passa quei campi + la scena corrente, così la risposta è
**del personaggio** (tic verbale, obiettivo, segreto che non si rivela).

La risposta del PNG non applica effetti da sola: può solo **chiedere** che il gioco consideri una
conseguenza. Le conseguenze ammesse dal dialogo sono una whitelist chiusa:

- `relazione` ±1 verso un PNG (esistente in `S.c.png`)
- `segni` (solo id di segno già previsti dalla bibbia, tabella capitoli)
- `oggetto` (solo id di `OGGETTI`; «ottenere/perdere» richiede che l'oggetto esista)
- `stato` di un PNG (es. `morte`, `conta_di_piu` per i ricorrenti)

Questo è il «delimitato»: l'IA non può inventare monete, oggetti rari, XP o vita.

### 4.2 Azione libera (fuori copione)

Un JSON input: `{azione, contesto}`. Output:

```json
{"narrazione":"…",
 "richiesta_tiro":{"chi":"…","tipo":"abilita","stat":"SAG","abilita":"…","cd":13},
 "effetti":{"eco":1,"hp":-2,"lumite":-5,"condizione":null},
 "mostro":null,
 "scelte_rapide":["…","…","…","…"]}
```

Regole:

- `richiesta_tiro` → il **motore** tira il dado (`js/rules.js` / `js/dnd5e/rules5e.js`), l'IA non
  inventa esiti né numeri di dado.
- `effetti` → clampa identica a quella di `validaRisposta`: eco −2..3, hp −12..12, lumite −30..30.
  Attivi solo se la scena è `gioco`/`scena` e il bersaglio esiste.
- `mostro` → deve essere un id valido di `MOSTRI` **dello strato corrente**; altrimenti scartato.
- `scelte_rapide` → diventano voti validi nella scena successiva, con le stesse regole di
  `C.scelte` (requisiti, filtro).

### 4.3 Narrazione di scena

Quando il gioco entra in una scena (o quando il regista automatico produce un testo povero), il
Master può riscrivere l'atmosfera **senza toccare la meccanica**: prende il testo canonico della
scena e ne produce una variante, mantenendo i `requisiti` (`req`), i `vai` e i `prova` della scena
originale. La meccanica resta quella scritta; solo il corpo narrativo è generato.

## 5. Il contesto canonico (come si costruisce il prompt)

Il prompt non viene dal nulla: viene dal **vault** e dal gioco. Costruito in `ai-gm.js`:

| Blocco | Contenuto | Origine |
|---|---|---|
| Ruolo | «Sei il Master IA de Lo Squarcio…» + stile | `docs/storia/bibbia.md` §2 |
| Tono | grimdark, 90 parole, voce presente, divieti lessicali | `bibbia.md` §2 |
| Scena | id, titolo, testo, scelte disponibili, `req` | `C.SCENE` / `C.scena(S)` |
| PNG attivi | nome, ruolo, voce, vuole, segreto (mai rivelato spontaneamente) | `js/content/png.js` |
| Party | nomi, HP, Eco, condizioni | `S.pgs` |
| Stato | strato, fase, scena, segni, relazioni | `S.c` |
| Memoria | ultimi N scambi della scena + riassunto compresso | `S.c.ai` |

Regole di memoria e costo:

- la memoria di scena è **limitata** (8 scambi + riassunto di 1 riga per scena);
- il riassunto viene prodotto dal gioco, non dall'IA, per non spendere token;
- il contesto non contiene mai informazioni di altri tavoli né la chiave API.

## 6. Politica di contenuto — la parte che va scritta bene

Il tono non viene annacquato: resta grimdark, cruento, spietato. Il confine è su **cosa viene
mostrato**, non su **cosa viene detto**, ed è codificato in un solo file (`ai-policy.js`) così la
decisione è trasparente e modificabile.

**Sono pienamente supportati e generati:**

- sangue, mutilazioni, cadaveri, bodily horror, torture fisica e psicologica;
- corruzione morale, violenza estrema contro adulti, il mondo del Taglio e di Orlo;
- **i predatori sessuali come personaggi**: un PNG può essere un pedofilo dilagato, un incesto,
  uno sfruttatore. La sua identità, le sue maniere, le sue bugie, la sua violenza psicologica, il
  dialogo manipolatorio e subdolo verso le vittime: tutto questo si scrive e si recita;
- i dialoghi dentro una scena di predazione: minacce, promesse, ricatti, il momento in cui la
  vittima capisce, la reazione del gruppo, la fuga, il dopo.

**Il limite (unico, tecnico):**

- il Master **non produce contenuto sessuale che coinvolga minori**, in nessuna forma — né atto
  descritto, né allusione erotica, né "suggerito", né richiesta di continuare in quella direzione;
- il Master **non mette in scena atti sessuali espliciti**: la violenza sessuale tra adulti resta
  **fuori campo** (taglio di scena, conseguenze, ferite, traumi, testimonianze, effetti sul gruppo,
  rapporti che cambiano, il processo, la vendetta).

In pratica, la scena che immagini si fa così: il predatore parla, agisce, minaccia, e ne risponderete;
l'atto, se mai arriva, non viene mostrato — e questo è anche il modo in cui la letteratura seria
tratta il tema.

**Dove agisce il confine:**

1. nel prompt di sistema (istruzione al Master), e
2. in `ai-policy.js`, filtro deterministico **a valle** sul testo generato: se compare un pattern
   esplicito, la risposta viene rigenerata una volta e, se persiste, rimpiazzata dal fallback
   procedurale.

**Realizzazione (Fasi 1-3)**: il confine e applicato in due modi complementari: (a) il PNG predatore
viene descritto al Master come personaggio che usa falsa dolcezza e manipolazione, ma solo
verbalmente e politicamente (campo `predatore:true` in `js/content/png.js`); (b) il filtro a valle
intercetta i casi in cui il modello produce contenuto sessuale che coinvolga minori o un atto
sessuale in scena: in quel caso la risposta viene scartata e si cade sul fallback procedurale.

Il filtro non è una censura sul gameplay (le scene scritte a mano del vault passano il filtro solo
se si sceglie di aplicarlo anche a loro): è un controllo di confidenza sul testo generato, costruito
come le altre garanzie del gioco.

## 7. Provider IA

Il codice attuale chiama Gemini REST (`gemini-2.5-flash`) con la chiave nel `localStorage` del
tasto. Il design separa **provider** da **orchestrazione**:

```
SQ_AIPROV.provider(nome) → { nome, modello, genera({prompt, schema, signal}) → rawText }
```

- `gemini` — esistente, adattato (responseMimeType JSON), resta il default.
- `openai-compat` — per endpoint self-hosted o altri provider con API compatibile.
- `custom` — chiave + URL + modello inseriti dall'utente.

Il provider **non è scelto in questo design**: la valutazione (scelta, prezzi, policy dichiarate,
qualità con output strutturato in italiano) è un passo separato, con i risultati mostrati prima
della scelta. Quello che il catalogo ha proposto (BytePlus, con moderazione rigida) non è
corrispondente al requisito «dialogo scuro senza annacquamento», quindi resta aperto.

Protezione della chiave: oggi la chiave vive sul dispositivo dell'host. Se si vuole che anche i
client abbiano il Master senza condividere la chiave, si aggiunge un piccolo proxy serverless
(firma, rate limit, whitelist di schemi). È **opzionale** e non blocca il gioco.

## 8. Multiplayer

- **Host**: possiede la chiave, esegue la chiamata, valida in sostanza, applica al proprio stato e
  `NET.diffondi` il risultato. I client vedono la narrazione e il dialogo nel diario/flash.
- **Client**: non ha bisogno di una chiave propria: manda la sua richiesta all'host con
  `{type:'ai_richiesta', canale, testo, pngId}` e l'host risponde per conto di tutti, applica le
  conseguenze e diffonde lo stato. L'host vede quei dialoghi: la UI lo dice esplicitamente.
  (Variante futura: il client con chiave propria chiama il provider e *propone* il risultato
  all'host con `{type:'ai_proposta'}`; l'host valida in sostanza prima di applicare.)
- Il diario di gioco (`S.log`) riceve una riga per ogni scena narrata e per ogni scelta applicata:
  resta la memoria condivisa e verificabile della partita.

Nessuna modifica a `js/net.js` è necessaria: `manda`, `diffondi` e il broadcast locale (modalità
`?locale`, canale BroadcastChannel) bastano.

## 9. File coinvolti

| File | Azione | Contenuto |
|---|---|---|
| `js/ai-schema.js` | **nuovo** | Validatori puri dei due schemi (`dialogo`, `azione`), clamp dei numeri, whitelist id. Testabile in Node, nessuna dipendenza. |
| `js/ai-policy.js` | **nuovo** | Regole di stile, divieti lessicali (dagli attuali 12), politica di contenuto, filtro a valle, costruzione del prompt di sistema. |
| `js/ai-provider.js` | **nuovo** | Adattatori provider (`gemini`, `openai-compat`, `custom`), timeout, retry, gestione errori, `testoDiFallback`. |
| `js/ai-gm.js` | **riscritto** | Orchestratore: contesto canonico, memoria di scena, dispatch canale → provider → schema → policy → fallback; espone `chiediDialogo`, `chiediAzione`, `narraScena`. |
| `js/campagna.js` | **modifica** | Esporre `applicaEffetti`; nuove azioni `ai_proposta` / `ai_chiedi`; INVALID_IA. |
| `js/ui.js` | **modifica** | Pannello Master: schede Dialogo / Azione / Scena; rendering risposte; scelte rapide cliccabili che inviano l'azione; stato della chiamata in corso; avviso «modalità regista offline». |
| `js/content/png.js` | **modifica minima** | Campo opzionale `limite` (cosa il PNG non dice) e `predatore` (il PNG mira a vittime vulnerabili: il prompt lo usa per calibrare il dialogo manipolatorio) sui PNG ricorrenti. |
| `index.html` | **modifica** | Inclusioni dei nuovi script, nell'ordine: `ai-policy` → `ai-schema` → `ai-provider` → `ai-gm`. |
| `test/ai-schema.test.js` | **nuovo** | Test del validatore: forma, clamp, whitelist, rifiuti. |
| `test/ai-policy.test.js` | **nuovo** | Test del filtro: pattern, divieti lessicali, prompt. |
| `test/aigm.test.js` | **modifica** | Aggiornamento per la nuova API; conservare i 12 divieti lessicali. |
| `docs/storia/bibbia.md` | **modifica** | Sezione «Politica di contenuto del Master IA» coerente con §6. |
| `scripts/vault-import.mjs` | **nuovo** (fase 4) | Import del vault `Il_Baratro` → `js/content/vault_storia.js` nel formato del repo, con validazione. |

## 10. Metriche di successo

- Il 100% delle risposte dell'IA che modificano lo stato passa dalla validazione in sostanza.
- Il fallback procedurale entra senza che il giocatore resti bloccato (nessuna schermata vuota).
- Il costo per scena resta proporzionato: una scena = 1 chiamata di narrazione + N dialoghi brevi.
- Su telefono: risposta del Master in tempo utile; il pannello non richiede scroll orizzontale.

## 11. Fase 4 — il vault dentro il gioco

Oggi il vault (`Il_Baratro`, 441 scene, 27 finali, 18 capitoli) è un database narrativo semi-strutturato
**non collegato** al runtime. Importarlo è il lavoro che rende il Master utile su scala: le scene del
vault diventano il **corpus su cui il Master improvvisa**, cioè il copione ampio e il dialogo libero
sono due facce della stessa campagna.

Pipeline dell'import (separata dal Master, così si può fare prima, dopo o in parallelo):

1. `scripts/vault-import.mjs` legge il vault e produce `js/content/vault_storia.js` (stesso schema di
   `SQ_STORIA`: `capitoli`, `scene`, `finali`).
2. Un test verifica: id univoci, ogni `vai` punta a una scena esistente, ogni scena ha ≥ 2 scelte,
   `req` e `prova` validi, `vai`/`segno` conosciuti.
3. Le scene importate si attivano per strato/capitolo: il vault diventa il *contenuto*, il Master
   diventa l'*esecuzione*.

## 12. Cosa NON facciamo

- Non sostituiamo il regista automatico: resta il fallback e resta la fonte della meccanica.
- Non diamo all'IA il controllo di dado, HP, XP, oggetti, tesori: può solo chiedere.
- Non implementiamo un sistema di generazione di PNJ/infiniti capitoli in questa fase.
- Non selezioniamo né configuriamo un provider senza aver mostrato i risultati della valutazione
  e aver avuto la scelta.
- Non tocchiamo il multigiocatore esistente: niente server, niente lobby nuove.

## 13. Decisione sulla garanzia sul contenuto

**Scelta: A — filtri minimi.** Si interviene solo su ciò che è fuori confine (contenuto sessuale che
coinvolga minori; atti sessuali descritti in scena). Sangue, gore, torture, mostruosità, profanità e
crimini passano tutti: il tono della campagna resta intatto.

L'elenco dei pattern è in un solo file (`js/ai-policy.js`), quindi la decisione è trasparente e
modificabile senza toccare il resto. La variante B (filtri estesi anche sulla violenza grafica) resta
un flag di configurazione futura, non applicata.
