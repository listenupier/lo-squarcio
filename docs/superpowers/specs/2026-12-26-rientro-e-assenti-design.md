# Rientro in partita, assenti, tavolo che passa di mano (26 dicembre 2026)

Guasto visto da Pietro con gli amici: browser chiuso a metà scontro, impossibile rientrare, tutti fermi ad aspettare il tempo del turno.
Causa: chi rientrava da un browser senza memoria (quello dentro WhatsApp, una finestra privata, un altro telefono) vedeva lo scontro ma non poteva dire chi era, e il motore rifiutava `riprendi` durante gli scontri.

- **Chi c'è**: ogni telefono manda un battito ogni 4 s (`js/net.js`). Tace per 13 s, o tiene il gioco nascosto per 30 s: è assente. Lo decide chi ospita e lo scrive in `S.assenti` (`presenze` in `js/ui.js`).
- **Scontro**: dopo 10 s l'eroe dell'assente lo muove il gioco (`giocaAssente`), senza spendere poteri a cariche. Voti, letture e scene personali non lo aspettano.
- **Rientro**: stesso browser, da solo. Browser nuovo: link o QR, poi «chi sei?» sopra la mappa (`rientroLotta`), e si gioca subito. Un eroe che risulta collegato si riprende solo con due tocchi.
- **Serata senza qualcuno**: al campo «Giochiamo senza» (`congeda`). L'eroe esce da `membri`, quindi i nemici si regolano su chi c'è; al ritorno prende XP e lumite del meno avanti fra i presenti (`alPasso` in `js/rules.js`).
- **Chi ospita sparisce**: dopo circa 16 s continua da solo il primo telefono della fila, stesso codice. Se esce con il pulsante, circa 4 s.
- **Due copie della stessa partita**: vale la `rev` più alta. Se chi ospitava riapre la vecchia, il primo che entra con una copia più avanti fa comparire la scelta «Continua da lì / Resta qui».
- **QR**: `js/qr-tavolo.js`; dopo ogni ritocco al disegno lanciare `scripts/prova-qr.js`.

Provato solo con telefoni simulati (3 e 8). Non provato: telefoni veri, reti mobili, iPhone che sospende il gioco.
