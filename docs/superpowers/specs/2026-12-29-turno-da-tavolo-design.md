# Luoghi a stanze: turno da tavolo, eroi D&D (29 dic 2026)
Scelta di Pietro su scheda. Vale solo dove c'è `s.esplora`; gli altri scontri non cambiano. Fuori dai file di testo niente nomi di scene o personaggi.

- **Turno** (`combat5e.js`): `azioni` 2, `azione` = ne resta una, `movimento` = passi già comprati, `corsa` = passi per azione, `elusi`, `scambio`. Niente Scatto e Disimpegno. Aprire dà tre passi. `allinea` converte i salvataggi vecchi.
- **Eludere** (`esplora5e.js`): serve per lasciare un mostro o fare altro accanto a lui. Un tiro contro il più attento; se fallisce e lui colpisce, l'azione è persa.
- **Cose** (`roba5e.js`, testi `content/roba_v2.js`): `s.esplora.roba`. Nel primo giro si spartiscono gratis; da soli quattro, in due o più una a testa (minimo due). Un gesto nuovo va messo anche nei `case` di `combat5e.js`, se no risponde «mossa_sconosciuta».
- **Voglie** (`voglie` in `content/esplora_v2.js`): ogni mostro dichiara chi cerca; il nome si ricalcola a ogni passo. Se la strada è chiusa colpisce chi gli sta davanti.
- **Prova d'orrore**: `provaOrrore` dice prima contro chi e con quale probabilità.
- **Misure** (automatici, livello 1): da soli 80%, in due 95%, da tre in su 100%; 11-17 giri. In otto telefoni simulati a caso: una sconfitta per tempo, poi vittoria.
- **Dopo**: scopi diversi (proteggere, fermare, arrivare, luoghi calmi), poi i capitoli nell'ordine 1, 3, 4, 5-7-8, 9-16, 17-22, 6-23-24.
