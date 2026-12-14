# Il Baratro — Fase 2: resto del combattimento 5.2 e Sanità (piano)

> Metodo: superpowers writing-plans → TDD (test rosso, codice, test verde) → revisore → ok di Pietro prima del commit su `dnd5e-merge`.
> Base: fase 1 (commit 76018bc). Regole: SRD 5.2. Nessun testo copiato dai manuali, solo regole e numeri.

## Obiettivo
Lo scontro sul tabellone usa tutte le azioni base di 5.2, le condizioni, la copertura e la Sanità lovecraftiana.
La magia (slot, incantesimi) arriva in fase 3: qui la concentrazione è solo il meccanismo, testato.

## Decisioni già prese (Pietro)
- Attacchi di opportunità dei PG: automatici.
- Sanità: tiro alla prima vista di ogni tipo di mostro in ogni scontro (quando entra nella luce o è adiacente).

## Scelte confermate da Pietro con le schede (14 dic)
1. Copertura calcolata da sola da muri e creature (mezza +2, tre quarti +5, totale = non bersagliabile).
2. Follia temporanea: effetto casuale da tabella corta (paura, stordimento, attacca il più vicino, fugge), 1d10 round.
3. Nascondersi: pulsante; riesce se nessun nemico ti vede (nebbia o copertura) e Furtività ≥ 15.
4. Preparare: solo «attacco quando un nemico entra in portata».
5. Mostri: usano Afferrare/Spingere solo se la scheda lo prevede (dato `manovre`), altrimenti come ora.
6. Due commit: 2a (azioni, condizioni, copertura, concentrazione) e 2b (Sanità).

## Compiti (ognuno: test prima, poi codice)

### 2a.1 Condizioni (`js/dnd5e/condizioni5e.js`, nuovo)
- `c.condizioni`: oggetto `{nome: {fonte, durata?}}` accanto a `stato` (stato resta: attivo / privo_di_sensi / stabilizzato / morto).
- `aggiungi`, `togli`, `ha`, `incapacitato(c)` (incapacitato, paralizzato, stordito, pietrificato, privo di sensi).
- Effetti nel calcolo vantaggio (`danno5e.fontiVantaggio`): accecato, invisibile, avvelenato, prono (mischia ≤1 vantaggio, distanza svantaggio), trattenuto, stordito, paralizzato (critico automatico da ≤1 come privo di sensi), spaventato (svantaggio se vede la fonte).
- Velocità 0 con afferrato, trattenuto, paralizzato, stordito. Prono: rialzarsi costa metà velocità; strisciare costa doppio.
- Incapacitato: niente azioni, bonus, reazioni (anche niente attacchi di opportunità); perde la concentrazione.
- Fine turno: durate che scadono, TS ripetuti dove previsti.

### 2a.2 Copertura (`griglia5e.copertura`)
- Linee dagli angoli del quadretto dell'attaccante ai punti del bersaglio: muri che ne bloccano alcune → mezza / tre quarti / totale.
- Creature in mezzo (anche alleate) → almeno mezza copertura.
- +2 / +5 alla CA del bersaglio e ai TS DES; totale = bersaglio non valido.
- Anteprima del tocco mostra «copertura: mezza» tra i motivi.

### 2a.3 Afferrare e Spingere (colpo senz'armi, 5.2)
- Sostituiscono un attacco (contano nell'Attacco Extra).
- Bersaglio al massimo una taglia più grande, adiacente.
- Il bersaglio fa TS FOR o DES (sceglie il migliore) contro CD 8 + mod FOR + bonus competenza.
- Afferrare: condizione afferrato (velocità 0), chi afferra si muove a velocità dimezzata trascinandolo.
- Spingere: indietro di 1 quadretto (se libero) oppure prono (sceglie il giocatore con un secondo tocco).
- Liberarsi: azione, prova Atletica o Acrobazia contro la stessa CD.

### 2a.4 Combattere con due armi
- Dopo un attacco con arma leggera, azione bonus: attacco con l'altra arma leggera senza mod al danno (salvo se negativo).

### 2a.5 Aiuto, Nascondersi, Preparare
- Aiuto: il prossimo attacco di un alleato contro un nemico entro 1 quadretto da te ha vantaggio (fino al tuo prossimo turno).
- Nascondersi: CD 15 Furtività, richiede di non essere visto (nebbia per i mostri = fuori dalla luce dei PG, o copertura tre quarti/totale). Dà invisibile finché attacchi, fai rumore o vieni trovato.
- Preparare: spende l'azione; quando un nemico entra in portata, reazione automatica di attacco.

### 2a.6 Concentrazione (meccanismo)
- `c.concentrazione = {effetto}`; un solo effetto. Danno → TS COS, CD max(10, metà danno), un tiro per ogni istanza; fallito o incapacitato → finisce.
- Nessun incantesimo ancora: solo test.

### 2a.7 Interfaccia demo
- Pulsanti nuovi: Afferra/Spingi (poi tocco sul bersaglio), Aiuto, Nascondi, Prepara, Rialzati, Liberati.
- Icone di condizione sulle pedine (testo breve nell'anteprima e nel log).

### 2b.1 Sanità (`js/dnd5e/sanita5e.js`, nuovo)
- `SAN = SAG × 5`, massimo 100 (meno stigmi permanenti se previsti dalla bibbia).
- `perditaPerGs(cr)`: tabella della bibbia (sez. 2.1) → {cd, dadi}.
- `tiroSanita(pg, mostro, {rng})`: TS SAG contro CD; fallito = perde i dadi; riuscito = 0 (o 1 per GS alti, come da tabella).
- Perdita ≥10 in un colpo → follia temporanea 1d10 round (effetto da tabella). SAN < 20 → follia indefinita (segnata, effetti fuori scontro in fase 6). SAN 0 → il personaggio si dissolve (stato `perduto`).
- `hookOrrore(evento)`: interfaccia unica che lo scontro chiama; staccabile.
- PG 5e: `creaPg` aggiunge `san`, `sanMax`, `stigmi: []`; `eco` resta solo per il motore vecchio.

### 2b.2 Collegamento allo scontro
- Registro per scontro dei tipi di mostro già visti; alla prima vista (luce o adiacenza) ogni PG che lo vede tira.
- Log e anteprima: «Ombra vede X: TS SAG 14 contro CD 13, perde 3 SAN».

## Verifica
- `node --test test/*.test.js` tutto verde (oggi 177).
- `node --check` su tutti i file.
- Simulazione di 30 partite per strato senza blocchi.
- Prova nel browser telefono e PC con screenshot.
- Revisore alla fine, poi ok di Pietro per commit e push.

## Fuori da questa fase
Incantesimi e slot (fase 3), livelli 13-20 e multiclasse (fase 4), ambiente (fase 5), mostri fino a GS 30 e boss col Master IA (fase 6).
