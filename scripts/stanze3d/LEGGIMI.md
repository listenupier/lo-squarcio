# Arredi veri delle stanze

Modelli liberi (Poly Haven, CC0) alleggeriti per il telefono: tutti in `art/stanze/arredi.bin` (forme) e `arredi.webp` (un foglio solo).
Provenienza di ognuno: `art/stanze/fonti.json`. Dove stanno nelle stanze: `RICETTE` in `js/arredi-stanze.js`.

Rifare il pacchetto:

1. `python3 scarica_polyhaven.py <cartella>` seguito dai nomi del campo `da` di `pezzi.json` (una cartella per modello, dentro `a.gltf`).
2. In una cartella a parte: `npm i meshoptimizer`. Serve solo qui, non entra nel gioco.
3. `node alleggerisci.mjs <modelli> <cartella con node_modules> ../../art/stanze && python3 foglio.py ../..`
4. Cambiare `VERSIONE` in `js/arredi-stanze.js`.

`pezzi.json`: `alto` o `largo` in caselle, `basso` schiaccia solo l'altezza, `tri` triangoli da tenere, `slot` lato nel foglio,
`materia` 0 legno, 1 stoffa o carta, 2 pietra, 3 ferro.

Trappole: guardare sempre il modello prima (`barrel_03` è un bidone di plastica); niente cose di fili sottili, alleggerite si bucano;
i colori si correggono in `foglio.py`, non nella luce; nessun oggetto esce dalle sue caselle (lo controlla `test/arredi-stanze.test.js`).
