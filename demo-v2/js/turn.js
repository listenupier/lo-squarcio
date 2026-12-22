/* Relay TURN di riserva per i telefoni su reti che non si parlano (rete mobile, NAT rigidi).
   ExpressTURN, piano gratuito (account dedicato di Pietro, 22 dic 2026). Se smette di andare: nuove credenziali
   dalla dashboard di expressturn.com («Refresh Credentials») e sostituirle qui.
   Queste credenziali finiscono nella pagina pubblica: account dedicato solo a questo, mai chiavi di altri servizi. */
window.SQ_TURN = window.SQ_TURN || [
  { urls: ['turn:free.expressturn.com:3478', 'turn:free.expressturn.com:3478?transport=tcp'], username: '000000002113346494', credential: 'F87B9+vjExajmkx9YhsMx2JPoqY=' }
];
