# Rompicapo delle stanze (28 dic 2026)

Pietro: rompicapo belli, in stile classico, tanti e mai uguali, che si toccano, mezzi 3D, da telefono e da computer.

## Come funzionano in partita
- Un rompicapo è una cosa della stanza (segno viola a tessera). Accanto, il comando «Risolvi il rompicapo» costa **un gesto** e dà 3 mosse più il modificatore della caratteristica, +1 se competenti (da 2 a 7).
- Il lavoro resta: lo riprende chiunque, al giro dopo. In due ci lavorano insieme, ognuno con le sue mosse.
- Un indizio dà 2 mosse in più, mai al buio. Con un mostro addosso bisogna prima sfuggirgli, solo per cominciare.
- Non sono mai obbligatori: una porta serrata non può essere l'unica strada (lo controlla `test/enigmi-stanze.test.js`).
- Ogni partita pesca il tipo da `tipi` e la disposizione da un seme. Da cinque eroi in su il livello sale di uno.

## Dove, nel capitolo 2
| Posto | Tipi | Premio |
|---|---|---|
| Scolo del lavatoio | canali, ampolle | 2 indizi, allarme −2 |
| Banco dell'archivista | serratura a rulli, scrigno, bilancia, affresco, candele | 2 indizi |
| Porta 1, registri e condotto | catenaccio, macchina ferma, anelli | la porta si apre |

## Codice
- Regole pure: `js/dnd5e/enigmi5e.js` (`crea`, `muovi`, `prossima`, `passi`). Testi: `js/content/enigmi_v2.js`. Scena: `js/enigmi3d.js`. Schermo: `js/enigmi.js`, `css/enigmi.css`.
- Aggancio: `enigmi` in `js/content/esplora_v2.js`; `enigma`, `enigmaDi`, `serratura` in `js/dnd5e/esplora5e.js`; comandi `eni:`, `enm:`, `enc:` in `js/scontro5e-demo.js`; apertura in `js/ui.js` (`enigma5e`). Stato in `s.esplora.enigmi`.
- Aggiungere un posto: maiuscola nella pianta, voce in `enigmi`, `forma` in `FORME`. Aggiungere un tipo: `TIPI` nelle regole, testi, disegno in `enigmi3d.js`.

## Provare
- `enigmi.html?tipo=anelli&liv=2&seme=7` li apre da soli.
- `node scripts/prova-enigmi.js /tmp/foto tutti 2 844x390 touch`; con `GIOCO=1` li apre dentro la partita vera.

## Limiti
Mai provati su telefoni veri né con persone vere. Difficoltà stimata, non misurata.
