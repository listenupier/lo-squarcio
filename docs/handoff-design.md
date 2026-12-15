# Handoff design — Il Baratro (15 dic)

## Direzione scelta da Pietro: «Scuro pulito»
- Carbone neutro e freddo, **niente marrone**; filetti sottili d'ottone; **un solo accento rubino** (azione principale, pericolo). Verde-acqua solo per il movimento sul tabellone.
- Livello da raggiungere: interfaccia «top tier», tipo **League of Legends mobile / Wild Rift**. Pietro: «ancora cheap» dopo il primo passaggio → serve qualità vera, non solo colori.
- Riferimento indicato da Pietro («questo tipo di design non mi dispiace»): https://www.behance.net/gallery/154131339/Medieval-Fantasy-RPG-Game-UI
- **Contrasto WCAG AA obbligatorio** (4,5:1 testo, 3:1 testo grande e icone). **Mai testo scuro su fondo scuro** (Pietro l'ha segnalato).
- Due mondi, stessi colori: **Registro** (storia, schede: calmo, tipografico) e **Tavolo** (scontro: rapido).

## Cosa è fatto
- **Tabellone 3D** (js/board3d.js): vista dall'alto su telefono, contorno del movimento, nebbia grigia, percorso e casella scelta, alone di turno, ritratti sulle pedine; pietra procedurale, muri a blocchi, torcia calda sul personaggio di turno, luci dei PG, ombre finte, livelli di qualità con auto-riduzione su telefoni lenti.
- **Immagine per scena**: `IMG.scena(sc)` in js/img.js sceglie `sc.img` → `art/scena_<id>.webp` → PNG vecchio → sfondo dello strato.
- **Restyling (primo passaggio)**: css/pulito.css, caricato per ultimo in index.html. Rimappa i vecchi colori (legno, pergamena) su carbone; carte scure con filetto d'ottone; pulsanti piatti (rubino = principale, filetto = secondario, disabilitato leggibile); titoli Shippori Mincho B1 con sezioni in maiuscoletto spaziato; barre e testate pulite; respiro dorato sulla pedina di turno; `prefers-reduced-motion` rispettato.
- **Contrasto**: controllo su 9 schermate × telefono e PC (home, creazione, città, scheda, diario, scena, città demo, scontro, tutorial). Prima: 226 casi sotto soglia (21 distinti). Dopo: 0. Test `test/contrasto.test.js` blocca i token se scendono sotto AA.
- Screenshot prima/dopo: `IL BARATRO/screenshot-separazione/23-prima-*` e `23-dopo-*`.

## Cosa resta
- Salto di qualità «Wild Rift»: cornici e bottoni disegnati (asset sotto), icone vere al posto delle emoji/SVG semplici, transizioni tra schermate, comparsa delle carte (classe `.entra` già pronta in pulito.css, da applicare in ui.js), barre Vita/Eco con aspetto da gioco.
- css/registro.css e css/tavolo.css hanno ancora le regole vecchie sotto: pulito.css le copre. Quando il nuovo stile è stabile conviene ripulirli.
- Non controllati: glossario, schede nemico/alleato aperte a schermo intero, log lungo, lobby con più giocatori.

## Dove vanno i pezzi
**Asset interfaccia** → `art/ui/<nome>.webp`, 20 nomi:
ui_cornice_pannello, ui_cornice_carta, ui_cornice_ritratto, ui_cornice_pedina, ui_bottone_primario, ui_bottone_primario_premuto, ui_bottone_secondario, ui_bottone_disabilitato, ui_barra_vita, ui_barra_eco, ui_icone_azioni, ui_icone_stati, ui_icone_risorse, ui_testata_titolo, ui_divisore, ui_sfondo_pannello, ui_badge_livello, ui_tab_barra, ui_glow_selezione, ui_effetto_colpo.
Stato oggi: **tutti mancanti** (la cartella art/ui non esiste ancora).

**Immagini delle scene** → `art/scena_<id>.webp` (es. scena_c01_sala.webp).

**Regola**: un file va elencato in `IMG.files` (js/img.js) **solo se esiste davvero**: `'ui/ui_bottone_primario':1` per gli asset UI, `scena_<id>:1` per le scene. Senza voce resta la riserva in CSS puro (o lo sfondo dello strato): niente errori in console. All'avvio `IMG.applicaUi` accende la variabile CSS `--ui-<nome>` (es. `--ui-bottone-primario`) per ogni asset elencato; pulito.css la usa già come fondo di pulsanti, pannelli, carte, barre e barra in basso. Gli asset con uso non ancora collegato (cornice ritratto/pedina, icone, badge, glow, effetto colpo) vanno agganciati quando arrivano.

**Prompt delle immagini**: nei file del progetto, `baratro/vault-v2/08 Prompt immagini/prompts-ui-interfaccia-v2.md` (interfaccia) e `prompts-scene-narrative.csv` (scene).

## Regole di lavoro
Italiano, risposte brevi. Commit e push su `dnd5e-merge` senza chiedere, solo con test verdi (`node --test test/*.test.js`). Mai `main` né `gh-pages` senza ok di Pietro. Chiedere prima di generare immagini.
