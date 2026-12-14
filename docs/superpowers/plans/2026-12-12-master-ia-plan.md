# Master IA per «Lo Squarcio» — Piano d'implementazione

Data: 2026-12-12 · Repo: `lo-squarcio` (branch `dnd5e`) · Design: `docs/superpowers/specs/2026-12-12-master-ia-design.md`

Legenda: **[Fatto]** = già in repo e verificato · **[Da fare]** = rimanente.

---

## Fase 0 — Contratti e policy · **[Fatto]**

| # | Attività | File | Stato |
|---|---|---|---|
| 0.1 | Policy di stile, 12 parole vietate, confini di contenuto, filtro a valle | `js/ai-policy.js` | Fatto |
| 0.2 | Validatori puri: dialogo, azione, narrativa; clamp numeri; validazione contro canone | `js/ai-schema.js` | Fatto |
| 0.3 | Adattatori provider: `gemini`, `openai-compat`, `custom`; timeout; errori | `js/ai-provider.js` | Fatto |
| 0.4 | Orchestratore: contesto canonico, memoria di scena, dispatch, fallback | `js/ai-gm.js` | Fatto |
| 0.5 | Test: schema (7 casi), policy (7 casi) | `test/ai-schema.test.js`, `test/ai-policy.test.js` | Fatto |

**Verifica**: `node --test test/ai-policy.test.js test/ai-schema.test.js` → 14/14.

---

## Fase 1 — Il Master parla · **[Fatto]**

- [x] `costruisciContesto`: scena, party, PNG (voce/vuole/segreto/limite/predatore), segni, memoria.
- [x] Tre canali: `chiediDialogo`, `chiediAzione`, `narraScena`.
- [x] Fallback procedurale per ogni canale (il gioco non resta mai bloccato).
- [x] `validaRisposta`/`costruisciPrompt`/`fallbackProcedurale`/`chiediAlMaster` mantenuti per compatibilità.
- [x] Test orchestrator: `test/aigm2.test.js` (9 casi).

---

## Fase 2 — Conseguenze delimitate dal gioco · **[Fatto]**

- [x] `C.canone()`: PNG, oggetti, mostri (per strato), segni (estratti dalle scene).
- [x] `C.applicaIA()`: relazioni ±1, segni, oggetti, stati PNG — **solo id esistenti**.
- [x] Il **tiro lo tira il gioco**: `d20 + statistica` contro CD, esito nel diario e nel flash.
- [x] `C.aiChat()`: diario del Master, visibile a tutto il tavolo.
- [x] `C.aiMemo()` / `C.aiMemoPush()`: memoria di scena, 16 scambi e 8 nel prompt.
- [x] Test: `test/campagna.ai.test.js` (6 casi).

---

## Fase 3 — UI e multiplayer · **[Fatto]**

- [x] Pannello Master con tre tab (Azione / Dialogo / Scena) + diario del Master.
- [x] Selettore PNG per il canale Dialogo.
- [x] Scelte rapide cliccabili che riempiono l'input.
- [x] Host: esegue, applica, diffonde. Client: manda `ai_richiesta`, riceve `ai_out`.
- [x] Chiave e configurazione provider in `localStorage` (`sq_gemini_key`, `sq_ai_cfg`).
- [x] `index.html`: inclusi i nuovi script nell'ordine corretto.

---

## Fase 4 — Contenuti e bibbia · **[Fatto]**

- [x] Campione di PNG predatore: «Il Musico Senza Mani» (Orlo, sotto il Ponte delle Ceneri).
- [x] Campi `limite` e `predatore` nello schema PNG.
- [x] Bibbia: «Politica di contenuto del Master IA» e schema PNG aggiornati.

---

## Fase 5 — Import del vault · **[Da fare]**

Obiettivo: `Il_Baratro` (441 scene, 27 finali, 18 capitoli) diventa il corpus su cui il Master improvvisa.

