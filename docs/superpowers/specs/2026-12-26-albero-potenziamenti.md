# Albero dei potenziamenti (26 dic 2026)
Un solo posto dove si cresce. Dalla scheda: «L'albero dei potenziamenti», tre pagine (Albero, Corpo, Armi e magie).
- **Punti**: livello + 2 per ogni livello d'aumento + punti mancati alla creazione (`R5.puntiArretrati`). Si spendono in caratteristiche (tetto 20) o nodi. `asiFatti` dei salvataggi vecchi conta ancora. L'azione `asi` non c'è più.
- **Nodi** (`js/dnd5e/albero5e.js`, `NODI[classe]`): 4 rami da 3 e 3 per strada. Ogni nodo ha un solo `fx` (mattone di armi-speciali5e), `potere` (pulsante nuovo) o `mod` (cambia un potere che c'è). Al campo si riprendono tutti.
- **Lumite**: armi, armature e magie da +1 a +3 (70/120/170, meno 10% per livello della fucina; livelli 1/4/8), in città e al campo. Tempra: una per arma, da +2 e livello 5, 300 lumite.
- **Schermata**: `js/albero-v4.js`, `css/albero-v4.css`. Prova: `?locale&demo=albero&classe=guerriero&livello=9&pagina=armi&fai=strada.boia,nodo.spazzata`.
- **Fatto**: guerriero e mago (mago da solo, scontri persi 6,2% prima e 3,7% dopo, 12 campagne). **Da fare**: le altre 10. Ranger, druido e bardo da soli perdono contro i capi il 20-30% (misura del thread sugli eroi pronti): a loro servono nodi forti.
- **Difficoltà** (campagna intera simulata, scontri persi, prima 24 e dopo 8 campagne): 1 giocatore 7,6% e 7,4%; in 2 5,6% e 3,0%; in 4 1,6% e 1,4%. Il freno ai capi si ritara quando tutte le classi hanno i nodi.
