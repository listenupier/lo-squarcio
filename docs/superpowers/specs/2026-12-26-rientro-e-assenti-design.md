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

## Aggiornamento del 29 dic 2026: niente rientro automatico, una pagina di impostazioni
- Pietro: «ogni volta che entro mi entra automaticamente nell'ultima lobby, ma non dovrebbe essere così». Aprendo il gioco si resta nella schermata iniziale; «Rientra» riporta al tavolo con un tocco.
- Si torna al tavolo da soli in due casi: con un link o un QR (`?t=`, che poi sparisce dall'indirizzo), oppure se la pagina si è ricaricata da meno di un minuto mentre si giocava (aggiornamento, ingresso nell'account, ricarico per sbaglio). Il segno sta in `sessionStorage` (`segnaSeduto` in js/ui.js, `ricaricoFresco` in js/impostazioni.js).
- Impostazioni in un posto solo: `js/impostazioni.js` (aspetto) e `datiImpostazioni()` in js/ui.js (dati). Si aprono con `data-u="impostazioni"` o `impostazioni:<voce>`: ingranaggio, schermata iniziale, lobby, menu dello scontro.
- La voce «Turni» compare da sola quando esistono `C.REGOLE` (`{ chiave: { titolo, nota, voci: [{ v, n }] } }`) e `C.regola(S, chiave)` in js/campagna.js; manda `{ type: 'regola', k, v }`, che solo chi ospita può usare.
