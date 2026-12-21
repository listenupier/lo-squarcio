# Audit di giocabilità, campagna v2 (21 dicembre 2026)

Ramo `dnd5e-merge` a `d16d9cd`. Partita vera su telefono simulato (375×812, `?locale&campagna=v2`): creazione personaggio, città di Aldrenn, capitolo 1 fino al primo scontro, due giri di scontro 5e. Il resto (accampamento, mappa di strato, capitoli 2-24, finali) l'ho controllato leggendo il codice e i test (`campagna_v2_5e.test.js` porta un gruppo 5e fino all'epilogo). Test: 394/394 verdi.

Non provato: più telefoni collegati (PeerJS), Master IA con chiave Gemini, passaggio di livello a schermo.

Stime in giorni di lavoro mio, indicative [Guessing].

## Critico: il gioco dà risultati sbagliati o non si gioca bene

| # | Problema | Dove | Stima |
|---|---|---|---|
| 1 | Le prove della storia ignorano le caratteristiche 5e. Usano il vecchio calcolo (razza + gilda + punti): un nano guerriero ha +0 su «Mente», qualunque siano INT e SAG. Il traduttore verso le abilità 5e esiste (`bridge.js`) ma la campagna non lo usa. [Certain] | `js/campagna.js:322` | 1 g |
| 2 | Due sistemi per la mente che si contraddicono. Scheda, lobby e scene usano l'Eco (sale fino a 10 e perdi il personaggio). Il consiglio in scontro dice che l'Eco scende e a zero la mente si spezza. La Sanità 5e (`sanita5e.js`) gira solo dentro lo scontro. Va scelto uno. [Certain] | `ui.js`, `aiuti5e.js`, `scontro5e-live.js` | 1-2 g |
| 3 | Tabellone su telefono: la mappa non entra. I nemici accanto al personaggio restano fuori a sinistra, la parte alta è tagliata. I consigli del tutorial coprono la mappa. La carta del nemico si sovrappone alla fascia del personaggio. Le scritte «MANCATO» restano a terra e si accavallano. [Certain] | `board3d.js`, `ui.js`, css | 2 g |
| 4 | I boss finali non usano azioni leggendarie né tana: il motore di scontro non le gestisce, Tsathoggua e Nyarlathotep sono solo tanti punti ferita. [Certain] | `combat5e.js`, `mostri5e.js` (non usato da nessuno) | 1-2 g |

## Alto: si gioca, ma si vede che è il gioco vecchio

| # | Problema | Stima |
|---|---|---|
| 5 | Città, mercato e tempio sono del vecchio sistema: armi «Agilità · 1d4 · +1 al tiro», «Tempio della Corda», togliere Eco a pagamento, sede con armeria. Non vendono equipaggiamento 5e. | 2-3 g |
| 6 | «Come si gioca» in lobby descrive il gioco vecchio: carte da trascinare, l'Ordine della Corda che riporta su. In v2 non si risale. | 0,5 g |
| 7 | Il selettore dei capitoli (Master IA → Applica) è visibile a tutti: chiunque può saltare un capitolo. | 0,5 g |
| 8 | La scheda non mostra il background scelto: appare «Cavatore» (gilda vecchia) anche se hai scelto il Cacciatore. | 0,5 g |
| 9 | L'esito della prova compare sotto il dado prima che il dado si fermi: si legge il risultato in anticipo. | 0,5 g |
| 10 | Turno dei mostri lento: ogni attacco nemico chiede «Avanti» con il dado 3D. Con 4 nemici sono 4 tocchi a giro. | 0,5 g |
| 11 | Un solo scontro per capitolo (24 in tutta la campagna) e nessuna missione: il ritmo è più racconto che gioco di ruolo tattico. È una scelta tua. | da decidere |

## Medio: rifinitura

| # | Problema | Stima |
|---|---|---|
| 12 | All'avvio si scaricano circa 2,9 MB di JavaScript, di cui circa 900 KB sono le storie vecchie che la v2 non usa. Sul telefono in 4G pesa. | 1 g |
| 13 | Testi rimasti vecchi: nome d'esempio «Iseo Mezzacorda», «tocca una casella verde» (ora le caselle sono color osso), «Mente 12+» invece del nome dell'abilità 5e. | 0,5 g |
| 14 | In modalità un solo telefono compaiono comunque «Entra al tavolo», «Non collegato», «0 telefoni collegati». | 0,5 g |
| 15 | Archetipi, Versa, Costruisci e Compra non sono pulsanti veri: con tastiera o lettore di schermo non si usano. | 0,5 g |
| 16 | Incantesimi: buff di gruppo, reazioni e utilità non si possono lanciare (il motore lo dice). | 2-4 g |
| 17 | Dettatura vocale per il Master IA assente (punto 4 del vecchio handoff). | 1 g |

## Piano a fasi

1. **Regole giuste** (circa 4 g): punti 1, 2, 4, 8, 9. Dopo questa fase ogni tiro conta davvero.
2. **Tabellone sul telefono** (circa 3 g): punti 3, 10, 13. Prova su un telefono vero.
3. **Città v2** (circa 3-4 g): punti 5, 6, 7, 14. Negozio e tempio con regole 5e e nomi nuovi.
4. **Contenuto e ritmo** (dipende da te): punti 11 e 16, più scontri o missioni per capitolo.
5. **Rifinitura** (circa 2-3 g): punti 12, 15, 17 e una serata di prova con più telefoni e Gemini.

Totale circa 15 giorni di lavoro, più la fase 4 che dipende dalle tue scelte.
