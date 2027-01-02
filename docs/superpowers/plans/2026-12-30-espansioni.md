# IL BARATRO · Espansioni · 30 dicembre 2026

Base acae88e. I due rami locali ui-aaa e dnd5e-merge puntano allo stesso commit. In data5e ci sono 9 razze base, 13 classi (Ecomante incluso), 16 armi, 10 difese, 41 magie. Altri registri contengono 38 speciali e 18 reperti. Sono definizioni, da verificare separatamente per ottenibilità. Il ramo ha già varianti di capitolo, mercato, fucina e Sanità.

## Contratti approvati e ordine di lavoro

1. Prima consegna. Estendere data5e e mercato5e per competenze, verificare acquisto e uso. Aprire spedizione.html da entrambe le home. Nelle cantine sperimentare in solitaria le otto scelte con un salvataggio separato. js/dnd5e/spedizione.js espone nuova, opzioni e scegli. Ogni comando valido produce uno stato JSON nuovo. Regole di costo e danno visibili prima della scelta.
2. Campagna. In campagna.js mantenere i 24 capitoli e i 12 strati. Salvare variante, scelte e ricompense già riscosse per gruppo. Ricongiungere i percorsi prima del passaggio obbligatorio. Testare entrambe le vie con e senza specialista, ricarica e disconnessione. Nessun blocco per oggetti opzionali mancanti.
3. In campo5e e progressione5e introdurre ricette con ingredienti, stazione, risultato e proprietario. L'host valida disponibilità, turno e versione e applica consumo e risultato insieme una volta sola. Multiclasse con livelli per classe, somma pari al livello totale, competenza unica e magie note separate. Migrare i vecchi PG attribuendo tutti i livelli alla classe originale. Testare doppio invio e vecchi salvataggi.
4. In combat5e e sanita5e tenere distinti patto e Sanità. Ogni potere esplicita conseguenza, durata e revoca. Famiglio, evocazione e PNG hanno proprietario, durata e ordine di azione. Provare morte del proprietario, fine scontro e cambio luogo in 1, 3 e 5 giocatori. Nessuna azione infinita.
5. Il Codice conserva solo scoperte e testi. Mai importare risorse, danno o livelli da una partita conclusa. Testare profilo vuoto e completo a parità di scelte. Spedizioni brevi e campagna usano salvataggi distinti.
6. Lotti successivi per strato. Obiettivi indicativi di 120 armi, 90 difese, 150 magie, 80 consumabili, 80 accessori, 100 doni e patti, 40 strumenti, 50 materiali e 60 oggetti narrativi. Contare ID unici e verificare fonte, effetto, limite e resa grafica. Prima di ampliare razze e classi verificare i registri aggiuntivi e le sovrapposizioni.

## Verifica
Eseguire node --test test/*.test.js. Provare PC e 844×390 orizzontale, comandi da almeno 48 px, ritorno da tastiera, ripresa dopo ricarica. Confrontare due percorsi con lo stesso eroe e annotare scelte dominanti e risorse inutilizzate.
