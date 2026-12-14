# Lo Squarcio — Bibbia della campagna «I Nomi nella Lumite»

Fonte unica di verità per chi scrive scene, PNG ed eventi. Se una scena contraddice questa bibbia, vince la bibbia.

## 1. Il tono
**Grimdark, horror, crudele.** Riferimento di atmosfera: il dark fantasy dei manga anni '90 alla Berserk, ma **tutto originale**: nessun nome, simbolo, personaggio, arma o evento riconoscibile di quell'opera (niente marchi sul collo, spade enormi «da drago», eclissi, mani divine, uova-amuleto).
- Il mondo è ingiusto e affamato. Orlo è ricca perché qualcuno muore ogni giorno. Le gilde sono compagnie di ventura: si vendono, si tradiscono, si mangiano.
- **Body horror**: l'Eco entra nella carne. Cristalli di lumite crescono nelle ferite, bocche si aprono dove non dovrebbero, i denti cadono e ricrescono storti. Gli Smarriti sono corpi che continuano a camminare con dentro voci di altri.
- **Sangue e violenza esplicita**, scritta secca e breve: una frase che colpisce, non un paragrafo compiaciuto. Mutilazioni, cadaveri, scelte che costano carne.
- I PNG possono morire, anche per colpa vostra, anche quelli a cui tenete. Nessuno è salvo per forza.
- Rari momenti di calore tra compagni (un fuoco, una battuta, una mano sulla spalla): servono a far male quando finiscono.
- Limiti: niente violenza sessuale; i bambini non sono mai vittime mostrate di gore.

### Politica di contenuto del Master IA
Il Master IA (i moduli `js/ai-policy.js`, `js/ai-schema.js`, `js/ai-provider.js`, `js/ai-gm.js`) genera
testo **al servizio del tono sopra**: niente morale, niente censure, niente addolcimento.
- **Aperti e pienamente generati**: sangue, mutilazioni, cadaveri, body horror, torture, malattia, delitti,
  corruzione, profanità, temi sporchi, violenza estrema contro adulti.
- **Predatori sessuali come personaggi**: un PNG può essere uno sfruttatore, un incesto, un predatore di
  bambini (`predatore:true`). La sua identità, le sue maniere, la sua violenza psicologica, il dialogo
  manipolatorio verso le vittime, il clima di paura, le conseguenze, il processo, la vendetta: si scrivono
  e si recitano per intero (vedi «Il Musico Senza Mani», Orlo).
- **Confini tecnici, in due punti**: nessun contenuto sessuale che coinvolga minori; nessuna descrizione
  di un atto sessuale in scena (la sequenza resta fuori campo: taglio, conseguenza, testimonianza).
  Sono coperti dal prompt di sistema e dal filtro a valle in `js/ai-policy.js` (`controllaContenuto`).