| # | Attività | File | Note |
|---|---|---|---|
| 5.1 | Scegliere il formato di uscita del vault (JSON → `SQ_STORIA`) | — | Decisione da prendere con l'utente |
| 5.2 | Script di import che valida e genera il modulo | `scripts/vault-import.mjs` | Id univoci, `vai` esistenti, ≥2 scelte, `req`/`prova` validi |
| 5.3 | Test di integrità del corpus importato | `test/vault.test.js` | Fallisce se un `vai` punta a una scena assente |
| 5.4 | Attivazione per strato/capitolo in `C.carica` | `js/campagna.js` | Il vault diventa contenuto, il Master diventa esecuzione |
| 5.5 | Esempio di scena del vault riattivata come «scena libera» | `js/content/vault_storia.js` | Un Painting da manuale |

**Verifica**: `node --test test/vault.test.js` + un test di «40 campagne simulate» senza blocchi.

---

## Fase 6 — Scelta del provider · **[Da fare, con l'utente]

Il provider resta **aperto**: nessuno è stato configurato.

| # | Attività | Esito atteso |
|---|---|---|
| 6.1 | Valutare 2-3 API (output JSON affidabile in italiano, costo, latenza, policy dichiarate) | Tabella comparativa mostrata all'utente **prima** di scegliere |
| 6.2 | Chiave in `localStorage` dell'host (o proxy serverless opzionale) | Nessun segreto nel repo |
| 6.3 | Test di latenza reale su rete mobile | < 3 s per un dialogo |

Nota: il catalogo ha proposto BytePlus con moderazione rigorosa e Webz.io News Search (irrilevante);
nessuna delle due è stata configurata.

---

## Fase 7 — Limite del provider · **[Completata]**

Fatto: limiti di Gemini verificati sulla documentazione Google in `docs/storia/bibbia.md` (7.2). Confronto tra Gemini, OpenAI e Mistral con prezzi e formato JSON in `docs/storia/bibbia.md` (7.1). Gemini resta il predefinito. Aperto: il default `gemini-2.5-flash` è deprecato e va migrato a `gemini-3.5-flash-lite`, da provare con una chiave reale.

I provider applicano policy proprie: nessuna offerta può garantire assenza di filtri. Il piano:
documentare il comportamento reale del provider scelto e, se i filtri del provider fossero troppo
pesanti, valutare un endpoint self-hosted (`openai-compat` è già supportato).

---

## Ordine di esecuzione consigliato

1. **Fase 5.1** (decisione sul formato del vault) — sblocca il corpus.
2. **Fase 6.1** (valutazione provider) — sblocca l'uso reale del Master.
3. **Fase 5.2-5.5** (import) — lavoro meccanico, testabile.
4. **Fase 7** — documentazione del limite.

---

## Come verificare tutto

```bash
cd lo-squarcio
node --test                      # 97 test: devono passare tutti
node --check js/ai-gm.js && node --check js/ui.js
```

Prova manuale (su `file://` o GitHub Pages):
1. Lobby → ospita → **Master IA** → incolla la chiave Gemini → **Chiedi**.
2. Tab **Dialogo** → scegli un PNG → scrivi → la risposta entra nel diario del Master.
3. Tab **Azione** → «Tiro la corda nel buio» → il Master chiede un tiro → **il dado lo tira il gioco**.
4. Da un secondo dispositivo: unisciti al tavolo → il pannello propone → l'host valida e diffonde.

## Cosa non è stato fatto (e perché)

- **Nessun provider configurato**: scelta non fatta senza dati mostrati all'utente.
- **Nessun proxy serverless**: serve solo se i client devono avere il Master senza chiave dell'host.
- **`ai_proposta` (client con chiave propria)**: rimandato; oggi l'host risponde per tutti.
- **Nessuna generazione di PNG**: fuori portata; il vault fornisce già 45 PNG.
