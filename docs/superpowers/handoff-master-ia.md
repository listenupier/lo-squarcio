# Handoff — Il Baratro / Master IA

Stato al momento del passaggio. Leggi questo file prima di agire.

## Stato verificato

| Cosa | Dove | Hash |
|---|---|---|
| Master IA (vault, UI, policy di canone, test) | branch `dnd5e` | `e3adc44` |
| Fix lentezza sito (grana statica, no backdrop-filter in header) | `main` | `b445997` |
| Fix lentezza pubblicato | `gh-pages` (live) | `af8a75d` |

- Test: `node --test test/` → 120/120 passano su `dnd5e`.
- Live https://listenupier.github.io/lo-squarcio/ verificato: CSS corretto.
- Accesso GitHub: funziona con le credenziali di Git Credential Manager (utente `listenupier`).
  Per push da shell serve l'override:
  `GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=credential.helper GIT_CONFIG_VALUE_0= GIT_CONFIG_KEY_1=credential.helper GIT_CONFIG_VALUE_1='!"C:/Program Files/Git/mingw64/bin/git-credential-manager.exe"'`

## Vincoli

- Non toccare `main` né `gh-pages` senza decisione esplicita: il gioco live cambierebbe.
- Il deploy (`scripts/deploy.sh`) va eseguito da un worktree pulito di un commit committato, mai dal tree sporco.
- Il Master IA resta dietro il motore deterministico: ogni output passa `validaControCanone`, i rifiuti vanno in `scartati`.
- La chiave API non va mai scritta nel repo né in chat.

## Da fare (in ordine)

1. **Decisione utente:** unire `dnd5e` a `main` e pubblicare il Master IA sul sito live?
   Se sì: merge su `main`, test, poi deploy da worktree pulito. Se no: lasciare `dnd5e` com'è.
2. **Utente:** revocare la chiave Gemini esposta in chat e generarne una nuova (console Google).
   La nuova chiave si inserisce solo nel pannello Master IA (`localStorage` `sq_gemini_key`).
3. **Utente:** verificare la fluidità sul proprio dispositivo (FPS non misurabili dal sandbox).
4. Facoltativo: smaltire le animazioni infinite di box-shadow e il vignette `body::after`
   solo se la fluidità non è ancora soddisfacente. Sono state lasciate invariate di proposito.

## Note tecniche

- Modello Gemini predefinito: `gemini-2.5-flash` (`js/ai-provider.js`). Groq `llama-3.1-8b-instant` escluso (ritirato).
- Il vault è separato dalla campagna classica: `C.VAULT` non tocca `C.CAP` / `C.SCENE`.
- Warning CRLF/LF nel working tree: il repo salva LF, i warning sono solo locali.
- `scripts/__pycache__/` è non tracciato e preesistente: non committarlo.
- Piano di riferimento: `docs/superpowers/plans/2026-12-12-il-baratro-master-ia-recitante-piano.md`.
