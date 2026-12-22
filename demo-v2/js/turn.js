/* Relay TURN di riserva per i telefoni su reti che non si parlano (rete mobile, NAT rigidi).
   Vuoto = solo collegamento diretto. Formato:
   window.SQ_TURN = [{urls:['turn:HOST:3478','turns:HOST:443?transport=tcp'], username:'…', credential:'…'}];
   Queste credenziali finiscono nella pagina pubblica: usare un account TURN gratuito dedicato, mai chiavi di altri servizi. */
window.SQ_TURN = window.SQ_TURN || [];
