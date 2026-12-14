---
tipo: gameplay
stato: bozza
---
# Gameplay v2

## Meccaniche
- **Sanità (SAN)**: scala 0-100, valore iniziale SAG x 5. Sostituisce l'Eco. Perdita >= 10 in un colpo: follia temporanea (1d10 round). SAN < 20: follia indefinita. SAN 0: il personaggio si dissolve (cultista NPC o catatonia). Tabella perdite per CR nella bibbia, sezione 2.1.
- **Stigmi**: mutazioni fisiche permanenti da reliquie, sangue di Innsmouth o riti (Branchie del Giuramento, Occhio Calcificato, Arto Protoplasmatico, Laringe Alterata).
- **Intuizione**: non usata per ora.

## Classi e background
Le 12 classi del motore 5e restano. I 6 archetipi della bibbia diventano background: Antiquario Eretico, Cacciatore della Ragione, Chirurgo delle Ceneri, Sognatore Esiliato, Sangue Guasto, Predone delle Rovine.

## Livelli
Da 1 a 20. CR dei mostri dalla bibbia da 1/4 a 30. Il motore oggi limita il CR a 12 (`js/dnd5e/bridge.js`): da estendere, insieme ai test (131 test da non rompere).

## Mappa tattica
Griglia quadrata, turni a iniziativa, un personaggio per giocatore, un telefono per giocatore (anche PC), movimento e azione, tocco sulla casella. Da definire: fog of war, copertura, altezza, portate.
