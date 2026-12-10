# Prompt per Antigravity: illustrazioni di «I Nomi nella Lumite»

Copia tutto quello che c'è sotto la riga in Antigravity. Il blocco è scritto in inglese perché i modelli di immagine rendono meglio così. I nomi dei file restano in italiano, perché il gioco li cerca con quei nomi.

---

## TASK

You are producing the illustration set for a mobile web RPG called «I Nomi nella Lumite»: a grim, horror dark-fantasy campaign about convicts lowered into a bottomless chasm. Two Google tools are available. Use each for what it is good at:

- **Google Flow** (labs.google/flow, the user's Google AI subscription credits): use it, driving the browser, ONLY for step 1, the style anchor and its variations. The user reviews it there, and Flow's agent and character tools help the user refine the look by talking. Download the approved image as `00_stile.png`.
- **Gemini API** (Google AI Studio key, model "Nano Banana 2" = `gemini-3.1-flash-image`, or Nano Banana Pro for the portraits if the budget allows): use it for EVERY other asset, from a script. Flow has no API, so do not try to make 90 images through Flow's web page.

Work in two steps. Do not skip step 1.

1. **Make the style anchor first.** Generate `00_stile.png`, a character model sheet of ONE convict (front bust, three-quarter bust, a full-figure silhouette) in the house style below. Show it to the user and wait for approval. Regenerate until the user approves it.
2. **Make every other asset with `00_stile.png` attached as a reference image**, plus the prompt "Same art style, line weight, screentone and palette as the reference image." For a race or class that repeats, also attach the first approved image of that race or class, so faces and costumes stay consistent.

Save everything into a folder `art/`, using the exact file names below. Convert each image to `.webp` at quality 82 when you are done. Then build `art/_provino.png`, a contact sheet of all assets with their file names written under them, so they can be reviewed at a glance.

Do the generation with a script, not by hand: write a Python script that calls the Gemini API with the user's AI Studio API key (read it from the environment variable `GEMINI_API_KEY`, never write it into a file that gets committed). The script loops over every asset listed below, attaches the reference images, saves the files and skips any file that already exists, so a run that stops can resume. After the style anchor is approved, run the whole set in one go.

Delivery: clone `https://github.com/listenupier/lo-squarcio`, create a branch called `arte`, put the `art/` folder at the top of the repo (only the `.webp` files, the contact sheet and a `art/prompts.json` with the prompt used for each file), commit and push the branch. Do not touch any other file and do not push to `main`. If pushing fails because of permissions, zip the folder as `arte.zip` and tell the user.

## HOUSE STYLE (append to every prompt)

> Seinen dark-fantasy manga illustration, late-1980s/1990s Japanese ink style: heavy black brush inks, dense cross-hatching, mechanical screentone dots in the mid-tones, high-contrast chiaroscuro, sharp angular silhouettes, grim realistic anatomy (not chibi, not cute, not anime-moe), scars, grime, frayed rope and rusted iron. Monochrome ink on aged bone-white paper (#e8e0cb) with ONE accent colour only: dried-blood crimson (#a3141c), used sparingly. Optional faint glow of pale lumite light (#cfe8d8) only where the prompt says "lumite". No text, no letters, no logos, no watermark, no frame, no signature. Original design, not any existing manga character.

Never name a real artist or an existing manga in the prompts.

## FORMATS

| Kind | Size | Framing |
|---|---|---|
| Character portrait | 1024×1024 | Bust, head and shoulders, centred, looking slightly off-camera, plain dark ink-wash background |
| Monster | 1024×1280 (4:5) | Whole creature, centred, plain dark background, room around it |
| Stratum background | 1080×1920 (9:16) | Vertical environment, no characters, darker in the lower third (the UI sits there) |
| NPC portrait | 1024×1024 | As character portrait |
| Key art | 1080×1920 | Title screen |
| Card back and ornaments | 1024×1024 | Flat pure black background (#000000), so they can be cut out |

## 1. CHARACTERS: 4 races × 12 classes = 48 portraits

File name: `pg_<race>_<class>.png`, e.g. `pg_gravano_scorticatori.png`.

Each prompt is: race description + class costume + HOUSE STYLE. Alternate male and female across the set, and vary ages (20 to 60).

### Races

- `umano` (Human of the Rim): ordinary human, weathered, shaved prison haircut, iron convict collar with a broken chain.
- `gravano` (Gravano): huge broad humanoid with skin of living grey stone, cracks across the face glowing faintly, heavy brow, small deep-set eyes.
- `falenide` (Falenide): slender moth-folk, large dark insect eyes, feathery antennae, dusty moth wings folded like a cloak, pale fuzz on the neck.
- `ombrita` (Ombrita): born inside the chasm; ashen skin, white pupil-less eyes, faint vein-like lumite lines under the skin, unsettling serene expression.

### Classes (these are new: 5 existing plus 7 more)

Existing guilds:
- `lanterna` (Lanterna di Ferro): vanguard bodyguard, battered plate pauldron, an iron lantern hung on the chest, longsword over the shoulder.
- `cartografi` (Cartografi del Silenzio): mute mapmaker, stitched-shut lips, scrolls and brass instruments, ink-stained fingers.
- `mano` (Mano Cinerea): ash-covered thief and assassin, hood, face wrapped in grey bandages, twin daggers.
- `corda` (Ordine della Corda): rope-monk healer, body wrapped in knotted ropes, bone prayer beads, bandaged hands.
- `lame` (Lame Spezzate): disgraced mercenary, broken sword in the hand, missing ear, mismatched armour.

New classes:
- `scorticatori` (Scorticatori): berserker, raw-hide coat made of creature skins, a huge cleaver, bloodstained, wild eyes.
- `confessori` (Confessori di Cenere): inquisitor priest, tall collar, ash cross smeared on the forehead, censer on a chain, iron book.
- `cantori` (Cantori Muti): tongueless singer, throat scar, a bell-like brass mask over the mouth, hands raised mid-gesture.
- `cucitori` (Cucitori di Carne): surgeon-necromancer, leather apron, hooked needles and gut thread, stitched patchwork gloves.
- `campanari` (Portatori di Campana): tank who carries a cracked bronze bell as a shield on the back, chains, heavy brow guard.
- `lumitari` (Lumitari): alchemist who burns lumite, goggles, glass vials glowing pale "lumite" green-white, burnt fingertips.
- `debitori` (Balestrieri del Debito): bounty hunter, crossbow, tally marks carved into the leather armour, wanted papers nailed to the belt.

## 2. MONSTERS: 25

File name: `m_<id>.png`. Plain dark background, whole body visible, menacing pose.

- `ratto`: Ratto di cava, a dog-sized mine rat with too many teeth and a rope tail.
- `ladro`: Ladro di corde, a gaunt human scavenger with stolen climbing ropes wrapped around the arms, knife between the teeth.
- `cordaio`: Il Cordaio Impiccato, a hanged ropemaker, still alive, the noose stretching up out of frame, legs dangling, eyes open.
- `scimmia`: Scimmia-radice, an ape whose limbs are roots, hanging upside down.
- `falco`: Falco senz'occhi, an eyeless hawk with sewn-shut sockets and a jaw full of needles.
- `madre`: Madre delle Radici, a giant upside-down tree-woman, root hair, a hollow womb full of eyes.
- `corista`: Corista vuoto, an empty choir boy, a hollow chest cavity, singing with an unhinged jaw.
- `ossario`: Ossario strisciante, a crawling mass of bones fused into a centipede.
- `tessitore`: Tessitore di Volti, a spider-like thing wearing stitched human faces as a cloak.
- `medusa`: Medusa d'aria, a floating jellyfish of mist with human hands hanging from the tentacles.
- `pescatore`: Pescatore cieco, a blind fisherman giant with a lantern lure growing from the forehead.
- `leviatano`: Leviatano di Nebbia, only the head and one eye of a colossal serpent emerging from fog.
- `guardiano`: Guardiano di bronzo, an ancient bronze automaton, cracked, with a bell for a head.
- `annegato`: Annegato, a drowned man, bloated, water pouring from the mouth.
- `campanaro`: Il Campanaro, a boss: a hunchbacked giant swinging a bell clapper as a mace, a bell-tower on the back.
- `eco_vivente`: Eco vivente, a translucent figure made of overlapping echoes of the same scream (motion-smear ink).
- `riflesso`: Riflesso, a mirror double of a convict, smiling wrong, cracks across the body like broken glass.
- `chiamante`: Ciò che chiama, the final boss: a vast shape in the dark, made of thousands of mouths whispering names; only a hint of it is visible.
- `smarrito`: Smarrito, a lost former adventurer turned monster, lumite crystals bursting from the skin.
- `minatore`: a lumite-mad miner with a pickaxe fused to the hand.
- `cane`: a skinless hound with a rope collar.
- `nido`: a swarm-mother insect nested in a ribcage.
- `sorella`: a nun with a sackcloth hood and too-long arms.
- `boia`: the executioner of the Cut, a hooded giant with a lever-axe.
- `coro`: three conjoined singers sharing one throat.

## 3. STRATUM BACKGROUNDS: 6

File name: `sfondo_<n>.png` (9:16, no characters, the lower third darker).

- `sfondo_citta`: the Rim city on the edge of the chasm at dusk, gallows platforms, cranes, ropes vanishing into the dark.
- `sfondo_0`: La Gola Verde, mossy glowing walls, miners' shacks and pulleys hanging over the void.
- `sfondo_1`: Foresta Capovolta, trees growing downward from the walls, roots overhead, gravity wrong.
- `sfondo_2`: Cattedrale delle Ossa, colossal pillars made of skeletons of enormous creatures, candles.
- `sfondo_3`: Mare di Nebbia, an ocean of dense fog, rope bridges, something huge moving beneath.
- `sfondo_4`: Città del Primo Popolo, ruins of a non-human city, giant bronze bells, impossible architecture.
- `sfondo_5`: Il Fondo, total darkness with faint lumite veins, thousands of names carved into stone.

## 4. NPC PORTRAITS: 6

File name: `png_<id>.png`.

- `nessa`: young woman cartographer, shaved head, quiet fierce eyes, one ear missing.
- `bruno`: old rope-master, a white beard, a hand missing two fingers, kind but haunted.
- `orsola`: the temple priestess of the Rope, tall, blindfolded, bone rosary.
- `maren`: rival company leader, charismatic, scar from mouth to ear, fur collar.
- `ivo`: boy messenger, too thin, oversized coat, eyes far too old.
- `banditore`: the town crier who reads the sentences, bald, enormous voice, ledger in hand.

## 5. TITLE, CARD BACK AND ORNAMENTS

- `titolo.png` (9:16): a line of bound convicts kneeling on the gallows platform at the edge of the chasm, seen from behind, the void below, one rope already cut. Leave the top third empty (the title goes there).
- `dorso_carta.png`: a card back pattern, symmetrical, a knotted rope ring around an open eye, ink on black.
- `ornamenti.png`: a sheet of 8 separate ink ornaments on pure black: 4 corner flourishes made of rope and thorn, 2 horizontal dividers, 1 medallion frame (empty circle), 1 banner ribbon. Bone-white ink only.

## QUALITY CHECK BEFORE DELIVERING

For each image, verify:
- no text or letters;
- the same line style as `00_stile.png`;
- hands are correct;
- the subject is centred with room around it (the game crops portraits to a circle).

Regenerate any image that fails a check. In the contact sheet, list any asset you could not get right.
