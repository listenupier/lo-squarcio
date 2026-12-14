---
tipo: stile
stato: bozza
---
# Stile immagini

Scelta di Pietro: **inchiostro e acquerello**, a colori. Niente nomi di artisti viventi nei prompt. Niente elementi riconoscibili di Berserk, Dark Souls, Bloodborne, Blasphemous.

## Blocco di stile (identico in ogni prompt)
```
STYLE: brutal grim dark-horror illustration in ink and watercolor, in the manner of 1930s weird-fiction magazine plates and old engravings. Heavy, rough, scratchy black ink linework, dense cross-hatching, deep crushing shadows, high contrast, visceral and menacing, gnarled and decayed textures. Color varies strongly from image to image: choose a different dominant palette for each subject (dried-blood crimson, rust orange, bone ivory, sulfur yellow, bruised violet, putrid green, deep indigo, charcoal and ash grey, tarnished gold), never defaulting to teal or blue; use one strong accent color that suits the subject. Textured cold-press paper, bleeding watercolor stains, subtle vignette. No text, no letters, no watermark, no signature, no border or frame. Same linework and rendering style as the reference images attached, but NOT their colors.
```
Negativo: Avoid: photorealism, 3D render, glossy digital look, anime style, neon colors, text.

## Formati
- Mostri, personaggi e divinità: 3:4 verticale
- Luoghi e strati: 16:9
- Oggetti e tomi: 1:1

## Coerenza (la cosa più importante)
Un blocco di stile da solo non basta per 100 immagini uguali. Procedura:
1. Si generano **3 immagini àncora**: uno Shoggoth (mostro), un personaggio umano, un paesaggio.
2. Pietro le approva o chiede modifiche, finché sono giuste.
3. Ogni generazione successiva allega le 3 àncora come riferimento e usa il blocco di stile.
4. Se lo stile deriva, si rigenera dalla àncora, non dall'ultima immagine.

## Flusso con Antigravity
`08 Prompt immagini/prompts.csv` ha una riga per immagine: id, tipo, nome, diritti, aspect ratio, nota, prompt. L'agente legge il file, genera in serie e salva `id.png`. Da qui non posso lanciare la generazione: la avvia Pietro.


## Revisione 14 dic (feedback sulle àncora)
Pietro: colori troppo uniformi e azzurrini; vuole più varietà, più dark e cattivo, come le illustrazioni dei libri di Lovecraft. Il blocco ora impone una palette dominante diversa per ogni immagine, tratto ruvido, ombre pesanti, toni cupi. Nessun riferimento a Berserk nei prompt. Le àncora vanno rigenerate: le tre attuali sono superate.
