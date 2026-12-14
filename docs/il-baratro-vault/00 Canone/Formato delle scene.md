---
tipo: guida
---
# Formato delle scene

Ogni capitolo è una nota in `04 Capitoli`. Dentro, ogni scena è un blocco con questa forma esatta: lo script [[Come funziona questo vault|di controllo]] la legge.

````
### SCENA c06_rito — Il rito
Immagine: coro
Condizione: ?segno: nessa_traditrice      (facoltativa)
Testo: Max 90 parole, presente, seconda persona plurale.
Varianti:                                  (facoltative, fino a 3)
- Seconda versione del testo.

DIALOGO
- [[Alvise Mezzaluce]] (piano, senza guardarvi): «Gloria. Che bello vedervi.»

SCELTE
1. Testo della scelta (max 8 parole) → c06_dopo
   Requisito: classe cerusico | razza ossuti | ?segno: xxx    (facoltativo, mai l'unica strada)
   Prova: MEN 14 | SQUADRA AGI 30                              (facoltativa)
   Riuscita: 1–2 frasi. Effetti: xp 40, eco +1, +segno: c06_ivo_salvato
   Fallimento: 1–2 frasi. Effetti: vita -6, +segno: c06_ivo_morto
2. ...

BARK
- Mondatore · entra in combattimento · «Il sale lava. Il fuoco asciuga.»

AMBIENTE
- Una frase su un dettaglio trovato nella stanza.

REGIA
- Suono, luce, pausa prima di girare la carta.

LOG
- Scoperto: …
- Personaggi: …
- Segni: +… ?…
- Aperto: …
````

## Regole
- **ID scena**: `cNN_parola`, unico in tutto il vault.
- **Destinazioni** dopo `→`: un ID scena, oppure `continua` (torna al tabellone), `fine_capitolo`, `fine_campagna`.
- **Effetti**: `xp` 10–100 · `vita` −8/+8 · `eco` −1/+2 · `lumite` −50/+150 · `oggetto: nome (grado)` · `+segno: nome` · `rapporto: Nome ±1`.
- **Segni**: `+segno:` crea, `?segno:` legge, `!segno:` richiede che NON ci sia. Nome in minuscolo con trattini bassi, prefisso del capitolo in cui nasce (`c06_`). I segni lunghi del Canone non hanno prefisso.
- **Prova di squadra**: `SQUADRA STAT N`: tirano tutti, conta la somma, N ≈ 12 × numero di giocatori (lo script lo scala).
- **Personaggi**: sempre linkati la prima volta che compaiono in una scena.
- Ogni capitolo ha: `APERTURA`, `CHIAVE 1` (dopo la 2ª stanza), `CHIAVE 2` (dopo la 4ª), `BOSS` (o `nessuno`), `CHIUSURA`. Sono indicati in cima alla nota del capitolo, nella sezione **Struttura**.
