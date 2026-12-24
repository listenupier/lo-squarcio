# Luce viva nello scontro (prova su Haldrim)

Si accende con `?luce=viva`, solo sullo strato 0. Senza il parametro il gioco disegna la stessa identica immagine di prima.
Tutti i valori stanno in `GRAFICA`, in cima a `js/luce4.js` (è il «GRAPHICS_CONFIG» del prompt di Pietro).

## Oggetti e materiali

| Oggetto | Materiale | Prima |
|---|---|---|
| Pavimento e ciglio | pietra | aveva crepe e rilievo, ma con una luce fissa |
| Barili, casse, passerella, argano, gru | legno | piatto, grigio |
| Cerchi, chiodi, pali e tetto dei lampioni, perni | ferro nudo e ruggine | piatto, uguale al legno |
| Rotoli, legature, tamburo dell'argano | corda | piatta, grigia |
| Basi, pilastri, arcate, muri rotti | pietra | piatta |
| Vetri dei lampioni | vetro acceso | bianco fisso |
| Eroi e nemici | figure dipinte (pelle, stoffa) | luce uguale ovunque |

La materia di ogni pezzo si riconosce dalla tinta della texture (`riconosci` e `materie`).

## Le 12 tecniche

| Tecnica | Dove | Stato |
|---|---|---|
| 1 Variazione a tre scale | `js/luce4.js`, `LUCE_SCENA` | fatta |
| 2 Rilievo | `LUCE_SCENA`: due letture della pietra; sugli arredi dalla texture | fatta |
| 3 Ruvidità variabile | `LUCE_SCENA`, `ruvido` | fatta |
| 4 Metallo | `LUCE_SCENA`, `ferro`; la ruggine e la polvere lo spengono | fatta |
| 5 Luce attraverso la pelle | `LUCE_FIGURA`, `pelle` | solo pelle: qui non ci sono foglie o cera |
| 6 Curva da pellicola | `FISICA`, `pellicola` (ACES) | fatta |
| 7 Riflessi dell'ambiente | `FISICA`, `attornoF` | ambiente calcolato, non una foto a 360 gradi |
| 8 Luce motivata e ombre | `V.muovi`, `passaF` | fatta |
| 9 Aria e distanza | `FISICA`, `ariaF` | fatta |
| 10 Alone selettivo | `mFuoco` | fatta |
| 11 Angoli bui e contatto | `LUCE_SCENA`, `ao`, più l'ombra già cotta nella texture | fatta senza SSAO, che sui telefoni pesa |
| 12 Correzione colore | `mFine` | fatta |

Usura: sporco nelle conche e vicino a terra, spigoli più chiari, polvere in alto, pozze umide. Le impronte sono solo una ruvidità diversa sulla pietra calpestata.
File toccati: `js/luce4.js` (nuovo), `js/scena4.js`, `js/board3d.js`, `index.html`, `test/luce4.test.js`.

## Valori

- `esposizione`: 0.9
- `fiaccola`: 1.9
- `lampioni`: 0.18
- `fuoco`: 3
- `pietraFredda`: 0.52
- `specchi`: 1
- `foschia`: 0.5
- `rilievo`: 0.055
- `bagnato`: 1
- `angoli`: 0.55
- `alone`: 0.85
- `saturazione`: 1.03
- `vignetta`: 0.42

## Costo

Misurato solo con una scheda grafica simulata, quindi valgono i rapporti e non i tempi. Un fotogramma, rispetto a oggi:
completo 3 volte, senza ombre dei lampioni 2,8, senza passaggio finale 1,9, minimo 1,4. Il passaggio finale (alone, sfocatura, colore) pesa circa un decimo.
Il gioco scende di gradino da solo quando il dispositivo rallenta. I 60 fotogrammi al secondo NON sono verificati.
