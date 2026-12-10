# Baratro v2 — ricostruzione guidata dalla ricerca

> Supera il piano 2026-12-10-baratro-gioco-completo. Esecuzione: superpowers:executing-plans, a fette verticali con test.

## Cosa dicono i riferimenti
- **Hand of Fate** (Defiant): il mazziere è dungeon master E avversario, ha una voce, una personalità, mescola le sue carte alle tue. Il gioco è un tavolo di carte coperte che si girano una alla volta. → Baratro ha già la mappa a carte coperte; manca il *personaggio* che narra.
- **Slay the Spire (mobile)**: UI troppo piccola per le dita, testo delle carte da trattare come problema UI di primo livello, protezione da selezioni accidentali; dopo ogni combattimento si sceglie 1 carta su 3. → gioco di carte con ricompense a scelta = rigiocabilità.
- **Dadi 3D**: `3d-dice/dice-box-threejs` (three.js + cannon-es, risultato predeterminabile, partendo da un dado di pubblico dominio) e `3d-dice/dice-box` (Babylon+Ammo, ~400k compressi). → includere in locale un bundle (nessun CDN), risultato deciso dal server e poi *mostrato* dal dado fisico.

## Fette (ordine di valore)
1. **Dadi fisici 3D** — bundle locale di dice-box-threejs, risultato imposto dalle regole; fallback al d20 canvas già presente.
2. **Il Mazziere** — personaggio narratore: ritratto, testo a macchina, voce opzionale (Web Speech API, it-IT), battute per apertura, colpi, morti, risalita.
3. **Rivelazione 3D delle carte-stanza** — flip con prospettiva + suono, il Mazziere commenta.
4. **Ricompensa a scelta (1 su 3)** dopo ogni scontro: nuove carte/abilità, per rigiocabilità.
5. **Meta-progressione** tra le discese: lumite spesa per sbloccare carte nel mazzo (stile Hand of Fate).
6. **UI da dita**: bersagli ≥48px, conferma sul gioco della carta, testo carte leggibile.
7. **Bilanciamento** con simulatore (morti per strato, durata scontri) e soglie nei test.

## Criteri di fine
Test verdi; partita simulata completa; screenshot 390px senza errori; deploy con scripts/deploy.sh.

8. **Versione PC (web)**: stesso codice, layout a colonne oltre 900px (tavolo + diario/scheda laterali), carte più grandi, tilt 3D al mouse, scorciatoie da tastiera (1-9 carte, spazio conferma, Tab cambia scheda). Test a 1440x900.
