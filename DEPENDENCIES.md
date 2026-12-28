# Librerie di terzi

Regole: solo versioni fissate e copiate in `lib/` (nessun indirizzo esterno mentre si gioca), licenze MIT, Apache o BSD, ogni libreria dietro un nostro file, così si può cambiare.
Le versioni segnate qui sono state confrontate il 25 dicembre 2026 con il pacchetto npm originale: file identici.

| Libreria | Versione | A che serve | Licenza | Indirizzo | Come è collegata | Alternativa valutata |
|---|---|---|---|---|---|---|
| three.js | 0.149.0 | disegno 3D dello scontro | MIT | https://github.com/mrdoob/three.js | `lib/three.min.js`, usata da `js/board3d.js` | dalla r161 il file unico non esiste più: servirebbero i moduli |
| meshoptimizer | 1.3.0 | geometria degli arredi più leggera da scaricare, senza perdite | MIT (`lib/meshoptimizer-LICENSE.md`) | https://github.com/zeux/meshoptimizer | nel gioco `lib/meshopt_decoder.js`, letto solo da `js/arredi3d.js` e `js/persona3d.js`; per preparare i file `scripts/arredi3d/meshopt_encoder.mjs`, usato solo da `comprimi.mjs` lì accanto e in `scripts/personaggi3d` | Draco: decodificatore molto più pesante |
| dice-box-threejs | 0.0.12, con correzioni nostre (numeri 6 e 9) | dado fisico | MIT | https://github.com/3d-dice/dice-box-threejs | `lib/dice-box-threejs.umd.js`, usata da `js/dado3d.js` | dice-box con Babylon: più pesante |
| cannon-es | 0.20 (dentro dice-box-threejs) | rimbalzi del dado | MIT | https://github.com/pmndrs/cannon-es | inclusa nel file sopra | |
| PeerJS | 1.5.4 | telefoni collegati tra loro | MIT | https://github.com/peers/peerjs | `lib/peerjs.min.js` | |
| qrcode-generator | 1.4.4 | codice QR dell'invito | MIT | https://github.com/kazuhikoarase/qrcode-generator | `lib/qrcode.js` | |

## Quanto si è guadagnato con meshoptimizer

I 14 file di `art/arredi`: da 14,35 a 11,34 MB; compressi come arrivano al telefono, da 8,82 a 7,98 MB. Il resto del peso sono le immagini.
Ogni triangolo è stato riletto e confrontato: identico. Decodificatore: 29 KB, circa 8 compressi.
La geometria resta scritta dentro un file `.js`, in testo: come file binario si risparmierebbero altri 0,3 MB circa, al prezzo di un caricamento in più.

## Valutate e scartate

Jolt, Recast, Effekseer, FastNoiseLite, ozz-animation, bgfx, Terrain3D, godot_voxel: per il motore di gioco sbagliato, o risolvono problemi che questo gioco non ha. Material Maker resta di riserva.
