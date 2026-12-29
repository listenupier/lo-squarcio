# Capitolo 5 a stanze: il padiglione di Maelis, il frutteto

Segue `2026-12-29-capitolo-4-a-stanze-design.md`. Una sera gentile, poi una gabbia da aprire. Qui la scelta morale decide dove si corre.

## Luoghi
1. `c05_biblioteca`: prima il gioco di squadra (quello che avete addosso), poi la soglia apre **Il padiglione** (calmo): il tè, il libro dei conti, la serra, la loggia delle gabbie.
2. `c05_prigione` apre **Il frutteto**:
   - **Lavorare** all'argano finché la gabbia scende. Ogni sbaglio fa rumore. Chi ha le chiavi di Maelis comincia più avanti.
   - Decidere del cantiniere: consegnarlo, fingere, rifiutare.
   - **Portarlo via**: al cancello dei Ceneri se è venduto, alla breccia nel muro se no. La strada giusta è più lunga.
   - L'alba: una domanda a Maelis. Poi si va via.

## Motore
- Passo `lavora`: usa il `rito` del luogo senza officiante e senza tempo. `serve` riuscite; una prova mancata alza l'allarme (`prova.allarme`). `fatto` = premio e testo. `sapute` con `lavoro: n` parte da n.
- `bivio` in un passo: [{se, …}]. Il primo segno lasciato in quel luogo cambia caselle e parole dello scopo.
- `segue` in una scelta: quella persona cammina accanto a chi l'ha scelta, finché dura il passo con `porta`.
- `frutti` del luogo [{x, y}]: caselle con un frutto gonfio. Chi ci passa, mostri compresi, lo fa scoppiare: ferisce chi è entro una casella e alza l'allarme di 1. La strada proposta le evita se può (`mappa.difficile`). Da accanto si stacca (gesto `cogli`) e diventa una cosa da tirare. Via con `fa:'spoglia'`: li toglie tutti.

## Che cosa resta alla storia
Tutti i segni delle cinque scene. Nuovo: `c05_lucchetti` (la donna alta distratta: argano più avanti).
Le scene vecchie restano per chi ha una partita salvata a metà.

## Misure (29 dic)
Giocatori automatici, 30 partite, strada difficile (il cantiniere salvato), livello 1: da soli 80%, in due 67%, in tre 90%, in cinque 93%, in otto 60%. Livello 2: 93, 93, 100, 100, 97%.
Telefoni simulati, livello 2: in tre e in otto finito senza sconfitte. Peso con otto eroi: circa 200 MB di immagini, liberati a scontro chiuso.
Tarato: arrivi 1, 2 o 3 (da uno, da quattro, da sei eroi), il primo dopo 5 di allarme; l'argano chiede 3, 4 o 5 giri.
