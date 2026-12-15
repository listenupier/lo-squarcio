---
name: Il Baratro
description: Gioco di ruolo dark fantasy horror cooperativo, a voce, dal telefono.
colors:
  pece: "#100c09"
  fumo: "#2b221b"
  ferro: "#3a332c"
  pergamena: "#dccba3"
  pergamena-2: "#ccb68a"
  pergamena-3: "#a88f5f"
  inchiostro: "#1d140c"
  inchiostro-2: "#4a3823"
  ottone: "#94713f"
  ottone-chiaro: "#d4b072"
  sangue: "#7e0f15"
  sangue-vivo: "#c3262e"
  lacca: "#9d1b22"
  osso: "#e3d6b8"
  muto: "#9a8b70"
  legno: "#170f0a"
  legno-2: "#22160e"
  panno: "#101815"
  panno-2: "#16211c"
  cucitura: "#3b4a40"
  lumite: "#3fb59a"
  eco: "#9b7fd1"
typography:
  display:
    fontFamily: "Grenze Gotisch, serif"
    fontSize: "clamp(48px, 14vw, 84px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Grenze Gotisch, serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.005em"
  title:
    fontFamily: "Grenze Gotisch, serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.02
  body-narrative:
    fontFamily: "IM Fell English, serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Alegreya Sans, sans-serif"
    fontSize: "16.5px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Alegreya Sans, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.1
rounded:
  registro-sm: "2px"
  registro-md: "3px"
  registro-lg: "6px"
  tavolo-input: "8px"
  tavolo-card: "12px"
  tavolo-panel: "18px"
  tavolo-pill: "999px"
spacing:
  xs: "2px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  section: "28px"
components:
  button-registro:
    textColor: "#1c1006"
    typography: "{typography.label}"
    rounded: "{rounded.registro-md}"
    padding: "8px 26px"
    height: "52px"
  button-registro-sangue:
    textColor: "#f3e3c4"
    rounded: "{rounded.registro-md}"
    padding: "8px 26px"
  button-tavolo:
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.tavolo-pill}"
    padding: "8px 18px"
    height: "48px"
  card-registro:
    backgroundColor: "{colors.pergamena}"
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.registro-md}"
    padding: "12px 12px 10px"
  panel-mat:
    backgroundColor: "{colors.panno}"
    textColor: "{colors.osso}"
    rounded: "{rounded.registro-lg}"
    padding: "16px 14px"
  input:
    backgroundColor: "#0b0806"
    textColor: "{colors.osso}"
    rounded: "{rounded.registro-sm}"
    height: "48px"
  dice-board3d:
    backgroundColor: "{colors.legno}"
    textColor: "{colors.ottone-chiaro}"
    rounded: "{rounded.tavolo-pill}"
    height: "52px"
---

> **Aggiornamento 15 dic — «Ossidiana & Bronzo» (redesign da zero, scelta di Pietro).** I colori sotto sono quelli vecchi (pergamena e legno).
> Ora vale `css/baratro.css`, caricato per ultimo in `index.html`:
> ossidiana `#090706` / `#120f0c` / `#1a1511` / `#251d15`; testo pergamena calda `#ede3d0`, secondario `#c4b59c`, terziario `#9b8b73`;
> bronzo `#8a6a39` per cornici geometriche a doppia linea incisa; oro ambrato `#e6b34c` (`#f6d78a`) solo su elemento attivo e turno;
> rubino `#b52b31` (`#ec7a7e`) per azione principale/pericolo/vita; lumite `#3fe0c8` per movimento/magia; Eco `#a78bfa`; esito positivo `#4eb869`.
> Tipografia: Shippori Mincho B1 (maiuscoletto spaziato per titoli, tab e pulsanti); IM Fell English (narrazione); Alegreya Sans (micro-UI); Grenze Gotisch (solo logo).
> Contrasto WCAG AA obbligatorio (`test/contrasto.test.js`). Spec completa: `docs/superpowers/specs/2026-12-15-baratro-redesign-ui-board-vfx-design.md`. Style Bible Flow: `docs/style-bible-flow.md`.

