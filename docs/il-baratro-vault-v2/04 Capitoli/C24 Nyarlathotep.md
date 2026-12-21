---
tipo: capitolo
id: c24
titolo: Nyarlathotep
strato: "[[12 Il Baratro]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Caldrith Venn, Nyarlathotep, Ysmera Tolle, Aldous Marr]
segni_creati: [c24_venn_sconfitto, c24_varco_chiuso, c24_nome_scelto, c24_sigillo_condiviso, c24_varco_aperto]
segni_letti: [c23_tsathoggua_chiuso, c23_tsathoggua_ucciso, c21_ilwen_resta, c20_offerta_accettata, c20_offerta_rifiutata, c19_cancello_aperto]
stato: bozza v2
---
# C24 Nyarlathotep

**Sinossi.** Nyarlathotep, unico Dio Esterno combattibile, appare nella sua forma umana. Lo scontro è vero: col corpo e con la mente. Il varco si chiude col nome di un alleato scelto dal gruppo. Il Cancello d'Ossa si richiude, e la città ricorda solo chi è rimasto vivo.

## Struttura
- **APERTURA**: c24_maschera
- **CHIAVE 1**: c24_rivelazione (dopo la 2ª stanza)
- **CHIAVE 2**: c24_scontro_mente (dopo la 4ª stanza)
- **BOSS**: Nyarlathotep
- **CHIUSURA**: c24_fine

Scene di raccordo e di bivio: c24_scontro_corpo, c24_nome.

## Collegamenti
- Viene da: [[C23 Tsathoggua]]. Legge `c23_tsathoggua_chiuso`, `c23_tsathoggua_ucciso`, `c21_ilwen_resta`, `c20_offerta_accettata`, `c20_offerta_rifiutata`, `c19_cancello_aperto`.
- Porta a: i finali (27 morali + 4 cosmici) in base a `c24_nome_scelto`, `c24_varco_chiuso` e `c24_varco_aperto`.

## Versione A (completa)

### SCENA c24_maschera — Il mercante senza maschera
Immagine: volto
Testo: Caldrith Venn avanza. A ogni passo il mercante gli cade di dosso: il cappotto, il guanto, il sorriso. Sotto, non c'è un volto ma una successione di volti, uno dopo l'altro, tutti noti: il mendicante di Aldrenn, la cantora di Haldrim, il capitano di Corvenne, il pellegrino ferito. Un uomo alto, pallido, con gli occhi molto vecchi, vi guarda come si guarda una partita ben giocata. «Mi chiamano in molti modi», dice. «Voi mi avete chiamato Caldrith.»

DIALOGO
- Nyarlathotep (con affetto): «Ho passato tutta la vostra storia in vostra compagnia. Mi spiacerebbe finirla con una lite.»

SCELTE
1. Chiamatelo con il suo nome vero → c24_rivelazione
   Prova: MEN 15
   Riuscita: Nyarlathotep sorride. «Lo sapevate. Da quanto?» Effetti: xp 70, +segno: c24_sigillo_condiviso
   Fallimento: Il nome vi sfugge. Venn alza un sopracciglio. Effetti: eco +2
2. Chiedete perché → c24_rivelazione
   Riuscita: «Perché mi annoio. Perché un varco è un affare bellissimo. Perché potete ancora sorprendermi.» Effetti: xp 30
3. Attaccate subito → c24_scontro_corpo
   Prova: FOR 15
   Riuscita: Il primo colpo lo raggiunge. Nyarlathotep guarda la ferita con curiosità. Effetti: xp 50, eco +1
   Fallimento: Il colpo trapassa una figura che si dissolve. L'altra è dietro di voi. Effetti: vita -4, eco +2

AMBIENTE
- Nell'ombra, dietro di lui, il corpo di Vhaal-Morn si muove nel sonno, senza svegliarsi.

REGIA
- Passi calmi su un pavimento d'ombra. Una voce che gode di sé stessa.

LOG
- Scoperto: Caldrith Venn è Nyarlathotep.
- Personaggi: Nyarlathotep
- Segni: ?c24_sigillo_condiviso
- Aperto: Cosa vuole davvero

### SCENA c24_rivelazione — Il piano
Immagine: lettera
Testo: Nyarlathotep parla con voce pacata. «Azathoth dorme. Il varco, quando si apre, lo sveglia. Non lo voglio per odio. Lo voglio perché senza di lui l'universo è un luogo piccolo e pulito. Voi mi avete aiutato a portare il corpo fin qui, a incrinare il Cancello, a bruciare i nomi. Il prossimo passo spetta a voi: aprire, o morire provandoci.» Ilwen, Aldous, i santi, i nomi: ogni cosa vi ha portati qui.