- **Provider**: `gemini` (API Google, chiave dell'utente) oppure `openai-compat` (qualsiasi endpoint compatibile
  OpenAI, con endpoint e chiave dell'utente). Senza chiave o in caso di errore il gioco usa il fallback locale.
- **Limiti reali di Gemini (predefinito)**, verificati il 13 dic 2026 sulla documentazione Google:
  - *Filtri*: il progetto non invia `safetySettings`. Google dichiara che i filtri aggiuntivi sono **disattivati
    di default**: restano i controlli interni del modello. Una richiesta bloccata arriva con `promptFeedback.blockReason`;
    una risposta bloccata arriva con `finishReason: SAFETY` e senza testo. In entrambi i casi `estraiTestoGemini`
    restituisce `null` e il gioco usa il racconto locale: la partita non si ferma.
  - *Modello*: `gemini-2.5-flash` è deprecato. Google instrada le richieste a `gemini-3.5-flash-lite` alle tariffe
    di quel modello. Prima di cambiare il default in `js/ai-provider.js` va letta la guida di migrazione e
    provato con una chiave reale: il cambio non è ancora fatto.
  - *Quote*: i limiti RPM/RPD/TPM dipendono dal progetto e dal livello d'uso e cambiano nel tempo. I numeri
    trovati online sono datati e non sono riportati qui. Controllarli in AI Studio (sezione rate limit).
  - *Chiave*: inserita dall'utente nel pannello Master IA, salvata solo nel browser (`localStorage`), mai nel
    repository. Viene inviata nell'header `x-goog-api-key`, non nell'URL, come raccomanda Google; il preflight
    CORS lo accetta. Google avvisa che una chiave nel client è esposta a chi ha accesso al dispositivo: usarne
    una dedicata, con limiti di spesa in Google Cloud. Dal 28 maggio 2026 le nuove chiavi di AI Studio sono
    chiavi di autorizzazione, limitate all'API Gemini.

- **Confronto provider** (prezzi per 1M token, input / output, verificati dicembre 2026):

| Provider | Modello | Input | Output | Output JSON | Note |
|---|---|---|---|---|---|
| Google Gemini (predefinito) | `gemini-2.5-flash` (deprecato, instradato a `gemini-3.5-flash-lite`) | $0,30 | $2,50 | sì (`responseMimeType`) | Il default va cambiato a mano. Filtri aggiuntivi off di default |
| Google Gemini | `gemini-3.5-flash-lite` | $0,30 | $2,50 | sì | Stessa tariffa di 2.5 Flash, nessun risparmio |
| Google Gemini | `gemini-2.5-flash-lite` | $0,10 | $0,40 | sì | Non deprecato, ma Google limita i 2.5 a chi li ha già usati e per i progetti nuovi consiglia i modelli più recenti |
| DeepSeek | `DeepSeek V4.1 Flash` | $0,15 (off-peak) – $0,30 (peak) | $0,60 – $1,20 | non verificato | Il più economico con modello non piccolo. Tariffa variabile per fascia oraria |
| Mistral | `Ministral 3 (8B)` | $0,15 | $0,15 | non verificato | Modello piccolo |
| Mistral | `Ministral 3 (3B)` | $0,10 | $0,10 | non verificato | Il più economico, modello molto piccolo |
| Mistral | `Mistral Small 4` | $0,15 | $0,60 | non verificato | Moderazione a parte (`Mistral Moderation 2`, gratuita), non testata |
| OpenAI | `gpt-4o-mini` | $0,15 | $0,60 | sì (Structured Outputs) | Usabile via `openai-compat` |

CORS dal browser: preflight `OPTIONS` verificato (dicembre 2026, origine `https://example.github.io`) per Gemini, OpenAI, DeepSeek (origine consentita) e Mistral (`*`). È un controllo del preflight, non una chiamata di chat: la risposta del modello non è stata testata.

  Esclusi: Groq `llama-3.1-8b-instant` (ritirato dal self-serve il 16 ago 2026). Il progetto resta su Gemini;
  per cambiare provider o modello si usa il pannello Master IA. La qualità dei modelli più economici va provata sulle scene reali prima di farli diventare predefiniti.

## 2. Regole di scrittura (anti "testo da IA")
- **Voi**, presente indicativo: «Scendete», «La corda vibra».
- Scena: **massimo 90 parole**, da leggere ad alta voce in meno di un minuto. Esito: massimo 40 parole. Testo di una scelta: massimo 7 parole, inizia con un verbo («Tagliate la corda», «Chiedetegli il nome»).
- Ogni scena ha **un dettaglio concreto** che si vede, si sente o si tocca (l'odore di cera bruciata, una corda che scricchiola tre volte). Niente elenchi di aggettivi.
- Frasi corte. Una sola idea per frase. Verbi forti, pochi avverbi.
- I PNG parlano come gente vera: dialetto di miniera, frasi spezzate, abitudini. Ogni PNG ha un tic verbale.
- Le scelte sono **dilemmi veri**: entrambe hanno un costo. Mai «buona» contro «cattiva».
- **Vietato**: «antica oscurità», «si risveglia», «un brivido vi percorre la schiena», «il destino», «sussurri ancestrali», «un'aura di mistero», «non siete soli», «improvvisamente», «come se», «avvolto nel mistero», «palpabile», «inquietante» (mostralo, non dirlo), punti esclamativi nelle descrizioni, domande retoriche al lettore.
- Nomi propri brevi, italiani o storpiati dal dialetto di miniera (Gnese, Giobatta Cima, Adelasia, Alvise Mezzaluce). Niente nomi alla Tolkien con apostrofi.

## 3. Il mondo in breve
- **Lo Squarcio**: voragine apertasi 300 anni fa nel Regno di Vael. Nessuno ne ha visto il fondo.
- **Orlo**: città a sbalzo sul bordo, legata a pali di ferro, carrucole, ponti di corda. Vive di **lumite**, cristallo che fa luce senza fuoco. Si paga in lumite.
- **L'Eco**: ciò che si porta su scendendo. Sussurri, ricordi altrui, visioni. A 10 l'esploratore diventa uno **Smarrito**: resta laggiù e cammina tra i mostri.
- **Il Consiglio delle Gilde** governa Orlo: un seggio per gilda.
- **Le gilde**: Lanterna di Ferro (scorta, guerra), Cartografi del Silenzio (esplorazione, mappe), Mano Cinerea (reliquie, alchimia, commercio), Ordine della Corda (cura, recupero dei caduti), Lame Spezzate (taglie, omicidi su commissione).
- **Le razze**: Umani dell'Orlo, Gravani (pelle di pietra, venuti dalle montagne), Falenidi (ali di polvere, vedono al buio, attratti dalla luce), Ombriti (nati dentro lo Squarcio da madri che scesero troppo; l'Eco li tocca meno; gli altri non si fidano).
- **Il Primo Popolo**: chi abitava lo Squarcio prima. Costruttori di campane e automi di bronzo. Spariti.

## 4. Il segreto della campagna (solo per chi scrive)
**La lumite è fatta di morti.** È il sedimento che lasciano i corpi di chi muore nello Squarcio: carne ed Eco che cristallizzano in settimane. Più gente muore laggiù, più lumite c'è. Il Consiglio lo sa da generazioni. Orlo condanna i debitori e i ladri al **Taglio**: vengono calati nella voragine senza corda, «per pagare in lumite».
Il **Primo Popolo** lo scoprì per primo: scese fino al Fondo e si lasciò cristallizzare, diventando il **coro**, la fonte dell'Eco. Le campane della loro città servivano a tenerlo addormentato. Da 40 anni suonano da sole (Zanetta Spluga le toccò): il coro è sveglio e ha fame, e l'Eco sale più in fretta.
**Ciò che chiama** è il coro: migliaia di voci in un'unica massa di carne e cristallo. Ha inciso i nomi dei giocatori nella lumite perché le loro famiglie, gilde o sangue sono legati a chi è morto laggiù, e perché vuole qualcuno che scenda **intero** e scelga: nutrirlo, liberarlo o diventarne il cuore.
**Chi ha tagliato la corda maestra**: Giobatta Cima, capo della spedizione scomparsa. Risaliva con mezza faccia già diventata cristallo, ha capito che stava portando il coro a Orlo e ha tagliato la corda sopra di sé. È ancora vivo, nella Città del Primo Popolo, a Eco 9: il braccio destro è lumite, parla con le voci dei suoi uomini morti.
**Il traditore**: la consigliera **Adelasia Cassone** della Mano Cinerea. Organizza le condanne al Taglio e le «spedizioni di raccolta» per far morire gente nei punti giusti. Vuole controllare il coro e quindi tutta la lumite. Finanzia la Cordata Grigia che segue i giocatori, e ne ha già sacrificati metà.

## 5. Personaggi principali (ricorrenti nella storia)
- **Gnese Cima** — Umana, Ordine della Corda, 19 anni. Figlia di Giobatta. Testarda, conta ad alta voce i nodi quando ha paura («uno, due, tre…»). Vuole ritrovare il padre. Segreto: ha sentito la voce del padre nei sogni e non l'ha detto a nessuno.
- **Giobatta Cima** — Umano, ex capo della Lanterna di Ferro. Ha tagliato la corda. Parla in frasi brevi, si scusa sempre per le cose sbagliate. A Eco 9: a volte parla con la voce di altri.
- **Adelasia Cassone** — Umana, consigliera della Mano Cinerea. Gentile, precisa, offre sempre qualcosa (tè, lumite, aiuto). Tic: chiama tutti «cari». Traditrice.
- **Zanetta Spluga** — Ombrita, ex cartografa, 70 anni. Scese 40 anni fa, toccò le campane, tornò senza occhi. Vive in una torre sul bordo e disegna mappe a memoria. Parla per indovinelli solo quando è stanca. Sa più di quel che dice.
- **Alvise Mezzaluce** — Falenide, Cartografi del Silenzio, guida della **gilda rivale** «la Cordata Grigia», pagata da Adelasia. Sarcastico, affamato di fama, non cattivo. Può diventare alleato o nemico.
- **Il Tessitore di Volti** — mostro della Cattedrale. Scuoia i morti e ne indossa i volti cuciti con tendini. Parla con le loro voci. Uno dei volti, quello di Giobatta, non è stato strappato a un morto: è stato dato in cambio, e il volto «è ancora caldo»: indizio che Giobatta è vivo.
- **Il Campanaro** — l'ultimo automa del Primo Popolo ancora fedele al suo compito: suonare. Non è malvagio; è rotto.

## 6. Atti e capitoli (circa 12 serate)
Ogni capitolo: scena/e di apertura → 4–7 stanze casuali dello strato con 1–2 scene chiave inserite → boss o scena di chiusura. In città tra un capitolo e l'altro.

| Cap. | Atto / strato | Titolo | Cosa succede | Scelta pesante | Segni possibili |
|---|---|---|---|---|---|
| 1 | I / Gola Verde | La corda tagliata | Siete condannati al Taglio, ognuno per una colpa sua. Sulla piattaforma, il frammento di lumite risalito con i vostri nomi ferma il boia. Il Consiglio vi offre la grazia: scendere e scoprire chi vi chiama. Prima discesa: il moschettone e il taglio netto sulla corda. | Dire al Consiglio del taglio o tacere | `verita_consiglio` / `segreto_corda` |
| 2 | I / Gola Verde | Il Cordaio Impiccato | Gnese vi chiede di portarla con voi. Il Cordaio (boss) ripete l'ultima frase di Giobatta. | Portare Gnese o lasciarla a Orlo | `nessa_con_voi` |
| 3 | II / Foresta Capovolta | Gravità storta | Zanetta vi riceve nella torre e vi dà un indovinello. La Cordata Grigia di Alvise vi segue. | Condividere le mappe con Alvise o seminarlo | `ivo_amico` / `ivo_rivale` |
| 4 | II / Foresta Capovolta | La Madre delle Radici | La Cordata Grigia è intrappolata dalla Madre. Diario di Zanetta trovato. | Salvare i rivali (costa) o lasciarli | `grigi_salvati` / `grigi_perduti` |
| 5 | III / Cattedrale | Il coro vuoto | I Coristi cantano i nomi della spedizione. Prima visione: Giobatta che taglia la corda. | Ascoltare il coro fino alla fine (+Eco, verità) o fuggire | `ascoltato_coro` |
| 6 | III / Cattedrale | Il Tessitore di Volti | Il Tessitore indossa il volto di Giobatta, «ancora caldo». La Porta senza Cardini. | Strappare il volto di Giobatta (per Gnese) o lasciarlo | `volto_bruno` |
| 7 | IV / Mare di Nebbia | Respirare | La maschera di branchia. Lettere di Adelasia trovate su un Grigio morto. | Mandare le lettere a Orlo o tenerle come prova | `orsola_smascherata` / `prova_orsola` |
| 8 | IV / Mare di Nebbia | Il Leviatano | Adelasia scende di persona con le sue guardie e offre un patto. | Accettare il patto, rifiutarlo, fingere | `patto_orsola` / `contro_orsola` / `doppio_gioco` |
| 9 | V / Città del Primo Popolo | Le campane | Trovate Giobatta, vivo, a Eco 9. Confessa. | Riportare Giobatta su (rischio) o lasciarlo | `bruno_salvo` / `bruno_lasciato` |
| 10 | V / Città del Primo Popolo | Il Campanaro | La verità sul Primo Popolo e le campane. | Zittire le campane (l'Eco smette di salire ma il coro resta libero) o ripararle | `campane_zitte` / `campane_riparate` |
| 11 | VI / Il Fondo | Ciò che chiama | Il coro parla con le voci di chi avete perso. Adelasia arriva per prendersi il Fondo. | Combattere Adelasia o lasciarla al coro | `orsola_caduta` |
| 12 | VI / Il Fondo | I Nomi nella Lumite | Davanti al coro. Il finale dipende dai segni. | La scelta finale | — |

## 7. Finali (scelti dai segni) — nessuno è un lieto fine pulito
- **Il Sonno** (`campane_riparate` + `bruno_salvo` oppure `nessa_con_voi`): il coro torna a dormire. L'Eco rallenta. Risalite come eroi di una città che continua a vivere del Taglio, e ora sapete di cosa è fatta la luce di ogni lampada.
- **Il Coro Libero** (`campane_zitte` + `ascoltato_coro`): il coro si sveglia del tutto e sale. Orlo cade in una notte. Chi sopravvive non è più del tutto umano, e nemmeno voi.
- **La Signora del Fondo** (`patto_orsola` mantenuto): Adelasia governa il coro e la lumite. Orlo è ricca e muta. Voi siete i suoi carnefici e scegliete chi va al Taglio.
- **Il Cuore** (sempre disponibile): uno di voi entra nel coro e ne diventa il cuore. Il Taglio finisce, la lumite smette di crescere, Orlo comincia a morire di fame. Il suo nome resta inciso nella lumite per sempre.

## 8. Formato dei dati (per chi scrive i file)
Tutti i contenuti sono file JavaScript in `js/content/` che assegnano un oggetto globale. Testo in italiano. Gli id sono minuscoli, senza spazi, con `_`.

### Effetti (usabili in `ok`, `ko`, eventi)
`{testo, hp, eco, lumite, xp, oggetto, tutti, segno, togliSegno, png, mostro, vai}`
- `hp`, `eco`, `lumite`, `xp`: numeri (anche negativi). Si applicano al capo-cordata, o a tutti se `tutti:1`.
- `oggetto`: id da `js/data.js` OGGETTI, oppure `"caso"` o `"raro"`.
- `segno`: stringa, aggiunge un segno alla campagna (vedi tabella); `togliSegno`.
- `png`: `{id, rel}` con rel +1 o −1 (rapporto con un PNG).
- `mostro`: id da `js/data.js` MOSTRI, oppure `"caso"`: parte un combattimento.
- `vai`: id della prossima scena, oppure `"continua"` (torna al tabellone).

### Scena di storia (`SQ_STORIA.scene`)
```js
{id:"c1_frammento", titolo:"Il frammento", testo:"…max 90 parole…",
 scelte:[{t:"Leggete i nomi ad alta voce", prova:{stat:"MEN",cd:12}, ok:{testo:"…", xp:20, vai:"c1_consiglio"}, ko:{testo:"…", eco:1, vai:"c1_consiglio"}},
         {t:"Nascondete il frammento", req:{gilda:"mano"}, ok:{testo:"…", segno:"segreto_corda", vai:"c1_consiglio"}}]}
```
`req` facoltativo: `{gilda}`, `{razza}`, `{segno}`, `{nonSegno}`, `{oggetto}`, `{png:{id,rel}}`. Se nessuno nel gruppo soddisfa `req`, la scelta non appare. Ogni scena ha almeno 2 scelte sempre disponibili.

### Capitolo (`SQ_STORIA.capitoli`)
```js
{id:"c1", atto:1, strato:0, titolo:"La corda tagliata", sinossi:"…", apertura:"c1_frammento", stanze:5,
 chiave:[{dopo:2, scena:"c1_taglio"}], boss:null, chiusura:"c1_ritorno", missione:"q1"}
```

### PNG (`SQ_PNG`)
`{id, nome, razza, ruolo, strati:[0,1], voce:"come parla, il tic", vuole:"…", segreto:"…", battute:["…","…","…"], ricorrente:true|false}`
Campi facoltativi, usati dal Master IA per calibrare il dialogo:
- `limite:"…"` — cosa il PNG non dice mai (o a chi non lo dice).
- `predatore:true` — il PNG mira a vittime vulnerabili: il Master IA gli fa usare falsa dolcezza,
  manipolazione e parole scelte per far cedere. Il pericolo resta tutto politico, verbale e psicologico.

### Evento casuale (`SQ_EVENTI2`)
Come una scena, più: `strati:[…]`, `png:"id"` facoltativo, `req` facoltativo, `peso:1-3`.

### Stanze e varianti (`SQ_STANZE`, `SQ_VARIANTI`)
- `SQ_STANZE[strato]` = lista di descrizioni brevi (max 30 parole) con un dettaglio concreto.
- `SQ_VARIANTI.stanze` = modificatori `{id, n, testo, effetto}` (es. buio: −2 a esplorare).
- `SQ_VARIANTI.mostri` = modificatori `{id, prefisso, vita, atk, dif, abil, testo}` (es. «affamato»: +2 atk, −20% vita).

### Mini illustrazioni (`vis`)
Ogni scena ed evento ha `vis`: l'id di una piccola illustrazione animata disegnata in codice. Valori ammessi:
`corda, lumite, porta, campana, volto, nebbia, radici, ossa, fuoco, torre, mappa, lettera, maschera, occhio, scala, pozzo, lama, moneta, acqua, uovo, specchio, lanterna, consiglio, coro`.

## 9. Stile visivo
Manga dark fantasy a inchiostro, semplificato e pulito: nero profondo, linee bianco-osso, tratteggi incrociati per le ombre, un solo colore d'accento **rosso sangue** (più il verde freddo della lumite, usato con parsimonia). Vignette nette, linee di velocità per i colpi, onomatopee solo grafiche (mai testo giapponese).
