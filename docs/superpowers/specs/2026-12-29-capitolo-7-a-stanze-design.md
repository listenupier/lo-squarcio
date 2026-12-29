# Capitolo 7 a stanze: le gallerie calde, l'archivio dei nomi

Segue `2026-12-29-capitolo-5-a-stanze-design.md`. Qui sotto dorme qualcosa: la regola nuova è il suo respiro.

## Luoghi
1. `c07_roccia` apre **Le gallerie calde** (calmo): la corda, la nebbia, la parete che batte. Si decide come toccare la roccia, poi tutti alla soglia.
2. `c07_archivio`: prima il gioco di squadra (i due nomi), poi la soglia apre **L'archivio scavato**:
   - Che cosa fate dei nomi: leggerli, cercare la Maestra, non toccare niente, voltare le schegge.
   - Trovare le schegge cadute e rimetterle nello scaffale vuoto.
   - L'arco e la scritta incompiuta. Qualunque cosa si faccia, Aelwyn si sveglia.
   - Attraversare l'arco e arrivare alla nicchia. Poi quiete: il primo vuoto, la veglia.

## Motore
- `pausa:{ogni:3,…}` nel luogo: ogni terzo giro la roccia trattiene il respiro. Se in quel giro nessun eroe colpisce o lancia una magia, i mostri non feriti restano fermi e l'allarme non sale. È solo un vantaggio: chi fa rumore gioca un giro normale. È detto un giro prima.
- Fermi si resta anche con Aelwyn: è il momento per passargli accanto.

## Che cosa resta alla storia
Tutti i segni delle cinque scene e la fibbia di piombo. Le scene vecchie restano per chi ha una partita salvata a metà.

## Perché si perdeva (vale per tutti i luoghi a stanze)
- Un colpo medio toglieva dal 44 al 102% della Vita di un eroe, da tre eroi in su. Ora al massimo metà (`COLPO` in esplora5e.js, `frena` in scontro5e-live.js).
- Con l'Eco al 60%, come arriva chi ha già giocato, nell'archivio usciva per l'Eco dal 29 al 56% degli eroi. Ora chi cede davanti a una specie di mostro la conosce: la prova dopo pesa uno in meno e si tira due volte, alla terza non si tira più (`ceduti`). Dopo le correzioni: dal 13 al 35%.

## Misure (29 dic)
Giocatori automatici, livello 3, Eco al 60%, 24 partite: 92, 88, 96, 100, 100% (in uno, due, tre, cinque, otto). Telefoni simulati, un seme: in tre e in otto vinto al primo tentativo; in otto sei eroi finiscono con 1 di Vita.