DIALOGO
- Nyarlathotep (gentile): «Ogni storia ha bisogno di un regista. Io faccio il mio mestiere.»

SCELTE
1. Rifiutate il suo piano → c24_scontro_corpo
   Riuscita: Nyarlathotep si aggiusta i polsini. «Ottimo. Allora, la parte divertente.» Effetti: xp 40
2. Gli chiedete di andarsene → c24_scontro_corpo
   Prova: MEN 15
   Riuscita: Per un attimo, Nyarlathotep sembra considerarlo. Poi scuote la testa, con affetto. Effetti: xp 50, eco +1
   Fallimento: Nyarlathotep ride. È una risata di gentilezza imbarazzante. Effetti: eco +2
3. Fingete di accettare → c24_scontro_mente
   Prova: MEN 16
   Riuscita: Nyarlathotep vi guarda a lungo. «Bravi. Quasi.» Effetti: xp 70, eco +1, +segno: c24_varco_aperto
   Fallimento: Nyarlathotep legge la menzogna come si legge una pagina. Effetti: eco +3, +segno: c24_varco_aperto

AMBIENTE
- Intorno a lui l'ombra ha un numero di mani che cambia.

REGIA
- Il rumore di una pagina voltata, più forte del dovuto.

LOG
- Scoperto: Nyarlathotep vuole svegliare Azathoth.
- Personaggi: Nyarlathotep
- Segni: ?c24_varco_aperto
- Aperto: Come si ferma un regista

### SCENA c24_scontro_corpo — Il corpo
Immagine: lama
Testo: Lo scontro è vero. Nyarlathotep non ha armi: ha tutte le forme. Il suo braccio diventa una frusta, una lama, una colonna di fumo. Voi colpite, lui assorbe. Voi parate, lui cambia. Ma ogni volta che prende una forma nuova, per un attimo, perde il ricordo della precedente: un dio fatto di maschere non può portare tutte le maschere insieme.

DIALOGO
- Ysmera Tolle (decisa): «Non guardatelo in faccia! Guardate le mani!»

SCELTE
1. Colpite le forme di passaggio → c24_scontro_mente
   Prova: AGI 15
   Riuscita: Colpite nell'istante in cui cambia. Il colpo lo raggiunge, e Nyarlathotep, per la prima volta, grida. Effetti: xp 100, eco +2, vita -3
   Fallimento: Il colpo arriva un attimo tardi. La forma nuova vi schiaccia. Effetti: vita -8, eco +2
2. Resistete e aspettate che si stanchi → c24_scontro_mente
   Prova: FOR 15
   Riuscita: Resistete. Nyarlathotep, abituato a divertirsi, si accorge che non si diverte più. Effetti: xp 80, vita -5
   Fallimento: Le forze vi lasciano. Ysmera vi sostiene. Effetti: vita -10, eco +2
3. Chiamate Ysmera in aiuto → c24_scontro_mente
   Riuscita: Ysmera indica una direzione. «A sinistra! La maschera è lì.» Effetti: xp 60

AMBIENTE
- Le maschere di Nyarlathotep cadono a terra come foglie, e svaniscono prima di toccare il suolo.

REGIA
- Colpi di lama e di frusta, un ritmo da danza.

LOG
- Scoperto: Nyarlathotep perde il filo quando cambia forma.
- Personaggi: Nyarlathotep, Ysmera Tolle
- Segni: nessuno
- Aperto: Dove si nasconde il suo vero volto

### SCENA c24_scontro_mente — La mente
Immagine: occhio
Testo: Nyarlathotep smette di combattere. Si siede sul pavimento d'ombra. «Ora», dice, «la parte vera.» Non vi tocca. Vi parla: rievoca, con precisione di archivista, ogni scelta che avete fatto, ogni nome che avete cancellato, ogni persona che avete lasciato indietro. La sua voce è un registro in cui non manca nulla. Ogni voce è una lama.

DIALOGO
- Nyarlathotep (dolce): «Ricordi? Io li custodisco tutti, anche i vostri.»

SCELTE
1. Rispondete con i nomi che avete salvato → c24_nome
   Prova: MEN 16
   Riuscita: Gli dite i nomi dei vivi. Uno per uno. Nyarlathotep ascolta, e per la prima volta non ha una replica pronta. Effetti: xp 150, eco +2, +segno: c24_venn_sconfitto
   Fallimento: I nomi tremano. Nyarlathotep sorride. Effetti: eco +4
2. Tacete e restate in piedi → c24_nome
   Prova: MEN 14
   Riuscita: Restate in silenzio. Nyarlathotep aspetta, poi sbuffa. «Non è leale.» Effetti: xp 100, eco +1, +segno: c24_venn_sconfitto
   Fallimento: Il silenzio vi pesa troppo. Effetti: eco +3