# Design System: Il Baratro

<!-- Scritto con /impeccable document il 14 dicembre 2026 leggendo css/registro.css, css/tavolo.css e index.html. Descrive il codice com'è; dove la regola scelta da Pietro («Due mondi distinti») non corrisponde ancora al codice, lo dice. -->

## Overview

**Creative North Star: "Due mondi distinti"**

Il gioco ha due materie. Il **Registro** è il libro dei condannati: pergamena macchiata, inchiostro, ottone e sangue rappreso, titoli in gotico, testo narrativo in un corsivo da stampa antica. Serve per la storia, le carte, le schede e tutto quello che si legge. Il **Tavolo** è il tavolo da gioco in fondo al pozzo: legno scuro, panno verde, pedine, dadi, il bagliore verde della lumite e il viola dell'Eco. Serve per il tabellone 3D, gli scontri e tutto quello che si tocca e si muove. Pietro ha scelto (14 dic 2026) che i due mondi restino distinti: registro per storia e schede, tavolo per tabellone e scontri.

**Stato reale del codice.** Oggi i due mondi non sono separati per schermata. `index.html` carica prima `tavolo.css` e poi `registro.css` su ogni schermata. Per questo, a parità di selettore, vince il Registro: le variabili condivise (`--carta`, `--inch`, `--ottone`, `--ottone2`, `--sang`, `--sangl`, `--osso`, `--mut`) prendono i valori del Registro, e lo stesso vale per i componenti condivisi (`.mat`, `.carta`, `.bt`, `.hero`, `.sec`, `.schede`, `.pick`, `nav.tabs`, `#ov`, `input`, `label`). I token qui sopra sono quindi i valori **effettivi**. I valori del Tavolo sovrascritti compaiono solo nel sidecar `.impeccable/design.json`. Il Tavolo resta puro solo dove ha classi sue: `.board3d-*`, `.party`, `.stats`, `.zaino`, `.log`, `.code`, `.qr`, `#dadi3d`.

**Key Characteristics:**
- Fondo quasi nero e caldo (pece, legno), mai nero neutro.
- Ottone per l'azione, sangue per il pericolo e la scelta che costa, lumite ed Eco solo per la magia del mondo.
- Superfici materiche: grana, macchie e fibre della carta sono texture SVG generate, non immagini.
- Tre voci tipografiche con ruoli fissi: gotico per i nomi, corsivo antico per il racconto, sans per i comandi.

## Colors

Palette di materiali scuri e caldi, con due soli colori freddi riservati al soprannaturale.

