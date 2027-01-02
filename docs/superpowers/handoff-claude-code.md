> Documento storico. Lo stato di oggi è in `docs/BARATRO-STATO.md`.

# Handoff: Il Baratro, ripresa in Claude Code (14 dicembre 2026)

Leggi questo file e CLAUDE.md prima di agire. Il lavoro finora era in una sessione cloud di Claude; qui c'è tutto lo stato che serve.

## Aggiornamento 22 dicembre 2026: demo v2

- Demo: https://listenupier.github.io/lo-squarcio/demo-v2/ (cartella `demo-v2/` di `gh-pages`, generata da `scripts/demo-pages.sh`).
- PUBBLICARE la demo sempre con `scripts/pubblica-demo.sh "messaggio"` (costruisce, controlla, sostituisce solo `demo-v2/`, push). Mai copiare singoli file a mano su `gh-pages`: dal 24 dicembre il gioco si installa come app e confronta ogni file con l'elenco in `sw.js`; se uno non torna, i telefoni rifiutano l'aggiornamento.
- Gioco installabile: `js/app.js`, `sw.js`, `manifest.webmanifest`, `scripts/app-installabile.py`; spiegazione in `specs/2026-12-24-baratro-installabile-design.md`, prova nel browser `scripts/prova-installato.js`. Un file nuovo fuori dalle cartelle già copiate va aggiunto a `demo-pages.sh`. Se cambia la forma dello stato di gioco, i telefoni al tavolo si allineano da soli.
- Poteri di classe veri nello scontro: `js/dnd5e/privilegi5e.js`. I testi `privilegi` in `data5e.js` descrivono anche cose non costruite: non fidarsi.
- Magie da imparare salendo di livello: azione `impara`. Ogni azione nuova va aggiunta anche alla lista in `js/campagna.js`.
- Difficoltà: `tempra()` in `js/scontro5e-live.js` riceve le classi del gruppo. Da soli vale la tabella `SOLO`, in gruppo `FRAGILITA`: più il gruppo è fragile, meno i nemici resistono e picchiano.
- Tratti dei nemici (veleno, spine, furia...): `TRATTI` e `TRATTO_DI` in `js/dnd5e/nemici-v2.js`; il motore li applica in `js/dnd5e/combat5e.js` e `danno5e.js`, i comportamenti in `ia-mostri5e.js`. Un tratto nuovo compare da solo sulla carta del nemico e all'inizio dello scontro.
- Bivi e alleati: `js/content/bivi_v2.js` (cap. 1-5 e dodici scene alle svolte dei tre atti: 6, 8, 10, 12, 14 due, 16, 18, 19, 21, 22, 23). Un alleato nuovo vuole il ritratto registrato anche in `js/img.js`. `PESI`: una scelta che cambia la vita di un nemico lontano. Un esito può dare più segni con `segni:[...]`. Abilità chiesta da ogni scelta: `js/content/prove_v2.js`.
- Fine scontro: `SQ.attesaFine` in `js/rules.js` e `aspettaUltimoColpo` in `js/ui.js` tengono in campo l'ultimo colpo finché il dado non si ferma.
- Tra il campo e il capitolo (cap. 2-22) `intermezzo()` in `js/campagna.js` fa succedere una scena personale (`js/content/personali_v2.js`: tre per background, decide il personaggio di cui parla) o un evento dello strato (`js/content/eventi_v2.js`: tre per strato). `c.ripresa` dice da dove riparte il copione.
- Reperti: regole in `js/dnd5e/reperti5e.js`, scene in `js/content/reperti_v2.js` (`dono_<id>`, dopo il capo). Valgono i primi tre dello zaino; azione `indossa`. Restano anche dopo una sconfitta. `presagio()` in `js/scontro5e-live.js` alza i nemici in proporzione ai reperti addosso.
- Armi speciali: SPENTE di norma finché non hanno i disegni (Pietro, 23 dicembre): `C.armiAccese` in `js/campagna.js`; si accendono da sole quando l'importatore ha montato tutti i disegni; per provarle `?armi=1` nell'indirizzo di chi ospita. regole e dati in `js/dnd5e/armi-speciali5e.js` (38 oggetti: 13 di classe, 9 di razza, 12 leggendarie una per strato, 4 armature), scene di ritrovamento in `js/content/armi_v2.js` (`arma_<id>`), scelta di quale trovare in `ritrovamento()` di `js/campagna.js`. Stanno in `p.speciali` sopra l'equipaggiamento normale, che resta intatto. Chi ha la classe o la razza giusta sa sempre usarle, colpisce con la caratteristica migliore e ha l'effetto `aff`. Immagine attesa: `o_<id>`; intanto `ICO_SPECIALI` in `js/ui.js`. I nomi interni non devono ripetere quelli vecchi di `js/data.js` (c'è un test). Compensazione: `PESO_SPECIALI` in `js/scontro5e-live.js`; misura con `node scripts/misura-scontri.js`.
- Nessuna scena piatta: un test controlla che ogni scena abbia almeno due esiti diversi, subito o più avanti (`MODIFICHE` e `PESI` in `bivi_v2.js`, `TESTI` in `conseguenze_v2.js`).
- Ambientazioni 3D: `js/arredi3d.js` e `art/arredi/`. Se tocchi css o js, alza il `?v=` in `index.html`.
- Disegni di ChatGPT: si montano con `python3 scripts/asset/importa.py <zip>` (prima controlla e basta, poi `--monta`); cosa manca lo dice `node scripts/asset/elenco.js`. Procedimento in `scripts/asset/LEGGIMI.md`. I dieci strati non ancora disegnati sono già nello stile nuovo con pietra in prestito (Pietro, 24 dicembre); `?strati=pronti` li mostra com'erano.
- Versus: `versus.html`, `js/versus/`.
- Da provare: telefoni veri su reti diverse, fluidità 3D su telefoni economici.

## Negozio (26 dicembre 2026)
Schermata propria (`js/negozio.js`, `css/negozio.css`) al campo e ad Aldrenn, per gli eroi 5e; lumite sempre in alto (`#borsa`). Prova: `?campagna=v2&locale&demo=negozio[&fuori][&cap=3][&lumite=60][&classe=corda]`. Figure `art/o_<id>.webp` provvisorie da `scripts/oggetti3d/`: un disegno con lo stesso nome le sostituisce. Le armi si rivendono a metà prezzo (`vendi5e`). `SQ_NEGOZIO.immagine(id)` e `.borsa(n)` valgono per tutte le schermate.

## Stato del codice
- Branch `dnd5e-merge` (questo): contiene `dnd5e` (motore 5e, tabellone 3D, Master IA Gemini, tutorial) con dentro `main` (arte, modalità Onore, vault, fix lentezza). Merge fatto, 131/131 test (`node --test test/*.test.js`).
- Il vault è in `docs/il-baratro-vault` ed è importato nel gioco in `js/content/vault_storia.js` con `scripts/vault-import.js`. Il vault usa già i nuovi nomi dei personaggi (Gnese Cima, Giobatta Cima, Adelasia Cassone, Zanetta Spluga, Alvise Mezzaluce, Madre Bonadonna del Sale, Bastiana Bigio, Reggimento di Orlo). Gli identificatori dei segni (es. `bruno_salvo`) sono rimasti volutamente.
- NON è stato pubblicato nulla. `main` e `gh-pages` non sono stati toccati: il sito live è ancora com'era. Non toccarli senza decisione esplicita di Pietro. Deploy solo con `scripts/deploy.sh` da un worktree pulito.
- Su `dnd5e` e `handoff/master-ia-next` lavora anche un altro strumento (Antigravity) sul PC di Pietro: guarda `git log` prima di cominciare, per non pestarvi i piedi.

## Decisioni di Pietro (ultime, 14 dicembre)
1. La trama è quella del vault (18 capitoli, 27 finali, Notte della Bocca). Il gameplay è D&D 5e, senza master umano: il Master è l'IA, ma i tiri e gli esiti li decide il motore deterministico; l'IA recita e racconta.
2. Razze: classiche D&D (umano, nano, elfo, halfling, gnomo, mezzorco, tiefling, ecc.) con un ruolo nel Baratro. Classi: quelle D&D del motore 5e. NON usare le 8 razze e le 12 classi con nomi italiani dialettali della cartella `10 Mondo e nomi`.
3. Nomi di strati, fazioni, luoghi, personaggi e mostri: da rifare in stile semplice, Tolkien e Lovecraft. Il titolo «Il Baratro» e la trama restano.
4. Fonte del mondo: *Le montagne della follia* di Lovecraft (testo di pubblico dominio su Project Gutenberg n. 70652). Il Baratro è una montagna della follia capovolta: una discesa verso la città di una razza antichissima non umana. Bestiario: creature create da Lovecraft stesso (Antichi/Old Ones, Shoggoth, Profondi/Deep Ones, Mi-Go, Ghoul, Notturni/Night-gaunts, Grande Razza di Yith, ecc.). Da evitare: aggiunte di altri (Derleth, Chaosium) e mostri di Wizards (Mind Flayer, Beholder). Il pubblico dominio negli USA è discusso, in Europa è chiaro: il gioco resta tra amici.
5. Divieti permanenti: niente nomi o elementi riconoscibili di Berserk (l'Eclisse), Dark Souls, Bloodborne, Blasphemous. La violenza sessuale è solo una conseguenza nella storia, mai mostrata, mai fatta dai giocatori, mai su minori.
6. Il gioco resta «solo tra amici»: non è in pubblicazione.

## Cose da fare, in ordine
1. Nuovo giro di naming con la direzione Lovecraft/Tolkien (questo è il lavoro più grosso). Prima una mappa lore: il Primo Popolo e la città nel Baratro come gli Antichi; la lumite fatta dei nomi dei morti; gli strati come parti della città. Poi i nomi, con verifica di omonimia.
2. Razze classiche nel motore 5e: il motore ha già 9 razze e 12 classi (`js/dnd5e/data5e.js`), da adattare al mondo.
3. Rinomina nel vault (130+ file), nel gioco (`js/data.js`, `js/content`, `js/dnd5e`), poi rigenera `js/content/vault_storia.js`. Esiste già `tools`-style: uno script Python di rinomina con regex a confini di parola; rifallo e lancia `python3 verifica.py` nella cartella del vault (deve dare 0 problemi).
4. Dettatura vocale per il Master IA: oggi non esiste (nessun SpeechRecognition). Chrome Android e PC sì, Safari iPhone è meno affidabile: tenere sempre la scrittura.
5. Tabellone sul telefono: la mappa deve entrare tutta nello schermo, ritratti al posto delle lettere, caselle raggiungibili evidenziate. L'interazione a tocco non è stata provata.
6. Togliere le vecchie campagne storia1/2/3 da `index.html` SOLO se Pietro lo conferma (i salvataggi in corso smetterebbero di funzionare).
7. Manuale del giocatore (Docs di claude.ai) e questionario (artifact su claude.ai) sono da rifare dopo i nomi nuovi.

## Sicurezza
- La chiave Gemini non va mai nel repo né in chat. Si inserisce solo nel pannello Master IA sul dispositivo (localStorage `sq_gemini_key`). Pietro deve revocare quella già esposta e generarne una nuova dalla console Google.
- Il PDF del Player's Handbook, del Dungeon Master's Guide e il Monster Manual (epub) sono materiale di consultazione di Pietro: non copiarne il testo nel gioco né committarli.

## Fuori dal repo (su claude.ai)
- Questionario: artifact «Il Baratro: il questionario», 652 domande, quasi tutte le risposte da dare. Pietro dice che con i nomi attuali ha poco senso.
- Manuale «Il Baratro: manuale del giocatore» (Docs): scritto sulle vecchie razze e classi, da riscrivere.
- Memoria di progetto di Claude su claude.ai (area gdr-squarcio).

## Video dello scontro da mostrare a Pietro
`NODE_PATH=$(npm root -g) node scripts/registra-scontro.js <cartella costruita con demo-pages.sh> <uscita.mp4> [secondi] [strato] [pc|tel] [seme]` gioca da solo e registra un MP4 (nemici a metà vita, orologio simulato: non dice nulla sulla fluidità vera). A ogni schermata nuova: video e schermate in chat. Con `SCENA=home` davanti registra la home e la discesa (7,5 s bastano).

- Albero dei potenziamenti (26 dic): `docs/superpowers/specs/2026-12-26-albero-potenziamenti.md`. Tutte e 13 le classi fatte (27 dic), righe a livelli 1, 3, 6, 10, pagina «Classi» per averne due e cambiarle al campo.
- Segni per terra, quattro magie sul luogo e terza strada per tutte e 13 le classi (28 dic): stesso documento, ultima sezione. Prove in `test/segni5e.test.js`.
