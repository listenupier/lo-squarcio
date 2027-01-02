> Documento storico. Lo stato di oggi è in `docs/BARATRO-STATO.md`.

# IL BARATRO · Ripresa privata 007 · 1 gennaio 2027

Base di riferimento listenupier/lo-squarcio, dnd5e-merge, f19d6f630829192aa07ec1b4bdb923654ca65e10. Niente costi, accesso al desktop, invii, pubblicazioni o modifiche agli originali. Verifica prima se esiste un checkpoint successivo e rispetta le istruzioni del repository. Le patch SPEDIZIONI-006 e CODICE-006 sono già integrate. Non sovrapporle.

## Ripresa in cloud senza repository

Verifica SHA256SUMS. Da una directory libera usa Python 3.11 o successivo e lancia python3 percorso/ricostruisci.py percorso/IL-BARATRO-2.0-006-giocabile-f19d6f6.zip. Il comando estrae la 006, installa le modifiche della 007, ripristina script e test e confronta i blob. Per ripartire in Git da questa copia tieni separati i tre file GIOCA.html, CORVENNE.html e LEGGIMI.txt. Per ricostruire la base usa in un indice separato git apply --cached -R sulla patch cumulativa 007. È prodotta senza rilevamento copie. Il contenuto di LEGGIMI.txt dipende dall’esportazione.

## Ripresa dal repository

Su checkout privato pulito del commit indicato, con LF, usa solo IL-BARATRO-cloud-007-f19d6f6.patch. Include la 006, Corvenne e le spedizioni. Su una copia integrata 006 usa invece solo da-006-a-007.patch. Prima verifica con git apply --check --index, poi git apply --index sullo stesso file. Se il ramo differisce, confronta i file prima di applicare.

    node --test --test-concurrency=4 test/*.test.js
    node scripts/controlla-contenuti.js --tutto

Per ricreare lo ZIP, da una cartella libera con game/ indicizzata esegui python3 pack.py. Conserva licenze e crediti. Prova GIOCA.html e CORVENNE.html con lo stesso salvataggio, poi spedizione.html. Per il mercato usa index.html?locale=1&ui=aaa&campagna=v2&demo=negozio&cap=6 in un profilo isolato. Prova acquisto, Le tue cose, uso ed Esc. Solo telefono orizzontale. Il file verifiche/check.mjs richiede un browser di prova isolato su loopback 9223 e il gioco su loopback 8123. Usa solo dati di prova.

## Prossimo lavoro

Segui docs/superpowers/plans/2026-12-30-espansioni.md. Prima verifica i casi di doppio invio, cambi di proprietario, disconnessione e rientro di gruppi 1–5, le scelte di notte e il collegamento fra scorte, ferite e raccolta. Accerta che le scelte di specializzazione e classe secondaria cambino davvero i comandi e che i vecchi PG mantengano le competenze. Prova entrambe le vie dei capitoli con salvataggi reali. Confronta il rendimento delle spedizioni a parità di eroe e con azioni diverse. Non considerare il superamento della suite come accettazione finale.