### Primary
- **Ottone** (#94713f) e **Ottone chiaro** (#d4b072): pulsanti principali, tab attivo, anello di focus, bordo dei dadi.

### Secondary
- **Sangue** (#7e0f15), **Sangue vivo** (#c3262e), **Lacca** (#9d1b22): pulsanti di rischio (`.bt.sang`), carta scelta da me, nemico selezionato, numeri di danno, barra della vita.

### Tertiary
- **Lumite** (#3fb59a): tiro critico, elementi di lumite. Solo nel Tavolo.
- **Eco** (#9b7fd1): effetti dell'Eco. Solo nel Tavolo.

### Neutral
- **Pece** (#100c09), **Fumo** (#2b221b), **Ferro** (#3a332c): fondi del Registro.
- **Legno** (#170f0a, #22160e), **Panno** (#101815, #16211c), **Cucitura** (#3b4a40): fondi e cuciture del Tavolo.
- **Pergamena** (#dccba3, #ccb68a, #a88f5f) con **Inchiostro** (#1d140c, #4a3823): carte e fogli.
- **Osso** (#e3d6b8) testo chiaro, **Muto** (#9a8b70) testo secondario.

### Named Rules
**The Cold Magic Rule.** Verde lumite e viola Eco compaiono solo per cose soprannaturali o per i tiri critici: mai per comandi, stati di interfaccia o decorazione.

**The Blood Costs Rule.** Il rosso sangue segna un rischio, un danno o una scelta: non si usa per evidenziare elementi neutri.

## Typography

**Display:** Grenze Gotisch (800, nel Tavolo anche 600): gotico per titoli, nomi di carte, numeri di danno e codice della lobby.
**Racconto:** IM Fell English (400, anche corsivo): testo delle carte, sottotitoli, etichette dei campi, testo d'apertura; ha il capolettera (`.carta .tx::first-letter` a 3.1em).
**Interfaccia:** Alegreya Sans (500, 700, 800): corpo, pulsanti, tab, chip.

### Hierarchy
- **Display** (800, clamp(48px, 14vw, 84px), interlinea 0.9): titolo dell'apertura (`.hero h1`).
- **Headline** (800, 25px, 1): titoli di sezione (`.sec`).
- **Title** (800, 22px, 1.02): nome della carta.
- **Body narrativo** (400, 18px, 1.5): testo delle carte e racconto.
- **Body** (500, 16.5px, 1.5): testo d'interfaccia.
- **Label** (700, 13px, 1.1): tab di navigazione, nomi delle pedine.

**Font dichiarati ma non caricati.** `.board3d-toggle` usa Zen Kaku Gothic New e `.board3d-dice` usa Dela Gothic One. I file sono in `fonts/`, ma nei CSS non c'è un `@font-face` per nessuno dei due, quindi il telefono mostra un font di sistema. Shippori Mincho B1 è in `fonts/` e in CREDITS.md, ma nessun CSS lo usa.

## Layout

- Pensato per il telefono: la navigazione è una barra fissa in basso (`nav.tabs`, pulsanti alti 58px). La mano di carte scorre in orizzontale, con larghezza `min(62vw, 230px)` per carta.
- Punti di rottura: 640px (tabellone più alto, `min(68vh, 540px)`), 899/900px insieme a `pointer: fine` (PC: contenuto largo 1120px, barra di navigazione flottante larga 620px, scelta su 6 colonne, mano senza scorrimento, scorciatoie da tastiera).
- Ritmo: 12px e 2px nel Registro; gap di 10px e 8px nel Tavolo; sezioni distanziate di 28px (Registro) o 22px (Tavolo).
- Bersagli di tocco: pulsanti alti almeno 52px (Registro) o 48px (Tavolo); campi alti 48px.

## Elevation & Depth

Profondità fatta di oggetti appoggiati: anelli interni che fanno da bordo, poi un'ombra lunga e cupa verso il basso. Niente ombre colorate morbide.

**Shadow Vocabulary**
- **Carta** (`inset 0 0 0 1px rgba(60,40,15,.45), inset 0 0 22px rgba(110,65,20,.38), 0 16px 26px -12px rgba(0,0,0,.95)`): carte del Registro.
- **Tappeto** (`0 0 0 4px #2a1d12, 0 18px 34px -14px #000`): `.mat` e `.hero`.
- **Oggetto del Tavolo** (`--om`: `0 1px 0 rgba(255,255,255,.04) inset, 0 10px 24px -8px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.6)`): pannello del tabellone 3D.
- **Pulsante a rilievo** (`inset 0 1px 0 rgba(255,245,215,.6), inset 0 -2px 0 rgba(0,0,0,.35)`): `.bt` del Registro; quando lo premi scende di 2px.
- **Selezione** (`0 0 0 3px` sangue vivo per «mia», `0 0 0 4px` ottone chiaro per «bersaglio»).

**The Weight Rule.** Ogni cosa che si può prendere ha un'ombra che cade verso il basso; il testo e i fondi non ne hanno.

## Shapes

- **Registro:** angoli quasi vivi (2-3px, pannelli 6px). Il pulsante ha gli angoli tagliati a esagono (`clip-path`, tacca di 10px) e il cartellino delle intenzioni dei mostri è ritagliato. Le cornici sono anelli fatti di ombra o tratteggiate (`1.5px dashed rgba(170,150,110,.22)`).
- **Tavolo:** forme morbide da oggetto (carte 12px, pannelli 18px, pannello 3D 14px). Pulsanti, interruttori e dadi sono a pillola (999px); statistiche, pedine e audio sono cerchi.
- Sulle superfici condivise vince il Registro, quindi oggi i pulsanti `.bt` hanno la forma esagonale del Registro anche nelle schermate di gioco.

## Components

### Pulsanti
*Placche d'ottone da premere.* Il `.bt` del Registro ha il testo in Alegreya 800 a 17px, sfumatura `#e3c385 → #b48a4c → #7c5a2c` e testo `#1c1006`. Varianti: `.bt.sang`, con sfumatura `#c8343b → #8e141a → #4e070b` e testo `#f3e3c4`, per le scelte rischiose; `.bt.leg`, scuro, per le azioni secondarie. Quando lo premi scende di 2px e si scurisce (brightness .92); da disabilitato diventa grigio (grayscale .9, brightness .55). Il Registro non definisce né hover né focus: l'unico focus è quello globale del Tavolo (`:focus-visible` con contorno di 3px ottone chiaro, distanza 3px).

### Carte
*Fogli di registro strappati.* Fondo di pergamena con texture di macchie, fibre e grana, nome in gotico, testo in IM Fell con capolettera. Nella mano le carte sono leggermente ruotate (-1.4° e 1.2°); quella proposta sale di 14px, quella scelta ha l'anello sangue. La rarità va da r1 a r4 (`#2f5f99`, `#6c3aa8`, `#b0601c`, oro animato). Il dorso usa un'immagine presa dal branch `arte` su raw.githubusercontent.com.

### Pannelli (`.mat`)
*Il panno del tavolo.* Sfumatura radiale `#16211c → #101815`, anello della cucitura, bordo interno tratteggiato del Registro.

### Campi di testo
Fondo `#0b0806`, IM Fell a 19px, ombra interna, cursore color sangue (Tavolo).

### Navigazione
*Placca di ferro.* Barra in basso con sfumatura `#221a14 → #0d0907`; il tab attivo è ottone chiaro con una barretta rossa sopra. Le linguette delle schede (`.schede`) sono sottolineate in rosso quando sono attive.

### Nemici e pedine
I nemici (`.nem`) hanno una barra della vita da 9px (`#d0353c → #7e0f15`), il numero del danno in gotico a 46px e, da morti, scala di grigi. Le pedine sono medaglioni con l'anello dei punti ferita a cono.

### Segno distintivo: tabellone e dadi (solo Tavolo)
Il pannello 3D (`.board3d-wrap`) è alto `min(62vh, 460px)`, con angoli da 14px e bordo `1.5px #3a2a1c`; sopra stanno l'HUD e l'interruttore. Il dado (`.board3d-dice`) è una pillola da 52px con bordo d'ottone; da critico diventa verde lumite, da fallimento sangue vivo. Il lancio usa l'animazione `rotola` (1.05s).

### Movimento
L'andamento del Tavolo (`--ease: cubic-bezier(.16,1,.3,1)`) vale per quasi tutto. Le animazioni dicono cosa succede nel gioco: posare, girare e giocare una carta, colpo, danno che sale, schizzo, tremore, timbro, lancio del dado. Il Tavolo rispetta `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** usare il Registro (pergamena, gotico, IM Fell) per storia, carte e schede, e il Tavolo (legno, panno, pillole, dadi) per tabellone e scontri.
- **Do** tenere l'ottone (#94713f, #d4b072) per l'azione principale e il sangue (#7e0f15, #c3262e) per rischio e danno.
- **Do** mantenere bersagli di tocco alti almeno 48px e la barra di navigazione in basso sul telefono.
- **Do** rispettare `prefers-reduced-motion` in ogni nuova animazione.

### Don't:
- **Don't** usare lumite (#3fb59a) o Eco (#9b7fd1) per comandi, stati o decorazione.
- **Don't** aggiungere un terzo stile o mescolare forme dei due mondi nello stesso componente nuovo (per esempio pillola del Tavolo con angoli tagliati del Registro).
- **Don't** usare il nero neutro (#000) come fondo: i fondi sono pece o legno.
- **Don't** usare nomi, simboli o elementi riconoscibili di Berserk, Elden Ring, Darkest Dungeon, Dark Souls, Bloodborne o Blasphemous nell'interfaccia.
