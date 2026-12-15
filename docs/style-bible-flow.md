# Style Bible — Generazione Immagini Google Flow («Il Baratro»)

> Documento pronto per la **chat separata dedicata a Google Flow**. Contiene stile, gestione delle reference, convenzioni di salvataggio in `art/` e prompt di apertura.

## 1. Direzione artistica (Ben Bauchau spinto in chiave dark)

Riferimenti scaricati in `immagini/reference/` (usati **solo come style reference**, ricreando da zero soggetti, pose e ambientazioni di *Il Baratro*):
- `immagini/reference/ref_personaggi/` — da *Dirge Hollow* (Ben Bauchau, tavole classi)
- `immagini/reference/ref_ambientazioni/` — da *Dirge Hollow* key art, *Walk Among Giants*, *Fading Gate* (Ben Bauchau)
- `immagini/reference/ref_oggetti/` — da *Dirge Hollow* (Ben Bauchau, griglia oggetti)

### Regole di stile obbligatorie
- **Tratto:** inchiostro nero/carbone pulito e controllato (*ligne claire* europea + incisione a penna), contorni esterni leggermente più marcati, tratteggio direzionale parallelo su pietra, armature e pieghe, punteggiatura fine per pietra e usura. Nessun rendering 3D plastico, nessun aerografo morbido.
- **Colore:** velature opache ad acquerello/cel-shading piatto, massimo **2–3 tinte cupe** per tavola: base ossidiana (`#090706`), ardesia, ferro, osso sporco, fango/cenere + al massimo **un accento atmosferico** (nebbia sulfurea/lumite pallida `#3FE0C8`, rosso sangue secco `#8B1D22`, o viola Eco spento `#A78BFA`). Sfondi scuri o crepuscolari che si fondono con le cornici ossidiana/bronzo di `css/baratro.css`.
- **Atmosfera:** dark fantasy horror cosmico (ispirazione di tono: Lovecraft, Berserk, Tolkien, Bloodborne — **divieto assoluto** di elementi, nomi, armature o simboli riconoscibili di opere protette o mostri Wizards of the Coast). Nessun testo leggibile nelle immagini.

## 2. Formati e convenzioni file nel gioco

| Categoria | Percorso nel repo | Proporzioni | Composizione |
|---|---|---|---|
| Scene narrative | `art/scena_<id>.webp` | 16:9 | Scala monumentale, abissi/rovine ciclopiche, figure umane minuscole, forte controluce |
| Personaggi / Classi / PNG | `art/pg_*.webp`, `art/png_*.webp` | 3:4 o 1:1 | Volto nel terzo superiore (ritaglio medaglione circolare), silhouette rituale netta su fondo scuro sobrio |
| Mostri | `art/nemico_*.webp` | 3:4 o 1:1 | Anatomie anomale lovecraftiane a inchiostro netto, luce radente calda o sulfurea |
| Oggetti | `art/ogg_*.webp` | 1:1 | Isolati su fondo ossidiana scuro o pergamena spenta, silhouette iconica con piccolo effetto a inchiostro |

**Regola di registrazione:** ogni file salvato in `art/` va aggiunto a `IMG.files` in `js/img.js` **solo dopo che il file `.webp` esiste davvero su disco**.

## 3. Workflow a lotti da 10 prompt

1. La chat prepara **10 prompt in inglese alla volta**, raggruppati per categoria (es. 10 scene, 10 mostri, 10 personaggi), indicando per ognuno: nome file finale, proporzioni e quale reference in `immagini/reference/` allegare su Google Flow.
2. Pietro genera le 10 immagini in Google Flow e le salva nella cartella di appoggio.
3. La chat rinomina/converte in `.webp` dentro `lo-squarcio/art/`, registra le chiavi in `js/img.js`, verifica i test (`node --test test/img.test.js`) e committa su `dnd5e-merge`.

---

## 4. Prompt di apertura da incollare nella chat Google Flow

```text
Lavoriamo su "Il Baratro" in c:\Users\LENOVO\Desktop\IL BARATRO\lo-squarcio (ramo dnd5e-merge).
Leggi docs/style-bible-flow.md e immagini/scene_lotti_flow.md (e i file in immagini/reference/).
Questa chat si occupa SOLO della generazione immagini tramite Google Flow:
- Preparami lotti di 10 prompt in inglese alla volta (stile Ben Bauchau / Dirge Hollow spinto molto più dark fantasy lovecraftiano, usando le immagini in immagini/reference/ solo come style reference).
- Per ogni prompt indicami: nome file finale in art/, proporzioni e quale reference allegare.
- Quando scarico le immagini, le converti in .webp in art/, aggiorni IMG.files in js/img.js e fai test + commit su dnd5e-merge.
Iniziamo dal primo lotto di 10: dimmi quali 10 immagini mancano più urgentemente.
```
