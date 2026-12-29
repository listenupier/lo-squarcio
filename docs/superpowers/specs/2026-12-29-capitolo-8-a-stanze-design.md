# Capitolo 8 a stanze: la nicchia del diario, le sette lampade

Segue `2026-12-29-capitolo-7-a-stanze-design.md`. Mirak chiama quelli che si perdono: la regola nuova è il suo corno.

## Luoghi
1. `c08_lettura` apre **La nicchia del diario** (calmo): la voce della Maestra, la pagina del Lutto, poi tutti nella loggia mentre entra la nebbia.
2. `c08_corpo`: prima il gioco di squadra (chi ti ha chiamato), poi la soglia apre **Le sette lampade di Dolmor**:
   - L'ultima pagina, con la pianta del corpo. Il vento strappa la lista dei nomi.
   - Trovare le strisce e ricomporre la lista nella rotonda. Quando è intera esce Mirak (`sveglia:true` nel passo).
   - Dalla ringhiera chiamare per nome quelli che hanno risposto (`lavora`). Mirak non va abbattuto.
   - Salire insieme nella galleria alta. Poi quiete: il giuramento, le lampade, la discesa.

## Motore
- `corno:{ogni:3,vicini:2,passi:3,…}` nel luogo. Ogni terzo giro, a fine giro, chi non ha un compagno entro due caselle, non è accanto a una lampada accesa (`lampione`, nella stessa stanza, stanza non al buio) e non porta una lanterna fa tre passi verso il corno. Nessun danno. Il nome di chi risponderà è scritto in alto per tutto il giro. In uno solo contano le lampade.
- A terra una luce tratteggiata mostra fin dove protegge ogni lampada; se la stanza è al buio la lampada è spenta.
- `salgono:[…]` nel luogo: quali mostri arrivano dopo. Con tre specie diverse un eroe solo faceva tre prove d'orrore nuove e perdeva una volta su tre.

## Che cosa resta alla storia
Tutti i segni delle sei scene. «Il giuramento rotto» si prende solo se si è giurato. Le lampade le può spegnere chiunque, non solo chi ha giurato. Le scene vecchie restano per chi ha una partita salvata a metà.

## Misure (29 dic)
Giocatori automatici, livello 3, Eco al 60%, 30 partite: 83, 93, 97, 100, 100% (in uno, due, tre, cinque, otto), 19-25 giri. Da soli resta il caso più duro, e si esce sempre per l'Eco.
Telefoni simulati: in tre vinta al primo tentativo (prima dell'ultima correzione). In otto persa per tempo tre volte su tre: le porte che si richiudevano, il corno e cinque Dolven insieme mangiavano i giri. Tolte le porte, un Dolven in meno, fine da 38 a 44: stesso seme, vinta al primo tentativo, ma sei eroi su otto finiscono con 1 di Vita.
