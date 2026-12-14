# Baratro — gioco completo: piano di implementazione

> Per chi esegue: usare superpowers:executing-plans / subagent-driven-development. Passi con checkbox.

**Goal:** portare Baratro da 6 a 12 strati giocabili, con regole in stile D&D 5e SRD più ricche e un'interfaccia da gioco mobile curata.

**Architettura:** contenuti in `js/content/*.js` (dati puri), regole in `js/rules.js` (puro, testato in node), regia in `js/campagna.js`, UI in `js/ui.js` + `css/tavolo.css`. Nessuna dipendenza nuova salvo dadi 3D opzionali, caricati con fallback.

**Tech stack:** JS vanilla, PeerJS, test node (`test/*.test.js`).

## Vincoli globali
- Italiano ovunque, tono grimdark originale. Niente foibe o stragi reali.
- Host phone = server autorevole; le regole restano deterministiche e testabili.
- Nessuna chiave API nei file. Push solo su `arte`; merge su `main` solo a test verdi + partita simulata completa.
- Contenuti compatibili con `C.carica` (id scena unici, ogni `vai` punta a scena esistente).

## Focus di revisione
Scene orfane (`vai` verso id mancanti), finali irraggiungibili, boss senza mostro in `MOSTRI`, regressioni sui salvataggi vecchi, layout a 390 px.

## Task 1 — Storia strati 6–11 (c13–c18)
- [ ] Test: ogni `vai` di storia3 esiste; ogni boss esiste in MOSTRI; CAP ordinati c1..c18.
- [ ] `js/content/storia3.js` con capitoli c13–c18 (strati 6..11), scene, boss `l_appello` al fondo.
- [ ] `campagna.js`: `fine_campagna` passa al capitolo successivo se esiste; carica `SQ_STORIA3`; `index.html` e test caricano il file.
- [ ] Eventi casuali strati 6–11 (>= 2 per strato) in `eventi.js`.
- [ ] Commit.

## Task 2 — Regole SRD (ricerca + adozione minima)
- [ ] Fonti: SRD 5.1 (CC-BY-4.0). Adottare: vantaggio/svantaggio, condizioni (spaventato, avvelenato, stordito), tiri salvezza su MEN/AGI/FOR.
- [ ] Test prima, poi implementazione in `rules.js`.
- [ ] Commit.

## Task 3 — Interfaccia
- [ ] Dadi 3D (ricerca libreria; fallback al dado SVG attuale).
- [ ] `dorso_carta`, `ornamenti`, icone per le 12 classi.
- [ ] Controllo a 390 px con screenshot.
- [ ] Commit.

## Task 4 — Verifica e rilascio
- [ ] Partita simulata fino a un finale (test automatico).
- [ ] `node test/*.test.js` verdi; push su `arte`; merge su `main` solo se tutto verde.