3. Ascoltate fino in fondo → c24_nome
   Prova: MEN 17
   Riuscita: Ascoltate tutto. Vi pesa come una pietra. Ma quando finisce, siete ancora lì. Effetti: xp 200, eco +3, +segno: c24_venn_sconfitto
   Fallimento: Cadete in ginocchio. Ysmera vi tiene. Effetti: eco +5

AMBIENTE
- Il pavimento d'ombra si riempie di volti, e ogni volto è un nome non pronunciato.

REGIA
- Una voce lunga, regolare, come la lettura di un registro.

LOG
- Scoperto: Nyarlathotep gioca sulla memoria.
- Personaggi: Nyarlathotep
- Segni: ?c24_venn_sconfitto
- Aperto: Quale nome chiude il varco

### SCENA c24_nome — Il nome che chiude
Immagine: lettera
Testo: Nyarlathotep è seduto, svuotato. «Il varco si chiude con un nome», dice, e il tono è quasi di padre. «Uno solo, dato da un alleato, e scelto dal gruppo. Il sigillo condiviso. Chi lo dà, sparisce. Chi resta, ricorda. È la regola, e non l'ho scritta io.» Intorno, la sala aspetta. Ysmera, Aldous, i morti che portate: ognuno è una possibilità.

DIALOGO
- Nyarlathotep (pacato): «Non c'è un nome giusto. C'è solo il nome che siete disposti a pagare.»

SCELTE
1. Date il nome di Ilwen → c24_fine
   Prova: MEN 15
   Riuscita: Il nome di Ilwen, già bruciato una volta, viene pronunciato di nuovo. Aldous, per un attimo, alza la testa. Il Cancello si chiude con una dolcezza che non meritavate. Effetti: xp 150, eco +2, +segno: c24_nome_scelto, +segno: c24_varco_chiuso
   Fallimento: Il nome di Ilwen è troppo consumato. Effetti: eco +3, +segno: c24_varco_aperto
2. Date il nome di Ysmera, se vuole → c24_fine
   Prova: MEN 14
   Riuscita: Ysmera sorride e annuisce. «Ho aspettato tutta la vita.» Il suo nome sale. Il varco si chiude. Effetti: xp 140, eco +2, +segno: c24_nome_scelto, +segno: c24_varco_chiuso
   Fallimento: Ysmera scuote la testa. «Non ancora.» Effetti: eco +2, +segno: c24_varco_aperto
3. Date il vostro nome → c24_fine
   Prova: MEN 16
   Riuscita: Prendete la penna. Il vostro nome scorre sulla pagina. Nessuno, mai più, saprà chi eravate. Il varco si chiude. Effetti: xp 250, eco +3, +segno: c24_nome_scelto, +segno: c24_varco_chiuso, +segno: c24_sigillo_condiviso
   Fallimento: Il nome vacilla. Effetti: eco +4, +segno: c24_varco_aperto

AMBIENTE
- Il registro bianco, davanti a voi, ha una pagina che brilla da sola.

REGIA
- Una penna che gratta la carta. Poi il silenzio più grande dell'intera storia.

LOG
- Scoperto: Il varco si chiude con un nome scelto dal gruppo.
- Personaggi: Nyarlathotep, Ysmera Tolle, Aldous Marr
- Segni: ?c24_nome_scelto ?c24_varco_chiuso ?c24_varco_aperto
- Aperto: Chi paga il varco

### SCENA c24_fine — Dopo il Baratro
Immagine: porta
Testo: Il Cancello d'Ossa si richiude, con il rumore di una porta antica. La città, in superficie, non si accorge di niente. Qualcuno, ad Aldrenn, si sveglia con una sensazione di assenza e non sa perché. Nel Baratro, la sala si svuota piano. Il silenzio ha un nuovo peso, e voi, senza accorgervene, lo state portando.

SCELTE
1. Risalite verso Aldrenn → fine_campagna
   Riuscita: La salita dura giorni. Non ricordate la discesa. Effetti: xp 100
2. Restate un poco ancora → fine_campagna
   Riuscita: Il Baratro è calmo. Per la prima volta, nessun ritmo sotto i piedi. Effetti: xp 60
3. Scrivete tutto per chi verrà → fine_campagna
   Riuscita: Dall'inizio alla fine. Ogni nome che ricordate. Ogni nome che avete perso. Effetti: xp 120

AMBIENTE
- L'arco di ossa, in lontananza, è soltanto un arco.

REGIA
- Un silenzio lungo, poi un respiro di sollievo, o di congedo.

LOG
- Scoperto: Il varco è stato deciso. Si apre la scelta del finale.
- Personaggi: Ysmera Tolle, Aldous Marr
- Segni: nessuno
- Aperto: Quale finale

